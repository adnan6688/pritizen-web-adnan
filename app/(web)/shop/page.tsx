/* eslint-disable react-hooks/set-state-in-effect */

"use client";

import React, { useEffect, useRef, useState } from "react";
import ProductCard from "@/app/components/ui/ProductCard";
import { getPaginatedProducts } from "@/app/server/services/product/productfirebaseactions";
import { ProductPublishStatus } from "@/app/server/services/product/productType";
import { CategoryOption, getAllCategories } from "@/app/server/services/category/categoriesaction";
import { ChevronLeft, ChevronRight } from "lucide-react";

type ProductTagFilter =
  | "All"
  | "Popular"
  | "Trending"
  | "New"
  | "Best Selling";

const tags: ProductTagFilter[] = [
  "All",
  "Popular",
  "Trending",
  "New",
  "Best Selling",
];

const PRODUCTS_PER_PAGE = 12;

export default function ShopPage() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [products, setProducts] = useState<any[]>([]);
  const [totalProducts, setTotalProducts] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const [currentPage, setCurrentPage] = useState(1);
  const [tag, setTag] = useState<ProductTagFilter>("All");

  const [filtersOpen, setFiltersOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch products from Firestore
  const fetchProducts = async (page: number) => {
    try {
      setLoading(true);
      setError("");

      const result = await getPaginatedProducts(
        page,
        PRODUCTS_PER_PAGE,
        ProductPublishStatus.PUBLISH,
        "all"
      );

      setProducts(result.products);
      setTotalProducts(result.totalProducts);
      setTotalPages(result.totalPages);
      setCurrentPage(result.currentPage);


    } catch (err) {
      console.error("Shop products fetch error:", err);
      setError("Unable to load products. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts(1);
  }, []);

  // Tag filtering
  const filteredProducts =
    tag === "All"
      ? products
      : products.filter(
        (product) =>
          Array.isArray(product.tags) &&
          product.tags.includes(tag)
      );

  // Display count for currently fetched page
  const startItem =
    totalProducts === 0
      ? 0
      : (currentPage - 1) * PRODUCTS_PER_PAGE + 1;

  const endItem = Math.min(
    currentPage * PRODUCTS_PER_PAGE,
    totalProducts
  );

  const changePage = (page: number) => {
    if (page < 1 || page > totalPages || loading) return;

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });

    fetchProducts(page);
  };



  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [activeCategory, setActiveCategory] = useState("All");
  const [categoryLoading, setCategoryLoading] = useState(true);

  const categoryScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setCategoryLoading(true);

        const result = await getAllCategories();
        setCategories(result);
      } catch (error) {
        console.error("Failed to load categories:", error);
      } finally {
        setCategoryLoading(false);
      }
    };

    fetchCategories();
  }, []);

  const scrollCategories = (direction: "left" | "right") => {
    if (!categoryScrollRef.current) return;

    categoryScrollRef.current.scrollBy({
      left: direction === "left" ? -250 : 250,
      behavior: "smooth",
    });
  };

  return (
    <div className="min-h-screen bg-[#f7f2e7] text-[#414a37]">



      <section className="mx-auto max-w-7xl pt-5 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">

          {/* Left Arrow */}
          <button
            type="button"
            onClick={() => scrollCategories("left")}
            aria-label="Scroll categories left"
            className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#414a37]/15 bg-[#fffaf0] text-[#414a37] transition hover:bg-[#414a37] hover:text-white sm:flex"
          >
            <ChevronLeft size={20} strokeWidth={2} />
          </button>

          {/* Categories Slider */}
          <div
            ref={categoryScrollRef}
            className="flex min-w-0 flex-1 cursor-grab gap-2 overflow-x-auto scroll-smooth pb-3 active:cursor-grabbing [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            style={{
              WebkitOverflowScrolling: "touch",
              touchAction: "pan-x",
            }}
          >
            {/* All Category */}
            <button
              type="button"
              onClick={() => setActiveCategory("All")}
              className={`shrink-0 rounded-full px-5 py-2.5 text-xs font-bold transition ${activeCategory === "All"
                  ? "bg-[#414a37] text-white"
                  : "border border-[#414a37]/15 bg-[#fffaf0] text-[#414a37] hover:border-[#84916a]"
                }`}
            >
              All
            </button>

            {categories.map((category) => (
              <button
                key={category.id}
                type="button"
                onClick={() => setActiveCategory(category.id)}
                className={`shrink-0 whitespace-nowrap rounded-full px-5 py-2.5 text-xs font-bold transition ${activeCategory === category.id
                    ? "bg-[#414a37] text-white"
                    : "border border-[#414a37]/15 bg-[#fffaf0] text-[#414a37] hover:border-[#84916a]"
                  }`}
              >
                {category.name}
              </button>
            ))}
          </div>

          {/* Right Arrow */}
          <button
            type="button"
            onClick={() => scrollCategories("right")}
            aria-label="Scroll categories right"
            className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#414a37]/15 bg-[#fffaf0] text-[#414a37] transition hover:bg-[#414a37] hover:text-white sm:flex"
          >
            <ChevronRight size={20} strokeWidth={2} />
          </button>

        </div>
      </section>


      {/* SUBCATEGORY FILTER - DISPLAY ONLY */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex gap-2 overflow-x-auto pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {["All Subcategories", "Men", "Women", "Unisex"].map(
            (item, index) => (
              <button
                key={item}
                type="button"
                className={`shrink-0 rounded-lg px-3.5 py-2 text-xs font-semibold ${index === 0
                  ? "bg-[#e8eddd] text-[#414a37]"
                  : "bg-[#fffaf0] text-[#747968] hover:bg-[#e8eddd]"
                  }`}
              >
                {item}
              </button>
            )
          )}
        </div>
      </section>

      {/* CLUB FILTER - DISPLAY ONLY */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex gap-2 overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {["All Clubs", "Club One", "Club Two"].map(
            (club, index) => (
              <button
                key={club}
                type="button"
                className={`shrink-0 rounded-full px-3.5 py-2 text-xs font-semibold ${index === 0
                  ? "bg-[#84916a] text-white"
                  : "border border-[#414a37]/10 bg-[#fffaf0] text-[#747968]"
                  }`}
              >
                {club}
              </button>
            )
          )}
        </div>
      </section>

      {/* MAIN SHOP CONTENT */}
      <section className="mx-auto max-w-7xl px-4 pb-16 pt-3 sm:px-6 lg:px-8">

        {/* MOBILE FILTER TOGGLE */}
        <button
          type="button"
          onClick={() => setFiltersOpen((open) => !open)}
          className="mb-5 flex w-full items-center justify-between rounded-xl border border-[#414a37]/15 bg-[#fffaf0] px-5 py-3.5 text-sm font-bold lg:hidden"
        >
          <span className="flex items-center gap-2">
            <span>☷</span>
            Filters & Tags
          </span>

          <span
            className={`transition-transform ${filtersOpen ? "rotate-180" : ""
              }`}
          >
            ⌄
          </span>
        </button>

        <div className="grid gap-7 lg:grid-cols-[230px_minmax(0,1fr)]">

          {/* SIDEBAR */}
          <aside
            className={`h-fit rounded-2xl border border-[#414a37]/10 bg-[#fffaf0] p-5 lg:sticky lg:top-24 ${filtersOpen ? "block" : "hidden lg:block"
              }`}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold">
                Filter Products
              </h2>

              <span className="text-xs text-[#929687]">
                Refine
              </span>
            </div>

            {/* TAG FILTER - FUNCTIONAL */}
            <div className="mt-7">
              <p className="mb-3 text-[11px] font-extrabold uppercase tracking-[0.15em] text-[#84916a]">
                Product Tags
              </p>

              <div className="flex flex-wrap gap-2 lg:flex-col">
                {tags.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setTag(item)}
                    aria-pressed={tag === item}
                    className={`rounded-lg px-3.5 py-2.5 text-left text-sm transition-all ${tag === item
                      ? "bg-[#414a37] font-bold text-white shadow-sm"
                      : "bg-[#f7f2e7] text-[#747968] hover:bg-[#e8eddd] hover:text-[#414a37]"
                      }`}
                  >
                    <span className="flex items-center justify-between">
                      {item}

                      {tag === item && (
                        <span className="ml-3">✓</span>
                      )}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* PRICE FILTER - DISPLAY ONLY */}
            <div className="mt-8 border-t border-[#414a37]/10 pt-6">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-[11px] font-extrabold uppercase tracking-[0.15em] text-[#84916a]">
                  Price Range
                </p>

                <span className="text-xs font-bold">
                  ৳10,000
                </span>
              </div>

              <input
                type="range"
                min="0"
                max="10000"
                defaultValue="10000"
                className="w-full cursor-pointer accent-[#84916a]"
              />

              <div className="mt-2 flex justify-between text-[11px] text-[#929687]">
                <span>৳0</span>
                <span>৳10,000+</span>
              </div>
            </div>

            {/* AVAILABILITY - DISPLAY ONLY */}
            <div className="mt-8 border-t border-[#414a37]/10 pt-6">
              <p className="mb-3 text-[11px] font-extrabold uppercase tracking-[0.15em] text-[#84916a]">
                Availability
              </p>

              <label className="flex items-center gap-2.5 text-sm text-[#747968]">
                <input
                  type="checkbox"
                  className="accent-[#84916a]"
                />
                In Stock
              </label>

              <label className="mt-3 flex items-center gap-2.5 text-sm text-[#747968]">
                <input
                  type="checkbox"
                  className="accent-[#84916a]"
                />
                Out of Stock
              </label>
            </div>

            {/* RESET DISPLAY ONLY */}
            <button
              type="button"
              className="mt-7 w-full rounded-full border border-[#414a37]/20 py-3 text-xs font-bold uppercase tracking-wider text-[#414a37] transition hover:bg-[#f7f2e7]"
            >
              Reset Filters
            </button>
          </aside>

          {/* PRODUCT AREA */}
          <main className="min-w-0">

            {/* TOOLBAR */}
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#414a37]/10 pb-4">

              <div>
                <p className="text-sm font-bold text-[#414a37]">
                  {totalProducts} Products
                </p>

                <p className="mt-1 text-xs text-[#929687]">
                  Showing {startItem}-{endItem} of {totalProducts}
                </p>
              </div>

              {/* SORT UI - DISPLAY ONLY */}
              <select
                defaultValue="Popular"
                aria-label="Sort products"
                className="rounded-full border border-[#414a37]/15 bg-[#fffaf0] px-4 py-2.5 text-xs font-bold text-[#414a37] outline-none"
              >
                <option value="Popular">Sort: Popular</option>
                <option value="Newest">Newest</option>
                <option value="Trending">Trending</option>
                <option value="Price: Low">Price: Low to High</option>
                <option value="Price: High">Price: High to Low</option>
                <option value="Discount">Biggest Discount</option>
              </select>
            </div>

            {/* ACTIVE TAG */}
            {tag !== "All" && (
              <div className="mb-5 flex items-center gap-2">
                <span className="text-xs text-[#747968]">
                  Active tag:
                </span>

                <span className="rounded-full bg-[#e8eddd] px-3 py-1.5 text-xs font-bold text-[#414a37]">
                  {tag}
                </span>

                <button
                  type="button"
                  onClick={() => setTag("All")}
                  className="text-xs font-bold text-[#84916a] underline underline-offset-2"
                >
                  Clear
                </button>
              </div>
            )}

            {/* LOADING */}
            {loading ? (
              <div className="flex min-h-[350px] items-center justify-center">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#e8eddd] border-t-[#84916a]" />
              </div>
            ) : error ? (
              <div className="flex min-h-[350px] flex-col items-center justify-center rounded-2xl bg-[#fffaf0] px-5 text-center">
                <h3 className="text-lg font-extrabold">
                  Something went wrong
                </h3>

                <p className="mt-2 text-sm text-[#929687]">
                  {error}
                </p>

                <button
                  type="button"
                  onClick={() => fetchProducts(currentPage)}
                  className="mt-6 rounded-full bg-[#414a37] px-7 py-3 text-xs font-bold text-white"
                >
                  Try Again
                </button>
              </div>
            ) : filteredProducts.length > 0 ? (

              /* PRODUCT GRID */
              <div className="grid grid-cols-2 gap-x-2 gap-y-5 sm:grid-cols-2 sm:gap-4 md:grid-cols-3 xl:grid-cols-3">
                {filteredProducts.map((product, index) => (
                  <div
                    key={product.id}
                    className="min-w-0 animate-rise"
                    style={{
                      animationDelay: `${Math.min(index, 11) * 35}ms`,
                    }}
                  >
                    <ProductCard
                      product={product}
                      href={`/product/${encodeURIComponent(product.id)}`}
                      cartId={`product-${product.id}`}
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                    />
                  </div>
                ))}
              </div>

            ) : (

              /* EMPTY STATE */
              <div className="flex min-h-[350px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#414a37]/20 bg-[#fffaf0] px-5 text-center">
                <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[#e8eddd] text-3xl text-[#84916a]">
                  ♡
                </div>

                <h3 className="text-lg font-extrabold text-[#414a37]">
                  No Products Found
                </h3>

                <p className="mt-2 max-w-sm text-sm leading-6 text-[#929687]">
                  There are no products available with this tag right now.
                  Explore all products instead.
                </p>

                <button
                  type="button"
                  onClick={() => setTag("All")}
                  className="mt-6 rounded-full bg-[#414a37] px-7 py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#84916a]"
                >
                  View All Products
                </button>
              </div>
            )}

            {/* PAGINATION */}
            {!loading && !error && totalProducts > 0 && (
              <div className="mt-12 flex flex-col items-center justify-between gap-5 border-t border-[#414a37]/10 pt-7 sm:flex-row">

                <p className="text-xs text-[#929687]">
                  Showing{" "}
                  <span className="font-bold text-[#414a37]">
                    {startItem}-{endItem}
                  </span>{" "}
                  of{" "}
                  <span className="font-bold text-[#414a37]">
                    {totalProducts}
                  </span>{" "}
                  products
                </p>

                <div className="flex items-center gap-2">

                  {/* PREVIOUS */}
                  <button
                    type="button"
                    onClick={() => changePage(currentPage - 1)}
                    disabled={currentPage === 1 || loading}
                    aria-label="Previous page"
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-[#414a37]/15 bg-[#fffaf0] text-sm font-bold transition hover:bg-[#e8eddd] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    ←
                  </button>

                  {/* PAGE NUMBERS */}
                  {Array.from(
                    { length: totalPages },
                    (_, index) => index + 1
                  )
                    .filter(
                      (page) =>
                        page === 1 ||
                        page === totalPages ||
                        Math.abs(page - currentPage) <= 1
                    )
                    .map((page, index, visiblePages) => (
                      <React.Fragment key={page}>
                        {index > 0 &&
                          page - visiblePages[index - 1] > 1 && (
                            <span className="px-1 text-sm text-[#929687]">
                              ...
                            </span>
                          )}

                        <button
                          type="button"
                          onClick={() => changePage(page)}
                          disabled={loading}
                          aria-label={`Page ${page}`}
                          aria-current={
                            currentPage === page ? "page" : undefined
                          }
                          className={`h-10 min-w-10 rounded-full px-3 text-xs font-bold transition ${currentPage === page
                            ? "bg-[#414a37] text-white shadow-md"
                            : "border border-[#414a37]/15 bg-[#fffaf0] text-[#414a37] hover:bg-[#e8eddd]"
                            }`}
                        >
                          {page}
                        </button>
                      </React.Fragment>
                    ))}

                  {/* NEXT */}
                  <button
                    type="button"
                    onClick={() => changePage(currentPage + 1)}
                    disabled={currentPage === totalPages || loading}
                    aria-label="Next page"
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-[#414a37]/15 bg-[#fffaf0] text-sm font-bold transition hover:bg-[#e8eddd] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    →
                  </button>
                </div>
              </div>
            )}
          </main>
        </div>
      </section>
    </div>
  );
}
