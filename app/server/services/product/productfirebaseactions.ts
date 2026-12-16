/* eslint-disable @typescript-eslint/no-explicit-any */
import { addDoc, collection, getCountFromServer, getDocs, orderBy, query, serverTimestamp, Timestamp, startAfter, limit as firestoreLimit, QueryDocumentSnapshot, DocumentData, where, doc, getDoc, updateDoc, QueryConstraint } from "firebase/firestore";
import { auth, db } from "../../firebase/config";
import { uploadImages } from "../../lib/cloudinary/upload";
import { base64ImagesToFiles, CreateProductInput, PaginatedProducts, ProductListItem, ProductPublishStatus, ProductStockFilter } from "./productType";
import { generateProductSku } from "./generateProductSkuCode";
import { getCreatorName } from "./creatorCache";
import { getCategoryMap } from "./categoryCache";
import { ProductTag } from "@/app/components/ui/ProductTags";
import { getSubcategoryName } from "../subcategory/subcategoryaction";


// Firestore collection name
const PRODUCT_COLLECTION = "products";

export async function createProduct(
    productData: CreateProductInput
): Promise<string> {
    // 1. Check authenticated user
    const currentUser = auth.currentUser;

    if (!currentUser) {
        throw new Error("You must be logged in to create a product.");
    }

    // 2. Validate required fields
    if (!productData.name.trim()) {
        throw new Error("Product name is required.");
    }

    if (!productData.category) {
        throw new Error("Product category is required.");
    }

    if (productData.images.length !== 3) {
        throw new Error("Exactly 3 product images are required.");
    }
    // 3. Convert Base64 images into Files
    const imageFiles = await base64ImagesToFiles(
        productData.images
    );
    // 4. Upload images to Cloudinary
    const uploadedImages = await uploadImages(imageFiles);

    if (uploadedImages.length !== 3) {
        throw new Error("All 3 product images must be uploaded.");
    }
    // 5. Prepare Firestore product data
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

        categoryType: productData.categoryType,

        // Firestore timestamps
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
    };

    // -----------------------------------------
    // 6. Save product to Firestore
    // -----------------------------------------

    const docRef = await addDoc(
        collection(db, PRODUCT_COLLECTION),
        product
    );

    // Return newly created product ID
    return docRef.id;
}



export async function updateProduct(
    productId: string,
    productData: CreateProductInput
): Promise<void> {
    const currentUser = auth.currentUser;

    if (!currentUser) {
        throw new Error("You must be logged in to update a product.");
    }

    if (!productId.trim()) {
        throw new Error("Product ID is required.");
    }

    if (!productData.name.trim()) {
        throw new Error("Product name is required.");
    }

    if (!productData.category) {
        throw new Error("Product category is required.");
    }

    if (productData.images.length !== 3) {
        throw new Error("Exactly 3 product images are required.");
    }

    const productRef = doc(
        db,
        PRODUCT_COLLECTION,
        productId
    );

    const existingSnapshot = await getDoc(productRef);

    if (!existingSnapshot.exists()) {
        throw new Error("Product not found.");
    }

    const existingData = existingSnapshot.data();

    // Only upload new Base64 images.
    // Existing Cloudinary URLs remain unchanged.
    const imagesToUpload: {
        index: number;
        file: File;
    }[] = [];

    for (let index = 0; index < 3; index++) {
        const image = productData.images[index];

        if (!image) {
            throw new Error(`Product image ${index + 1} is required.`);
        }

        if (image.startsWith("data:image/")) {
            const files = await base64ImagesToFiles([image]);

            if (!files[0]) {
                throw new Error(`Could not prepare image ${index + 1}.`);
            }

            imagesToUpload.push({
                index,
                file: files[0],
            });
        }
    }

    const existingImages = Array.isArray(existingData.images)
        ? [...existingData.images]
        : [];

    const uploadedImages = imagesToUpload.length
        ? await uploadImages(
            imagesToUpload.map((item) => item.file)
        )
        : [];

    if (uploadedImages.length !== imagesToUpload.length) {
        throw new Error("Failed to upload replacement images.");
    }

    // Preserve existing image objects and public IDs.
    const finalImages: unknown[] = [...existingImages];

    // Replace only the selected image positions.
    imagesToUpload.forEach((item, index) => {
        finalImages[item.index] = uploadedImages[index];
    });

    // Fill any missing image positions from the submitted URLs.
    for (let index = 0; index < 3; index++) {
        if (imagesToUpload.some((item) => item.index === index)) {
            continue;
        }

        const submittedImage = productData.images[index];

        if (!finalImages[index]) {
            finalImages[index] = submittedImage;
        }
    }

    const updatedData = {
        name: productData.name.trim(),
        subtitle: productData.subtitle.trim(),

        category: productData.category,
        categoryType: productData.categoryType,

        subcategory: productData.subcategory || null,

        price: Number(productData.price),

        oldPrice:
            productData.oldPrice != null
                ? Number(productData.oldPrice)
                : null,

        stock: Number(productData.stock),

        description: productData.description,

        images: finalImages.slice(0, 3),

        tags: productData.tags,

        publishStatus:
            productData.publishStatus ||
            ProductPublishStatus.DRAFT,

        specifications: productData.specifications.map((specification: any) => ({
            name: specification.name,
            value: specification.value ?? "",
            type:
                specification.type ??
                specification.type ??
                "text",
            options: specification.options ?? [],
        })),

        updatedAt: serverTimestamp(),
    };

    await updateDoc(productRef, updatedData);
}




