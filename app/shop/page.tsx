"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import ProductActions from "../components/ui/ProductActions";
import ProductTags, { type ProductTag } from "../components/ui/ProductTags";

type Product = {
  id: number;
  name: string;
  category: "Jerseys" | "Jewellery" | "Bouquets" | "Crafts";
  subcategory: string;
  price: number;
  oldPrice?: number;
  image: string;
  tags: ProductTag[];
  club?: "FC Barcelona" | "Real Madrid" | "AC Milan" | "Bayern Munich" | "Arsenal";
};

const products: Product[] = [
  { id: 1, name: "Barcelona Home 25/26", category: "Jerseys", subcategory: "Club Jersey", club: "FC Barcelona", price: 1490, oldPrice: 1790, image: "/images/homekitbarca.png", tags: ["Popular", "Trending", "Offer"] },
  { id: 3, name: "Real Madrid Home Kit", category: "Jerseys", subcategory: "Club Jersey", club: "Real Madrid", price: 1790, image: "/images/realhome.png", tags: ["Popular", "New"] },
  { id: 4, name: "AC Milan Retro Kit", category: "Jerseys", subcategory: "Retro Edition", club: "AC Milan", price: 1390, oldPrice: 1590, image: "/images/image copy 6.png", tags: ["Trending", "Offer"] },
  { id: 13, name: "Real Madrid Away Kit", category: "Jerseys", subcategory: "Away Jersey", club: "Real Madrid", price: 1690, image: "/images/realawaykit.png", tags: ["Trending", "New"] },
  { id: 14, name: "Barcelona Away Kit", category: "Jerseys", subcategory: "Away Jersey", club: "FC Barcelona", price: 1490, image: "/images/barca.png", tags: ["Popular", "New"] },
  { id: 15, name: "Bayern Munich Home Kit", category: "Jerseys", subcategory: "Club Jersey", club: "Bayern Munich", price: 1590, image: "/images/bayarnhome.png", tags: ["Popular", "Trending"] },
  { id: 16, name: "Arsenal Home Jersey", category: "Jerseys", subcategory: "Club Jersey", club: "Arsenal", price: 1590, image: "/images/arsenal.png", tags: ["New"] },
  { id: 5, name: "Pearl Flower Bracelet", category: "Jewellery", subcategory: "Bracelets", price: 520, oldPrice: 620, image: "/images/image copy 3.png", tags: ["Popular", "Offer"] },
  { id: 6, name: "Golden Charm Bracelet", category: "Jewellery", subcategory: "Bracelets", price: 680, image: "/images/image copy 2.png", tags: ["Trending", "New"] },
  { id: 7, name: "Pink Bloom Bouquet", category: "Bouquets", subcategory: "Hand Bouquets", price: 890, oldPrice: 1050, image: "/images/image copy 4.png", tags: ["Popular", "Trending", "Offer"] },
  { id: 8, name: "Morning Tulip Bouquet", category: "Bouquets", subcategory: "Hand Bouquets", price: 760, image: "/images/image copy 4.png", tags: ["New"] },
  { id: 9, name: "Pressed Flower Frame", category: "Crafts", subcategory: "Aesthetic Crafts", price: 760, image: "/images/image copy 4.png", tags: ["Trending"] },
  { id: 10, name: "Handmade Memory Box", category: "Crafts", subcategory: "Gift Boxes", price: 980, oldPrice: 1190, image: "/images/craft.svg", tags: ["Popular", "Offer"] },
  { id: 11, name: "Floral Flower Keychain", category: "Crafts", subcategory: "Keychains", price: 260, image: "/images/kanerdul2.png", tags: ["Popular", "Trending"] },
  { id: 12, name: "Personalised Photo Frame", category: "Crafts", subcategory: "Aesthetic Crafts", price: 1100, image: "/images/image copy 4.png", tags: ["New"] },
];

const categories = ["All", "Jerseys", "Jewellery", "Bouquets", "Crafts"];
const tags = ["All", "Popular", "Trending", "New", "Offer"];
const clubs = ["All Clubs", "FC Barcelona", "Real Madrid", "AC Milan", "Bayern Munich", "Arsenal"];

