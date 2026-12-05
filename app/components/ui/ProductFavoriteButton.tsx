"use client";

import { Heart } from "lucide-react";
import { useStore } from "@/app/context/StoreContext";

export default function ProductFavoriteButton({
  productId,
  productName,
}: {
  productId: string;
  productName: string;
}) {
  const { favoriteProductIds, toggleFavorite } = useStore();
  const isFavorite = favoriteProductIds.includes(productId);

  return (
    <button
      type="button"
      aria-label={isFavorite ? `Remove ${productName} from favorites` : `Add ${productName} to favorites`}
      aria-pressed={isFavorite}
      onClick={() => toggleFavorite(productId)}
      className={`absolute right-2.5 top-2.5 z-10 grid size-10 place-items-center rounded-full border border-[#e7e5df] bg-white text-[#171b18] shadow-[0_2px_10px_rgba(23,27,24,0.16)] transition hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${isFavorite ? "text-[#d94636]" : ""}`}
    >
      <Heart aria-hidden="true" fill={isFavorite ? "currentColor" : "none"} className="size-5" />
    </button>
  );
}
