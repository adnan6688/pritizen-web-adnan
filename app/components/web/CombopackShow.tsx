"use client";

import React, { useEffect, useState } from "react";

import { getPaginatedComboPacks } from "@/app/server/services/combopack/combopackfirebaseactions";
import { getProductById } from "@/app/server/services/product/productfirebaseactions";
import { ComboPack } from "@/app/server/services/combopack/combopacktype";

import {
    ArrowRight,
    Loader2,
    Package,
    ShoppingBag,
} from "lucide-react";
import ImagePreview from "../ui/ImagePreview";
import Link from "next/link";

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

export default function CombopackShow() {
    const [combos, setCombos] = useState<ComboWithProducts[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchComboPacks = async () => {
            try {
                setLoading(true);

                const result = await getPaginatedComboPacks({
                    pageSize: 10,
                    web: "web",
                });

                const enrichedCombos = await Promise.all(
                    result.combos.map(async (combo) => {
                        const productDetails = await Promise.all(
                            (combo.products || [])
                                .slice()
                                .sort((a, b) => a.position - b.position)
                                .map(async (item) => {
                                    const product = await getProductById(
                                        item.productId
                                    );

                                    if (!product) return null;

                                    return {
                                        product,
                                        quantity: item.quantity,
                                        position: item.position,
                                    };
                                })
                        );

                        return {
                            ...combo,
                            productDetails: productDetails.filter(
                                (item): item is NonNullable<typeof item> =>
                                    item !== null
                            ),
                        };
                    })
                );

                setCombos(enrichedCombos);
            } catch (error) {
                console.error("Failed to fetch combo packs:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchComboPacks();
    }, []);

    const formatPrice = (price: number) =>
        new Intl.NumberFormat("en-BD", {
            style: "currency",
            currency: "BDT",
            maximumFractionDigits: 0,
        }).format(price);

    const getImageGridClass = (count: number) => {
        if (count <= 1) return "grid-cols-1 grid-rows-1";
        if (count === 2) return "grid-cols-2 grid-rows-1";
        if (count === 3) return "grid-cols-2 grid-rows-2";
        if (count === 4) return "grid-cols-2 grid-rows-2";
        if (count <= 6) return "grid-cols-3 grid-rows-2";
        return "grid-cols-3 grid-rows-3";
    };

    if (loading) {
        return (
            <div className="flex min-h-[260px] items-center justify-center bg-[#F7F5EE]">
                <Loader2 className="h-6 w-6 animate-spin text-[#4A5B4C]" />
            </div>
        );
    }

    if (combos.length === 0) {
        return null;
    }

    return (
        <section className="bg-[#F7F5EE] px-4 py-12 sm:px-6 lg:px-10">
            <div className="mx-auto max-w-7xl">
                {/* Header */}
                <div className="mb-8 flex flex-col justify-between gap-3 border-b border-[#E5E2D9] pb-4 sm:flex-row sm:items-end">
                    <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5B6B5C]">
                            Curated Bundles
                        </p>
                        <h2 className="mt-1 font-serif text-2xl font-medium text-[#1C1C1B] sm:text-4xl">
                            Combo sets
                        </h2>
                    </div>

                    <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[#D8D4C8] bg-white px-3.5 py-1 text-xs font-medium text-[#3A3935]">
                        <ShoppingBag size={13} className="text-[#4A5B4C]" />
                        {combos.length} sets
                    </span>
                </div>

                {/* Responsive Cards Grid */}
                <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
                    {combos.map((combo) => {
                        const pricing = combo.pricing;
                        const comboPrice = Number(pricing?.comboPrice || 0);
                        const regularPrice = Number(pricing?.regularPrice || 0);
                        const savings = Number(
                            pricing?.totalSavings || regularPrice - comboPrice
                        );
                        const discount = Number(
                            pricing?.discountPercentage || 0
                        );

                        const allItems = combo.productDetails;
                        const count = allItems.length;

                        return (
                            <article
                                key={combo.id}
                                className="group flex flex-col overflow-hidden rounded-2xl border border-[#E5E2D9] bg-white transition-all duration-300 hover:border-[#C9C4B8] hover:shadow-[0_10px_28px_rgba(28,28,27,0.06)] md:grid md:grid-cols-12"
                            >
                                {/* Left: Full-Fill Product Images (Click to Preview Large) */}
                                <div className="min-h-[240px] bg-[#EFECE4] p-2 sm:min-h-[280px] md:col-span-5 md:min-h-full">
                                    <div
                                        className={`grid h-full min-h-[224px] w-full gap-1.5 ${getImageGridClass(
                                            count
                                        )}`}
                                    >
                                        {allItems.map((item, idx) => {
                                            const img =
                                                item.product.imageUrls?.[0];
                                            const spanTwoRows =
                                                count === 3 && idx === 0;

                                            return (
                                                <div
                                                    key={`${item.product.id}-${item.position}`}
                                                    className={`relative h-full w-full overflow-hidden rounded-xl bg-[#E4E0D5] ${spanTwoRows
                                                            ? "row-span-2"
                                                            : ""
                                                        }`}
                                                >
                                                    {img ? (
                                                        <ImagePreview
                                                            src={img}
                                                            alt={item.product.name}
                                                            width={300}
                                                            height={300}
                                                            sizes="(max-width: 768px) 50vw, 20vw"
                                                            className="block h-full w-full"
                                                            imageClassName="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                                        />
                                                    ) : (
                                                        <div className="flex h-full w-full items-center justify-center">
                                                            <Package
                                                                size={22}
                                                                className="text-[#9C978B]"
                                                            />
                                                        </div>
                                                    )}

                                                    {item.quantity > 1 && (
                                                        <span className="pointer-events-none absolute bottom-1.5 right-1.5 z-10 rounded-full bg-[#1C1C1B]/80 px-2 py-0.5 text-[10px] font-semibold text-white">
                                                            ×{item.quantity}
                                                        </span>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Right: Header with Big Brand Discount Badge + Items + Price */}
                                <div className="flex flex-1 flex-col justify-between p-4 sm:p-5 md:col-span-7">
                                    <div>
                                        {/* Top Row: Badges + Big Brand Discount Badge */}
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="flex flex-wrap items-center gap-2 pt-0.5">
                                                {combo.badge ? (
                                                    <span className="rounded-full bg-[#EEF2EE] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#2F3E31]">
                                                        {combo.badge}
                                                    </span>
                                                ) : (
                                                    <span className="text-[10px] font-semibold uppercase tracking-wider text-[#8C887E]">
                                                        {count} Items
                                                    </span>
                                                )}

                                                {savings > 0 && (
                                                    <span className="text-[11px] font-semibold text-[#4A5B4C]">
                                                        Save{" "}
                                                        {formatPrice(savings)}
                                                    </span>
                                                )}
                                            </div>

                                            {/* Big Brand-Colored Discount Badge (Outside Image) */}
                                            {discount > 0 && (
                                                <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-full bg-[#4A5B4C] text-white shadow-sm">
                                                    <span className="font-serif text-base font-bold leading-none">
                                                        {discount}%
                                                    </span>
                                                    <span className="mt-0.5 text-[9px] font-bold uppercase tracking-wider">
                                                        OFF
                                                    </span>
                                                </div>
                                            )}
                                        </div>

                                        <h3 className="mt-2 font-serif text-xl font-medium text-[#1C1C1B] sm:text-2xl">
                                            {combo.name}
                                        </h3>

                                        {/* Product Titles & Quantities */}
                                        <ul className="mt-3.5 space-y-1.5 border-t border-[#F0EDE6] pt-3">
                                            {allItems.map((item) => (
                                                <li
                                                    key={`${item.product.id}-${item.position}`}
                                                    className="flex items-center justify-between gap-2 text-xs text-[#4A4843]"
                                                >
                                                    <span className="truncate">
                                                        • {item.product.name}
                                                    </span>
                                                    <span className="shrink-0 font-semibold text-[#8C887E]">
                                                        ×{item.quantity}
                                                    </span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>

                                    {/* Bottom Price + Gorgeous Action Button */}
                                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#F0EDE6] pt-3.5">
                                        <div className="flex items-baseline gap-2">
                                            <span className="font-serif text-xl font-semibold text-[#1C1C1B]">
                                                {formatPrice(comboPrice)}
                                            </span>
                                            {regularPrice > comboPrice && (
                                                <span className="text-xs text-[#9C978B] line-through">
                                                    {formatPrice(regularPrice)}
                                                </span>
                                            )}
                                        </div>

                                        <Link
                                            href={`/combos/${combo.id}`}
                                            className="group/btn inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#4A5B4C] to-[#364438] px-5 py-2.5 text-xs font-semibold tracking-wide text-white shadow-[0_6px_16px_rgba(74,91,76,0.28)] ring-1 ring-[#4A5B4C]/30 transition-all duration-300 hover:-translate-y-0.5 hover:from-[#3D4C3F] hover:to-[#2A362C] hover:shadow-[0_10px_22px_rgba(74,91,76,0.38)] active:translate-y-0 active:scale-[0.98]"
                                        >
                                            <span>Explore Combo</span>
                                            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/15 transition-transform duration-300 group-hover/btn:translate-x-0.5 group-hover/btn:bg-white/25">
                                                <ArrowRight size={12} />
                                            </span>
                                        </Link>
                                    </div>
                                </div>
                            </article>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}