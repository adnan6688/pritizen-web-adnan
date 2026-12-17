
"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type MouseEvent } from "react";

import { useStore } from "@/app/context/StoreContext";

import ProductCard from "./ProductCard";
import ProductReviewForm from "./ProductReviewForm";
import ProductTags from "./ProductTags";

import {
    getProductOptions,
    getProductSpecifications,
} from "@/app/utils/productOptions";

import { animateProductToCart } from "@/app/utils/cartFlyAnimation";
import { ProductDetails } from "@/app/server/services/product/productfirebaseactions";

// Deterministic squad number
function getSquadNumber(id: string): number {
    let hash = 0;

    for (let index = 0; index < id.length; index += 1) {
        hash = (hash * 31 + id.charCodeAt(index)) % 99;
    }

    return (hash % 99) + 1;
}

export default function ProductDetail({
    product,
}: {
    product: ProductDetails;
}) {
    const productOptions = getProductOptions(product);
    const productSpecifications = getProductSpecifications(product);

    const [selectedImage, setSelectedImage] = useState(0);

    const [selectedOptions, setSelectedOptions] = useState<
        Record<string, string>
    >(() =>
        Object.fromEntries(
            productOptions.map((option) => [
                option.name,
                option.values[0],
            ]),
        ),
    );

    const [quantity, setQuantity] = useState(1);

    const {
        addToCart,
        cart,
        reviews,
        orders,
        products,
        hydrated,
    } = useStore();

    // Product reviews
    const productReviews = reviews.filter(
        (review) =>
            review.productId === product.id &&
            review.moderationStatus === "approved",
    );

    const pendingReviewCount = reviews.filter(
        (review) =>
            review.productId === product.id &&
            review.moderationStatus === "pending",
    ).length;

    const averageRating = productReviews.length
        ? productReviews.reduce(
              (total, review) => total + review.rating,
              0,
          ) / productReviews.length
        : 0;

    // Reviewable orders
    const reviewableOrders = orders.filter(
        (order) =>
            order.status === "handed-over" &&
            !reviews.some(
                (review) =>
                    review.orderId === order.id &&
                    review.productId === product.id,
            ) &&
            order.items.some(
                (item) =>
                    item.id === `product-${product.id}` ||
                    item.id.startsWith(`product-${product.id}-`),
            ),
    );

    // Related products
    const relatedProducts = [
        ...products.filter(
            (item) =>
                item.category === product.category &&
                item.id !== product.id,
        ),
        ...products.filter(
            (item) => item.category !== product.category,
        ),
    ].slice(0, 4);

    // Stock management
    const outOfStock =
        typeof product.stock === "number" &&
        product.stock <= 0;

    const cartQuantity = cart
        .filter((item) => item.productId === product.id)
        .reduce(
            (total, item) => total + item.quantity,
            0,
        );

    const remainingStock =
        typeof product.stock === "number"
            ? Math.max(0, product.stock - cartQuantity)
            : Number.MAX_SAFE_INTEGER;

    // Image selection
    const selectView = (index: number) => {
        setSelectedImage(index);
    };

    // Jersey image hover
    const handleHover = (
        event: MouseEvent<HTMLDivElement>,
    ) => {
        if (product.category !== "Jerseys") return;

        const bounds =
            event.currentTarget.getBoundingClientRect();

        const position =
            (event.clientX - bounds.left) / bounds.width;

        const imageIndex = Math.min(
            product.images.length - 1,
            Math.max(
                0,
                Math.floor(position * product.images.length),
            ),
        );

        setSelectedImage(imageIndex);
    };

    // Add to cart
    const addItem = (
        event: MouseEvent<HTMLButtonElement>,
    ) => {
        if (outOfStock || remainingStock < quantity) return;

        const source = event.currentTarget
            .closest("[data-product-detail]")
            ?.querySelector("[data-product-image]") ?? null;

        const selectedProductImage =
            product.imageUrls[selectedImage] ?? product.image;

        animateProductToCart(
            source,
            selectedProductImage,
        );

        const optionKey = Object.keys(selectedOptions).length
            ? `-options-${encodeURIComponent(
                  JSON.stringify(selectedOptions),
              )}`
            : "";

        const selectedSize = Object.entries(
            selectedOptions,
        ).find(
            ([name]) => name.toLowerCase() === "size",
        )?.[1];

        const selectedColor = Object.entries(
            selectedOptions,
        ).find(([name]) =>
            ["color", "colour"].includes(name.toLowerCase()),
        )?.[1];

        for (let index = 0; index < quantity; index += 1) {
            addToCart({
                id: `product-${product.id}-view-${selectedImage}${optionKey}`,
                productId: product.id,
                name: product.name,
                price: product.price,
                image: selectedProductImage,
                options: Object.keys(selectedOptions).length
                    ? selectedOptions
                    : undefined,
                size: selectedSize || undefined,
                color: selectedColor || undefined,
                stock: product.stock,
            });
        }
    };

    return (
        <div
            data-product-detail="true"
            className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6 lg:px-8"
        >
            {/* Breadcrumb */}
            <nav
                aria-label="Breadcrumb"
                className="mb-5 flex items-center gap-2 text-xs text-muted"
            >
                <Link
                    href="/"
                    className="transition-colors duration-200 hover:text-[#171b18]"
                >
                    Home
                </Link>

                <span className="text-[#c9d2bb]">/</span>

                <Link
                    href="/shop"
                    className="transition-colors duration-200 hover:text-[#171b18]"
                >
                    Shop
                </Link>

                <span className="text-[#c9d2bb]">/</span>

                <span className="text-[#171b18]">
                    {product.name}
                </span>
            </nav>

            {/* Product overview */}
            <div className="grid gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(360px,0.95fr)] lg:gap-12">

                {/* Product images */}
                <section>
                    <div
                        onMouseMove={handleHover}
                        className="relative aspect-[4/4.2] overflow-hidden rounded-[2rem] bg-[#edf0e9]"
                        style={{
                            clipPath:
                                "polygon(0 0, 100% 0, 100% 92%, 90% 100%, 0 100%)",
                        }}
                    >
                        <Image
                            src={
                                product.imageUrls[selectedImage] ??
                                product.image
                            }
                            alt={`${product.name} view ${selectedImage + 1}`}
                            data-product-image={product.id}
                            fill
                            priority
                            sizes="(max-width: 1024px) 100vw, 55vw"
                            className="object-cover"
                        />

                        <ProductTags tags={product.tags} />

                        {product.category === "Jerseys" && (
                            <div className="absolute bottom-4 left-4 grid size-14 place-items-center rounded-full bg-[#171b18] text-xl font-extrabold text-white ring-4 ring-[#a8c364]/70">
                                {String(
                                    getSquadNumber(product.id),
                                ).padStart(2, "0")}
                            </div>
                        )}

                        {product.category === "Jerseys" && (
                            <div className="absolute bottom-4 right-4 rounded-full bg-[#171b18]/75 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.12em] text-white backdrop-blur-md">
                                Move cursor to view
                            </div>
                        )}
                    </div>

                    {/* Thumbnail gallery */}
                    <div className="mt-3 grid grid-cols-3 gap-3">
                        {product.imageUrls.map(
                            (image, index) => (
                                <button
                                    key={`${image}-${index}`}
                                    type="button"
                                    onClick={() =>
                                        selectView(index)
                                    }
                                    aria-label={`View image ${index + 1}`}
                                    aria-pressed={
                                        selectedImage === index
                                    }
                                    className={`group relative aspect-[1.35] overflow-hidden rounded-2xl border-2 bg-[#edf0e9] transition-all duration-300 ${
                                        selectedImage === index
                                            ? "border-[#171b18]"
                                            : "border-transparent hover:border-[#c9d2bb]"
                                    }`}
                                >
                                    <Image
                                        src={image}
                                        alt=""
                                        fill
                                        sizes="(max-width: 640px) 30vw, 180px"
                                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                                    />

                                    <span
                                        className={`absolute bottom-1.5 left-1.5 grid size-5 place-items-center rounded-full text-[10px] font-extrabold transition-colors duration-200 ${
                                            selectedImage === index
                                                ? "bg-[#171b18] text-white"
                                                : "bg-white/90 text-[#171b18]"
                                        }`}
                                    >
                                        {index + 1}
                                    </span>
                                </button>
                            ),
                        )}
                    </div>
                </section>

                {/* Product information */}
                <section className="lg:sticky lg:top-24 lg:h-fit">

                    {/* Category */}
                    <div className="inline-flex items-center gap-3 rounded-2xl border border-dashed border-[#c9d2bb] bg-[#f7f9f2] px-4 py-2">
                        <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#7e9d38]">
                            {product.subcategory ||
                                product.categoryName}
                        </span>

                    
                    </div>

                    {/* Title */}
                    <h1 className="mt-4 text-3xl font-extrabold leading-normal tracking-tight sm:text-4xl">
                        {product.name}
                    </h1>

                    {product.subtitle && (
                        <p className="mt-2 text-sm text-muted">
                            {product.subtitle}
                        </p>
                    )}

                    {/* Price */}
                    <div className="mt-5 flex flex-wrap items-center gap-3">
                        <p className="text-3xl font-extrabold tabular-nums tracking-tight sm:text-4xl">
                            ৳
                            {product.price.toLocaleString("en-US")}
                        </p>

                        {product.oldPrice && (
                            <p className="text-sm tabular-nums text-muted line-through">
                                ৳
                                {product.oldPrice.toLocaleString(
                                    "en-US",
                                )}
                            </p>
                        )}

                        {product.oldPrice && (
                            <span className="rounded-full bg-[#edf4df] px-2.5 py-1 text-[10px] font-bold text-[#66802e]">
                                Save ৳
                                {(
                                    product.oldPrice -
                                    product.price
                                ).toLocaleString("en-US")}
                            </span>
                        )}
                    </div>

                    {/* Description */}
                    <p className="mt-6 border-t border-border pt-6 text-sm leading-7 text-muted">
                        {product.description}
                    </p>

                    {/* Specifications */}
                    {productSpecifications.some(
                        (specification) =>
                            specification.type !== "dropdown" &&
                            specification.name &&
                            specification.value,
                    ) && (
                        <dl className="mt-5 overflow-hidden rounded-2xl border border-border">
                            {productSpecifications
                                .filter(
                                    (specification) =>
                                        specification.type !==
                                            "dropdown" &&
                                        specification.name &&
                                        specification.value,
                                )
                                .map(
                                    (
                                        specification,
                                        index,
                                    ) => (
                                        <div
                                            key={
                                                specification.name
                                            }
                                            data-specification-type={
                                                specification.type ??
                                                "text"
                                            }
                                            className={`flex justify-between gap-3 px-4 py-2.5 text-xs ${
                                                index % 2 === 0
                                                    ? "bg-[#f7f8f4]"
                                                    : "bg-white"
                                            }`}
                                        >
                                            <dt className="font-bold text-muted">
                                                {specification.name}
                                            </dt>

                                            <dd
                                                className={`text-right font-semibold tabular-nums ${
                                                    specification.type ===
                                                    "textarea"
                                                        ? "whitespace-pre-wrap"
                                                        : ""
                                                }`}
                                            >
                                                {specification.value}
                                            </dd>
                                        </div>
                                    ),
                                )}
                        </dl>
                    )}

                    {/* Stock status */}
                    {outOfStock && (
                        <p className="mt-5 inline-flex rounded-full bg-[#fde8e7] px-3 py-1.5 text-xs font-extrabold text-[#b42318]">
                            Out of stock
                        </p>
                    )}

                    {/* Product options */}
                    {productOptions.map((option) => {
                        const isSizeOption =
                            option.name.trim().toLowerCase() ===
                            "size";

                        return (
                            <fieldset
                                key={option.name}
                                className="mt-7"
                            >
                                <legend className="text-sm font-bold">
                                    {isSizeOption
                                        ? "Choose size"
                                        : `Choose ${option.name.toLowerCase()}`}
                                </legend>

                                <div
                                    role="group"
                                    aria-label={`${option.name} options`}
                                    className="mt-3 grid grid-cols-4 gap-2"
                                >
                                    {option.values.map(
                                        (value) => {
                                            const isSelected =
                                                selectedOptions[
                                                    option.name
                                                ] === value;

                                            return (
                                                <button
                                                    key={value}
                                                    type="button"
                                                    aria-pressed={
                                                        isSelected
                                                    }
                                                    onClick={() =>
                                                        setSelectedOptions(
                                                            (current) => ({
                                                                ...current,
                                                                [option.name]:
                                                                    value,
                                                            }),
                                                        )
                                                    }
                                                    className={`h-12 rounded-xl border-2 text-sm font-bold transition-all duration-200 ${
                                                        isSelected
                                                            ? "border-[#171b18] bg-[#171b18] text-white shadow-[0_0_0_3px_rgba(168,195,100,0.35)]"
                                                            : "border-border bg-white hover:border-[#171b18]/40"
                                                    }`}
                                                >
                                                    {value}
                                                </button>
                                            );
                                        },
                                    )}
                                </div>
                            </fieldset>
                        );
                    })}

                    {/* Quantity and cart */}
                    <div className="mt-7 flex gap-3">
                        <div className="flex h-12 items-center rounded-[1.25rem] border border-border bg-white p-1">
                            <button
                                type="button"
                                aria-label="Decrease quantity"
                                onClick={() =>
                                    setQuantity((value) =>
                                        Math.max(1, value - 1),
                                    )
                                }
                                className="grid h-10 w-9 place-items-center rounded-[0.75rem] text-lg transition-colors duration-200 hover:bg-[#f1f3ed]"
                            >
                                −
                            </button>

                            <span className="w-8 text-center text-sm font-bold tabular-nums">
                                {quantity}
                            </span>

                            <button
                                type="button"
                                aria-label="Increase quantity"
                                onClick={() =>
                                    setQuantity((value) =>
                                        Math.min(
                                            remainingStock,
                                            value + 1,
                                        ),
                                    )
                                }
                                disabled={
                                    quantity >= remainingStock
                                }
                                className="grid h-10 w-9 place-items-center rounded-[0.75rem] text-lg transition-colors duration-200 hover:bg-[#f1f3ed] disabled:opacity-40"
                            >
                                +
                            </button>
                        </div>

                        <button
                            type="button"
                            onClick={addItem}
                            disabled={
                                !hydrated ||
                                outOfStock ||
                                remainingStock < quantity
                            }
                            className="h-12 flex-1 rounded-full bg-[#171b18] px-5 text-sm font-bold text-white transition-colors duration-300 hover:bg-primary hover:text-[#171b18] disabled:cursor-not-allowed disabled:bg-[#d8dad4] disabled:text-[#777d73]"
                        >
                            {!hydrated
                                ? "Preparing cart..."
                                : outOfStock
                                  ? "Out of stock"
                                  : remainingStock < quantity
                                    ? "Stock limit reached"
                                    : "Add to cart"}
                        </button>
                    </div>

                    {/* Delivery information */}
                    <div className="mt-6 grid grid-cols-2 gap-3">
                        <div className="flex items-start gap-3 rounded-2xl border border-border bg-white p-4">
                            <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                className="mt-0.5 size-5 shrink-0 text-[#7e9d38]"
                            >
                                <path
                                    d="M3 7h11v8H3zM14 10h4l3 3v2h-7z"
                                    stroke="currentColor"
                                    strokeWidth="1.6"
                                    strokeLinejoin="round"
                                />
                                <circle
                                    cx="7.5"
                                    cy="17.5"
                                    r="1.5"
                                    stroke="currentColor"
                                    strokeWidth="1.6"
                                />
                                <circle
                                    cx="17.5"
                                    cy="17.5"
                                    r="1.5"
                                    stroke="currentColor"
                                    strokeWidth="1.6"
                                />
                            </svg>

                            <div>
                                <p className="text-xs font-bold">
                                    Fast delivery
                                </p>

                                <p className="mt-1 text-[11px] leading-4 text-muted">
                                    Across Bangladesh
                                </p>
                            </div>
                        </div>

                        <div className="flex items-start gap-3 rounded-2xl border border-border bg-white p-4">
                            <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                className="mt-0.5 size-5 shrink-0 text-[#7e9d38]"
                            >
                                <rect
                                    x="5"
                                    y="11"
                                    width="14"
                                    height="9"
                                    rx="2"
                                    stroke="currentColor"
                                    strokeWidth="1.6"
                                />
                                <path
                                    d="M8 11V8a4 4 0 0 1 8 0v3"
                                    stroke="currentColor"
                                    strokeWidth="1.6"
                                />
                            </svg>

                            <div>
                                <p className="text-xs font-bold">
                                    Secure checkout
                                </p>

                                <p className="mt-1 text-[11px] leading-4 text-muted">
                                    Safe payment options
                                </p>
                            </div>
                        </div>
                    </div>
                </section>
            </div>

            {/* Reviews */}
            <section
                id="reviews"
                className="mt-16 border-t border-border pt-12"
                aria-labelledby="reviews-title"
            >
                <h2
                    id="reviews-title"
                    className="text-2xl font-extrabold tracking-tight sm:text-3xl"
                >
                    What people are saying
                </h2>

                <div className="mt-8 grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-12">
                    <div>
                        <div className="rounded-3xl bg-[#1b2415] p-8 text-white">
                            <div className="flex items-end gap-4">
                                <span className="text-5xl font-extrabold tabular-nums">
                                    {productReviews.length
                                        ? averageRating.toFixed(1)
                                        : "—"}
                                </span>

                                <div className="pb-1">
                                    <p
                                        aria-label={`${averageRating.toFixed(1)} out of 5 stars`}
                                        className="text-[#dfa927]"
                                    >
                                        {"★".repeat(
                                            Math.round(averageRating),
                                        )}
                                        {"☆".repeat(
                                            5 -
                                                Math.round(
                                                    averageRating,
                                                ),
                                        )}
                                    </p>

                                    <p className="mt-1 text-xs text-white/60">
                                        {hydrated
                                            ? `${productReviews.length} ${
                                                  productReviews.length ===
                                                  1
                                                      ? "review"
                                                      : "reviews"
                                              }`
                                            : "Loading reviews"}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {reviewableOrders.length > 0 ? (
                            <div className="mt-6 space-y-4">
                                {reviewableOrders.map(
                                    (order) => (
                                        <ProductReviewForm
                                            key={order.id}
                                            order={order}
                                            productId={product.id}
                                        />
                                    ),
                                )}
                            </div>
                        ) : (
                            <p className="mt-6 rounded-2xl border border-[#e7ebdb] bg-[#f7f9f2] p-4 text-sm leading-6 text-[#555d4b]">
                                {pendingReviewCount > 0
                                    ? "Your review is waiting for store approval."
                                    : "Reviewing is available after this product is delivered to you."}
                            </p>
                        )}
                    </div>

                    {/* Review list */}
                    <div className="space-y-3">
                        {productReviews.length === 0 ? (
                            <div className="flex min-h-44 items-center justify-center rounded-3xl border border-dashed border-[#d9ddd2] bg-[#f7f8f4] p-8 text-center">
                                <div>
                                    <p className="text-lg font-bold text-[#3b4235]">
                                        Be the first to share.
                                    </p>

                                    <p className="mt-2 text-sm text-muted">
                                        Your experience can help someone
                                        find their next favourite.
                                    </p>
                                </div>
                            </div>
                        ) : (
                            productReviews.map((review) => (
                                <article
                                    key={review.id}
                                    className="rounded-3xl border border-border bg-white p-5 transition-shadow duration-300 hover:shadow-md sm:p-6"
                                >
                                    <div className="flex flex-wrap items-start justify-between gap-3">
                                        <div className="flex items-center gap-3">
                                            <span className="grid size-10 place-items-center rounded-full bg-[#171b18] text-sm font-extrabold text-[#a8c364] ring-2 ring-[#a8c364]/40">
                                                {review.customerName
                                                    .charAt(0)
                                                    .toUpperCase()}
                                            </span>

                                            <div>
                                                <h3 className="text-sm font-extrabold">
                                                    {review.customerName}
                                                </h3>

                                                <p className="mt-0.5 text-xs text-muted">
                                                    {new Date(
                                                        review.createdAt,
                                                    ).toLocaleDateString(
                                                        "en-BD",
                                                        {
                                                            day: "numeric",
                                                            month: "short",
                                                            year: "numeric",
                                                        },
                                                    )}
                                                </p>
                                            </div>
                                        </div>

                                        <span
                                            aria-label={`${review.rating} out of 5 stars`}
                                            className="text-[#dfa927]"
                                        >
                                            {"★".repeat(
                                                review.rating,
                                            )}
                                            {"☆".repeat(
                                                5 - review.rating,
                                            )}
                                        </span>
                                    </div>

                                    <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-[#555b52]">
                                        {review.message}
                                    </p>
                                </article>
                            ))
                        )}
                    </div>
                </div>
            </section>

            {/* Related products */}
            {relatedProducts.length > 0 && (
                <section
                    className="mt-16 border-t border-border pt-12"
                    aria-labelledby="related-products-title"
                >
                    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
                        <h2
                            id="related-products-title"
                            className="text-2xl font-extrabold tracking-tight sm:text-3xl"
                        >
                            You might also like
                        </h2>

                        <Link
                            href="/shop"
                            className="text-sm font-bold underline decoration-[#a8c364] decoration-2 underline-offset-4"
                        >
                            Browse everything
                        </Link>
                    </div>

                    <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-4">
                        {relatedProducts.map(
                            (relatedProduct) => (
                                <ProductCard
                                    key={relatedProduct.id}
                                    product={relatedProduct}
                                    href={`/product/${relatedProduct.id}`}
                                    cartId={`product-${relatedProduct.id}`}
                                />
                            ),
                        )}
                    </div>
                </section>
            )}
        </div>
    );
}
