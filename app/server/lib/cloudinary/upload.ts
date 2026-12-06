
import imageCompression from "browser-image-compression";

export interface CloudinaryImage {
    url: string;
    publicId: string;
}

interface CloudinaryUploadResponse {
    secure_url: string;
    public_id: string;
}

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const compressionOptions = {
    maxSizeMB: 0.5,
    maxWidthOrHeight: 1920,
    useWebWorker: true,
    fileType: "image/webp" as const,
    initialQuality: 0.80,
};

async function compressImage(file: File): Promise<File> {
    if (!file.type.startsWith("image/")) {
        throw new Error(`${file.name} is not an image.`);
    }

    const compressedFile = await imageCompression(
        file,
        compressionOptions
    );

    return new File(
        [compressedFile],
        `${file.name.replace(/\.[^/.]+$/, "")}.webp`,
        {
            type: "image/webp",
            lastModified: Date.now(),
        }
    );
}

export async function uploadImages(
    files: File[]
): Promise<CloudinaryImage[]> {
    if (!files.length) return [];

    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    const preset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

    if (!cloudName || !preset) {
        throw new Error("Cloudinary configuration missing.");
    }

    const uploadedImages: CloudinaryImage[] = [];

    for (const file of files) {
        const compressedFile = await compressImage(file);

        if (compressedFile.size > MAX_FILE_SIZE) {
            throw new Error(
                `${file.name} is still larger than 5MB after compression.`
            );
        }

        const formData = new FormData();

        formData.append("file", compressedFile);
        formData.append("upload_preset", preset);
        formData.append("folder", "pritizen");

        const response = await fetch(
            `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
            {
                method: "POST",
                body: formData,
            }
        );

        const result: CloudinaryUploadResponse & {
            error?: { message: string };
        } = await response.json();

        if (!response.ok) {
            throw new Error(
                result.error?.message || "Image upload failed."
            );
        }

        uploadedImages.push({
            url: result.secure_url,
            publicId: result.public_id,
        });
    }

    return uploadedImages;
}
