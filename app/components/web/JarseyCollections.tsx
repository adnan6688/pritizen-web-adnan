"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { getPublishedProductsByFilter } from "@/app/server/services/product/productfirebaseactions";

interface Product {
  id: string;
  slug?: string | null;
  name?: string;
  price?: number | string | null;
  oldPrice?: number | string | null;
  stock?: number | null;
  image?: string | null;
  category?: string | null;
  subtitle?: string | null;
  edition?: string | null;
}

const formatPrice = (price?: number | string | null) => {
  if (price === undefined || price === null || price === "") return "৳0";
  const numeric = Number(price);
  if (Number.isNaN(numeric)) return "৳0";
  return `৳${numeric.toLocaleString("en-BD")}`;
};

const getDiscountPercent = (
  price?: number | string | null,
  oldPrice?: number | string | null
) => {
  const current = Number(price);
  const previous = Number(oldPrice);
  if (
    Number.isNaN(current) ||
    Number.isNaN(previous) ||
    previous <= current ||
    previous <= 0
  ) {
    return null;
  }
  return Math.round(((previous - current) / previous) * 100);
};

export default function JarseyCollections() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const fetchJerseyProducts = async () => {
      setLoading(true);
      setErrorMsg(null);

      try {
        const result = await getPublishedProductsByFilter({
          tag: "all",
          categoryType: "apparel",
          productLimit: 4,
        });

        if (!active) return;

        const list = Array.isArray(result) ? result : [];
        setProducts(list);
      } catch (error) {
        console.error("Failed to load jersey products:", error);
        if (active) {
          setErrorMsg("Could not load the collection right now.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchJerseyProducts();

    return () => {
      active = false;
    };
  }, []);



  return (
    <section className="relative w-full overflow-hidden bg-[#f4efe4] py-16 text-[#2f3628] md:py-10">
      {/* Subtle pitch-line / heritage texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-45"
        style={{
          backgroundImage:
            "radial-gradient(circle at 15% 10%, rgba(132,145,106,0.14), transparent 42%), linear-gradient(to right, rgba(65,74,55,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(65,74,55,0.04) 1px, transparent 1px)",
          backgroundSize: "100% 100%, 48px 48px, 48px 48px",
        }}
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Editorial Header */}
        <div className="mb-12 flex flex-col gap-6 border-b border-[#414a37]/15 pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">


            <h2 className="text-3xl font-black uppercase tracking-[-0.03em] text-[#2f3628] sm:text-5xl">
              Jersey <span className="font-serif italic font-semibold lowercase tracking-normal text-[#6d7a55]">collection</span>
            </h2>


          </div>

          <div className="flex flex-wrap items-center gap-3">


            <Link
              href="/shop?category=jerseys"
              className="inline-flex items-center gap-2 rounded-full border border-[#2f3628] px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-[#2f3628] transition hover:bg-[#2f3628] hover:text-[#fffcf5]"
            >
              View All
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>

        {/* Loading Skeletons */}
        {loading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="overflow-hidden rounded-[22px] border border-[#414a37]/10 bg-[#fffcf5] p-3"
              >
                <div className="aspect-[4/5] w-full animate-pulse rounded-[16px] bg-[#e6e1d3]" />
                <div className="space-y-2.5 px-1 pt-4 pb-2">
                  <div className="h-3 w-24 animate-pulse rounded bg-[#e6e1d3]" />
                  <div className="h-5 w-4/5 animate-pulse rounded bg-[#e6e1d3]" />
                  <div className="h-4 w-1/2 animate-pulse rounded bg-[#e6e1d3]" />
                  <div className="mt-3 h-11 w-full animate-pulse rounded-xl bg-[#e6e1d3]" />
                </div>
              </div>
            ))}
          </div>
        ) : errorMsg ? (
          <div className="rounded-[22px] border border-red-200 bg-[#fffcf5] p-10 text-center">
            <p className="text-sm font-semibold text-red-700">{errorMsg}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 rounded-full bg-[#2f3628] px-5 py-2.5 text-xs font-bold uppercase tracking-widest text-white transition hover:bg-[#6d7a55]"
            >
              Retry
            </button>
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-[22px] border border-[#414a37]/12 bg-[#fffcf5] p-14 text-center">
            <p className="text-base font-bold text-[#2f3628]">
              No jerseys available right now.
            </p>
            <p className="mt-1 text-sm text-[#666e5d]">
              New drops are added regularly—check back soon.
            </p>
          </div>
        ) : (
          /* Authentic Jersey Cards */

          <div className="grid grid-cols-2  md:grid-cols-3 lg:grid-cols-4">
            {products.map((product) => {
              const inStock = Number(product.stock ?? 0) > 0;
              const href = `/product/${product.id}`;

              return (

                <article
                  key={product.id}
                  className="group overflow-hidden 
    shadow-sm
    transition-all duration-500 ease-out
    hover:-translate-y-2 hover:border-[#84916a]/40 hover:shadow-xl"
                >
                  {/* Product Image */}
                  <Link
                    href={href}
                    className="relative block aspect-square overflow-hidden bg-[#f5f3ed]"
                  >
                    {product.image ? (
                      <Image
                        src={product.image}
                        alt={product.name || "Jersey"}
                        fill
                        sizes="(max-width: 768px) 50vw, 25vw"
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-sm text-gray-400">
                        No Image
                      </div>
                    )}

                    {/* Sold Out Badge */}
                    {!inStock && (
                      <span className="absolute left-3 top-3 rounded-full bg-red-500 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-white shadow-md">
                        Sold Out
                      </span>
                    )}

                    {/* Image Hover Overlay */}
                    <div className="absolute inset-0 bg-black/0 transition-colors duration-500 group-hover:bg-black/5" />
                  </Link>

                  {/* Product Details */}
                  <div className="p-3 sm:p-4">

                    {/* Product Name */}
                    <Link href={href}>
                      <h3 className="line-clamp-2 min-h-10 text-sm font-semibold leading-5 text-[#414a37] transition-colors duration-300 group-hover:text-[#84916a] sm:text-base">
                        {product.name || "Jersey"}
                      </h3>
                    </Link>

                    {/* Price */}
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <span className="text-lg font-extrabold text-[#414a37]">
                        {formatPrice(product.price)}
                      </span>

                      {Number(product.oldPrice) > Number(product.price) && (
                        <span className="text-xs font-medium text-gray-400 line-through">
                          {formatPrice(product.oldPrice)}
                        </span>
                      )}
                    </div>

                    {/* View Details Button */}
                    <Link
                      href={inStock ? href : "#"}
                      aria-disabled={!inStock}
                      onClick={!inStock ? (e) => e.preventDefault() : undefined}
                      className={`mt-4 flex w-full items-center justify-center  py-3 text-xs font-bold transition-all duration-300 ${inStock
                        ? "bg-[#414a37] text-white hover:bg-[#84916a] active:scale-[0.97]"
                        : "pointer-events-none cursor-not-allowed bg-gray-200 text-gray-500"
                        }`}
                    >
                      {inStock ? "View Details" : "Out of Stock"}
                    </Link>

                  </div>
                </article>

              );
            })}
          </div>

        )}
      </div>
    </section>
  );
}