import { getPaginatedProducts } from "../product/productfirebaseactions";

export type Product = Awaited<
    ReturnType<typeof getPaginatedProducts>
>["products"][number];


export type ComboItem = {
    product: Product;
    quantity: number;
};

export type ScatterStyle = {
    rotation: number;
    offsetX: number;
    offsetY: number;
};



export type PricingMode = "fixed" | "percentage";

export type ProductDetails = Product & {
    price?: number;
    stock?: number;
    sku?: string;
    subtitle?: string;
    category?: string;
};


export enum ComboBadge {
    BEST_DEAL = "Best Deal",
    NEW_ARRIVAL = "New Arrival",
    SPECIAL_OFFER = "Special Offer",
    LIMITED_EDITION = "Limited Edition",
    TRENDING = "Trending",
    GIFT_SET = "Gift Set",
}

export enum ComboPackStatus {
    ACTIVE = "active",
    INACTIVE = "inactive"

}