/* eslint-disable react-hooks/set-state-in-effect */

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
    Search,
    Tag,
    CalendarDays,
    Eye,
    Percent,
    Truck,
    ImagePlus,
    Info,
    Pencil,
    ChevronDown,
} from "lucide-react";

import Image from "next/image";

import {
    getPaginatedProducts,
} from "@/app/server/services/product/productfirebaseactions";

import {
    ComboBadge,
    ComboItem,
    ComboPack,
    ComboPackStatus,
    PricingMode,
    Product,
    ProductDetails,
    ScatterStyle,
} from "@/app/server/services/combopack/combopacktype";
import { formatPrice, getProductPrice, getProductStock } from "@/app/server/services/combopack/combopack.utils";
import { getAllCategories } from "@/app/server/services/category/categoriesaction";
import { createComboPack, getAllComboPacks, updateComboPack } from "@/app/server/services/combopack/combopackfirebaseactions";

const PAGE_SIZE = 30;
const MAX_PEEK = 7;

const ANGLES = [
    -5, 4, 6, -4, 5,
    -6, 3, -4, 5, -3,
    4, -5, 2, 6, -4,
    3, -6, 5, -2, 4,
    -3, 2, -5, 5, -2,
];

const inputClass = `
    w-full rounded-xl border border-[#e8e2d3]
    bg-[#fffdf6] px-4 py-3 text-sm
    text-[#364438] outline-none
    transition placeholder:text-[#b0ae9e]
    focus:border-[#84916a]
    focus:ring-4 focus:ring-[#84916a]/10
`;

const labelClass = `
    mb-1.5 block text-xs font-bold
    text-[#364438]
`;

type AdminComboPacksPanelProps = {
    /** Selected combo from the list. Pass null/undefined for create mode. */
    editCombo?: ComboPack | null;
    onCancelEdit?: () => void;
};

