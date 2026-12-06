"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { useStore } from "@/app/context/StoreContext";
import { compressImageFile } from "@/app/utils/compressImage";
import ImagePreview from "@/app/components/ui/ImagePreview";
import { createCategory } from "@/app/server/services/category/categoriesaction";

async function prepareCategoryImage(file: File) {
  if (!file.type.startsWith("image/")) {
    throw new Error("Choose an image file for this category.");
  }
  if (file.size > 8 * 1024 * 1024) {
    throw new Error("Choose an image smaller than 8 MB.");
  }
  return compressImageFile(file, {
    maxDimension: 1200,
    quality: 0.72,
    maxDataUrlLength: 500_000,
  });
}

export default function AdminCategoriesPanel() {
  const { categories, products, updateCategory, addSubcategory, updateSubcategory } = useStore();
  const [categoryName, setCategoryName] = useState("");
  const [categoryImage, setCategoryImage] = useState("");
  const [subcategoryName, setSubcategoryName] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [imageError, setImageError] = useState("");
  const [notice, setNotice] = useState<{ message: string; isError: boolean }>();
  const [editingCategory, setEditingCategory] = useState<(typeof categories)[number] | null>(null);
  const [editCategoryName, setEditCategoryName] = useState("");
  const [editCategoryImage, setEditCategoryImage] = useState("");
  const [editImageError, setEditImageError] = useState("");
  const [editingSubcategory, setEditingSubcategory] = useState<{
    categoryId: string;
    name: string;
  } | null>(null);
  const [subcategoryDraft, setSubcategoryDraft] = useState("");
  const [isCategoryLoading, setIsCategoryLoading] = useState(false);

  const handleCategoryImageChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    setCategoryImage("");
    setImageError("");
    if (!file) return;
    try {
      setCategoryImage(await prepareCategoryImage(file));
    } catch (error) {
      setImageError(error instanceof Error ? error.message : "The category image could not be prepared.");
      event.target.value = "";
    }
  };

  const beginCategoryEdit = (category: (typeof categories)[number]) => {
    setEditingCategory(category);
    setEditCategoryName(category.name);
    setEditCategoryImage("");
    setEditImageError("");
  };

  const handleEditCategoryImageChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    setEditCategoryImage("");
    setEditImageError("");
    if (!file) return;
    try {
      setEditCategoryImage(await prepareCategoryImage(file));
    } catch (error) {
      setEditImageError(error instanceof Error ? error.message : "The category image could not be prepared.");
      event.target.value = "";
    }
  };

  const submitCategoryEdit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingCategory) return;
    try {
      const updated = updateCategory(
        editingCategory.id,
        editCategoryName,
        editCategoryImage || undefined,
      );
      if (!updated) {
        setNotice({ message: "That category could not be found.", isError: true });
        return;
      }
      setEditingCategory(null);
      setNotice({ message: "Category updated.", isError: false });
    } catch (error) {
      setNotice({
        message: error instanceof Error ? error.message : "The category could not be updated.",
        isError: true,
      });
    }
  };

  const saveSubcategoryEdit = (categoryId: string, originalName: string) => {
    const updated = updateSubcategory(categoryId, originalName, subcategoryDraft);
    setNotice({
      message: updated ? "Subcategory updated." : "Use a non-empty, unique subcategory name.",
      isError: !updated,
    });
    if (updated) setEditingSubcategory(null);
  };

  const submitCategory = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const form = event.currentTarget; // Store before await

    if (!categoryName.trim()) {
      setNotice({
        message: "Category name is required.",
        isError: true,
      });
      return;
    }

    if (!categoryImage) {
      setImageError("Add an image before creating this category.");
      return;
    }
    setIsCategoryLoading(true);
    try {
      const category = await createCategory({
        name: categoryName.trim(),
        image: categoryImage,
      });

      setSelectedCategory(category.id);
      setCategoryName("");
      setCategoryImage("");
      setImageError("");

      form.reset(); // Now works

      setNotice({
        message: "Category created.",
        isError: false,
      });

    } catch (error) {
      console.error("Category Creation Error:", error);

      setNotice({
        message:
          error instanceof Error
            ? error.message
            : "The category could not be saved.",
        isError: true,
      });
    }
    finally {
      setIsCategoryLoading(false);
    }
  };

  const submitSubcategory = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const added = addSubcategory(selectedCategory, subcategoryName.trim());
    setNotice({
      message: added ? "Subcategory created." : "Choose a category or use a unique subcategory name.",
      isError: !added,
    });
    if (added) setSubcategoryName("");
  };

  return (
    <section>
      <div className="mb-5">
        <h2 className="text-xl font-extrabold">Categories &amp; subcategories</h2>
        <p className="mt-1 text-sm text-muted">Products can belong directly to a category or to one of its subcategories.</p>
      </div>

      {notice && (
        <p role="status" className={`mb-4 text-sm font-bold ${notice.isError ? "text-red-700" : "text-[#607a2b]"}`}>
          {notice.message}
        </p>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <form onSubmit={submitCategory} className="rounded-3xl border border-border bg-white p-5">
          <h3 className="font-extrabold">Add a category</h3>
          <label className="mt-4 block">
            <span className="mb-2 block text-sm font-bold">Category name *</span>
            <input required value={categoryName} onChange={(event) => setCategoryName(event.target.value)} maxLength={70} className="h-11 w-full rounded-xl border border-border px-3 text-sm outline-none focus:border-primary" placeholder="e.g. Accessories" />
          </label>
          <label className="mt-3 block">
            <span className="mb-2 block text-sm font-bold">Category image *</span>
            <input required type="file" accept="image/*" onChange={handleCategoryImageChange} className="block w-full rounded-xl border border-border bg-white p-2 text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-[#edf4df] file:px-3 file:py-2 file:text-sm file:font-bold" />
          </label>
          {imageError && <p role="alert" className="mt-2 text-sm font-semibold text-red-700">{imageError}</p>}
          {categoryImage && (
            <ImagePreview
              src={categoryImage}
              alt={`${categoryName || "New"} category preview`}
              width={160}
              height={120}
              className="mt-3 block h-24 w-32 overflow-hidden rounded-xl"
              imageClassName="h-full w-full object-cover"
            />
          )}
          <button
            type="submit"
            disabled={!categories.length || isCategoryLoading}
            className="mt-4 inline-flex items-center justify-center gap-2 rounded-full bg-[#1b211a] px-4 py-2.5 text-sm font-extrabold text-white hover:bg-primary hover:text-[#1b211a] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isCategoryLoading ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                Creating...
              </>
            ) : (
              "Create subcategory"
            )}
          </button>
        </form>

        <form onSubmit={submitSubcategory} className="rounded-3xl border border-border bg-white p-5">
          <h3 className="font-extrabold">Add a subcategory</h3>
          <label className="mt-4 block">
            <span className="mb-2 block text-sm font-bold">Parent category *</span>
            <select required value={selectedCategory} onChange={(event) => setSelectedCategory(event.target.value)} className="h-11 w-full rounded-xl border border-border bg-white px-3 text-sm outline-none focus:border-primary">
              <option value="" disabled>Select a category</option>
              {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
            </select>
          </label>
          <label className="mt-3 block">
            <span className="mb-2 block text-sm font-bold">Subcategory name *</span>
            <input required value={subcategoryName} onChange={(event) => setSubcategoryName(event.target.value)} maxLength={70} className="h-11 w-full rounded-xl border border-border px-3 text-sm outline-none focus:border-primary" placeholder="e.g. Bracelets" />
          </label>
          <button type="submit" disabled={!categories.length} className="mt-4 rounded-full bg-[#1b211a] px-4 py-2.5 text-sm font-extrabold text-white hover:bg-primary hover:text-[#1b211a] disabled:opacity-50">Create subcategory</button>
        </form>
      </div>

      <section className="mt-6" aria-labelledby="category-list-title">
        <h3 id="category-list-title" className="mb-3 text-lg font-extrabold">Category list</h3>
        <div className="overflow-x-auto rounded-2xl border border-border bg-white">
          <table className="w-full min-w-[700px] border-collapse text-left">
            <thead className="bg-[#f5f6f1] text-sm uppercase tracking-wider text-muted">
              <tr>
                <th scope="col" className="px-4 py-3 font-extrabold">Image</th>
                <th scope="col" className="px-4 py-3 font-extrabold">Category</th>
                <th scope="col" className="px-4 py-3 font-extrabold">Products</th>
                <th scope="col" className="px-4 py-3 font-extrabold">Subcategories</th>
                <th scope="col" className="px-4 py-3 text-right font-extrabold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eff0eb]">
              {categories.map((category) => {
                const categoryImage = category.image
                  ?? products.find((product) => product.category === category.name)?.image
                  ?? "/images/craft.svg";
                return (
                  <tr key={category.id} className="hover:bg-[#fbfcf9]">
                    <td className="px-4 py-3">
                      <ImagePreview
                        src={categoryImage}
                        alt={`${category.name} category`}
                        width={64}
                        height={64}
                        className="block size-14 overflow-hidden rounded-lg"
                        imageClassName="size-full object-cover"
                      />
                    </td>
                    <td className="px-4 py-3 text-sm font-extrabold">{category.name}</td>
                    <td className="px-4 py-3 text-sm">
                      {products.filter((product) => product.category === category.name).length}
                    </td>
                    <td className="px-4 py-3 text-sm">{category.subcategories.length}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => beginCategoryEdit(category)}
                        className="rounded-full border border-border px-3 py-2 text-sm font-bold hover:border-primary"
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                );
              })}
              {categories.length === 0 && (
                <tr><td colSpan={5} className="px-4 py-10 text-center text-sm text-muted">No categories yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-7" aria-labelledby="subcategory-list-title">
        <h3 id="subcategory-list-title" className="mb-3 text-lg font-extrabold">Subcategory list</h3>
        <div className="overflow-x-auto rounded-2xl border border-border bg-white">
          <table className="w-full min-w-[700px] border-collapse text-left">
            <thead className="bg-[#f5f6f1] text-sm uppercase tracking-wider text-muted">
              <tr>
                <th scope="col" className="px-4 py-3 font-extrabold">Parent category</th>
                <th scope="col" className="px-4 py-3 font-extrabold">Subcategory</th>
                <th scope="col" className="px-4 py-3 font-extrabold">Products</th>
                <th scope="col" className="px-4 py-3 text-right font-extrabold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eff0eb]">
              {categories.flatMap((category) => category.subcategories.map((subcategory) => {
                const isEditing = editingSubcategory?.categoryId === category.id
                  && editingSubcategory.name === subcategory;
                const productCount = products.filter((product) =>
                  product.category === category.name && product.subcategory === subcategory,
                ).length;
                return (
                  <tr key={`${category.id}-${subcategory}`} className="hover:bg-[#fbfcf9]">
                    <td className="px-4 py-3 text-sm font-bold">{category.name}</td>
                    <td className="px-4 py-3">
                      {isEditing ? (
                        <form
                          className="flex min-w-64 gap-2"
                          onSubmit={(event) => {
                            event.preventDefault();
                            saveSubcategoryEdit(category.id, subcategory);
                          }}
                        >
                          <input
                            autoFocus
                            required
                            value={subcategoryDraft}
                            onChange={(event) => setSubcategoryDraft(event.target.value)}
                            maxLength={70}
                            className="h-10 min-w-0 flex-1 rounded-lg border border-border px-3 text-sm outline-none focus:border-primary"
                            aria-label={`Edit ${subcategory} subcategory`}
                          />
                          <button type="submit" className="rounded-lg bg-[#1b211a] px-3 py-2 text-sm font-bold text-white">Save</button>
                        </form>
                      ) : (
                        <span className="text-sm font-bold">{subcategory}</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm">{productCount}</td>
                    <td className="px-4 py-3 text-right">
                      {isEditing ? (
                        <button
                          type="button"
                          onClick={() => setEditingSubcategory(null)}
                          className="rounded-full border border-border px-3 py-2 text-sm font-bold"
                        >
                          Cancel
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingSubcategory({ categoryId: category.id, name: subcategory });
                            setSubcategoryDraft(subcategory);
                          }}
                          className="rounded-full border border-border px-3 py-2 text-sm font-bold hover:border-primary"
                        >
                          Edit
                        </button>
                      )}
                    </td>
                  </tr>
                );
              }))}
              {categories.every((category) => category.subcategories.length === 0) && (
                <tr><td colSpan={4} className="px-4 py-10 text-center text-sm text-muted">No subcategories yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {editingCategory && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-category-title"
          onClick={() => setEditingCategory(null)}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-[#111711]/65 p-4"
        >
          <form
            onSubmit={submitCategoryEdit}
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-lg rounded-3xl bg-white p-5 shadow-2xl sm:p-7"
          >
            <h3 id="edit-category-title" className="text-xl font-extrabold">Edit category</h3>
            <label className="mt-4 block">
              <span className="mb-2 block text-sm font-bold">Category name *</span>
              <input
                autoFocus
                required
                value={editCategoryName}
                onChange={(event) => setEditCategoryName(event.target.value)}
                maxLength={70}
                className="h-11 w-full rounded-xl border border-border px-3 text-sm outline-none focus:border-primary"
              />
            </label>
            <div className="mt-4">
              <p className="mb-2 text-sm font-bold">Current image</p>
              <ImagePreview
                src={editingCategory.image
                  ?? products.find((product) => product.category === editingCategory.name)?.image
                  ?? "/images/craft.svg"}
                alt={`${editingCategory.name} category`}
                width={160}
                height={120}
                className="block h-24 w-32 overflow-hidden rounded-xl"
                imageClassName="h-full w-full object-cover"
              />
            </div>
            <label className="mt-4 block">
              <span className="mb-2 block text-sm font-bold">Replace image (optional)</span>
              <input type="file" accept="image/*" onChange={handleEditCategoryImageChange} className="block w-full rounded-xl border border-border bg-white p-2 text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-[#edf4df] file:px-3 file:py-2 file:text-sm file:font-bold" />
            </label>
            {editImageError && <p role="alert" className="mt-2 text-sm font-semibold text-red-700">{editImageError}</p>}
            {editCategoryImage && (
              <ImagePreview
                src={editCategoryImage}
                alt="Replacement category image preview"
                width={160}
                height={120}
                className="mt-3 block h-24 w-32 overflow-hidden rounded-xl"
                imageClassName="h-full w-full object-cover"
              />
            )}
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" onClick={() => setEditingCategory(null)} className="rounded-full border border-border px-4 py-2.5 text-sm font-bold">Cancel</button>
              <button type="submit" className="rounded-full bg-[#1b211a] px-4 py-2.5 text-sm font-bold text-white">Save changes</button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
