/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ShoppingBag,
  ArrowUpRight,
  Heart,
  Check,
  Plus,
  Loader2,
  RefreshCw,
  PackageOpen,
} from "lucide-react";

import { useStore } from "@/app/context/StoreContext";
import { getPublishedProductsByFilter } from "@/app/server/services/product/productfirebaseactions";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

// Only the fields this section actually reads. If your ProductListItem
// already has all of these, you can replace this with:
//   import { ProductListItem } from "@/app/server/services/product/productType";
//   type Product = ProductListItem;
interface Product {
  id: string;
  name?: string;
  price?: number | string | null;
  oldPrice?: number | string | null;
  stock?: number | null;
  image?: string | null;
  category?: string | null;
  subtitle?: string | null;
}

interface Pricing {
  price: number;
  oldPrice: number;
  hasDiscount: boolean;
  discountPct: number;
  isOutOfStock: boolean;
}

interface TileProps {
  product: Product;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onAdd: () => void;
  isAdding: boolean;
  isAdded: boolean;
  canAdd: boolean;
}

/* ------------------------------------------------------------------ */
/* Design tokens                                                       */
/* ------------------------------------------------------------------ */
// Brand accent is #E62E77 (used in the Tailwind classes below).
const INK = "#1c1917";

// 1 featured tile (2x2) + 8 small tiles = 3 full rows on lg screens
const PRODUCT_LIMIT = 9;

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */
function getPricing(product: Product): Pricing {
  const price = Number(product.price || 0);
  const oldPrice = Number(product.oldPrice || 0);
  const hasDiscount = oldPrice > price && price > 0;
  const discountPct = hasDiscount
    ? Math.round(((oldPrice - price) / oldPrice) * 100)
    : 0;
  const isOutOfStock = Number(product.stock ?? 0) <= 0;

  return { price, oldPrice, hasDiscount, discountPct, isOutOfStock };
}

const formatBDT = (value: number): string =>
  `৳${Number(value).toLocaleString("en-BD")}`;

/* ------------------------------------------------------------------ */
/* Small pieces                                                        */
/* ------------------------------------------------------------------ */
function FavoriteButton({
  active,
  onToggle,
  className = "",
}: {
  active: boolean;
  onToggle: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={active}
      aria-label={active ? "Remove from favorites" : "Save to favorites"}
      className={`flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow-sm backdrop-blur transition hover:bg-white active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E62E77] ${className}`}
    >
      <Heart
        size={16}
        className={active ? "fill-[#E62E77] text-[#E62E77]" : "text-stone-700"}
      />
    </button>
  );
}

function Badges({
  hasDiscount,
  discountPct,
  isOutOfStock,
}: Pick<Pricing, "hasDiscount" | "discountPct" | "isOutOfStock">) {
  if (!hasDiscount && !isOutOfStock) return null;

  return (
    <div className="pointer-events-none absolute left-3 top-3 flex flex-col items-start gap-1.5">
      {isOutOfStock ? (
        <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-stone-800 shadow-sm">
          Sold out
        </span>
      ) : (
        <span className="rounded-full bg-[#E62E77] px-3 py-1 text-xs font-semibold text-white shadow-sm">
          {discountPct}% off
        </span>
      )}
    </div>
  );
}

