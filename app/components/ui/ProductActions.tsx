"use client";

import { useStore } from "@/app/context/StoreContext";

type Props = {
  id: string;
  name: string;
  price: number;
  image: string;
  compact?: boolean;
};

export default function ProductActions({ id, name, price, image, compact = false }: Props) {
  const { addToCart } = useStore();

  return (
    <div className="mt-4">
      <button
        type="button"
        onClick={() => addToCart({ id, name, price, image })}
        className={`w-full rounded-full bg-[#171b18] px-3 text-xs font-bold text-white transition hover:bg-primary hover:text-[#171b18] ${compact ? "h-9" : "h-11"}`}
      >
        Add to cart
      </button>
    </div>
  );
}
