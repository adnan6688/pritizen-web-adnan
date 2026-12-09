import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../../firebase/config";
import { uploadImages } from "../../lib/cloudinary/upload";
import { base64ImagesToFiles, CreateProductInput, ProductPublishStatus } from "./productType";
import { generateProductSku } from "./generateProductSkuCode";

// Firestore collection name
const COLLECTION_NAME = "products";

/**
 * Create a new product.
 *
 * Steps:
 * 1. Validate authenticated user.
 * 2. Validate product images.
 * 3. Convert Base64 images into Files.
 * 4. Upload compressed images to Cloudinary.
 * 5. Save product data into Firestore.
 * 6. Attach creator UID and timestamps.
 */
export async function createProduct(
    productData: CreateProductInput
): Promise<string> {
    // -----------------------------------------
    // 1. Check authenticated user
    // -----------------------------------------

    const currentUser = auth.currentUser;

    if (!currentUser) {
        throw new Error("You must be logged in to create a product.");
    }

    // -----------------------------------------
    // 2. Validate required fields
    // -----------------------------------------

    if (!productData.name.trim()) {
        throw new Error("Product name is required.");
    }

    if (!productData.category) {
        throw new Error("Product category is required.");
    }

    if (productData.images.length !== 3) {
        throw new Error("Exactly 3 product images are required.");
    }

    // -----------------------------------------
    // 3. Convert Base64 images into Files
    // -----------------------------------------

    const imageFiles = await base64ImagesToFiles(
        productData.images
    );

    // -----------------------------------------
    // 4. Upload images to Cloudinary
    // -----------------------------------------

    const uploadedImages = await uploadImages(imageFiles);

    if (uploadedImages.length !== 3) {
        throw new Error("All 3 product images must be uploaded.");
    }

    // -----------------------------------------
    // 5. Prepare Firestore product data
    // -----------------------------------------

    const product = {
        sku: generateProductSku(),
        name: productData.name.trim(),
        subtitle: productData.subtitle.trim(),

        category: productData.category,
        subcategory: productData.subcategory || null,

        price: Number(productData.price),
        oldPrice:
            productData.oldPrice != null
                ? Number(productData.oldPrice)
                : null,

        stock: Number(productData.stock),

        description: productData.description,

        // Save Cloudinary URLs and public IDs
        images: uploadedImages,

        // Save selected product tags
        tags: productData.tags,

        // Publish or Draft
        publishStatus:
            productData.publishStatus ||
            ProductPublishStatus.DRAFT,

        // Dynamic specifications
        specifications: productData.specifications,

        // Firebase authenticated user UID
        createdBy: currentUser.uid,

        // Firestore timestamps
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
    };

    // -----------------------------------------
    // 6. Save product to Firestore
    // -----------------------------------------

    const docRef = await addDoc(
        collection(db, COLLECTION_NAME),
        product
    );

    // Return newly created product ID
    return docRef.id;
}
