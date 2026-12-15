/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { useStore } from "@/app/context/StoreContext";
import HeroBanner from "@/app/components/ui/HeroBannar";
import ProductCard from "@/app/components/ui/ProductCard";
import ProductTags from "@/app/components/ui/ProductTags";
import { useClientMounted } from "@/app/utils/useClientMounted";

/* --------------------------------------------------
   Smooth scroll-reveal wrapper (no extra library)
-------------------------------------------------- */

function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    // Fallback for browsers without IntersectionObserver
    if (typeof IntersectionObserver === "undefined") {
      setShown(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
        } else {
          // স্ক্রিন থেকে পুরোপুরি বাইরে গেলে রিসেট হবে, যাতে আবার স্ক্রল করলে স্মুথলি প্লে হয়
          setShown(false);
        }
      },
      {
        threshold: 0.1,
        rootMargin: "0px 0px -30px 0px",
      }
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: shown ? `${delay}ms` : "0ms" }}
      className={`will-change-[transform,opacity] transition-[opacity,transform] duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:translate-y-0 motion-reduce:scale-100 motion-reduce:opacity-100 motion-reduce:transition-none ${shown
          ? "translate-y-0 scale-100 opacity-100"
          : "translate-y-8 scale-[0.97] opacity-0"
        } ${className}`}
    >
      {children}
    </div>
  );
}

/* --------------------------------------------------
   Section heading
-------------------------------------------------- */

function SectionHeading({
  eyebrow,
  title,
  description,
  actionLabel,
  actionHref,
  center = false,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  actionLabel?: string;
  actionHref?: string;
  center?: boolean;
}) {
  return (
    <div
      className={`mb-8 flex flex-wrap items-end gap-4 ${center ? "justify-center text-center" : "justify-between"
        }`}
    >
      <div className="max-w-xl">
        <p
          className={`inline-flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#84916a] ${center ? "justify-center" : ""
            }`}
        >
          <span aria-hidden="true" className="h-px w-6 bg-[#b7a16e]" />
          {eyebrow}
        </p>
        <h2 className="mt-3 text-2xl font-black tracking-tight text-[#2f372a] sm:text-[2rem] sm:leading-tight">
          {title}
        </h2>
        {description && (
          <p className="mt-2 text-sm leading-6 text-[#7b7f72]">{description}</p>
        )}
      </div>

      {actionLabel && actionHref && (
        <Link
          href={actionHref}
          className="group inline-flex items-center gap-2 rounded-full border border-[#e3dcc8] bg-[#fffaf0] px-4 py-2 text-xs font-bold text-[#414a37] transition duration-300 hover:border-[#84916a] hover:bg-[#84916a] hover:text-white"
        >
          {actionLabel}
          <span
            aria-hidden="true"
            className="transition-transform duration-300 group-hover:translate-x-1"
          >
            →
          </span>
        </Link>
      )}
    </div>
  );
}

/* --------------------------------------------------
   Skeletons
-------------------------------------------------- */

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
        <article
          key={index}
          aria-hidden="true"
          className="rounded-[1.5rem] border border-[#eee8d8] bg-[#fffaf0]/80 p-2.5 shadow-sm"
        >
          <div className="aspect-square animate-pulse rounded-2xl bg-[#ece8da]" />
          <div className="space-y-3 px-1 pb-1 pt-3">
            <div className="h-3 w-1/3 animate-pulse rounded bg-[#ece8da]" />
            <div className="h-5 w-4/5 animate-pulse rounded bg-[#ece8da]" />
            <div className="h-4 w-2/5 animate-pulse rounded bg-[#ece8da]" />
            <div className="flex items-center justify-between pt-2">
              <div className="h-4 w-1/4 animate-pulse rounded bg-[#ece8da]" />
              <div className="size-9 animate-pulse rounded-full bg-[#ece8da]" />
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

