"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import ProductCard from "@/app/components/ui/ProductCard";
import { useStore } from "@/app/context/StoreContext";

export default function FavoritesPage() {
  const { products, favoriteProductIds, hydrated } = useStore();
  const favorites = products.filter((product) => favoriteProductIds.includes(product.id));

  if (!hydrated) {
    return (
      <div role="status" className="mx-auto max-w-7xl px-4 py-16 text-center text-sm text-muted">
        Loading your favorites…
      </div>
    );
  }

  return (
    <section className="mx-auto min-h-[60vh] max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-center gap-3">
        <span className="grid size-12 place-items-center rounded-2xl bg-[#eeeddf] text-[#6e7c56]">
          <Heart aria-hidden="true" className="size-6" />
        </span>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#6e7c56]">Saved for later</p>
          <h1 className="mt-1 text-3xl font-extrabold">Your favorites</h1>
        </div>
      </div>

      {favorites.length ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
          {favorites.map((product, index) => (
            <ProductCard
              key={product.id}
              product={product}
              href={`/product/${encodeURIComponent(product.id)}`}
              cartId={`product-${product.id}`}
              eagerImage={index === 0}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-dashed border-border bg-white/70 px-6 py-16 text-center">
          <p className="text-lg font-bold">No favorites yet</p>
          <p className="mt-2 text-sm text-muted">Tap the heart on a product card and it will be saved here.</p>
          <Link href="/shop" className="mt-6 inline-flex rounded-full bg-[#1b211a] px-5 py-3 text-sm font-bold text-white transition hover:bg-primary hover:text-[#1b211a]">
            Browse the shop
          </Link>
        </div>
      )}
    </section>
  );
}
