import { compressImageFile } from "@/app/utils/compressImage";
import { ChangeEvent } from "react";

export async function prepareCategoryImage(file: File) {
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





  // CATEGORY IMAGE
export const handleCategoryImageChange = async (
  event: ChangeEvent<HTMLInputElement>,
  setCategoryImage: (image: string) => void,
  setImageError: (error: string) => void
) => {
  const file = event.target.files?.[0];

  setCategoryImage("");
  setImageError("");

  if (!file) return;

  try {
    setCategoryImage(await prepareCategoryImage(file));
  } catch (error) {
    setImageError(
      error instanceof Error
        ? error.message
        : "The category image could not be prepared."
    );

    event.target.value = "";
  }
};



export function formatSubcategoryDate(value: string | null) {
  if (!value) return "Not available";

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? "Not available"
    : date.toLocaleString("en-BD", {
      dateStyle: "medium",
      timeStyle: "short",
    });
}