const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;

type ProductStatusFilter = string;

const cursorCache = new Map<
    string,
    Map<number, QueryDocumentSnapshot<DocumentData>>
>();

function getCursorKey(
    publishStatus: ProductStatusFilter,
    pageSize: number,
    stock: ProductStockFilter
): string {
    return `${publishStatus}_${stock}_${pageSize}`;
}
function getFirstImage(images: any[]): string {
    if (!Array.isArray(images) || images.length === 0) {
        return "";
    }

    const firstImage = images[0];

    if (typeof firstImage === "string") {
        return firstImage;
    }

    return (
        firstImage?.url ||
        firstImage?.secure_url ||
        firstImage?.image ||
        ""
    );
}


export async function getPaginatedProducts(
    page: number = DEFAULT_PAGE,
    pageSize: number = DEFAULT_LIMIT,
    publishStatus: string | "all" = ProductPublishStatus.PUBLISH,
    stock: ProductStockFilter
): Promise<PaginatedProducts> {

    // 1. Validate pagination
    if (
        !Number.isInteger(page) ||
        !Number.isInteger(pageSize) ||
        page < 1 ||
        pageSize < 1
    ) {
        throw new Error("Invalid pagination parameters.");
    }

    const productsRef = collection(db, PRODUCT_COLLECTION);

    // 2. Get cursor cache for this exact filter combination
    const cursorKey = getCursorKey(
        publishStatus,
        pageSize,
        stock
    );

    let pageCursors = cursorCache.get(cursorKey);

    if (!pageCursors) {
        pageCursors = new Map();
        cursorCache.set(cursorKey, pageCursors);
    }

    // 3. Build common filters
    const filterConstraints: QueryConstraint[] = [];

    // Publish status filter
    if (publishStatus !== "all") {
        filterConstraints.push(
            where("publishStatus", "==", publishStatus)
        );
    }

    // Stock filter
    if (stock === "in") {
        filterConstraints.push(
            where("stock", ">=", 5)
        );
    } else if (stock === "low") {
        filterConstraints.push(
            where("stock", ">", 0),
            where("stock", "<", 5)
        );
    } else if (stock === "out") {
        filterConstraints.push(
            where("stock", "<=", 0)
        );
    }

    // 4. Get total product count
    const countQuery = query(
        productsRef,
        ...filterConstraints
    );

    const countSnapshot = await getCountFromServer(countQuery);

    const totalProducts = countSnapshot.data().count;

    const totalPages = Math.ceil(totalProducts / pageSize);

    // No products found
    if (totalPages === 0) {
        pageCursors.clear();

        return {
            products: [],
            currentPage: page,
            limit: pageSize,
            totalProducts: 0,
            totalPages: 0,
            hasNextPage: false,
            hasPreviousPage: false,
        };
    }

    // 5. Validate requested page
    if (page > totalPages) {
        throw new Error("Requested page does not exist.");
    }

    // 6. Build products query
    const queryConstraints: QueryConstraint[] = [
        ...filterConstraints,
    ];

    // Firestore range filters require the range field
    // as the first ordering field.
    if (stock !== "all") {
        queryConstraints.push(
            orderBy("stock", "asc")
        );
    }

    queryConstraints.push(
        orderBy("createdAt", "desc")
    );

    // Cursor pagination
    if (page > 1) {
        const previousCursor = pageCursors.get(page);

        if (!previousCursor) {
            throw new Error(
                "Page cursor not found. Please navigate from page 1."
            );
        }

        queryConstraints.push(
            startAfter(previousCursor)
        );
    }

    queryConstraints.push(
        firestoreLimit(pageSize)
    );

    const productsQuery = query(
        productsRef,
        ...queryConstraints
    );

    // 7. Fetch products
    let productsSnapshot;

    try {
        productsSnapshot = await getDocs(productsQuery);
    } catch (error) {
        console.error(
            "FIRESTORE PRODUCT QUERY ERROR:",
            error
        );

        throw error;
    }

    // 8. Save next page cursor
    if (!productsSnapshot.empty) {
        pageCursors.set(
            page + 1,
            productsSnapshot.docs[
            productsSnapshot.docs.length - 1
            ]
        );
    }

    // 9. Get category names
    const categoryMap = await getCategoryMap();

    // 10. Get unique creator IDs
    const creatorIds = [
        ...new Set(
            productsSnapshot.docs
                .map((productDoc) => {
                    return productDoc.data().createdBy;
                })
                .filter(
                    (uid): uid is string =>
                        typeof uid === "string" &&
                        uid.length > 0
                )
        ),
    ];

    // 11. Fetch creator names
    const creatorEntries = await Promise.all(
        creatorIds.map(async (uid) => {
            const name = await getCreatorName(uid);

            return [uid, name] as const;
        })
    );

    const creatorMap = new Map(creatorEntries);

    // 12. Format products
    const products: ProductListItem[] =
        productsSnapshot.docs.map((productDoc) => {

            const data = productDoc.data();

            return {
                id: productDoc.id,

                sku: data.sku || "",

                name: data.name || "",

                subtitle: data.subtitle || "",

                image: getFirstImage(data.images || []),

                category:
                    categoryMap.get(data.category) ||
                    data.category ||
                    "Uncategorized",

                price: Number(data.price || 0),

                oldPrice:
                    data.oldPrice != null
                        ? Number(data.oldPrice)
                        : null,

                stock: Number(data.stock || 0),

                tags: Array.isArray(data.tags)
                    ? data.tags
                    : [],

                publishStatus: getProductPublishStatus(
                    data.publishStatus
                ),

                createdAt:
                    data.createdAt?.toDate?.() || null,

                createdBy: data.createdBy || "",

                createdByName:
                    creatorMap.get(data.createdBy) ||
                    "Unknown",
            };
        });

    // 13. Return response
    return {
        products,

        currentPage: page,

        limit: pageSize,

        totalProducts,

        totalPages,

        hasNextPage: page < totalPages,

        hasPreviousPage: page > 1,
    };
}

