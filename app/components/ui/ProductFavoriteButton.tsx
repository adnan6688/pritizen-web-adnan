"use client";

import { useState } from "react";

export default function ProductFavoriteButton({ productName }: { productName: string }) {
  const [isFavorite, setIsFavorite] = useState(false);

  return (
    <button
      type="button"
      aria-label={isFavorite ? `Remove ${productName} from favorites` : `Add ${productName} to favorites`}
      aria-pressed={isFavorite}
      onClick={() => setIsFavorite((value) => !value)}
      className={`absolute right-2.5 top-2.5 z-10 grid size-10 place-items-center rounded-full border border-[#e7e5df] bg-white text-[#171b18] shadow-[0_2px_10px_rgba(23,27,24,0.16)] transition hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${isFavorite ? "text-[#d94636]" : ""}`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill={isFavorite ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="1.8"
        className="size-5"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M20.8 8.7c0 4.1-8.8 10-8.8 10s-8.8-5.9-8.8-10a4.7 4.7 0 0 1 8.8-2.2 4.7 4.7 0 0 1 8.8 2.2Z"
        />
      </svg>
    </button>
  );
}
