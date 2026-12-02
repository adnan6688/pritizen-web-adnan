"use client";

import Image from "next/image";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { useStore } from "@/app/context/StoreContext";
import { compressImageFile } from "@/app/utils/compressImage";

export default function AdminCategoriesPanel() {
  const { categories, products, addCategory, addSubcategory } = useStore();
  const [categoryName, setCategoryName] = useState("");
  const [categoryImage, setCategoryImage] = useState("");
  const [subcategoryName, setSubcategoryName] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [imageError, setImageError] = useState("");
  const [notice, setNotice] = useState<{ message: string; isError: boolean }>();

  const handleCategoryImageChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    setCategoryImage("");
    setImageError("");
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setImageError("Choose an image file for this category.");
      event.target.value = "";
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setImageError("Choose an image smaller than 8 MB.");
      event.target.value = "";
      return;
    }

    try {
      const image = await compressImageFile(file, {
        maxDimension: 1200,
        quality: 0.72,
        maxDataUrlLength: 500_000,
      });
      setCategoryImage(image);
    } catch (error) {
      setImageError(error instanceof Error ? error.message : "The category image could not be prepared.");
      event.target.value = "";
    }
  };

  const submitCategory = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!categoryImage) {
      setImageError("Add an image before creating this category.");
      return;
    }
    try {
      const category = addCategory(categoryName.trim(), categoryImage);
      setSelectedCategory(category.id);
      setCategoryName("");
      setCategoryImage("");
      event.currentTarget.reset();
      setNotice({ message: "Category created.", isError: false });
    } catch (error) {
      setNotice({
        message: error instanceof Error ? error.message : "The category could not be saved.",
        isError: true,
      });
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
            <Image
              src={categoryImage}
              alt={`${categoryName || "New"} category preview`}
              width={160}
              height={120}
              unoptimized
              className="mt-3 h-24 w-32 rounded-xl object-cover"
            />
          )}
          <button type="submit" className="mt-4 rounded-full bg-[#1b211a] px-4 py-2.5 text-sm font-extrabold text-white hover:bg-primary hover:text-[#1b211a]">Create category</button>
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

      <div className="mt-5 grid gap-3 md:grid-cols-2">
        {categories.map((category) => {
          const directProducts = products.filter((product) => product.category === category.name && !product.subcategory).length;
          const categoryImage = category.image
            ?? products.find((product) => product.category === category.name)?.image
            ?? "/images/craft.svg";
          return (
            <article key={category.id} className="rounded-2xl border border-border bg-white p-4">
              <div className="flex items-center gap-3">
                <Image src={categoryImage} alt="" width={72} height={72} unoptimized className="size-16 shrink-0 rounded-xl object-cover" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-extrabold">{category.name}</h3>
                    <span className="rounded-full bg-[#edf4df] px-2.5 py-1 text-sm font-bold text-[#536e20]">
                      {products.filter((product) => product.category === category.name).length} products
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-bold uppercase tracking-wider text-muted">Directly in category · {directProducts}</p>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {category.subcategories.length ? category.subcategories.map((subcategory) => (
                  <span key={subcategory} className="rounded-full border border-border bg-[#fafbf8] px-3 py-1.5 text-sm text-[#555b52]">
                    {subcategory}
                    <span className="ml-1.5 text-sm text-muted">
                      {products.filter((product) => product.category === category.name && product.subcategory === subcategory).length}
                    </span>
                  </span>
                )) : <span className="text-sm text-muted">No subcategories yet.</span>}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
