"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
    ArrowLeft,
    ArrowRight,
    Check,
    ChevronLeft,
    ChevronRight,
    Clock,
    Package,
    ShoppingBag,
    Sparkles,
    Tag,
    Truck,
} from "lucide-react";

import { getPaginatedComboPacks } from "@/app/server/services/combopack/combopackfirebaseactions";
import { getProductById } from "@/app/server/services/product/productfirebaseactions";
import { ComboPack } from "@/app/server/services/combopack/combopacktype";
import ImagePreview from "@/app/components/ui/ImagePreview";

type ProductDetails = NonNullable<
    Awaited<ReturnType<typeof getProductById>>
>;

type ComboWithProducts = ComboPack & {
    productDetails: {
        product: ProductDetails;
        quantity: number;
        position: number;
    }[];
};

interface ComboDetailsClientProps {
    comboId: string;
}

export default function ComboDetailsClient({
    comboId,
}: ComboDetailsClientProps) {
    const [combo, setCombo] = useState<ComboWithProducts | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const [activeImage, setActiveImage] = useState(0);
    const [addedToBag, setAddedToBag] = useState(false);

    useEffect(() => {
        if (!comboId) return;

        let cancelled = false;

        const fetchComboDetails = async () => {
            try {
                setLoading(true);
                setError(false);
                setActiveImage(0);

                const result = await getPaginatedComboPacks({
                    pageSize: 50,
                    web: "web",
                });

                const foundCombo = result.combos.find(
                    (item) => item.id === comboId
                );

                if (!foundCombo) {
                    if (!cancelled) setCombo(null);
                    return;
                }

                const sortedProducts = (foundCombo.products || [])
                    .slice()
                    .sort((a, b) => a.position - b.position);

                const productDetails = await Promise.all(
                    sortedProducts.map(async (item) => {
                        const product = await getProductById(item.productId);
                        if (!product) return null;

                        return {
                            product,
                            quantity: item.quantity,
                            position: item.position,
                        };
                    })
                );

                if (cancelled) return;

                setCombo({
                    ...foundCombo,
                    productDetails: productDetails.filter(
                        (item): item is NonNullable<typeof item> =>
                            item !== null
                    ),
                });
            } catch (err) {
                console.error("Failed to fetch combo details:", err);
                if (!cancelled) {
                    setError(true);
                    setCombo(null);
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        fetchComboDetails();

        return () => {
            cancelled = true;
        };
    }, [comboId]);

    const formatPrice = (price: number) =>
        new Intl.NumberFormat("en-BD", {
            style: "currency",
            currency: "BDT",
            maximumFractionDigits: 0,
        }).format(price);

    const images = useMemo(() => {
        if (!combo) return [];
        return combo.productDetails.flatMap((item) => {
            const image = item.product.imageUrls?.[0];
            if (!image) return [];
            return [
                {
                    src: image,
                    name: item.product.name,
                    id: `${item.product.id}-${item.position}`,
                    quantity: item.quantity,
                },
            ];
        });
    }, [combo]);

    const handlePrevImage = () => {
        if (images.length <= 1) return;
        setActiveImage((prev) => (prev === 0 ? images.length - 1 : prev - 1));
    };

    const handleNextImage = () => {
        if (images.length <= 1) return;
        setActiveImage((prev) => (prev === images.length - 1 ? 0 : prev + 1));
    };

    const handleAddToBag = () => {
        if (!combo) return;
        console.log("Add Combo to Cart:", combo);
        setAddedToBag(true);
        setTimeout(() => setAddedToBag(false), 2000);
    };

    // Loading State
    if (loading) {
        return (
            <main className="flex min-h-[80vh] items-center justify-center bg-[#EFECE4] px-4">
                <div className="text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[#D8D4C8] bg-[#F7F5EE]">
                        <Package
                            className="animate-pulse text-[#4A5B4C]"
                            size={24}
                        />
                    </div>
                    <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#4A5B4C]">
                        Preparing your collection
                    </p>
                </div>
            </main>
        );
    }

    // Error / Not Found State
    if (error || !combo) {
        return (
            <main className="flex min-h-[80vh] items-center justify-center bg-[#EFECE4] px-4">
                <div className="w-full max-w-md rounded-2xl border border-[#DEDACF] bg-[#F7F5EE] p-8 text-center sm:p-10">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#4A5B4C]/10">
                        <Package size={24} className="text-[#4A5B4C]" />
                    </div>

                    <h1 className="mt-5 font-serif text-3xl font-medium text-[#1C1C1B]">
                        {error
                            ? "Something went wrong"
                            : "Collection not found"}
                    </h1>

                    <p className="mt-3 text-sm leading-relaxed text-[#76756B]">
                        {error
                            ? "We couldn't load this collection right now. Please try again."
                            : "This curated collection is no longer available."}
                    </p>

                    <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                        {error && (
                            <button
                                type="button"
                                onClick={() => window.location.reload()}
                                className="rounded-full bg-[#4A5B4C] px-6 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-white transition hover:bg-[#38463A]"
                            >
                                Try again
                            </button>
                        )}

                        <Link
                            href="/"
                            className="rounded-full border border-[#CFCAC0] bg-white px-6 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-[#1C1C1B] transition hover:border-[#4A5B4C]"
                        >
                            Back Home
                        </Link>
                    </div>
                </div>
            </main>
        );
    }

    const allItems = combo.productDetails;
    const activeImageData = images[activeImage] || images[0];

    const pricing = combo.pricing;
    const comboPrice = Number(pricing?.comboPrice || 0);
    const regularPrice = Number(pricing?.regularPrice || 0);
    const savings = Number(
        pricing?.totalSavings || Math.max(0, regularPrice - comboPrice)
    );
    const discount = Number(pricing?.discountPercentage || 0);

    const totalQuantity = allItems.reduce(
        (total, item) => total + item.quantity,
        0
    );

    return (
        <main className="min-h-screen bg-[#EFECE4] text-[#1C1C1B]">


            {/* Main Showcase Section */}
            <section className="mx-auto max-w-7xl px-5 pb-16 pt-7 lg:px-10 lg:pb-24 lg:pt-10">
                {/* Breadcrumb */}
                <nav
                    aria-label="Breadcrumb"
                    className="mb-7 flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em] text-[#858477]"
                >
                    <Link href="/" className="hover:text-[#1C1C1B]">
                        Home
                    </Link>
                    <span>/</span>
                    <span>Collections</span>
                    <span>/</span>
                    <span className="truncate font-semibold text-[#4A5B4C]">
                        {combo.name}
                    </span>
                </nav>

                <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-14">
                    {/* Left: Editorial Photo Gallery */}
                    <div className="lg:col-span-7">
                        <div className="group relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#DCD8CD] bg-[#E5E1D6] sm:aspect-[5/4]">
                            {activeImageData ? (
                                <ImagePreview
                                    key={activeImageData.id}
                                    src={activeImageData.src}
                                    alt={activeImageData.name}
                                    width={1200}
                                    height={1000}
                                    sizes="(max-width: 1024px) 100vw, 58vw"
                                    className="h-full w-full"
                                    imageClassName="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                                />
                            ) : (
                                <div className="flex h-full items-center justify-center">
                                    <Package
                                        size={60}
                                        className="text-[#4A5B4C]/30"
                                    />
                                </div>
                            )}

                            {/* Discount Badge */}
                            {discount > 0 && (
                                <div className="absolute left-4 top-4 flex h-14 w-14 flex-col items-center justify-center rounded-full bg-[#4A5B4C] text-white shadow-md sm:left-6 sm:top-6 sm:h-16 sm:w-16">
                                    <span className="font-serif text-lg font-bold leading-none sm:text-xl">
                                        {discount}%
                                    </span>
                                    <span className="mt-0.5 text-[9px] font-semibold uppercase tracking-widest">
                                        OFF
                                    </span>
                                </div>
                            )}

                            {/* Prev / Next Controls */}
                            {images.length > 1 && (
                                <>
                                    <button
                                        type="button"
                                        onClick={handlePrevImage}
                                        aria-label="Previous image"
                                        className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-[#1C1C1B]/50 text-white backdrop-blur-sm transition hover:bg-[#1C1C1B]/75"
                                    >
                                        <ChevronLeft size={18} />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleNextImage}
                                        aria-label="Next image"
                                        className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-[#1C1C1B]/50 text-white backdrop-blur-sm transition hover:bg-[#1C1C1B]/75"
                                    >
                                        <ChevronRight size={18} />
                                    </button>
                                </>
                            )}

                            {/* Bottom Caption Bar */}
                            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 bg-gradient-to-t from-[#1C1C1B]/70 via-[#1C1C1B]/25 to-transparent p-5 sm:p-7">
                                <div className="min-w-0 text-white">
                                    <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/75">
                                        Featured Item
                                    </p>
                                    <p className="mt-1 truncate font-serif text-xl sm:text-2xl">
                                        {activeImageData?.name || combo.name}
                                    </p>
                                </div>

                                <span className="shrink-0 rounded-full border border-white/30 bg-black/25 px-3.5 py-1.5 text-xs font-medium text-white backdrop-blur-sm">
                                    {activeImage + 1} /{" "}
                                    {Math.max(images.length, 1)}
                                </span>
                            </div>
                        </div>

                        {/* Thumbnails */}
                        {images.length > 1 && (
                            <div className="mt-4 flex gap-3 overflow-x-auto pb-1">
                                {images.map((image, index) => {
                                    const isSelected = activeImage === index;
                                    return (
                                        <button
                                            key={image.id}
                                            type="button"
                                            onClick={() => setActiveImage(index)}
                                            className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border transition sm:h-20 sm:w-20 ${
                                                isSelected
                                                    ? "border-[#4A5B4C] ring-2 ring-[#4A5B4C]/25"
                                                    : "border-[#D8D4C8] opacity-65 hover:opacity-100"
                                            }`}
                                        >
                                            <ImagePreview
                                                src={image.src}
                                                alt={image.name}
                                                width={160}
                                                height={160}
                                                className="h-full w-full"
                                                imageClassName="h-full w-full object-cover"
                                            />
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* Right: Collection Details & Pricing Card */}
                    <div className="rounded-2xl border border-[#DCD8CD] bg-[#F7F5EE] p-6 sm:p-8 lg:col-span-5">
                        <div className="inline-flex items-center gap-2 rounded-full bg-[#4A5B4C]/10 px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#4A5B4C]">
                            <Sparkles size={13} />
                            Curated Combo Set
                        </div>

                        <h1 className="mt-4 font-serif text-3xl font-medium leading-[1.15] text-[#1C1C1B] sm:text-4xl lg:text-[42px]">
                            {combo.name}
                        </h1>

                        {combo.subtitle && (
                            <p className="mt-3 font-serif text-lg italic text-[#5C6658]">
                                {combo.subtitle}
                            </p>
                        )}

                        {combo.description && (
                            <p className="mt-4 text-sm leading-relaxed text-[#69685F]">
                                {combo.description}
                            </p>
                        )}

                        {/* Quick Summary Strip */}
                        <div className="mt-6 grid grid-cols-2 divide-x divide-[#DCD8CD] rounded-xl border border-[#E2DEC9] bg-[#EFECE4]/70 py-3.5">
                            <div className="px-4 text-center">
                                <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#858477]">
                                    Total Pieces
                                </p>
                                <p className="mt-1 font-serif text-2xl font-semibold text-[#1C1C1B]">
                                    {String(totalQuantity).padStart(2, "0")}
                                </p>
                            </div>

                            <div className="px-4 text-center">
                                <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#858477]">
                                    Items Included
                                </p>
                                <p className="mt-1 font-serif text-2xl font-semibold text-[#1C1C1B]">
                                    {String(allItems.length).padStart(2, "0")}
                                </p>
                            </div>
                        </div>

                        {/* Pricing Block */}
                        <div className="mt-7 border-t border-[#DCD8CD] pt-6">
                            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#858477]">
                                Bundle Price
                            </p>

                            <div className="mt-2 flex flex-wrap items-baseline gap-3">
                                <span className="font-serif text-4xl font-semibold text-[#4A5B4C]">
                                    {formatPrice(comboPrice)}
                                </span>

                                {regularPrice > comboPrice && (
                                    <span className="text-base text-[#9C978B] line-through">
                                        {formatPrice(regularPrice)}
                                    </span>
                                )}
                            </div>

                            {savings > 0 && (
                                <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#4A5B4C]/10 px-3 py-1 text-xs font-semibold text-[#4A5B4C]">
                                    <Tag size={13} />
                                    Save {formatPrice(savings)} on this set
                                </div>
                            )}
                        </div>

                        {/* Add to Bag CTA */}
                        <button
                            type="button"
                            onClick={handleAddToBag}
                            className="group mt-7 flex w-full items-center justify-between rounded-xl bg-[#4A5B4C] px-6 py-4 text-xs font-bold uppercase tracking-[0.15em] text-white transition hover:bg-[#38463A]"
                        >
                            <span className="flex items-center gap-2.5">
                                {addedToBag ? (
                                    <>
                                        <Check size={17} />
                                        Added to Bag
                                    </>
                                ) : (
                                    <>
                                        <ShoppingBag size={17} />
                                        Add Collection to Bag
                                    </>
                                )}
                            </span>

                            <ArrowRight
                                size={17}
                                className="transition-transform group-hover:translate-x-1"
                            />
                        </button>

                        {/* Trust Highlights */}
                        <div className="mt-7 grid grid-cols-3 gap-2 border-t border-[#DCD8CD] pt-5 text-center">
                            <div className="rounded-lg bg-[#EFECE4]/60 p-2.5">
                                <Check
                                    size={17}
                                    className="mx-auto text-[#4A5B4C]"
                                />
                                <p className="mt-1.5 text-[11px] font-medium text-[#5A5951]">
                                    Curated Set
                                </p>
                            </div>

                            <div className="rounded-lg bg-[#EFECE4]/60 p-2.5">
                                <Truck
                                    size={17}
                                    className="mx-auto text-[#4A5B4C]"
                                />
                                <p className="mt-1.5 text-[11px] font-medium text-[#5A5951]">
                                    Fast Delivery
                                </p>
                            </div>

                            <div className="rounded-lg bg-[#EFECE4]/60 p-2.5">
                                <Package
                                    size={17}
                                    className="mx-auto text-[#4A5B4C]"
                                />
                                <p className="mt-1.5 text-[11px] font-medium text-[#5A5951]">
                                    Checked Quality
                                </p>
                            </div>
                        </div>

                        {/* Availability Window */}
                        {combo.availability && (
                            <div className="mt-5 flex items-center gap-2.5 rounded-xl border border-[#E2DEC9] bg-[#EFECE4]/70 px-4 py-3 text-xs text-[#69685F]">
                                <Clock
                                    size={15}
                                    className="shrink-0 text-[#4A5B4C]"
                                />
                                <span>
                                    Available:{" "}
                                    <strong className="font-semibold text-[#1C1C1B]">
                                        {combo.availability.startDate}
                                    </strong>{" "}
                                    –{" "}
                                    <strong className="font-semibold text-[#1C1C1B]">
                                        {combo.availability.endDate}
                                    </strong>
                                </span>
                            </div>
                        )}
                    </div>
                </div>
            </section>

            {/* Included Items Section */}
            <section className="border-t border-[#DCD8CD] bg-[#F7F5EE] py-16 lg:py-24">
                <div className="mx-auto max-w-7xl px-5 lg:px-10">
                    <div className="mb-10 flex flex-col justify-between gap-4 border-b border-[#DCD8CD] pb-6 sm:flex-row sm:items-end">
                        <div>
                            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#4A5B4C]">
                                What’s Inside
                            </p>
                            <h2 className="mt-2 font-serif text-3xl font-medium text-[#1C1C1B] sm:text-4xl">
                                Included in this collection
                            </h2>
                        </div>

                        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#69685F]">
                            {allItems.length} Products · {totalQuantity} Total
                            Pieces
                        </p>
                    </div>

                    {allItems.length > 0 ? (
                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {allItems.map((item, index) => {
                                const product = item.product;
                                const image = product.imageUrls?.[0];
                                const unitPrice = Number(product.price || 0);
                                const lineTotal = unitPrice * item.quantity;

                                return (
                                    <article
                                        key={`${product.id}-${item.position}`}
                                        className="group overflow-hidden rounded-2xl border border-[#E2DEC9] bg-[#EFECE4]/50 transition hover:border-[#4A5B4C]/40 hover:bg-[#EFECE4]"
                                    >
                                        <div className="relative aspect-[4/3] overflow-hidden bg-[#E5E1D6]">
                                            {image ? (
                                                <ImagePreview
                                                    src={image}
                                                    alt={product.name}
                                                    width={600}
                                                    height={450}
                                                    className="h-full w-full"
                                                    imageClassName="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                                                />
                                            ) : (
                                                <div className="flex h-full items-center justify-center">
                                                    <Package
                                                        size={38}
                                                        className="text-[#4A5B4C]/30"
                                                    />
                                                </div>
                                            )}

                                            <span className="absolute left-3.5 top-3.5 flex h-8 w-8 items-center justify-center rounded-full bg-[#F7F5EE] font-serif text-xs font-semibold text-[#4A5B4C] shadow-sm">
                                                {String(index + 1).padStart(
                                                    2,
                                                    "0"
                                                )}
                                            </span>

                                            <span className="absolute bottom-3.5 right-3.5 rounded-full bg-[#4A5B4C] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
                                                Qty: {item.quantity}
                                            </span>
                                        </div>

                                        <div className="p-5">
                                            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#858477]">
                                                {product.categoryName ||
                                                    "Collection Item"}
                                            </p>

                                            <h3 className="mt-1.5 truncate font-serif text-xl font-medium text-[#1C1C1B]">
                                                {product.name}
                                            </h3>

                                            <div className="mt-4 flex items-end justify-between border-t border-[#DCD8CD] pt-3.5">
                                                <div>
                                                    <p className="text-[11px] text-[#76756B]">
                                                        {formatPrice(unitPrice)}{" "}
                                                        each
                                                    </p>
                                                </div>

                                                <div className="text-right">
                                                    <p className="text-[10px] uppercase tracking-wider text-[#858477]">
                                                        Subtotal
                                                    </p>
                                                    <p className="font-serif text-lg font-semibold text-[#4A5B4C]">
                                                        {formatPrice(lineTotal)}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="rounded-2xl border border-dashed border-[#CFCAC0] py-14 text-center text-sm text-[#76756B]">
                            No products available in this collection.
                        </div>
                    )}
                </div>
            </section>

            {/* Bottom Call to Action */}
            <section className="bg-[#4A5B4C] px-5 py-14 text-center text-white lg:py-20">
                <div className="mx-auto max-w-2xl">
                    <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-white/70">
                        Curated For Everyday Living
                    </p>
                    <h2 className="mt-3 font-serif text-3xl font-medium leading-tight sm:text-4xl lg:text-5xl">
                        A collection worth bringing home.
                    </h2>
                    <p className="mt-3 text-sm text-white/75">
                        Thoughtfully selected items bundled together for better
                        value.
                    </p>

                    <Link
                        href="/"
                        className="mt-7 inline-flex items-center gap-2.5 rounded-xl bg-[#EFECE4] px-7 py-4 text-xs font-bold uppercase tracking-[0.14em] text-[#4A5B4C] transition hover:bg-white"
                    >
                        Explore More Collections
                        <ArrowRight size={15} />
                    </Link>
                </div>
            </section>
        </main>
    );
}