
"use client";

import {
  useCallback,
  useEffect,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";

import ImagePreview from "@/app/components/ui/ImagePreview";

import type { Specificationtype } from "@/app/data/products";

import { compressImageFile } from "@/app/utils/compressImage";

import {
  getAllCategories,
  type CategoryOption,
} from "@/app/server/services/category/categoriesaction";

import { getSubCategoryByCategoryId } from "@/app/server/services/subcategory/subcategoryaction";

import {
  createProduct,
  updateProduct,
  getPaginatedProducts,
  getProductById,
  type ProductDetails,
} from "@/app/server/services/product/productfirebaseactions";

import {
  CATEGORY_TYPES,
  ProductListItem,
  ProductPublishStatus,
  ProductSpecification,
  ProductTag,
} from "@/app/server/services/product/productType";

// --------------------------------------------------
// TYPES
// --------------------------------------------------

export type CategoryType =
  (typeof CATEGORY_TYPES)[number]["value"];

const PRODUCT_PAGE_SIZE = 10;
const MAX_IMAGE_SIZE = 8 * 1024 * 1024;

type ProductFormData = {
  name: string;
  subtitle: string;
  category: string;
  subcategory?: string;
  categoryType: CategoryType;
  price: number;
  oldPrice?: number;
  stock: number;
  description: string;
  images: string[];
  tags: ProductTag[];
  publishStatus: ProductPublishStatus;
  specifications: ProductSpecification[];
};

type ProductEditorProps = {
  product?: ProductDetails;
  allCategories: CategoryOption[];
  onSave: (
    data: ProductFormData,
    productId?: string
  ) => Promise<void>;
  onCancel: () => void;
  onCreateSuccess: () => void;
};

const editableTags = Object.values(ProductTag);

// --------------------------------------------------
// HELPERS
// --------------------------------------------------

function getProductImages(product?: ProductDetails): string[] {
  return Array.from({ length: 3 }, (_, index) => {
    return product?.imageUrls?.[index] ?? "";
  });
}

function getInitialSpecifications(
  product?: ProductDetails
): ProductSpecification[] {
  if (!product?.specifications) return [];

  return product.specifications.map((item) => ({
    name: item.name ?? "",
    value: item.value ?? "",
    type: item.type ?? "text",
    options: [...(item.options ?? [])],
  }));
}

function getInitialCategoryType(
  product?: ProductDetails
): CategoryType | "" {
  const value = String(product?.categoryType ?? "");

  return CATEGORY_TYPES.some((item) => item.value === value)
    ? (value as CategoryType)
    : "";
}

function inventoryStatus(stock: number) {
  if (stock <= 0) {
    return {
      label: "Out of stock",
      className: "bg-[#fde8e7] text-[#b42318]",
    };
  }

  if (stock < 5) {
    return {
      label: "Low stock",
      className: "bg-[#fff4dd] text-[#8a5a00]",
    };
  }

  return {
    label: "In stock",
    className: "bg-[#eaf1dc] text-[#506b20]",
  };
}

// --------------------------------------------------
// PRODUCT EDITOR
// --------------------------------------------------

function ProductEditor({
  product,
  allCategories,
  onSave,
  onCancel,
  onCreateSuccess,
}: ProductEditorProps) {
  const [images, setImages] = useState<string[]>(
    () => getProductImages(product)
  );

  const [tags, setTags] = useState<ProductTag[]>(() => {
    return Object.values(ProductTag);
  });
  const [specifications, setSpecifications] = useState<
    ProductSpecification[]
  >(() => getInitialSpecifications(product));

  const [categoryId, setCategoryId] = useState(
    product?.category ?? ""
  );

  const [subcategoryId, setSubcategoryId] = useState(
    product?.subcategory ?? ""
  );

  const [categoryType, setCategoryType] = useState<
    CategoryType | ""
  >(() => getInitialCategoryType(product));

  const [publishStatus, setPublishStatus] =
    useState<ProductPublishStatus>(
      product?.publishStatus ?? ProductPublishStatus.PUBLISH
    );

  const [subcategories, setSubcategories] = useState<
    { id: string; name: string }[]
  >([]);

  const [subcategoriesLoading, setSubcategoriesLoading] =
    useState(false);

  const [imageError, setImageError] = useState("");
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  // --------------------------------------------------
  // LOAD SUBCATEGORIES
  // --------------------------------------------------

  useEffect(() => {
    let cancelled = false;

    async function fetchSubcategories() {
      if (!categoryId) {
        setSubcategories([]);
        return;
      }

      setSubcategoriesLoading(true);

      try {
        const result = await getSubCategoryByCategoryId(categoryId);

        if (cancelled) return;

        setSubcategories(result);

        // Keep existing subcategory only if it belongs to this category.
        if (
          subcategoryId &&
          !result.some((item) => item.id === subcategoryId)
        ) {
          setSubcategoryId("");
        }
      } catch (error) {
        console.error("Subcategory loading error:", error);

        if (!cancelled) {
          setSubcategories([]);
        }
      } finally {
        if (!cancelled) {
          setSubcategoriesLoading(false);
        }
      }
    }

    void fetchSubcategories();

    return () => {
      cancelled = true;
    };
    // Subcategory should reload when category changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categoryId]);

  // --------------------------------------------------
  // IMAGE HANDLER
  // --------------------------------------------------

  const handleImageChange = async (
    index: number,
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const input = event.currentTarget;
    const file = input.files?.[0];

    setImageError("");

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setImageError("Choose a valid image file.");
      input.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setImageError("Each image must be smaller than 8 MB.");
      input.value = "";
      return;
    }

    try {
      const compressedImage = await compressImageFile(file, {
        maxDimension: 1200,
        quality: 0.72,
        maxDataUrlLength: 360_000,
      });

      setImages((current) => {
        const updated = [...current];
        updated[index] = compressedImage;
        return updated;
      });
    } catch (error) {
      setImageError(
        error instanceof Error
          ? error.message
          : "Image preparation failed."
      );
    } finally {
      input.value = "";
    }
  };

  // --------------------------------------------------
  // SPECIFICATION HANDLERS
  // --------------------------------------------------

  const updateSpecification = (
    index: number,
    changes: Partial<ProductSpecification>
  ) => {
    setSpecifications((current) =>
      current.map((item, itemIndex) =>
        itemIndex === index
          ? { ...item, ...changes }
          : item
      )
    );
  };

  const updateSpecificationType = (
    index: number,
    type: Specificationtype
  ) => {
    setSpecifications((current) =>
      current.map((item, itemIndex) => {
        if (itemIndex !== index) return item;

        const options = item.options?.length
          ? item.options
          : item.value.trim()
            ? [item.value.trim()]
            : [];

        return {
          ...item,
          type,
          value: type === "dropdown" ? "" : item.value,
          options:
            type === "dropdown" ? options : item.options,
        };
      })
    );
  };

  const updateSpecificationoptions = (
    index: number,
    value: string
  ) => {
    setSpecifications((current) =>
      current.map((item, itemIndex) =>
        itemIndex === index
          ? {
            ...item,
            options: value.split(",").map((choice) => choice.trim()),
          }
          : item
      )
    );
  };

  // --------------------------------------------------
  // SUBMIT PRODUCT
  // --------------------------------------------------

  const submitProduct = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (saving) return;

    setFormError("");
    setImageError("");

    if (!categoryId) {
      setFormError("Please select a category.");
      return;
    }

    if (!categoryType) {
      setFormError("Please select a category type.");
      return;
    }

    if (images.length !== 3 || images.some((image) => !image)) {
      setFormError("Add all three product images.");
      return;
    }

    const formData = new FormData(event.currentTarget);

    const name = String(formData.get("name") ?? "").trim();
    const subtitle = String(formData.get("subtitle") ?? "").trim();
    const description = String(
      formData.get("description") ?? ""
    ).trim();

    const price = Number(formData.get("price"));
    const stock = Number(formData.get("stock"));

    const oldPriceInput = String(
      formData.get("oldPrice") ?? ""
    ).trim();

    if (!name) {
      setFormError("Product name is required.");
      return;
    }

    if (
      !Number.isFinite(price) ||
      price <= 0 ||
      !Number.isInteger(stock) ||
      stock < 0
    ) {
      setFormError("Enter a valid price and stock quantity.");
      return;
    }

    if (
      oldPriceInput &&
      (!Number.isFinite(Number(oldPriceInput)) ||
        Number(oldPriceInput) <= 0)
    ) {
      setFormError("Enter a valid compare-at price.");
      return;
    }

    if (
      oldPriceInput &&
      Number(oldPriceInput) <= price
    ) {
      setFormError("Compare-at price must be greater than the selling price.");
      return;
    }

    // Validate specifications.
    const specificationNames = specifications.map((item) =>
      item.name.trim().toLowerCase()
    );

    const invalidSpecification = specifications.some((item) => {
      const type = item.type ?? "text";

      const options = (item.options ?? [])
        .map((choice) => choice.trim())
        .filter(Boolean);

      return (
        !item.name.trim() ||
        (type === "dropdown"
          ? options.length === 0
          : !item.value.trim())
      );
    });

    const duplicateSpecificationNames =
      new Set(specificationNames).size !==
      specificationNames.length;

    if (invalidSpecification || duplicateSpecificationNames) {
      setFormError(
        "Give each specification a unique name and complete its value or dropdown options."
      );
      return;
    }

    setSaving(true);

    try {
      const productData: ProductFormData = {
        name,
        subtitle,
        category: categoryId,
        subcategory: subcategoryId || undefined,
        categoryType,
        price,
        oldPrice: oldPriceInput
          ? Number(oldPriceInput)
          : undefined,
        stock,
        description,
        images: [...images],
        tags: [...tags],
        publishStatus,
        specifications: specifications.map((item) => {
          const type = item.type ?? "text";

          return {
            name: item.name.trim(),
            value:
              type === "dropdown"
                ? ""
                : item.value.trim(),
            type,
            options:
              type === "dropdown"
                ? [
                  ...new Set(
                    (item.options ?? [])
                      .map((choice) => choice.trim())
                      .filter(Boolean)
                  ),
                ]
                : [],
          };
        }),
      };

      if (product?.id) {
        await onSave(productData, product.id);
      } else {
        await createProduct(productData);
        onCreateSuccess();
      }
    } catch (error) {
      console.error("Product save error:", error);

      setFormError(
        error instanceof Error
          ? error.message
          : "Could not save product."
      );
    } finally {
      setSaving(false);
    }
  };

  // --------------------------------------------------
  // EDITOR UI
  // --------------------------------------------------

  return (
    <form
      onSubmit={submitProduct}
      className="mb-6 rounded-3xl border border-[#dfe5d3] bg-[#f7f9f2] p-5 sm:p-7"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-extrabold uppercase tracking-[0.18em] text-[#7e9d38]">
            Product editor
          </p>

          <h3 className="mt-1 text-xl font-extrabold">
            {product ? "Update product" : "Add a product"}
          </h3>
        </div>

        <button
          type="button"
          onClick={onCancel}
          disabled={saving}
          className="rounded-full border border-border bg-white px-4 py-2 text-sm font-bold disabled:opacity-50"
        >
          Close
        </button>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">

        {/* PRODUCT NAME */}

        <label className="block sm:col-span-2">
          <span className="mb-2 block text-sm font-bold">
            Product name / title *
          </span>

          <input
            required
            name="name"
            defaultValue={product?.name ?? ""}
            maxLength={120}
            className="h-11 w-full rounded-xl border border-border bg-white px-3 text-sm outline-none focus:border-primary"
            placeholder="Product title"
          />
        </label>

        {/* CATEGORY */}

        <label className="block">
          <span className="mb-2 block text-sm font-bold">
            Category *
          </span>

          <select
            required
            value={categoryId}
            onChange={(event) => {
              setCategoryId(event.target.value);
              setSubcategoryId("");
            }}
            className="h-11 w-full rounded-xl border border-border bg-white px-3 text-sm"
          >
            <option value="">Select category</option>

            {allCategories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </label>

        {/* SUBCATEGORY */}

        <label className="block">
          <span className="mb-2 block text-sm font-bold">
            Subcategory (optional)
          </span>

          <select
            value={subcategoryId}
            onChange={(event) =>
              setSubcategoryId(event.target.value)
            }
            disabled={!categoryId || subcategoriesLoading}
            className="h-11 w-full rounded-xl border border-border bg-white px-3 text-sm disabled:bg-gray-100"
          >
            <option value="">
              {subcategoriesLoading
                ? "Loading..."
                : "Select subcategory"}
            </option>

            {subcategories.map((subcategory) => (
              <option key={subcategory.id} value={subcategory.id}>
                {subcategory.name}
              </option>
            ))}
          </select>
        </label>

        {/* CATEGORY TYPE */}

        <label className="block">
          <span className="mb-2 block text-sm font-bold">
            Category Type *
          </span>

          <select
            required
            value={categoryType}
            onChange={(event) =>
              setCategoryType(event.target.value as CategoryType | "")
            }
            className="h-11 w-full rounded-xl border border-border bg-white px-3 text-sm"
          >
            <option value="">Select category type</option>

            {CATEGORY_TYPES.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </label>

        {/* SUBTITLE */}

        <label className="block">
          <span className="mb-2 block text-sm font-bold">
            Subtitle
          </span>

          <input
            name="subtitle"
            defaultValue={product?.subtitle ?? ""}
            maxLength={160}
            className="h-11 w-full rounded-xl border border-border bg-white px-3 text-sm"
            placeholder="Short product subtitle"
          />
        </label>

        {/* PRICE */}

        <label className="block">
          <span className="mb-2 block text-sm font-bold">
            Price (৳) *
          </span>

          <input
            required
            name="price"
            type="number"
            min="0.01"
            step="0.01"
            defaultValue={product?.price ?? ""}
            className="h-11 w-full rounded-xl border border-border bg-white px-3 text-sm"
          />
        </label>

        {/* STOCK */}

        <label className="block">
          <span className="mb-2 block text-sm font-bold">
            Stock quantity *
          </span>

          <input
            required
            name="stock"
            type="number"
            min="0"
            step="1"
            defaultValue={product?.stock ?? 10}
            className="h-11 w-full rounded-xl border border-border bg-white px-3 text-sm"
          />
        </label>

        {/* OLD PRICE */}

        <label className="block">
          <span className="mb-2 block text-sm font-bold">
            Compare-at price
          </span>

          <input
            name="oldPrice"
            type="number"
            min="0"
            step="0.01"
            defaultValue={product?.oldPrice ?? ""}
            className="h-11 w-full rounded-xl border border-border bg-white px-3 text-sm"
          />
        </label>

        {/* SPECIFICATIONS */}

        <fieldset className="sm:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <legend className="text-sm font-bold">
              Product specifications
            </legend>

            <button
              type="button"
              onClick={() =>
                setSpecifications((current) => [
                  ...current,
                  {
                    name: "",
                    value: "",
                    type: "text",
                    options: [],
                  },
                ])
              }
              className="rounded-full border border-border bg-white px-3 py-2 text-sm font-bold"
            >
              + Add specification
            </button>
          </div>

          <div className="mt-3 space-y-3">
            {specifications.map((item, index) => {
              const type = item.type ?? "text";

              return (
                <div
                  key={index}
                  className="grid gap-3 rounded-2xl border border-border bg-white p-3 sm:grid-cols-[0.8fr_0.8fr_1.5fr_auto]"
                >
                  <label>
                    <span className="mb-1.5 block text-sm font-bold text-muted">
                      Specification name
                    </span>

                    <input
                      value={item.name}
                      onChange={(event) =>
                        updateSpecification(index, {
                          name: event.target.value,
                        })
                      }
                      maxLength={50}
                      className="h-10 w-full rounded-lg border border-border px-3 text-sm"
                      placeholder="Material"
                    />
                  </label>

                  <label>
                    <span className="mb-1.5 block text-sm font-bold text-muted">
                      Value type
                    </span>

                    <select
                      value={type}
                      onChange={(event) =>
                        updateSpecificationType(
                          index,
                          event.target.value as Specificationtype
                        )
                      }
                      className="h-10 w-full rounded-lg border border-border bg-white px-3 text-sm"
                    >
                      <option value="text">Text</option>
                      <option value="textarea">Textarea</option>
                      <option value="dropdown">Dropdown / select</option>
                    </select>
                  </label>

                  <div>
                    {type === "text" && (
                      <label className="block">
                        <span className="mb-1.5 block text-sm font-bold text-muted">
                          Value
                        </span>

                        <input
                          value={item.value}
                          onChange={(event) =>
                            updateSpecification(index, {
                              value: event.target.value,
                            })
                          }
                          maxLength={160}
                          className="h-10 w-full rounded-lg border border-border px-3 text-sm"
                          placeholder="Handmade glass beads"
                        />
                      </label>
                    )}

                    {type === "textarea" && (
                      <label className="block">
                        <span className="mb-1.5 block text-sm font-bold text-muted">
                          Value
                        </span>

                        <textarea
                          value={item.value}
                          onChange={(event) =>
                            updateSpecification(index, {
                              value: event.target.value,
                            })
                          }
                          maxLength={1000}
                          rows={3}
                          className="w-full rounded-lg border border-border px-3 py-2 text-sm"
                          placeholder="Care instructions..."
                        />
                      </label>
                    )}

                    {type === "dropdown" && (
                      <label className="block">
                        <span className="mb-1.5 block text-sm font-bold text-muted">
                          options (comma-separated)
                        </span>

                        <input
                          value={(item.options ?? []).join(", ")}
                          onChange={(event) =>
                            updateSpecificationoptions(
                              index,
                              event.target.value
                            )
                          }
                          className="h-10 w-full rounded-lg border border-border px-3 text-sm"
                          placeholder="M, L, XL, XXL"
                        />

                        <p className="mt-1 text-xs text-muted">
                          Customers choose one option.
                        </p>
                      </label>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setSpecifications((current) =>
                        current.filter((_, i) => i !== index)
                      )
                    }
                    className="self-end rounded-lg px-3 py-2 text-sm font-bold text-red-600 hover:bg-red-50"
                  >
                    Remove
                  </button>
                </div>
              );
            })}

            {specifications.length === 0 && (
              <p className="rounded-xl border border-dashed border-border bg-white p-5 text-center text-sm text-muted">
                No specifications added yet.
              </p>
            )}
          </div>
        </fieldset>

        {/* TAGS AND STATUS */}

        <div className="flex flex-col gap-5 sm:col-span-2 sm:flex-row">
          <fieldset className="min-w-0 flex-1">
            <legend className="mb-2 text-sm font-bold">
              Product tags
            </legend>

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
                          ? current.filter((item) => item !== tag)
                          : [...current, tag]
                      )
                    }
                    className="sr-only"
                  />

                  {tag}
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="min-w-0 flex-1">
            <legend className="mb-2 text-sm font-bold">
              Publish Status
            </legend>

            <div className="flex flex-wrap gap-2">
              {Object.values(ProductPublishStatus).map((status) => (
                <label
                  key={status}
                  className={`cursor-pointer rounded-full border px-3 py-2 text-sm font-bold ${publishStatus === status
                      ? "border-primary bg-blush text-[#465e1f]"
                      : "border-border bg-white text-muted"
                    }`}
                >
                  <input
                    type="radio"
                    name="publishStatus"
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

        {/* IMAGES */}

        <div className="sm:col-span-2">
          <p className="text-sm font-bold">
            Product images *
            <span className="ml-2 font-normal text-muted">
              Upload exactly three
            </span>
          </p>

          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            {[0, 1, 2].map((index) => (
              <div
                key={index}
                className="rounded-2xl border border-dashed border-[#cbd1c1] bg-white p-3"
              >
                <span className="mb-2 block text-sm font-bold">
                  Image {index + 1}
                </span>

                {images[index] ? (
                  <ImagePreview
                    src={images[index]}
                    alt={`Product image ${index + 1}`}
                    width={320}
                    height={200}
                    className="mb-3 block h-36 w-full overflow-hidden rounded-xl"
                    imageClassName="size-full object-cover"
                  />
                ) : (
                  <div className="mb-3 flex h-36 items-center justify-center rounded-xl bg-[#f2f4ed] text-3xl text-[#8b947e]">
                    +
                  </div>
                )}

                <label className="block">
                  <span className="mb-2 block text-xs font-semibold text-muted">
                    {images[index] ? "Replace image" : "Choose image"}
                  </span>

                  <input
                    required={!images[index]}
                    type="file"
                    accept="image/*"
                    onChange={(event) =>
                      void handleImageChange(index, event)
                    }
                    className="w-full text-sm file:mr-2 file:rounded-full file:border-0 file:bg-[#edf4df] file:px-3 file:py-1.5 file:text-sm file:font-bold"
                  />
                </label>
              </div>
            ))}
          </div>

          <p className="mt-2 text-sm text-muted">
            Existing images remain unchanged unless you replace them.
            Maximum 8 MB each.
          </p>

          {imageError && (
            <p role="alert" className="mt-2 text-sm font-bold text-red-600">
              {imageError}
            </p>
          )}
        </div>

        {/* DESCRIPTION */}

        <label className="block sm:col-span-2">
          <span className="mb-2 block text-sm font-bold">
            Description *
          </span>

          <textarea
            required
            name="description"
            rows={4}
            maxLength={3000}
            defaultValue={product?.description ?? ""}
            className="w-full rounded-xl border border-border bg-white px-3 py-2.5 text-sm"
            placeholder="Describe this product..."
          />
        </label>
      </div>

      {formError && (
        <p
          role="alert"
          className="mt-4 rounded-xl bg-[#fff0ee] px-4 py-3 text-sm font-bold text-[#a94336]"
        >
          {formError}
        </p>
      )}

      <button
        type="submit"
        disabled={saving}
        className="mt-5 rounded-full bg-[#1b211a] px-5 py-3 text-sm font-extrabold text-white disabled:opacity-50"
      >
        {saving
          ? "Saving..."
          : product
            ? "Save changes"
            : "Create product"}
      </button>
    </form>
  );
}

// --------------------------------------------------
// TABLE SKELETON
// --------------------------------------------------

function ProductTableSkeleton() {
  return (
    <>
      {Array.from({ length: 6 }).map((_, index) => (
        <tr key={index} className="animate-pulse">
          {Array.from({ length: 9 }).map((__, cellIndex) => (
            <td key={cellIndex} className="px-4 py-3">
              <div className="h-4 w-20 rounded bg-gray-200" />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}

// --------------------------------------------------
// MAIN ADMIN PRODUCT PANEL
// --------------------------------------------------

export default function AdminProductsPanel() {
  const [search, setSearch] = useState("");
  const [stockFilter, setStockFilter] = useState("all");

  // IMPORTANT:
  // ProductListItem is only for table data.
  // ProductDetails is only for editor/details data.

  const [editingProduct, setEditingProduct] =
    useState<ProductDetails | undefined>();

  const [showEditor, setShowEditor] = useState(false);
  const [notice, setNotice] = useState("");

  const [allCategories, setAllCategories] = useState<
    CategoryOption[]
  >([]);

  const [categoryLoading, setCategoryLoading] = useState(true);
  const [categoryError, setCategoryError] = useState("");

  const [productsItem, setProductsItem] = useState<
    ProductListItem[]
  >([]);

  const [currentPageofProduct, setCurrentPageofProduct] =
    useState(1);

  const [totalPages, setTotalPages] = useState(0);
  const [totalProducts, setTotalProducts] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [refreshKey, setRefreshKey] = useState(0);

  const [detailsProduct, setDetailsProduct] =
    useState<ProductDetails | null>(null);

  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState("");

  // --------------------------------------------------
  // FETCH CATEGORIES
  // --------------------------------------------------

  useEffect(() => {
    let cancelled = false;

    async function fetchCategories() {
      setCategoryLoading(true);
      setCategoryError("");

      try {
        const result = await getAllCategories();

        if (!cancelled) {
          setAllCategories(result);
        }
      } catch (error) {
        if (!cancelled) {
          setCategoryError(
            error instanceof Error
              ? error.message
              : "Failed to load categories."
          );
        }
      } finally {
        if (!cancelled) {
          setCategoryLoading(false);
        }
      }
    }

    void fetchCategories();

    return () => {
      cancelled = true;
    };
  }, []);

  // --------------------------------------------------
  // FETCH PRODUCTS
  // --------------------------------------------------

  const loadProducts = useCallback(
    async (page: number, cancelledCheck: () => boolean) => {
      try {
        const result = await getPaginatedProducts(
          page,
          PRODUCT_PAGE_SIZE,
          ProductPublishStatus.PUBLISH
        );

        if (cancelledCheck()) return;

        setProductsItem(result.products);
        setCurrentPageofProduct(result.currentPage);
        setTotalPages(result.totalPages);
        setTotalProducts(result.totalProducts);
        setError("");
      } catch (error) {
        if (cancelledCheck()) return;

        setError(
          error instanceof Error
            ? error.message
            : "Failed to load products."
        );

        setProductsItem([]);
      } finally {
        if (!cancelledCheck()) {
          setLoading(false);
        }
      }
    },
    []
  );

  useEffect(() => {
    let cancelled = false;

    async function fetchProducts() {
      setLoading(true);
      setError("");

      await loadProducts(
        currentPageofProduct,
        () => cancelled
      );
    }

    void fetchProducts();

    return () => {
      cancelled = true;
    };
  }, [currentPageofProduct, refreshKey, loadProducts]);

  // --------------------------------------------------
  // CREATE SUCCESS
  // --------------------------------------------------

  const handleCreateSuccess = () => {
    setNotice("Product created successfully.");
    setShowEditor(false);
    setEditingProduct(undefined);
    setRefreshKey((current) => current + 1);
  };

  // --------------------------------------------------
  // SAVE / UPDATE PRODUCT
  // --------------------------------------------------

  const saveProduct = async (
    data: ProductFormData,
    productId?: string
  ) => {
    if (!productId) {
      throw new Error("Product ID is required for updating.");
    }

    await updateProduct(productId, data);

    setNotice("Product updated successfully.");
    setShowEditor(false);
    setEditingProduct(undefined);

    setRefreshKey((current) => current + 1);
  };

  // --------------------------------------------------
  // PRODUCT DETAILS
  // --------------------------------------------------

  const handleProductDetails = async (productId: string) => {
    setDetailsLoading(true);
    setDetailsError("");
    setDetailsProduct(null);

    try {
      const result = await getProductById(productId);

      if (!result) {
        setDetailsError("Product not found.");
        return;
      }

      console.log("result", result)
      setDetailsProduct(result);
    } catch (error) {
      setDetailsError(
        error instanceof Error
          ? error.message
          : "Failed to load product details."
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const closeDetails = () => {
    setDetailsProduct(null);
    setDetailsError("");
    setDetailsLoading(false);
  };


  // --------------------------------------------------
  // EDIT PRODUCT
  // --------------------------------------------------

  const handleEditProduct = async (product: ProductListItem) => {
    setError("");
    setNotice("");
    setLoading(true);

    try {
      // Always fetch the complete product before editing.
      const fullProduct = await getProductById(product.id);

      if (!fullProduct) {
        throw new Error("Product not found.");
      }

      setEditingProduct(fullProduct);
      setShowEditor(true);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to load product."
      );
    } finally {
      setLoading(false);
    }
  };

  // --------------------------------------------------
  // PAGINATION
  // --------------------------------------------------

  const handleProductPageChange = (page: number) => {
    if (loading || page < 1 || page > totalPages) return;

    setCurrentPageofProduct(page);
  };

  // --------------------------------------------------
  // FILTERS
  // --------------------------------------------------

  const filteredProducts = productsItem.filter((product) => {
    const searchTerm = search.toLowerCase().trim();

    const matchesSearch =
      !searchTerm ||
      product.name.toLowerCase().includes(searchTerm) ||
      product.category.toLowerCase().includes(searchTerm) ||
      (product.subtitle ?? "").toLowerCase().includes(searchTerm);

    const stock = product.stock ?? 0;

    const matchesStock =
      stockFilter === "all" ||
      (stockFilter === "in" && stock >= 5) ||
      (stockFilter === "low" && stock > 0 && stock < 5) ||
      (stockFilter === "out" && stock <= 0);

    return matchesSearch && matchesStock;
  });

  // --------------------------------------------------
  // RENDER
  // --------------------------------------------------

  return (
    <section>
      {/* HEADER */}

      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold">
            Product catalog
          </h2>

          <p className="mt-1 text-sm text-muted">
            {totalProducts} products · manage details, specifications,
            tags and stock
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingProduct(undefined);
            setNotice("");
            setShowEditor(true);
          }}
          className="rounded-full bg-[#1b211a] px-5 py-3 text-sm font-extrabold text-white hover:bg-primary hover:text-[#1b211a]"
        >
          + Add product
        </button>
      </div>

      {/* NOTIFICATIONS */}

      {notice && (
        <p
          role="status"
          className="mb-4 rounded-xl bg-[#edf4df] px-4 py-3 text-sm font-bold text-[#607a2b]"
        >
          {notice}
        </p>
      )}

      {categoryLoading && (
        <p className="mb-3 text-sm text-muted">
          Loading categories...
        </p>
      )}

      {categoryError && (
        <p className="mb-3 text-sm font-bold text-red-600">
          {categoryError}
        </p>
      )}

      {error && (
        <p className="mb-3 rounded-xl bg-red-50 px-4 py-3 text-sm font-bold text-red-600">
          {error}
        </p>
      )}

      {/* EDITOR */}

      {showEditor && (
        <ProductEditor
          key={editingProduct?.id ?? "new-product"}
          product={editingProduct}
          allCategories={allCategories}
          onSave={saveProduct}
          onCreateSuccess={handleCreateSuccess}
          onCancel={() => {
            setShowEditor(false);
            setEditingProduct(undefined);
          }}
        />
      )}

      {/* SEARCH AND FILTER */}

      <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_200px]">
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="h-11 rounded-xl border border-border bg-white px-4 text-sm"
          placeholder="Search title, category or subtitle"
        />

        <select
          value={stockFilter}
          onChange={(event) => setStockFilter(event.target.value)}
          className="h-11 rounded-xl border border-border bg-white px-3 text-sm"
        >
          <option value="all">All stock statuses</option>
          <option value="in">In stock</option>
          <option value="low">Low stock</option>
          <option value="out">Out of stock</option>
        </select>
      </div>

      {/* PRODUCT TABLE */}

      <div className="overflow-x-auto rounded-2xl border border-border bg-white">
        <table className="w-full min-w-[850px] border-collapse text-left">
          <thead className="bg-[#f5f6f1] text-sm uppercase tracking-normalr text-muted">
            <tr>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3">Tags</th>
              <th className="px-4 py-3">Created By</th>
              <th className="px-4 py-3">Date & Time</th>
              <th className="px-4 py-3">Publish Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#eff0eb]">
            {loading ? (
              <ProductTableSkeleton />
            ) : filteredProducts.length === 0 ? (
              <tr>
                <td
                  colSpan={9}
                  className="px-4 py-12 text-center text-sm text-muted"
                >
                  No products found.
                </td>
              </tr>
            ) : (
              filteredProducts.map((product) => {
                const stock = product.stock ?? 0;
                const status = inventoryStatus(stock);

                return (
                  <tr
                    key={product.id}
                    className="hover:bg-[#fbfcf9]"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <ImagePreview
                          src={product.image}
                          alt={product.name}
                          width={48}
                          height={48}
                          className="size-12 shrink-0 overflow-hidden rounded-lg"
                          imageClassName="size-full object-cover"
                        />

                        <button
                          type="button"
                          onClick={() =>
                            void handleProductDetails(product.id)
                          }
                          className="max-w-64 text-left text-sm font-extrabold hover:text-[#66802e]"
                        >
                          {product.name}

                          <span className="mt-1 block text-sm font-normal text-muted">
                            View product details
                          </span>
                        </button>
                      </div>
                    </td>

                    <td className="px-4 py-3 text-sm">
                      {product.category}
                    </td>

                    <td className="px-4 py-3 text-sm font-bold">
                      ৳{product.price.toLocaleString("en-US")}
                    </td>

                    <td className="px-4 py-3">
                      <span
                        className={`whitespace-nowrap rounded-full px-2.5 py-1 text-sm font-bold ${status.className}`}
                      >
                        {status.label} · {stock}
                      </span>
                    </td>

                    <td className="px-4 py-3">
                      <div className="flex max-w-60 flex-wrap gap-1">
                        {product.tags?.length
                          ? product.tags.map((tag, index) => (
                            <span
                              key={`${tag}-${index}`}
                              className="rounded-full bg-[#f0f2ec] px-2 py-1 text-sm font-bold"
                            >
                              {tag}
                            </span>
                          ))
                          : "—"}
                      </div>
                    </td>

                    <td className="px-4 py-3 text-sm font-bold">
                      {product.createdByName || "N/A"}
                    </td>

                    <td className="px-4 py-3 text-sm">
                      {product.createdAt ? (
                        <>
                          <div className="font-bold">
                            {product.createdAt.toLocaleDateString(
                              "en-GB",
                              {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                              }
                            )}
                          </div>

                          <div className="text-xs text-gray-500">
                            {product.createdAt.toLocaleTimeString(
                              "en-BD",
                              {
                                hour: "2-digit",
                                minute: "2-digit",
                                hour12: true,
                              }
                            )}
                          </div>
                        </>
                      ) : (
                        "N/A"
                      )}
                    </td>

                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${product.publishStatus === "Publish"
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-600"
                          }`}
                      >
                        {product.publishStatus}
                      </span>
                    </td>

                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            void handleProductDetails(product.id)
                          }
                          className="rounded-full border border-border px-3 py-2 text-sm font-bold"
                        >
                          Details
                        </button>

                        <button
                          type="button"
                          disabled={loading}
                          onClick={() =>
                            void handleEditProduct(product)
                          }
                          className="rounded-full border border-border px-3 py-2 text-sm font-bold disabled:opacity-50"
                        >
                          Edit
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* PAGINATION */}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
        <span className="text-muted">
          Showing{" "}
          {totalProducts > 0
            ? (currentPageofProduct - 1) * PRODUCT_PAGE_SIZE + 1
            : 0}
          –
          {Math.min(
            currentPageofProduct * PRODUCT_PAGE_SIZE,
            totalProducts
          )}
          {" "}of {totalProducts} products · Page{" "}
          {currentPageofProduct} of {totalPages}
        </span>

        <div className="flex gap-2">
          <button
            type="button"
            disabled={currentPageofProduct <= 1 || loading}
            onClick={() =>
              handleProductPageChange(currentPageofProduct - 1)
            }
            className="rounded-full border border-border bg-white px-4 py-2 font-bold disabled:opacity-40"
          >
            Previous
          </button>

          <button
            type="button"
            disabled={
              currentPageofProduct >= totalPages ||
              loading ||
              totalPages === 0
            }
            onClick={() =>
              handleProductPageChange(currentPageofProduct + 1)
            }
            className="rounded-full border border-border bg-white px-4 py-2 font-bold disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>

      {/* DETAILS MODAL */}

      {(detailsLoading || detailsError || detailsProduct) && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-[#111711]/55 p-3 sm:p-5"
          onClick={closeDetails}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-details-title"
            onClick={(event) => event.stopPropagation()}
            className="max-h-[88vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-[#e7ece0] bg-white p-4 shadow-xl sm:p-5"
          >
            {detailsLoading ? (
              <div className="py-16 text-center">
                <div className="mx-auto size-9 animate-spin rounded-full border-4 border-gray-200 border-t-[#7e9d38]" />

                <p className="mt-4 text-sm font-semibold text-gray-600">
                  Loading product details...
                </p>
              </div>
            ) : detailsError ? (
              <div className="py-12 text-center">
                <p className="font-bold text-red-600">
                  {detailsError}
                </p>

                <button
                  type="button"
                  onClick={closeDetails}
                  className="mt-4 rounded-full border border-gray-200 px-5 py-2 text-sm font-bold"
                >
                  Close
                </button>
              </div>
            ) : detailsProduct ? (
              <>
                {/* HEADER */}

                <div className="flex items-start justify-between gap-3 border-b border-gray-100 pb-2.5">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex items-center rounded-full bg-[#edf3e5] px-2.5 py-0.5 text-sm font-bold text-[#58752b]">
                        Product Details
                      </span>

                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-sm font-semibold ${detailsProduct.publishStatus === "Publish"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-gray-100 text-gray-600"
                          }`}
                      >
                        {detailsProduct.publishStatus || "Draft"}
                      </span>

                      <span className="ml-1 text-xs text-gray-600">
                        SKU: {detailsProduct.sku || "N/A"}
                      </span>
                    </div>

                    <h3
                      id="product-details-title"
                      className="mt-1 truncate text-base font-extrabold text-gray-900 sm:text-lg"
                    >
                      {detailsProduct.name}
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={closeDetails}
                    aria-label="Close modal"
                    className="flex size-8 shrink-0 items-center justify-center rounded-full border border-gray-200 bg-gray-50 text-xs text-gray-500 transition hover:bg-gray-100 hover:text-gray-800"
                  >
                    ✕
                  </button>
                </div>

                {/* IMAGES AND PRICES */}

                <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-12">
                  <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 lg:col-span-8">
                    {detailsProduct.imageUrls?.length ? (
                      detailsProduct.imageUrls
                        .slice(0, 6)
                        .map((image, index) => (
                          <ImagePreview
                            key={`${image}-${index}`}
                            src={image}
                            alt={`${detailsProduct.name} image ${index + 1}`}
                            width={180}
                            height={120}
                            className="block h-20 w-full overflow-hidden rounded-xl border border-gray-100 bg-[#f6f8f2]"
                            imageClassName="size-full object-cover transition duration-300 hover:scale-105"
                          />
                        ))
                    ) : (
                      <div className="col-span-full flex h-20 items-center justify-center rounded-xl border border-dashed border-gray-200 bg-[#fafbf8] text-xs font-medium text-gray-600">
                        No product images available
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-3 gap-2 lg:col-span-4 lg:grid-cols-1 lg:gap-1.5">
                    <div className="flex items-center justify-between rounded-xl border border-[#e4e9dc] bg-[#f4f8ee] px-3 py-1.5">
                      <span className="text-sm font-semibold text-[#6b8738]">
                        Price
                      </span>

                      <span className="text-xs font-extrabold text-[#1b211a] sm:text-sm">
                        ৳{detailsProduct.price.toLocaleString("en-US")}
                      </span>
                    </div>

                    <div className="flex items-center justify-between rounded-xl border border-gray-100 bg-[#fafbf8] px-3 py-1.5">
                      <span className="text-sm font-medium text-gray-600">
                        Old Price
                      </span>

                      <span className="text-xs font-bold text-gray-500 line-through sm:text-sm">
                        {detailsProduct.oldPrice != null
                          ? `৳${detailsProduct.oldPrice.toLocaleString("en-US")}`
                          : "N/A"}
                      </span>
                    </div>

                    <div className="flex items-center justify-between rounded-xl border border-gray-100 bg-[#fafbf8] px-3 py-1.5">
                      <span className="text-sm font-medium text-gray-600">
                        Stock
                      </span>

                      <span className="text-xs font-extrabold text-gray-800 sm:text-sm">
                        {detailsProduct.stock ?? 0} units
                      </span>
                    </div>
                  </div>
                </div>

                {/* GENERAL INFORMATION */}

                <div className="mt-3 rounded-2xl border border-[#edf0e6] bg-[#fafbf8] p-3">
                  <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    <div className="rounded-xl border border-gray-100 bg-white px-2.5 py-1.5">
                      <dt className="text-sm font-medium text-gray-600">
                        Category
                      </dt>

                      <dd className="truncate text-xs font-bold text-gray-800">
                        {detailsProduct.categoryName || "N/A"}
                      </dd>
                    </div>

                    <div className="rounded-xl border border-gray-100 bg-white px-2.5 py-1.5">
                      <dt className="text-sm font-medium text-gray-600">
                        Subcategory
                      </dt>

                      <dd className="truncate text-xs font-bold text-gray-800">
                        {detailsProduct.subcategory || "N/A"}
                      </dd>
                    </div>

                    <div className="rounded-xl border border-gray-100 bg-white px-2.5 py-1.5">
                      <dt className="text-sm font-medium text-gray-600">
                        Created By
                      </dt>

                      <dd className="truncate text-xs font-bold text-gray-800">
                        {detailsProduct.createdByName || "N/A"}
                      </dd>
                    </div>

                    <div className="rounded-xl border border-gray-100 bg-white px-2.5 py-1.5">
                      <dt className="text-sm font-medium text-gray-600">
                        Created At
                      </dt>

                      <dd className="truncate text-xs font-bold text-gray-800">
                        {detailsProduct.createdAt
                          ? detailsProduct.createdAt.toLocaleString(
                            "en-GB",
                            {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                              hour12: true,
                              timeZone: "Asia/Dhaka",
                            }
                          )
                          : "N/A"}
                      </dd>
                    </div>

                    <div className="col-span-2 rounded-xl border border-gray-100 bg-white px-2.5 py-1.5">
                      <dt className="text-sm font-medium text-gray-600">
                        Subtitle
                      </dt>

                      <dd className="line-clamp-1 text-xs text-gray-700">
                        {detailsProduct.subtitle || "N/A"}
                      </dd>
                    </div>

                    <div className="col-span-2 rounded-xl border border-gray-100 bg-white px-2.5 py-1.5">
                      <dt className="text-sm font-medium text-gray-600">
                        Description
                      </dt>

                      <dd className="line-clamp-2 text-xs text-gray-700">
                        {detailsProduct.description || "N/A"}
                      </dd>
                    </div>

                    <div className="col-span-full rounded-xl border border-gray-100 bg-white px-2.5 py-1.5">
                      <dt className="text-sm font-medium text-gray-600">
                        Product Tags
                      </dt>

                      <dd className="mt-1 flex flex-wrap gap-1">
                        {detailsProduct.tags?.length ? (
                          detailsProduct.tags.map((tag, index) => (
                            <span
                              key={`${tag}-${index}`}
                              className="inline-flex items-center rounded-full border border-[#e4e9dc] bg-[#edf3e5] px-2 py-0.5 text-sm font-semibold text-[#58752b]"
                            >
                              {tag}
                            </span>
                          ))
                        ) : (
                          <span className="text-xs text-gray-600">
                            No tags available
                          </span>
                        )}
                      </dd>
                    </div>
                  </dl>

                  {/* SPECIFICATIONS */}

                  {detailsProduct.specifications?.length > 0 && (
                    <div className="mt-2.5 border-t border-gray-200/70 pt-2.5">
                      <h4 className="mb-1.5 text-xs font-extrabold text-gray-800">
                        Specifications
                      </h4>

                      <div className="flex flex-wrap gap-2">
                        {detailsProduct.specifications.map(
                          (specification, index) => {
                            const displayValue =
                              specification.options?.length
                                ? specification.options.join(", ")
                                : specification.value;

                            return (
                              <div
                                key={`${specification.name}-${index}`}
                                className="min-w-0 rounded-xl border border-gray-100 bg-white px-2.5 py-1.5 transition hover:border-[#dce4cf]"
                              >
                                <p className="text-sm font-semibold text-[#6b8738]">
                                  {specification.name}
                                </p>

                                <p className="text-xs font-bold text-gray-800">
                                  {displayValue || "N/A"}
                                </p>
                              </div>
                            );
                          }
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* FOOTER */}

                <div className="mt-3 flex justify-end gap-2 border-t border-gray-100 pt-2.5">
                  <button
                    type="button"
                    onClick={closeDetails}
                    className="rounded-full border border-gray-200 bg-white px-4 py-1.5 text-xs font-bold text-gray-600 transition hover:bg-gray-50"
                  >
                    Close
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      // detailsProduct is already the full ProductDetails.
                      setEditingProduct(detailsProduct);
                      setShowEditor(true);
                      closeDetails();
                    }}
                    className="rounded-full bg-[#1b211a] px-5 py-1.5 text-xs font-bold text-white transition hover:bg-primary hover:text-[#1b211a]"
                  >
                    Edit Product
                  </button>
                </div>
              </>
            ) : null}
          </section>
        </div>
      )}
    </section>
  );
}
