
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";


import { uploadImages } from "../../lib/cloudinary/upload";
import { deleteCategoryCloudinaryImages } from "../../actions/cloudinary";
import { db } from "../../firebase/config";


const PAGE_SIZE = 10;

function deleteCloudinaryImages(images: CloudinaryImage[]) {
  return deleteCategoryCloudinaryImages(
    images.map((image) => image.publicId)
  );
}

export interface CloudinaryImage {
  url: string;
  publicId: string;
}

interface CreateCategoryInput {
  name: string;
  image: File | string;
}

export interface CategoryOption {
  id: string;
  name: string;
  order?: number;
  image?: string;
}

export enum CategoryStatus {
  active = "active",
  inactive = "inactive",
}

export interface CategoryListItem extends CategoryOption {
  image: string;
  categoryStatus: CategoryStatus;
  order?: number;
}

export interface PaginatedCategories {
  categories: CategoryListItem[];
  currentPage: number;
  totalPages: number;
  totalCategories: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

function dataUrlToFile(dataUrl: string): File {
  const [header, base64] = dataUrl.split(",");
  const mimeType = header?.match(/data:(.*?);base64/)?.[1];

  if (!base64 || !mimeType) {
    throw new Error("Invalid category image.");
  }

  const binary = atob(base64);
  const bytes = Uint8Array.from(binary, (char) =>
    char.charCodeAt(0)
  );

  return new File([bytes], `category-${Date.now()}`, {
    type: mimeType,
  });
}

// CREATE CATEGORY
export async function createCategory({
  name,
  image,
}: CreateCategoryInput) {
  let uploadedImage: CloudinaryImage | null = null;

  try {

    const categoriesRef = collection(db, "categories");

    const categoryName = name.trim();

    if (!categoryName || !image) {
      throw new Error("Category name and image are required.");
    }

    const imageFile =
      typeof image === "string"
        ? dataUrlToFile(image)
        : image;

    const uploadedImages = await uploadImages([imageFile]);

    if (!uploadedImages.length) {
      throw new Error("Category image upload failed.");
    }

    uploadedImage = uploadedImages[0];


    const categoryRef = doc(categoriesRef);

    await runTransaction(db, async (transaction) => {
      const snapshot = await getDocs(
        query(
          categoriesRef,
          orderBy("order", "desc"),
          limit(1)
        )
      );

      const lastOrder = snapshot.docs[0]?.data().order ?? 0;

      transaction.set(categoryRef, {
        name: categoryName,
        image: uploadedImage!.url,
        imagePublicId: uploadedImage!.publicId,
        categoryStatus: CategoryStatus.active,
        order: lastOrder + 1,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });

    return {
      success: true,
      id: categoryRef.id,
      name: categoryName,
      image: uploadedImage.url,
      message: "Category created successfully.",
    };
  } catch (error) {
    if (uploadedImage) {
      try {
        const deleted = await deleteCloudinaryImages([uploadedImage]);

        if (!deleted) {
          console.error("Uploaded category image rollback was incomplete.");
        }
      } catch (cleanupError) {
        console.error("Image rollback failed:", cleanupError);
      }
    }

    console.error("Create category error:", error);

    throw new Error(
      error instanceof Error
        ? error.message
        : "Failed to create category."
    );
  }
}

// UPDATE CATEGORY
export async function updateCategory({
  id,
  name,
  image,
  categoryStatus,
}: {
  id: string;
  name: string;
  image?: File | string;
  categoryStatus: CategoryStatus;
}): Promise<CategoryListItem & { cleanupWarning?: string }> {
  let uploadedImage: CloudinaryImage | null = null;
  let updateCompleted = false;
  const categoriesRef = collection(db, "categories");

  try {
    const categoryName = name.trim();

    if (!categoryName) {
      throw new Error("Category name is required.");
    }

    if (
      categoryStatus !== CategoryStatus.active &&
      categoryStatus !== CategoryStatus.inactive
    ) {
      throw new Error("Invalid category status.");
    }

    const categoryRef = doc(categoriesRef, id);
    const currentCategory = await getDoc(categoryRef);

    if (!currentCategory.exists()) {
      throw new Error("That category could not be found.");
    }

    if (image) {
      const imageFile =
        typeof image === "string"
          ? dataUrlToFile(image)
          : image;

      const uploadedImages = await uploadImages([imageFile]);

      if (!uploadedImages.length) {
        throw new Error("Category image upload failed.");
      }

      uploadedImage = uploadedImages[0];
    }

    await updateDoc(categoryRef, {
      name: categoryName,
      categoryStatus,
      ...(uploadedImage
        ? {
          image: uploadedImage.url,
          imagePublicId: uploadedImage.publicId,
        }
        : {}),
      updatedAt: serverTimestamp(),
    });

    updateCompleted = true;

    let cleanupWarning: string | undefined;

    const previousPublicId = currentCategory.data().imagePublicId;

    if (uploadedImage && typeof previousPublicId === "string") {
      try {
        const deleted = await deleteCloudinaryImages([
          {
            publicId: previousPublicId,
            url: currentCategory.data().image ?? "",
          },
        ]);

        if (!deleted) {
          cleanupWarning =
            "Category updated, but the previous image could not be removed.";
        }
      } catch (error) {
        console.error("Previous category image cleanup failed:", error);

        cleanupWarning =
          "Category updated, but the previous image could not be removed.";
      }
    }

    return {
      id,
      name: categoryName,
      image: uploadedImage?.url ?? currentCategory.data().image ?? "",
      categoryStatus,
    };
  } catch (error) {
    // Do not delete a newly uploaded image after Firebase has
    // successfully saved its URL.
    if (uploadedImage && !updateCompleted) {
      try {
        const deleted = await deleteCloudinaryImages([uploadedImage]);

        if (!deleted) {
          console.error("Updated category image rollback was incomplete.");
        }
      } catch (cleanupError) {
        console.error("Category image rollback failed:", cleanupError);
      }
    }

    console.error("Update category error:", error);

    throw new Error(
      error instanceof Error
        ? error.message
        : "Failed to update category."
    );
  }
}

// GET ALL CATEGORIES
export async function getAllCategories(): Promise<CategoryOption[]> {
  try {
    const categoriesRef = collection(db, "categories");

    const categoriesQuery = query(
      categoriesRef,
      where("categoryStatus", "==", CategoryStatus.active),
      orderBy("order", "asc")
    );

    const snapshot = await getDocs(categoriesQuery);

    return snapshot.docs.map((categoryDoc) => {
      const data = categoryDoc.data();

      return {
        id: categoryDoc.id,
        name: data.name ?? "",
        image: data.image ?? "",
        order: data.order ?? 0,
      };
    });
  } catch (error) {
    console.error("Get all categories error:", error);

    throw new Error(
      error instanceof Error
        ? error.message
        : "Failed to fetch categories."
    );
  }
}

// GET PAGINATED CATEGORIES

export async function getPaginatedCategories(
  page: number = 1,
  pageLimit: number = 10,
  status: CategoryStatus | string = "All",
  search: string = ""
): Promise<PaginatedCategories> {
  try {
    const categoriesRef = collection(db, "categories");

    const requestedPage = Number.isFinite(page)
      ? Math.max(1, Math.floor(page))
      : 1;

    const perPage = Number.isFinite(pageLimit)
      ? Math.max(1, Math.min(100, Math.floor(pageLimit)))
      : PAGE_SIZE;


    // Apply status filter first
    const constraints = [
      ...(status !== "All"
        ? [where("categoryStatus", "==", status)]
        : []),
      orderBy("order", "asc"),
    ];

    const snapshot = await getDocs(
      query(categoriesRef, ...constraints)
    );

    // Map all matching categories
    const allCategories: CategoryListItem[] = snapshot.docs.map(
      (categoryDoc): CategoryListItem => {
        const data = categoryDoc.data();

        return {
          id: categoryDoc.id,
          name: data.name ?? "",
          image: data.image ?? "",
          order: data.order ?? 0,
          categoryStatus:
            data.categoryStatus === CategoryStatus.inactive
              ? CategoryStatus.inactive
              : CategoryStatus.active,
        };
      }
    );

    // Case-insensitive partial search
    const searchTerm = search.trim().toLowerCase();

    const filteredCategories = searchTerm.length >= 3
      ? allCategories.filter((category) =>
        category.name.toLowerCase().includes(searchTerm)
      )
      : allCategories;

    // Calculate pagination after filtering
    const totalCategories = filteredCategories.length;
    const totalPages = Math.ceil(totalCategories / perPage);

    const safePage = Math.min(
      requestedPage,
      Math.max(1, totalPages)
    );

    const safeOffset = (safePage - 1) * perPage;

    const pageDocs = filteredCategories.slice(
      safeOffset,
      safeOffset + perPage
    );

    return {
      categories: pageDocs,
      currentPage: safePage,
      totalPages,
      totalCategories,
      hasNextPage: safePage < totalPages,
      hasPreviousPage: safePage > 1,
    };
  } catch (error) {
    console.error("Get paginated categories error:", error);

    throw new Error(
      error instanceof Error
        ? error.message
        : "Failed to fetch categories."
    );
  }
}




// MOVE CATEGORY WITH AUTOMATIC REORDERING
export async function handleMoveCategory(
  categoryId: string,
  newOrder: number
): Promise<void> {
  try {

    const categoriesRef = collection(db, "categories");

    if (!Number.isInteger(newOrder) || newOrder < 1) {
      throw new Error("Please enter a valid order number.");
    }

    const snapshot = await getDocs(
      query(categoriesRef, orderBy("order", "asc"))
    );

    const categories = snapshot.docs.map((categoryDoc) => ({
      id: categoryDoc.id,
    }));

    const currentIndex = categories.findIndex(
      (category) => category.id === categoryId
    );

    if (currentIndex === -1) {
      throw new Error("Category not found.");
    }

    if (newOrder > categories.length) {
      throw new Error(
        `Order cannot exceed ${categories.length}.`
      );
    }

    const [selectedCategory] = categories.splice(currentIndex, 1);

    categories.splice(newOrder - 1, 0, selectedCategory);

    const batch = writeBatch(db);

    categories.forEach((category, index) => {
      batch.update(doc(categoriesRef, category.id), {
        order: index + 1,
        updatedAt: serverTimestamp(),
      });
    });

    await batch.commit();

  } catch (error) {
    console.error("Move category error:", error);

    throw new Error(
      error instanceof Error
        ? error.message
        : "Failed to reorder categories."
    );
  }
}