function CategoryCardSkeletons() {
  return (
    <div
      role="status"
      aria-label="Loading categories"
      className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6"
    >
      <span className="sr-only">Loading categories…</span>
      {Array.from({ length: 6 }, (_, index) => (
        <article
          key={index}
          aria-hidden="true"
          className="rounded-[1.75rem] border border-[#eee8d8] bg-[#fffaf0] p-3"
        >
          <div className="aspect-[4/5] animate-pulse rounded-t-[999px] rounded-b-2xl bg-[#ece8da]" />
          <div className="mx-auto mt-3 h-4 w-3/4 animate-pulse rounded bg-[#ece8da]" />
          <div className="mx-auto mt-2 h-3 w-1/2 animate-pulse rounded bg-[#ece8da]" />
        </article>
      ))}
    </div>
  );
}

function CircleProductSkeletons() {
  return (
    <div
      role="status"
      aria-label="Loading featured products"
      className="grid grid-cols-2 justify-items-center gap-5 sm:grid-cols-3 lg:grid-cols-5"
    >
      <span className="sr-only">Loading featured products…</span>
      {Array.from({ length: 5 }, (_, index) => (
        <div
          key={index}
          aria-hidden="true"
          className={`aspect-square w-full max-w-[220px] animate-pulse rounded-full bg-[#ece8da] ${index === 4 ? "col-span-2 sm:col-span-1" : ""
            }`}
        />
      ))}
    </div>
  );
}

/* --------------------------------------------------
   Page
-------------------------------------------------- */

