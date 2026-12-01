"use client";

import { useStore } from "@/app/context/StoreContext";

type Props = {
  id: string;
  name: string;
  price: number;
  image: string;
};

export default function ProductActions({ id, name, price, image }: Props) {
  const { addToCart } = useStore();

  return (
    <button
      type="button"
      aria-label={`Add ${name} to cart`}
      onClick={() => addToCart({ id, name, price, image })}
      className="glass-button grid size-10 shrink-0 place-items-center rounded-full bg-[#171b18] text-white transition hover:bg-primary hover:text-[#171b18]"
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-[18px]">
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 8h14l-1 12H6L5 8Z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 8V6a3 3 0 0 1 6 0v2" />
      </svg>
    </button>
  );
}
