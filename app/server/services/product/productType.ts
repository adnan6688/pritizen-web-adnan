import { CategoryOption } from "../category/categoriesaction";
import { ProductDetails } from "./productfirebaseactions";

/**
 * Product Tags
 * All available product tags.
 */
export enum ProductTag {
  NEW = "New",
  TRENDING = "Trending",
  POPULAR = "Popular",
  BEST_SELLING = "Best Selling",
}
/**
 * Product Publish Status
 */
export enum ProductPublishStatus {
  PUBLISH = "Publish",
  DRAFT = "Draft",
}

/**
 * Cloudinary Image
 */
export interface CloudinaryImage {
  url: string;
  publicId: string;
}

/**
 * Product Specification
 */
export interface ProductSpecification {
  name: string;
  type: string;
  value: string;
  options?: string[];
}

/**
 * Product Form Data
 */
export interface CreateProductInput {
  name: string;
  subtitle: string;
  category: string;
  subcategory?: string;
  categoryType: string;
  price: number;
  oldPrice?: number | null;
  stock: number;
  description: string;
  images: string[];
  tags: ProductTag[];
  publishStatus: ProductPublishStatus;
  specifications: ProductSpecification[];
}

/**
 * Product Firestore Model
 */
export interface Product extends Omit<CreateProductInput, "images"> {
  id: string;
  images: CloudinaryImage[];
  createdBy: string;
  createdAt: unknown;
  updatedAt: unknown;
}





/**
 * Convert Base64 Data URL into File.
 */
export async function base64ToFile(
  dataUrl: string,
  fileName: string
): Promise<File> {
  const response = await fetch(dataUrl);
  const blob = await response.blob();

  return new File([blob], fileName, {
    type: blob.type,
    lastModified: Date.now(),
  });
}

/**
 * Convert multiple Base64 images into Files.
 */
export async function base64ImagesToFiles(
  images: string[]
): Promise<File[]> {
  return Promise.all(
    images.map((image, index) =>
      base64ToFile(image, `product-image-${index + 1}`)
    )
  );
}





export interface ProductListItem {
  id: string;
  sku: string;
  name: string;
  subtitle: string;
  image: string;
  category: string;
  price: number;
  oldPrice: number | null;
  stock: number;
  tags: string[];
  publishStatus: string;
  createdAt: Date | null;
  createdBy: string;
  createdByName: string;
  imageArray?: { publicId: string, url: string }[];
}

export interface PaginatedProducts {
  products: ProductListItem[];
  currentPage: number;
  limit: number;
  totalProducts: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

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

export type ProductFormData = {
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


export type ProductEditorProps = {
  product?: ProductDetails;
  allCategories: CategoryOption[];
  onSave: (
    data: ProductFormData,
    productId?: string
  ) => Promise<void>;
  onCancel: () => void;
  onCreateSuccess: () => void;
};

export type ProductStockFilter = "all" | "in" | "low" | "out";