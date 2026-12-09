"use client";

import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import { useStore } from "@/app/context/StoreContext";
import ImagePreview from "@/app/components/ui/ImagePreview";
import type {
  Product,
  ProductSpecification,
  SpecificationValueType,
} from "@/app/data/products";

import { compressImageFile } from "@/app/utils/compressImage";
import { getProductSpecifications } from "@/app/utils/productOptions";
import { CategoryOption, getAllCategories } from "@/app/server/services/category/categoriesaction";
import { getSubCategoryByCategoryId } from "@/app/server/services/subcategory/subcategoryaction";
import { createProduct } from "@/app/server/services/product/productfirebaseactions";
import { ProductPublishStatus, ProductTag } from "@/app/server/services/product/productType";


const editableTags = Object.values(ProductTag);

export const CATEGORY_TYPES = [
  { label: "Jersey & Apparel", value: "apparel" },
  { label: "Jewellery", value: "jewellery" },
  { label: "Flowers & Bouquets", value: "flowers" },
  { label: "Handmade & Crafts", value: "handmade" },
  { label: "Mehendi Art", value: "mehendi" },
  { label: "Fashion Accessories", value: "accessories" },
  { label: "Beauty & Personal Care", value: "beauty" },
  { label: "Home & Decoration", value: "home_decor" },
  { label: "Gifts & Hampers", value: "gifts" },
  { label: "Digital Products", value: "digital" },
  { label: "Other Products", value: "other" },
] as const;

export type CategoryType =
  (typeof CATEGORY_TYPES)[number]["value"];

