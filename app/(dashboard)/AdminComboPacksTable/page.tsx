/* eslint-disable react-hooks/set-state-in-effect */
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
    PackageOpen,
    AlertCircle,
    ChevronRight,
    ImageIcon,
    SearchX,
} from "lucide-react";

import { doc, getDoc } from "firebase/firestore";

import { getAllComboPacks } from "@/app/server/services/combopack/combopackfirebaseactions";
import { ComboPack, ComboPackStatus, ComboProductInfo } from "@/app/server/services/combopack/combopacktype";
import { db } from "@/app/server/firebase/config";
import Image from "next/image";

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

type Props = {
    onCreate?: () => void;
    onEdit?: (combo: ComboPack) => void;
};


type CategoryInfo = {
    id: string;
    name: string;
};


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
const productCache = new Map<string, ComboProductInfo>();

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

const failedProduct = (id: string, title: string): ComboProductInfo => ({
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

async function fetchProduct(productId: string): Promise<ComboProductInfo> {
    if (productCache.has(productId)) return productCache.get(productId)!;

    try {
        const snapshot = await getDoc(doc(db, "products", productId));

        if (!snapshot.exists()) {
            return failedProduct(productId, "Product not found");
        }

        const data = snapshot.data();
        const categoryId = data.categoryId || data.category || "";
        const category = categoryId ? await fetchCategory(categoryId) : null;

        const product: ComboProductInfo = {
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
/* Design tokens                                                              */
/* -------------------------------------------------------------------------- */

// Brand pink: #E62E77  ·  Ink (text): #2b2430  ·  Page: #faf7f8
const focusRing =
    "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#E62E77]/25";

const primaryButton = `inline-flex items-center justify-center gap-2 rounded-xl bg-[#E62E77] px-5 text-sm font-semibold text-white transition hover:bg-[#cc1f64] active:scale-[0.98] ${focusRing}`;

const secondaryButton = `inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 text-sm font-semibold text-[#2b2430] transition hover:border-[#E62E77] hover:text-[#E62E77] disabled:opacity-50 ${focusRing}`;

/* -------------------------------------------------------------------------- */
/* Small UI pieces                                                            */
/* -------------------------------------------------------------------------- */

function StatusBadge({ status }: { status: string }) {
    const active = status === "active";

    return (
        <span
            className={`inline-flex items-center gap-1.5 text-xs font-semibold ${active ? "text-emerald-700" : "text-gray-500"
                }`}
        >
            <span
                className={`h-2 w-2 rounded-full ${active
                    ? "bg-emerald-500 ring-4 ring-emerald-500/15"
                    : "bg-gray-300 ring-4 ring-gray-300/30"
                    }`}
            />
            {active ? "Active" : "Inactive"}
        </span>
    );
}

function BadgeChip({ children }: { children: React.ReactNode }) {
    return (
        <span className="inline-flex max-w-full items-center gap-1 rounded-md bg-[#E62E77]/10 px-2 py-0.5 text-xs font-semibold text-[#c71f62]">
            <Tag size={11} className="shrink-0" />
            <span className="truncate">{children}</span>
        </span>
    );
}

function ComboAvatar({
    name,
    size = "md",
}: {
    name?: string;
    size?: "md" | "lg";
}) {
    return (
        <div
            className={`flex shrink-0 items-center justify-center bg-gradient-to-br from-[#E62E77] to-[#ff7aa8] font-bold text-white shadow-[0_4px_12px_rgba(230,46,119,0.25)] ${size === "lg"
                ? "h-14 w-14 rounded-2xl text-lg"
                : "h-11 w-11 rounded-xl text-sm"
                }`}
            aria-hidden="true"
        >
            {getInitials(name)}
        </div>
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
            <div className="break-words text-sm font-semibold text-[#2b2430]">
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
            <h3 className="flex items-center gap-2 text-sm font-bold text-[#2b2430]">
                <span className="text-[#E62E77]">{icon}</span>
                {children}
            </h3>
            {aside}
        </div>
    );
}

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
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition ${focusRing} ${tone === "brand"
                ? "bg-[#E62E77]/10 text-[#E62E77] hover:bg-[#E62E77] hover:text-white"
                : "text-gray-500 hover:bg-gray-100 hover:text-[#2b2430]"
                }`}
        >
            {children}
        </button>
    );
}

function Skeleton() {
    return (
        <div className="motion-safe:animate-pulse" aria-hidden="true">
            {Array.from({ length: 6 }).map((_, i) => (
                <div
                    key={i}
                    className="flex items-center gap-4 border-b border-gray-100 px-4 py-4 last:border-0"
                >
                    <div className="h-11 w-11 rounded-xl bg-gray-200" />
                    <div className="flex-1 space-y-2">
                        <div className="h-3 w-40 max-w-full rounded bg-gray-200" />
                        <div className="h-2.5 w-28 max-w-full rounded bg-gray-100" />
                    </div>
                    <div className="hidden h-4 w-24 rounded bg-gray-200 sm:block" />
                    <div className="hidden h-4 w-16 rounded bg-gray-200 lg:block" />
                    <div className="h-4 w-16 rounded bg-gray-200" />
                </div>
            ))}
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
        <div className="flex flex-col items-center justify-center px-4 py-20 text-center">
            <div
                className={`mb-4 flex h-14 w-14 items-center justify-center rounded-2xl ${tone === "danger"
                    ? "bg-red-50 text-red-500"
                    : "bg-[#E62E77]/10 text-[#E62E77]"
                    }`}
            >
                {icon}
            </div>
            <h3 className="text-base font-bold text-[#2b2430]">{title}</h3>
            <p className="mt-1 max-w-sm text-sm text-gray-500">{text}</p>
            {action && <div className="mt-5">{action}</div>}
        </div>
    );
}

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
            className={`fixed inset-0 ${zIndex} flex items-end justify-center bg-[#1d1720]/55 backdrop-blur-sm sm:items-center sm:p-5`}
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onClose();
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby={labelledBy}
                className={`flex max-h-[94vh] w-full ${maxWidth} flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl`}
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
    product: ComboProductInfo;
    onClose: () => void;
}) {
    const outOfStock = product.stock !== null && product.stock <= 0;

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
                    className="text-base font-bold text-[#2b2430]"
                >
                    Product details
                </h3>

                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close product details"
                    className={`flex h-9 w-9 items-center justify-center rounded-lg text-gray-500 transition hover:bg-gray-100 hover:text-[#2b2430] ${focusRing}`}
                >
                    <X size={18} />
                </button>
            </div>

            <div className="overflow-y-auto p-5">
                <div className="mb-5 flex justify-center rounded-2xl bg-[#faf7f8] p-3">
                    {product.image ? (
                        <Image
                            src={product.image}
                            alt={product.title}
                            width={500}
                            height={500}
                            className="h-52 w-full rounded-xl object-contain"
                        />
                    ) : (
                        <div className="flex h-52 w-full flex-col items-center justify-center gap-2 text-gray-300">
                            <ImageIcon size={36} />
                            <span className="text-xs">No product image</span>
                        </div>
                    )}
                </div>

                <h4 className="text-lg font-bold text-[#2b2430]">{product.title}</h4>

                <p className="mt-2 text-sm leading-6 text-gray-500">
                    {product.description || "No description available."}
                </p>

                <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-4 rounded-2xl bg-[#faf7f8] p-4">
                    <DetailItem label="Price" value={formatPrice(product.price)} />
                    <DetailItem label="Category" value={product.categoryName} />
                    <DetailItem label="SKU" value={product.sku || "—"} />
                    <DetailItem
                        label="Stock"
                        value={
                            product.stock === null ? (
                                "—"
                            ) : outOfStock ? (
                                <span className="text-red-600">Out of stock</span>
                            ) : (
                                `${product.stock} in stock`
                            )
                        }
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
    onEdit,
}: {
    combo: ComboPack;
    onClose: () => void;
    onEdit?: (combo: ComboPack) => void;
}) {
    const [products, setProducts] = useState<ComboProductInfo[]>([]);
    const [categoryName, setCategoryName] = useState("Loading…");
    const [productsLoading, setProductsLoading] = useState(true);
    const [selectedProduct, setSelectedProduct] = useState<ComboProductInfo | null>(
        null
    );

    const closeRef = useRef<HTMLButtonElement>(null);

    // Escape key closes the top-most modal
    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key !== "Escape") return;
            if (selectedProduct) setSelectedProduct(null);
            else onClose();
        };

        document.addEventListener("keydown", handleKeyDown);
        return () => document.removeEventListener("keydown", handleKeyDown);
    }, [onClose, selectedProduct]);

    // Lock page scroll + focus the close button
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
    const hasSavings =
        (pricing?.regularPrice ?? 0) > (pricing?.comboPrice ?? 0);

    return (
        <>
            <ModalShell
                labelledBy="combo-modal-title"
                onClose={onClose}
                zIndex="z-[100]"
                maxWidth="max-w-4xl"
            >
                {/* Header */}
                <div className="border-b border-gray-100 px-5 pb-4 pt-5 sm:px-7 sm:pt-6">
                    <div className="flex items-start justify-between gap-4">
                        <div className="flex min-w-0 items-center gap-4">
                            <ComboAvatar name={combo.name} size="lg" />

                            <div className="min-w-0">
                                <h2
                                    id="combo-modal-title"
                                    className="truncate text-lg font-bold text-[#2b2430] sm:text-2xl"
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
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-gray-500 transition hover:bg-gray-100 hover:text-[#2b2430] ${focusRing}`}
                        >
                            <X size={20} />
                        </button>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
                        <StatusBadge status={combo.comboStatus} />

                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-600">
                            <Layers3 size={13} className="text-[#E62E77]" />
                            {categoryName}
                        </span>

                        {combo.featured && (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600">
                                <Star size={13} fill="currentColor" />
                                Featured
                            </span>
                        )}

                        {combo.badge && <BadgeChip>{combo.badge}</BadgeChip>}
                    </div>
                </div>

                {/* Body */}
                <div className="overflow-y-auto">
                    <div className="grid gap-6 p-5 sm:p-7 md:grid-cols-[minmax(0,1fr)_300px] md:gap-8">
                        {/* Pricing + record info (first on mobile, right column on desktop) */}
                        <aside className="space-y-4 md:order-last">
                            <div className="rounded-2xl bg-[#2b2430] p-5 text-white md:sticky md:top-0">
                                <p className="flex items-center gap-1.5 text-xs font-medium text-white/70">
                                    <BadgePercent size={14} />
                                    Combo price
                                </p>
                                <p className="mt-1.5 text-3xl font-bold tracking-tight">
                                    {formatPrice(pricing?.comboPrice, pricing?.currency)}
                                </p>

                                <div className="mt-2 flex flex-wrap items-center gap-2">
                                    {hasSavings && (
                                        <span className="text-sm text-white/60 line-through">
                                            {formatPrice(pricing?.regularPrice, pricing?.currency)}
                                        </span>
                                    )}
                                    <span className="rounded-md bg-[#E62E77] px-2 py-0.5 text-xs font-bold text-white">
                                        Save {pricing?.discountPercentage ?? 0}%
                                    </span>
                                </div>

                                <dl className="mt-5 space-y-3 border-t border-dashed border-white/25 pt-4 text-sm">
                                    <div className="flex items-center justify-between gap-3">
                                        <dt className="text-white/70">Regular price</dt>
                                        <dd className="font-semibold">
                                            {formatPrice(pricing?.regularPrice, pricing?.currency)}
                                        </dd>
                                    </div>
                                    <div className="flex items-center justify-between gap-3">
                                        <dt className="text-white/70">Customer saves</dt>
                                        <dd className="font-semibold text-[#ff9dbf]">
                                            {formatPrice(pricing?.totalSavings, pricing?.currency)}
                                        </dd>
                                    </div>
                                </dl>
                            </div>

                            <div className="rounded-2xl bg-[#faf7f8] p-4">
                                <SectionTitle icon={<Clock3 size={16} />}>
                                    Record information
                                </SectionTitle>

                                <div className="grid grid-cols-2 gap-4">
                                    <DetailItem
                                        label="Created by"
                                        value={combo.createdByName || "Admin"}
                                    />
                                    <DetailItem
                                        label="Created on"
                                        value={formatDate(combo.createdAt)}
                                    />
                                    <DetailItem
                                        label="Updated by"
                                        value={combo.updatedByName || "—"}
                                    />
                                    <DetailItem
                                        label="Updated on"
                                        value={formatDate(combo.updatedAt)}
                                    />
                                </div>
                            </div>
                        </aside>

                        {/* Main column */}
                        <div className="min-w-0 space-y-8">
                            <section>
                                <SectionTitle icon={<PackageOpen size={17} />}>
                                    Description
                                </SectionTitle>
                                <p className="whitespace-pre-line text-sm leading-6 text-gray-600">
                                    {combo.description || "No description available."}
                                </p>
                            </section>

                            <section>
                                <SectionTitle
                                    icon={<ShoppingBag size={17} />}
                                    aside={
                                        <span className="text-xs font-semibold text-gray-500">
                                            {combo.products?.length ?? 0}{" "}
                                            {(combo.products?.length ?? 0) === 1
                                                ? "product"
                                                : "products"}
                                        </span>
                                    }
                                >
                                    Included products
                                </SectionTitle>

                                {productsLoading ? (
                                    <div className="divide-y divide-gray-100 motion-safe:animate-pulse">
                                        {Array.from({
                                            length: combo.products?.length || 2,
                                        }).map((_, i) => (
                                            <div key={i} className="flex items-center gap-3 py-3">
                                                <div className="h-14 w-14 rounded-xl bg-gray-200" />
                                                <div className="flex-1 space-y-2">
                                                    <div className="h-3 w-36 max-w-full rounded bg-gray-200" />
                                                    <div className="h-3 w-24 rounded bg-gray-100" />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : orderedProducts.length ? (
                                    <ul className="divide-y divide-gray-100 rounded-2xl border border-gray-100">
                                        {orderedProducts.map(({ product, quantity }, index) => (
                                            <li
                                                key={`${product.id}-${index}`}
                                                className="flex items-center gap-3 p-3"
                                            >
                                                <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#faf7f8]">
                                                    {product.image ? (
                                                        <Image
                                                            src={product.image}
                                                            alt={product.title}
                                                            width={500}
                                                            height={500}
                                                            className="h-full w-full object-cover"
                                                        />
                                                    ) : (
                                                        <ImageIcon size={22} className="text-gray-300" />
                                                    )}
                                                </div>

                                                <div className="min-w-0 flex-1">
                                                    <p className="truncate text-sm font-semibold text-[#2b2430]">
                                                        {product.title}
                                                    </p>
                                                    <p className="mt-0.5 truncate text-xs text-gray-400">
                                                        {product.categoryName}
                                                    </p>
                                                    <p className="mt-1 text-xs text-gray-500">
                                                        {formatPrice(product.price)} × {quantity}
                                                    </p>
                                                </div>

                                                <div className="hidden text-right sm:block">
                                                    <p className="text-sm font-bold text-[#2b2430]">
                                                        {formatPrice(product.price * quantity)}
                                                    </p>
                                                </div>

                                                <IconButton
                                                    label={`View details for ${product.title}`}
                                                    tone="brand"
                                                    onClick={() => setSelectedProduct(product)}
                                                >
                                                    <Eye size={16} />
                                                </IconButton>
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <p className="rounded-xl bg-gray-50 p-4 text-center text-sm text-gray-400">
                                        No products added to this combo.
                                    </p>
                                )}
                            </section>

                            <section>
                                <SectionTitle icon={<CalendarDays size={17} />}>
                                    Availability
                                </SectionTitle>

                                <div className="flex items-center gap-4 rounded-2xl border border-gray-100 p-4">
                                    <div className="flex-1">
                                        <DetailItem
                                            label="Starts"
                                            value={formatDate(combo.availability?.startDate)}
                                        />
                                    </div>
                                    <ChevronRight size={18} className="shrink-0 text-gray-300" />
                                    <div className="flex-1">
                                        <DetailItem
                                            label="Ends"
                                            value={formatDate(combo.availability?.endDate)}
                                        />
                                    </div>
                                </div>
                            </section>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="flex flex-col-reverse gap-2 border-t border-gray-100 bg-white px-5 py-4 sm:flex-row sm:justify-end sm:px-7">
                    <button
                        type="button"
                        onClick={onClose}
                        className={`${secondaryButton} h-11`}
                    >
                        Close
                    </button>

                    {onEdit && (
                        <button
                            type="button"
                            onClick={() => {
                                onClose();
                                onEdit(combo);
                            }}
                            className={`${primaryButton} h-11`}
                        >
                            <Pencil size={15} />
                            Edit combo
                        </button>
                    )}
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
/* Price cell (shared by table + mobile list)                                 */
/* -------------------------------------------------------------------------- */

function PriceCell({
    combo,
    align = "left",
}: {
    combo: ComboPack;
    align?: "left" | "right";
}) {
    const pricing = combo.pricing;
    const hasSavings =
        (pricing?.regularPrice ?? 0) > (pricing?.comboPrice ?? 0);

    return (
        <div className={align === "right" ? "text-right" : ""}>
            <p className="whitespace-nowrap text-sm font-bold text-[#2b2430]">
                {formatPrice(pricing?.comboPrice, pricing?.currency)}
            </p>
            <p
                className={`mt-0.5 flex items-center gap-1.5 text-xs ${align === "right" ? "justify-end" : ""
                    }`}
            >
                {hasSavings && (
                    <span className="whitespace-nowrap text-gray-400 line-through">
                        {formatPrice(pricing?.regularPrice, pricing?.currency)}
                    </span>
                )}
                <span className="whitespace-nowrap font-semibold text-emerald-600">
                    -{pricing?.discountPercentage ?? 0}%
                </span>
            </p>
        </div>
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
    const [statusFilter, setStatusFilter] = useState<ComboPackStatus>(
        ComboPackStatus.ALL
    );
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
            setError(
                "We couldn't load your combo packs. Check your connection and try again."
            );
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

            if (
                categoryFilter !== "all" &&
                getComboCategoryId(combo) !== categoryFilter
            ) {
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
        setStatusFilter(ComboPackStatus.ALL);
        setCategoryFilter("all");
    };

    const closeDetails = useCallback(() => setSelectedCombo(null), []);

    const tabs: { key: ComboPackStatus; label: string; count: number }[] = [
        { key: ComboPackStatus.ALL, label: "All", count: stats.total },
        { key: ComboPackStatus.ACTIVE, label: "Active", count: stats.active },
        { key: ComboPackStatus.INACTIVE, label: "Inactive", count: stats.inactive },
    ];

    const inputBase =
        "h-11 w-full rounded-xl border border-gray-200 bg-white text-sm text-[#2b2430] outline-none transition placeholder:text-gray-400 focus:border-[#E62E77] focus:ring-4 focus:ring-[#E62E77]/10";

    return (
        <div className="min-h-screen ">
            <div className="">
                {/* Heading */}
                <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-[#2b2430] sm:text-3xl">
                            Combo packs
                        </h1>
                        <p className="mt-1 text-sm text-gray-500">
                            Bundle products at a special price and manage what customers see.
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={fetchComboPacks}
                            disabled={loading}
                            className={`${secondaryButton} h-11 flex-1 sm:flex-none`}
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
                                className={`${primaryButton} h-11 flex-1 shadow-[0_6px_16px_rgba(230,46,119,0.25)] sm:flex-none`}
                            >
                                <Plus size={18} />
                                Create combo
                            </button>
                        )}
                    </div>
                </div>

                {/* Table card */}
                <div className="overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-[0_1px_2px_rgba(43,36,48,0.04)]">
                    {/* Toolbar */}
                    <div className="space-y-3 border-b border-gray-100 p-3 sm:p-4">
                        {/* Status tabs (double as summary counts) */}
                        <div className="-mx-1 overflow-x-auto px-1">
                            <div
                                role="group"
                                aria-label="Filter by status"
                                className="inline-flex gap-1 rounded-xl bg-[#faf7f8] p-1"
                            >
                                {tabs.map((tab) => {
                                    const selected = statusFilter === tab.key;

                                    return (
                                        <button
                                            key={tab.key}
                                            type="button"
                                            aria-pressed={selected}
                                            onClick={() => setStatusFilter(tab.key)}
                                            className={`inline-flex h-9 items-center gap-2 whitespace-nowrap rounded-lg px-3.5 text-sm font-semibold transition ${focusRing} ${selected
                                                ? "bg-white text-[#2b2430] shadow-sm ring-1 ring-gray-200"
                                                : "text-gray-500 hover:text-[#2b2430]"
                                                }`}
                                        >
                                            {tab.label}
                                            <span
                                                className={`rounded-md px-1.5 py-0.5 text-xs font-bold ${selected
                                                    ? "bg-[#E62E77] text-white"
                                                    : "bg-gray-200/70 text-gray-500"
                                                    }`}
                                            >
                                                {loading ? "–" : tab.count}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_220px_auto]">
                            <div className="relative">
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
                                    className={`inline-flex h-11 items-center justify-center gap-1.5 rounded-xl px-3 text-sm font-semibold text-gray-500 transition hover:bg-[#E62E77]/10 hover:text-[#E62E77] ${focusRing}`}
                                >
                                    <X size={15} />
                                    Clear
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Content */}
                    <div>
                        {loading ? (
                            <Skeleton />
                        ) : error ? (
                            <EmptyState
                                tone="danger"
                                icon={<AlertCircle size={26} />}
                                title="Couldn't load combo packs"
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
                                            <tr className="border-b border-gray-100 bg-[#faf7f8]/70 text-xs text-gray-500">
                                                <th className="px-5 py-3 font-semibold">Combo pack</th>
                                                <th className="px-4 py-3 font-semibold">Category</th>
                                                <th className="px-4 py-3 font-semibold">Products</th>
                                                <th className="px-4 py-3 font-semibold">Price</th>
                                                <th className="px-4 py-3 font-semibold">Status</th>
                                                <th className="px-4 py-3 font-semibold">Created</th>
                                                <th className="px-5 py-3 text-right font-semibold">
                                                    <span className="sr-only">Actions</span>
                                                </th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {visibleCombos.map((combo) => (
                                                <tr
                                                    key={combo.id}
                                                    onClick={() => setSelectedCombo(combo)}
                                                    className="group cursor-pointer border-b border-gray-100 transition-colors last:border-0 hover:bg-[#fdf6f9]"
                                                >
                                                    <td className="px-5 py-4">
                                                        <div className="flex min-w-[240px] items-center gap-3.5">
                                                            <ComboAvatar name={combo.name} />

                                                            <div className="min-w-0">
                                                                <div className="flex items-center gap-1.5">
                                                                    <button
                                                                        type="button"
                                                                        onClick={(e) => {
                                                                            e.stopPropagation();
                                                                            setSelectedCombo(combo);
                                                                        }}
                                                                        className={`max-w-[240px] truncate rounded text-left text-sm font-bold text-[#2b2430] hover:text-[#E62E77] ${focusRing}`}
                                                                    >
                                                                        {combo.name}
                                                                    </button>
                                                                    {combo.featured && (
                                                                        <Star
                                                                            size={14}
                                                                            fill="#EAB308"
                                                                            className="shrink-0 text-amber-400"
                                                                            aria-label="Featured"
                                                                        />
                                                                    )}
                                                                </div>
                                                                <div className="mt-0.5 flex items-center gap-2">
                                                                    <p className="max-w-[220px] truncate text-xs text-gray-400">
                                                                        {combo.subtitle || "No subtitle"}
                                                                    </p>
                                                                    {combo.badge && (
                                                                        <span className="max-w-[140px]">
                                                                            <BadgeChip>{combo.badge}</BadgeChip>
                                                                        </span>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </td>

                                                    <td className="px-4 py-4">
                                                        <span className="inline-flex max-w-[170px] items-center gap-1.5 text-sm text-gray-600">
                                                            <Layers3
                                                                size={14}
                                                                className="shrink-0 text-[#E62E77]"
                                                            />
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
                                                        <PriceCell combo={combo} />
                                                    </td>

                                                    <td className="px-4 py-4">
                                                        <StatusBadge status={combo.comboStatus} />
                                                    </td>

                                                    <td className="px-4 py-4">
                                                        <span className="whitespace-nowrap text-sm text-gray-500">
                                                            {formatDate(combo.createdAt)}
                                                        </span>
                                                    </td>

                                                    <td className="px-5 py-4">
                                                        <div className="flex justify-end gap-1 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100 lg:opacity-40">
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

                                {/* Mobile / tablet list */}
                                <ul className="divide-y divide-gray-100 lg:hidden">
                                    {visibleCombos.map((combo) => (
                                        <li key={combo.id} className="flex items-stretch">
                                            <button
                                                type="button"
                                                onClick={() => setSelectedCombo(combo)}
                                                className={`flex min-w-0 flex-1 items-center gap-3 p-4 text-left transition hover:bg-[#fdf6f9] ${focusRing}`}
                                            >
                                                <ComboAvatar name={combo.name} />

                                                <div className="min-w-0 flex-1">
                                                    <div className="flex items-center gap-1.5">
                                                        <p className="truncate text-sm font-bold text-[#2b2430]">
                                                            {combo.name}
                                                        </p>
                                                        {combo.featured && (
                                                            <Star
                                                                size={13}
                                                                fill="#EAB308"
                                                                className="shrink-0 text-amber-400"
                                                                aria-label="Featured"
                                                            />
                                                        )}
                                                    </div>

                                                    <p className="mt-0.5 truncate text-xs text-gray-400">
                                                        {combo.subtitle || "No subtitle"}
                                                    </p>

                                                    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5">
                                                        <StatusBadge status={combo.comboStatus} />
                                                        <span className="inline-flex items-center gap-1 text-xs text-gray-500">
                                                            <Package size={12} className="text-gray-400" />
                                                            {combo.products?.length ?? 0} items
                                                        </span>
                                                        <span className="inline-flex max-w-[140px] items-center gap-1 text-xs text-gray-500">
                                                            <Layers3
                                                                size={12}
                                                                className="shrink-0 text-[#E62E77]"
                                                            />
                                                            <span className="truncate">
                                                                {categoryMap[getComboCategoryId(combo)] ||
                                                                    NOT_AVAILABLE}
                                                            </span>
                                                        </span>
                                                    </div>
                                                </div>

                                                <PriceCell combo={combo} align="right" />
                                            </button>

                                            <div className="flex items-center pr-3">
                                                <IconButton
                                                    label="Edit combo"
                                                    onClick={() => onEdit?.(combo)}
                                                >
                                                    <Pencil size={15} />
                                                </IconButton>
                                            </div>
                                        </li>
                                    ))}
                                </ul>

                                {/* Footer: count + show more */}
                                <div className="flex flex-col items-center gap-3 border-t border-gray-100 px-4 py-4 sm:flex-row sm:justify-between">
                                    <p
                                        className="text-xs text-gray-500"
                                        aria-live="polite"
                                    >
                                        Showing {visibleCombos.length} of{" "}
                                        {filteredCombos.length}
                                        {hasFilters && ` (${combos.length} total)`}
                                    </p>

                                    {filteredCombos.length > visibleCount && (
                                        <button
                                            type="button"
                                            onClick={() => setVisibleCount((n) => n + PAGE_SIZE)}
                                            className={`${secondaryButton} h-10`}
                                        >
                                            Show more
                                        </button>
                                    )}
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>

            {selectedCombo && (
                <ComboPackDetailsModal
                    combo={selectedCombo}
                    onClose={closeDetails}
                    onEdit={onEdit}
                />
            )}
        </div>
    );
}