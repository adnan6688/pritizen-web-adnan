"use client";

import { useEffect, useMemo, useState, useDeferredValue } from "react";
import ProductCard from "@/app/components/ui/ProductCard";
import { useStore } from "@/app/context/StoreContext";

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
const clubs = ["All Clubs"];

export default function ShopPage() {
  const { products, categories } = useStore();
  const [category, setCategory] = useState("All");
  const [subcategory, setSubcategory] = useState("All");
  const [tag, setTag] = useState<ProductTagFilter>("All");
  const [sort, setSort] = useState("Popular");
  const [maxPrice, setMaxPrice] = useState(10000);
  const [search, setSearch] = useState("");
  const [club, setClub] = useState("All Clubs");
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Smooths out re-filtering while the user is still typing
  const deferredSearch = useDeferredValue(search);

  const availableClubs = useMemo(
    () => [
      ...clubs,
      ...new Set(
        products
          .map((product) => product.club)
          .filter((value): value is string => Boolean(value)),
      ),
    ],
    [products],
  );
  const categoryNames = ["All", ...categories.map((item) => item.name)];
  const subcategories =
    categories.find((item) => item.name === category)?.subcategories ?? [];

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const queryCategory = params.get("category");
    const matchingCategory = categories.find(
      (item) =>
        item.name.toLowerCase() === queryCategory?.toLowerCase() ||
        item.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") ===
          queryCategory?.toLowerCase(),
    );
    if (matchingCategory) queueMicrotask(() => setCategory(matchingCategory.name));

    const queryClub = params.get("club");
    if (queryClub && availableClubs.includes(queryClub))
      queueMicrotask(() => setClub(queryClub));
  }, [categories, availableClubs]);

  const filtered = useMemo(() => {
    const result = products.filter((product) => {
      const categoryMatch = category === "All" || product.category === category;
      const subcategoryMatch =
        subcategory === "All" || product.subcategory === subcategory;
      const tagMatch = tag === "All" || product.tags.includes(tag);
      const priceMatch = product.price <= maxPrice;
      const clubMatch = club === "All Clubs" || product.club === club;
      const searchMatch = `${product.name} ${product.category} ${product.subcategory} ${
        product.subtitle ?? ""
      }`
        .toLowerCase()
        .includes(deferredSearch.toLowerCase());
      return (
        categoryMatch &&
        subcategoryMatch &&
        tagMatch &&
        priceMatch &&
        clubMatch &&
        searchMatch
      );
    });

    return [...result].sort((a, b) => {
      if (sort === "Price: Low") return a.price - b.price;
      if (sort === "Price: High") return b.price - a.price;
      if (sort === "Newest")
        return (
          (b.createdAt ? Date.parse(b.createdAt) : Number(b.id)) -
          (a.createdAt ? Date.parse(a.createdAt) : Number(a.id))
        );
      if (sort === "Trending")
        return (
          Number(b.tags.includes("Trending")) - Number(a.tags.includes("Trending"))
        );
      if (sort === "Discount")
        return (
          (b.oldPrice ? b.oldPrice - b.price : 0) -
          (a.oldPrice ? a.oldPrice - a.price : 0)
        );
      return (
        Number(b.tags.includes("Popular") || b.tags.includes("Best Selling")) -
        Number(a.tags.includes("Popular") || a.tags.includes("Best Selling"))
      );
    });
  }, [products, category, subcategory, tag, maxPrice, club, deferredSearch, sort]);

  const resetFilters = () => {
    setCategory("All");
    setSubcategory("All");
    setTag("All");
    setMaxPrice(10000);
    setSearch("");
    setClub("All Clubs");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="animate-fade-in">
          <p className="text-xs font-bold uppercase tracking-normal text-[#6e7c56]">
            Pritizen store
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-normal sm:text-4xl">
            Shop the collection
          </h1>
        </div>
        <label className="flex h-12 w-full items-center rounded-full border border-border bg-white px-4 transition-shadow duration-300 focus-within:shadow-[0_0_0_3px_rgba(110,124,86,0.15)] focus-within:border-[#6e7c56] sm:w-72">
          <span className="mr-2 text-muted">⌕</span>
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search products"
            className="min-w-0 flex-1 bg-transparent text-sm outline-none"
          />
        </label>
      </div>

      <div className="mb-5 flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {categoryNames.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => {
              setCategory(item);
              setSubcategory("All");
            }}
            className={`shrink-0 rounded-full px-4 py-2.5 text-sm font-bold transition-all duration-300 ease-out ${
              category === item
                ? "scale-[1.02] bg-[#171b18] text-white shadow-md"
                : "border border-border bg-white hover:border-primary hover:-translate-y-0.5"
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      {subcategories.length > 0 && (
        <div className="mb-5 flex gap-2 overflow-x-auto pb-2 animate-fade-in [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {["All", ...subcategories].map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setSubcategory(item)}
              className={`shrink-0 rounded-full px-3.5 py-2 text-xs font-bold transition-all duration-300 ease-out ${
                subcategory === item
                  ? "bg-primary text-[#171b18] shadow-sm"
                  : "border border-border bg-white text-muted hover:border-primary"
              }`}
            >
              {item === "All" ? "All subcategories" : item}
            </button>
          ))}
        </div>
      )}

      {(category === "All" || category === "Jerseys") && availableClubs.length > 1 && (
        <div className="mb-6 flex gap-2 overflow-x-auto pb-2 animate-fade-in [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {availableClubs.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setClub(item)}
              className={`shrink-0 rounded-full px-3.5 py-2 text-xs font-bold transition-all duration-300 ease-out ${
                club === item
                  ? "bg-primary text-[#171b18] shadow-sm"
                  : "border border-border bg-white text-muted hover:border-primary"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      )}

      {/* Mobile filter toggle */}
      <button
        type="button"
        onClick={() => setFiltersOpen((open) => !open)}
        className="mb-4 flex w-full items-center justify-between rounded-2xl border border-border bg-white px-5 py-3 text-sm font-bold transition-colors duration-200 lg:hidden"
      >
        Filters
        <span
          className={`transition-transform duration-300 ${
            filtersOpen ? "rotate-180" : ""
          }`}
        >
          ⌄
        </span>
      </button>

      <div className="grid gap-8 lg:grid-cols-[220px_1fr]">
        <aside
          className={`h-fit overflow-hidden rounded-2xl border border-border bg-white transition-all duration-300 ease-out lg:sticky lg:top-24 lg:!max-h-none lg:!opacity-100 ${
            filtersOpen ? "max-h-[600px] p-5 opacity-100" : "max-h-0 p-0 opacity-0 lg:p-5"
          }`}
        >
          <h2 className="text-sm font-bold">Filter products</h2>
          <div className="mt-5">
            <p className="mb-3 text-xs font-bold uppercase tracking-normal text-muted">
              Tags
            </p>
            <div className="flex flex-wrap gap-2 lg:flex-col">
              {tags.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setTag(item)}
                  className={`rounded-lg px-3 py-2 text-left text-sm transition-all duration-200 ${
                    tag === item
                      ? "bg-[#edf4df] font-bold text-[#181a18]"
                      : "text-muted hover:bg-[#f5f5f2]"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-6">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-normal text-muted">
                Price up to
              </p>
              <span className="text-xs font-bold tabular-nums">
                ৳{maxPrice.toLocaleString("en-US")}
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="10000"
              step="100"
              value={maxPrice}
              onChange={(event) => setMaxPrice(Number(event.target.value))}
              className="range-smooth w-full"
            />
          </div>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-6 w-full rounded-full border border-border py-2.5 text-xs font-bold transition-colors duration-200 hover:border-primary hover:bg-[#f5f5f2]"
          >
            Reset filters
          </button>
        </aside>

        <main>
          <div className="mb-5 flex items-center justify-between">
            <p className="text-sm text-muted">
              <span className="font-bold text-[#181a18] tabular-nums">
                {filtered.length}
              </span>{" "}
              products
            </p>
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value)}
              className="rounded-full border border-border bg-white px-3 py-2 text-sm font-bold outline-none transition-colors duration-200 hover:border-primary"
            >
              <option>Popular</option>
              <option>Newest</option>
              <option>Trending</option>
              <option>Price: Low</option>
              <option>Price: High</option>
              <option>Discount</option>
            </select>
          </div>

          {filtered.length ? (
            <div className="grid grid-cols-1 gap-1 sm:gap-3 md:grid-cols-3">
              {filtered.map((product, index) => (
                <div
                  key={product.id}
                  className="animate-rise"
                  style={{ animationDelay: `${Math.min(index, 9) * 40}ms` }}
                >
                  <ProductCard
                    product={product}
                    href={`/product/${encodeURIComponent(product.id)}`}
                    cartId={`product-${product.id}`}
                    sizes="(max-width: 768px) 50vw, 25vw"
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="animate-fade-in rounded-2xl border border-dashed border-border bg-white py-20 text-center">
              <p className="font-bold">No matching products</p>
              <p className="mt-1 text-sm text-muted">Try changing your filters.</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}