
"use client";

import Image from "next/image";
import { useId, useState } from "react";

interface ImagePreviewProps {
  src: string;
  alt: string;
  width: number;
  height: number;
  className?: string;
  imageClassName?: string;
  sizes?: string;
}

export default function ImagePreview({
  src,
  alt,
  width,
  height,
  className = "",
  imageClassName = "",
  sizes,
}: ImagePreviewProps) {
  const [open, setOpen] = useState(false);
  const titleId = useId();

  return (
    <>
      {/* Image Preview Trigger */}
      <div
        role="button"
        tabIndex={0}
        aria-label={`View image: ${alt}`}
        onClick={(event) => {
          // Prevent parent button click
          event.stopPropagation();
          setOpen(true);
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            event.stopPropagation();
            setOpen(true);
          }
        }}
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
      </div>

      {/* Fullscreen Image Modal */}
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          onClick={() => setOpen(false)}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              setOpen(false);
            }
          }}
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/85 p-4"
        >
          <div
            className="relative max-h-[90vh] max-w-[92vw]"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id={titleId} className="sr-only">
              {alt}
            </h2>

            {/* Close Button */}
            <button
              type="button"
              autoFocus
              aria-label="Close image preview"
              onClick={() => setOpen(false)}
              className="absolute -right-2 -top-2 z-10 rounded-full bg-white px-4 py-2 text-sm font-bold text-[#1b211a] shadow-lg hover:bg-gray-100 transition-colors"
            >
              Close
            </button>

            {/* Full Image */}
            <Image
              src={src}
              alt={alt}
              width={width * 20}
              height={height * 20}
              unoptimized
              style={{
                maxWidth: "92vw",
                maxHeight: "85vh",
                width: "auto",
                height: "auto",
              }}
              className="rounded-xl object-contain"
            />
          </div>
        </div>
      )}
    </>
  );
}
