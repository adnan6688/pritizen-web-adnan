"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type MouseEvent } from "react";
import { useStore } from "@/app/context/StoreContext";
import type { Product } from "@/app/data/products";
import ProductTags from "./ProductTags";

export default function ProductDetail({ product }: { product: Product }) {
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedViews, setSelectedViews] = useState<Set<number>>(() => new Set([0]));
  const [selectedSize, setSelectedSize] = useState(product.category === "Jerseys" ? "M" : "");
  const [quantity, setQuantity] = useState(1);
  const { addToCart } = useStore();

  const selectView = (index: number) => {
    setSelectedImage(index);
    if (selectedViews.has(index)) return;
    const next = new Set(selectedViews);
    next.add(index);
    setSelectedViews(next);
    setQuantity((current) => current + 1);
  };

  const handleHover = (event: MouseEvent<HTMLDivElement>) => {
    if (product.category !== "Jerseys") return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const position = (event.clientX - bounds.left) / bounds.width;
    setSelectedImage(Math.min(2, Math.max(0, Math.floor(position * 3))));
  };

  const addItem = () => {
    for (let index = 0; index < quantity; index += 1) {
      addToCart({
        id: `product-${product.id}${selectedSize ? `-${selectedSize}` : ""}`,
        name: product.name,
        price: product.price,
        image: product.image,
        size: selectedSize || undefined,
      });
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6 lg:px-8">
      <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-2 text-xs text-muted">
        <Link href="/" className="transition hover:text-[#181a18]">Home</Link>
        <span>/</span>
        <Link href="/shop" className="transition hover:text-[#181a18]">Shop</Link>
        <span>/</span>
        <span className="text-[#181a18]">{product.name}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(360px,0.95fr)] lg:gap-12">
        <section>
          <div
            onMouseMove={handleHover}
            className="relative aspect-[4/4.2] overflow-hidden rounded-[2rem] bg-[#edf0e9]"
          >
            <Image
              src={product.images[selectedImage]}
              alt={`${product.name} view ${selectedImage + 1}`}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 55vw"
              className="object-cover"
            />
            <ProductTags tags={product.tags} />
            {product.category === "Jerseys" && (
              <div className="absolute bottom-4 right-4 rounded-full bg-[#171b18]/75 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.12em] text-white backdrop-blur-md">
                Move cursor to view
              </div>
            )}
          </div>

          <div className="mt-3 grid grid-cols-3 gap-3">
            {product.images.map((image, index) => (
              <button
                key={`${image}-${index}`}
                type="button"
                onClick={() => selectView(index)}
                aria-label={`View image ${index + 1}`}
                className={`relative aspect-[1.35] overflow-hidden rounded-2xl border-2 bg-[#edf0e9] transition ${selectedImage === index ? "border-primary" : "border-transparent hover:border-[#181a18]/20"}`}
              >
                <Image src={image} alt="" fill sizes="(max-width: 640px) 30vw, 180px" className="object-cover" />
              </button>
            ))}
          </div>
        </section>

        <section className="lg:sticky lg:top-24 lg:h-fit">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#7e9d38]">
            {product.subcategory}
          </p>
          <h1 className="mt-3 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
            {product.name}
          </h1>
          {product.club && (
            <p className="mt-2 text-sm font-semibold text-muted">{product.club}</p>
          )}

          <div className="mt-5 flex items-center gap-3">
            <p className="text-2xl font-bold">৳{product.price.toLocaleString("en-US")}</p>
            {product.oldPrice && (
              <p className="text-sm text-muted line-through">৳{product.oldPrice.toLocaleString("en-US")}</p>
            )}
            {product.oldPrice && (
              <span className="rounded-full bg-[#edf4df] px-2.5 py-1 text-[10px] font-bold text-[#66802e]">
                Save ৳{(product.oldPrice - product.price).toLocaleString("en-US")}
              </span>
            )}
          </div>

          <p className="mt-6 border-t border-border pt-6 text-sm leading-7 text-muted">
            {product.description}
          </p>

          {product.category === "Jerseys" && (
            <div className="mt-7">
              <div className="flex items-center justify-between">
                <p className="text-sm font-bold">Choose size</p>
                <button type="button" className="text-xs font-bold text-muted underline underline-offset-4">Size guide</button>
              </div>
              <div className="mt-3 grid grid-cols-4 gap-2">
                {["M", "L", "XL", "XXL"].map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`h-12 rounded-xl border text-sm font-bold transition ${selectedSize === size ? "border-[#181a18] bg-[#181a18] text-white" : "border-border bg-white hover:border-primary"}`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mt-7 flex gap-3">
            <div className="flex h-12 items-center rounded-[1.25rem] border border-border bg-white p-1">
              <button type="button" aria-label="Decrease quantity" onClick={() => setQuantity((value) => Math.max(1, value - 1))} className="grid h-10 w-9 place-items-center rounded-[0.75rem] text-lg hover:bg-[#f1f3ed]">−</button>
              <span className="w-8 text-center text-sm font-bold">{quantity}</span>
              <button type="button" aria-label="Increase quantity" onClick={() => setQuantity((value) => value + 1)} className="grid h-10 w-9 place-items-center rounded-[0.75rem] text-lg hover:bg-[#f1f3ed]">+</button>
            </div>
            <button type="button" onClick={addItem} className="h-12 flex-1 rounded-full bg-[#181a18] px-5 text-sm font-bold text-white transition hover:bg-primary hover:text-[#181a18]">
              Add to cart
            </button>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-border bg-white p-4">
              <p className="text-xs font-bold">Fast delivery</p>
              <p className="mt-1 text-[11px] leading-4 text-muted">Across Bangladesh</p>
            </div>
            <div className="rounded-2xl border border-border bg-white p-4">
              <p className="text-xs font-bold">Secure checkout</p>
              <p className="mt-1 text-[11px] leading-4 text-muted">Safe payment options</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
