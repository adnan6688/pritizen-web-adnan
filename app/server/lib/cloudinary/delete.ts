
import "server-only";
import cloudinary from "./server";


export interface CloudinaryImage {
  url: string;
  publicId: string;
}

export async function deleteImages(
  images: CloudinaryImage[]
): Promise<boolean> {
  if (!images.length) return true;

  const results = await Promise.allSettled(
    images.map(async (image) => {
      const publicId = image.publicId?.trim();

      if (!publicId) {
        throw new Error("Cloudinary publicId is missing.");
      }

      const result = await cloudinary.uploader.destroy(publicId, {
        resource_type: "image",
        type: "upload",
        invalidate: true,
      });

      console.log("Cloudinary deletion result:", {
        publicId,
        result: result.result,
      });

      if (result.result !== "ok" && result.result !== "not found") {
        throw new Error(
          `Cloudinary deletion failed for ${publicId}: ${result.result}`
        );
      }

      return true;
    })
  );

  const failedResults = results
    .map((result, index) => ({ result, image: images[index] }))
    .filter(({ result }) => result.status === "rejected");

  if (failedResults.length > 0) {
    failedResults.forEach(({ result, image }) => {
      if (result.status === "rejected") {
        console.error("Cloudinary deletion error:", {
          publicId: image.publicId,
          error:
            result.reason instanceof Error
              ? result.reason.message
              : String(result.reason),
          httpCode: result.reason?.http_code,
        });
      }
    });

    return false;
  }

  return true;
}