// Reset pagination cursor
export function resetProductPagination(): void {
    cursorCache.clear();
}








export type ProductImage =
    | string
    | {
        url?: string;
        secure_url?: string;
        image?: string;
        public_id?: string;
        [key: string]: unknown;
    };

export type ProductSpecificationDetails = {
    name: string;
    value: string;
    type: "text" | "textarea" | "dropdown";
    options: string[];
};

export type ProductDetails = {
    id: string;

    sku: string;
    name: string;
    subtitle: string;

    category: string;
    categoryName: string;

    subcategory: string | null;

    price: number;
    oldPrice: number | null;
    stock: number;

    description: string;

    images: ProductImage[];
    imageUrls: string[];

    categoryType: string;
    tags: ProductTag[];
    publishStatus: ProductPublishStatus;

    specifications: ProductSpecificationDetails[];

    createdBy: string;
    createdByName: string;

    createdAt: Date | null;
    updatedAt: Date | null;

    // Additional Firestore fields
    [key: string]: unknown;
};

function isRecord(value: unknown): value is Record<string, unknown> {
    return (
        typeof value === "object" &&
        value !== null &&
        !Array.isArray(value)
    );
}

function getString(value: unknown, fallback = ""): string {
    return typeof value === "string" ? value : fallback;
}
function getProductPublishStatus(
    value: unknown
): ProductPublishStatus {
    const statuses = Object.values(
        ProductPublishStatus
    ) as ProductPublishStatus[];

    if (typeof value !== "string") {
        return ProductPublishStatus.DRAFT;
    }

    const matchedStatus = statuses.find(
        (status) =>
            status.toLowerCase() === value.trim().toLowerCase()
    );

    return matchedStatus ?? ProductPublishStatus.DRAFT;
}
function getNumber(value: unknown, fallback = 0): number {
    if (typeof value === "number" && Number.isFinite(value)) {
        return value;
    }

    return fallback;
}

