import { Timestamp } from "firebase-admin/firestore";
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
    INACTIVE = "inactive",
    ALL = "all"

}


export interface ComboPackProduct {
    productId: string;
    quantity: number;
    position: number;
}


export type ComboProductInfo = {
    id: string;
    title: string;
    image: string;
    description: string;
    price: number;
    sku: string;
    categoryId: string;
    categoryName: string;
    stock: number | null;
    error?: boolean;
};

export interface ComboPackPricing {
    mode: PricingMode;
    currency: "BDT";
    regularPrice: number;
    discountPercentage: number;
    comboPrice: number;
    totalSavings: number;
    savingsPercentage: number;
}

export interface ComboPackAvailability {
    startDate: string;
    endDate: string;
}

export interface ComboPackInput {
    name: string;
    subtitle: string;
    description: string;
    categoryId: string;
    comboStatus: ComboPackStatus;
    badge: ComboBadge;
    featured: boolean;
    products: ComboPackProduct[];
    pricing: ComboPackPricing;
    availability: ComboPackAvailability;
}

export interface ComboPack extends ComboPackInput {
    id: string;
    createdBy: string;
    createdByName: string;
    updatedBy?: string;
    updatedByName?: string;
    createdAt?: Timestamp | null;
    updatedAt?: Timestamp | null;
}