export default function AdminComboPacksPanel({
    editCombo = null,
    onCancelEdit,
}: AdminComboPacksPanelProps) {
    // When the List page redirects here, it stores the selected combo in sessionStorage.
    const [sessionEditCombo, setSessionEditCombo] = useState<ComboPack | null>(null);
    const activeEditCombo = sessionEditCombo ?? editCombo;

    // Existing combo list used by the Edit Combo button.
    const [comboList, setComboList] = useState<ComboPack[]>([]);
    const [showComboList, setShowComboList] = useState(false);
    const [comboListLoading, setComboListLoading] = useState(false);
    const [comboListError, setComboListError] = useState("");

    useEffect(() => {
        try {
            const storedCombo = sessionStorage.getItem("editComboPack");
            if (!storedCombo) return;

            const parsedCombo = JSON.parse(storedCombo) as ComboPack;
            if (!parsedCombo?.id) {
                console.error("Invalid combo data in sessionStorage:", parsedCombo);
                sessionStorage.removeItem("editComboPack");
                return;
            }

            setSessionEditCombo(parsedCombo);
            sessionStorage.removeItem("editComboPack");
        } catch (error) {
            console.error("Failed to read edit combo data:", error);
            sessionStorage.removeItem("editComboPack");
        }
    }, []);

    // Use either the optional prop or the combo passed by the List page.
    // PRODUCT STATES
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
    const [notice, setNotice] = useState("");

    const [search, setSearch] = useState("");

    const fetchComboList = async () => {
        try {
            setComboListLoading(true);
            setComboListError("");
            const result = await getAllComboPacks();
            setComboList(result);
        } catch (err) {
            console.error("COMBO LIST FETCH ERROR:", err);
            setComboListError(
                err instanceof Error ? err.message : "Unable to load combo packs."
            );
        } finally {
            setComboListLoading(false);
        }
    };

    const handleToggleComboList = async () => {
        const shouldOpen = !showComboList;
        setShowComboList(shouldOpen);

        if (shouldOpen && comboList.length === 0) {
            await fetchComboList();
        }
    };

    const handleSelectComboForEdit = (combo: ComboPack) => {
        setSessionEditCombo(combo);
        setShowComboList(false);
        setShowCustomerPreview(false);
        showNotice(`\"${combo.name}\" loaded into the form.`);
    };

    const [draggingId, setDraggingId] = useState<string | null>(null);
    const [isOverBasket, setIsOverBasket] = useState(false);

    // COMBO INFORMATION
    const [comboName, setComboName] = useState("");
    const [comboSubtitle, setComboSubtitle] = useState("");
    const [comboDescription, setComboDescription] = useState("");

    const [comboBadge, setComboBadge] = useState<ComboBadge>(
        ComboBadge.BEST_DEAL
    );

    //combo pack active or inactive 
    const [comboStatus, setComboStatus] = useState<ComboPackStatus>(ComboPackStatus.ACTIVE
    )


    const [categories, setCategories] = useState<{ id: string, name: string }[]>([]);
    const [selectedCategoryId, setSelectedCategoryId] = useState("");
    const [categoriesLoading, setCategoriesLoading] = useState(false);

    const [featured, setFeatured] = useState(false);

    // PRICING
    const [pricingMode, setPricingMode] =
        useState<PricingMode>("fixed");

    const [comboPrice, setComboPrice] = useState("");
    const [discountPercentage, setDiscountPercentage] =
        useState("10");


    // AVAILABILITY
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");

    // UI
    const [showCustomerPreview, setShowCustomerPreview] =
        useState(false);


    // SCATTER STYLES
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

    // FETCH PRODUCTS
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

    // EDIT MODE: populate every field and restore the selected products.
    useEffect(() => {
        if (!activeEditCombo) return;

        setComboName(activeEditCombo.name ?? "");
        setComboSubtitle(activeEditCombo.subtitle ?? "");
        setComboDescription(activeEditCombo.description ?? "");
        setSelectedCategoryId(activeEditCombo.categoryId ?? (activeEditCombo as ComboPack & { categroy?: string }).categroy ?? "");
        setComboBadge((activeEditCombo.badge as ComboBadge) || ComboBadge.BEST_DEAL);
        setComboStatus((activeEditCombo.comboStatus as ComboPackStatus) || ComboPackStatus.ACTIVE);
        setFeatured(Boolean(activeEditCombo.featured));

        const savedPricing = activeEditCombo.pricing;
        const savedMode: PricingMode =
            savedPricing?.mode === "percentage" ? "percentage" : "fixed";

        setPricingMode(savedMode);
        setComboPrice(
            savedPricing?.comboPrice !== undefined && savedPricing?.comboPrice !== null
                ? String(savedPricing.comboPrice)
                : ""
        );
        setDiscountPercentage(
            savedPricing?.discountPercentage !== undefined &&
                savedPricing?.discountPercentage !== null
                ? String(savedPricing.discountPercentage)
                : "10"
        );

        const toDateInputValue = (value: unknown): string => {
            if (typeof value === "string") return value.slice(0, 10);
            if (value instanceof Date && !Number.isNaN(value.getTime())) {
                return value.toISOString().slice(0, 10);
            }
            if (value && typeof value === "object") {
                const timestampValue = value as {
                    toDate?: () => Date;
                    seconds?: number;
                    _seconds?: number;
                };
                if (typeof timestampValue.toDate === "function") {
                    return timestampValue.toDate().toISOString().slice(0, 10);
                }
                const seconds = timestampValue.seconds ?? timestampValue._seconds;
                if (typeof seconds === "number") {
                    return new Date(seconds * 1000).toISOString().slice(0, 10);
                }
            }
            return "";
        };

        setStartDate(toDateInputValue(activeEditCombo.availability?.startDate));
        setEndDate(toDateInputValue(activeEditCombo.availability?.endDate));

        const savedItems = [...(activeEditCombo.products ?? [])].sort(
            (a, b) => (a.position ?? 0) - (b.position ?? 0)
        );

        let cancelled = false;

        const restoreSelectedProducts = async () => {
            if (!savedItems.length) {
                setComboItems([]);
                return;
            }

            try {
                setLoading(true);
                setError("");

                const requiredIds = new Set(savedItems.map((item) => item.productId));
                const foundProducts = new Map<string, Product>();

                // Search product pages until every product saved in this combo is found.
                const firstPage = await getPaginatedProducts(1, PAGE_SIZE, undefined, "all");
                for (const product of firstPage.products) {
                    if (requiredIds.has(product.id)) foundProducts.set(product.id, product);
                }

                for (
                    let page = 2;
                    page <= firstPage.totalPages && foundProducts.size < requiredIds.size;
                    page += 1
                ) {
                    const response = await getPaginatedProducts(page, PAGE_SIZE, undefined, "all");
                    for (const product of response.products) {
                        if (requiredIds.has(product.id)) foundProducts.set(product.id, product);
                    }
                }

                if (cancelled) return;

                const restoredItems: ComboItem[] = savedItems
                    .map((savedItem) => {
                        const product = foundProducts.get(savedItem.productId);
                        if (!product) {
                            console.warn("Combo edit: product not found:", savedItem.productId);
                            return null;
                        }

                        return {
                            product,
                            quantity: Math.max(1, Number(savedItem.quantity) || 1),
                        };
                    })
                    .filter((item): item is ComboItem => item !== null);

                setComboItems(restoredItems);

                if (restoredItems.length !== savedItems.length) {
                    setNotice("Some saved products could not be loaded. Please check the selected products.");
                }
            } catch (err) {
                console.error("Failed to restore combo products:", err);
                if (!cancelled) {
                    setComboItems([]);
                    setNotice("Could not load the products saved in this combo.");
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        };

        restoreSelectedProducts();

        return () => {
            cancelled = true;
        };
    }, [activeEditCombo]);

    // CALCULATIONS
    const totalQuantity = useMemo(
        () =>
            comboItems.reduce(
                (total, item) => total + item.quantity,
                0
            ),
        [comboItems]
    );

    const totalRegularPrice = useMemo(
        () =>
            comboItems.reduce(
                (total, item) =>
                    total +
                    getProductPrice(item.product) * item.quantity,
                0
            ),
        [comboItems]
    );

    const uniqueProducts = comboItems.length;

    const selectedIds = useMemo(
        () => new Set(comboItems.map((item) => item.product.id)),
        [comboItems]
    );

    const finalComboPrice = useMemo(() => {
        if (pricingMode === "fixed") {
            return Math.max(0, Number(comboPrice) || 0);
        }

        const percentage = Math.min(
            100,
            Math.max(0, Number(discountPercentage) || 0)
        );

        return (
            totalRegularPrice -
            (totalRegularPrice * percentage) / 100
        );
    }, [
        pricingMode,
        comboPrice,
        discountPercentage,
        totalRegularPrice,
    ]);

    const totalSavings = Math.max(
        0,
        totalRegularPrice - finalComboPrice
    );

    const savingsPercentage =
        totalRegularPrice > 0
            ? (totalSavings / totalRegularPrice) * 100
            : 0;

    const availableComboStock = useMemo(() => {
        if (comboItems.length === 0) return 0;

        return Math.min(
            ...comboItems.map((item) =>
                Math.floor(
                    getProductStock(item.product) /
                    item.quantity
                )
            )
        );
    }, [comboItems]);

    const visibleProducts = useMemo(() => {
        const term = search.trim().toLowerCase();

        if (!term) return products;

        return products.filter((product) => {
            const data = product as ProductDetails;

            return (
                product.name.toLowerCase().includes(term)
            );
        });
    }, [products, search]);

    // NOTIFICATION
    const showNotice = (message: string) => {
        setNotice(message);

        setTimeout(() => {
            setNotice("");
        }, 3000);
    };

    // PRODUCT SELECTION
    const addProduct = useCallback((product: Product) => {
        const stock = getProductStock(product);

        if (stock <= 0) {
            setNotice("This product is out of stock.");
            return;
        }

        setComboItems((previous) => {
            const existing = previous.find(
                (item) => item.product.id === product.id
            );

            if (existing) {
                if (existing.quantity >= stock) {
                    return previous;
                }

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

    const increaseQuantity = (id: string) => {
        setComboItems((previous) =>
            previous.map((item) => {
                if (item.product.id !== id) return item;

                const stock = getProductStock(item.product);

                if (item.quantity >= stock) {
                    return item;
                }

                return {
                    ...item,
                    quantity: item.quantity + 1,
                };
            })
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
        showNotice("All products removed.");
    };

    // DRAG AND DROP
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

    // VALIDATION

    const validateCombo = () => {
        if (!comboName.trim()) {
            showNotice("Please enter a combo name.");
            return false;
        }

        if (!comboSubtitle.trim()) {
            showNotice("Please enter a combo subtitle.");
            return false;
        }


        if (!comboStatus) {
            showNotice("Please select combo status.");
            return false;
        }

        if (comboItems.length === 0) {
            showNotice("Please select at least one product.");
            return false;
        }

        if (!startDate) {
            showNotice("Please select offer start date.");
            return false;
        }

        if (!endDate) {
            showNotice("Please select offer end date.");
            return false;
        }

        if (totalRegularPrice <= 0) {
            showNotice("Selected products have invalid prices.");
            return false;
        }

        if (pricingMode === "fixed") {
            if (
                !comboPrice.trim() ||
                !Number.isFinite(Number(comboPrice)) ||
                Number(comboPrice) <= 0
            ) {
                showNotice("Please enter a valid combo price.");
                return false;
            }

            if (Number(comboPrice) > totalRegularPrice) {
                showNotice(
                    "Combo price cannot be greater than the original price."
                );
                return false;
            }
        }

        if (pricingMode === "percentage") {
            const discount = Number(discountPercentage);

            if (
                !Number.isFinite(discount) ||
                discount <= 0 ||
                discount > 100
            ) {
                showNotice("Discount must be between 1 and 100%.");
                return false;
            }
        }

        if (availableComboStock <= 0) {
            showNotice("Not enough stock to create this combo.");
            return false;
        }

        if (endDate < startDate) {
            showNotice("End date cannot be before start date.");
            return false;
        }

        return true;
    };

    // CREATE / EDIT COMBO - FIRESTORE
    const handleCreateCombo = async () => {
        if (!validateCombo()) return;

        const comboData = {
            name: comboName.trim(),
            subtitle: comboSubtitle.trim(),
            description: comboDescription.trim(),

            categoryId: selectedCategoryId,
            comboStatus,
            badge: comboBadge,
            featured,

            products: comboItems.map((item, index) => ({
                productId: item.product.id,
                quantity: item.quantity,
                position: index + 1,
            })),

            pricing: {
                mode: pricingMode,
                currency: "BDT" as const,
                regularPrice: totalRegularPrice,
                discountPercentage:
                    pricingMode === "percentage"
                        ? Math.ceil(Number(discountPercentage))
                        : Math.ceil(savingsPercentage),
                comboPrice: finalComboPrice,
                totalSavings: Math.ceil(totalSavings),
                savingsPercentage: Math.ceil(savingsPercentage),
            },

            availability: {
                startDate,
                endDate,
            },
        };

        try {
            if (activeEditCombo?.id) {
                await updateComboPack(activeEditCombo.id, comboData);

                console.log("EDIT COMBO PACK DATA:", comboData);

                showNotice("Combo Pack updated successfully!");
            } else {
                const createdComboId = await createComboPack(comboData);

                console.log("CREATE COMBO PACK DATA:", {
                    id: createdComboId,
                    ...comboData,
                });

                showNotice("Combo Pack created successfully!");
            }
        } catch (error) {
            console.error("COMBO PACK SAVE ERROR:", error);

            showNotice(
                error instanceof Error
                    ? error.message
                    : "Something went wrong!"
            );
        }
    };


    // PRODUCT CARD
    const renderProduct = (product: Product) => {
        const scatter = scatterStyles[product.id] ?? {
            rotation: 0,
            offsetX: 0,
            offsetY: 0,
        };

        const selected = selectedIds.has(product.id);
        const dragging = draggingId === product.id;

        const stock = getProductStock(product);
        const price = getProductPrice(product);

        const selectedQuantity = comboItems.find(
            (item) => item.product.id === product.id
        )?.quantity ?? 0;

        const cardStyle = {
            "--card-rotation": `${scatter.rotation}deg`,
            "--card-x": `${scatter.offsetX}px`,
            "--card-y": `${scatter.offsetY}px`,
        } as CSSProperties;

        return (
            <div
                key={product.id}
                draggable={stock > 0}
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
                    group relative cursor-pointer select-none
                    rotate-[var(--card-rotation)]
                    translate-x-[var(--card-x)]
                    translate-y-[var(--card-y)]
                    transition-all duration-500
                    hover:z-30 hover:rotate-0 hover:-translate-y-2
                    hover:scale-[1.04]
                    ${dragging ? "scale-90 opacity-30" : ""}
                    ${stock <= 0 ? "cursor-not-allowed opacity-50" : ""}
                `}
            >
                <div className="absolute -top-2 left-1/2 z-20 h-4 w-12 -translate-x-1/2 -rotate-2 rounded-sm bg-[#dfe5cf]/90" />

                <div
                    className={`
                        overflow-hidden rounded-[22px] border
                        bg-[#fffdf6] p-2 pb-2
                        transition-all duration-300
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
                                className="object-cover transition-transform duration-700 group-hover:scale-110"
                            />
                        ) : (
                            <div className="flex h-full items-center justify-center">
                                <ShoppingBag
                                    className="text-[#b7a16e]"
                                    size={36}
                                />
                            </div>
                        )}

                        {selected && (
                            <div className="absolute left-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-[#84916a] text-white">
                                <Check size={15} strokeWidth={3} />
                            </div>
                        )}

                        {stock <= 0 && (
                            <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                                <span className="rounded-full bg-white px-3 py-1 text-[10px] font-bold text-red-600">
                                    Out of Stock
                                </span>
                            </div>
                        )}

                        <div className="absolute bottom-2 right-2 rounded-full bg-white/95 px-2 py-1 text-[10px] font-bold text-[#364438]">
                            <GripVertical size={12} className="inline" />
                            {" "}Drag
                        </div>
                    </div>

                    <p className="line-clamp-2 min-h-[38px] px-1 pt-2 text-xs font-semibold leading-[18px] text-[#364438]">
                        {product.name}
                    </p>

                    <div className="flex items-center justify-between px-1 pt-1">
                        <span className="text-sm font-extrabold text-[#84916a]">
                            {formatPrice(price)}
                        </span>

                        <span className="text-[10px] text-[#929584]">
                            Stock: {stock}
                        </span>
                    </div>
                </div>

                {selected && (
                    <span className="absolute -right-2 -top-2 z-30 flex h-7 min-w-7 items-center justify-center rounded-full bg-[#b7a16e] px-2 text-xs font-extrabold text-white">
                        ×{selectedQuantity}
                    </span>
                )}
            </div>
        );
    };

    // PEEK ITEMS
    const peekItems = comboItems.slice(-MAX_PEEK);
    const hiddenCount = comboItems.length - peekItems.length;



    useEffect(() => {
        const loadCategories = async () => {
            try {
                setCategoriesLoading(true);

                const data = await getAllCategories();
                setCategories(data);
            } catch (error) {
                console.error("Failed to load categories:", error);
            } finally {
                setCategoriesLoading(false);
            }
        };

        loadCategories();
    }, []);


    return (
        <div className="relative min-h-screen overflow-hidden bg-[#f7f2e7] px-3 py-6 sm:px-6 lg:px-8 lg:py-8">

            <style>{`
                @keyframes pop {
                    0% { transform: scale(.4); opacity: 0; }
                    70% { transform: scale(1.18); opacity: 1; }
                    100% { transform: scale(1); }
                }
                @keyframes floaty {
                    0%,100% { transform: translateY(0); }
                    50% { transform: translateY(-7px); }
                }
                @keyframes fadeUp {
                    0% { transform: translateY(14px); opacity: 0; }
                    100% { transform: translateY(0); opacity: 1; }
                }
            `}</style>

            <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-[#dce3cb]/60 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-[#e8ddc3]/70 blur-3xl" />

            <div className="relative mx-auto max-w-[1550px]">

                {/* HEADER */}

                <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">

                    <div>
                        <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.22em] text-[#84916a]">
                            Pritizen Collection
                        </p>

                        <h1 className="text-3xl font-black tracking-tight text-[#364438] sm:text-4xl">
                            {activeEditCombo ? "Edit Combo" : "Combo Pack"}{" "}
                            <span className="text-[#84916a]">
                                Builder
                            </span>
                        </h1>

                        <p className="mt-3 text-sm text-[#858878]">
                            Build attractive product bundles and exclusive deals.
                        </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div className="min-w-[120px] rounded-2xl border border-[#e8e2d3] bg-[#fffaf0] px-5 py-3">
                            <div className="flex items-center gap-2">
                                <Layers3 size={15} className="text-[#84916a]" />
                                <p className="text-[10px] font-bold uppercase text-[#969786]">
                                    Products
                                </p>
                            </div>
                            <p className="mt-2 text-2xl font-extrabold text-[#364438]">
                                {uniqueProducts}
                            </p>
                        </div>

                        <div className="min-w-[120px] rounded-2xl border border-[#e8e2d3] bg-[#fffaf0] px-5 py-3">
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

                {/* EDIT EXISTING COMBO PACKS */}
                <section className="mb-6 rounded-3xl border border-[#e8e2d3] bg-[#fffaf0] p-4 sm:p-5">
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                        <div>
                            <h2 className="text-sm font-bold text-[#364438]">Edit an Existing Combo</h2>
                            <p className="mt-1 text-xs text-[#929584]">
                                Load a saved combo into this builder, make changes, and preview the updated data.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={handleToggleComboList}
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#84916a] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#364438]"
                        >
                            <Pencil size={16} />
                            {showComboList ? "Hide Combo List" : "Edit Combo"}
                            <ChevronDown size={16} className={`transition-transform ${showComboList ? "rotate-180" : ""}`} />
                        </button>
                    </div>

                    {showComboList && (
                        <div className="mt-5 border-t border-[#e8e2d3] pt-5">
                            {comboListLoading ? (
                                <div className="flex items-center justify-center gap-3 py-8 text-sm text-[#929584]">
                                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-[#dfe5cf] border-t-[#84916a]" />
                                    Loading combo packs...
                                </div>
                            ) : comboListError ? (
                                <div className="flex flex-col items-start gap-3 py-4">
                                    <p className="text-sm text-red-600">{comboListError}</p>
                                    <button type="button" onClick={fetchComboList} className="rounded-lg bg-[#84916a] px-4 py-2 text-xs font-bold text-white">
                                        Try Again
                                    </button>
                                </div>
                            ) : comboList.length === 0 ? (
                                <p className="py-8 text-center text-sm text-[#929584]">No combo packs found.</p>
                            ) : (
                                <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
                                    {comboList.map((combo) => (
                                        <div key={combo.id} className="flex min-w-0 items-center justify-between gap-3 rounded-2xl border border-[#e8e2d3] bg-[#fffdf6] p-4">
                                            <div className="min-w-0 flex-1">
                                                <p className="truncate text-sm font-bold text-[#364438]">{combo.name || "Untitled Combo"}</p>
                                                <p className="mt-1 line-clamp-1 text-xs text-[#929584]">{combo.subtitle || "No subtitle"}</p>
                                                <div className="mt-2 flex flex-wrap items-center gap-2 text-[10px] font-semibold text-[#364438]">
                                                    <span>{combo.products?.length ?? 0} products</span>
                                                    <span>•</span>
                                                    <span>{combo.comboStatus || "Unknown status"}</span>
                                                    <span>•</span>
                                                    <span>{formatPrice(Number(combo.pricing?.comboPrice ?? 0))}</span>
                                                </div>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => handleSelectComboForEdit(combo)}
                                                className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#e9eddf] px-3 py-2.5 text-xs font-bold text-[#364438] transition hover:bg-[#dfe5cf]"
                                            >
                                                <Pencil size={14} />
                                                Edit
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                </section>

                {/* NOTIFICATION */}

                {notice && (
                    <div className="fixed right-5 top-5 z-[100] flex max-w-[90vw] items-center gap-3 rounded-2xl border border-[#dfe5cf] bg-[#fffaf0] px-5 py-4 text-sm font-semibold text-[#364438]">
                        <Info size={18} className="shrink-0 text-[#84916a]" />
                        {notice}
                        <button
                            type="button"
                            onClick={() => setNotice("")}
                        >
                            <X size={16} />
                        </button>
                    </div>
                )}

                {/* BASIC INFORMATION */}


                <section className="mb-6 w-full rounded-3xl border border-[#e8e2d3] bg-[#fffaf0] p-4 shadow-sm sm:p-6 lg:p-7">

                    {/* Header */}
                    <div className="mb-7 flex items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#e9eddf] text-[#84916a]">
                            <PackagePlus size={22} />
                        </div>

                        <div className="min-w-0">
                            <h2 className="text-base font-bold text-[#364438] sm:text-lg">
                                Combo Information
                            </h2>
                            <p className="mt-0.5 text-xs text-[#929584] sm:text-sm">
                                {activeEditCombo
                                    ? "Update the existing combo details and selected products."
                                    : "Add details and organize your combo pack."}
                            </p>
                        </div>
                    </div>

                    <div className="space-y-6">

                        {/* Name & Subtitle */}
                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                            <div className="min-w-0">
                                <label className={labelClass}>
                                    Combo Name <span className="text-red-500">*</span>
                                </label>

                                <input
                                    value={comboName}
                                    onChange={(e) => setComboName(e.target.value)}
                                    placeholder="e.g. Premium Beauty Combo"
                                    className={`${inputClass} w-full`}
                                    maxLength={100}
                                />
                            </div>

                            <div className="min-w-0">
                                <label className={labelClass}>
                                    Subtitle
                                </label>

                                <input
                                    value={comboSubtitle}
                                    onChange={(e) => setComboSubtitle(e.target.value)}
                                    placeholder="A perfect collection for special moments"
                                    className={`${inputClass} w-full`}
                                    maxLength={150}
                                />
                            </div>

                        </div>

                        {/* Category, Badge & Status */}
                        <div className="grid w-full grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">

                            {/* Category */}
                            <div className="min-w-0">
                                <label className={labelClass}>
                                    Combo Category
                                </label>

                                <select
                                    value={selectedCategoryId}
                                    onChange={(e) => setSelectedCategoryId(e.target.value)}
                                    className={`${inputClass} w-full`}
                                    disabled={categoriesLoading}

                                >
                                    <option value="">
                                        {categoriesLoading
                                            ? "Loading categories..."
                                            : "Select Category"}
                                    </option>

                                    {categories.map((category) => (
                                        <option key={category.id} value={category.id}>
                                            {category.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Badge */}
                            <div className="min-w-0">
                                <label className={labelClass}>
                                    Combo Badge
                                </label>

                                <select
                                    value={comboBadge}
                                    onChange={(e) =>
                                        setComboBadge(e.target.value as ComboBadge)
                                    }
                                    className={`${inputClass} w-full`}
                                >
                                    {Object.values(ComboBadge).map((badge) => (
                                        <option key={badge} value={badge}>
                                            {badge}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Status */}
                            <div className="min-w-0 sm:col-span-2 lg:col-span-1">
                                <label className={labelClass}>
                                    Combo Status
                                </label>

                                <select
                                    value={comboStatus}
                                    onChange={(e) =>
                                        setComboStatus(e.target.value as ComboPackStatus)
                                    }
                                    className={`${inputClass} w-full`}
                                >
                                    {Object.values(ComboPackStatus).map((status) => (
                                        <option key={status} value={status}>
                                            {status === ComboPackStatus.ACTIVE
                                                ? "Active"
                                                : "Inactive"}
                                        </option>
                                    ))}
                                </select>
                            </div>

                        </div>

                        {/* Description */}
                        <div>
                            <div className="mb-2 flex items-center justify-between gap-2">
                                <label className={labelClass}>
                                    Description
                                </label>

                                <span className="text-[11px] tabular-nums text-[#929584]">
                                    {comboDescription.length}/1000
                                </span>
                            </div>

                            <textarea
                                value={comboDescription}
                                onChange={(e) => setComboDescription(e.target.value)}
                                placeholder="Describe what makes this combo special..."
                                rows={4}
                                maxLength={1000}
                                className={`${inputClass} w-full resize-y`}
                            />
                        </div>

                        {/* Featured Combo */}
                        <label className="group flex cursor-pointer items-center gap-3 rounded-2xl border border-[#e8e2d3] bg-[#f8f8f0] p-4 transition-all duration-200 hover:border-[#c5cdb3] hover:bg-[#f4f5eb] sm:p-5">

                            <input
                                type="checkbox"
                                checked={featured}
                                onChange={(e) => setFeatured(e.target.checked)}
                                className="h-5 w-5 shrink-0 cursor-pointer accent-[#84916a]"
                            />

                            <div className="min-w-0 flex-1">
                                <p className="text-sm font-bold text-[#364438]">
                                    Featured Combo
                                </p>

                                <p className="mt-0.5 text-xs leading-relaxed text-[#929584]">
                                    Highlight this combo on the homepage.
                                </p>
                            </div>

                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#e9eddf] text-[#84916a] transition-transform duration-200 group-hover:scale-105">
                                <Sparkles size={19} />
                            </div>

                        </label>

                    </div>
                </section>

                {/* MAIN LAYOUT */}

                <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_430px]">

                    {/* LEFT: PRODUCTS */}

                    <section className="overflow-hidden rounded-[32px] border border-[#e8e2d3] bg-[#fffaf0]">

                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eee9dc] px-6 py-5">

                            <div>
                                <h2 className="text-base font-bold text-[#364438]">
                                    Available Products
                                </h2>
                                <p className="mt-1 text-xs text-[#969786]">
                                    {totalProducts} products available
                                </p>
                            </div>

                            <div className="flex items-center gap-2 rounded-full border border-[#dfe5cf] bg-[#eef1e4] px-4 py-2 text-xs font-semibold text-[#364438]">
                                <MousePointer2 size={14} />
                                Drag or click to add
                            </div>
                        </div>

                        {/* Search */}

                        <div className="border-b border-[#eee9dc] px-5 py-4">
                            <div className="relative">
                                <Search
                                    size={17}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#929584]"
                                />

                                <input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search product by name or ..."
                                    className={`${inputClass} pl-11`}
                                />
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
                                    <p className="text-sm text-red-600">
                                        {error}
                                    </p>
                                    <button
                                        type="button"
                                        onClick={() => fetchProducts(currentPage)}
                                        className="rounded-xl bg-[#84916a] px-5 py-2.5 text-sm font-semibold text-white"
                                    >
                                        Retry
                                    </button>
                                </div>
                            ) : visibleProducts.length === 0 ? (
                                <div className="flex min-h-[400px] flex-col items-center justify-center gap-3">
                                    <ShoppingBag size={48} className="text-[#c8c3b3]" />
                                    <p className="text-sm font-semibold text-[#929584]">
                                        No products found.
                                    </p>
                                </div>
                            ) : (
                                <>
                                    <div className="relative z-10 grid grid-cols-2 gap-x-5 gap-y-9 sm:grid-cols-3 md:grid-cols-4 2xl:grid-cols-5">
                                        {visibleProducts.map(renderProduct)}
                                    </div>

                                    {!search.trim() && (
                                        <div className="relative z-10 mt-14 flex flex-wrap items-center justify-between gap-3 border-t border-[#e9e4d7] pt-5">

                                            <p className="text-xs text-[#929584]">
                                                Page{" "}
                                                <span className="font-bold text-[#364438]">
                                                    {currentPage}
                                                </span>{" "}
                                                of {totalPages}
                                            </p>

                                            <div className="flex items-center gap-2">
                                                <button
                                                    type="button"
                                                    disabled={currentPage <= 1 || loading}
                                                    onClick={() => fetchProducts(currentPage - 1)}
                                                    className="flex h-10 w-10 items-center justify-center rounded-full border border-[#e5e1d5] bg-[#fffaf0] text-[#364438] disabled:opacity-40"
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
                                                    className="flex h-10 w-10 items-center justify-center rounded-full border border-[#e5e1d5] bg-[#fffaf0] text-[#364438] disabled:opacity-40"
                                                >
                                                    <ChevronRight size={18} />
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                    </section>

                    {/* RIGHT: BASKET */}

                    <section className="overflow-hidden rounded-[32px] border border-[#e8e2d3] bg-[#fffaf0] xl:sticky xl:top-5">

                        <div className="flex items-center justify-between px-6 py-5">

                            <div className="flex items-center gap-3">
                                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e9eddf] text-[#84916a]">
                                    <ShoppingBasket size={25} />
                                </div>

                                <div>
                                    <h2 className="font-bold text-[#364438]">
                                        My Combo Basket
                                    </h2>
                                    <p className="text-xs text-[#929584]">
                                        {uniqueProducts} unique products
                                    </p>
                                </div>
                            </div>

                            {comboItems.length > 0 && (
                                <button
                                    type="button"
                                    onClick={clearBasket}
                                    title="Empty basket"
                                    className="flex h-10 w-10 items-center justify-center rounded-full text-[#929584] hover:bg-red-50 hover:text-red-500"
                                >
                                    <RotateCcw size={17} />
                                </button>
                            )}
                        </div>

                        <div className="px-4 pb-5 sm:px-5">

                            {/* BASKET */}

                            <div
                                onDragOver={handleDragOver}
                                onDragLeave={handleDragLeave}
                                onDrop={handleDrop}
                                className={`
                                    relative overflow-hidden rounded-3xl border px-4 pb-6 pt-8
                                    transition-all duration-500
                                    ${isOverBasket
                                        ? "border-2 border-[#84916a] bg-[#e9eddf]"
                                        : "border-2 border-[#e6dfca] bg-[#f4efe0]"
                                    }
                                `}
                            >
                                <div className="relative mx-auto w-full max-w-[330px]">

                                    <div className="absolute left-[14%] right-[14%] top-0 h-44 rounded-t-[999px] border-[8px] border-b-0 border-[#a88f5e]" />

                                    <div className="relative z-10 flex min-h-[112px] items-end justify-center px-6">

                                        {comboItems.length === 0 ? (
                                            <div className="mb-3 flex flex-col items-center text-center">
                                                <Sparkles size={26} className="animate-[floaty_3s_ease-in-out_infinite] text-[#b7a16e]" />
                                            </div>
                                        ) : (
                                            <div className="flex items-end justify-center -space-x-3">
                                                {hiddenCount > 0 && (
                                                    <div className="mb-1 flex h-12 w-12 items-center justify-center rounded-full border-[3px] border-[#fffaf0] bg-[#b7a16e] text-xs font-extrabold text-white">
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
                                                        <div className="h-[60px] w-[60px] overflow-hidden rounded-full border-[3px] border-[#fffaf0] bg-[#eee9dc]">
                                                            {item.product.image ? (
                                                                <Image
                                                                    src={item.product.image}
                                                                    alt={item.product.name}
                                                                    width={120}
                                                                    height={120}
                                                                    unoptimized
                                                                    className="h-full w-full object-cover"
                                                                />
                                                            ) : (
                                                                <div className="flex h-full items-center justify-center">
                                                                    <ShoppingBag size={20} />
                                                                </div>
                                                            )}
                                                        </div>

                                                        <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#84916a] px-1 text-[10px] font-extrabold text-white">
                                                            {item.quantity}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    <div className="relative z-20 -mb-2.5 h-9 w-full rounded-full border-[5px] border-[#a88f5e] bg-[#d9c28f]" />

                                    <div
                                        className="relative z-10 h-[150px] w-full overflow-hidden bg-[#e3cf9f]"
                                        style={{
                                            clipPath: "polygon(0 0, 100% 0, 90% 100%, 10% 100%)",
                                        }}
                                    >
                                        <div className="absolute inset-0 bg-[repeating-linear-gradient(0deg,transparent,transparent_17px,#b89a5d_18px,#b89a5d_20px)] opacity-45" />
                                        <div className="absolute inset-0 bg-[repeating-linear-gradient(90deg,transparent,transparent_22px,#a68b5c_23px,#a68b5c_25px)] opacity-30" />

                                        <div className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center rounded-2xl border border-[#e8e2d3] bg-[#fffaf0]/95 px-5 py-2.5 text-center">
                                            <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#84916a]">
                                                {isOverBasket ? "Drop here!" : "Combo"}
                                            </p>
                                            <p className="text-lg font-black text-[#364438]">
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
                                        : "Fine-tune your product quantities below."}
                                </p>
                            </div>

                            {/* SELECTED PRODUCTS */}

                            {comboItems.length > 0 && (
                                <div className="mt-4 max-h-[320px] space-y-2.5 overflow-y-auto pr-1">

                                    {comboItems.map((item, index) => {
                                        const stock = getProductStock(item.product);
                                        const unitPrice = getProductPrice(item.product);

                                        return (
                                            <div
                                                key={item.product.id}
                                                className="group flex items-center gap-3 rounded-2xl border border-[#e8e2d3] bg-[#fffdf6] p-2 pr-3 transition hover:border-[#b9c3a2]"
                                            >
                                                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-[#eee9dc]">
                                                    {item.product.image ? (
                                                        <Image
                                                            src={item.product.image}
                                                            alt={item.product.name}
                                                            width={100}
                                                            height={100}
                                                            unoptimized
                                                            className="h-full w-full object-cover"
                                                        />
                                                    ) : (
                                                        <div className="flex h-full items-center justify-center">
                                                            <ShoppingBag size={18} />
                                                        </div>
                                                    )}

                                                    <span className="absolute bottom-1 left-1 rounded-md bg-[#84916a] px-1.5 py-0.5 text-[9px] font-bold text-white">
                                                        #{index + 1}
                                                    </span>
                                                </div>

                                                <div className="min-w-0 flex-1">
                                                    <p className="line-clamp-2 text-xs font-bold leading-4 text-[#364438]">
                                                        {item.product.name}
                                                    </p>

                                                    <p className="mt-1 text-[10px] text-[#84916a]">
                                                        {formatPrice(unitPrice)} × {item.quantity}
                                                    </p>

                                                    <p className="mt-0.5 text-[11px] font-bold text-[#364438]">
                                                        {formatPrice(unitPrice * item.quantity)}
                                                    </p>

                                                    <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-[#edf0e5] p-1">
                                                        <button
                                                            type="button"
                                                            onClick={() => decreaseQuantity(item.product.id)}
                                                            aria-label="Decrease quantity"
                                                            className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#364438]"
                                                        >
                                                            <Minus size={12} />
                                                        </button>

                                                        <span className="w-7 text-center text-sm font-extrabold text-[#364438]">
                                                            {item.quantity}
                                                        </span>

                                                        <button
                                                            type="button"
                                                            disabled={item.quantity >= stock}
                                                            onClick={() => increaseQuantity(item.product.id)}
                                                            aria-label="Increase quantity"
                                                            className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#364438] disabled:opacity-30"
                                                        >
                                                            <Plus size={12} />
                                                        </button>
                                                    </div>
                                                </div>

                                                <button
                                                    type="button"
                                                    onClick={() => removeProduct(item.product.id)}
                                                    aria-label="Remove product"
                                                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#b0b0a2] hover:bg-red-50 hover:text-red-500"
                                                >
                                                    <X size={15} />
                                                </button>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}

                            {/* PRICE SUMMARY */}

                            <div className="mt-4 rounded-2xl border border-[#e9e4d7] bg-[#f7f5eb] p-4">

                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-[#929584]">
                                        Unique Products
                                    </span>
                                    <span className="font-bold text-[#364438]">
                                        {uniqueProducts}
                                    </span>
                                </div>

                                <div className="mt-3 flex items-center justify-between text-sm">
                                    <span className="text-[#929584]">
                                        Total Quantity
                                    </span>
                                    <span className="font-bold text-[#84916a]">
                                        {totalQuantity}
                                    </span>
                                </div>

                                <div className="mt-3 flex items-center justify-between text-sm">
                                    <span className="text-[#929584]">
                                        Product Total
                                    </span>
                                    <span className="font-bold text-[#364438]">
                                        {formatPrice(totalRegularPrice)}
                                    </span>
                                </div>

                                <div className="mt-3 flex items-center justify-between text-sm">
                                    <span className="text-[#929584]">
                                        Available Combos
                                    </span>
                                    <span className="font-bold text-[#364438]">
                                        {availableComboStock}
                                    </span>
                                </div>

                                <div className="mt-4 border-t border-[#e5e0d2] pt-3">
                                    <div className="flex items-center gap-2 text-[11px] text-[#929584]">
                                        <Sparkles size={15} className="text-[#b7a16e]" />
                                        Your combo is looking great!
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>
                </div>

                {/* PRICING SECTION */}

                <section className="mt-6 rounded-[28px] border border-[#e8e2d3] bg-[#fffaf0] p-5 sm:p-7">

                    <div className="mb-5 flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f0ead9] text-[#b7a16e]">
                            <Tag size={22} />
                        </div>

                        <div>
                            <h2 className="font-bold text-[#364438]">
                                Pricing & Discount
                            </h2>
                            <p className="text-xs text-[#929584]">
                                Set your combo offer price.
                            </p>
                        </div>
                    </div>

                    <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2">

                        <button
                            type="button"
                            onClick={() => setPricingMode("fixed")}
                            className={`rounded-2xl border p-4 text-left transition ${pricingMode === "fixed"
                                ? "border-[#84916a] bg-[#eef1e4] ring-2 ring-[#84916a]/10"
                                : "border-[#e8e2d3] bg-[#fffdf6]"
                                }`}
                        >
                            <Package size={21} className="mb-2 text-[#84916a]" />
                            <p className="text-sm font-bold text-[#364438]">
                                Fixed Combo Price
                            </p>
                            <p className="mt-1 text-xs text-[#929584]">
                                Set a special selling price.
                            </p>
                        </button>

                        <button
                            type="button"
                            onClick={() => setPricingMode("percentage")}
                            className={`rounded-2xl border p-4 text-left transition ${pricingMode === "percentage"
                                ? "border-[#84916a] bg-[#eef1e4] ring-2 ring-[#84916a]/10"
                                : "border-[#e8e2d3] bg-[#fffdf6]"
                                }`}
                        >
                            <Percent size={21} className="mb-2 text-[#b7a16e]" />
                            <p className="text-sm font-bold text-[#364438]">
                                Percentage Discount
                            </p>
                            <p className="mt-1 text-xs text-[#929584]">
                                Automatically calculate discount.
                            </p>
                        </button>
                    </div>

                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                        <div>
                            <label className={labelClass}>
                                Total Product Value
                            </label>

                            <div className="relative">
                                <input
                                    value={formatPrice(totalRegularPrice)}
                                    readOnly
                                    className={`${inputClass} bg-[#f4f5eb] font-bold`}
                                />
                            </div>
                        </div>

                        {pricingMode === "fixed" ? (
                            <div>
                                <label className={labelClass}>
                                    Combo Selling Price *
                                </label>

                                <input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={comboPrice}
                                    onChange={(e) => setComboPrice(e.target.value)}
                                    placeholder="Enter combo price"
                                    className={inputClass}
                                />
                            </div>
                        ) : (
                            <div>
                                <label className={labelClass}>
                                    Discount Percentage *
                                </label>

                                <div className="relative">
                                    <input
                                        type="number"
                                        min="1"
                                        max="100"
                                        value={discountPercentage}
                                        onChange={(e) => setDiscountPercentage(e.target.value)}
                                        className={`${inputClass} pr-12`}
                                    />
                                    <Percent
                                        size={17}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-[#84916a]"
                                    />
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="mt-6 rounded-2xl border border-[#dfe5cf] bg-[#eef1e4] p-5">

                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">

                            <div>
                                <p className="text-xs text-[#929584]">
                                    Original Price
                                </p>
                                <p className="mt-1 text-xl font-bold text-[#364438]">
                                    {formatPrice(totalRegularPrice)}
                                </p>
                            </div>

                            <div>
                                <p className="text-xs text-[#929584]">
                                    Combo Price
                                </p>
                                <p className="mt-1 text-xl font-black text-[#84916a]">
                                    {formatPrice(finalComboPrice)}
                                </p>
                            </div>

                            <div>
                                <p className="text-xs text-[#929584]">
                                    Customer Saves
                                </p>
                                <p className="mt-1 text-xl font-black text-[#b7a16e]">
                                    {formatPrice(totalSavings)}
                                </p>
                                <p className="mt-1 text-[11px] font-bold text-[#364438]">
                                    {savingsPercentage.toFixed(1)}% OFF
                                </p>
                            </div>

                        </div>
                    </div>
                </section>

                {/* AVAILABILITY SECTION */}

                <section className="mt-6 rounded-[28px] border border-[#e8e2d3] bg-[#fffaf0] p-5 sm:p-7">

                    <div className="mb-5 flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#e9eddf] text-[#84916a]">
                            <CalendarDays size={22} />
                        </div>

                        <div>
                            <h2 className="font-bold text-[#364438]">
                                Availability
                            </h2>
                            <p className="text-xs text-[#929584]">
                                Manage your combo offer duration.
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                        <div>
                            <label className={labelClass}>
                                Offer Start Date
                            </label>
                            <input
                                type="date"
                                value={startDate}
                                required
                                onChange={(e) => setStartDate(e.target.value)}
                                className={inputClass}
                            />
                        </div>

                        <div>
                            <label className={labelClass}>
                                Offer End Date
                            </label>
                            <input
                                type="date"
                                min={startDate || undefined}
                                value={endDate}
                                required
                                onChange={(e) => setEndDate(e.target.value)}
                                className={inputClass}
                            />
                        </div>
                    </div>

                    <div className="mt-5 flex items-start gap-3 rounded-xl bg-[#f4f5eb] p-4">
                        <Truck size={20} className="mt-0.5 shrink-0 text-[#84916a]" />

                        <div>
                            <p className="text-sm font-bold text-[#364438]">
                                Shared Product Inventory
                            </p>
                            <p className="mt-1 text-xs leading-5 text-[#929584]">
                                Combo availability is calculated from the selected products&#39; existing stock. When implementing checkout, each individual product&#39;s stock must be deducted.
                            </p>
                        </div>
                    </div>
                </section>

                {/* CUSTOMER PREVIEW */}

                <section className="mt-6 overflow-hidden rounded-[28px] border border-[#e8e2d3] bg-[#fffaf0]">

                    <div className="flex flex-wrap items-center justify-between gap-3 p-5 sm:p-7">

                        <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f0ead9] text-[#b7a16e]">
                                <Eye size={22} />
                            </div>

                            <div>
                                <h2 className="font-bold text-[#364438]">
                                    Customer Preview
                                </h2>
                                <p className="text-xs text-[#929584]">
                                    See how customers will view your combo.
                                </p>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={() => setShowCustomerPreview((previous) => !previous)}
                            className="rounded-xl bg-[#84916a] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#364438]"
                        >
                            {showCustomerPreview ? "Hide Preview" : "Show Preview"}
                        </button>
                    </div>

                    {showCustomerPreview && (
                        <div className="border-t border-[#eee9dc] bg-[#f7f5eb] p-5 sm:p-7">

                            <div className="mx-auto max-w-[850px] overflow-hidden rounded-3xl border border-[#e8e2d3] bg-[#fffdf6]">

                                <div className="grid grid-cols-1 sm:grid-cols-2">

                                    <div className="relative flex min-h-[260px] items-center justify-center bg-[#eee9dc] p-6">
                                        {comboItems[0]?.product.image ? (
                                            <Image
                                                src={comboItems[0].product.image}
                                                alt={comboName || "Combo"}
                                                fill
                                                unoptimized
                                                className="object-cover"
                                            />
                                        ) : (
                                            <div className="flex flex-col items-center gap-3 text-[#b7a16e]">
                                                <ImagePlus size={48} />
                                                <p className="text-xs font-semibold">
                                                    Combo Image Preview
                                                </p>
                                            </div>
                                        )}

                                        <span className="absolute left-4 top-4 rounded-full bg-[#84916a] px-4 py-2 text-xs font-bold text-white">
                                            {comboBadge}
                                        </span>
                                    </div>

                                    <div className="p-6 sm:p-8">

                                        <h3 className="text-2xl font-black text-[#364438]">
                                            {comboName || "Your Combo Name"}
                                        </h3>

                                        <p className="mt-2 text-sm text-[#929584]">
                                            {comboSubtitle || "Your combo subtitle will appear here."}
                                        </p>

                                        {comboDescription && (
                                            <p className="mt-4 text-xs leading-6 text-[#777b6a]">
                                                {comboDescription}
                                            </p>
                                        )}

                                        <div className="mt-5 space-y-3">

                                            {comboItems.map((item) => (
                                                <div
                                                    key={item.product.id}
                                                    className="flex items-center gap-3"
                                                >
                                                    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-[#eee9dc]">
                                                        {item.product.image && (
                                                            <Image
                                                                src={item.product.image}
                                                                alt={item.product.name}
                                                                fill
                                                                unoptimized
                                                                className="object-cover"
                                                            />
                                                        )}
                                                    </div>

                                                    <div className="min-w-0 flex-1">
                                                        <p className="line-clamp-1 text-xs font-bold text-[#364438]">
                                                            {item.product.name}
                                                        </p>
                                                        <p className="text-[10px] text-[#929584]">
                                                            Qty: {item.quantity}
                                                        </p>
                                                    </div>

                                                    <span className="text-xs font-bold text-[#364438]">
                                                        {formatPrice(
                                                            getProductPrice(item.product) * item.quantity
                                                        )}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>

                                        <div className="mt-5 border-t border-[#e8e2d3] pt-4">

                                            <div className="flex items-center justify-between">
                                                <span className="text-xs text-[#929584] line-through">
                                                    {formatPrice(totalRegularPrice)}
                                                </span>

                                                <span className="rounded-full bg-[#eef1e4] px-3 py-1 text-[10px] font-bold text-[#364438]">
                                                    Save {savingsPercentage.toFixed(0)}%
                                                </span>
                                            </div>

                                            <p className="mt-2 text-3xl font-black text-[#84916a]">
                                                {formatPrice(finalComboPrice)}
                                            </p>

                                            <p className="mt-1 text-xs font-semibold text-[#364438]">
                                                You save {formatPrice(totalSavings)}
                                            </p>

                                            <button
                                                type="button"
                                                disabled
                                                className="mt-5 w-full rounded-xl bg-[#84916a] py-3 text-sm font-bold text-white opacity-90"
                                            >
                                                Add Combo to Cart
                                            </button>

                                            <p className="mt-2 text-center text-[10px] text-[#929584]">
                                                Preview only · Cart action is not connected.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </section>

                {/* FINAL ACTION */}

                <section className="mt-6 rounded-[28px] border border-[#e8e2d3] bg-[#fffaf0] p-5 sm:p-7">

                    <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">

                        <div>
                            <h2 className="text-lg font-bold text-[#364438]">
                                {activeEditCombo ? "Ready to review your changes?" : "Ready to create your combo?"}
                            </h2>

                            <p className="mt-1 text-xs text-[#929584]">
                                Review your information. Submitting only logs the data in the browser console.
                            </p>

                            <div className="mt-3 flex flex-wrap gap-3 text-xs text-[#364438]">
                                <span>
                                    {uniqueProducts} Products
                                </span>
                                <span>•</span>
                                <span>
                                    {totalQuantity} Items
                                </span>
                                <span>•</span>
                                <span>
                                    {formatPrice(finalComboPrice)}
                                </span>
                            </div>
                        </div>

                        <div className="flex flex-col gap-2 sm:min-w-[240px]">

                            <button
                                type="button"
                                onClick={handleCreateCombo}
                                disabled={
                                    comboItems.length === 0 ||
                                    !comboName.trim() ||
                                    !comboSubtitle.trim() ||
                                    !startDate ||
                                    !endDate
                                }
                                className="
        group relative flex w-full items-center
        justify-center gap-2 overflow-hidden rounded-2xl
        bg-[#84916a] px-6 py-4 text-sm font-bold text-white
        transition-all duration-300
        hover:-translate-y-0.5 hover:bg-[#364438]
        active:scale-[0.98]
        disabled:cursor-not-allowed disabled:bg-[#c7cbbb]
    "
                            >
                                <PackagePlus size={19} />

                                {activeEditCombo ? "Update Combo Pack" : "Create Combo Pack"}
                            </button>

                            {onCancelEdit && (
                                <button
                                    type="button"
                                    onClick={onCancelEdit}
                                    className="w-full rounded-xl border border-[#e8e2d3] px-5 py-3 text-sm font-semibold text-[#364438] transition hover:bg-[#f4f5eb]"
                                >
                                    Back to Combo Packs
                                </button>
                            )}

                            <p className="text-center text-[10px] text-[#a09f90]">
                                {activeEditCombo
                                    ? "Your changes will be saved to Firebase."
                                    : "Your new Combo Pack will be saved to Firebase."}
                            </p>
                        </div>
                    </div>
                </section>

            </div>
        </div>
    );
}