export default function Home() {
  const { products, categories, hydrated } = useStore();
  const mounted = useClientMounted();
  const storeReady = mounted && hydrated;

  const categoryCollections = categories.map((category) => {
    const categoryProducts = products.filter(
      (product) => product.category === category.name
    );
    return {
      category,
      products: categoryProducts,
      image:
        category.image ?? categoryProducts[0]?.image ?? "/images/craft.svg",
    };
  });

  const popularProducts = products
    .filter(
      (product) =>
        product.tags.includes("Popular") ||
        product.tags.includes("Trending") ||
        product.tags.includes("Best Selling")
    )
    .slice(0, 6);

  const freshProducts = products
    .filter((product) => product.tags.includes("New"))
    .slice(0, 8);

  const circleProductCandidates = [
    ...products.filter((product) => /jersey/i.test(product.category)).slice(0, 3),
    ...products.filter((product) => /jewel/i.test(product.category)).slice(0, 2),
    ...products.filter((product) => /jersey|jewel/i.test(product.category)),
  ];

  const circleProducts = circleProductCandidates
    .filter(
      (product, index, candidates) =>
        candidates.findIndex((candidate) => candidate.id === product.id) ===
        index
    )
    .slice(0, 5);

  const collections = [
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
  ];

  const upcoming = [
    {
      title: "World Cup 2026 Kit",
      note: "Launching next month",
      image: "/images/homekitbarca.png",
      date: "JAN 2027",
    },
    {
      title: "The Valentine Edit",
      note: "Handmade gifts & flowers",
      image: "/images/image copy 4.png",
      date: "FEB 2027",
    },
  ];

  return (
    <div className="relative overflow-hidden bg-[#f7f2e7]">
      {/* Ambient background blobs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 top-[520px] h-80 w-80 rounded-full bg-[#dce3cb]/50 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 top-[1400px] h-96 w-96 rounded-full bg-[#e8ddc3]/60 blur-3xl"
      />

      <HeroBanner />

      {/* ---------------- Collections ---------------- */}
      <section className="relative mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="A good place to start"
            title="Find your kind of joy."
            description="Pick a collection and find something that feels like you."
          />
        </Reveal>

        <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {collections.map((item, index) => (
            <Reveal
              key={item.label}
              delay={index * 110}
              className={index === 1 ? "lg:translate-y-6" : ""}
            >
              <Link
                href={item.href}
                className="group relative isolate flex min-h-[270px] overflow-hidden rounded-[2rem] bg-[#2f372a] shadow-[0_10px_30px_rgba(65,74,55,0.12)] transition duration-500 ease-out hover:-translate-y-1.5 hover:shadow-[0_26px_54px_rgba(65,74,55,0.24)] sm:min-h-[310px] lg:min-h-[360px]"
              >
                <Image
                  src={item.image}
                  alt=""
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition duration-700 ease-out group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-linear-to-t from-[#1f261c]/90 via-[#1f261c]/15 to-transparent transition duration-500 group-hover:from-[#1f261c]/95" />

                <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4 sm:p-5">
                  <span className="rounded-full border border-white/30 bg-white/15 px-3 py-1.5 text-[9px] font-bold uppercase tracking-wider text-white backdrop-blur-md">
                    {item.note}
                  </span>
                  <span className="text-xs font-semibold tracking-[0.16em] text-white/75">
                    0{index + 1}
                  </span>
                </div>

                <div className="relative mt-auto flex w-full items-end justify-between gap-3 p-5 text-white sm:p-6">
                  <div>
                    <h3 className="text-xl font-extrabold tracking-tight sm:text-2xl">
                      {item.label}
                    </h3>
                    <p className="mt-1.5 text-xs leading-5 text-white/75 sm:text-sm">
                      {item.detail}
                    </p>
                  </div>
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-[#fffaf0] text-lg text-[#2f372a] transition duration-500 group-hover:rotate-[-45deg] group-hover:bg-primary">
                    <span aria-hidden="true">→</span>
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------------- Trending categories ---------------- */}
      <section className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Popular right now"
            title="Trending categories"
            actionLabel="View all"
            actionHref="/shop"
          />
        </Reveal>

        {storeReady ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4 lg:grid-cols-6">
            {categoryCollections.map(
              ({ category, products: categoryProducts, image }, index) => (
                <Reveal key={category.id} delay={Math.min(index, 8) * 65}>
                  <Link
                    href={`/shop?category=${encodeURIComponent(category.name)}`}
                    className="group flex h-full flex-col rounded-[1.75rem] border border-[#e8e2d3] bg-[#fffaf0] p-3 pb-4 text-center transition duration-500 ease-out hover:-translate-y-2 hover:border-[#84916a]/60 hover:shadow-[0_18px_36px_rgba(65,74,55,0.13)]"
                  >
                    <div className="relative aspect-[4/5] overflow-hidden rounded-t-[999px] rounded-b-2xl bg-[#eee9dc]">
                      <Image
                        src={image}
                        alt={category.name}
                        fill
                        sizes="(max-width: 640px) 50vw, 16vw"
                        unoptimized={image.startsWith("data:")}
                        className="object-cover transition duration-700 ease-out group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-linear-to-t from-[#414a37]/30 to-transparent opacity-0 transition duration-500 group-hover:opacity-100" />
                    </div>
                    <p className="mt-3 px-1 text-sm font-bold text-[#2f372a]">
                      {category.name}
                    </p>
                    <p className="px-1 text-xs text-[#929584]">
                      {categoryProducts.length} products
                    </p>
                  </Link>
                </Reveal>
              )
            )}
          </div>
        ) : (
          <CategoryCardSkeletons />
        )}
      </section>

      {/* ---------------- Popular products ---------------- */}
      <section className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Fan favourites"
            title="Popular products"
            actionLabel="Shop all products"
            actionHref="/shop"
          />
        </Reveal>

        {storeReady ? (
          <div className="grid grid-cols-1 gap-3 sm:gap-5 md:grid-cols-3">
            {popularProducts.map((product, index) => (
              <Reveal key={product.id} delay={(index % 3) * 90}>
                <ProductCard
                  product={product}
                  href={`/product/${encodeURIComponent(product.id)}`}
                  cartId={`product-${product.id}`}
                  sizes="(max-width: 640px) 50vw, 30vw"
                  animationDelay={0}
                />
              </Reveal>
            ))}
          </div>
        ) : (
          <ProductCardSkeletons
            count={6}
            className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3"
          />
        )}

        {storeReady && popularProducts.length === 0 && (
          <p className="rounded-3xl border border-dashed border-[#d9d4c0] bg-[#fffaf0] p-8 text-center text-sm text-[#929584]">
            Products added to the catalog will appear here.
          </p>
        )}
      </section>

      {/* ---------------- Special offer ---------------- */}
      <section className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <Reveal>
          <div className="relative overflow-hidden rounded-4xl bg-linear-to-br from-[#84916a] via-[#738059] to-[#5d6a46] px-6 py-12 text-white shadow-[0_24px_50px_rgba(93,106,70,0.28)] sm:px-10 sm:py-14 lg:px-16">
            <div
              aria-hidden="true"
              className="absolute -right-20 -top-28 h-80 w-80 rounded-full border-36 border-white/10"
            />
            <div
              aria-hidden="true"
              className="absolute -bottom-24 right-24 h-56 w-56 rounded-full bg-[#b7a16e]/25 blur-2xl"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 opacity-[0.07]"
              style={{
                backgroundImage: "radial-gradient(#fff 1px, transparent 1px)",
                backgroundSize: "22px 22px",
              }}
            />

            <div className="relative max-w-xl">
              <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.2em] text-white backdrop-blur">
                <span
                  aria-hidden="true"
                  className="size-1.5 rounded-full bg-[#f1e2b5]"
                />
                Special offer
              </p>
              <h2 className="mt-4 text-3xl font-black leading-tight sm:text-5xl">
                Make their day special.
              </h2>
              <p className="mt-4 max-w-md text-sm leading-6 text-white/80">
                Get 15% off selected handmade gifts and bouquets. A little care,
                beautifully packed.
              </p>
              <Link
                href="/shop?category=crafts"
                className="group mt-7 inline-flex items-center gap-2 rounded-full bg-[#fffaf0] px-6 py-3.5 text-sm font-bold text-[#414a37] shadow-lg transition duration-300 hover:-translate-y-0.5 hover:bg-white hover:shadow-xl"
              >
                Explore the offer
                <span
                  aria-hidden="true"
                  className="transition-transform duration-300 group-hover:translate-x-1"
                >
                  →
                </span>
              </Link>
            </div>
          </div>
        </Reveal>
      </section>

      {/* ---------------- Upcoming ---------------- */}
      <section className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading eyebrow="Coming soon" title="Upcoming kits & crafts" />
        </Reveal>

        <div className="grid gap-4 sm:gap-5 md:grid-cols-2">
          {upcoming.map((item, index) => (
            <Reveal key={item.title} delay={index * 120}>
              <article className="group grid overflow-hidden rounded-[1.75rem] border border-[#e8e2d3] bg-[#fffaf0] transition duration-500 hover:-translate-y-1.5 hover:border-[#84916a]/50 hover:shadow-[0_20px_40px_rgba(65,74,55,0.12)] sm:grid-cols-[1fr_200px]">
                <div className="p-6 sm:p-8">
                  <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#b7a16e]">
                    {item.date}
                  </p>
                  <ProductTags tags={["Upcoming"]} inline />
                  <h3 className="mt-3 text-xl font-extrabold text-[#2f372a]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#7b7f72]">{item.note}</p>
                  <button
                    type="button"
                    className="mt-6 rounded-full border border-[#2f372a]/15 px-5 py-2.5 text-xs font-bold text-[#414a37] transition duration-300 group-hover:border-[#84916a] group-hover:bg-[#84916a] group-hover:text-white"
                  >
                    Notify me
                  </button>
                </div>
                <div className="relative hidden min-h-52 overflow-hidden sm:block">
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    sizes="200px"
                    className="object-cover transition duration-700 ease-out group-hover:scale-110"
                  />
                  <div className="absolute inset-y-0 left-0 w-10 bg-linear-to-r from-[#fffaf0] to-transparent" />
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------------- Handmade ---------------- */}
      <section className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2.25rem] border border-[#e8e2d3] bg-[#efe9d8] p-5 sm:p-8 lg:p-10">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#dce3cb]/70 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-20 -left-10 h-56 w-56 rounded-full bg-[#e5d3a8]/60 blur-3xl"
            />

            <div className="relative mb-8 flex flex-wrap items-end justify-between gap-5">
              <div className="max-w-2xl">
                <p className="inline-flex items-center gap-2 rounded-full bg-[#fffaf0] px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#6e7c56] shadow-sm">
                  <span
                    aria-hidden="true"
                    className="size-2 rounded-full bg-[#d68c76]"
                  />
                  Made with care
                </p>
                <h2 className="mt-4 text-2xl font-black tracking-tight text-[#2f372a] sm:text-3xl">
                  Handmade, from our hearts.
                </h2>
                <p className="mt-2 max-w-xl text-sm leading-6 text-[#7b7f72]">
                  Thoughtful little finds, made to brighten someone&apos;s day.
                </p>
              </div>
              <Link
                href="/shop?category=crafts"
                className="group inline-flex items-center gap-2 rounded-full bg-[#414a37] px-5 py-3 text-sm font-bold text-white transition duration-300 hover:-translate-y-0.5 hover:bg-[#84916a]"
              >
                Explore handmade
                <span
                  aria-hidden="true"
                  className="transition-transform duration-300 group-hover:translate-x-1"
                >
                  →
                </span>
              </Link>
            </div>

            <div className="relative">
              {storeReady ? (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4">
                  {freshProducts.map((product, index) => (
                    <Reveal key={product.id} delay={(index % 4) * 75}>
                      <ProductCard
                        product={product}
                        href={`/product/${encodeURIComponent(product.id)}`}
                        cartId={`product-${product.id}`}
                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                        animationDelay={0}
                      />
                    </Reveal>
                  ))}
                </div>
              ) : (
                <ProductCardSkeletons
                  count={8}
                  className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4"
                />
              )}

              {storeReady && freshProducts.length === 0 && (
                <p className="rounded-3xl border border-dashed border-[#d9d4c0] bg-[#fffaf0] p-8 text-center text-sm text-[#929584]">
                  Newly tagged products will appear here.
                </p>
              )}
            </div>
          </div>
        </Reveal>
      </section>

      {/* ---------------- Browse the collection ---------------- */}
      <section className="relative mx-auto max-w-7xl px-4 pb-12 pt-14 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Discover more"
            title="Browse the collection"
          />
        </Reveal>

        {storeReady ? (
          <div className="space-y-16">
            {categoryCollections
              .filter((collection) => collection.products.length > 0)
              .map(({ category, products: categoryProducts }) => (
                <section
                  key={category.id}
                  aria-labelledby={`category-${category.id}`}
                >
                  <Reveal>
                    <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <span
                          aria-hidden="true"
                          className="h-10 w-1.5 rounded-full bg-linear-to-b from-[#84916a] to-[#b7a16e]"
                        />
                        <div>
                          <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#84916a]">
                            Store category
                          </p>
                          <h3
                            id={`category-${category.id}`}
                            className="mt-1 text-xl font-extrabold text-[#2f372a] sm:text-2xl"
                          >
                            {category.name}
                          </h3>
                        </div>
                      </div>

                      <Link
                        href={`/shop?category=${encodeURIComponent(
                          category.name
                        )}`}
                        className="group inline-flex items-center gap-2 text-sm font-bold text-[#414a37] transition hover:text-[#84916a]"
                      >
                        Browse category
                        <span
                          aria-hidden="true"
                          className="grid size-7 place-items-center rounded-full bg-[#e9eddf] text-xs text-[#6e7c56] transition duration-300 group-hover:translate-x-1 group-hover:bg-[#84916a] group-hover:text-white"
                        >
                          →
                        </span>
                      </Link>
                    </div>
                  </Reveal>

                  <div className="grid grid-cols-1 gap-3 sm:gap-5 md:grid-cols-4">
                    {categoryProducts.slice(0, 4).map((product, index) => (
                      <Reveal key={product.id} delay={(index % 4) * 75}>
                        <ProductCard
                          product={product}
                          href={`/product/${encodeURIComponent(product.id)}`}
                          cartId={`product-${product.id}`}
                          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                          animationDelay={0}
                        />
                      </Reveal>
                    ))}
                  </div>
                </section>
              ))}
          </div>
        ) : (
          <ProductCardSkeletons
            count={4}
            className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-4"
          />
        )}
      </section>

      {/* ---------------- Circle picks ---------------- */}
      <section className="relative mx-auto max-w-7xl px-4 pb-24 pt-10 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            center
            eyebrow="A little orbit of favorites"
            title="Style in the round."
            description="Five standout picks, from match-day jerseys to handmade jewellery."
          />
        </Reveal>

        {storeReady ? (
          circleProducts.length ? (
            <div className="grid grid-cols-2 justify-items-center gap-5 sm:grid-cols-3 sm:gap-6 lg:grid-cols-5">
              {circleProducts.map((product, index) => (
                <Reveal
                  key={product.id}
                  delay={index * 90}
                  className={`w-full max-w-[220px] ${circleProducts.length === 5 && index === 4
                      ? "col-span-2 sm:col-span-1"
                      : ""
                    }`}
                >
                  <Link
                    href={`/product/${encodeURIComponent(product.id)}`}
                    className="group relative mx-auto block aspect-square w-full overflow-hidden rounded-full border-[5px] border-[#fffaf0] bg-[#2f372a] shadow-[0_14px_38px_rgba(65,74,55,0.16)] transition duration-500 hover:-translate-y-2 hover:shadow-[0_26px_56px_rgba(65,74,55,0.26)]"
                  >
                    <Image
                      src={product.image}
                      alt={product.name}
                      fill
                      sizes="(max-width: 640px) 45vw, (max-width: 1024px) 28vw, 18vw"
                      unoptimized={product.image.startsWith("data:")}
                      className="object-cover transition duration-700 ease-out group-hover:scale-110"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-linear-to-t from-[#1f261c]/95 via-[#1f261c]/20 to-[#1f261c]/5"
                    />
                    <span className="absolute left-1/2 top-4 -translate-x-1/2 whitespace-nowrap rounded-full border border-white/25 bg-[#2f372a]/35 px-3 py-1.5 text-[9px] font-extrabold uppercase tracking-wider text-white backdrop-blur-md">
                      {product.category}
                    </span>
                    <div
                      aria-hidden="true"
                      className="circle-card-orbit pointer-events-none absolute inset-2 rounded-full border border-white/40 transition duration-500 group-hover:inset-4 group-hover:border-primary/80"
                    >
                      <span className="circle-card-orbit-dash absolute -inset-[2px] rounded-full border-2 border-transparent border-r-white/90 border-t-primary" />
                    </div>
                    <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 px-5 pb-7 text-left text-white">
                      <div className="min-w-0">
                        <p className="text-[9px] font-bold uppercase tracking-wider text-white/70">
                          Featured pick · 0{index + 1}
                        </p>
                        <h3 className="mt-1 line-clamp-2 text-sm font-extrabold leading-5 sm:text-base">
                          {product.name}
                        </h3>
                      </div>
                      <span
                        aria-hidden="true"
                        className="circle-card-button grid size-9 shrink-0 place-items-center rounded-full bg-primary text-lg text-[#171b18]"
                      >
                        ↗
                      </span>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          ) : (
            <p className="rounded-3xl border border-dashed border-[#d9d4c0] bg-[#fffaf0] p-8 text-center text-sm text-[#929584]">
              Jersey and jewellery picks will appear here when they are in the
              catalog.
            </p>
          )
        ) : (
          <CircleProductSkeletons />
        )}
      </section>
    </div>
  );
}