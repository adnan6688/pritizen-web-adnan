"use client";

import Image from "next/image";
import { useId, useState } from "react";

export default function ImagePreview({
  src,
  alt,
  width,
  height,
  className = "",
  imageClassName = "",
  sizes,
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  className?: string;
  imageClassName?: string;
  sizes?: string;
}) {
  const [open, setOpen] = useState(false);
  const titleId = useId();

  return (
    <>
      <button
        type="button"
        aria-label={`View image: ${alt}`}
        onClick={() => setOpen(true)}
        className={`relative cursor-zoom-in ${className}`}
      >
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes ?? `${width}px`}
          unoptimized
          className={imageClassName}
        />
      </button>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          onClick={() => setOpen(false)}
          onKeyDown={(event) => {
            if (event.key === "Escape") setOpen(false);
          }}
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/85 p-4"
        >
          <div className="relative max-h-[90vh] max-w-[92vw]" onClick={(event) => event.stopPropagation()}>
            <h2 id={titleId} className="sr-only">{alt}</h2>
            <button
              type="button"
              autoFocus
              onClick={() => setOpen(false)}
              className="absolute -right-2 -top-2 z-10 rounded-full bg-white px-4 py-2 text-sm font-bold text-[#1b211a] shadow-lg"
            >
              Close
            </button>
            <Image
              src={src}
              alt={alt}
              width={width * 20}
              height={height * 20}
              unoptimized
              style={{ maxWidth: "92vw", maxHeight: "85vh", width: "auto", height: "auto" }}
              className="rounded-xl object-contain"
            />
          </div>
        </div>
      )}
    </>
  );
}
