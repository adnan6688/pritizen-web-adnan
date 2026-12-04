"use client";

import Image from "next/image";
import Link from "next/link";
import { useStore } from "@/app/context/StoreContext";
import HeroBanner from "@/app/components/ui/HeroBannar";
import ProductCard from "@/app/components/ui/ProductCard";
import ProductTags from "@/app/components/ui/ProductTags";
import { useClientMounted } from "@/app/utils/useClientMounted";

function ProductCardSkeletons({
  count,
  className,
}: {
  count: number;
  className: string;
}) {
  return (
    <div role="status" aria-label="Loading products" className={className}>
      <span className="sr-only">Loading products…</span>
      {Array.from({ length: count }, (_, index) => (
        <article key={index} aria-hidden="true" className="rounded-2xl border border-white/80 bg-white/70 p-2.5 shadow-sm">
          <div className="aspect-square animate-pulse rounded-xl bg-[#e8ebe4]" />
          <div className="space-y-3 px-1 pb-1 pt-3">
            <div className="h-3 w-1/3 animate-pulse rounded bg-[#e8ebe4]" />
            <div className="h-5 w-4/5 animate-pulse rounded bg-[#e8ebe4]" />
            <div className="h-4 w-2/5 animate-pulse rounded bg-[#e8ebe4]" />
            <div className="flex items-center justify-between pt-2">
              <div className="h-4 w-1/4 animate-pulse rounded bg-[#e8ebe4]" />
              <div className="size-9 animate-pulse rounded-full bg-[#e8ebe4]" />
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

function CategoryCardSkeletons() {
  return (
    <div role="status" aria-label="Loading categories" className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
      <span className="sr-only">Loading categories…</span>
      {Array.from({ length: 6 }, (_, index) => (
        <article key={index} aria-hidden="true" className="rounded-2xl border border-border bg-white p-3">
          <div className="aspect-square animate-pulse rounded-xl bg-[#e8ebe4]" />
          <div className="mt-3 h-4 w-3/4 animate-pulse rounded bg-[#e8ebe4]" />
          <div className="mt-2 h-3 w-1/2 animate-pulse rounded bg-[#e8ebe4]" />
        </article>
      ))}
    </div>
  );
}

function CircleProductSkeletons() {
  return (
    <div role="status" aria-label="Loading featured products" className="grid grid-cols-2 justify-items-center gap-5 sm:grid-cols-3 lg:grid-cols-5">
      <span className="sr-only">Loading featured products…</span>
      {Array.from({ length: 5 }, (_, index) => (
        <div
          key={index}
          aria-hidden="true"
          className={`aspect-square w-full max-w-[220px] animate-pulse rounded-full bg-[#e8ebe4] ${index === 4 ? "col-span-2 sm:col-span-1" : ""}`}
        />
      ))}
    </div>
  );
}

export default function Home() {
  const { products, categories, hydrated } = useStore();
  const mounted = useClientMounted();
  const storeReady = mounted && hydrated;
  const categoryCollections = categories.map((category) => {
    const categoryProducts = products.filter((product) => product.category === category.name);
    return {
      category,
      products: categoryProducts,
      image: category.image ?? categoryProducts[0]?.image ?? "/images/craft.svg",
    };
  });
  const popularProducts = products.filter((product) =>
    product.tags.includes("Popular") || product.tags.includes("Trending") || product.tags.includes("Best Selling"),
  ).slice(0, 6);
  const freshProducts = products.filter((product) => product.tags.includes("New")).slice(0, 8);
  const circleProductCandidates = [
    ...products.filter((product) => /jersey/i.test(product.category)).slice(0, 3),
    ...products.filter((product) => /jewel/i.test(product.category)).slice(0, 2),
    ...products.filter((product) => /jersey|jewel/i.test(product.category)),
  ];
  const circleProducts = circleProductCandidates
    .filter((product, index, candidates) => candidates.findIndex((candidate) => candidate.id === product.id) === index)
    .slice(0, 5);

  return (
    <div className="overflow-hidden">
      <HeroBanner />

      <section className="mx-auto max-w-7xl px-4 pb-14 pt-3 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-normal text-[#7e9d38]">
              A good place to start
            </p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-normal text-[#181a18] sm:text-3xl">
              Find your kind of joy.
            </h2>
          </div>
          <p className="hidden max-w-xs text-right text-sm leading-6 text-muted sm:block">
            Pick a collection and find something that feels like you.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
          {[
            {
              label: "Football Jerseys",
              detail: "Club kits and matchday classics.",
              href: "/shop?category=jerseys",
              note: "For the love of the game",
              image: "/images/homekitbarca.png",
            },
            {
              label: "Handmade Jewellery",
              detail: "Little details, made to stand out.",
              href: "/shop?category=jewellery",
              note: "Made by hand, worn by you",
              image: "/images/kanerdul.png",
            },
            {
              label: "Gifts & Bouquets",
              detail: "Thoughtful surprises for every moment.",
              href: "/shop?category=crafts",
              note: "A little joy to give",
              image: "/images/image copy 4.png",
            },
          ].map((item, index) => (
            <Link
              key={item.label}
              href={item.href}
              className="group relative isolate flex min-h-[250px] overflow-hidden rounded-[1.75rem] bg-[#171b18] shadow-sm transition duration-500 hover:-translate-y-1 hover:shadow-[0_22px_50px_rgba(23,27,24,0.2)] sm:min-h-[290px] lg:min-h-[320px]"
            >
              <Image
                src={item.image}
                alt=""
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover transition duration-700 ease-out group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#101410]/90 via-[#101410]/15 to-[#101410]/10 transition duration-500 group-hover:from-[#101410]/95" />

              <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4 sm:p-5">
                <span className="rounded-full border border-white/25 bg-white/15 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.14em] text-white backdrop-blur-md">
                  {item.note}
                </span>
                <span className="text-xs font-semibold tracking-[0.16em] text-white/75">
                  0{index + 1}
                </span>
              </div>

              <div className="relative mt-auto flex w-full items-end justify-between gap-3 p-4 text-white sm:p-5">
                <div>
                  <h3 className="text-lg font-extrabold tracking-normal sm:text-xl">
                    {item.label}
                  </h3>
                  <p className="mt-1 text-xs leading-5 text-white/75 sm:text-sm">
                    {item.detail}
                  </p>
                </div>
                <span className="grid size-10 shrink-0 place-items-center rounded-[0.9rem] bg-white text-lg text-[#171b18] transition duration-300 group-hover:rotate-[-45deg] group-hover:bg-primary">
                  <span aria-hidden="true">→</span>
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-7 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-normal text-[#7e9d38]">Popular right now</p>
            <h2 className="mt-2 text-2xl font-bold tracking-normal text-[#181a18] sm:text-3xl">Trending categories</h2>
          </div>
          <Link href="/shop" className="hidden text-sm font-semibold underline decoration-primary decoration-2 underline-offset-8 sm:block">View all</Link>
        </div>
        {storeReady ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
            {categoryCollections.map(({ category, products: categoryProducts, image }) => (
              <Link key={category.id} href={`/shop?category=${encodeURIComponent(category.name)}`} className="group rounded-2xl border border-border bg-white p-3 transition hover:-translate-y-1 hover:border-primary/60">
                <div className="relative aspect-square overflow-hidden rounded-xl bg-[#edf0e9]">
                  <Image src={image} alt={category.name} fill sizes="(max-width: 640px) 50vw, 16vw" unoptimized={image.startsWith("data:")} className="object-cover transition duration-500 group-hover:scale-105" />
                </div>
                <p className="mt-3 px-1 text-sm font-bold">{category.name}</p>
                <p className="px-1 pb-1 text-xs text-muted">{categoryProducts.length} products</p>
              </Link>
            ))}
          </div>
        ) : (
          <CategoryCardSkeletons />
        )}
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-7 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-normal text-[#7e9d38]">Fan favourites</p>
            <h2 className="mt-2 text-2xl font-bold tracking-normal sm:text-3xl">Popular products</h2>
          </div>
          <Link href="/shop" className="text-sm font-semibold underline decoration-primary decoration-2 underline-offset-8">Shop all products</Link>
        </div>
        {storeReady ? (
          <div className="grid grid-cols-1 gap-3 sm:gap-5 md:grid-cols-3">
            {popularProducts.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                href={`/product/${encodeURIComponent(product.id)}`}
                cartId={`product-${product.id}`}
                sizes="(max-width: 640px) 50vw, 30vw"
                animationDelay={index * 65}
              />
            ))}
          </div>
        ) : (
          <ProductCardSkeletons count={6} className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3" />
        )}
        {storeReady && popularProducts.length === 0 && <p className="rounded-2xl border border-dashed border-border bg-white p-8 text-center text-sm text-muted">Products added to the catalog will appear here.</p>}
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-[#171b18] px-6 py-10 text-white sm:px-10 sm:py-12 lg:px-14">
          <div className="absolute -right-16 -top-24 h-64 w-64 rounded-full border-[32px] border-primary/10" />
          <div className="relative max-w-xl">
            <p className="text-xs font-bold uppercase tracking-normal text-primary">Special offer</p>
            <h2 className="mt-3 text-3xl font-bold leading-tight sm:text-4xl">Make their day special.</h2>
            <p className="mt-3 max-w-md text-sm leading-6 text-white/65">Get 15% off selected handmade gifts and bouquets. A little care, beautifully packed.</p>
            <Link href="/shop?category=crafts" className="mt-6 inline-flex rounded-full bg-primary px-5 py-3 text-sm font-bold text-[#171b18] transition hover:bg-primary-hover">Explore the offer</Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-7 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-normal text-[#7e9d38]">Coming soon</p>
            <h2 className="mt-2 text-2xl font-bold tracking-normal sm:text-3xl">Upcoming kits & crafts</h2>
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {[
            { title: "World Cup 2026 Kit", note: "Launching next month", image: "/images/homekitbarca.png", date: "JAN 2027" },
            { title: "The Valentine Edit", note: "Handmade gifts & flowers", image: "/images/image copy 4.png", date: "FEB 2027" },
          ].map((item) => (
            <article key={item.title} className="group grid overflow-hidden rounded-2xl border border-border bg-white sm:grid-cols-[1fr_180px]">
              <div className="p-6 sm:p-7">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#7e9d38]">{item.date}</p>
                <ProductTags tags={["Upcoming"]} inline />
                <h3 className="mt-3 text-xl font-bold">{item.title}</h3>
                <p className="mt-2 text-sm text-muted">{item.note}</p>
                <button type="button" className="mt-6 rounded-full border border-[#181a18]/15 px-4 py-2 text-xs font-bold transition group-hover:border-primary group-hover:bg-primary">Notify me</button>
              </div>
              <div className="relative hidden min-h-48 overflow-hidden sm:block">
                <Image src={item.image} alt={item.title} fill sizes="180px" className="object-cover transition duration-500 group-hover:scale-105" />
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-[2rem] bg-[#f0eee8] p-5 sm:p-8 lg:p-10">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-5">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#758d3a] shadow-sm">
                <span aria-hidden="true" className="size-2 rounded-full bg-[#d68c76]" />
                Made with care
              </p>
              <h2 className="mt-3 text-2xl font-extrabold tracking-normal text-[#171b18] sm:text-3xl">
                Handmade, from our hearts.
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-[#6f746f]">
                Thoughtful little finds, made to brighten someone&apos;s day.
              </p>
            </div>
            <Link
              href="/shop?category=crafts"
              className="inline-flex items-center gap-2 rounded-full bg-[#171b18] px-5 py-3 text-sm font-bold text-white transition hover:bg-primary hover:text-[#171b18]"
            >
              Explore handmade
              <span aria-hidden="true">→</span>
            </Link>
          </div>

          {storeReady ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4">
              {freshProducts.map((product, index) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  href={`/product/${encodeURIComponent(product.id)}`}
                  cartId={`product-${product.id}`}
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                  animationDelay={index * 55}
                />
              ))}
            </div>
          ) : (
            <ProductCardSkeletons count={8} className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4" />
          )}
          {storeReady && freshProducts.length === 0 && <p className="rounded-2xl border border-dashed border-border bg-white p-8 text-center text-sm text-muted">Newly tagged products will appear here.</p>}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-10 pt-12 sm:px-6 lg:px-8">
        <div className="mb-7">
          <p className="text-xs font-bold uppercase tracking-normal text-[#7e9d38]">Discover more</p>
          <h2 className="mt-2 text-2xl font-bold tracking-normal sm:text-3xl">Browse the collection</h2>
        </div>
        {storeReady ? (
          <div className="space-y-14">
            {categoryCollections.filter((collection) => collection.products.length > 0).map(({ category, products: categoryProducts }) => (
              <section key={category.id} aria-labelledby={`category-${category.id}`}>
                <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#7e9d38]">Store category</p>
                    <h3 id={`category-${category.id}`} className="mt-2 text-xl font-bold sm:text-2xl">{category.name}</h3>
                  </div>
                  <Link href={`/shop?category=${encodeURIComponent(category.name)}`} className="text-sm font-bold underline decoration-primary decoration-2 underline-offset-4">Browse category</Link>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:gap-5 md:grid-cols-4">
                  {categoryProducts.slice(0, 4).map((product, index) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      href={`/product/${encodeURIComponent(product.id)}`}
                      cartId={`product-${product.id}`}
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                      animationDelay={index * 60}
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        ) : (
          <ProductCardSkeletons count={4} className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-4" />
        )}
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-20 pt-6 sm:px-6 lg:px-8">
        <div className="mb-9 text-center">
          <p className="text-xs font-extrabold uppercase tracking-normal text-[#7e9d38]">A little orbit of favorites</p>
          <h2 className="mt-2 text-2xl font-extrabold tracking-normal text-[#181a18] sm:text-3xl">Style in the round.</h2>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-muted">
            Five standout picks, from match-day jerseys to handmade jewellery.
          </p>
        </div>
        {storeReady ? (
          circleProducts.length ? (
            <div className="grid grid-cols-2 justify-items-center gap-5 sm:grid-cols-3 sm:gap-6 lg:grid-cols-5">
              {circleProducts.map((product, index) => (
                <Link
                  key={product.id}
                  href={`/product/${encodeURIComponent(product.id)}`}
                  style={{ animationDelay: `${index * 70}ms` }}
                  className={`home-product-card-enter group relative mx-auto aspect-square w-full max-w-[220px] overflow-hidden rounded-full border-[5px] border-white bg-[#171b18] shadow-[0_14px_38px_rgba(23,27,24,0.12)] transition duration-500 hover:-translate-y-2 hover:shadow-[0_24px_54px_rgba(23,27,24,0.2)] ${circleProducts.length === 5 && index === 4 ? "col-span-2 sm:col-span-1" : ""}`}
                >
                  <Image
                    src={product.image}
                    alt={product.name}
                    fill
                    sizes="(max-width: 640px) 45vw, (max-width: 1024px) 28vw, 18vw"
                    unoptimized={product.image.startsWith("data:")}
                    className="object-cover transition duration-700 ease-out group-hover:scale-110"
                  />
                  <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#101410]/95 via-[#101410]/20 to-[#101410]/5" />
                  <span className="absolute left-1/2 top-4 -translate-x-1/2 whitespace-nowrap rounded-full border border-white/25 bg-[#171b18]/35 px-3 py-1.5 text-[9px] font-extrabold uppercase tracking-[0.14em] text-white backdrop-blur-md">
                    {product.category}
                  </span>
                  <div
                    aria-hidden="true"
                    className="circle-card-orbit pointer-events-none absolute inset-2 rounded-full border border-white/40 transition duration-500 group-hover:inset-4 group-hover:border-primary/80"
                  >
                    <span className="circle-card-orbit-dash absolute -inset-[2px] rounded-full border-2 border-transparent border-t-primary border-r-white/90" />
                  </div>
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 px-5 pb-7 text-left text-white">
                    <div className="min-w-0">
                      <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-white/70">Featured pick · 0{index + 1}</p>
                      <h3 className="mt-1 line-clamp-2 text-sm font-extrabold leading-5 sm:text-base">{product.name}</h3>
                    </div>
                    <span aria-hidden="true" className="circle-card-button grid size-9 shrink-0 place-items-center rounded-full bg-primary text-lg text-[#171b18]">
                      ↗
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="rounded-2xl border border-dashed border-border bg-white p-8 text-center text-sm text-muted">
              Jersey and jewellery picks will appear here when they are in the catalog.
            </p>
          )
        ) : (
          <CircleProductSkeletons />
        )}
      </section>
    </div>
  );
}