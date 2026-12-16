import { CategoryOption } from "@/app/server/services/category/categoriesaction";
import Image from "next/image";
import Link from "next/link";
import { CategoryCardSkeletons } from "../skeleton/skeleton";
import { ArrowRight } from "lucide-react";

export function TrendingCategories({
  categories,
  storeReady,
}: {
  categories: CategoryOption[];
  storeReady: boolean;
}) {
  return (
    <section className="relative w-full bg-[#f7f2e7] py-14">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">

        <div className="mb-10 flex items-end justify-between gap-4">
          <div>
            <span className="mb-3 inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.25em] text-[#84916a]">
              <span className="h-px w-7 bg-[#84916a]" />
              Curated collections
            </span>

            <h2 className="text-3xl font-bold tracking-tight text-[#414a37] sm:text-5xl">
              Explore Categories
            </h2>

            <p className="mt-3 max-w-md text-sm leading-6 text-[#929584]">
              Find something special from our handpicked collections.
            </p>
          </div>

          <Link
            href="/shop"
            className="group hidden items-center gap-2 border-b border-[#84916a] pb-1 text-sm font-semibold text-[#414a37] transition hover:text-[#84916a] sm:flex"
          >
            View all
            <span className="transition-transform group-hover:translate-x-1">
              →
            </span>
          </Link>
        </div>

        {storeReady ? (
          categories.length > 0 ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4 xl:grid-cols-5">
              {categories.map((item, index) => (
                <Link
                  key={item.id}
                  href={`/shop?category=${encodeURIComponent(item.name)}`}
                  className="group relative block focus:outline-none"
                >
                  {/* Outer Card Wrapper */}
                  <div className="relative aspect-[3/4] overflow-hidden rounded-t-full rounded-b-3xl border border-[#d9d4c0]/60 bg-[#e9e4d6] p-1.5 shadow-sm transition-all duration-500 ease-out group-hover:-translate-y-2 group-hover:border-[#84916a] group-hover:shadow-[0_24px_48px_-12px_rgba(65,74,55,0.22)]">

                    {/* Inner Image Container */}
                    <div className="relative h-full w-full overflow-hidden rounded-t-full rounded-b-[1.25rem]">
                      <Image
                        src={item.image || "/images/craft.svg"}
                        alt={item.name}
                        fill
                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 250px"
                        unoptimized={item.image?.startsWith("data:") ?? false}
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                      />

                      {/* Multi-layered Gradient Overlay for better text contrast */}
                      <div className="absolute inset-0 bg-gradient-to-t from-[#1c2319]/90 via-[#252e21]/25 to-black/10 opacity-85 transition-opacity duration-500 group-hover:opacity-95" />

                      {/* Top Floating Action Button */}
                      <div className="absolute right-3.5 top-5 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-white/40 bg-[#fffaf0]/90 text-[#414a37] shadow-md backdrop-blur-md transition-all duration-300 group-hover:scale-110 group-hover:rotate-45 group-hover:bg-[#84916a] group-hover:text-white">
                        <svg
                          className="h-4 w-4"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={2}
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M7 17L17 7M17 7H7M17 7V17"
                          />
                        </svg>
                      </div>

                      {/* Bottom Content Area */}
                      <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col justify-end p-4 sm:p-5">
                        {/* Index Pill */}
                        <span className="mb-2 inline-block w-fit rounded-full border border-white/25 bg-white/15 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.2em] text-[#fffaf0] backdrop-blur-sm">
                          No. {String(index + 1).padStart(2, "0")}
                        </span>

                        {/* Category Title */}
                        <h3 className="line-clamp-2 text-lg font-bold tracking-tight text-white transition-colors duration-300 group-hover:text-[#f2eedc] sm:text-xl">
                          {item.name}
                        </h3>

                        {/* Animated Explore Bar */}
                        <div className="mt-3 flex items-center justify-between border-t border-white/20 pt-2.5">
                          <span className="text-xs font-medium tracking-wide text-white/80 transition-colors group-hover:text-white">
                            Explore
                          </span>
                          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/10 text-white transition-all duration-300 group-hover:translate-x-1 group-hover:bg-[#84916a]">
                            <ArrowRight className="h-3.5 w-3.5" />
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#d9d4c0] bg-[#fffaf0] p-12 text-center">
              <span className="mb-2 text-2xl">🌿</span>
              <p className="text-sm font-medium text-[#5c6352]">
                Categories will appear here soon.
              </p>
            </div>
          )
        ) : (
          <CategoryCardSkeletons />
        )}

        <div className="mt-6 text-center sm:hidden">
          <Link
            href="/shop"
            className="text-sm font-bold text-[#414a37] underline underline-offset-4"
          >
            View all categories →
          </Link>
        </div>
      </div>
    </section>
  );
}