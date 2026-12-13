import { Product, ProductDetails } from "./combopacktype";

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