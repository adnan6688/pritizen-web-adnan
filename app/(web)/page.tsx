/* eslint-disable react-hooks/immutability */
/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Sparkles } from "lucide-react";

import { useStore } from "@/app/context/StoreContext";
import HeroBanner from "@/app/components/ui/HeroBannar";
import ProductCard from "@/app/components/ui/ProductCard";
import ProductTags from "@/app/components/ui/ProductTags";
import { useClientMounted } from "@/app/utils/useClientMounted";

import {
  getAllCategories,
  type CategoryOption,
} from "@/app/server/services/category/categoriesaction";

import type { ProductListItem } from "../server/services/product/productType";
import { getPublishedProductsByFilter } from "../server/services/product/productfirebaseactions";
import {
  CircleProductSkeletons,
  ProductCardSkeletons,
} from "../components/skeleton/skeleton";
import { TrendingCategories } from "../components/ui/TrendingCategories";
import CombopackShow from "../components/web/CombopackShow";

/* --------------------------------------------------
   Grand Launch Curtain Reveal Component (10 -> 0)
-------------------------------------------------- */

function LaunchCurtainReveal() {
  const [count, setCount] = useState<number>(10);
  const [isOpening, setIsOpening] = useState<boolean>(false);
  const [isFinished, setIsFinished] = useState<boolean>(false);
  const [shouldRender, setShouldRender] = useState<boolean>(true);

  useEffect(() => {
    // ভিজিটর একবার দেখে ফেললে একই সেশনে আর দেখাবে না।
    // আপনি ডেভেলপমেন্টের সময় বারবার টেস্ট করতে চাইলে নিচের ৩ লাইন কমেন্ট (//) করে রাখতে পারেন:
    const hasSeenLaunch = sessionStorage.getItem("launch_curtain_seen");
    if (hasSeenLaunch) {
      setShouldRender(false);
      return;
    }

    // পর্দা থাকা অবস্থায় পেছনের পেজ স্ক্রল লক রাখা
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  useEffect(() => {
    if (!shouldRender || isOpening) return;

    if (count > 0) {
      const timer = setTimeout(() => {
        setCount((prev) => prev - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else {
      // কাউন্টডাউন ০ হলে সামান্য বিরতি দিয়ে পর্দা খোলা শুরু হবে
      const openTimer = setTimeout(() => {
        handleOpenCurtain();
      }, 450);
      return () => clearTimeout(openTimer);
    }
  }, [count, shouldRender, isOpening]);

  const handleOpenCurtain = () => {
    setIsOpening(true);
    sessionStorage.setItem("launch_curtain_seen", "true");
    document.body.style.overflow = "";

    // পর্দার স্লাইস অ্যানিমেশন শেষ হওয়ার পর DOM থেকে রিমুভ করা
    setTimeout(() => {
      setIsFinished(true);
      setShouldRender(false);
    }, 1500);
  };

  if (!shouldRender || isFinished) return null;

  const slices = [0, 1, 2, 3];

  return (
    <div
      aria-live="polite"
      className="fixed inset-0 z-[9999] overflow-hidden select-none"
    >
      {/* ৪টি পর্দার স্লাইস (4 Vertical Slices) */}
      <div className="grid h-full w-full grid-cols-4">
        {slices.map((sliceIndex) => {
          // জোড় স্লাইসগুলো উপরে যাবে, বিজোড় স্লাইসগুলো নিচে নামবে (চমৎকার সিনেম্যাটিক ইফেক্টের জন্য)
          // আপনি চাইলে সবগুলো শুধু '-translate-y-full' দিয়েও উপরে তুলতে পারেন
          const openTransform =
            sliceIndex % 2 === 0 ? "-translate-y-full" : "translate-y-full";

          return (
            <div
              key={sliceIndex}
              style={{
                transitionDelay: `${sliceIndex * 110}ms`,
              }}
              className={`relative h-full w-full border-r border-[#b7a16e]/20 bg-gradient-to-b from-[#252c21] via-[#2f372a] to-[#1f261c] shadow-2xl transition-transform duration-[1100ms] ease-[cubic-bezier(0.77,0,0.175,1)] last:border-r-0 ${isOpening ? openTransform : "translate-y-0"
                }`}
            >
              {/* পর্দার কাপড়ের হালকা টেক্সচার ও ভাঁজ (Fabric Fold Effect) */}
              <div
                aria-hidden="true"
                className="absolute inset-0 opacity-20"
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(90deg, rgba(255,250,240,0.06) 0px, rgba(0,0,0,0.25) 28px, rgba(255,250,240,0.04) 56px)",
                }}
              />
              {/* নিচের সোনালী বর্ডার লাইন */}
              <div className="absolute inset-x-0 bottom-0 h-1.5 bg-gradient-to-r from-[#84916a] via-[#b7a16e] to-[#84916a]" />
            </div>
          );
        })}
      </div>

      {/* মাঝখানের কাউন্টডাউন ও লঞ্চ কন্টেন্ট */}
      <div
        className={`pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-4 text-center transition-all duration-500 ${isOpening ? "scale-110 opacity-0" : "scale-100 opacity-100"
          }`}
      >
        {/* Ambient Glow */}
        <div
          aria-hidden="true"
          className="absolute h-72 w-72 rounded-full bg-[#b7a16e]/20 blur-3xl"
        />

        {/* Top Badge */}
        <div className="relative mb-6 inline-flex items-center gap-2 rounded-full border border-[#b7a16e]/40 bg-[#fffaf0]/10 px-4 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.25em] text-[#f1e2b5] backdrop-blur-md">
          <Sparkles size={14} className="text-[#b7a16e]" />
          <span>Grand Launch • 31st December</span>
        </div>

        {/* Countdown Circle */}
        <div className="relative flex size-40 items-center justify-center rounded-full border-2 border-[#b7a16e]/50 bg-[#1f261c]/70 shadow-[0_0_60px_rgba(183,161,110,0.25)] backdrop-blur-md sm:size-48">
          <div className="absolute inset-2 animate-spin rounded-full border border-dashed border-[#84916a]/60 [animation-duration:12s]" />

          <span
            key={count}
            className="animate-[pulse_0.6s_ease-out] font-black tracking-tighter text-[#fffaf0] text-7xl sm:text-8xl"
          >
            {count}
          </span>
        </div>

        {/* Subtitle */}
        <h2 className="relative mt-8 text-xl font-extrabold tracking-tight text-[#fffaf0] sm:text-3xl">
          {count > 0
            ? "Unveiling something crafted with care..."
            : "Welcome to our store!"}
        </h2>
        <p className="relative mt-2 max-w-md text-xs text-[#d9d4c0]/80 sm:text-sm">
          Get ready for matchday classics, handmade jewellery & thoughtful gifts.
        </p>

        {/* Skip Button */}
        <button
          type="button"
          onClick={handleOpenCurtain}
          className="pointer-events-auto relative mt-8 rounded-full border border-white/20 bg-white/10 px-5 py-2 text-xs font-bold uppercase tracking-wider text-[#fffaf0]/80 backdrop-blur-md transition hover:border-[#b7a16e] hover:bg-[#b7a16e] hover:text-[#1f261c]"
        >
          Open Now →
        </button>
      </div>
    </div>
  );
}

/* --------------------------------------------------
   Section Heading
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

        <h2 className="mt-3 text-2xl font-black tracking-tight text-[#2f372a] sm:text-5xl sm:leading-normal">
          {title}
        </h2>

        {description && (
          <p className="mt-2 text-sm leading-6 text-[#7b7f72]">{description}</p>
        )}
      </div>

      {actionLabel && actionHref && (
        <Link
          href={actionHref}
          className="group inline-flex items-center gap-2 rounded-full border border-[#e3dcc8] bg-[#fffaf0] px-4 py-2 text-xs font-bold text-[#364438] transition duration-300 hover:border-[#84916a] hover:bg-[#84916a] hover:text-white"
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
   Main Home Component
-------------------------------------------------- */

export default function Home() {
  const { products, categories, hydrated } = useStore();

  const mounted = useClientMounted();
  const storeReady = mounted && hydrated;

  const [categorieshome, setCategoriesHome] = useState<CategoryOption[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<ProductListItem[]>(
    []
  );
  const [productsLoading, setProductsLoading] = useState(true);

  /* Load Categories */

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const data = await getAllCategories();
        setCategoriesHome(data);
      } catch (error) {
        console.error("Failed to load categories:", error);
      }
    };

    fetchCategories();
  }, []);

  /* Load Published Products */

  useEffect(() => {
    let cancelled = false;

    const fetchProducts = async () => {
      try {
        setProductsLoading(true);

        const data = await getPublishedProductsByFilter({
          productLimit: 8,
        });

        if (!cancelled) {
          setFilteredProducts(data);
        }
      } catch (error) {
        console.error("Failed to load published products:", error);
      } finally {
        if (!cancelled) {
          setProductsLoading(false);
        }
      }
    };

    fetchProducts();

    return () => {
      cancelled = true;
    };
  }, []);

  /* Category Collections */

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

  /* Fresh Products */

  const freshProducts = products
    .filter((product) => product.tags.includes("New"))
    .slice(0, 8);

  /* Circle Products */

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

  /* Static Collections */

  const collections = [
    {
      label: "Football Jerseys",
      detail: "Club kits and matchday classics.",
      href: "/shop?category=jerseys",
      note: "For the love of the game",
      image: "/images/realawaykit.png",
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

  /* Upcoming Collections */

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
      {/* ৪-স্লাইস লঞ্চ পর্দা (4-Slice Curtain Overlay) */}
      <LaunchCurtainReveal />

      {/* Ambient Background */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 top-[520px] h-80 w-80 rounded-full bg-[#dce3cb]/50 blur-3xl"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 top-[1400px] h-96 w-96 rounded-full bg-[#e8ddc3]/60 blur-3xl"
      />

      <HeroBanner />

      {/* Collections */}

      <section className="relative mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="A good place to start"
          title="Find your kind of joy."
          description="Pick a collection and find something that feels like you."
        />

        <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {collections.map((item, index) => (
            <Link
              key={item.label}
              href={item.href}
              className="group relative isolate flex min-h-[270px] overflow-hidden rounded-[2rem] bg-[#2f372a] shadow-[0_10px_30px_rgba(65,74,55,0.12)] transition duration-300 ease-out hover:-translate-y-1.5 hover:shadow-[0_26px_54px_rgba(65,74,55,0.24)] sm:min-h-[310px] lg:min-h-[360px]"
            >
              <Image
                src={item.image}
                alt={item.label}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover transition duration-500 ease-out group-hover:scale-110"
              />

              <div className="absolute inset-0 bg-linear-to-t from-[#1f261c]/90 via-[#1f261c]/15 to-transparent transition duration-300 group-hover:from-[#1f261c]/95" />

              <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4 sm:p-5">
                <span className="rounded-full bg-white/15 px-3 py-1.5 text-[9px] font-bold uppercase tracking-wider text-white backdrop-blur-md">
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

                <div className="absolute bottom-0 right-0 flex size-[76px] items-center justify-center rounded-tl-[2rem] bg-gradient-to-br from-[#fffaf0] via-[#f3eddf] to-[#e8dfca] before:absolute before:-left-5 before:bottom-0 before:size-5 before:rounded-br-[1.5rem] before:shadow-[5px_5px_0_5px_#f3eddf] after:absolute after:-top-5 after:right-0 after:size-5 after:rounded-br-[1.5rem] after:shadow-[5px_5px_0_5px_#f3eddf]">
                  <span className="grid size-11 place-items-center rounded-full bg-[#364438] text-white transition duration-300 ease-out group-hover:rotate-45">
                    <ArrowUpRight size={22} strokeWidth={2} />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>





      {/* Popular Products */}

      <section className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Fan favourites"
          title="Popular products"
          actionLabel="Shop all products"
          actionHref="/shop"
        />

        {storeReady ? (
          <div className="grid grid-cols-1 gap-3 sm:gap-5 md:grid-cols-3">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                href={`/product/${encodeURIComponent(product.id)}`}
                cartId={`product-${product.id}`}
                sizes="(max-width: 640px) 50vw, 30vw"
                animationDelay={0}
              />
            ))}
          </div>
        ) : (
          <ProductCardSkeletons
            count={6}
            className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3"
          />
        )}

        {storeReady && !productsLoading && filteredProducts.length === 0 && (
          <p className="rounded-3xl border border-dashed border-[#d9d4c0] bg-[#fffaf0] p-8 text-center text-sm text-[#929584]">
            Products added to the catalog will appear here.
          </p>
        )}
      </section>

      <div>
        <CombopackShow></CombopackShow>
      </div>

      {/* Trending Categories */}

      <TrendingCategories categories={categorieshome} storeReady={storeReady} />


      {/* Special Offer */}


      <section className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-linear-to-br from-[#364438] via-[#414f40] to-[#28372d] px-6 py-12 text-white shadow-[0_24px_60px_rgba(54,68,56,0.25)] sm:px-10 sm:py-16 lg:px-16">

          {/* Decorative elements */}
          <div
            aria-hidden="true"
            className="absolute -right-20 -top-28 h-80 w-80 rounded-full border-[35px] border-white/5"
          />

          <div
            aria-hidden="true"
            className="absolute -bottom-28 right-20 h-72 w-72 rounded-full bg-[#84916a]/20 blur-3xl"
          />

          <div
            aria-hidden="true"
            className="absolute right-[30%] top-0 h-full w-px bg-linear-to-b from-transparent via-white/10 to-transparent"
          />

          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-[0.045]"
            style={{
              backgroundImage: "radial-gradient(#fff 1px, transparent 1px)",
              backgroundSize: "22px 22px",
            }}
          />

          <div className="relative max-w-xl">

            <p className="inline-flex items-center gap-2 rounded-full border border-[#b7a16e]/30 bg-[#b7a16e]/10 px-4 py-2 text-[10px] font-extrabold uppercase tracking-[0.22em] text-[#e5d4a9] backdrop-blur">
              <span className="size-1.5 animate-pulse rounded-full bg-[#d6bd82]" />
              Special Offer
            </p>

            <h2 className="mt-6 text-3xl font-black leading-tight tracking-tight text-[#fffaf0] sm:text-5xl lg:text-[3.5rem]">
              Make their day
              <span className="block text-[#c5b58c]">
                extra special.
              </span>
            </h2>

            <p className="mt-5 max-w-md text-sm leading-7 text-white/65 sm:text-base">
              Get 15% off selected handmade gifts and beautiful bouquets.
              Thoughtfully created, beautifully packed, and made to bring smiles.
            </p>

            <Link
              href="/shop?category=crafts"
              className="group mt-8 inline-flex items-center gap-3 rounded-full bg-[#fffaf0] px-7 py-3.5 text-sm font-bold text-[#364438] shadow-[0_8px_25px_rgba(0,0,0,0.15)] transition-all duration-300 hover:-translate-y-1 hover:bg-[#e9dfc8] hover:shadow-xl"
            >
              Explore the offer
              <span className="text-lg transition-transform duration-300 group-hover:translate-x-1">
                →
              </span>
            </Link>

          </div>
        </div>
      </section>


      {/* Upcoming */}

      <section className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <SectionHeading eyebrow="Coming soon" title="Upcoming kits & crafts" />

        <div className="grid gap-4 sm:gap-5 md:grid-cols-2">
          {upcoming.map((item) => (
            <article
              key={item.title}
              className="group grid overflow-hidden rounded-[1.75rem] border border-[#e8e2d3] bg-[#fffaf0] transition duration-300 hover:-translate-y-1.5 hover:shadow-[0_20px_40px_rgba(65,74,55,0.12)] sm:grid-cols-[1fr_200px]"
            >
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
                  className="mt-6 rounded-full border border-[#2f372a]/15 px-5 py-2.5 text-xs font-bold text-[#364438] transition duration-300 group-hover:bg-[#84916a] group-hover:text-white"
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
                  className="object-cover transition duration-500 ease-out group-hover:scale-110"
                />

                <div className="absolute inset-y-0 left-0 w-10 bg-linear-to-r from-[#fffaf0] to-transparent" />
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Handmade */}

      <section className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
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
              <p className="inline-flex items-center gap-2 rounded-full bg-[#fffaf0] px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#364438] shadow-sm">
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
              className="group inline-flex items-center gap-2 rounded-full bg-[#364438] px-5 py-3 text-sm font-bold text-white transition duration-300 hover:-translate-y-0.5 hover:bg-[#84916a]"
            >
              Explore handmade
              <span className="transition-transform duration-300 group-hover:translate-x-1">
                →
              </span>
            </Link>
          </div>

          <div className="relative">
            {storeReady ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4">
                {freshProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    href={`/product/${encodeURIComponent(product.id)}`}
                    cartId={`product-${product.id}`}
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                    animationDelay={0}
                  />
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
      </section>

      {/* Browse Collection */}

      <section className="relative mx-auto max-w-7xl px-4 pb-12 pt-14 sm:px-6 lg:px-8">
        <SectionHeading eyebrow="Discover more" title="Browse the collection" />

        {storeReady ? (
          <div className="space-y-16">
            {categoryCollections
              .filter((collection) => collection.products.length > 0)
              .map(({ category, products: categoryProducts }) => (
                <section
                  key={category.id}
                  aria-labelledby={`category-${category.id}`}
                >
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
                      className="group inline-flex items-center gap-2 text-sm font-bold text-[#364438] transition hover:text-[#84916a]"
                    >
                      Browse category
                      <span className="grid size-7 place-items-center rounded-full bg-[#e9eddf] text-xs text-[#364438] transition duration-300 group-hover:translate-x-1 group-hover:bg-[#84916a] group-hover:text-white">
                        →
                      </span>
                    </Link>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:gap-5 md:grid-cols-4">
                    {categoryProducts.slice(0, 4).map((product) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        href={`/product/${encodeURIComponent(product.id)}`}
                        cartId={`product-${product.id}`}
                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                        animationDelay={0}
                      />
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

      {/* Circle Picks */}

      <section className="relative mx-auto max-w-7xl px-4 pb-24 pt-10 sm:px-6 lg:px-8">
        <SectionHeading
          center
          eyebrow="A little orbit of favorites"
          title="Style in the round."
          description="Five standout picks, from match-day jerseys to handmade jewellery."
        />

        {storeReady ? (
          circleProducts.length > 0 ? (
            <div className="grid grid-cols-2 justify-items-center gap-5 sm:grid-cols-3 sm:gap-6 lg:grid-cols-5">
              {circleProducts.map((product, index) => (
                <Link
                  key={product.id}
                  href={`/product/${encodeURIComponent(product.id)}`}
                  className={`group relative mx-auto block aspect-square w-full max-w-[220px] overflow-hidden rounded-full border-[5px] border-[#fffaf0] bg-[#2f372a] shadow-[0_14px_38px_rgba(65,74,55,0.16)] transition duration-300 hover:-translate-y-2 hover:shadow-[0_26px_56px_rgba(65,74,55,0.26)] ${circleProducts.length === 5 && index === 4
                    ? "col-span-2 sm:col-span-1"
                    : ""
                    }`}
                >
                  <Image
                    src={product.image}
                    alt={product.name}
                    fill
                    sizes="(max-width: 640px) 45vw, (max-width: 1024px) 28vw, 18vw"
                    unoptimized={product.image.startsWith("data:")}
                    className="object-cover transition duration-500 ease-out group-hover:scale-110"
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
                    className="circle-card-orbit pointer-events-none absolute inset-2 rounded-full border border-white/40 transition duration-300 group-hover:inset-4 group-hover:border-primary/80"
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