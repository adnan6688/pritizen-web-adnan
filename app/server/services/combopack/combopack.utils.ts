import { ComboPack, Product, ProductDetails } from "./combopacktype";

export const getProductPrice = (product: Product) => {
    const value = Number(
        (product as ProductDetails).price ?? 0
    );

    return Number.isFinite(value) ? Math.max(0, value) : 0;
};

export const getProductStock = (product: Product) => {
    const value = Number(
        (product as ProductDetails).stock ?? 0
    );

    return Number.isFinite(value) ? Math.max(0, value) : 0;
};

export const formatPrice = (price: number) =>
    `৳${price.toLocaleString("en-BD", {
        maximumFractionDigits: 2,
    })}`;


export const formatDate = (value: unknown): string => {
    if (!value) return "Not set";

    try {
        let date: Date;

        if (value instanceof Date) {
            date = value;
        } else if (
            typeof value === "object" &&
            value !== null &&
            "toDate" in value &&
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            typeof (value as any).toDate === "function"
        ) {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            date = (value as any).toDate();
        } else {
            date = new Date(value as string | number);
        }

        if (Number.isNaN(date.getTime())) return "Not set";

        return new Intl.DateTimeFormat("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        }).format(date);
    } catch {
        return "Not set";
    }
};



export const formatPriceBDT = (
    value?: number,
    currency = "BDT"
) => {
    try {
        return new Intl.NumberFormat("en-BD", {
            style: "currency",
            currency,
            maximumFractionDigits: 0,
        }).format(value ?? 0);
    } catch {
        return `${currency} ${value ?? 0}`;
    }
};


export const getInitials = (name?: string) => {
    if (!name) return "CP";

    return name
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((word) => word[0])
        .join("")
        .toUpperCase();
};





export const getProductImage = (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    data: Record<string, any>
): string => {
    if (
        Array.isArray(data.imageUrls) &&
        data.imageUrls.length > 0
    ) {
        return data.imageUrls[0];
    }

    if (
        Array.isArray(data.images) &&
        data.images.length > 0
    ) {
        const first = data.images[0];

        return typeof first === "string"
            ? first
            : first?.url || first?.src || "";
    }

    return (
        data.imageUrl ||
        data.thumbnail ||
        data.image ||
        ""
    );
};

export const getProductTitle = (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    data: Record<string, any>
): string =>
    data.title ||
    data.name ||
    data.productName ||
    "Untitled product";

export const getCategoryName = (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    data: Record<string, any>
): string =>
    data.name ||
    data.title ||
    data.categoryName ||
    "Category";

export const getComboCategoryId = (
    combo: ComboPack
): string =>
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ((combo as any).categoryId as string) || "";