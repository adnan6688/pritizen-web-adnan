/* eslint-disable @typescript-eslint/no-explicit-any */

"use client";

import React, {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";
import {
    Search,
    Plus,
    Eye,
    Pencil,
    Package,
    RefreshCw,
    X,
    CalendarDays,
    Tag,
    Layers3,
    Star,
    ShoppingBag,
    BadgePercent,
    Clock3,
    CheckCircle2,
    XCircle,
    PackageOpen,
    AlertCircle,
    ChevronRight,
    ImageIcon,
    SearchX,
} from "lucide-react";

import { doc, getDoc } from "firebase/firestore";

import { getAllComboPacks } from "@/app/server/services/combopack/combopackfirebaseactions";
import type { ComboPack } from "@/app/server/services/combopack/combopacktype";
import { db } from "@/app/server/firebase/config";

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

type Props = {
    onCreate?: () => void;
    onEdit?: (combo: ComboPack) => void;
};

type ProductInfo = {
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

type CategoryInfo = {
    id: string;
    name: string;
};

type StatusFilter = "all" | "active" | "inactive";

const PAGE_SIZE = 10;
const NOT_AVAILABLE = "Not available";

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

const formatDate = (value: unknown): string => {
    if (!value) return "Not set";

    try {
        let date: Date;

        if (value instanceof Date) {
            date = value;
        } else if (
            typeof value === "object" &&
            value !== null &&
            "toDate" in value &&
            typeof (value as any).toDate === "function"
        ) {
            date = (value as any).toDate();
        } else {
            date = new Date(value as string | number);
        }

        if (Number.isNaN(date.getTime())) return "Not set";

        return new Intl.DateTimeFormat("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        }).format(date);
    } catch {
        return "Not set";
    }
};

const formatPrice = (value?: number, currency = "BDT") => {
    try {
        return new Intl.NumberFormat("en-BD", {
            style: "currency",
            currency,
            maximumFractionDigits: 0,
        }).format(value ?? 0);
    } catch {
        return `${currency} ${value ?? 0}`;
    }
};

const getInitials = (name?: string) => {
    if (!name) return "CP";

    return name
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((word) => word[0])
        .join("")
        .toUpperCase();
};

const getProductImage = (data: Record<string, any>): string => {
    if (Array.isArray(data.imageUrls) && data.imageUrls.length > 0) {
        return data.imageUrls[0];
    }

    if (Array.isArray(data.images) && data.images.length > 0) {
        const first = data.images[0];
        return typeof first === "string" ? first : first?.url || first?.src || "";
    }

    return data.imageUrl || data.thumbnail || data.image || "";
};

const getProductTitle = (data: Record<string, any>): string =>
    data.title || data.name || data.productName || "Untitled product";

const getCategoryName = (data: Record<string, any>): string =>
    data.name || data.title || data.categoryName || "Category";

const getComboCategoryId = (combo: ComboPack): string =>
    ((combo as any).categoryId as string) || "";

/* -------------------------------------------------------------------------- */
/* Data fetching (with in-memory cache so modals open instantly)              */
/* -------------------------------------------------------------------------- */

const categoryCache = new Map<string, CategoryInfo | null>();
const productCache = new Map<string, ProductInfo>();

async function fetchCategory(categoryId: string): Promise<CategoryInfo | null> {
    if (!categoryId) return null;
    if (categoryCache.has(categoryId)) return categoryCache.get(categoryId)!;

    try {
        const snapshot = await getDoc(doc(db, "categories", categoryId));

        if (!snapshot.exists()) {
            categoryCache.set(categoryId, null);
            return null;
        }

        const category = {
            id: snapshot.id,
            name: getCategoryName(snapshot.data()),
        };

        categoryCache.set(categoryId, category);
        return category;
    } catch (error) {
        console.error("Category fetch error:", error);
        return null;
    }
}

const failedProduct = (id: string, title: string): ProductInfo => ({
    id,
    title,
    image: "",
    description: "",
    price: 0,
    sku: "",
    categoryId: "",
    categoryName: NOT_AVAILABLE,
    stock: null,
    error: true,
});

async function fetchProduct(productId: string): Promise<ProductInfo> {
    if (productCache.has(productId)) return productCache.get(productId)!;

    try {
        const snapshot = await getDoc(doc(db, "products", productId));

        if (!snapshot.exists()) {
            return failedProduct(productId, "Product not found");
        }

        const data = snapshot.data();
        const categoryId = data.categoryId || data.category || "";
        const category = categoryId ? await fetchCategory(categoryId) : null;

        const product: ProductInfo = {
            id: snapshot.id,
            title: getProductTitle(data),
            image: getProductImage(data),
            description: data.description || "",
            price: Number(data.price || data.salePrice || 0),
            sku: data.sku || "",
            categoryId,
            categoryName: category?.name || NOT_AVAILABLE,
            stock:
                typeof data.stock === "number"
                    ? data.stock
                    : typeof data.quantity === "number"
                        ? data.quantity
                        : null,
        };

        productCache.set(productId, product);
        return product;
    } catch (error) {
        console.error(`Product fetch error (${productId}):`, error);
        return failedProduct(productId, "Unable to load product");
    }
}

/* -------------------------------------------------------------------------- */
/* Small UI pieces                                                            */
/* -------------------------------------------------------------------------- */

function StatusBadge({ status }: { status: string }) {
    const active = status === "active";

    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                active ? "bg-emerald-50 text-emerald-700" : "bg-gray-100 text-gray-500"
            }`}
        >
            <span
                className={`h-1.5 w-1.5 rounded-full ${
                    active ? "bg-emerald-500" : "bg-gray-400"
                }`}
            />
            {active ? "Active" : "Inactive"}
        </span>
    );
}

function BadgeChip({ children }: { children: React.ReactNode }) {
    return (
        <span className="inline-flex max-w-full items-center gap-1 rounded-full bg-[#FFF1F6] px-2.5 py-1 text-xs font-semibold text-[#E62E77]">
            <Tag size={12} className="shrink-0" />
            <span className="truncate">{children}</span>
        </span>
    );
}

function DetailItem({
    label,
    value,
}: {
    label: string;
    value: React.ReactNode;
}) {
    return (
        <div className="min-w-0">
            <p className="mb-0.5 text-xs text-gray-400">{label}</p>
            <div className="break-words text-sm font-semibold text-[#414a37]">
                {value}
            </div>
        </div>
    );
}

function SectionTitle({
    icon,
    children,
    aside,
}: {
    icon: React.ReactNode;
    children: React.ReactNode;
    aside?: React.ReactNode;
}) {
    return (
        <div className="mb-3 flex items-center justify-between gap-3">
            <h3 className="flex items-center gap-2 text-sm font-bold text-[#414a37]">
                <span className="text-[#E62E77]">{icon}</span>
                {children}
            </h3>
            {aside}
        </div>
    );
}

const focusRing =
    "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#E62E77]/20";

function IconButton({
    label,
    onClick,
    children,
    tone = "neutral",
}: {
    label: string;
    onClick: (event: React.MouseEvent) => void;
    children: React.ReactNode;
    tone?: "neutral" | "brand";
}) {
    return (
        <button
            type="button"
            title={label}
            aria-label={label}
            onClick={onClick}
            className={`flex h-9 w-9 items-center justify-center rounded-xl border transition ${focusRing} ${
                tone === "brand"
                    ? "border-[#f5dce6] bg-[#FFF1F6] text-[#E62E77] hover:bg-[#E62E77] hover:text-white"
                    : "border-gray-200 bg-white text-gray-500 hover:border-[#E62E77] hover:bg-[#FFF1F6] hover:text-[#E62E77]"
            }`}
        >
            {children}
        </button>
    );
}

function Skeleton() {
    return (
        <div className="motion-safe:animate-pulse" aria-hidden="true">
            <div className="hidden space-y-1 lg:block">
                {Array.from({ length: 6 }).map((_, i) => (
                    <div
                        key={i}
                        className="flex items-center gap-4 border-b border-gray-100 px-4 py-4 last:border-0"
                    >
                        <div className="h-11 w-11 rounded-xl bg-gray-200" />
                        <div className="flex-1 space-y-2">
                            <div className="h-3 w-40 rounded bg-gray-200" />
                            <div className="h-2.5 w-28 rounded bg-gray-100" />
                        </div>
                        <div className="h-4 w-24 rounded bg-gray-200" />
                        <div className="h-4 w-12 rounded bg-gray-200" />
                        <div className="h-4 w-20 rounded bg-gray-200" />
                        <div className="h-6 w-16 rounded-full bg-gray-200" />
                        <div className="h-9 w-20 rounded-xl bg-gray-200" />
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:hidden">
                {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="rounded-2xl border border-gray-100 p-4">
                        <div className="flex items-center gap-3">
                            <div className="h-12 w-12 rounded-xl bg-gray-200" />
                            <div className="flex-1 space-y-2">
                                <div className="h-3 w-32 rounded bg-gray-200" />
                                <div className="h-2.5 w-24 rounded bg-gray-100" />
                            </div>
                        </div>
                        <div className="mt-4 h-14 rounded-xl bg-gray-100" />
                    </div>
                ))}
            </div>
        </div>
    );
}

function EmptyState({
    icon,
    title,
    text,
    action,
    tone = "brand",
}: {
    icon: React.ReactNode;
    title: string;
    text: string;
    action?: React.ReactNode;
    tone?: "brand" | "danger";
}) {
    return (
        <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
            <div
                className={`mb-4 flex h-14 w-14 items-center justify-center rounded-2xl ${
                    tone === "danger"
                        ? "bg-red-50 text-red-500"
                        : "bg-[#FFF1F6] text-[#E62E77]"
                }`}
            >
                {icon}
            </div>
            <h3 className="text-base font-bold text-[#414a37]">{title}</h3>
            <p className="mt-1 max-w-sm text-sm text-gray-400">{text}</p>
            {action && <div className="mt-5">{action}</div>}
        </div>
    );
}

const primaryButton = `inline-flex items-center justify-center gap-2 rounded-xl bg-[#E62E77] px-5 text-sm font-semibold text-white transition hover:bg-[#CC0166] active:scale-[0.98] ${focusRing}`;

/* -------------------------------------------------------------------------- */
/* Modal shell (bottom sheet on mobile, centered dialog on larger screens)    */
/* -------------------------------------------------------------------------- */

function ModalShell({
    labelledBy,
    onClose,
    zIndex,
    maxWidth,
    children,
}: {
    labelledBy: string;
    onClose: () => void;
    zIndex: string;
    maxWidth: string;
    children: React.ReactNode;
}) {
    return (
        <div
            className={`fixed inset-0 ${zIndex} flex items-end justify-center bg-[#1d1720]/50 backdrop-blur-sm sm:items-center sm:p-5`}
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onClose();
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby={labelledBy}
                className={`flex max-h-[92vh] w-full ${maxWidth} flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl`}
            >
                {children}
            </div>
        </div>
    );
}

/* -------------------------------------------------------------------------- */
/* Product details modal                                                      */
/* -------------------------------------------------------------------------- */

function ProductDetailsModal({
    product,
    onClose,
}: {
    product: ProductInfo;
    onClose: () => void;
}) {
    return (
        <ModalShell
            labelledBy="product-modal-title"
            onClose={onClose}
            zIndex="z-[120]"
            maxWidth="max-w-lg"
        >
            <div className="flex items-center justify-between gap-3 border-b border-gray-100 px-5 py-4">
                <h3
                    id="product-modal-title"
                    className="text-base font-bold text-[#414a37]"
                >
                    Product details
                </h3>

                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close product details"
                    className={`flex h-9 w-9 items-center justify-center rounded-xl bg-gray-100 text-gray-500 transition hover:bg-[#FFF1F6] hover:text-[#E62E77] ${focusRing}`}
                >
                    <X size={18} />
                </button>
            </div>

            <div className="overflow-y-auto p-5">
                <div className="mb-5 flex justify-center rounded-2xl bg-[#fff8fa] p-3">
                    {product.image ? (
                        <img
                            src={product.image}
                            alt={product.title}
                            className="h-48 w-full rounded-xl object-contain"
                        />
                    ) : (
                        <div className="flex h-48 w-full flex-col items-center justify-center gap-2 text-gray-300">
                            <ImageIcon size={36} />
                            <span className="text-xs">No product image</span>
                        </div>
                    )}
                </div>

                <h4 className="text-lg font-bold text-[#414a37]">{product.title}</h4>

                <p className="mt-2 text-sm leading-6 text-gray-500">
                    {product.description || "No description available."}
                </p>

                <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-4 rounded-2xl bg-[#fff8fa] p-4">
                    <DetailItem label="Price" value={formatPrice(product.price)} />
                    <DetailItem label="Category" value={product.categoryName} />
                    <DetailItem label="SKU" value={product.sku || "—"} />
                    <DetailItem
                        label="Stock"
                        value={product.stock === null ? "—" : product.stock}
                    />
                </dl>

                <p className="mt-4 break-all text-xs text-gray-400">
                    Product ID: {product.id}
                </p>
            </div>

            <div className="flex justify-end border-t border-gray-100 px-5 py-4">
                <button
                    type="button"
                    onClick={onClose}
                    className={`${primaryButton} h-11`}
                >
                    Close
                </button>
            </div>
        </ModalShell>
    );
}

/* -------------------------------------------------------------------------- */
/* Combo pack details modal                                                   */
/* -------------------------------------------------------------------------- */

function ComboPackDetailsModal({
    combo,
    onClose,
}: {
    combo: ComboPack;
    onClose: () => void;
}) {
    const [products, setProducts] = useState<ProductInfo[]>([]);
    const [categoryName, setCategoryName] = useState("Loading…");
    const [productsLoading, setProductsLoading] = useState(true);
    const [selectedProduct, setSelectedProduct] = useState<ProductInfo | null>(
        null
    );

    const closeRef = useRef<HTMLButtonElement>(null);

    // Escape key + lock page scroll + focus the close button
    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key !== "Escape") return;
            if (selectedProduct) setSelectedProduct(null);
            else onClose();
        };

        document.addEventListener("keydown", handleKeyDown);
        return () => document.removeEventListener("keydown", handleKeyDown);
    }, [onClose, selectedProduct]);

    useEffect(() => {
        const previous = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        closeRef.current?.focus();

        return () => {
            document.body.style.overflow = previous;
        };
    }, []);

    useEffect(() => {
        let mounted = true;

        const loadDetails = async () => {
            setProductsLoading(true);

            try {
                const [productResults, category] = await Promise.all([
                    Promise.all(
                        (combo.products || []).map((item) =>
                            fetchProduct(item.productId)
                        )
                    ),
                    fetchCategory(getComboCategoryId(combo)),
                ]);

                if (!mounted) return;

                setProducts(productResults);
                setCategoryName(category?.name || NOT_AVAILABLE);
            } catch (error) {
                console.error("Combo details error:", error);
                if (mounted) {
                    setProducts([]);
                    setCategoryName(NOT_AVAILABLE);
                }
            } finally {
                if (mounted) setProductsLoading(false);
            }
        };

        loadDetails();

        return () => {
            mounted = false;
        };
    }, [combo]);

    const orderedProducts = useMemo(
        () =>
            products
                .map((product, index) => ({
                    product,
                    quantity: combo.products[index]?.quantity ?? 1,
                    position: combo.products[index]?.position ?? index,
                }))
                .sort((a, b) => a.position - b.position),
        [products, combo.products]
    );

    const pricing = combo.pricing;

    return (
        <>
            <ModalShell
                labelledBy="combo-modal-title"
                onClose={onClose}
                zIndex="z-[100]"
                maxWidth="max-w-3xl"
            >
                {/* Header */}
                <div className="flex items-start justify-between gap-4 border-b border-gray-100 bg-[#FFF1F6] px-5 py-4 sm:px-7 sm:py-5">
                    <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-[#E62E77] shadow-sm">
                            <Package size={24} />
                        </div>

                        <div className="min-w-0">
                            <h2
                                id="combo-modal-title"
                                className="truncate text-lg font-bold text-[#414a37] sm:text-xl"
                            >
                                {combo.name}
                            </h2>
                            <p className="mt-0.5 truncate text-sm text-gray-500">
                                {combo.subtitle || "No subtitle"}
                            </p>
                        </div>
                    </div>

                    <button
                        ref={closeRef}
                        type="button"
                        onClick={onClose}
                        aria-label="Close combo details"
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-gray-500 transition hover:bg-[#E62E77] hover:text-white ${focusRing}`}
                    >
                        <X size={19} />
                    </button>
                </div>

                {/* Body */}
                <div className="space-y-7 overflow-y-auto p-5 sm:p-7">
                    {/* Status + category */}
                    <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge status={combo.comboStatus} />

                        {combo.badge && <BadgeChip>{combo.badge}</BadgeChip>}

                        {combo.featured && (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
                                <Star size={13} fill="currentColor" />
                                Featured
                            </span>
                        )}

                        <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-2.5 py-1 text-xs font-semibold text-gray-600">
                            <Layers3 size={13} className="text-[#E62E77]" />
                            {categoryName}
                        </span>
                    </div>

                    {/* Description */}
                    <section>
                        <SectionTitle icon={<PackageOpen size={17} />}>
                            Description
                        </SectionTitle>
                        <p className="whitespace-pre-line text-sm leading-6 text-gray-500">
                            {combo.description || "No description available."}
                        </p>
                    </section>

                    {/* Pricing */}
                    <section>
                        <SectionTitle icon={<BadgePercent size={17} />}>
                            Pricing
                        </SectionTitle>

                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                            {[
                                {
                                    label: "Regular price",
                                    value: formatPrice(pricing?.regularPrice, pricing?.currency),
                                    strong: false,
                                },
                                {
                                    label: "Combo price",
                                    value: formatPrice(pricing?.comboPrice, pricing?.currency),
                                    strong: true,
                                },
                                {
                                    label: "Total savings",
                                    value: formatPrice(pricing?.totalSavings, pricing?.currency),
                                    strong: false,
                                },
                                {
                                    label: "Discount",
                                    value: `${pricing?.discountPercentage ?? 0}%`,
                                    strong: false,
                                },
                            ].map((item) => (
                                <div
                                    key={item.label}
                                    className={`rounded-2xl p-3.5 ${
                                        item.strong
                                            ? "bg-[#FFF1F6] ring-1 ring-[#f5dce6]"
                                            : "bg-[#f9f8f6]"
                                    }`}
                                >
                                    <p className="text-xs text-gray-400">{item.label}</p>
                                    <p
                                        className={`mt-1.5 break-words text-sm font-bold sm:text-base ${
                                            item.strong ? "text-[#E62E77]" : "text-[#414a37]"
                                        }`}
                                    >
                                        {item.value}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* Included products */}
                    <section>
                        <SectionTitle
                            icon={<ShoppingBag size={17} />}
                            aside={
                                <span className="rounded-full bg-[#FFF1F6] px-2.5 py-1 text-xs font-bold text-[#E62E77]">
                                    {combo.products?.length ?? 0} products
                                </span>
                            }
                        >
                            Included products
                        </SectionTitle>

                        {productsLoading ? (
                            <div className="space-y-3 motion-safe:animate-pulse">
                                {Array.from({ length: combo.products?.length || 2 }).map(
                                    (_, i) => (
                                        <div
                                            key={i}
                                            className="flex items-center gap-3 rounded-2xl border border-gray-100 p-3"
                                        >
                                            <div className="h-16 w-16 rounded-xl bg-gray-200" />
                                            <div className="flex-1 space-y-2">
                                                <div className="h-3 w-36 rounded bg-gray-200" />
                                                <div className="h-3 w-24 rounded bg-gray-100" />
                                            </div>
                                        </div>
                                    )
                                )}
                            </div>
                        ) : orderedProducts.length ? (
                            <ul className="space-y-3">
                                {orderedProducts.map(({ product, quantity }, index) => (
                                    <li
                                        key={`${product.id}-${index}`}
                                        className="flex items-center gap-3 rounded-2xl border border-gray-100 p-3 transition hover:border-[#f3c9d9]"
                                    >
                                        <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#fff8fa]">
                                            {product.image ? (
                                                <img
                                                    src={product.image}
                                                    alt={product.title}
                                                    className="h-full w-full object-cover"
                                                />
                                            ) : (
                                                <ImageIcon size={24} className="text-gray-300" />
                                            )}
                                        </div>

                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-sm font-bold text-[#414a37]">
                                                {product.title}
                                            </p>
                                            <p className="mt-0.5 truncate text-xs text-gray-400">
                                                {product.categoryName}
                                            </p>
                                            <p className="mt-1 text-xs">
                                                <span className="font-semibold text-[#E62E77]">
                                                    {formatPrice(product.price)}
                                                </span>
                                                <span className="text-gray-400">
                                                    {" "}
                                                    × {quantity}
                                                </span>
                                            </p>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => setSelectedProduct(product)}
                                            aria-label={`View details for ${product.title}`}
                                            className={`inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#FFF1F6] px-3 text-xs font-semibold text-[#E62E77] transition hover:bg-[#E62E77] hover:text-white ${focusRing}`}
                                        >
                                            <Eye size={14} />
                                            <span className="hidden sm:inline">Details</span>
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="rounded-xl bg-gray-50 p-4 text-center text-sm text-gray-400">
                                No products added to this combo.
                            </p>
                        )}
                    </section>

                    {/* Availability */}
                    <section>
                        <SectionTitle icon={<CalendarDays size={17} />}>
                            Availability
                        </SectionTitle>

                        <div className="grid grid-cols-2 gap-3">
                            <div className="rounded-2xl border border-gray-100 p-4">
                                <DetailItem
                                    label="Start date"
                                    value={formatDate(combo.availability?.startDate)}
                                />
                            </div>
                            <div className="rounded-2xl border border-gray-100 p-4">
                                <DetailItem
                                    label="End date"
                                    value={formatDate(combo.availability?.endDate)}
                                />
                            </div>
                        </div>
                    </section>

                    {/* Record info */}
                    <section className="rounded-2xl bg-[#f8f8f5] p-4">
                        <SectionTitle icon={<Clock3 size={16} />}>
                            Record information
                        </SectionTitle>

                        <div className="grid grid-cols-2 gap-4">
                            <DetailItem label="Created by" value={combo.createdByName || "Admin"} />
                            <DetailItem label="Created on" value={formatDate(combo.createdAt)} />
                            <DetailItem label="Updated by" value={combo.updatedByName || "—"} />
                            <DetailItem label="Updated on" value={formatDate(combo.updatedAt)} />
                        </div>
                    </section>
                </div>

                {/* Footer */}
                <div className="flex justify-end border-t border-gray-100 bg-white px-5 py-4 sm:px-7">
                    <button
                        type="button"
                        onClick={onClose}
                        className={`${primaryButton} h-11 w-full sm:w-auto`}
                    >
                        Close
                    </button>
                </div>
            </ModalShell>

            {selectedProduct && (
                <ProductDetailsModal
                    product={selectedProduct}
                    onClose={() => setSelectedProduct(null)}
                />
            )}
        </>
    );
}

/* -------------------------------------------------------------------------- */
/* Main component                                                             */
/* -------------------------------------------------------------------------- */

export default function AdminComboPacksTable({ onCreate, onEdit }: Props) {
    const [combos, setCombos] = useState<ComboPack[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [selectedCombo, setSelectedCombo] = useState<ComboPack | null>(null);
    const [categoryMap, setCategoryMap] = useState<Record<string, string>>({});

    // Filters
    const [query, setQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
    const [categoryFilter, setCategoryFilter] = useState("all");
    const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

    const fetchComboPacks = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const result = (await getAllComboPacks()) as ComboPack[];
            setCombos(result);

            const categoryIds = [
                ...new Set(result.map(getComboCategoryId).filter(Boolean)),
            ];

            const categoryResults = await Promise.all(
                categoryIds.map(async (id) => {
                    const category = await fetchCategory(id);
                    return [id, category?.name || NOT_AVAILABLE] as const;
                })
            );

            setCategoryMap(Object.fromEntries(categoryResults));
        } catch (err) {
            console.error("Failed to load combo packs:", err);
            setError("We couldn't load your combo packs. Check your connection and try again.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchComboPacks();
    }, [fetchComboPacks]);

    // Reset pagination whenever filters change
    useEffect(() => {
        setVisibleCount(PAGE_SIZE);
    }, [query, statusFilter, categoryFilter]);

    const categoryOptions = useMemo(
        () =>
            Object.entries(categoryMap)
                .map(([id, name]) => ({ id, name }))
                .sort((a, b) => a.name.localeCompare(b.name)),
        [categoryMap]
    );

    const stats = useMemo(
        () => ({
            total: combos.length,
            active: combos.filter((c) => c.comboStatus === "active").length,
            inactive: combos.filter((c) => c.comboStatus === "inactive").length,
        }),
        [combos]
    );

    const filteredCombos = useMemo(() => {
        const term = query.trim().toLowerCase();

        return combos.filter((combo) => {
            if (statusFilter !== "all" && combo.comboStatus !== statusFilter) {
                return false;
            }

            if (categoryFilter !== "all" && getComboCategoryId(combo) !== categoryFilter) {
                return false;
            }

            if (!term) return true;

            return [combo.name, combo.subtitle, combo.badge]
                .filter(Boolean)
                .some((field) => String(field).toLowerCase().includes(term));
        });
    }, [combos, query, statusFilter, categoryFilter]);

    const visibleCombos = filteredCombos.slice(0, visibleCount);
    const hasFilters =
        query.trim() !== "" || statusFilter !== "all" || categoryFilter !== "all";

    const clearFilters = () => {
        setQuery("");
        setStatusFilter("all");
        setCategoryFilter("all");
    };

    const closeDetails = useCallback(() => setSelectedCombo(null), []);

    const inputBase = `h-11 w-full rounded-xl border border-gray-200 bg-white text-sm text-[#414a37] outline-none transition placeholder:text-gray-400 focus:border-[#E62E77] focus:ring-4 focus:ring-[#E62E77]/10`;

    return (
        <div className="min-h-screen bg-[#fcfaf9] p-3 sm:p-5 lg:p-7">
            <div className="mx-auto max-w-[1400px]">
                {/* Heading */}
                <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-[#414a37] sm:text-3xl">
                            Combo packs
                        </h1>
                        <p className="mt-1.5 text-sm text-gray-400">
                            Manage your combo offers, pricing and included products.
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={fetchComboPacks}
                            disabled={loading}
                            className={`inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-[#f0dce4] bg-white px-4 text-sm font-semibold text-gray-600 transition hover:border-[#E62E77] hover:text-[#E62E77] disabled:opacity-50 sm:flex-none ${focusRing}`}
                        >
                            <RefreshCw
                                size={16}
                                className={loading ? "motion-safe:animate-spin" : ""}
                            />
                            Refresh
                        </button>

                        {onCreate && (
                            <button
                                type="button"
                                onClick={onCreate}
                                className={`${primaryButton} h-11 flex-1 shadow-[0_5px_15px_rgba(230,46,119,0.18)] sm:flex-none`}
                            >
                                <Plus size={18} />
                                Create combo
                            </button>
                        )}
                    </div>
                </div>

                {/* Summary */}
                <div className="mb-6 grid grid-cols-3 gap-2 sm:gap-3">
                    {[
                        {
                            label: "Total",
                            hint: "All combo packs",
                            value: stats.total,
                            icon: <Layers3 size={18} />,
                            tone: "bg-[#FFF1F6] text-[#E62E77]",
                        },
                        {
                            label: "Active",
                            hint: "Visible to customers",
                            value: stats.active,
                            icon: <CheckCircle2 size={18} />,
                            tone: "bg-emerald-50 text-emerald-600",
                        },
                        {
                            label: "Inactive",
                            hint: "Hidden from customers",
                            value: stats.inactive,
                            icon: <XCircle size={18} />,
                            tone: "bg-gray-100 text-gray-500",
                        },
                    ].map((card) => (
                        <div
                            key={card.label}
                            className="rounded-2xl border border-[#f3e7eb] bg-white p-3 sm:p-5"
                        >
                            <div className="flex items-center justify-between gap-2">
                                <p className="text-xs font-medium text-gray-500 sm:text-sm">
                                    {card.label}
                                </p>
                                <div
                                    className={`hidden h-9 w-9 items-center justify-center rounded-xl sm:flex ${card.tone}`}
                                >
                                    {card.icon}
                                </div>
                            </div>
                            <p className="mt-2 text-2xl font-bold text-[#414a37] sm:mt-3">
                                {loading ? "—" : card.value}
                            </p>
                            <p className="mt-0.5 hidden text-xs text-gray-400 sm:block">
                                {card.hint}
                            </p>
                        </div>
                    ))}
                </div>

                {/* Table card */}
                <div className="overflow-hidden rounded-2xl border border-[#f1e5e9] bg-white shadow-[0_4px_20px_rgba(50,30,40,0.025)]">
                    {/* Toolbar */}
                    <div className="space-y-3 border-b border-gray-100 p-4 sm:p-5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <h2 className="text-base font-bold text-[#414a37]">
                                All combo packs
                            </h2>

                            {!loading && !error && (
                                <span className="rounded-full bg-[#FFF1F6] px-3 py-1 text-xs font-bold text-[#E62E77]">
                                    {hasFilters
                                        ? `${filteredCombos.length} of ${combos.length}`
                                        : combos.length}{" "}
                                    {combos.length === 1 ? "record" : "records"}
                                </span>
                            )}
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_180px_220px_auto]">
                            <div className="relative sm:col-span-2 lg:col-span-1">
                                <Search
                                    size={17}
                                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                                />
                                <input
                                    type="search"
                                    value={query}
                                    onChange={(e) => setQuery(e.target.value)}
                                    placeholder="Search by name, subtitle or badge"
                                    aria-label="Search combo packs"
                                    className={`${inputBase} pl-10 pr-4`}
                                />
                            </div>

                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
                                aria-label="Filter by status"
                                className={`${inputBase} px-3`}
                            >
                                <option value="all">All statuses</option>
                                <option value="active">Active</option>
                                <option value="inactive">Inactive</option>
                            </select>

                            <select
                                value={categoryFilter}
                                onChange={(e) => setCategoryFilter(e.target.value)}
                                aria-label="Filter by category"
                                className={`${inputBase} px-3`}
                            >
                                <option value="all">All categories</option>
                                {categoryOptions.map((option) => (
                                    <option key={option.id} value={option.id}>
                                        {option.name}
                                    </option>
                                ))}
                            </select>

                            {hasFilters && (
                                <button
                                    type="button"
                                    onClick={clearFilters}
                                    className={`inline-flex h-11 items-center justify-center gap-1.5 rounded-xl px-3 text-sm font-semibold text-gray-500 transition hover:bg-[#FFF1F6] hover:text-[#E62E77] ${focusRing}`}
                                >
                                    <X size={15} />
                                    Clear
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Content */}
                    <div className="p-3 sm:p-4">
                        {loading ? (
                            <Skeleton />
                        ) : error ? (
                            <EmptyState
                                tone="danger"
                                icon={<AlertCircle size={25} />}
                                title="Something went wrong"
                                text={error}
                                action={
                                    <button
                                        type="button"
                                        onClick={fetchComboPacks}
                                        className={`${primaryButton} h-11`}
                                    >
                                        Try again
                                    </button>
                                }
                            />
                        ) : combos.length === 0 ? (
                            <EmptyState
                                icon={<PackageOpen size={28} />}
                                title="No combo packs yet"
                                text="Bundle products together at a special price. Your first combo will show up here."
                                action={
                                    onCreate && (
                                        <button
                                            type="button"
                                            onClick={onCreate}
                                            className={`${primaryButton} h-11`}
                                        >
                                            <Plus size={17} />
                                            Create first combo
                                        </button>
                                    )
                                }
                            />
                        ) : filteredCombos.length === 0 ? (
                            <EmptyState
                                icon={<SearchX size={28} />}
                                title="No matching combo packs"
                                text="Try a different search term or clear the filters."
                                action={
                                    <button
                                        type="button"
                                        onClick={clearFilters}
                                        className={`${primaryButton} h-11`}
                                    >
                                        Clear filters
                                    </button>
                                }
                            />
                        ) : (
                            <>
                                {/* Desktop table */}
                                <div className="hidden lg:block">
                                    <table className="w-full border-collapse text-left">
                                        <thead>
                                            <tr className="bg-[#fff8fa] text-xs text-gray-500">
                                                <th className="rounded-l-xl px-4 py-3.5 font-semibold">
                                                    Combo pack
                                                </th>
                                                <th className="px-4 py-3.5 font-semibold">Category</th>
                                                <th className="px-4 py-3.5 font-semibold">Products</th>
                                                <th className="px-4 py-3.5 font-semibold">Combo price</th>
                                                <th className="px-4 py-3.5 font-semibold">Status</th>
                                                <th className="px-4 py-3.5 font-semibold">Created</th>
                                                <th className="rounded-r-xl px-4 py-3.5 text-right font-semibold">
                                                    <span className="sr-only">Actions</span>
                                                </th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {visibleCombos.map((combo) => (
                                                <tr
                                                    key={combo.id}
                                                    onClick={() => setSelectedCombo(combo)}
                                                    className="cursor-pointer border-b border-gray-100 transition-colors last:border-0 hover:bg-[#fffafb]"
                                                >
                                                    <td className="px-4 py-4">
                                                        <div className="flex min-w-[220px] items-center gap-3">
                                                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FFF1F6] text-sm font-bold text-[#E62E77]">
                                                                {getInitials(combo.name)}
                                                            </div>

                                                            <div className="min-w-0">
                                                                <div className="flex items-center gap-1.5">
                                                                    <p className="max-w-[220px] truncate text-sm font-bold text-[#414a37]">
                                                                        {combo.name}
                                                                    </p>
                                                                    {combo.featured && (
                                                                        <Star
                                                                            size={14}
                                                                            fill="#EAB308"
                                                                            className="shrink-0 text-amber-400"
                                                                            aria-label="Featured"
                                                                        />
                                                                    )}
                                                                </div>
                                                                <p className="mt-0.5 max-w-[240px] truncate text-xs text-gray-400">
                                                                    {combo.subtitle || "No subtitle"}
                                                                </p>
                                                                {combo.badge && (
                                                                    <div className="mt-1.5 max-w-[200px]">
                                                                        <BadgeChip>{combo.badge}</BadgeChip>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </td>

                                                    <td className="px-4 py-4">
                                                        <span className="inline-flex max-w-[170px] items-center gap-1.5 text-sm text-gray-600">
                                                            <Layers3 size={14} className="shrink-0 text-[#E62E77]" />
                                                            <span className="truncate">
                                                                {categoryMap[getComboCategoryId(combo)] ||
                                                                    NOT_AVAILABLE}
                                                            </span>
                                                        </span>
                                                    </td>

                                                    <td className="px-4 py-4">
                                                        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-gray-600">
                                                            <Package size={15} className="text-gray-400" />
                                                            {combo.products?.length ?? 0}
                                                        </span>
                                                    </td>

                                                    <td className="px-4 py-4">
                                                        <p className="whitespace-nowrap text-sm font-bold text-[#414a37]">
                                                            {formatPrice(
                                                                combo.pricing?.comboPrice,
                                                                combo.pricing?.currency
                                                            )}
                                                        </p>
                                                        <p className="mt-0.5 text-xs text-emerald-600">
                                                            Save {combo.pricing?.discountPercentage ?? 0}%
                                                        </p>
                                                    </td>

                                                    <td className="px-4 py-4">
                                                        <StatusBadge status={combo.comboStatus} />
                                                    </td>

                                                    <td className="px-4 py-4">
                                                        <span className="whitespace-nowrap text-sm text-gray-500">
                                                            {formatDate(combo.createdAt)}
                                                        </span>
                                                    </td>

                                                    <td className="px-4 py-4">
                                                        <div className="flex justify-end gap-2">
                                                            <IconButton
                                                                label="View details"
                                                                tone="brand"
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    setSelectedCombo(combo);
                                                                }}
                                                            >
                                                                <Eye size={16} />
                                                            </IconButton>

                                                            <IconButton
                                                                label="Edit combo"
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    onEdit?.(combo);
                                                                }}
                                                            >
                                                                <Pencil size={15} />
                                                            </IconButton>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                {/* Mobile / tablet cards */}
                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:hidden">
                                    {visibleCombos.map((combo) => (
                                        <div
                                            key={combo.id}
                                            className="flex flex-col rounded-2xl border border-gray-100 bg-white p-4 transition hover:border-[#f2cbd9] hover:shadow-sm"
                                        >
                                            <div className="flex items-start gap-3">
                                                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#FFF1F6] font-bold text-[#E62E77]">
                                                    {getInitials(combo.name)}
                                                </div>

                                                <div className="min-w-0 flex-1">
                                                    <div className="flex items-center gap-1.5">
                                                        <h3 className="truncate text-sm font-bold text-[#414a37]">
                                                            {combo.name}
                                                        </h3>
                                                        {combo.featured && (
                                                            <Star
                                                                size={14}
                                                                fill="#EAB308"
                                                                className="shrink-0 text-amber-400"
                                                                aria-label="Featured"
                                                            />
                                                        )}
                                                    </div>
                                                    <p className="mt-0.5 truncate text-xs text-gray-400">
                                                        {combo.subtitle || "No subtitle"}
                                                    </p>
                                                </div>

                                                <StatusBadge status={combo.comboStatus} />
                                            </div>

                                            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-gray-500">
                                                <span className="inline-flex max-w-full items-center gap-1.5">
                                                    <Layers3 size={13} className="shrink-0 text-[#E62E77]" />
                                                    <span className="truncate">
                                                        {categoryMap[getComboCategoryId(combo)] ||
                                                            NOT_AVAILABLE}
                                                    </span>
                                                </span>
                                                {combo.badge && <BadgeChip>{combo.badge}</BadgeChip>}
                                            </div>

                                            <div className="mt-3 grid grid-cols-2 gap-2">
                                                <div className="rounded-xl bg-[#fff8fa] p-3">
                                                    <p className="text-xs text-gray-400">Combo price</p>
                                                    <p className="mt-1 text-sm font-bold text-[#414a37]">
                                                        {formatPrice(
                                                            combo.pricing?.comboPrice,
                                                            combo.pricing?.currency
                                                        )}
                                                    </p>
                                                    <p className="mt-0.5 text-xs text-emerald-600">
                                                        Save {combo.pricing?.discountPercentage ?? 0}%
                                                    </p>
                                                </div>

                                                <div className="rounded-xl bg-[#f9f8f6] p-3">
                                                    <p className="text-xs text-gray-400">Products</p>
                                                    <p className="mt-1 text-sm font-bold text-[#414a37]">
                                                        {combo.products?.length ?? 0} items
                                                    </p>
                                                    <p className="mt-0.5 text-xs text-gray-400">
                                                        {formatDate(combo.createdAt)}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="mt-4 flex gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => setSelectedCombo(combo)}
                                                    className={`inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#FFF1F6] px-3 text-sm font-semibold text-[#E62E77] transition hover:bg-[#E62E77] hover:text-white ${focusRing}`}
                                                >
                                                    <Eye size={15} />
                                                    View details
                                                    <ChevronRight size={14} />
                                                </button>

                                                <button
                                                    type="button"
                                                    aria-label="Edit combo"
                                                    title="Edit combo"
                                                    onClick={() => onEdit?.(combo)}
                                                    className={`flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 text-gray-500 transition hover:border-[#E62E77] hover:text-[#E62E77] ${focusRing}`}
                                                >
                                                    <Pencil size={15} />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {/* Show more */}
                                {filteredCombos.length > visibleCount && (
                                    <div className="mt-4 flex flex-col items-center gap-2 border-t border-gray-100 pt-4">
                                        <p className="text-xs text-gray-400">
                                            Showing {visibleCombos.length} of {filteredCombos.length}
                                        </p>
                                        <button
                                            type="button"
                                            onClick={() => setVisibleCount((n) => n + PAGE_SIZE)}
                                            className={`inline-flex h-10 items-center rounded-xl border border-[#f0dce4] bg-white px-5 text-sm font-semibold text-gray-600 transition hover:border-[#E62E77] hover:text-[#E62E77] ${focusRing}`}
                                        >
                                            Show more
                                        </button>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </div>

            {selectedCombo && (
                <ComboPackDetailsModal combo={selectedCombo} onClose={closeDetails} />
            )}
        </div>
    );
}