
/* eslint-disable react-hooks/set-state-in-effect */

"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";

import ProductActions from "./ProductActions";
import ProductFavoriteButton from "./ProductFavoriteButton";
import ProductTags, { type ProductTag } from "./ProductTags";

import type { Product } from "@/app/data/products";
import { getProductOptions } from "@/app/utils/productOptions";

type ProductImage = {
    url: string;
    publicId?: string;
};

type ProductCardItem = {
    id: string | number;
    name: string;
    category: string;
    subcategory?: string;
    price: number;
    oldPrice?: number | null;
    image: string;
    imageArray?: ProductImage[];
    tags: readonly string[];
    rating?: number;
    reviewCount?: number;
    stock?: number;
    options?: { name: string; values: string[] }[];
    specifications?: Product["specifications"];
    sizes?: string[];
    colors?: string[];
};

type ProductCardProps = {
    product: ProductCardItem;
    eagerImage?: boolean;
    sizes?: string;
    href?: string;
    cartId?: string;
    animationDelay?: number;
};

export default function ProductCard({
    product,
    eagerImage = false,
    sizes = "(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw",
}: ProductCardProps) {
    const [activeImage, setActiveImage] = useState(0);

    // Product Images
    const productImages = useMemo(() => {
        const images =
            product.imageArray
                ?.map((item) => item.url)
                .filter(
                    (url): url is string =>
                        typeof url === "string" && url.trim().length > 0
                ) ?? [];

        return images.length > 0
            ? [...new Set(images)]
            : product.image
                ? [product.image]
                : [];
    }, [product.imageArray, product.image]);

    // Automatic Image Slider
    useEffect(() => {
        setActiveImage(0);

        if (productImages.length <= 1) return;

        const interval = setInterval(() => {
            setActiveImage((previous) => (previous + 1) % productImages.length);
        }, 2500);

        return () => clearInterval(interval);
    }, [product.id, productImages]);

    const isOutOfStock =
        typeof product.stock === "number" && product.stock <= 0;

    const discount =
        product.oldPrice && product.oldPrice > product.price
            ? Math.round(
                ((product.oldPrice - product.price) / product.oldPrice) * 100
            )
            : null;

    const href = `/product/${encodeURIComponent(String(product.id))}`;

    const productOptions =
        product.options ?? getProductOptions(product);

    return (
        <article className="glass-card group relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/80 bg-white/65 p-2 shadow-[0_4px_14px_rgba(23,27,24,0.05)] transition-all duration-300 ease-out hover:-translate-y-1 hover:border-[#d9d4c7] hover:shadow-[0_10px_24px_rgba(23,27,24,0.10)]">

            {/* Product Image */}
            <div className="product-card-image relative aspect-square shrink-0 overflow-hidden rounded-[16px] bg-[#edf0e9]">

                <Link
                    href={href}
                    className="absolute inset-0 block h-full w-full"
                >
                    {productImages.length > 0 ? (
                        productImages.map((image, index) => (
                            <div
                                key={`${product.id}-${index}`}
                                className={`absolute inset-0 transition-opacity duration-500 ease-in-out ${activeImage === index
                                    ? "z-[1] opacity-100"
                                    : "z-0 opacity-0"
                                    }`}
                            >
                                <Image
                                    src={image}
                                    alt={`${product.name} - Image ${index + 1}`}
                                    data-product-image={String(product.id)}
                                    fill
                                    sizes={sizes}
                                    priority={eagerImage && index === 0}
                                    unoptimized={image.startsWith("data:")}
                                    className={`object-cover transition-transform duration-500 ease-out group-hover:scale-105 ${isOutOfStock ? "grayscale-[0.3]" : ""
                                        }`}
                                />
                            </div>
                        ))
                    ) : (
                        <div className="flex h-full w-full items-center justify-center text-xs text-gray-400">
                            No image available
                        </div>
                    )}
                </Link>

                {/* Discount and Tags */}
                <div className="absolute left-2 top-2 z-10 flex max-w-[calc(100%-3.5rem)] flex-col items-start gap-1">
                    {discount !== null && (
                        <span className="rounded-full bg-[#e34d35] px-2.5 py-1 text-[10px] font-bold leading-normal text-white shadow-sm">
                            -{discount}%
                        </span>
                    )}

                    {product.tags.length > 0 && (
                        <ProductTags
                            tags={product.tags.filter(
                                (tag): tag is ProductTag =>
                                    ["New", "Trending", "Popular", "Best Selling"].includes(tag)
                            )}
                            inline
                        />
                    )}
                </div>

                {/* Favorite */}
                <div className="absolute right-2 top-2 z-10">
                    <ProductFavoriteButton
                        productName={product.name}
                        productId={String(product.id)}
                    />
                </div>

                {/* Image Indicators */}
                {productImages.length > 1 && (
                    <div className="absolute bottom-2 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1 rounded-full bg-black/25 px-2 py-1 backdrop-blur-sm">
                        {productImages.map((_, index) => (
                            <button
                                key={index}
                                type="button"
                                aria-label={`Show image ${index + 1}`}
                                onClick={(event) => {
                                    event.preventDefault();
                                    event.stopPropagation();
                                    setActiveImage(index);
                                }}
                                className={`h-1.5 rounded-full transition-all duration-300 ${activeImage === index
                                    ? "w-4 bg-white"
                                    : "w-1.5 bg-white/60 hover:bg-white"
                                    }`}
                            />
                        ))}
                    </div>
                )}

                {/* Out of Stock Overlay */}
                {isOutOfStock && (
                    <div className="absolute inset-0 z-[5] flex items-center justify-center bg-black/25">
                        <span className="rounded-full bg-white px-3 py-1.5 text-[10px] font-bold text-gray-800 shadow-md">
                            Out of Stock
                        </span>
                    </div>
                )}
            </div>

            {/* Product Information */}
            <div className="flex flex-1 flex-col px-1 pt-2">

                {/* Category */}
                <div className="mb-1 flex items-center gap-1 text-[14px] font-medium uppercase tracking-wide text-[#84916a]">
                    <span className="truncate">{product.category}</span>

                    {product.subcategory && (
                        <>
                            <span className="shrink-0 text-gray-300">/</span>
                            <span className="truncate">{product.subcategory}</span>
                        </>
                    )}
                </div>

                {/* Product Name */}
                <Link href={href}>
                    <h3 className="line-clamp-2 min-h-[36px] text-[16px] font-semibold leading-[18px] text-[#364438] transition-colors duration-200 hover:text-[#84916a]">
                        {product.name}
                    </h3>
                </Link>

                {/* Rating */}
                {typeof product.rating === "number" && (
                    <div className="mt-1 flex items-center gap-1 text-[10px]">
                        <span className="text-amber-500">★</span>

                        <span className="font-semibold text-[#364438]">
                            {product.rating.toFixed(1)}
                        </span>

                        {typeof product.reviewCount === "number" && (
                            <span className="text-gray-400">
                                ({product.reviewCount})
                            </span>
                        )}
                    </div>
                )}

                {/* Price + Stock + Add to Cart */}
                <div className="mt-auto flex items-center justify-between gap-2 pt-2">

                    {/* Left: Price and Stock */}
                    <div className="min-w-0 flex-1">

                        {/* Price */}
                        <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0">
                            <span className="text-[16px] font-bold text-[#364438]">
                                ৳{product.price.toLocaleString("en-BD")}
                            </span>

                            {product.oldPrice &&
                                product.oldPrice > product.price && (
                                    <span className="text-[14px] text-gray-400 line-through">
                                        ৳{product.oldPrice.toLocaleString("en-BD")}
                                    </span>
                                )}
                        </div>

                        {/* Stock Status */}
                        {typeof product.stock === "number" && (
                            <p
                                className={`mt-0.5 truncate text-[10px] font-medium ${isOutOfStock
                                    ? "text-red-500"
                                    : product.stock <= 5
                                        ? "text-orange-500"
                                        : "text-green-600"
                                    }`}
                            >
                                {isOutOfStock
                                    ? "Unavailable"
                                    : product.stock <= 5
                                        ? `Only ${product.stock} left`
                                        : "In Stock"}
                            </p>
                        )}
                    </div>

                    {/* Right: Add to Cart */}
                    <div className="shrink-0">
                        <ProductActions
                            id={String(product.id)}
                            productId={String(product.id)}
                            name={product.name}
                            price={product.price}
                            image={product.image}
                            stock={product.stock}
                            href={href}
                            requiresOptions={productOptions.length > 0}
                        />
                    </div>
                </div>
            </div>
        </article>
    );
}