function getNullableNumber(value: unknown): number | null {
    if (value === null || value === undefined) {
        return null;
    }

    return typeof value === "number" && Number.isFinite(value)
        ? value
        : null;
}

function getFirestoreDate(value: unknown): Date | null {
    if (value instanceof Timestamp) {
        return value.toDate();
    }

    if (value instanceof Date) {
        return value;
    }

    return null;
}

function getProductImages(value: unknown): ProductImage[] {
    if (!Array.isArray(value)) {
        return [];
    }

    return value.filter(
        (image): image is ProductImage =>
            typeof image === "string" || isRecord(image)
    );
}

function getImageUrl(image: ProductImage): string {
    if (typeof image === "string") {
        return image;
    }

    return (
        getString(image.url) ||
        getString(image.secure_url) ||
        getString(image.image)
    );
}

function getProductTags(value: unknown): ProductTag[] {
    if (!Array.isArray(value)) {
        return [];
    }

    return value.filter(
        (tag): tag is ProductTag => typeof tag === "string"
    );
}

function getProductSpecifications(
    value: unknown
): ProductSpecificationDetails[] {
    if (!Array.isArray(value)) {
        return [];
    }

    return value
        .filter(isRecord)
        .map((item) => {
            const rawType = item.type ?? item.type;

            const type: ProductSpecificationDetails["type"] =
                rawType === "textarea" || rawType === "dropdown"
                    ? rawType
                    : "text";

            return {
                name: getString(item.name),
                value: getString(item.value),
                type,
                options: getProductTags(item.options),
            };
        });
}




