
"use server";

import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
    cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

export interface CloudinaryImage {
    url: string;
    publicId: string;
}

export async function deleteImages(
    images: CloudinaryImage[]
): Promise<boolean> {
    if (!images.length) return true;

    try {
        const results = await Promise.all(
            images.map((image) =>
                cloudinary.uploader.destroy(image.publicId, {
                    resource_type: "image",
                })
            )
        );

        return results.every(
            (result) =>
                result.result === "ok" || result.result === "not found"
        );
    } catch (error) {
        console.error("Cloudinary delete error:", error);
        throw new Error("Failed to delete Cloudinary images.");
    }
}
