import {collection, doc, runTransaction, serverTimestamp,} from "firebase/firestore";
import { db } from "../../firebase/config";
import { uploadImages } from "../../lib/cloudinary/upload";
import { deleteImages } from "../../lib/cloudinary/delete";


export interface CloudinaryImage {
  url: string;
  publicId: string;
}

interface CreateCategoryInput {
  name: string;
  image: File | string;
}

export enum CategoryStatus {
    active = 'active',
    inactive = 'inactive'
}



function dataUrlToFile(dataUrl: string): File {
  const [header, base64] = dataUrl.split(",");

  if (!header || !base64) {
    throw new Error("Invalid category image.");
  }

  const mimeType = header.match(/data:(.*?);base64/)?.[1];

  if (!mimeType) {
    throw new Error("Invalid image format.");
  }

  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);

  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }

  return new File([bytes], `category-${Date.now()}`, {
    type: mimeType,
  });
}





// create cetagory 
export async function createCategory({
  name,
  image,
}: CreateCategoryInput) {
  let uploadedImage: CloudinaryImage | null = null;

  try {
    // 1. Validate
    const categoryName = name.trim();

    if (!categoryName) {
      throw new Error("Category name is required.");
    }

    if (!image) {
      throw new Error("Category image is required.");
    }

    // 2. Convert Base64 to File if necessary
    const imageFile =
      typeof image === "string" ? dataUrlToFile(image) : image;

    // 3. Upload image first
    const uploadedImages = await uploadImages([imageFile]);

    if (!uploadedImages.length) {
      throw new Error("Category image upload failed.");
    }

    uploadedImage = uploadedImages[0];

    // 4. Save category in Firestore transaction
    const categoryRef = doc(collection(db, "categories"));

    await runTransaction(db, async (transaction) => {
      transaction.set(categoryRef, {
        name: categoryName,
        image: uploadedImage!.url,
        imagePublicId: uploadedImage!.publicId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        categoryStatus : CategoryStatus.active
      });
    });

    return {
      success: true,
      id: categoryRef.id,
      message: "Category created successfully.",
    };
  } catch (error) {
    // 5. Firestore failed → delete uploaded Cloudinary image
    if (uploadedImage) {
      try {
        await deleteImages([uploadedImage]);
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