export default function ShopPage() {
  const [category, setCategory] = useState("All");
  const [tag, setTag] = useState("All");
  const [sort, setSort] = useState("Popular");
  const [maxPrice, setMaxPrice] = useState(2000);
  const [search, setSearch] = useState("");
  const [club, setClub] = useState("All Clubs");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const queryCategory = params.get("category");
    const categoryMap: Record<string, string> = {
      jerseys: "Jerseys",
      jewellery: "Jewellery",
      bouquets: "Bouquets",
      crafts: "Crafts",
    };
    const nextCategory = queryCategory ? categoryMap[queryCategory] : undefined;
    if (nextCategory) queueMicrotask(() => setCategory(nextCategory));

    const queryClub = params.get("club");
    if (queryClub && clubs.includes(queryClub)) queueMicrotask(() => setClub(queryClub));
  }, []);

  const filtered = useMemo(() => {
    const result = products.filter((product) => {
      const categoryMatch = category === "All" || product.category === category;
      const tagMatch = tag === "All" || product.tags.includes(tag as Product["tags"][number]);
      const priceMatch = product.price <= maxPrice;
      const clubMatch = club === "All Clubs" || product.club === club;
      const searchMatch = product.name.toLowerCase().includes(search.toLowerCase()) ||
        product.subcategory.toLowerCase().includes(search.toLowerCase());
      return categoryMatch && tagMatch && priceMatch && clubMatch && searchMatch;
    });

    return [...result].sort((a, b) => {
      if (sort === "Price: Low") return a.price - b.price;
      if (sort === "Price: High") return b.price - a.price;
      if (sort === "Newest") return b.id - a.id;
      if (sort === "Trending") return (b.tags.includes("Trending") ? 1 : 0) - (a.tags.includes("Trending") ? 1 : 0);
      if (sort === "Discount") return (b.oldPrice ? b.oldPrice - b.price : 0) - (a.oldPrice ? a.oldPrice - a.price : 0);
      return (b.tags.includes("Popular") ? 1 : 0) - (a.tags.includes("Popular") ? 1 : 0);
    });
  }, [category, tag, sort, maxPrice, search, club]);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#7e9d38]">Kit&Craft store</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Shop the collection</h1>
        </div>
        <label className="flex h-12 w-full items-center rounded-full border border-border bg-white px-4 sm:w-72">
          <span className="mr-2 text-muted">⌕</span>
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search products" className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
        </label>
      </div>

      <div className="mb-8 flex gap-2 overflow-x-auto pb-2">
        {categories.map((item) => (
          <button key={item} type="button" onClick={() => setCategory(item)} className={`shrink-0 rounded-full px-4 py-2.5 text-sm font-bold transition ${category === item ? "bg-[#171b18] text-white" : "border border-border bg-white hover:border-primary"}`}>
            {item}
          </button>
        ))}
      </div>

      {category === "Jerseys" && (
        <div className="mb-6 flex gap-2 overflow-x-auto pb-2">
          {clubs.map((item) => (
            <button key={item} type="button" onClick={() => setClub(item)} className={`shrink-0 rounded-full px-3.5 py-2 text-xs font-bold transition ${club === item ? "bg-primary text-[#171b18]" : "border border-border bg-white text-muted"}`}>
              {item}
            </button>
          ))}
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-[220px_1fr]">
        <aside className="h-fit rounded-2xl border border-border bg-white p-5 lg:sticky lg:top-24">
          <h2 className="text-sm font-bold">Filter products</h2>
          <div className="mt-5">
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.14em] text-muted">Tags</p>
            <div className="flex flex-wrap gap-2 lg:flex-col">
              {tags.map((item) => (
                <button key={item} type="button" onClick={() => setTag(item)} className={`rounded-lg px-3 py-2 text-left text-sm transition ${tag === item ? "bg-[#edf4df] font-bold text-[#181a18]" : "text-muted hover:bg-[#f5f5f2]"}`}>
                  {item}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-6">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-muted">Price</p>
              <span className="text-xs font-bold">৳{maxPrice}</span>
            </div>
            <input type="range" min="300" max="2000" step="100" value={maxPrice} onChange={(event) => setMaxPrice(Number(event.target.value))} className="w-full accent-[#91b838]" />
          </div>
          <button type="button" onClick={() => { setCategory("All"); setTag("All"); setMaxPrice(2000); setSearch(""); setClub("All Clubs"); }} className="mt-6 w-full rounded-full border border-border py-2.5 text-xs font-bold hover:border-primary">Reset filters</button>
        </aside>

        <main>
          <div className="mb-5 flex items-center justify-between">
            <p className="text-sm text-muted"><span className="font-bold text-[#181a18]">{filtered.length}</span> products</p>
            <select value={sort} onChange={(event) => setSort(event.target.value)} className="rounded-full border border-border bg-white px-3 py-2 text-sm font-bold outline-none">
              <option>Popular</option>
              <option>Newest</option>
              <option>Trending</option>
              <option>Price: Low</option>
              <option>Price: High</option>
              <option>Discount</option>
            </select>
          </div>

          {filtered.length ? (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
              {filtered.map((product) => (
                <article key={product.id} className="group overflow-hidden rounded-2xl border border-border bg-white">
                  <Link href={`/product/${product.id}`} className="block">
                    <div className="relative aspect-[4/4.2] overflow-hidden bg-[#edf0e9]">
                      <Image src={product.image} alt={product.name} fill sizes="(max-width: 768px) 50vw, 25vw" className="object-cover transition duration-500 group-hover:scale-105" />
                      <ProductTags tags={product.tags} />
                    </div>
                  </Link>
                  <div className="p-3 sm:p-4">
                    <p className="text-[11px] text-muted">{product.subcategory}</p>
                    <Link href={`/product/${product.id}`}><h2 className="mt-1 min-h-10 text-sm font-bold leading-5 transition hover:text-[#789536] sm:text-base">{product.name}</h2></Link>
                    <div className="mt-3 flex items-center gap-2">
                      <p className="font-bold">৳{product.price.toLocaleString("en-US")}</p>
                      {product.oldPrice && <p className="text-xs text-muted line-through">৳{product.oldPrice.toLocaleString("en-US")}</p>}
                    </div>
                    <ProductActions id={`product-${product.id}`} name={product.name} price={product.price} image={product.image} compact />
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-border bg-white py-20 text-center">
              <p className="font-bold">No matching products</p>
              <p className="mt-1 text-sm text-muted">Try changing your filters.</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
