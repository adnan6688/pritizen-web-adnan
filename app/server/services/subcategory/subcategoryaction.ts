import {
  collection,
  doc,
  getCountFromServer,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "../../firebase/config";

const subcategoriesRef = collection(db, "subcategories");

export interface SubcategoryRecord {
  id: string;
  categoryId: string;
  categoryName: string;
  name: string;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface PaginatedSubcategories {
  subcategories: SubcategoryRecord[];
  currentPage: number;
  totalPages: number;
  totalSubcategories: number;
}

function toISOString(value: unknown): string | null {
  if (value instanceof Timestamp) return value.toDate().toISOString();
  return typeof value === "string" ? value : null;
}

function toSubcategoryRecord(id: string, data: Record<string, unknown>): SubcategoryRecord {
  return {
    id,
    categoryId: typeof data.categoryId === "string" ? data.categoryId : "",
    categoryName: typeof data.categoryName === "string" ? data.categoryName : "",
    name: typeof data.name === "string" ? data.name : "",
    createdAt: toISOString(data.createdAt),
    updatedAt: toISOString(data.updatedAt),
  };
}

async function getCategory(categoryId: string) {
  const categorySnapshot = await getDoc(doc(db, "categories", categoryId));
  if (!categorySnapshot.exists()) {
    throw new Error("Choose a valid parent category.");
  }

  const categoryName = categorySnapshot.data().name;
  if (typeof categoryName !== "string" || !categoryName.trim()) {
    throw new Error("The parent category has no valid name.");
  }

  return categoryName.trim();
}

async function ensureUniqueName(categoryId: string, name: string, excludeId?: string) {
  const existing = await getDocs(
    query(subcategoriesRef, where("categoryId", "==", categoryId)),
  );
  const duplicate = existing.docs.some((subcategory) =>
    subcategory.id !== excludeId
    && String(subcategory.data().name ?? "").trim().toLocaleLowerCase()
    === name.toLocaleLowerCase(),
  );

  if (duplicate) {
    throw new Error("A subcategory with this name already exists in this category.");
  }
}

export async function createSubcategory({
  categoryId,
  name,
}: {
  categoryId: string;
  name: string;
}): Promise<SubcategoryRecord> {
  const subcategoryName = name.trim();
  if (!categoryId.trim() || !subcategoryName) {
    throw new Error("Choose a category and enter a subcategory name.");
  }

  const categoryName = await getCategory(categoryId);
  await ensureUniqueName(categoryId, subcategoryName);

  const subcategoryRef = doc(subcategoriesRef);
  await setDoc(subcategoryRef, {
    categoryId,
    categoryName,
    name: subcategoryName,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  const now = new Date().toISOString();
  return {
    id: subcategoryRef.id,
    categoryId,
    categoryName,
    name: subcategoryName,
    createdAt: now,
    updatedAt: now,
  };
}

export async function updateSubcategory({
  id,
  categoryId,
  name,
}: {
  id: string;
  categoryId: string;
  name: string;
}): Promise<SubcategoryRecord> {
  const subcategoryName = name.trim();
  if (!id.trim() || !categoryId.trim() || !subcategoryName) {
    throw new Error("Choose a category and enter a subcategory name.");
  }

  const subcategoryRef = doc(subcategoriesRef, id);
  const existing = await getDoc(subcategoryRef);
  if (!existing.exists()) {
    throw new Error("That subcategory could not be found.");
  }

  const categoryName = await getCategory(categoryId);
  await ensureUniqueName(categoryId, subcategoryName, id);
  await updateDoc(subcategoryRef, {
    categoryId,
    categoryName,
    name: subcategoryName,
    updatedAt: serverTimestamp(),
  });

  return {
    ...toSubcategoryRecord(id, existing.data()),
    categoryId,
    categoryName,
    name: subcategoryName,
    updatedAt: new Date().toISOString(),
  };
}


export async function getSubcategoryCounts(
  categoryIds: string[],
): Promise<Record<string, number>> {
  const counts = await Promise.all(categoryIds.map(async (categoryId) => {
    const snapshot = await getCountFromServer(
      query(subcategoriesRef, where("categoryId", "==", categoryId)),
    );
    return [categoryId, snapshot.data().count] as const;
  }));

  return Object.fromEntries(counts);
}

export async function getPaginatedSubcategories(
  page = 1,
  pageLimit = 10,
): Promise<PaginatedSubcategories> {
  const requestedPage = Number.isFinite(page) ? Math.max(1, Math.floor(page)) : 1;
  const perPage = Number.isFinite(pageLimit)
    ? Math.max(1, Math.min(100, Math.floor(pageLimit)))
    : 10;

  const countSnapshot = await getCountFromServer(subcategoriesRef);
  const totalSubcategories = countSnapshot.data().count;
  const totalPages = Math.ceil(totalSubcategories / perPage);
  const currentPage = Math.min(requestedPage, Math.max(1, totalPages));
  const offset = (currentPage - 1) * perPage;

  const snapshot = await getDocs(
    query(
      subcategoriesRef,
      orderBy("name", "asc"),
      limit(offset + perPage),
    ),
  );

  return {
    subcategories: snapshot.docs
      .slice(offset)
      .map((subcategory) => toSubcategoryRecord(subcategory.id, subcategory.data())),
    currentPage,
    totalPages,
    totalSubcategories,
  };
}

//get sub catgory by category id 

export async function getSubCategoryByCategoryId(categoryId: string) {
  try {
    if (!categoryId) return [];

    const q = query(
      collection(db, "subcategories"),
      where("categoryId", "==", categoryId)
    );

    const snapshot = await getDocs(q);

    return snapshot.docs.map((doc) => ({
      id: doc.id,
      name: doc.data().name as string,
    }));
  } catch (error) {
    console.error("Failed to load subcategories:", error);
    throw error;
  }
}


export async function getSubcategoryName(subcategoryId: unknown): Promise<string | null> {
    if (typeof subcategoryId !== "string" || !subcategoryId.trim()) {
        return null;
    }

    const snapshot = await getDoc(
        doc(db, "subcategories", subcategoryId)
    );

    if (!snapshot.exists()) return null;

    const name = snapshot.data().name;

    return typeof name === "string" ? name : null;
}