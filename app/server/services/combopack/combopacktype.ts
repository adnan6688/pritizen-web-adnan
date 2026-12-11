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