export async function getProductById(
    productId: string
): Promise<ProductDetails | null> {

    if (!productId.trim()) {
        throw new Error("Product ID is required.");
    }

    // 1. Fetch single product from Firestore
    const productRef = doc(
        db,
        PRODUCT_COLLECTION,
        productId
    );

    const snapshot = await getDoc(productRef);

    if (!snapshot.exists()) {
        return null;
    }

    const data = snapshot.data() as Record<string, unknown>;

    // 2. Fetch category and creator information
    const createdBy = getString(data.createdBy);
    const categoryId = getString(data.category);

    const [categoryMap, createdByName] = await Promise.all([
        getCategoryMap(),
        createdBy
            ? getCreatorName(createdBy)
            : Promise.resolve("Unknown"),
    ]);

    // 3. Normalize images
    const images = getProductImages(data.images);


    const subcategoryName = await getSubcategoryName(data.subcategory);


    // 4. Return complete product details
    const product: ProductDetails = {
        ...data,

        id: snapshot.id,

        sku: getString(data.sku),
        name: getString(data.name),
        subtitle: getString(data.subtitle),

        category: categoryId,
        categoryName:
            categoryMap.get(categoryId) ??
            categoryId ??
            "Uncategorized",

        subcategory: subcategoryName,

        price: getNumber(data.price),
        
        oldPrice: getNullableNumber(data.oldPrice),
        stock: getNumber(data.stock),

        description: getString(data.description),

        images,
        imageUrls: images.map(getImageUrl).filter(Boolean),

        tags: getProductTags(data.tags),

        publishStatus: getProductPublishStatus(data.publishStatus),

        specifications: getProductSpecifications(
            data.specifications
        ),

        createdBy,
        createdByName: createdByName || "Unknown",

        categoryType: String(data.categoryType ?? ""),
        createdAt: getFirestoreDate(data.createdAt),
        updatedAt: getFirestoreDate(data.updatedAt),
    };

    return product;
}






// get product by tags 
export async function getPublishedProductsByFilter({
    tag = "all",
    categoryType = "all",
    productLimit = 4,
}: {
    tag?: ProductTag | "all";
    categoryType?: string;
    productLimit?: number;
}): Promise<ProductListItem[]> {
    try {
        const safeLimit = Number.isFinite(productLimit)
            ? Math.max(1, Math.min(100, Math.floor(productLimit)))
            : 4;

        const constraints: QueryConstraint[] = [
            where(
                "publishStatus",
                "==",
                ProductPublishStatus.PUBLISH
            ),
        ];

        // Tag filter
        if (tag !== "all") {
            constraints.push(
                where("tags", "array-contains", tag)
            );
        }

        // Category type filter
        if (categoryType !== "all") {
            constraints.push(
                where("categoryType", "==", categoryType)
            );
        }

        // Latest products first + limit
        constraints.push(
            orderBy("createdAt", "desc"),
            firestoreLimit(safeLimit)
        );

        const productsQuery = query(
            collection(db, PRODUCT_COLLECTION),
            ...constraints
        );

        const snapshot = await getDocs(productsQuery);

        if (snapshot.empty) {
            return [];
        }

        // Get category names
        const categoryMap = await getCategoryMap();

        // Get unique creator IDs
        const creatorIds = [
            ...new Set(
                snapshot.docs
                    .map((productDoc) => productDoc.data().createdBy)
                    .filter(
                        (uid): uid is string =>
                            typeof uid === "string" &&
                            uid.length > 0
                    )
            ),
        ];

        // Fetch creator names
        const creatorEntries = await Promise.all(
            creatorIds.map(async (uid) => {
                const name = await getCreatorName(uid);
                return [uid, name] as const;
            })
        );

        const creatorMap = new Map(creatorEntries);

        // Format products
        const products: ProductListItem[] = snapshot.docs.map(
            (productDoc) => {
                const data = productDoc.data();

                const categoryId = getString(data.category);

                const createdBy = getString(data.createdBy);

                return {
                    id: productDoc.id,

                    sku: getString(data.sku),

                    name: getString(data.name),

                    subtitle: getString(data.subtitle),

                    image: getFirstImage(data.images || []),

                    category:
                        categoryMap.get(categoryId) ||
                        categoryId ||
                        "Uncategorized",

                    price: getNumber(data.price),

                    oldPrice: getNullableNumber(data.oldPrice),

                    stock: getNumber(data.stock),

                    tags: getProductTags(data.tags),

                    publishStatus: getProductPublishStatus(
                        data.publishStatus
                    ),

                    imageArray : data.images || [],

                    createdAt: getFirestoreDate(data.createdAt),

                    createdBy,

                    createdByName:
                        creatorMap.get(createdBy) || "Unknown",
                };
            }
        );

        return products;

    } catch (error) {
        console.error(
            "Failed to fetch published products:",
            error
        );

        throw error;
    }
}