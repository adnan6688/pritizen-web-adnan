
"use client";

import {
  useCallback,
  useEffect,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";

import { Eye, Pencil, Search } from "lucide-react";


import ImagePreview from "@/app/components/ui/ImagePreview";

import {
  CategoryStatus,
  createCategory,
  getAllCategories,
  getPaginatedCategories,
  handleMoveCategory,
  updateCategory as updateFirestoreCategory,
} from "@/app/server/services/category/categoriesaction";

import type {
  CategoryListItem,
  CategoryOption,
} from "@/app/server/services/category/categoriesaction";

import {
  createSubcategory as createFirestoreSubcategory,
  getPaginatedSubcategories,
  getSubcategoryCounts,
  updateSubcategory as updateFirestoreSubcategory,
} from "@/app/server/services/subcategory/subcategoryaction";

import type {
  SubcategoryRecord,
} from "@/app/server/services/subcategory/subcategoryaction";
import { formatSubcategoryDate, handleCategoryImageChange, prepareCategoryImage } from "@/app/server/services/category/category.utils";



const PAGE_SIZE = 10;

function TableSkeletonRows({
  columns,
  imageColumn = false,
}: {
  columns: number;
  imageColumn?: boolean;
}) {
  return (
    <>
      {Array.from({ length: 5 }, (_, row) => (
        <tr key={row} aria-hidden="true">
          {Array.from({ length: columns }, (_, column) => (
            <td key={column} className="px-4 py-3">
              <div
                className={`animate-pulse rounded bg-[#e8ebe4] ${imageColumn && column === 0
                  ? "size-14"
                  : "h-4 w-3/4"
                  }`}
              />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}



export default function AdminCategoriesPanel() {


  const [categoryName, setCategoryName] = useState("");
  const [categoryImage, setCategoryImage] = useState("");

  const [subcategoryName, setSubcategoryName] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");

  const [imageError, setImageError] = useState("");

  const [notice, setNotice] = useState<{
    message: string;
    isError: boolean;
  }>();

  const [editingCategory, setEditingCategory] =
    useState<CategoryListItem | null>(null);

  const [editCategoryName, setEditCategoryName] = useState("");

  const [editCategoryStatus, setEditCategoryStatus] =
    useState<CategoryStatus>(CategoryStatus.active);

  const [editCategoryImage, setEditCategoryImage] = useState("");
  const [editImageError, setEditImageError] = useState("");

  const [editingSubcategory, setEditingSubcategory] =
    useState<SubcategoryRecord | null>(null);

  const [editSubcategoryName, setEditSubcategoryName] = useState("");
  const [editSubcategoryCategoryId, setEditSubcategoryCategoryId] =
    useState("");

  const [viewingSubcategory, setViewingSubcategory] =
    useState<SubcategoryRecord | null>(null);

  const [isCategoryLoading, setIsCategoryLoading] = useState(false);

  const [allCategories, setAllCategories] = useState<CategoryOption[]>([]);
  const [categoryList, setCategoryList] = useState<CategoryListItem[]>([]);

  const [subcategoryList, setSubcategoryList] =
    useState<SubcategoryRecord[]>([]);

  const [subcategoryCounts, setSubcategoryCounts] =
    useState<Record<string, number>>({});

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCategories, setTotalCategories] = useState(0);

  const [isListLoading, setIsListLoading] = useState(true);
  const [isEditSaving, setIsEditSaving] = useState(false);

  const [currentSubcategoryPage, setCurrentSubcategoryPage] = useState(1);
  const [totalSubcategoryPages, setTotalSubcategoryPages] = useState(1);
  const [totalSubcategories, setTotalSubcategories] = useState(0);

  const [isSubcategoryLoading, setIsSubcategoryLoading] = useState(true);
  const [isSubcategorySaving, setIsSubcategorySaving] = useState(false);


  const [movingCategoryId, setMovingCategoryId] = useState<string | null>(null);
  const [newOrder, setNewOrder] = useState<number>(1);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  // EDIT CATEGORY
  const beginCategoryEdit = (category: CategoryListItem) => {
    setEditingCategory(category);
    setEditCategoryName(category.name);
    setEditCategoryImage("");
    setEditImageError("");

    setEditCategoryStatus(category.categoryStatus);
  };

  const handleEditCategoryImageChange = async (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    setEditCategoryImage("");
    setEditImageError("");

    if (!file) return;

    try {
      setEditCategoryImage(await prepareCategoryImage(file));
    } catch (error) {
      setEditImageError(
        error instanceof Error
          ? error.message
          : "The category image could not be prepared."
      );

      event.target.value = "";
    }
  };

  const submitCategoryEdit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!editingCategory || isEditSaving) return;

    const categoryName = editCategoryName.trim();

    if (!categoryName) {
      setNotice({
        message: "Category name is required.",
        isError: true,
      });
      return;
    }

    if (
      editCategoryStatus !== CategoryStatus.active &&
      editCategoryStatus !== CategoryStatus.inactive
    ) {
      setNotice({
        message: "Please select a valid category status.",
        isError: true,
      });
      return;
    }

    const normalizedName = categoryName.toLocaleLowerCase();

    // Duplicate validation using Firebase category options only.
    if (
      allCategories.some(
        (category) =>
          category.id !== editingCategory.id &&
          category.name.trim().toLocaleLowerCase() === normalizedName
      )
    ) {
      setNotice({
        message: "A category with this name already exists.",
        isError: true,
      });
      return;
    }

    setIsEditSaving(true);

    try {
      const updated = await updateFirestoreCategory({
        id: editingCategory.id,
        name: categoryName,
        image: editCategoryImage || undefined,
        categoryStatus: editCategoryStatus,
      });

      setEditingCategory(null);
      setEditCategoryImage("");

      setNotice({
        message: updated.cleanupWarning ?? "Category updated.",
        isError: Boolean(updated.cleanupWarning),
      });

      await Promise.all([
        loadCategories(currentPage),
        loadCategoryOptions(),
      ]);
    } catch (error) {
      setNotice({
        message:
          error instanceof Error
            ? error.message
            : "The category could not be updated.",
        isError: true,
      });
    } finally {
      setIsEditSaving(false);
    }
  };

  // LOAD CATEGORIES
  const loadCategories = useCallback(async (page = 1) => {
    setIsListLoading(true);

    try {
      const response = await getPaginatedCategories(page, PAGE_SIZE, statusFilter ,search);

      const counts = await getSubcategoryCounts(
        response.categories.map((category) => category.id)
      );

      setCategoryList(response.categories);
      setCurrentPage(response.currentPage);
      setTotalPages(response.totalPages);
      setTotalCategories(response.totalCategories);
      setSubcategoryCounts(counts);
    } catch (error) {
      console.error("Failed to load categories:", error);

      setNotice({
        message:
          error instanceof Error
            ? error.message
            : "Failed to load categories.",
        isError: true,
      });
    } finally {
      setIsListLoading(false);
    }
  }, [statusFilter,search]);

  // LOAD SUBCATEGORIES
  const loadSubcategories = useCallback(async (page = 1) => {
    setIsSubcategoryLoading(true);

    try {
      const response = await getPaginatedSubcategories(page, PAGE_SIZE);

      setSubcategoryList(response.subcategories);
      setCurrentSubcategoryPage(response.currentPage);
      setTotalSubcategoryPages(response.totalPages);
      setTotalSubcategories(response.totalSubcategories);
    } catch (error) {
      console.error("Failed to load subcategories:", error);

      setNotice({
        message:
          error instanceof Error
            ? error.message
            : "Failed to load subcategories.",
        isError: true,
      });
    } finally {
      setIsSubcategoryLoading(false);
    }
  }, []);

  // LOAD CATEGORY OPTIONS
  const loadCategoryOptions = useCallback(async () => {
    try {
      const options = await getAllCategories();

      setAllCategories(options);

      setSelectedCategory((selected) =>
        options.some((category) => category.id === selected)
          ? selected
          : options[0]?.id ?? ""
      );
    } catch (error) {
      console.error("Failed to load category options:", error);

      setNotice({
        message:
          error instanceof Error
            ? error.message
            : "Failed to load category options.",
        isError: true,
      });
    }
  }, []);


  useEffect(() => {
    let cancelled = false;

    const initialize = async () => {
      try {
        await Promise.all([
          loadCategories(1),
          loadCategoryOptions(),
          loadSubcategories(1),
        ]);
      } catch (error) {
        if (!cancelled) {
          console.error("Initial data loading failed:", error);
        }
      }
    };

    void initialize();

    return () => {
      cancelled = true;
    };
  }, [loadCategories, loadCategoryOptions, loadSubcategories]);

  // CREATE CATEGORY
  const submitCategory = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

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

    if (isCategoryLoading) return;

    setIsCategoryLoading(true);

    try {
      await createCategory({
        name: categoryName.trim(),
        image: categoryImage,
      });

      setCategoryName("");
      setCategoryImage("");
      setImageError("");

      setNotice({
        message: "Category created.",
        isError: false,
      });

      await Promise.all([
        loadCategories(1),
        loadCategoryOptions(),
      ]);
    } catch (error) {
      console.error("Category Creation Error:", error);

      setNotice({
        message:
          error instanceof Error
            ? error.message
            : "The category could not be saved.",
        isError: true,
      });
    } finally {
      setIsCategoryLoading(false);
    }
  };

  // CREATE SUBCATEGORY
  const submitSubcategory = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    const selectedOption = allCategories.find(
      (category) => category.id === selectedCategory
    );

    if (!selectedOption || isSubcategorySaving) return;

    if (!subcategoryName.trim()) {
      setNotice({
        message: "Subcategory name is required.",
        isError: true,
      });
      return;
    }

    setIsSubcategorySaving(true);

    try {
      await createFirestoreSubcategory({
        categoryId: selectedOption.id,
        name: subcategoryName.trim(),
      });

      setSubcategoryName("");

      setNotice({
        message: "Subcategory created.",
        isError: false,
      });

      await Promise.all([
        loadSubcategories(currentSubcategoryPage),
        loadCategories(currentPage),
      ]);
    } catch (error) {
      console.error("Subcategory creation failed:", error);

      setNotice({
        message:
          error instanceof Error
            ? error.message
            : "The subcategory could not be created.",
        isError: true,
      });
    } finally {
      setIsSubcategorySaving(false);
    }
  };

  // EDIT SUBCATEGORY
  const beginSubcategoryEdit = (
    subcategory: SubcategoryRecord
  ) => {
    setEditingSubcategory(subcategory);
    setEditSubcategoryName(subcategory.name);
    setEditSubcategoryCategoryId(subcategory.categoryId);
  };

  const submitSubcategoryEdit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!editingSubcategory || isSubcategorySaving) return;

    const targetCategory = allCategories.find(
      (category) => category.id === editSubcategoryCategoryId
    );

    if (!targetCategory) {
      setNotice({
        message: "Choose a valid parent category.",
        isError: true,
      });
      return;
    }

    if (!editSubcategoryName.trim()) {
      setNotice({
        message: "Subcategory name is required.",
        isError: true,
      });
      return;
    }

    setIsSubcategorySaving(true);

    try {
      await updateFirestoreSubcategory({
        id: editingSubcategory.id,
        categoryId: targetCategory.id,
        name: editSubcategoryName.trim(),
      });

      setEditingSubcategory(null);

      setNotice({
        message: "Subcategory updated.",
        isError: false,
      });

      await Promise.all([
        loadSubcategories(currentSubcategoryPage),
        loadCategories(currentPage),
      ]);
    } catch (error) {
      console.error("Subcategory update failed:", error);

      setNotice({
        message:
          error instanceof Error
            ? error.message
            : "The subcategory could not be updated.",
        isError: true,
      });
    } finally {
      setIsSubcategorySaving(false);
    }
  };


  // CATEGORY PAGINATION
  const handlePreviousPage = () => {
    if (currentPage > 1) {
      void loadCategories(currentPage - 1);
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      void loadCategories(currentPage + 1);
    }
  };

  // SUBCATEGORY PAGINATION
  const handlePreviousSubcategoryPage = () => {
    if (currentSubcategoryPage > 1) {
      void loadSubcategories(currentSubcategoryPage - 1);
    }
  };

  const handleNextSubcategoryPage = () => {
    if (currentSubcategoryPage < totalSubcategoryPages) {
      void loadSubcategories(currentSubcategoryPage + 1);
    }
  };



  const beginCategoryMove = (category: CategoryListItem) => {
    setMovingCategoryId(category.id);
    setNewOrder(category.order!);
  };



  const handleSearchChange = (value : string) => {
    setSearchInput(value);

    if (value.trim().length >= 3) {
      setSearch(value.trim());
    } else {
      setSearch("");
    }
  };

  return (
    <section>
      <div className="mb-5">
        <h2 className="text-xl font-extrabold">
          Categories &amp; subcategories
        </h2>

        <p className="mt-1 text-sm text-muted">
          Products can belong directly to a category or to one of its subcategories.
        </p>
      </div>

      {notice && (
        <p
          role="status"
          className={`mb-4 text-sm font-bold ${notice.isError
            ? "text-red-700"
            : "text-[#607a2b]"
            }`}
        >
          {notice.message}
        </p>
      )}

      {/* CREATE FORMS */}
      <div className="grid gap-4 lg:grid-cols-2">
        <form
          onSubmit={submitCategory}
          className="rounded-3xl border border-border bg-white p-5"
        >
          <h3 className="font-extrabold">Add a category</h3>

          <label className="mt-4 block">
            <span className="mb-2 block text-sm font-bold">
              Category name *
            </span>

            <input
              required
              value={categoryName}
              onChange={(event) => setCategoryName(event.target.value)}
              maxLength={70}
              className="h-11 w-full rounded-xl border border-border px-3 text-sm outline-none focus:border-primary"
              placeholder="e.g. Accessories"
            />
          </label>

          <label className="mt-3 block">
            <span className="mb-2 block text-sm font-bold">
              Category image *
            </span>

            <input
              required
              type="file"
              accept="image/*"
              onChange={(event) =>
                handleCategoryImageChange(
                  event,
                  setCategoryImage,
                  setImageError
                )
              }
              className="block w-full rounded-xl border border-border bg-white p-2 text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-[#edf4df] file:px-3 file:py-2 file:text-sm file:font-bold"
            />
          </label>

          {imageError && (
            <p role="alert" className="mt-2 text-sm font-semibold text-red-700">
              {imageError}
            </p>
          )}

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
            disabled={isCategoryLoading}
            className="mt-4 inline-flex items-center justify-center gap-2 rounded-full bg-[#1b211a] px-4 py-2.5 text-sm font-extrabold text-white hover:bg-primary hover:text-[#1b211a] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isCategoryLoading ? "Creating..." : "Create category"}
          </button>
        </form>

        <form
          onSubmit={submitSubcategory}
          className="rounded-3xl border border-border bg-white p-5"
        >
          <h3 className="font-extrabold">Add a subcategory</h3>

          <label className="mt-4 block">
            <span className="mb-2 block text-sm font-bold">
              Parent category *
            </span>

            <select
              required
              value={selectedCategory}
              onChange={(event) => setSelectedCategory(event.target.value)}
              className="h-11 w-full rounded-xl border border-border bg-white px-3 text-sm outline-none focus:border-primary"
            >
              <option value="" disabled>
                Select a category
              </option>

              {allCategories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>

          <label className="mt-3 block">
            <span className="mb-2 block text-sm font-bold">
              Subcategory name *
            </span>

            <input
              required
              value={subcategoryName}
              onChange={(event) => setSubcategoryName(event.target.value)}
              maxLength={70}
              className="h-11 w-full rounded-xl border border-border px-3 text-sm outline-none focus:border-primary"
              placeholder="e.g. Bracelets"
            />
          </label>

          <button
            type="submit"
            disabled={!selectedCategory || !allCategories.length || isSubcategorySaving}
            className="mt-4 rounded-full bg-[#1b211a] px-4 py-2.5 text-sm font-extrabold text-white hover:bg-primary hover:text-[#1b211a] disabled:opacity-50"
          >
            {isSubcategorySaving ? "Creating..." : "Create subcategory"}
          </button>
        </form>
      </div>

      {/* CATEGORY LIST */}
      <section className="mt-6" aria-labelledby="category-list-title">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h3
            id="category-list-title"
            className="text-lg font-extrabold text-gray-800"
          >
            Category list
          </h3>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                placeholder="Search category..."
                value={searchInput}
                onChange={(e) => handleSearchChange(e.target.value)}
<<<<<<< HEAD
                className="h-10 w-full rounded-lg border border-gray-200 bg-white pl-9 pr-3 text-sm outline-none focus:border-[#84916a] focus:ring-2 focus:ring-[#84916a]/10 sm:w-56"
=======
                className="h-10 w-full rounded-lg border border-gray-200 bg-white pl-9 pr-3 text-sm outline-none focus:border-[#E62E77] focus:ring-2 focus:ring-[#E62E77]/10 sm:w-56"
>>>>>>> ba56da2b298c3dcbabfe3d076a27b6e0d6458ecd
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
<<<<<<< HEAD
              className="h-10 w-full cursor-pointer rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-700 outline-none focus:border-[#84916a] focus:ring-2 focus:ring-[#84916a]/10 sm:w-36"
=======
              className="h-10 w-full cursor-pointer rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-700 outline-none focus:border-[#E62E77] focus:ring-2 focus:ring-[#E62E77]/10 sm:w-36"
>>>>>>> ba56da2b298c3dcbabfe3d076a27b6e0d6458ecd
            >
              <option value="All">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-[#f3dce7] bg-white ">
          <table className="w-full min-w-225 border-collapse text-left">
            <thead className="bg-[#f8f9fa] text-[16px] tracking-normal text-[#555b66]">
              <tr>
                <th className="px-4 py-4 font-semibold">Image</th>
                <th className="px-4 py-4 font-semibold">Category</th>
                <th className="px-4 py-4 text-center font-semibold">Products</th>
                <th className="px-4 py-4 text-center font-semibold">Subcategories</th>
                <th className="px-4 py-4 font-semibold">Status</th>
                <th className="px-4 py-4 text-center font-semibold">Order</th>
                <th className="px-4 py-4 text-right font-semibold">Actions</th>
              </tr>
            </thead>

            <tbody
              className="divide-y divide-[#f5e8ee]"
              aria-busy={isListLoading}
            >
              {!isListLoading &&
                categoryList.map((category) => (
                  <tr
                    key={category.id}
                    className="transition-colors hover:bg-[#fff9fc]"
                  >
                    <td className="px-4 py-3">
                      <ImagePreview
                        src={category.image || "/images/craft.svg"}
                        alt={`${category.name} category`}
                        width={64}
                        height={64}
                        className="block size-14 overflow-hidden rounded-xl border border-[#f3e3eb]"
                        imageClassName="size-full object-cover"
                      />
                    </td>

                    <td className="px-4 py-3 text-sm font-semibold text-[#393039]">
                      {category.name}
                    </td>

                    <td className="px-4 py-3 text-center text-sm text-[#756675]">
                      {0}
                    </td>

                    <td className="px-4 py-3 text-center text-sm text-[#756675]">
                      {subcategoryCounts[category.id] ?? 0}
                    </td>

                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${category.categoryStatus === CategoryStatus.active
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-rose-50 text-rose-700"
                          }`}
                      >
                        <span
                          className={`size-1.5 rounded-full ${category.categoryStatus === CategoryStatus.active
                            ? "bg-emerald-500"
                            : "bg-rose-500"
                            }`}
                        />
                        {category.categoryStatus === CategoryStatus.active
                          ? "active"
                          : "inactive"}
                      </span>
                    </td>

                    <td className="px-4 py-3 text-center">
                      <span className="inline-flex min-w-9 items-center justify-center rounded-lg bg-[#fff1f6] px-2.5 py-1.5 text-sm font-bold text-[#d52c72]">
                        {category.order ?? 0}
                      </span>
                    </td>

                    <td className="px-4 py-3">
                      <div className="flex flex-col items-end gap-2">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => beginCategoryEdit(category)}
                            className="rounded-full border border-[#eadce4] px-4 py-2 text-xs font-semibold text-[#554451] transition hover:border-black hover:bg-[#fff1f6] hover:text-black"
                          >
                            edit
                          </button>

                          <button
                            type="button"
                            onClick={() => beginCategoryMove(category)}
                            className="rounded-full border border-[#eadce4] px-4 py-2 text-xs font-semibold text-[#554451] transition hover:border-black hover:bg-[#fff1f6] hover:text-black"
                          >
                            move
                          </button>
                        </div>

                        {movingCategoryId === category.id && (
                          <div className="flex items-center justify-end gap-2 rounded-xl border border-[#f3dce7] bg-[#fff9fc] p-2">
                            <input
                              type="number"
                              min={1}
                              max={allCategories.length}
                              value={newOrder}
                              onChange={(e) =>
                                setNewOrder(Number(e.target.value))
                              }
                              aria-label="new category order"
                              className="w-16 rounded-lg border border-[#eadce4] bg-white px-2 py-2 text-center text-sm font-semibold text-[#393039] outline-none focus:border-[#84916a] focus:ring-2 focus:ring-[#d52c72]/10"
                            />

                            <button
                              type="button"
                              onClick={async () => {
                                try {
                                  await handleMoveCategory(category.id, newOrder);

                                  setMovingCategoryId(null);
                                  setCurrentPage(1);
                                  await loadCategories(1);
                                } catch (error) {
                                  console.error("Category move failed:", error);
                                }
                              }}
                              className="rounded-lg bg-[#84916a] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#6f7b58]"
                            >
                              save
                            </button>

                            <button
                              type="button"
                              onClick={() => setMovingCategoryId(null)}
                              className="rounded-lg border border-[#eadce4] bg-white px-3 py-2 text-xs font-semibold text-[#756675] hover:bg-gray-50"
                            >
                              cancel
                            </button>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}

              {isListLoading && (
                <TableSkeletonRows columns={7} imageColumn />
              )}

              {!isListLoading && categoryList.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-12 text-center text-sm text-[#9b8995]"
                  >
                    no categories yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>


        {totalCategories > 0 && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted">
              Showing {(currentPage - 1) * PAGE_SIZE + 1}–
              {Math.min(currentPage * PAGE_SIZE, totalCategories)} of{" "}
              {totalCategories} categories
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePreviousPage}
                disabled={isListLoading || currentPage <= 1}
                className="rounded-full border border-border px-4 py-2 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-50"
              >
                Previous
              </button>

              <span className="px-2 text-sm font-bold" aria-live="polite">
                Page {currentPage} of {totalPages}
              </span>

              <button
                type="button"
                onClick={handleNextPage}
                disabled={isListLoading || currentPage >= totalPages}
                className="rounded-full border border-border px-4 py-2 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </section>

      {/* SUBCATEGORY LIST */}
      <section className="mt-7" aria-labelledby="subcategory-list-title">
        <h3
          id="subcategory-list-title"
          className="mb-3 text-lg font-extrabold"
        >
          Subcategory list
        </h3>

        <div className="overflow-x-auto rounded-2xl border border-border bg-white">
          <table className="w-full min-w-225 border-collapse text-left">
            <thead className="bg-[#f5f6f1] text-sm uppercase tracking-normalr text-muted">
              <tr>
                <th className="px-4 py-3 font-extrabold">Parent category</th>
                <th className="px-4 py-3 font-extrabold">Subcategory</th>
                <th className="px-4 py-3 font-extrabold">Products</th>
                <th className="px-4 py-3 font-extrabold">Created</th>
                <th className="px-4 py-3 text-right font-extrabold">Actions</th>
              </tr>
            </thead>

            <tbody
              className="divide-y divide-[#eff0eb]"
              aria-busy={isSubcategoryLoading}
            >
              {!isSubcategoryLoading &&
                subcategoryList.map((subcategory) => {
                  const parentCategory = allCategories.find(
                    (category) => category.id === subcategory.categoryId
                  );

                  const parentName =
                    parentCategory?.name || subcategory.categoryName;


                  return (
                    <tr key={subcategory.id} className="hover:bg-[#fbfcf9]">
                      <td className="px-4 py-3 text-sm font-bold">
                        {parentName || "—"}
                      </td>

                      <td className="px-4 py-3 text-sm font-bold">
                        {subcategory.name}
                      </td>

                      <td className="px-4 py-3 text-sm">
                        {0}
                      </td>

                      <td className="px-4 py-3 text-sm text-muted">
                        {formatSubcategoryDate(subcategory.createdAt)}
                      </td>

                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setViewingSubcategory(subcategory)}
                            aria-label={`View ${subcategory.name} details`}
                            className="rounded-full border border-border p-2 hover:border-primary"
                          >
                            <Eye aria-hidden="true" className="size-4" />
                          </button>

                          <button
                            type="button"
                            onClick={() => beginSubcategoryEdit(subcategory)}
                            aria-label={`Edit ${subcategory.name}`}
                            className="rounded-full border border-border p-2 hover:border-primary"
                          >
                            <Pencil aria-hidden="true" className="size-4" />
                          </button>


                        </div>
                      </td>
                    </tr>
                  );
                })}

              {isSubcategoryLoading && (
                <TableSkeletonRows columns={5} />
              )}

              {!isSubcategoryLoading && subcategoryList.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-10 text-center text-sm text-muted"
                  >
                    No subcategories yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {totalSubcategories > 0 && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted">
              Showing {(currentSubcategoryPage - 1) * PAGE_SIZE + 1}–
              {Math.min(
                currentSubcategoryPage * PAGE_SIZE,
                totalSubcategories
              )}{" "}
              of {totalSubcategories} subcategories
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePreviousSubcategoryPage}
                disabled={
                  isSubcategoryLoading || currentSubcategoryPage <= 1
                }
                className="rounded-full border border-border px-4 py-2 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-50"
              >
                Previous
              </button>

              <span className="px-2 text-sm font-bold" aria-live="polite">
                Page {currentSubcategoryPage} of {totalSubcategoryPages}
              </span>

              <button
                type="button"
                onClick={handleNextSubcategoryPage}
                disabled={
                  isSubcategoryLoading ||
                  currentSubcategoryPage >= totalSubcategoryPages
                }
                className="rounded-full border border-border px-4 py-2 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </section>

      {/* EDIT SUBCATEGORY MODAL */}
      {editingSubcategory && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-subcategory-title"
          onClick={() =>
            !isSubcategorySaving && setEditingSubcategory(null)
          }
          className="fixed inset-0 z-70 flex items-center justify-center bg-[#111711]/65 p-4"
        >
          <form
            onSubmit={submitSubcategoryEdit}
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-lg rounded-3xl bg-white p-5  sm:p-7"
          >
            <h3
              id="edit-subcategory-title"
              className="text-xl font-extrabold"
            >
              Edit subcategory
            </h3>

            <label className="mt-4 block">
              <span className="mb-2 block text-sm font-bold">
                Parent category *
              </span>

              <select
                required
                value={editSubcategoryCategoryId}
                onChange={(event) =>
                  setEditSubcategoryCategoryId(event.target.value)
                }
                className="h-11 w-full rounded-xl border border-border bg-white px-3 text-sm outline-none focus:border-primary"
              >
                {allCategories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="mt-4 block">
              <span className="mb-2 block text-sm font-bold">
                Subcategory name *
              </span>

              <input
                autoFocus
                required
                value={editSubcategoryName}
                onChange={(event) =>
                  setEditSubcategoryName(event.target.value)
                }
                maxLength={70}
                className="h-11 w-full rounded-xl border border-border px-3 text-sm outline-none focus:border-primary"
              />
            </label>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                disabled={isSubcategorySaving}
                onClick={() => setEditingSubcategory(null)}
                className="rounded-full border border-border px-4 py-2.5 text-sm font-bold disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isSubcategorySaving}
                className="rounded-full bg-[#1b211a] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50"
              >
                {isSubcategorySaving ? "Saving…" : "Save changes"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* VIEW SUBCATEGORY MODAL */}
      {viewingSubcategory && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="subcategory-details-title"
          onClick={() => setViewingSubcategory(null)}
          className="fixed inset-0 z-70 flex items-center justify-center bg-[#111711]/65 p-4"
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-lg rounded-3xl bg-white p-5 sm:p-7"
          >
            <h3
              id="subcategory-details-title"
              className="text-xl font-extrabold"
            >
              Subcategory details
            </h3>

            <dl className="mt-5 space-y-4 text-sm">
              <div>
                <dt className="font-bold text-muted">Subcategory</dt>
                <dd className="mt-1 font-extrabold">
                  {viewingSubcategory.name}
                </dd>
              </div>

              <div>
                <dt className="font-bold text-muted">Parent category</dt>
                <dd className="mt-1 font-extrabold">
                  {allCategories.find(
                    (category) =>
                      category.id === viewingSubcategory.categoryId
                  )?.name || viewingSubcategory.categoryName}
                </dd>
              </div>

              <div>
                <dt className="font-bold text-muted">Created</dt>
                <dd className="mt-1">
                  {formatSubcategoryDate(viewingSubcategory.createdAt)}
                </dd>
              </div>

              <div>
                <dt className="font-bold text-muted">Last updated</dt>
                <dd className="mt-1">
                  {formatSubcategoryDate(viewingSubcategory.updatedAt)}
                </dd>
              </div>
            </dl>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setViewingSubcategory(null)}
                className="rounded-full bg-[#1b211a] px-4 py-2.5 text-sm font-bold text-white"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}



      {/* EDIT CATEGORY MODAL */}
      {editingCategory && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-category-title"
          onClick={() => {
            if (!isEditSaving) setEditingCategory(null);
          }}
          className="fixed inset-0 z-70 flex items-center justify-center bg-[#111711]/65 p-4"
        >
          <form
            onSubmit={submitCategoryEdit}
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-lg rounded-3xl bg-white p-5 sm:p-7"
          >
            <h3
              id="edit-category-title"
              className="text-xl font-extrabold"
            >
              Edit category
            </h3>

            <label className="mt-4 block">
              <span className="mb-2 block text-sm font-bold">
                Category name *
              </span>

              <input
                autoFocus
                required
                value={editCategoryName}
                onChange={(event) =>
                  setEditCategoryName(event.target.value)
                }
                maxLength={70}
                className="h-11 w-full rounded-xl border border-border px-3 text-sm outline-none focus:border-primary"
              />
            </label>

            <div className="mt-4">
              <p className="mb-2 text-sm font-bold">Current image</p>

              <ImagePreview
                src={editingCategory.image || "/images/craft.svg"}
                alt={`${editingCategory.name} category`}
                width={160}
                height={120}
                className="block h-24 w-32 overflow-hidden rounded-xl"
                imageClassName="h-full w-full object-cover"
              />
            </div>

            <label className="mt-4 block">
              <span className="mb-2 block text-sm font-bold">
                Replace image (optional)
              </span>

              <input
                type="file"
                accept="image/*"
                onChange={handleEditCategoryImageChange}
                className="block w-full rounded-xl border border-border bg-white p-2 text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-[#edf4df] file:px-3 file:py-2 file:text-sm file:font-bold"
              />
            </label>

            {editImageError && (
              <p role="alert" className="mt-2 text-sm font-semibold text-red-700">
                {editImageError}
              </p>
            )}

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

            {/* CATEGORY STATUS */}
            <label className="mt-4 block">
              <span className="mb-2 block text-sm font-bold">
                Category status *
              </span>

              <select
                required
                value={editCategoryStatus}
                onChange={(event) =>
                  setEditCategoryStatus(
                    event.target.value as CategoryStatus
                  )
                }
                className="h-11 w-full rounded-xl border border-border bg-white px-3 text-sm outline-none focus:border-primary"
              >
                <option value={CategoryStatus.active}>
                  Active
                </option>

                <option value={CategoryStatus.inactive}>
                  Inactive
                </option>
              </select>
            </label>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                disabled={isEditSaving}
                onClick={() => setEditingCategory(null)}
                className="rounded-full border border-border px-4 py-2.5 text-sm font-bold disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isEditSaving}
                className="rounded-full bg-[#1b211a] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50"
              >
                {isEditSaving ? "Saving…" : "Save changes"}
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
