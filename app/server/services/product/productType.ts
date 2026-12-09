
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
  value: unknown;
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
