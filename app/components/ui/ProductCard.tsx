import Image from "next/image";
import Link from "next/link";
import ProductActions from "./ProductActions";
import ProductFavoriteButton from "./ProductFavoriteButton";
import ProductTags, { type ProductTag } from "./ProductTags";
import type { Product } from "@/app/data/products";
import { getProductOptions } from "@/app/utils/productOptions";

type ProductCardItem = {
  id: string | number;
  name: string;
  category: string;
  subcategory?: string;
  price: number;
  oldPrice?: number;
  image: string;
  tags: readonly ProductTag[];
  rating?: number;
  reviewCount?: number;
  stock?: number;
  options?: { name: string; values: string[] }[];
  specifications?: Product["specifications"];
  sizes?: string[];
  colors?: string[];
};

type Props = {
  product: ProductCardItem;
  href: string;
  cartId: string;
  sizes?: string;
  eagerImage?: boolean;
  animationDelay?: number;
};

export default function ProductCard({
  product,
  href,
  cartId,
  sizes = "(max-width: 640px) 50vw, 25vw",
  eagerImage = false,
  animationDelay,
}: Props) {
  const discount = product.oldPrice && product.oldPrice > product.price
    ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
    : undefined;
  const rating = typeof product.rating === "number" ? product.rating : undefined;
  const reviewCount = typeof product.reviewCount === "number" ? product.reviewCount : undefined;
  const hasRating = rating !== undefined
    && rating >= 0
    && rating <= 5
    && reviewCount !== undefined
    && reviewCount > 0;
  const stars = hasRating
    ? `${"★".repeat(Math.round(rating))}${"☆".repeat(5 - Math.round(rating))}`
    : "☆☆☆☆☆";
  const isOutOfStock = typeof product.stock === "number" && product.stock <= 0;

  return (
    <article
      style={animationDelay === undefined ? undefined : { animationDelay: `${animationDelay}ms` }}
      className={`glass-card group relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/80 bg-white/65 p-2.5 shadow-[0_6px_18px_rgba(23,27,24,0.05)] transition-all duration-300 ease-out hover:-translate-y-1 hover:border-[#d9d4c4] hover:shadow-[0_16px_34px_rgba(23,27,24,0.12)] ${
        animationDelay === undefined ? "" : "home-product-card-enter"
      } ${isOutOfStock ? "opacity-80" : ""}`}
    >
      <div className="relative aspect-square overflow-hidden rounded-xl bg-[#edf0e9]">
        <Link href={href} className="relative block aspect-square">
          <Image
            src={product.image}
            alt={product.name}
            data-product-image={String(product.id)}
            fill
            sizes={sizes}
            loading={eagerImage ? "eager" : undefined}
            className={`object-cover transition-transform duration-500 ease-out group-hover:scale-105 ${
              isOutOfStock ? "grayscale-[0.3]" : ""
            }`}
          />
        </Link>

        <div className="absolute left-2 top-2 z-10 flex max-w-[calc(100%-3.5rem)] flex-col items-start gap-1.5">
          {discount !== undefined && (
            <span className="rounded-full bg-[#e34d35] px-3 py-1.5 text-xs font-bold leading-tight text-white shadow-sm">
              -{discount}%
            </span>
          )}
          {product.tags.length > 0 && <ProductTags tags={product.tags} inline />}
        </div>

        {isOutOfStock && (
          <span className="absolute bottom-2 left-2 z-10 rounded-full bg-[#171b18]/85 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-normal text-white shadow backdrop-blur-sm">
            Out of stock
          </span>
        )}

        <ProductFavoriteButton productId={String(product.id)} productName={product.name} />
      </div>

      <div className="flex flex-1 flex-col px-1 pb-1 pt-3">
        <p className="truncate text-xs font-semibold uppercase tracking-[0.06em] text-[#8b9178]">
          {product.subcategory ?? product.category}
        </p>
        <Link href={href} className="mt-1">
          <h3 className="line-clamp-2 min-h-10 text-sm font-bold leading-5 text-[#414a37] transition-colors duration-200 group-hover:text-[#6e7c56]">
            {product.name}
          </h3>
        </Link>

        <div className="mt-1.5 flex min-h-6 items-center gap-1.5 text-sm">
          <span aria-hidden="true" className="text-xl leading-none tracking-[-0.2em] text-[#e7a400]">
            {stars}
          </span>
          {hasRating ? (
            <>
              <span className="font-semibold tabular-nums text-[#414a37]">{rating.toFixed(1)}</span>
              <span className="tabular-nums text-muted">({reviewCount.toLocaleString("en-US")})</span>
            </>
          ) : (
            <span className="text-muted">No reviews yet</span>
          )}
        </div>

        <div className="mt-3 border-t border-dashed border-[#e5dfcf] pt-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 flex-wrap items-baseline gap-x-2">
              <p className="text-sm font-extrabold tabular-nums text-[#414a37]">
                ৳{product.price.toLocaleString("en-US")}
              </p>
              {product.oldPrice && (
                <p className="text-sm tabular-nums text-muted line-through">
                  ৳{product.oldPrice.toLocaleString("en-US")}
                </p>
              )}
            </div>
            <ProductActions
              id={cartId}
              productId={String(product.id)}
              name={product.name}
              price={product.price}
              image={product.image}
              stock={product.stock}
              href={href}
              requiresOptions={getProductOptions(product).length > 0}
            />
          </div>
        </div>
      </div>
    </article>
  );
}