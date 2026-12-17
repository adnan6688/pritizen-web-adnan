/* eslint-disable react-hooks/set-state-in-effect */

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import ProductDetail from "@/app/components/ui/ProductDetail";
import { getProductById, ProductDetails } from "@/app/server/services/product/productfirebaseactions";

export default function ProductPageExperience({
    productId,
}: {
    productId: string;
}) {
    const [product, setProduct] = useState<ProductDetails | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let isMounted = true;

        async function fetchProduct() {
            try {
                setLoading(true);
                setError(null);
                setProduct(null);

                const result = await getProductById(productId);

                if (!isMounted) return;

                if (!result) {
                    setProduct(null);
                    return;
                }

                setProduct(result);
            } catch (err) {
                console.error("Product fetch error:", err);

                if (isMounted) {
                    setError("Unable to load product details. Please try again.");
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        }

        if (productId?.trim()) {
            fetchProduct();
        } else {
            setError("Invalid product ID.");
            setLoading(false);
        }

        return () => {
            isMounted = false;
        };
    }, [productId]);

    // Loading state
    if (loading) {
        return (
            <div
                className="mx-auto max-w-7xl px-4 py-24 text-center"
                role="status"
            >
                <div className="mx-auto size-10 animate-spin rounded-full border-4 border-[#e5e8df] border-t-[#84916a]" />

                <p className="mt-5 text-sm font-medium text-muted">
                    Loading product details...
                </p>
            </div>
        );
    }

    // Error state
    if (error) {
        return (
            <div className="mx-auto max-w-3xl px-4 py-20 text-center">
                <h1 className="text-2xl font-extrabold">
                    Something went wrong
                </h1>

                <p className="mt-3 text-sm text-muted">
                    {error}
                </p>

                <button
                    type="button"
                    onClick={() => window.location.reload()}
                    className="mt-6 rounded-full bg-[#1b211a] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#84916a]"
                >
                    Try again
                </button>

                <div>
                    <Link
                        href="/shop"
                        className="mt-5 inline-block text-sm font-bold underline"
                    >
                        Return to shop
                    </Link>
                </div>
            </div>
        );
    }

    // Product not found
    if (!product) {
        return (
            <div className="mx-auto max-w-3xl px-4 py-20 text-center">
                <h1 className="text-2xl font-extrabold">
                    Product not found
                </h1>

                <p className="mt-2 text-sm text-muted">
                    This product may have been removed from the store.
                </p>

                <Link
                    href="/shop"
                    className="mt-6 inline-flex rounded-full bg-[#1b211a] px-5 py-3 text-sm font-bold text-white hover:bg-[#84916a]"
                >
                    Return to shop
                </Link>
            </div>
        );
    }

    return (
        <ProductDetail
            key={product.id}
            product={product}
        />
    );
}
