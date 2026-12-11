"use client";

import React, {
    useCallback,
    useEffect,
    useMemo,
    useState,
    type CSSProperties,
} from "react";

import {
    ShoppingBasket,
    ShoppingBag,
    PackagePlus,
    GripVertical,
    Check,
    Plus,
    Minus,
    X,
    RotateCcw,
    ChevronLeft,
    ChevronRight,
    Sparkles,
    Package,
    Layers3,
    MousePointer2,
} from "lucide-react";

import { getPaginatedProducts } from "@/app/server/services/product/productfirebaseactions";
import Image from "next/image";
import { ComboItem, Product, ScatterStyle } from "@/app/server/services/combopack/combopacktype";

const PAGE_SIZE = 30;

const ANGLES = [
    -5, 4, 6, -4, 5,
    -6, 3, -4, 5, -3,
    4, -5, 2, 6, -4,
    3, -6, 5, -2, 4,
    -3, 2, -5, 5, -2,
];

// How many round thumbnails peek out of the basket
const MAX_PEEK = 7;

// --------------------------------------------------
// Component
// --------------------------------------------------

export default function AdminComboPacksPanel() {
    const [products, setProducts] = useState<Product[]>([]);
    const [comboItems, setComboItems] = useState<ComboItem[]>([]);

    const [scatterStyles, setScatterStyles] = useState<
        Record<string, ScatterStyle>
    >({});

    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);
    const [totalProducts, setTotalProducts] = useState(0);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [draggingId, setDraggingId] = useState<string | null>(null);
    const [isOverBasket, setIsOverBasket] = useState(false);

    // --------------------------------------------------
    // Generate random product angles
    // --------------------------------------------------

    const generateScatter = useCallback((items: Product[]) => {
        const styles: Record<string, ScatterStyle> = {};

        items.forEach((product, index) => {
            styles[product.id] = {
                rotation: ANGLES[index % ANGLES.length],
                offsetX: Math.floor(Math.random() * 9) - 4,
                offsetY: Math.floor(Math.random() * 11) - 5,
            };
        });

        setScatterStyles(styles);
    }, []);

    // --------------------------------------------------
    // Fetch products
    // --------------------------------------------------

    const fetchProducts = useCallback(
        async (page: number) => {
            try {
                setLoading(true);
                setError("");

                const response = await getPaginatedProducts(
                    page,
                    PAGE_SIZE,
                    undefined,
                    "all"
                );

                setProducts(response.products);
                setCurrentPage(response.currentPage);
                setTotalPages(response.totalPages);
                setTotalProducts(response.totalProducts);

                generateScatter(response.products);
            } catch (err) {
                console.error("PRODUCT FETCH ERROR:", err);

                setError(
                    err instanceof Error
                        ? err.message
                        : "Unable to load products."
                );
            } finally {
                setLoading(false);
            }
        },
        [generateScatter]
    );

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            fetchProducts(1);
        }, 0);

        return () => clearTimeout(timeoutId);
    }, [fetchProducts]);

    // --------------------------------------------------
    // Calculations
    // --------------------------------------------------

    const totalQuantity = useMemo(
        () =>
            comboItems.reduce(
                (total, item) => total + item.quantity,
                0
            ),
        [comboItems]
    );

    const selectedIds = useMemo(
        () => new Set(comboItems.map((item) => item.product.id)),
        [comboItems]
    );

    // --------------------------------------------------
    // Add product
    // --------------------------------------------------

    const addProduct = useCallback((product: Product) => {
        setComboItems((previous) => {
            const existing = previous.find(
                (item) => item.product.id === product.id
            );

            if (existing) {
                return previous.map((item) =>
                    item.product.id === product.id
                        ? {
                            ...item,
                            quantity: item.quantity + 1,
                        }
                        : item
                );
            }

            return [
                ...previous,
                {
                    product,
                    quantity: 1,
                },
            ];
        });
    }, []);

    // --------------------------------------------------
    // Quantity management
    // --------------------------------------------------

    const increaseQuantity = (id: string) => {
        setComboItems((previous) =>
            previous.map((item) =>
                item.product.id === id
                    ? {
                        ...item,
                        quantity: item.quantity + 1,
                    }
                    : item
            )
        );
    };

    const decreaseQuantity = (id: string) => {
        setComboItems((previous) =>
            previous
                .map((item) =>
                    item.product.id === id
                        ? {
                            ...item,
                            quantity: item.quantity - 1,
                        }
                        : item
                )
                .filter((item) => item.quantity > 0)
        );
    };

    const removeProduct = (id: string) => {
        setComboItems((previous) =>
            previous.filter((item) => item.product.id !== id)
        );
    };

    const clearBasket = () => {
        setComboItems([]);
    };

    // --------------------------------------------------
    // Drag and Drop
    // --------------------------------------------------

    const handleDragStart = (
        event: React.DragEvent<HTMLDivElement>,
        product: Product
    ) => {
        event.dataTransfer.setData(
            "application/combo-product",
            product.id
        );

        event.dataTransfer.effectAllowed = "copy";

        setDraggingId(product.id);
    };

    const handleDragOver = (
        event: React.DragEvent<HTMLDivElement>
    ) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = "copy";
        setIsOverBasket(true);
    };

    const handleDragLeave = (
        event: React.DragEvent<HTMLDivElement>
    ) => {
        const nextTarget = event.relatedTarget as Node | null;

        if (
            !nextTarget ||
            !event.currentTarget.contains(nextTarget)
        ) {
            setIsOverBasket(false);
        }
    };

    const handleDrop = (
        event: React.DragEvent<HTMLDivElement>
    ) => {
        event.preventDefault();

        const id = event.dataTransfer.getData(
            "application/combo-product"
        );

        const product = products.find(
            (item) => item.id === id
        );

        if (product) {
            addProduct(product);
        }

        setDraggingId(null);
        setIsOverBasket(false);
    };

    // --------------------------------------------------
    // Create combo - Preview only
    // --------------------------------------------------

    const handleCreateCombo = () => {
        if (comboItems.length === 0) return;

        console.log("COMBO PACK DATA:", {
            products: comboItems.map((item) => ({
                id: item.product.id,
                name: item.product.name,
                image: item.product.image,
                quantity: item.quantity,
            })),

            totalQuantity,
            uniqueProducts: comboItems.length,
        });
    };

    // --------------------------------------------------
    // Product Card
    // --------------------------------------------------

    const renderProduct = (product: Product) => {
        const scatter = scatterStyles[product.id] ?? {
            rotation: 0,
            offsetX: 0,
            offsetY: 0,
        };

        const selected = selectedIds.has(product.id);
        const dragging = draggingId === product.id;

        const cardStyle = {
            "--card-rotation": `${scatter.rotation}deg`,
            "--card-x": `${scatter.offsetX}px`,
            "--card-y": `${scatter.offsetY}px`,
        } as CSSProperties;

        const selectedQuantity = comboItems.find(
            (item) => item.product.id === product.id
        )?.quantity;

        return (
            <div
                key={product.id}
                draggable
                onDragStart={(event) => handleDragStart(event, product)}
                onDragEnd={() => {
                    setDraggingId(null);
                    setIsOverBasket(false);
                }}
                onClick={() => addProduct(product)}
                style={cardStyle}
                className={`
                    group relative cursor-grab select-none
                    rotate-[var(--card-rotation)]
                    translate-x-[var(--card-x)]
                    translate-y-[var(--card-y)]
                    transition-all duration-500
                    ease-[cubic-bezier(0.22,1,0.36,1)]
                    hover:z-30 hover:rotate-0 hover:-translate-y-2
                    hover:scale-[1.05]
                    active:scale-95 active:cursor-grabbing
                    ${dragging ? "scale-90 opacity-30" : ""}
                `}
            >
                {/* Washi tape */}
                <div className="absolute -top-2 left-1/2 z-20 h-4 w-12 -translate-x-1/2 -rotate-2 rounded-sm bg-[#dfe5cf]/90 shadow-sm transition-transform duration-500 group-hover:-translate-y-1" />

                <div
                    className={`
                        overflow-hidden rounded-[22px] border bg-[#fffdf6]
                        p-2 pb-1
                        shadow-[0_6px_18px_rgba(65,74,55,0.08)]
                        transition-all duration-500
                        group-hover:shadow-[0_18px_34px_rgba(65,74,55,0.18)]
                        ${selected
                            ? "border-[#84916a] ring-4 ring-[#84916a]/15"
                            : "border-[#ece6d6] group-hover:border-[#b9c3a2]"
                        }
                    `}
                >
                    <div className="relative aspect-square overflow-hidden rounded-2xl bg-[#eee9dc]">
                        {product.image ? (
                            <Image
                                src={product.image}
                                alt={product.name}
                                fill
                                unoptimized
                                draggable={false}
                                sizes="(max-width: 640px) 100vw, 300px"
                                className="
                                    object-cover
                                    transition-transform duration-700
                                    ease-[cubic-bezier(0.22,1,0.36,1)]
                                    group-hover:scale-110
                                "
                            />
                        ) : (
                            <div className="flex h-full items-center justify-center">
                                <ShoppingBag className="text-[#b7a16e]" size={36} />
                            </div>
                        )}

                        {selected && (
                            <div className="absolute left-2 top-2 flex h-7 w-7 animate-[pop_0.35s_ease-out] items-center justify-center rounded-full bg-[#84916a] text-white shadow-md">
                                <Check size={15} strokeWidth={3} />
                            </div>
                        )}

                        <div className="absolute bottom-2 right-2 flex translate-y-1 items-center gap-1 rounded-full bg-white/90 px-2 py-1 text-[10px] font-bold text-[#6e7c56] opacity-0 shadow-sm transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                            <GripVertical size={12} />
                            Drag
                        </div>
                    </div>

                    <p className="line-clamp-2 min-h-[38px] px-1 pb-1 pt-2 text-center text-xs font-semibold leading-[18px] text-[#414a37]">
                        {product.name}
                    </p>
                </div>

                {selected && (
                    <span className="absolute -right-2 -top-2 z-30 flex h-7 min-w-7 animate-[pop_0.35s_ease-out] items-center justify-center rounded-full bg-[#b7a16e] px-2 text-xs font-extrabold text-white shadow-lg">
                        ×{selectedQuantity}
                    </span>
                )}
            </div>
        );
    };

    // --------------------------------------------------
    // Peeking items (shown inside the basket mouth)
    // --------------------------------------------------

    const peekItems = comboItems.slice(-MAX_PEEK);
    const hiddenCount = comboItems.length - peekItems.length;

    return (
        <div className="relative min-h-screen overflow-hidden bg-[#f7f2e7] px-3 py-6 sm:px-6 lg:px-8 lg:py-8">
            <style>{`
                @keyframes pop {
                    0% { transform: scale(0.4); opacity: 0; }
                    70% { transform: scale(1.18); opacity: 1; }
                    100% { transform: scale(1); }
                }
                @keyframes floaty {
                    0%, 100% { transform: translateY(0); }
                    50% { transform: translateY(-7px); }
                }
                @keyframes slideIn {
                    0% { transform: translateX(12px); opacity: 0; }
                    100% { transform: translateX(0); opacity: 1; }
                }
                @keyframes fadeUp {
                    0% { transform: translateY(14px); opacity: 0; }
                    100% { transform: translateY(0); opacity: 1; }
                }
                @keyframes dropIn {
                    0% { transform: translateY(-40px) scale(0.6); opacity: 0; }
                    60% { transform: translateY(4px) scale(1.08); opacity: 1; }
                    100% { transform: translateY(0) scale(1); }
                }
            `}</style>

            {/* Soft background blobs (same cream/sage family) */}
            <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-[#dce3cb]/60 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-[#e8ddc3]/70 blur-3xl" />

            <div className="relative mx-auto rounded-xl max-w-[1550px]">
                {/* Header */}
                <div className="mb-8  flex animate-[fadeUp_0.6s_ease-out] flex-col justify-between gap-5 sm:flex-row sm:items-center">
                    <div>
                        <div className="mb-3 flex items-center gap-3">
                         

                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#84916a]">
                                    Pritizen Collection
                                </p>
                                <p className="text-xs text-[#8b8c7e]">
                                    Product management
                                </p>
                            </div>
                        </div>

                        <h1 className="text-3xl font-black tracking-tight text-[#414a37] sm:text-4xl">
                            Combo Pack{" "}
                            <span className="relative inline-block text-[#84916a]">
                                Builder
                                <span className="absolute -bottom-1 left-0 h-[6px] w-full -rotate-1 rounded-full bg-[#b7a16e]/35" />
                            </span>
                        </h1>

                        <p className="mt-3 text-sm text-[#858878]">
                            Select your products and create a beautiful combo.
                        </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div className="min-w-[130px] rounded-2xl border border-[#e8e2d3] bg-[#fffaf0] px-5 py-3 shadow-sm">
                            <div className="flex items-center gap-2">
                                <Layers3 size={15} className="text-[#84916a]" />
                                <p className="text-[10px] font-bold uppercase text-[#969786]">
                                    Products
                                </p>
                            </div>
                            <p className="mt-2 text-2xl font-extrabold text-[#414a37]">
                                {comboItems.length}
                            </p>
                        </div>

                        <div className="min-w-[130px] rounded-2xl border border-[#e8e2d3] bg-[#fffaf0] px-5 py-3 shadow-sm">
                            <div className="flex items-center gap-2">
                                <ShoppingBasket size={15} className="text-[#b7a16e]" />
                                <p className="text-[10px] font-bold uppercase text-[#969786]">
                                    Quantity
                                </p>
                            </div>
                            <p className="mt-2 text-2xl font-extrabold text-[#84916a]">
                                {totalQuantity}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Main Layout */}
                <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_430px]">
                    {/* LEFT: Available Products */}
                    <section className="animate-[fadeUp_0.7s_ease-out] overflow-hidden rounded-[32px] border border-[#e8e2d3] bg-[#fffaf0] shadow-[0_10px_34px_rgba(65,74,55,0.06)]">
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eee9dc] px-6 py-5">
                            <div>
                                <h2 className="text-base font-bold text-[#414a37]">
                                    Available Products
                                </h2>
                                <p className="mt-1 text-xs text-[#969786]">
                                    {totalProducts} products available
                                </p>
                            </div>

                            <div className="flex items-center gap-2 rounded-full border border-[#dfe5cf] bg-[#eef1e4] px-4 py-2 text-xs font-semibold text-[#6e7c56]">
                                <MousePointer2 size={14} />
                                Drag or click to add
                            </div>
                        </div>

                        <div
                            className="relative min-h-[550px] bg-[#faf8f0] px-4 py-9 sm:px-8"
                            style={{
                                backgroundImage:
                                    "radial-gradient(#e6e0cd 1px, transparent 1px)",
                                backgroundSize: "22px 22px",
                            }}
                        >
                            {loading ? (
                                <div className="flex min-h-[450px] flex-col items-center justify-center gap-4">
                                    <div className="h-11 w-11 animate-spin rounded-full border-4 border-[#e3e7d8] border-t-[#84916a]" />
                                    <p className="text-sm text-[#929584]">
                                        Loading products...
                                    </p>
                                </div>
                            ) : error ? (
                                <div className="flex min-h-[400px] flex-col items-center justify-center gap-4">
                                    <Package size={42} className="text-[#b7a16e]" />
                                    <p className="text-sm text-red-600">{error}</p>
                                    <button
                                        type="button"
                                        onClick={() => fetchProducts(currentPage)}
                                        className="rounded-xl bg-[#84916a] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#6e7c56]"
                                    >
                                        Retry
                                    </button>
                                </div>
                            ) : products.length === 0 ? (
                                <div className="flex min-h-[400px] flex-col items-center justify-center gap-3">
                                    <ShoppingBag size={48} className="text-[#c8c3b3]" />
                                    <p className="text-sm font-semibold text-[#929584]">
                                        No products available.
                                    </p>
                                </div>
                            ) : (
                                <>
                                    <div className="relative z-10 grid grid-cols-2 gap-x-5 gap-y-9 sm:grid-cols-3 md:grid-cols-4 2xl:grid-cols-5">
                                        {products.map(renderProduct)}
                                    </div>

                                    {/* Pagination */}
                                    <div className="relative z-10 mt-14 flex flex-wrap items-center justify-between gap-3 border-t border-[#e9e4d7] pt-5">
                                        <p className="text-xs text-[#929584]">
                                            Page{" "}
                                            <span className="font-bold text-[#414a37]">
                                                {currentPage}
                                            </span>{" "}
                                            of {totalPages}
                                        </p>

                                        <div className="flex items-center gap-2">
                                            <button
                                                type="button"
                                                disabled={currentPage <= 1 || loading}
                                                onClick={() => fetchProducts(currentPage - 1)}
                                                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#e5e1d5] bg-[#fffaf0] text-[#6e7c56] transition hover:border-[#84916a] hover:bg-[#eef1e4] disabled:cursor-not-allowed disabled:opacity-40"
                                            >
                                                <ChevronLeft size={18} />
                                            </button>

                                            <span className="rounded-full bg-[#84916a] px-5 py-2.5 text-xs font-bold text-white">
                                                {currentPage}
                                            </span>

                                            <button
                                                type="button"
                                                disabled={currentPage >= totalPages || loading}
                                                onClick={() => fetchProducts(currentPage + 1)}
                                                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#e5e1d5] bg-[#fffaf0] text-[#6e7c56] transition hover:border-[#84916a] hover:bg-[#eef1e4] disabled:cursor-not-allowed disabled:opacity-40"
                                            >
                                                <ChevronRight size={18} />
                                            </button>
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    </section>

                    {/* RIGHT: Combo Basket */}
                    <section className="animate-[fadeUp_0.8s_ease-out] overflow-hidden rounded-[32px] border border-[#e8e2d3] bg-[#fffaf0] shadow-[0_10px_34px_rgba(65,74,55,0.07)] xl:sticky xl:top-5">
                        {/* Header */}
                        <div className="flex items-center justify-between px-6 py-5">
                            <div className="flex items-center gap-3">
                                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e9eddf] text-[#84916a]">
                                    <ShoppingBasket size={25} />
                                </div>

                                <div>
                                    <h2 className="font-bold text-[#414a37]">
                                        My Combo Basket
                                    </h2>
                                    <p className="text-xs text-[#929584]">
                                        Your selected products
                                    </p>
                                </div>
                            </div>

                            {comboItems.length > 0 && (
                                <button
                                    type="button"
                                    onClick={clearBasket}
                                    title="Empty basket"
                                    className="flex h-10 w-10 items-center justify-center rounded-full text-[#929584] transition-all duration-300 hover:rotate-[-90deg] hover:bg-red-50 hover:text-red-500"
                                >
                                    <RotateCcw size={17} />
                                </button>
                            )}
                        </div>

                        <div className="px-4 pb-5 sm:px-5">
                            {/* ============ WICKER BASKET (drop zone) ============ */}
                            <div
                                onDragOver={handleDragOver}
                                onDragLeave={handleDragLeave}
                                onDrop={handleDrop}
                                className={`
                                    relative overflow-hidden rounded-3xl px-4 pb-6 pt-8
                                    transition-all duration-500
                                    ${isOverBasket
                                        ? "bg-[#e9eddf] shadow-[inset_0_0_0_2px_#84916a,0_0_34px_rgba(132,145,106,0.25)]"
                                        : "bg-[#f4efe0] shadow-[inset_0_0_0_2px_#e6dfca]"
                                    }
                                `}
                            >
                                <div
                                    className={`relative mx-auto w-full max-w-[330px] transition-transform duration-500 ${isOverBasket ? "scale-[1.04]" : ""
                                        }`}
                                >
                                    {/* Handle */}
                                    <div className="absolute left-[14%] right-[14%] top-0 h-44 rounded-t-[999px] border-[8px] border-b-0 border-[#a88f5e]" />
                                    <div className="absolute left-[14%] right-[14%] top-0 h-44 rounded-t-[999px] border-[8px] border-b-0 border-[#c4ab78]/50 [clip-path:inset(0_0_60%_0)]" />

                                    {/* Peeking products */}
                                    <div className="relative z-10 flex min-h-[112px] items-end justify-center px-6 pb-0">
                                        {comboItems.length === 0 ? (
                                            <div className="mb-3 flex flex-col items-center text-center">
                                                <Sparkles
                                                    size={26}
                                                    className={`transition-all duration-500 ${isOverBasket
                                                        ? "scale-125 text-[#84916a]"
                                                        : "animate-[floaty_3s_ease-in-out_infinite] text-[#b7a16e]"
                                                        }`}
                                                />
                                            </div>
                                        ) : (
                                            <div className="flex items-end justify-center -space-x-3">
                                                {hiddenCount > 0 && (
                                                    <div className="mb-1 flex h-12 w-12 items-center justify-center rounded-full border-[3px] border-[#fffaf0] bg-[#b7a16e] text-xs font-extrabold text-white shadow-md">
                                                        +{hiddenCount}
                                                    </div>
                                                )}

                                                {peekItems.map((item, i) => (
                                                    <div
                                                        key={item.product.id}
                                                        style={{
                                                            transform: `translateY(${i % 2 === 0 ? 8 : 0}px) rotate(${(i % 3) * 6 - 6}deg)`,
                                                        }}
                                                        className="relative"
                                                    >
                                                        <div className="h-[60px] w-[60px] animate-[dropIn_0.5s_ease-out] overflow-hidden rounded-full border-[3px] border-[#fffaf0] bg-[#eee9dc] shadow-[0_6px_14px_rgba(65,74,55,0.2)]">
                                                            {item.product.image ? (
                                                                <Image
                                                                    src={item.product.image}
                                                                    alt={item.product.name}
                                                                    width={500}
                                                                    height={500}
                                                                    className="h-full w-full object-cover"
                                                                />
                                                            ) : (
                                                                <div className="flex h-full items-center justify-center">
                                                                    <ShoppingBag
                                                                        size={20}
                                                                        className="text-[#b7a16e]"
                                                                    />
                                                                </div>
                                                            )}
                                                        </div>
                                                        <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#84916a] px-1 text-[10px] font-extrabold text-white shadow">
                                                            {item.quantity}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    {/* Rim */}
                                    <div
                                        className={`relative z-20 -mb-2.5 h-9 w-full rounded-full border-[5px] shadow-[0_4px_10px_rgba(120,95,50,0.2)] transition-colors duration-500 ${isOverBasket
                                            ? "border-[#84916a] bg-[#cfd9b8]"
                                            : "border-[#a88f5e] bg-[#d9c28f]"
                                            }`}
                                    >
                                        <div className="absolute inset-x-6 top-1/2 h-[2px] -translate-y-1/2 rounded-full bg-[#a88f5e]/40" />
                                    </div>

                                    {/* Body */}
                                    <div
                                        className="relative z-10 h-[150px] w-full overflow-hidden bg-[#e3cf9f]"
                                        style={{
                                            clipPath:
                                                "polygon(0 0, 100% 0, 90% 100%, 10% 100%)",
                                            borderBottomLeftRadius: 40,
                                            borderBottomRightRadius: 40,
                                        }}
                                    >
                                        <div className="absolute inset-0 bg-[repeating-linear-gradient(0deg,transparent,transparent_17px,#b89a5d_18px,#b89a5d_20px)] opacity-45" />
                                        <div className="absolute inset-0 bg-[repeating-linear-gradient(90deg,transparent,transparent_22px,#a68b5c_23px,#a68b5c_25px)] opacity-30" />
                                        <div className="absolute inset-x-0 top-0 h-6 bg-linear-to-b from-[#8a7347]/35 to-transparent" />

                                        {/* Label tag on the basket */}
                                        <div className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center rounded-2xl border border-[#e8e2d3] bg-[#fffaf0]/95 px-5 py-2.5 text-center shadow-md">
                                            <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#84916a]">
                                                {isOverBasket ? "Drop here!" : "Combo"}
                                            </p>
                                            <p className="text-lg font-black leading-tight text-[#414a37]">
                                                {totalQuantity}{" "}
                                                <span className="text-[11px] font-semibold text-[#929584]">
                                                    items
                                                </span>
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <p className="mt-5 text-center text-xs text-[#8c7e5d]">
                                    {comboItems.length === 0
                                        ? "Drag products here, or tap a product to add it."
                                        : "Fine-tune quantities below."}
                                </p>
                            </div>

                            {/* ============ Item list ============ */}
                            {comboItems.length > 0 && (
                                <div className="mt-4 max-h-[300px] space-y-2.5 overflow-y-auto pr-1 [scrollbar-width:thin]">
                                    {comboItems.map((item, index) => (
                                        <div
                                            key={item.product.id}
                                            style={{
                                                animationDelay: `${Math.min(index, 6) * 40}ms`,
                                            }}
                                            className="group flex animate-[slideIn_0.4s_ease-out_both] items-center gap-3 rounded-2xl border border-[#e8e2d3] bg-[#fffdf6] p-2 pr-3 transition-all duration-300 hover:border-[#b9c3a2] hover:shadow-md"
                                        >
                                            <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-[#eee9dc]">
                                                {item.product.image ? (
                                                    <Image
                                                        src={item.product.image}
                                                        alt={item.product.name}
                                                        width={500}
                                                        height={500}
                                                        className="h-full w-full object-cover"
                                                    />
                                                ) : (
                                                    <div className="flex h-full items-center justify-center">
                                                        <ShoppingBag size={18} className="text-[#b7a16e]" />
                                                    </div>
                                                )}
                                                <span className="absolute bottom-1 left-1 rounded-md bg-[#84916a] px-1.5 py-0.5 text-[9px] font-bold text-white">
                                                    #{index + 1}
                                                </span>
                                            </div>

                                            <div className="min-w-0 flex-1">
                                                <p className="line-clamp-2 text-xs font-bold leading-4 text-[#414a37]">
                                                    {item.product.name}
                                                </p>

                                                <div className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-[#edf0e5] p-1">
                                                    <button
                                                        type="button"
                                                        onClick={() => decreaseQuantity(item.product.id)}
                                                        aria-label="Decrease quantity"
                                                        className="flex h-6 w-6 items-center justify-center rounded-full bg-[#fffaf0] text-[#6e7c56] transition hover:bg-[#84916a] hover:text-white"
                                                    >
                                                        <Minus size={12} />
                                                    </button>

                                                    <span className="w-7 text-center text-sm font-extrabold text-[#414a37]">
                                                        {item.quantity}
                                                    </span>

                                                    <button
                                                        type="button"
                                                        onClick={() => increaseQuantity(item.product.id)}
                                                        aria-label="Increase quantity"
                                                        className="flex h-6 w-6 items-center justify-center rounded-full bg-[#fffaf0] text-[#6e7c56] transition hover:bg-[#84916a] hover:text-white"
                                                    >
                                                        <Plus size={12} />
                                                    </button>
                                                </div>
                                            </div>

                                            <button
                                                type="button"
                                                onClick={() => removeProduct(item.product.id)}
                                                aria-label="Remove product"
                                                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#b0b0a2] transition hover:bg-red-50 hover:text-red-500"
                                            >
                                                <X size={15} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Summary */}
                            <div className="mt-4 rounded-2xl border border-[#e9e4d7] bg-[#f7f5eb] p-4">
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-[#929584]">Unique Products</span>
                                    <span className="font-bold text-[#414a37]">
                                        {comboItems.length}
                                    </span>
                                </div>

                                <div className="mt-3 flex items-center justify-between text-sm">
                                    <span className="text-[#929584]">Total Quantity</span>
                                    <span className="font-bold text-[#84916a]">
                                        {totalQuantity}
                                    </span>
                                </div>

                                <div className="mt-4 border-t border-[#e5e0d2] pt-3">
                                    <div className="flex items-center gap-2 text-[11px] text-[#929584]">
                                        <Sparkles size={15} className="text-[#b7a16e]" />
                                        Your combo is looking great!
                                    </div>
                                </div>
                            </div>

                            {/* Create Button */}
                            <button
                                type="button"
                                onClick={handleCreateCombo}
                                disabled={comboItems.length === 0}
                                className="
                                    group relative mt-4 flex w-full items-center
                                    justify-center gap-2 overflow-hidden rounded-2xl
                                    bg-[#84916a] px-5 py-4 text-sm font-bold text-white
                                    shadow-[0_10px_24px_rgba(132,145,106,0.28)]
                                    transition-all duration-300
                                    hover:-translate-y-0.5 hover:bg-[#6e7c56]
                                    hover:shadow-[0_14px_30px_rgba(132,145,106,0.38)]
                                    active:translate-y-0 active:scale-[0.98]
                                    disabled:cursor-not-allowed disabled:bg-[#c7cbbb]
                                    disabled:shadow-none
                                "
                            >
                                <span className="pointer-events-none absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-white/35 to-transparent transition-transform duration-700 group-hover:translate-x-full group-disabled:hidden" />
                                <PackagePlus size={19} className="relative" />
                                <span className="relative">Create Combo Pack</span>
                            </button>

                            <p className="mt-3 text-center text-[10px] text-[#a09f90]">
                                Preview only · Nothing will be saved yet.
                            </p>
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
}