import Image from "next/image";
import Link from "next/link";
import HeroBanner from "./components/ui/HeroBannar";
import ProductCard from "./components/ui/ProductCard";
import ProductTags, { type ProductTag } from "./components/ui/ProductTags";

type FeaturedProduct = {
  id: string;
  name: string;
  category: string;
  price: number;
  oldPrice?: number;
  image: string;
  tags: ProductTag[];
  rating?: number;
  reviewCount?: number;
};

const jerseyProducts: FeaturedProduct[] = [
  { id: "product-1", name: "Barcelona Home 25/26", category: "FC Barcelona", price: 1490, oldPrice: 1790, image: "/images/homekitbarca.png", tags: ["Popular", "Trending"] },
  { id: "product-3", name: "Real Madrid Home Kit", category: "Real Madrid", price: 1790, image: "/images/realhome.png", tags: ["Popular", "New"] },
  { id: "product-13", name: "Real Madrid Away Kit", category: "Real Madrid", price: 1690, image: "/images/realawaykit.png", tags: ["Trending", "New"] },
  { id: "product-14", name: "Barcelona Away Kit", category: "FC Barcelona", price: 1490, image: "/images/barca.png", tags: ["Popular", "New"] },
  { id: "product-15", name: "Bayern Munich Home Kit", category: "Bayern Munich", price: 1590, image: "/images/bayarnhome.png", tags: ["Popular", "Trending"] },
  { id: "product-16", name: "Arsenal Home Jersey", category: "Arsenal", price: 1590, image: "/images/arsenal.png", tags: ["New"] },
];

const craftProducts: FeaturedProduct[] = [
  { id: "product-7", name: "Pink Bloom Bouquet", category: "Hand bouquet", price: 890, oldPrice: 1050, image: "/images/image copy 4.png", tags: ["Popular", "Trending"] },
  { id: "product-5", name: "Pearl Flower Bracelet", category: "Handmade jewellery", price: 520, oldPrice: 620, image: "/images/image copy 3.png", tags: ["Popular"] },
  { id: "product-9", name: "Pressed Flower Frame", category: "Aesthetic craft", price: 760, image: "/images/image copy 4.png", tags: ["Trending"] },
  { id: "product-11", name: "Floral Flower Keychain", category: "Handmade keychain", price: 260, image: "/images/kanerdul2.png", tags: ["Popular", "Trending"] },
  { id: "product-10", name: "Handmade Memory Box", category: "Gift box", price: 980, oldPrice: 1190, image: "/images/craft.svg", tags: ["Popular"] },
];