function Price({
  price,
  oldPrice,
  hasDiscount,
  light = false,
}: Pick<Pricing, "price" | "oldPrice" | "hasDiscount"> & {
  light?: boolean;
}) {
  return (
    <div className="flex items-baseline gap-2">
      <span
        className={`text-base font-semibold ${
          light ? "text-white" : "text-stone-900"
        }`}
      >
        {formatBDT(price)}
      </span>
      {hasDiscount && (
        <span
          className={`text-xs line-through ${
            light ? "text-white/60" : "text-stone-400"
          }`}
        >
          {formatBDT(oldPrice)}
        </span>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Featured tile (big, image-led)                                      */
/* ------------------------------------------------------------------ */
function FeaturedTile({
  product,
  isFavorite,
  onToggleFavorite,
  onAdd,
  isAdding,
  isAdded,
  canAdd,
}: TileProps) {
  const pricing = getPricing(product);
  const href = `/product/${encodeURIComponent(product.id)}`;
  const disabled = pricing.isOutOfStock || isAdding || !canAdd;

  return (
    <article className="col-span-2 flex flex-col lg:row-span-2">
      <div className="group relative aspect-[4/3] w-full overflow-hidden rounded-3xl bg-stone-200 sm:aspect-[16/10] lg:aspect-auto lg:min-h-[520px] lg:flex-1">
        {product.image ? (
          <Image
            src={product.image}
            alt={product.name || "Handmade product"}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className={`object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-[1.03] ${
              pricing.isOutOfStock ? "grayscale" : ""
            }`}
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-stone-500">
            No image
          </div>
        )}

        {/* Whole image is a link to the product page */}
        <Link
          href={href}
          aria-label={`View ${product.name ?? "product"}`}
          className="absolute inset-0 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-[#E62E77]"
        />

        {/* Readability gradient */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />

        <Badges {...pricing} />

        <FavoriteButton
          active={isFavorite}
          onToggle={onToggleFavorite}
          className="absolute right-3 top-3"
        />

        {/* Overlay content */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-4 sm:p-6">
          <div className="min-w-0 space-y-1.5">
            <p className="text-xs font-medium text-white/75">
              {product.category || "Handmade"}
            </p>
            <h3 className="line-clamp-2 text-xl font-semibold leading-snug text-white sm:text-2xl">
              {product.name}
            </h3>
            {product.subtitle && (
              <p className="line-clamp-1 max-w-md text-sm text-white/75">
                {product.subtitle}
              </p>
            )}
            <Price {...pricing} light />
          </div>

          <button
            type="button"
            disabled={disabled}
            onClick={onAdd}
            className="pointer-events-auto inline-flex shrink-0 items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-stone-900 shadow-lg transition hover:bg-[#E62E77] hover:text-white active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:bg-white disabled:hover:text-stone-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black/40 sm:px-5"
          >
            {isAdded ? (
              <>
                <Check size={16} />
                Added
              </>
            ) : isAdding ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Adding
              </>
            ) : pricing.isOutOfStock ? (
              "Sold out"
            ) : (
              <>
                <ShoppingBag size={16} />
                Add to bag
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}

/* ------------------------------------------------------------------ */
/* Regular tile                                                        */
/* ------------------------------------------------------------------ */
function ProductTile({
  product,
  isFavorite,
  onToggleFavorite,
  onAdd,
  isAdding,
  isAdded,
  canAdd,
}: TileProps) {
  const pricing = getPricing(product);
  const href = `/product/${encodeURIComponent(product.id)}`;
  const disabled = pricing.isOutOfStock || isAdding || !canAdd;
  const productName = product.name ?? "product";

  return (
    <article className="group flex flex-col">
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-stone-100">
        <Link
          href={href}
          aria-label={`View ${productName}`}
          className="block h-full w-full focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-[#E62E77]"
        >
          {product.image ? (
            <Image
              src={product.image}
              alt={product.name || "Handmade product"}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className={`object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105 ${
                pricing.isOutOfStock ? "opacity-60 grayscale" : ""
              }`}
            />
          ) : (
            <div className="flex h-full items-center justify-center text-xs text-stone-500">
              No image
            </div>
          )}
        </Link>

        <Badges {...pricing} />

        <FavoriteButton
          active={isFavorite}
          onToggle={onToggleFavorite}
          className="absolute right-2.5 top-2.5"
        />

        {/* Always-visible add button: works on touch and desktop */}
        <button
          type="button"
          disabled={disabled}
          onClick={onAdd}
          aria-label={
            pricing.isOutOfStock
              ? `${productName} is sold out`
              : `Add ${productName} to bag`
          }
          className={`absolute bottom-2.5 right-2.5 flex h-10 w-10 items-center justify-center rounded-full shadow-md transition active:scale-90 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E62E77] focus-visible:ring-offset-2 ${
            isAdded
              ? "bg-emerald-600 text-white"
              : "bg-white text-stone-900 hover:bg-[#E62E77] hover:text-white"
          }`}
        >
          {isAdded ? (
            <Check size={18} />
          ) : isAdding ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <Plus size={18} />
          )}
        </button>
      </div>

      <div className="mt-3 space-y-1">
        <p className="truncate text-xs text-stone-500">
          {product.category || "Handmade"}
        </p>

        <Link
          href={href}
          className="line-clamp-1 text-sm font-medium text-stone-900 transition-colors hover:text-[#E62E77] sm:text-[15px]"
        >
          {product.name}
        </Link>

        <Price {...pricing} />
      </div>
    </article>
  );
}

/* ------------------------------------------------------------------ */
/* Loading skeleton (matches the real layout)                          */
/* ------------------------------------------------------------------ */
function GridSkeleton() {
  return (
    <>
      <div className="col-span-2 lg:row-span-2">
        <div className="aspect-[4/3] w-full animate-pulse rounded-3xl bg-stone-200 sm:aspect-[16/10] lg:aspect-auto lg:h-full lg:min-h-[520px]" />
      </div>
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="space-y-3">
          <div className="aspect-[4/5] w-full animate-pulse rounded-2xl bg-stone-200" />
          <div className="h-3 w-1/3 animate-pulse rounded bg-stone-200" />
          <div className="h-4 w-4/5 animate-pulse rounded bg-stone-200" />
          <div className="h-4 w-1/2 animate-pulse rounded bg-stone-200" />
        </div>
      ))}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Main section                                                        */
/* ------------------------------------------------------------------ */
export default function HandMade() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [hasError, setHasError] = useState<boolean>(false);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [addingId, setAddingId] = useState<string | null>(null);
  const [addedId, setAddedId] = useState<string | null>(null);

  const { addToCart } = useStore();

  // Fetch handmade products (also used by the Retry button)
  const fetchHandmadeProducts = useCallback(
    async (isActive: () => boolean = () => true): Promise<void> => {
      try {
        setLoading(true);
        setHasError(false);

        const result = await getPublishedProductsByFilter({
          tag: "all",
          categoryType: "handmade",
          productLimit: PRODUCT_LIMIT,
        });

        if (isActive()) {
          setProducts(
            Array.isArray(result) ? (result as unknown as Product[]) : []
          );
        }
      } catch (error) {
        console.error("Failed to load handmade products:", error);
        if (isActive()) {
          setProducts([]);
          setHasError(true);
        }
      } finally {
        if (isActive()) setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    let isMounted = true;
    fetchHandmadeProducts(() => isMounted);
    return () => {
      isMounted = false;
    };
  }, [fetchHandmadeProducts]);

  const toggleFavorite = (productId: string): void => {
    setFavorites((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  const handleAddToCart = async (product: Product): Promise<void> => {
    if (!addToCart || addingId || !product) return;

    try {
      setAddingId(product.id);

      await Promise.resolve(
        addToCart({
          id: `product-${product.id}`,
          productId: product.id,
          name: product.name as string,
          price: Number(product.price) || 0,
          image: product.image as string,
          stock: product.stock as number,
        })
      );

      setAddedId(product.id);
      setTimeout(() => {
        setAddedId((prev) => (prev === product.id ? null : prev));
      }, 1600);
    } catch (error) {
      console.error("Failed to add product to cart:", error);
    } finally {
      setAddingId(null);
    }
  };

  const visibleProducts = products.slice(0, PRODUCT_LIMIT);
  const [featured, ...rest] = visibleProducts;

  const tileProps = (product: Product): TileProps => ({
    product,
    isFavorite: favorites.includes(product.id),
    onToggleFavorite: () => toggleFavorite(product.id),
    onAdd: () => {
      void handleAddToCart(product);
    },
    isAdding: addingId === product.id,
    isAdded: addedId === product.id,
    canAdd: Boolean(addToCart),
  });

  return (
    <section
      aria-labelledby="handmade-heading"
      className="bg-[#fafaf9] py-14 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 flex flex-col gap-5 sm:mb-10 md:flex-row md:items-end md:justify-between">
          <div className="max-w-xl">
            <h2
              id="handmade-heading"
              className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl"
              style={{ color: INK }}
            >
              Made by hand, made to last
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-stone-600 sm:text-base">
              Small-batch pieces from independent makers. Every item is crafted
              in limited numbers, so when it&apos;s gone, it&apos;s gone.
            </p>
          </div>

          <Link
            href="/shop?category=handmade"
            className="group inline-flex w-fit items-center gap-2 rounded-full border border-stone-300 bg-white px-5 py-2.5 text-sm font-semibold text-stone-900 transition hover:border-[#E62E77] hover:bg-[#E62E77] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E62E77] focus-visible:ring-offset-2"
          >
            Shop all handmade
            <ArrowUpRight
              size={16}
              className="motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5"
            />
          </Link>
        </div>

        {/* Grid */}
        <div
          className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-10"
          aria-busy={loading}
        >
          {loading && <GridSkeleton />}

          {!loading && featured && <FeaturedTile {...tileProps(featured)} />}

          {!loading &&
            rest.map((product) => (
              <ProductTile key={product.id} {...tileProps(product)} />
            ))}
        </div>

        {/* Error state */}
        {!loading && hasError && (
          <div className="mt-6 rounded-3xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center">
            <RefreshCw size={26} className="mx-auto mb-3 text-stone-500" />
            <h3 className="text-lg font-semibold text-stone-900">
              Couldn&apos;t load products
            </h3>
            <p className="mt-1 text-sm text-stone-600">
              Check your connection and try again.
            </p>
            <button
              type="button"
              onClick={() => {
                void fetchHandmadeProducts();
              }}
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#E62E77] px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E62E77] focus-visible:ring-offset-2"
            >
              <RefreshCw size={15} />
              Try again
            </button>
          </div>
        )}

        {/* Empty state */}
        {!loading && !hasError && visibleProducts.length === 0 && (
          <div className="mt-6 rounded-3xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center">
            <PackageOpen size={28} className="mx-auto mb-3 text-stone-500" />
            <h3 className="text-lg font-semibold text-stone-900">
              No handmade products yet
            </h3>
            <p className="mt-1 text-sm text-stone-600">
              New pieces are added regularly. Browse the rest of the shop in the
              meantime.
            </p>
            <Link
              href="/shop"
              className="mt-5 inline-flex items-center gap-2 rounded-full border border-stone-300 px-5 py-2.5 text-sm font-semibold text-stone-900 transition hover:border-[#E62E77] hover:text-[#E62E77]"
            >
              Browse the shop
              <ArrowUpRight size={15} />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}