function ProductEditor({
  product,
  allCategories,
  onCancel,
}: {
  product?: Product;
  allCategories?: CategoryOption[]
  onSave: (data: Omit<Product, "id" | "createdAt" | "newTagAddedAt">, productId?: string) => void;
  onCancel: () => void;
}) {
  const [images, setImages] = useState<string[]>(product?.images ?? []);
  const [tags, setTags] = useState<ProductTag[]>([ProductTag.NEW]);


  const [specifications, setSpecifications] = useState<ProductSpecification[]>(
    () => product ? getProductSpecifications(product) : [],
  );
  const [categoryId, setCategoryId] = useState(""); // store category id when user select category id 
  const [publishStatus, setPublishStatus] = useState<ProductPublishStatus>(ProductPublishStatus.DRAFT);

  const [subcategoryId, setSubcategoryId] = useState(product?.subcategory ?? "");
  const [imageError, setImageError] = useState("");
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  //store sub category
  const [subcategories, setSubcategories] = useState<
    { id: string; name: string }[]
  >([]);

  //load subcategory 
  useEffect(() => {
    let cancelled = false;

    const fetchSubcategories = async () => {
      if (!categoryId) {
        setSubcategories([]);
        return;
      }

      try {

        const result = await getSubCategoryByCategoryId(categoryId);

        if (!cancelled) {
          setSubcategories(result);
        }
      } catch (error) {
        console.error("Failed to load subcategories:", error);

        if (!cancelled) {
          setSubcategories([]);
        }
      }
    };

    void fetchSubcategories();

    return () => {
      cancelled = true;
    };
  }, [categoryId]);



  const handleImageChange = async (index: number, event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    setImageError("");
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setImageError("Choose an image file for each product photo.");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setImageError("Each image must be smaller than 8 MB.");
      return;
    }

    try {
      const image = await compressImageFile(file, {
        maxDimension: 1200,
        quality: 0.72,
        maxDataUrlLength: 360_000,
      });
      setImages((current) => {
        const next = [...current];
        next[index] = image;
        return next;
      });
    } catch (error) {
      setImageError(error instanceof Error ? error.message : "The image could not be prepared.");
    }
  };


  //product create function 
  const submitProduct = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError("");

    if (images.length !== 3 || images.some((image) => !image)) {
      setFormError("Add all three product images before saving.");
      return;
    }

    const formData = new FormData(event.currentTarget);

    const price = Number(formData.get("price"));
    const stock = Number(formData.get("stock"));
    const oldPriceInput = String(formData.get("oldPrice") ?? "");

    if (
      !Number.isFinite(price) ||
      price <= 0 ||
      !Number.isInteger(stock) ||
      stock < 0
    ) {
      setFormError("Enter a valid price and a whole-number stock quantity.");
      return;
    }

    if (oldPriceInput && (
      !Number.isFinite(Number(oldPriceInput)) ||
      Number(oldPriceInput) <= 0
    )) {
      setFormError("Enter a valid compare-at price.");
      return;
    }

    const specificationNames = specifications.map((specification) =>
      specification.name.trim().toLowerCase()
    );

    const invalidSpecification = specifications.some((specification) => {
      const valueType = specification.valueType ?? "text";
      const choices = (specification.choices ?? [])
        .map((choice) => choice.trim())
        .filter(Boolean);

      return (
        !specification.name.trim() ||
        (valueType === "dropdown"
          ? !choices.length
          : !specification.value.trim())
      );
    });

    if (
      invalidSpecification ||
      new Set(specificationNames).size !== specificationNames.length
    ) {
      setFormError(
        "Give each specification a unique name and complete its value. Dropdown specifications need at least one choice."
      );
      return;
    }

    setSaving(true);

    try {
      // Prepare product data
      const productData = {
        name: String(formData.get("name") ?? "").trim(),
        subtitle: String(formData.get("subtitle") ?? "").trim(),
        category: categoryId,
        subcategory: subcategoryId || undefined,
        price,
        oldPrice: oldPriceInput ? Number(oldPriceInput) : undefined,
        publishStatus,
        images: images.slice(0, 3),

        specifications: specifications.map((specification) => {
          const type = specification.valueType ?? "text";

          return {
            name: specification.name.trim(),
            value: type === "dropdown" ? "" : specification.value.trim(),
            type,
            ...(type === "dropdown"
              ? {
                choices: [
                  ...new Set(
                    (specification.choices ?? [])
                      .map((choice) => choice.trim())
                      .filter(Boolean)
                  ),
                ],
              }
              : {}),
          };
        }),

        stock,
        tags,
        description: String(formData.get("description") ?? "").trim(),
      };


      // Create product in Firebase
      const productId = await createProduct(productData);

      console.log("Product created successfully:", productId);

      // Reset form after successful creation
      setImages([]);
      setTags([]);
      setSpecifications([]);
      setSaving(false);

      // Close product editor if needed
      // setIsProductEditorOpen(false);

    } catch (error) {
      console.error("Could not create product:", error);

      setFormError(
        error instanceof Error
          ? error.message
          : "The product could not be saved."
      );

      setSaving(false);
    }
  };


  const updateSpecification = (index: number, changes: Partial<ProductSpecification>) => {
    setSpecifications((current) => current.map((specification, specificationIndex) =>
      specificationIndex === index ? { ...specification, ...changes } : specification,
    ));
  };
  const updateSpecificationType = (index: number, valueType: SpecificationValueType) => {
    setSpecifications((current) => current.map((specification, specificationIndex) => {
      if (specificationIndex !== index) return specification;
      const currentValue = specification.value.trim();
      const choices = specification.choices?.length
        ? specification.choices
        : currentValue ? [currentValue] : [];
      if (valueType !== "dropdown") {
        return { ...specification, valueType };
      }
      return {
        ...specification,
        valueType,
        choices,
        value: "",
      };
    }));
  };
  const updateSpecificationChoices = (index: number, value: string) => {
    setSpecifications((current) =>
      current.map((specification, specificationIndex) => {
        if (specificationIndex !== index) return specification;

        return {
          ...specification,
          choices: value.split(",").map((choice) => choice.trim()),
        };
      }),
    );
  };

  return (
    <form onSubmit={submitProduct} className="mb-6 rounded-3xl border border-[#dfe5d3] bg-[#f7f9f2] p-5 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-extrabold uppercase tracking-[0.18em] text-[#7e9d38]">Product editor</p>
          <h3 className="mt-1 text-xl font-extrabold">{product ? "Update product" : "Add a product"}</h3>
        </div>
        <button type="button" onClick={onCancel} className="rounded-full border border-border bg-white px-4 py-2 text-sm font-bold">Close</button>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <label className="block sm:col-span-2">
          <span className="mb-2 block text-sm font-bold">Product name / title *</span>
          <input required name="name" defaultValue={product?.name} maxLength={120} className="h-11 w-full rounded-xl border border-border bg-white px-3 text-sm outline-none focus:border-primary focus:ring-4 focus:ring-primary/15" placeholder="Product title" />
        </label>
        <label className="block">
          <span className="mb-2 block text-sm font-bold">Category *</span>
          <select
            required
            value={categoryId}
            onChange={(event) => {
              setCategoryId(event.target.value);
              setSubcategoryId("");
            }}
            className="h-11 w-full rounded-xl border border-border bg-white px-3 text-sm outline-none focus:border-primary"
          >
            <option value="">Select category</option>

            {allCategories?.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-2 block text-sm font-bold">Subcategory <span className="font-normal text-muted">(optional)</span></span>
          <select name="subcategory" value={subcategoryId} onChange={(event) => setSubcategoryId(event.target.value)} className="h-11 w-full rounded-xl border border-border bg-white px-3 text-sm outline-none focus:border-primary">
            <option value="">Select Subcategory</option>
            {subcategories?.map((subcategory) => (
              <option key={subcategory.id} value={subcategory.id}>
                {subcategory.name}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="mb-2 block text-sm font-bold">
            Category Type <span className="text-red-500">*</span>
          </span>

          <select
            required
            name="categoryType"
            defaultValue={""}
            className="h-11 w-full rounded-xl border border-border bg-white px-3 text-sm outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/15"
          >
            <option value="">Select category type</option>

            {CATEGORY_TYPES?.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="mb-2 block text-sm font-bold">
            Subtitle <span className="font-normal text-muted">(optional)</span>
          </span>

          <input
            name="subtitle"
            defaultValue={product?.subtitle}
            maxLength={160}
            className="h-11 w-full rounded-xl border border-border bg-white px-3 text-sm outline-none focus:border-primary focus:ring-4 focus:ring-primary/15"
            placeholder="Short product subtitle"
          />
        </label>
        <label className="block">
          <span className="mb-2 block text-sm font-bold">Price (৳) *</span>
          <input required name="price" type="number" min="0.01" step="0.01" defaultValue={product?.price} className="h-11 w-full rounded-xl border border-border bg-white px-3 text-sm outline-none focus:border-primary" />
        </label>
        <label className="block">
          <span className="mb-2 block text-sm font-bold">Stock quantity *</span>
          <input required name="stock" type="number" min="0" step="1" defaultValue={product?.stock ?? 10} className="h-11 w-full rounded-xl border border-border bg-white px-3 text-sm outline-none focus:border-primary" />
        </label>
        <label className="block">
          <span className="mb-2 block text-sm font-bold">Compare-at price <span className="font-normal text-muted">(optional)</span></span>
          <input name="oldPrice" type="number" min="0" step="0.01" defaultValue={product?.oldPrice} className="h-11 w-full rounded-xl border border-border bg-white px-3 text-sm outline-none focus:border-primary" />
        </label>
        <fieldset className="sm:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3">

            <button type="button" onClick={() => setSpecifications((current) => [...current, { name: "", value: "", valueType: "text" }])} className="rounded-full border border-border bg-white px-3 py-2 text-sm font-bold hover:border-primary">+ Add specification</button>
          </div>
          <div className="mt-3 space-y-3">
            {specifications.map((specification, index) => {
              const valueType = specification.valueType ?? "text";

              return (
                <div key={index} className="grid gap-3 rounded-2xl border border-border bg-white p-3 sm:grid-cols-[0.7fr_0.7fr_1.6fr_auto]">
                  <label>
                    <span className="mb-1.5 block text-sm font-bold text-muted">Specification</span>
                    <input value={specification.name} onChange={(event) => updateSpecification(index, { name: event.target.value })} maxLength={50} className="h-10 w-full rounded-lg border border-border px-3 text-sm outline-none focus:border-primary" placeholder="Material" />
                  </label>
                  <label>
                    <span className="mb-1.5 block text-sm font-bold text-muted">Value type</span>
                    <select
                      value={valueType}
                      onChange={(event) => {
                        const nextValueType = event.currentTarget.value;
                        if (nextValueType === "text" || nextValueType === "textarea" || nextValueType === "dropdown") {
                          updateSpecificationType(index, nextValueType);
                        }
                      }}
                      className="h-10 w-full rounded-lg border border-border bg-white px-3 text-sm outline-none focus:border-primary"
                    >
                      <option value="text">Text</option>
                      <option value="textarea">Textarea</option>
                      <option value="dropdown">Dropdown / select</option>
                    </select>
                  </label>
                  <div>
                    {valueType === "text" && (
                      <label className="block">
                        <span className="mb-1.5 block text-sm font-bold text-muted">Value</span>
                        <input value={specification.value} onChange={(event) => updateSpecification(index, { value: event.target.value })} maxLength={160} className="h-10 w-full rounded-lg border border-border px-3 text-sm outline-none focus:border-primary" placeholder="Handmade glass beads" />
                      </label>
                    )}
                    {valueType === "textarea" && (
                      <label className="block">
                        <span className="mb-1.5 block text-sm font-bold text-muted">Value</span>
                        <textarea value={specification.value} onChange={(event) => updateSpecification(index, { value: event.target.value })} maxLength={1000} rows={3} className="w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-primary" placeholder="Care instructions or a longer description" />
                      </label>
                    )}
                    {valueType === "dropdown" && (
                      <div className="grid gap-2 sm:grid-cols-2">
                        <label className="block">
                          <span className="mb-1.5 block text-sm font-bold text-muted">
                            Choices, comma-separated
                          </span>

                          <input
                            value={(specification.choices ?? []).join(", ")}
                            onChange={(event) =>
                              updateSpecificationChoices(index, event.target.value)
                            }
                            className="h-10 w-full rounded-lg border border-border px-3 text-sm outline-none focus:border-primary"
                            placeholder="M, L, XL, XXL"
                          />
                        </label>

                        <p className="flex items-center rounded-lg bg-[#f7f8f4] px-3 py-2 text-sm text-muted">
                          Customers choose one of these values on the product page.
                        </p>
                      </div>
                    )}
                  </div>
                  <button type="button" onClick={() => setSpecifications((current) => current.filter((_, specificationIndex) => specificationIndex !== index))} className="self-end rounded-lg px-3 py-2 text-sm font-bold text-[#a94336] hover:bg-[#fff4f1]">Remove</button>
                </div>
              );
            })}
          </div>
        </fieldset>
        <div className="flex gap-4">

          <fieldset className="flex-1 min-w-0">
            <legend className="mb-2 text-sm font-bold">Product tags</legend>

            <div className="flex flex-wrap gap-2">
              {editableTags.map((tag) => (
                <label
                  key={tag}
                  className={`cursor-pointer rounded-full border px-3 py-2 text-sm font-bold ${tags.includes(tag)
                    ? "border-primary bg-blush text-[#465e1f]"
                    : "border-border bg-white text-muted"
                    }`}
                >
                  <input
                    type="checkbox"
                    checked={tags.includes(tag)}
                    onChange={() =>
                      setTags((current) =>
                        current.includes(tag)
                          ? current.filter((value) => value !== tag)
                          : [...current, tag]
                      )
                    }
                    className="sr-only"
                  />
                  {tag}
                </label>
              ))}
            </div>

            <p className="mt-2 text-sm text-muted">
              New is selected by default and expires after three days.
            </p>
          </fieldset>


          <fieldset className="flex-1 min-w-0">
            <legend className="mb-2 text-sm font-bold">Publish Status</legend>

            <div className="flex flex-wrap gap-2">
              {Object.values(ProductPublishStatus).map((status) => (
                <label
                  key={status}
                  className={`cursor-pointer rounded-full border px-3 py-2 text-sm font-bold transition ${publishStatus === status
                    ? "border-primary bg-blush text-[#465e1f]"
                    : "border-border bg-white text-muted hover:border-primary"
                    }`}
                >
                  <input
                    type="radio"
                    name="publishStatus"
                    value={status}
                    checked={publishStatus === status}
                    onChange={() => setPublishStatus(status)}
                    className="sr-only"
                  />
                  {status}
                </label>
              ))}
            </div>
          </fieldset>


        </div>
        <div className="sm:col-span-2">
          <p className="text-sm font-bold">Product images * <span className="font-normal text-muted">Upload exactly three</span></p>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            {[0, 1, 2].map((index) => (
              <label key={index} className="block rounded-2xl border border-dashed border-[#cbd1c1] bg-white p-3">
                <span className="mb-2 block text-sm font-bold">Image {index + 1}</span>
                {images[index] ? (
                  <ImagePreview
                    src={images[index]}
                    alt={`Product image ${index + 1} preview`}
                    width={320}
                    height={200}
                    className="mb-3 block h-28 w-full overflow-hidden rounded-xl"
                    imageClassName="size-full object-cover"
                  />
                ) : (
                  <span className="mb-3 flex h-28 items-center justify-center rounded-xl bg-[#f2f4ed] text-2xl text-[#8b947e]">＋</span>
                )}
                <input required={!images[index]} type="file" accept="image/*" onChange={(event) => void handleImageChange(index, event)} className="w-full text-sm file:mr-2 file:rounded-full file:border-0 file:bg-[#edf4df] file:px-3 file:py-1.5 file:text-sm file:font-bold" />
              </label>
            ))}
          </div>
          <p className="mt-2 text-sm text-muted">Images are compressed and kept in this browser (max 8 MB each).</p>
          {imageError && <p role="alert" className="mt-2 text-sm font-bold text-[#b42318]">{imageError}</p>}
        </div>
        <label className="block sm:col-span-2">
          <span className="mb-2 block text-sm font-bold">Description *</span>
          <textarea required name="description" rows={4} maxLength={3000} defaultValue={product?.description} className="w-full rounded-xl border border-border bg-white px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-4 focus:ring-primary/15" placeholder="Describe this product..." />
        </label>
      </div>

      {formError && <p role="alert" className="mt-4 rounded-xl bg-[#fff0ee] px-4 py-3 text-sm font-bold text-[#a94336]">{formError}</p>}
      <button type="submit" disabled={saving} className="mt-5 rounded-full bg-[#1b211a] px-5 py-3 text-sm font-extrabold text-white transition hover:bg-primary hover:text-[#1b211a] disabled:opacity-50">
        {saving ? "Saving…" : product ? "Save changes" : "Create product"}
      </button>
    </form>
  );
}

function inventoryStatus(stock: number) {
  if (stock <= 0) return { label: "Out of stock", className: "bg-[#fde8e7] text-[#b42318]" };
  if (stock < 5) return { label: "Low stock", className: "bg-[#fff4dd] text-[#8a5a00]" };
  return { label: "In stock", className: "bg-[#eaf1dc] text-[#506b20]" };
}

const productPageSize = 10;

export default function AdminProductsPanel() {


  const { products, addProduct, updateProduct, deleteProduct } = useStore();
  const [search, setSearch] = useState("");
  const [stockFilter, setStockFilter] = useState("all");
  const [editingProduct, setEditingProduct] = useState<Product | undefined>();
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [showEditor, setShowEditor] = useState(false);
  const [notice, setNotice] = useState("");
  const [page, setPage] = useState(1);


  const [allCategories, setAllCategories] = useState<CategoryOption[]>([]);
  const [categoryError, setCategoryError] = useState("");

  const filteredProducts = useMemo(() => products.filter((product) => {
    const matchesSearch = `${product.name} ${product.category} ${product.subcategory} ${product.subtitle ?? ""}`
      .toLowerCase()
      .includes(search.toLowerCase());
    const stock = product.stock ?? 0;
    const matchesStock = stockFilter === "all"
      || (stockFilter === "in" && stock >= 5)
      || (stockFilter === "low" && stock > 0 && stock < 5)
      || (stockFilter === "out" && stock <= 0);
    return matchesSearch && matchesStock;
  }), [products, search, stockFilter]);


  const pageCount = Math.max(1, Math.ceil(filteredProducts.length / productPageSize));
  const currentPage = Math.min(page, pageCount);
  const visibleProducts = filteredProducts.slice((currentPage - 1) * productPageSize, currentPage * productPageSize);
  const selectedProduct = products.find((product) => product.id === selectedProductId);
  const selectedSpecifications = selectedProduct ? getProductSpecifications(selectedProduct) : [];

  const saveProduct = (
    data: Omit<Product, "id" | "createdAt" | "newTagAddedAt">,
    productId?: string,
  ) => {
    if (productId) {
      updateProduct(productId, data);
      setNotice("Product updated.");
    } else {
      addProduct(data);
      setNotice("Product added to your catalog.");
    }
    setShowEditor(false);
    setEditingProduct(undefined);
    setPage(1);
  };

  const removeProduct = (product: Product) => {
    if (!window.confirm(`Remove "${product.name}" from the catalog?`)) return;
    try {
      deleteProduct(product.id);
      if (selectedProductId === product.id) setSelectedProductId(null);
      setNotice("Product removed.");
    } catch (error) {
      console.error("Could not remove product.", error);
      setNotice("Product could not be removed from this browser.");
    }
  };


  useEffect(() => {
    let cancelled = false;

    const fetchCategories = async () => {
      try {
        const options = await getAllCategories();


        if (!cancelled) {
          setAllCategories(options);
        }
      } catch (error) {
        console.error("Failed to load category options:", error);

        if (!cancelled) {
          setCategoryError(
            error instanceof Error
              ? error.message
              : "Failed to load category options."
          );
        }
      }
    };

    void fetchCategories();

    return () => {
      cancelled = true;
    };
  }, []);



  return (
    <section>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold">Product catalog</h2>
          <p className="mt-1 text-sm text-muted">{products.length} products · manage details, specifications, tags and stock</p>
        </div>
        <button type="button" onClick={() => { setEditingProduct(undefined); setShowEditor(true); }} className="rounded-full bg-[#1b211a] px-5 py-3 text-sm font-extrabold text-white transition hover:bg-primary hover:text-[#1b211a]">
          + Add product
        </button>
      </div>

      {notice && <p role="status" className="mb-4 text-sm font-bold text-[#607a2b]">{notice}</p>}
      {showEditor && (
        <ProductEditor
          key={editingProduct?.id ?? "new-product"}
          product={editingProduct}
          onSave={saveProduct}
          allCategories={allCategories}
          onCancel={() => { setShowEditor(false); setEditingProduct(undefined); }}
        />
      )}

      <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_200px]">
        <input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} className="h-11 rounded-xl border border-border bg-white px-4 text-sm outline-none focus:border-primary" placeholder="Search title, category or subtitle" />
        <select value={stockFilter} onChange={(event) => { setStockFilter(event.target.value); setPage(1); }} className="h-11 rounded-xl border border-border bg-white px-3 text-sm outline-none focus:border-primary">
          <option value="all">All stock statuses</option>
          <option value="in">In stock</option>
          <option value="low">Low stock</option>
          <option value="out">Out of stock</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border bg-white">
        <table className="w-full min-w-[850px] border-collapse text-left">
          <thead className="bg-[#f5f6f1] text-sm uppercase tracking-wider text-muted">
            <tr>
              <th scope="col" className="px-4 py-3 font-extrabold">Product</th>
              <th scope="col" className="px-4 py-3 font-extrabold">Category</th>
              <th scope="col" className="px-4 py-3 font-extrabold">Price</th>
              <th scope="col" className="px-4 py-3 font-extrabold">Stock</th>
              <th scope="col" className="px-4 py-3 font-extrabold">Tags</th>
              <th scope="col" className="px-4 py-3 text-right font-extrabold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#eff0eb]">
            {visibleProducts.map((product) => {
              const stock = product.stock ?? 0;
              const status = inventoryStatus(stock);
              return (
                <tr key={product.id} className="align-middle hover:bg-[#fbfcf9]">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <ImagePreview
                        src={product.image}
                        alt={`${product.name} product`}
                        width={48}
                        height={48}
                        className="block size-12 shrink-0 overflow-hidden rounded-lg bg-[#f1f3ed]"
                        imageClassName="size-full object-cover"
                      />
                      <button type="button" onClick={() => setSelectedProductId(product.id)} className="max-w-64 text-left text-sm font-extrabold hover:text-[#66802e]">
                        {product.name}
                        <span className="mt-1 block text-sm font-normal text-muted">View product details</span>
                      </button>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm">
                    {product.category}
                    {product.subcategory && <span className="mt-1 block text-sm text-muted">{product.subcategory}</span>}
                  </td>
                  <td className="px-4 py-3 text-sm font-bold">৳{product.price.toLocaleString("en-US")}</td>
                  <td className="px-4 py-3">
                    <span className={`whitespace-nowrap rounded-full px-2.5 py-1 text-sm font-extrabold ${status.className}`}>{status.label} · {stock}</span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex max-w-48 flex-wrap gap-1">
                      {product.tags.map((tag) => <span key={tag} className="rounded-full bg-[#f0f2ec] px-2 py-1 text-sm font-bold text-[#59614f]">{tag}</span>)}
                      {product.tags.length === 0 && <span className="text-sm text-muted">—</span>}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button type="button" onClick={() => setSelectedProductId(product.id)} className="rounded-full border border-border px-3 py-2 text-sm font-bold hover:border-primary">Details</button>
                      <button type="button" onClick={() => { setEditingProduct(product); setShowEditor(true); }} className="rounded-full border border-border px-3 py-2 text-sm font-bold hover:border-primary">Edit</button>
                      <button type="button" onClick={() => removeProduct(product)} aria-label={`Remove ${product.name}`} className="rounded-full border border-[#efd2cc] px-3 py-2 text-sm font-bold text-[#a94336] hover:bg-[#fff4f1]">Remove</button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {visibleProducts.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-12 text-center text-sm text-muted">No products match these filters.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
        <span className="text-muted">
          Showing {visibleProducts.length ? (currentPage - 1) * productPageSize + 1 : 0}–{Math.min(currentPage * productPageSize, filteredProducts.length)} of {filteredProducts.length} products · Page {currentPage} of {pageCount}
        </span>
        <div className="flex gap-2">
          <button type="button" disabled={currentPage <= 1} onClick={() => setPage(currentPage - 1)} className="rounded-full border border-border bg-white px-4 py-2 font-bold disabled:opacity-40">Previous</button>
          <button type="button" disabled={currentPage >= pageCount} onClick={() => setPage(currentPage + 1)} className="rounded-full border border-border bg-white px-4 py-2 font-bold disabled:opacity-40">Next</button>
        </div>
      </div>

      {selectedProduct && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-[#111711]/65 p-4" onClick={() => setSelectedProductId(null)}>
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-details-title"
            onClick={(event) => event.stopPropagation()}
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl sm:p-7"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-sm font-extrabold uppercase tracking-[0.16em] text-[#7e9d38]">Product details</p>
                <h3 id="product-details-title" className="mt-1 text-xl font-extrabold">{selectedProduct.name}</h3>
              </div>
              <button type="button" onClick={() => setSelectedProductId(null)} className="rounded-full border border-border px-4 py-2 text-sm font-bold">Close</button>
            </div>
            <div className="mt-5 grid grid-cols-3 gap-3">
              {selectedProduct.images.map((image, index) => (
                <ImagePreview
                  key={`${image}-${index}`}
                  src={image}
                  alt={`${selectedProduct.name} image ${index + 1}`}
                  width={360}
                  height={260}
                  className="block h-32 w-full overflow-hidden rounded-xl bg-[#f1f3ed] sm:h-44"
                  imageClassName="size-full object-cover"
                />
              ))}
            </div>
            <dl className="mt-5 grid gap-3 rounded-2xl bg-[#f7f8f4] p-4 sm:grid-cols-2">
              <div><dt className="text-sm font-bold text-muted">Category</dt><dd className="mt-1 text-sm font-extrabold">{selectedProduct.category}{selectedProduct.subcategory ? ` · ${selectedProduct.subcategory}` : ""}</dd></div>
              <div><dt className="text-sm font-bold text-muted">Price / stock</dt><dd className="mt-1 text-sm font-extrabold">৳{selectedProduct.price.toLocaleString("en-US")} · {selectedProduct.stock ?? 0} units</dd></div>
              {selectedProduct.subtitle && <div className="sm:col-span-2"><dt className="text-sm font-bold text-muted">Subtitle</dt><dd className="mt-1 text-sm">{selectedProduct.subtitle}</dd></div>}
              <div className="sm:col-span-2"><dt className="text-sm font-bold text-muted">Description</dt><dd className="mt-1 whitespace-pre-wrap text-sm leading-5">{selectedProduct.description}</dd></div>
            </dl>
            {selectedSpecifications.length > 0 ? (
              <div className="mt-5">
                <h4 className="text-sm font-extrabold">Specifications</h4>
                <dl className="mt-2 grid gap-2 sm:grid-cols-2">
                  {selectedSpecifications.map((specification, index) => (
                    <div key={`${specification.name}-${index}`} className="flex justify-between gap-3 rounded-xl bg-[#f7f8f4] px-3 py-2 text-sm">
                      <dt className="font-bold text-muted">
                        {specification.name}
                        <span className="ml-1 font-normal">({specification.valueType ?? "text"})</span>
                      </dt>
                      <dd className={`text-right ${specification.valueType === "textarea" ? "whitespace-pre-wrap" : ""}`}>
                        {specification.valueType === "dropdown"
                          ? `Customer chooses: ${(specification.choices ?? []).join(", ")}`
                          : specification.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            ) : null}
            <button type="button" onClick={() => { setEditingProduct(selectedProduct); setShowEditor(true); setSelectedProductId(null); }} className="mt-5 rounded-full bg-[#1b211a] px-5 py-3 text-sm font-extrabold text-white hover:bg-primary hover:text-[#1b211a]">Edit product</button>
          </section>
        </div>
      )}
    </section>
  );
}