export default function Home() {
  return (
    <div className="overflow-hidden">
      <HeroBanner />

      <section className="mx-auto max-w-7xl px-4 pb-14 pt-3 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#7e9d38]">
              A good place to start
            </p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#181a18] sm:text-3xl">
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
                  <h3 className="text-lg font-extrabold tracking-tight sm:text-xl">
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
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#7e9d38]">Popular right now</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#181a18] sm:text-3xl">Trending categories</h2>
          </div>
          <Link href="/shop" className="hidden text-sm font-semibold underline decoration-primary decoration-2 underline-offset-8 sm:block">View all</Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
          {[
            ["Club Jerseys", "48", "/images/homekitbarca.png"],
            ["AC Milan", "12", "/images/image copy 5.png"],
            ["Retro Edition", "21", "/images/realawaykit.png"],
            ["Bracelets", "56", "/images/image copy 3.png"],
            ["Bouquets", "38", "/images/image copy 4.png"],
            ["Keychains", "29", "/images/kanerdul2.png"],
          ].map(([name, count, image]) => (
            <Link key={name} href="/shop" className="group rounded-2xl border border-border bg-white p-3 transition hover:-translate-y-1 hover:border-primary/60">
              <div className="relative aspect-square overflow-hidden rounded-xl bg-[#edf0e9]">
                <Image src={image} alt={name} fill sizes="(max-width: 640px) 50vw, 16vw" className="object-cover transition duration-500 group-hover:scale-105" />
              </div>
              <p className="mt-3 px-1 text-sm font-bold">{name}</p>
              <p className="px-1 pb-1 text-xs text-muted">{count} products</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-7 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#7e9d38]">Fan favourites</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">Club kits for every fan</h2>
          </div>
          <Link href="/shop?category=jerseys" className="text-sm font-semibold underline decoration-primary decoration-2 underline-offset-8">Shop jerseys</Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3">
          {jerseyProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              href={`/product/${product.id.replace("product-", "")}`}
              cartId={product.id}
              sizes="(max-width: 640px) 50vw, 30vw"
            />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-[#171b18] px-6 py-10 text-white sm:px-10 sm:py-12 lg:px-14">
          <div className="absolute -right-16 -top-24 h-64 w-64 rounded-full border-[32px] border-primary/10" />
          <div className="relative max-w-xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Special offer</p>
            <h2 className="mt-3 text-3xl font-bold leading-tight sm:text-4xl">Make their day special.</h2>
            <p className="mt-3 max-w-md text-sm leading-6 text-white/65">Get 15% off selected handmade gifts and bouquets. A little care, beautifully packed.</p>
            <Link href="/shop?category=crafts" className="mt-6 inline-flex rounded-full bg-primary px-5 py-3 text-sm font-bold text-[#171b18] transition hover:bg-primary-hover">Explore the offer</Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-7 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#7e9d38]">Coming soon</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">Upcoming kits & crafts</h2>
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
              <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-[#171b18] sm:text-3xl">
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

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4">
            {craftProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                href={`/product/${product.id.replace("product-", "")}`}
                cartId={product.id}
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
              />
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 lg:px-8">
        <div className="mb-7">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#7e9d38]">Discover more</p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">Browse the collection</h2>
        </div>
        <div className="mt-8">
          <div className="mb-5">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#7e9d38]">Sports collection</p>
            <h3 className="mt-2 text-xl font-bold sm:text-2xl">Club kits</h3>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3">
            {jerseyProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                href={`/product/${product.id.replace("product-", "")}`}
                cartId={product.id}
                sizes="(max-width: 768px) 50vw, 33vw"
              />
            ))}
          </div>
        </div>

        <div className="mt-16 border-t border-border pt-12">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-5">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#7e9d38]">Made by hand</p>
              <h3 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">Gifts with a little more meaning.</h3>
              <p className="mt-2 text-sm leading-6 text-muted sm:text-base">
                Thoughtful little finds, made to brighten someone&apos;s day.
              </p>
            </div>
            <Link
              href="/shop?category=crafts"
              className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-4 py-2.5 text-sm font-bold transition hover:border-primary hover:bg-primary"
            >
              Shop handmade
              <span aria-hidden="true">→</span>
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-4">
            {[
              { name: "Jewellery", detail: "Small details, made to shine.", category: "Handmade accessories", href: "/shop?category=jewellery", image: "/images/kanerdul.png" },
              { name: "Bouquets", detail: "Flowers for every kind of moment.", category: "Fresh flowers", href: "/shop?category=bouquets", image: "/images/image copy 4.png" },
              { name: "Home Crafts", detail: "Make your space feel like you.", category: "Decor made with care", href: "/shop?category=crafts", image: "/images/image copy 4.png" },
              { name: "Gift Crafts", detail: "Thoughtful gifts, picked with love.", category: "Little keepsakes", href: "/shop?category=crafts", image: "/images/kanerdul2.png" },
            ].map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="group relative overflow-hidden rounded-2xl bg-[#edf0e9] shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_45px_rgba(23,27,24,0.16)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
              >
                <div className="relative aspect-[4/5] overflow-hidden">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="(max-width: 640px) 50vw, 25vw"
                    className="object-cover transition duration-700 ease-out group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#101410]/85 via-[#101410]/10 to-transparent" />
                  <span className="absolute left-3 top-3 max-w-[calc(100%-4rem)] rounded-full border border-white/30 bg-white/15 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.12em] text-white backdrop-blur-md sm:left-4 sm:top-4 sm:text-[10px]">
                    {item.category}
                  </span>
                  <span className="absolute right-3 top-3 grid size-9 place-items-center rounded-[0.8rem] bg-white/90 text-sm font-bold text-[#171b18] transition group-hover:bg-primary sm:right-4 sm:top-4">
                    <span aria-hidden="true">↗</span>
                  </span>
                  <div className="absolute inset-x-0 bottom-0 p-4 text-white sm:p-5">
                    <h4 className="text-lg font-bold sm:text-xl">{item.name}</h4>
                    <p className="mt-1 text-xs leading-5 text-white/80 sm:text-sm">
                      {item.detail}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}