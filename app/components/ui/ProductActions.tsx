"use client";

import Link from "next/link";
import { useStore } from "@/app/context/StoreContext";
import { animateProductToCart } from "@/app/utils/cartFlyAnimation";

type Props = {
  id: string;
  productId?: string;
  name: string;
  price: number;
  image: string;
  stock?: number;
  href: string;
  requiresOptions?: boolean;
};

export default function ProductActions({ id, productId, name, price, image, stock, href, requiresOptions = false }: Props) {
  const { addToCart, cart, hydrated } = useStore();
  const quantityInCart = cart
    .filter((item) => item.productId === productId)
    .reduce((total, item) => total + item.quantity, 0);
  const outOfStock = typeof stock === "number" && (stock <= 0 || quantityInCart >= stock);

  if (requiresOptions) {
    return (
      <Link
        href={href}
        aria-label={`Choose options for ${name}`}
        className="glass-button grid size-10 shrink-0 place-items-center rounded-full bg-[#171b18] text-white transition hover:bg-primary hover:text-[#171b18]"
      >
        <span aria-hidden="true" className="text-xl leading-none">+</span>
      </Link>
    );
  }

  return (
    <button
      type="button"
      aria-label={`Add ${name} to cart`}
      disabled={!hydrated || outOfStock}
      onClick={(event) => {
        const source = event.currentTarget.closest("article")?.querySelector("[data-product-image]") ?? null;
        animateProductToCart(source, image);
        addToCart({ id, productId, name, price, image, stock });
      }}
      className="glass-button grid size-10 shrink-0 place-items-center rounded-full bg-[#171b18] text-white transition hover:bg-primary hover:text-[#171b18] disabled:cursor-not-allowed disabled:bg-[#d8dad4] disabled:text-[#777d73]"
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-[18px]">
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 8h14l-1 12H6L5 8Z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 8V6a3 3 0 0 1 6 0v2" />
      </svg>
    </button>
  );
}
