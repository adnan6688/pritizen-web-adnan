"use client";

import Link from "next/link";
import ProductDetail from "@/app/components/ui/ProductDetail";
import { useStore } from "@/app/context/StoreContext";
import { useClientMounted } from "@/app/utils/useClientMounted";

export default function ProductPageExperience({ productId }: { productId: string }) {
  const { products, hydrated } = useStore();
  const mounted = useClientMounted();
  const product = products.find((item) => item.id === productId);

  if (!mounted || !hydrated) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-center text-sm text-muted" role="status">
        Loading product details…
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="text-2xl font-extrabold">Product not found</h1>
        <p className="mt-2 text-sm text-muted">This product may have been removed from the store.</p>
        <Link href="/shop" className="mt-6 inline-flex rounded-full bg-[#1b211a] px-5 py-3 text-sm font-bold text-white hover:bg-primary hover:text-[#1b211a]">
          Return to shop
        </Link>
      </div>
    );
  }

  return <ProductDetail key={product.id} product={product} />;
}
