import Image from "next/image";
import Link from "next/link";
import ProductActions from "./ProductActions";
import ProductFavoriteButton from "./ProductFavoriteButton";
import ProductTags, { type ProductTag } from "./ProductTags";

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
};

type Props = {
  product: ProductCardItem;
  href: string;
  cartId: string;
  sizes?: string;
};

export default function ProductCard({
  product,
  href,
  cartId,
  sizes = "(max-width: 640px) 50vw, 25vw",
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

  return (
    <article className="glass-card group relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/80 bg-white/65 p-2.5 shadow-[0_8px_24px_rgba(23,27,24,0.06)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_16px_34px_rgba(23,27,24,0.12)]">
      <div className="relative aspect-square overflow-hidden rounded-xl bg-[#edf0e9]">
        <Link href={href} className="relative block aspect-square">
          <Image
            src={product.image}
            alt={product.name}
            fill
            sizes={sizes}
            className="object-cover transition duration-500 group-hover:scale-105"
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
        <ProductFavoriteButton productName={product.name} />
      </div>

      <div className="flex flex-1 flex-col px-1 pb-1 pt-3">
        <p className="truncate text-sm text-muted">{product.subcategory ?? product.category}</p>
        <Link href={href} className="mt-0.5">
          <h3 className="line-clamp-2 min-h-10 text-sm font-bold leading-5 text-[#181a18] transition group-hover:text-[#789536]">
            {product.name}
          </h3>
        </Link>

        <div className="mt-1 flex min-h-6 items-center gap-1.5 text-sm">
          <span aria-hidden="true" className="text-xl leading-none tracking-[-0.2em] text-[#e7a400]">{stars}</span>
          {hasRating ? (
            <>
              <span className="font-semibold text-[#181a18]">{rating.toFixed(1)}</span>
              <span className="text-muted">({reviewCount.toLocaleString("en-US")})</span>
            </>
          ) : (
            <span className="text-muted">No reviews yet</span>
          )}
        </div>

        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-2">
            <p className="text-sm font-extrabold text-[#181a18]">৳{product.price.toLocaleString("en-US")}</p>
            {product.oldPrice && (
              <p className="text-sm text-muted line-through">৳{product.oldPrice.toLocaleString("en-US")}</p>
            )}
          </div>
          <ProductActions id={cartId} name={product.name} price={product.price} image={product.image} />
        </div>
      </div>
    </article>
  );
}
