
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

// --------------------------------------------------
// Types
// --------------------------------------------------

type Product = Awaited<
    ReturnType<typeof getPaginatedProducts>
>["products"][number];

type ComboItem = {
    product: Product;
    quantity: number;
};

type ScatterStyle = {
    rotation: number;
    offsetX: number;
    offsetY: number;
};

// --------------------------------------------------
// Constants
// --------------------------------------------------

const PAGE_SIZE = 30;

const ANGLES = [
    -12, 8, 15, -7, 11,
    -15, 6, -9, 13, -5,
    10, -11, 4, 14, -8,
    7, -13, 12, -4, 9,
    -6, 5, -10, 11, -3,
];

// Pritizen theme
const THEME = {
    primary: "#84916a",
    primaryHover: "#6e7c56",
    background: "#f7f2e7",
    surface: "#fffaf0",
    text: "#414a37",
    secondary: "#b7a16e",
};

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
                offsetX: Math.floor(Math.random() * 11) - 5,
                offsetY: Math.floor(Math.random() * 13) - 6,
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
                onDragStart={(event) =>
                    handleDragStart(event, product)
                }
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
          transition-all duration-300 ease-out
          hover:z-30 hover:rotate-0 hover:translate-y-[-8px]
          hover:scale-105
          active:scale-95 active:cursor-grabbing
          ${dragging ? "scale-90 opacity-30" : ""}
        `}
            >
                <div
                    className={`
            overflow-hidden rounded-2xl border
            bg-[#fffaf0] p-2
            shadow-[0_5px_18px_rgba(65,74,55,0.07)]
            transition-all duration-300
            group-hover:border-[#84916a]
            group-hover:shadow-[0_14px_28px_rgba(65,74,55,0.14)]
            ${selected
                            ? "border-[#84916a] ring-2 ring-[#84916a]/20"
                            : "border-[#e9e4d7]"
                        }
          `}
                >
                    <div className="relative aspect-square overflow-hidden rounded-xl bg-[#eee9dc]">
                        {product.image ? (
                            <div className="relative h-full w-full overflow-hidden">
                                <Image
                                    src={product.image}
                                    alt={product.name}
                                    fill
                                    unoptimized
                                    draggable={false}
                                    sizes="(max-width: 640px) 100vw, 300px"
                                    className="
      object-cover
      transition-transform duration-500
      group-hover:scale-110
    "
                                />
                            </div>
                        ) : (
                            <div className="flex h-full items-center justify-center">
                                <ShoppingBag
                                    className="text-[#b7a16e]"
                                    size={36}
                                />
                            </div>
                        )}

                        {selected && (
                            <div className="
                absolute right-2 top-2
                flex h-7 w-7 items-center justify-center
                rounded-full bg-[#84916a]
                text-white shadow-md
              ">
                                <Check size={15} strokeWidth={3} />
                            </div>
                        )}

                        <div className="
              absolute bottom-2 right-2
              rounded-lg bg-white/90 p-1.5
              text-[#6e7c56]
              opacity-0 transition
              group-hover:opacity-100
            ">
                            <GripVertical size={16} />
                        </div>
                    </div>

                    <p className="
            line-clamp-2 min-h-[36px] px-1
            pt-2 text-center text-xs
            font-semibold leading-4 text-[#414a37]
          ">
                        {product.name}
                    </p>
                </div>

                {selected && (
                    <span className="
            absolute -right-2 -top-2 z-20
            flex h-7 min-w-7 items-center justify-center
            rounded-full bg-[#84916a] px-2
            text-xs font-bold text-white shadow-lg
          ">
                        {selectedQuantity}
                    </span>
                )}
            </div>
        );
    };

    // --------------------------------------------------
    // UI
    // --------------------------------------------------

    return (
        <div className="
      min-h-screen
      bg-[#f7f2e7]
      px-3 py-5
      sm:px-6
      lg:px-8 lg:py-7
    ">
            <div className="mx-auto max-w-[1550px]">

                {/* Header */}

                <div className="
          mb-7 flex flex-col justify-between gap-5
          sm:flex-row sm:items-center
        ">
                    <div>
                        <div className="mb-3 flex items-center gap-2">
                            <div className="
                flex h-11 w-11 items-center justify-center
                rounded-2xl bg-[#84916a] text-white
                shadow-[0_6px_16px_rgba(132,145,106,0.25)]
              ">
                                <PackagePlus size={22} />
                            </div>

                            <div>
                                <p className="
                  text-[10px] font-bold uppercase
                  tracking-[0.2em] text-[#84916a]
                ">
                                    Pritizen Collection
                                </p>

                                <p className="text-xs text-[#8b8c7e]">
                                    Product management
                                </p>
                            </div>
                        </div>

                        <h1 className="
              text-2xl font-extrabold tracking-tight
              text-[#414a37] sm:text-3xl
            ">
                            Combo Pack Builder
                        </h1>

                        <p className="mt-2 text-sm text-[#858878]">
                            Select your products and create a beautiful combo.
                        </p>
                    </div>

                    {/* Statistics */}

                    <div className="grid grid-cols-2 gap-3">
                        <div className="
              min-w-[125px] rounded-2xl
              border border-[#e8e2d3]
              bg-[#fffaf0] px-5 py-3
              shadow-sm
            ">
                            <div className="flex items-center gap-2">
                                <Layers3 size={15} className="text-[#84916a]" />

                                <p className="
                  text-[10px] font-bold uppercase
                  tracking-normal text-[#969786]
                ">
                                    Products
                                </p>
                            </div>

                            <p className="
                mt-2 text-2xl font-extrabold
                text-[#414a37]
              ">
                                {comboItems.length}
                            </p>
                        </div>

                        <div className="
              min-w-[125px] rounded-2xl
              border border-[#e8e2d3]
              bg-[#fffaf0] px-5 py-3
              shadow-sm
            ">
                            <div className="flex items-center gap-2">
                                <ShoppingBasket
                                    size={15}
                                    className="text-[#b7a16e]"
                                />

                                <p className="
                  text-[10px] font-bold uppercase
                  tracking-normal text-[#969786]
                ">
                                    Quantity
                                </p>
                            </div>

                            <p className="
                mt-2 text-2xl font-extrabold
                text-[#84916a]
              ">
                                {totalQuantity}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Main Layout */}

                <div className="
          grid grid-cols-1 items-start gap-6
          xl:grid-cols-[minmax(0,1fr)_420px]
        ">

                    {/* LEFT: Available Products */}

                    <section className="
            overflow-hidden rounded-3xl
            border border-[#e8e2d3]
            bg-[#fffaf0]
            shadow-[0_8px_30px_rgba(65,74,55,0.05)]
          ">

                        {/* Products Header */}

                        <div className="
              flex flex-wrap items-center justify-between
              gap-3 border-b border-[#eee9dc]
              px-5 py-5
            ">
                            <div>
                                <h2 className="
                  text-base font-bold text-[#414a37]
                ">
                                    Available Products
                                </h2>

                                <p className="mt-1 text-xs text-[#969786]">
                                    {totalProducts} products available
                                </p>
                            </div>

                            <div className="
                flex items-center gap-2
                rounded-full border border-[#e4e7d9]
                bg-[#f0f1e8] px-3 py-2
                text-xs font-semibold text-[#6e7c56]
              ">
                                <MousePointer2 size={15} />
                                Drag or click to add
                            </div>
                        </div>

                        {/* Product Area */}

                        <div className="
              relative min-h-[550px]
              overflow-hidden bg-[#faf8f0]
              px-4 py-8 sm:px-7
            ">
                            {/* Background decoration */}

                            <div className="
                pointer-events-none absolute
                -left-20 -top-20 h-64 w-64
                rounded-full bg-[#dce3cb]/40 blur-3xl
              " />

                            <div className="
                pointer-events-none absolute
                -bottom-20 -right-20 h-64 w-64
                rounded-full bg-[#e8ddc3]/50 blur-3xl
              " />

                            {loading ? (
                                <div className="
                  flex min-h-[450px] flex-col
                  items-center justify-center gap-4
                ">
                                    <div className="
                    h-11 w-11 animate-spin
                    rounded-full border-4
                    border-[#e3e7d8]
                    border-t-[#84916a]
                  " />

                                    <p className="text-sm text-[#929584]">
                                        Loading products...
                                    </p>
                                </div>
                            ) : error ? (
                                <div className="
                  flex min-h-[400px] flex-col
                  items-center justify-center gap-4
                ">
                                    <Package
                                        size={42}
                                        className="text-[#b7a16e]"
                                    />

                                    <p className="text-sm text-red-600">
                                        {error}
                                    </p>

                                    <button
                                        type="button"
                                        onClick={() => fetchProducts(currentPage)}
                                        className="
                      rounded-xl bg-[#84916a]
                      px-5 py-2.5 text-sm
                      font-semibold text-white
                      transition hover:bg-[#6e7c56]
                    "
                                    >
                                        Retry
                                    </button>
                                </div>
                            ) : products.length === 0 ? (
                                <div className="
                  flex min-h-[400px] flex-col
                  items-center justify-center gap-3
                ">
                                    <ShoppingBag
                                        size={48}
                                        className="text-[#c8c3b3]"
                                    />

                                    <p className="
                    text-sm font-semibold text-[#929584]
                  ">
                                        No products available.
                                    </p>
                                </div>
                            ) : (
                                <>
                                    {/* Scattered Products */}

                                    <div className="
                    relative z-10 grid
                    grid-cols-2 gap-x-5 gap-y-8
                    sm:grid-cols-3
                    md:grid-cols-4
                    2xl:grid-cols-5
                  ">
                                        {products.map(renderProduct)}
                                    </div>

                                    {/* Pagination */}

                                    <div className="
                    relative z-10 mt-12
                    flex flex-wrap items-center
                    justify-between gap-3
                    border-t border-[#e9e4d7]
                    pt-5
                  ">
                                        <p className="text-xs text-[#929584]">
                                            Page {currentPage} of {totalPages}
                                        </p>

                                        <div className="flex items-center gap-2">
                                            <button
                                                type="button"
                                                disabled={currentPage <= 1 || loading}
                                                onClick={() =>
                                                    fetchProducts(currentPage - 1)
                                                }
                                                className="
                          flex h-9 w-9 items-center
                          justify-center rounded-xl
                          border border-[#e5e1d5]
                          bg-[#fffaf0] text-[#6e7c56]
                          transition hover:border-[#84916a]
                          hover:bg-[#f0f1e8]
                          disabled:cursor-not-allowed
                          disabled:opacity-40
                        "
                                            >
                                                <ChevronLeft size={18} />
                                            </button>

                                            <span className="
                        rounded-xl bg-[#84916a]
                        px-4 py-2 text-xs
                        font-bold text-white
                      ">
                                                {currentPage}
                                            </span>

                                            <button
                                                type="button"
                                                disabled={
                                                    currentPage >= totalPages || loading
                                                }
                                                onClick={() =>
                                                    fetchProducts(currentPage + 1)
                                                }
                                                className="
                          flex h-9 w-9 items-center
                          justify-center rounded-xl
                          border border-[#e5e1d5]
                          bg-[#fffaf0] text-[#6e7c56]
                          transition hover:border-[#84916a]
                          hover:bg-[#f0f1e8]
                          disabled:cursor-not-allowed
                          disabled:opacity-40
                        "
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

                    <section className="
            overflow-hidden rounded-3xl
            border border-[#e8e2d3]
            bg-[#fffaf0]
            shadow-[0_8px_30px_rgba(65,74,55,0.06)]
            xl:sticky xl:top-5
          ">

                        {/* Basket Header */}

                        <div className="
              flex items-center justify-between
              border-b border-[#eee9dc]
              px-5 py-5
            ">
                            <div className="flex items-center gap-3">
                                <div className="
                  flex h-12 w-12 items-center
                  justify-center rounded-2xl
                  bg-[#e9eddf] text-[#84916a]
                ">
                                    <ShoppingBasket size={25} />
                                </div>

                                <div>
                                    <h2 className="
                    font-bold text-[#414a37]
                  ">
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
                                    className="
                    flex h-9 w-9 items-center
                    justify-center rounded-xl
                    text-[#929584]
                    transition hover:bg-red-50
                    hover:text-red-500
                  "
                                >
                                    <RotateCcw size={17} />
                                </button>
                            )}
                        </div>

                        {/* Basket Drop Area */}

                        <div className="p-4 sm:p-5">
                            <div
                                onDragOver={handleDragOver}
                                onDragLeave={handleDragLeave}
                                onDrop={handleDrop}
                                className={`
                  relative overflow-hidden rounded-3xl
                  border-2 border-dashed
                  transition-all duration-300
                  ${isOverBasket
                                        ? "border-[#84916a] bg-[#e9eddf] shadow-[0_0_30px_rgba(132,145,106,0.20)]"
                                        : "border-[#d9d8c7] bg-[#f8f5eb]"
                                    }
                `}
                            >
                                {/* Basket Visual */}

                                <div className="px-4 pb-5 pt-7">

                                    {/* Basket Rim */}

                                    <div className={`
                    relative z-10 mx-auto flex
                    h-10 w-[85%] items-center
                    justify-center rounded-[50%]
                    border-[5px]
                    transition-all duration-300
                    ${isOverBasket
                                            ? "border-[#84916a] bg-[#e1e8d3]"
                                            : "border-[#b7a16e] bg-[#e9d9b9]"
                                        }
                  `}>
                                        <span className="
                      text-[10px] font-bold
                      uppercase tracking-[0.2em]
                      text-[#796c4d]
                    ">
                                            {isOverBasket
                                                ? "Drop Here!"
                                                : "Combo Basket"}
                                        </span>
                                    </div>

                                    {/* Basket Body */}

                                    <div className="
                    relative mx-auto -mt-1
                    min-h-[220px] w-[90%]
                    overflow-hidden rounded-b-[45px]
                    border-x-[7px] border-b-[9px]
                    border-[#ad9567]
                    bg-[#e9d9b9]
                    shadow-[inset_0_0_25px_rgba(120,95,50,0.12)]
                  ">

                                        {/* Woven pattern */}

                                        <div className="
                      pointer-events-none absolute inset-0
                      opacity-30
                      bg-[repeating-linear-gradient(0deg,transparent,transparent_17px,#b7a16e_18px,#b7a16e_20px)]
                    " />

                                        <div className="
                      pointer-events-none absolute inset-0
                      opacity-20
                      bg-[repeating-linear-gradient(90deg,transparent,transparent_24px,#a68b5c_25px,#a68b5c_27px)]
                    " />

                                        {/* Empty Basket */}

                                        {comboItems.length === 0 ? (
                                            <div className="
                        relative z-10 flex min-h-[210px]
                        flex-col items-center
                        justify-center text-center
                      ">
                                                <ShoppingBasket
                                                    size={64}
                                                    strokeWidth={1.2}
                                                    className={`
                            transition-all duration-300
                            ${isOverBasket
                                                            ? "scale-125 text-[#84916a]"
                                                            : "text-[#a68b5c]"
                                                        }
                          `}
                                                />

                                                <h3 className="
                          mt-3 font-bold text-[#6d6147]
                        ">
                                                    {isOverBasket
                                                        ? "Drop your product!"
                                                        : "Your basket is empty"}
                                                </h3>

                                                <p className="
                          mt-1 max-w-[220px]
                          text-xs leading-5 text-[#8c7e5d]
                        ">
                                                    Drag products from the left and
                                                    drop them into this basket.
                                                </p>
                                            </div>
                                        ) : (
                                            <div className="
                        relative z-10 grid
                        grid-cols-2 gap-3 p-4
                      ">
                                                {comboItems.map((item, index) => (
                                                    <div
                                                        key={item.product.id}
                                                        className="
                              group relative overflow-hidden
                              rounded-2xl border border-[#e8e2d3]
                              bg-[#fffaf0] p-2
                              shadow-sm
                              transition-all duration-300
                              hover:-translate-y-1
                              hover:shadow-lg
                            "
                                                    >
                                                        <div className="
                              relative aspect-square
                              overflow-hidden rounded-xl
                              bg-[#eee9dc]
                            ">
                                                            {item.product.image ? (
                                                                <img
                                                                    src={item.product.image}
                                                                    alt={item.product.name}
                                                                    className="
                                    h-full w-full object-cover
                                  "
                                                                />
                                                            ) : (
                                                                <div className="
                                  flex h-full items-center
                                  justify-center
                                ">
                                                                    <ShoppingBag
                                                                        className="text-[#b7a16e]"
                                                                    />
                                                                </div>
                                                            )}

                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    removeProduct(item.product.id)
                                                                }
                                                                aria-label="Remove product"
                                                                className="
                                  absolute right-1 top-1
                                  flex h-7 w-7 items-center
                                  justify-center rounded-full
                                  bg-white text-red-500
                                  shadow-sm transition
                                  hover:bg-red-500
                                  hover:text-white
                                "
                                                            >
                                                                <X size={14} />
                                                            </button>

                                                            <span className="
                                absolute bottom-1 left-1
                                rounded-lg bg-[#84916a]
                                px-2 py-1 text-[10px]
                                font-bold text-white
                              ">
                                                                #{index + 1}
                                                            </span>
                                                        </div>

                                                        <p className="
                              mt-2 line-clamp-2 min-h-[32px]
                              text-center text-xs
                              font-bold text-[#414a37]
                            ">
                                                            {item.product.name}
                                                        </p>

                                                        {/* Quantity */}

                                                        <div className="
                              mt-2 flex items-center
                              justify-between rounded-xl
                              bg-[#edf0e5] p-1
                            ">
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    decreaseQuantity(item.product.id)
                                                                }
                                                                aria-label="Decrease quantity"
                                                                className="
                                  flex h-7 w-7 items-center
                                  justify-center rounded-lg
                                  bg-[#fffaf0] text-[#6e7c56]
                                  transition hover:bg-[#84916a]
                                  hover:text-white
                                "
                                                            >
                                                                <Minus size={13} />
                                                            </button>

                                                            <span className="
                                text-sm font-extrabold
                                text-[#414a37]
                              ">
                                                                {item.quantity}
                                                            </span>

                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    increaseQuantity(item.product.id)
                                                                }
                                                                aria-label="Increase quantity"
                                                                className="
                                  flex h-7 w-7 items-center
                                  justify-center rounded-lg
                                  bg-[#fffaf0] text-[#6e7c56]
                                  transition hover:bg-[#84916a]
                                  hover:text-white
                                "
                                                            >
                                                                <Plus size={13} />
                                                            </button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    {/* Basket Bottom */}

                                    <div className="
                    mx-auto mt-[-1px] h-3
                    w-[75%] rounded-b-full
                    bg-[#ad9567]
                  " />
                                </div>
                            </div>

                            {/* Basket Summary */}

                            <div className="
                mt-5 rounded-2xl
                border border-[#e9e4d7]
                bg-[#f7f5eb] p-4
              ">
                                <div className="
                  flex items-center justify-between text-sm
                ">
                                    <span className="text-[#929584]">
                                        Unique Products
                                    </span>

                                    <span className="font-bold text-[#414a37]">
                                        {comboItems.length}
                                    </span>
                                </div>

                                <div className="
                  mt-3 flex items-center
                  justify-between text-sm
                ">
                                    <span className="text-[#929584]">
                                        Total Quantity
                                    </span>

                                    <span className="font-bold text-[#84916a]">
                                        {totalQuantity}
                                    </span>
                                </div>

                                <div className="
                  mt-4 border-t border-[#e5e0d2] pt-3
                ">
                                    <div className="
                    flex items-center gap-2
                    text-[11px] text-[#929584]
                  ">
                                        <Sparkles
                                            size={15}
                                            className="text-[#b7a16e]"
                                        />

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
                  mt-4 flex w-full items-center
                  justify-center gap-2 rounded-2xl
                  bg-[#84916a] px-5 py-4
                  text-sm font-bold text-white
                  shadow-[0_8px_20px_rgba(132,145,106,0.22)]
                  transition-all duration-300
                  hover:-translate-y-1
                  hover:bg-[#6e7c56]
                  hover:shadow-[0_12px_25px_rgba(132,145,106,0.30)]
                  active:translate-y-0
                  disabled:cursor-not-allowed
                  disabled:bg-[#c7cbbb]
                  disabled:shadow-none
                "
                            >
                                <PackagePlus size={19} />
                                Create Combo Pack
                            </button>

                            <p className="
                mt-3 text-center text-[10px]
                text-[#a09f90]
              ">
                                Preview only · Nothing will be saved yet.
                            </p>
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
}
