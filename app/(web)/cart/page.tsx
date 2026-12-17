"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type ChangeEvent, type MouseEvent } from "react";
import { useStore } from "@/app/context/StoreContext";
import { formatStoreItemOptions } from "@/app/utils/productOptions";
import { useClientMounted } from "@/app/utils/useClientMounted";
import { animateCartItemOut } from "@/app/utils/cartFlyAnimation";
import { compressImageFile } from "@/app/utils/compressImage";

const starterCategories = [
  {
    name: "Match-day kits",
    category: "Jerseys",
    href: "/shop?category=jerseys",
    image: "/images/homekitbarca.png",
    imageAlt: "Barcelona home jersey",
    className: "left-[6%] top-[12%] w-[46%]",
  },
  {
    name: "Little keepsakes",
    category: "Jewellery",
    href: "/shop?category=jewellery",
    image: "/images/image copy 3.png",
    imageAlt: "Handmade bracelet",
    className: "right-[5%] top-[22%] w-[37%]",
  },
  {
    name: "Made with care",
    category: "Bouquets",
    href: "/shop?category=bouquets",
    image: "/images/image copy 4.png",
    imageAlt: "Handmade flowers",
    className: "bottom-[8%] right-[14%] w-[46%]",
  },
];

export default function CartPage() {
  const { cart, removeFromCart, updateQuantity, updateCartDesign, hydrated } = useStore();
  const mounted = useClientMounted();
  const [removingItemId, setRemovingItemId] = useState<string | null>(null);
  const [designErrors, setDesignErrors] = useState<Record<string, string>>({});
  const visibleCart = mounted && hydrated ? cart : [];
  const itemCount = visibleCart.reduce((total, item) => total + item.quantity, 0);
  const subtotal = visibleCart.reduce((total, item) => total + item.price * item.quantity, 0);

  const removeItem = (itemId: string, image: string, event: MouseEvent<HTMLButtonElement>) => {
    if (removingItemId === itemId) return;
    setRemovingItemId(itemId);
    const source = event.currentTarget.closest("article")?.querySelector("[data-cart-item-image]") ?? null;
    animateCartItemOut(source, image, () => {
      removeFromCart(itemId);
      setRemovingItemId((current) => (current === itemId ? null : current));
    });
  };

  const handleDesignChange = async (itemId: string, event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    setDesignErrors((current) => ({ ...current, [itemId]: "" }));
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setDesignErrors((current) => ({ ...current, [itemId]: "Choose an image file." }));
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setDesignErrors((current) => ({ ...current, [itemId]: "Choose an image smaller than 8 MB." }));
      return;
    }

    try {
      const dataUrl = await compressImageFile(file, {
        maxDimension: 1200,
        quality: 0.72,
        maxDataUrlLength: 360_000,
      });
      updateCartDesign(itemId, { dataUrl, fileName: file.name });
    } catch (error) {
      setDesignErrors((current) => ({
        ...current,
        [itemId]: error instanceof Error ? error.message : "The design image could not be prepared.",
      }));
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-normal text-[#7e9d38]">Your selection</p>
          <h1 className="mt-2 text-3xl font-bold tracking-normal sm:text-4xl">Shopping cart</h1>
          <p className="mt-2 text-sm text-muted">Good finds, all gathered in one place.</p>
        </div>
        <div className="rounded-full border border-border bg-white px-4 py-2 text-sm font-bold tabular-nums">
          {itemCount} {itemCount === 1 ? "item" : "items"}
        </div>
      </div>

      {visibleCart.length === 0 ? (
        <section className="grid overflow-hidden rounded-[2rem] border border-border bg-white lg:grid-cols-[0.9fr_1.1fr]">
          <div className="relative flex min-h-[350px] flex-col justify-between overflow-hidden bg-[#171b18] p-7 text-white sm:p-10">
            <div aria-hidden="true" className="absolute -right-24 -top-24 h-72 w-72 rounded-full border-[48px] border-white/[0.04]" />
            <div aria-hidden="true" className="absolute -bottom-20 -left-20 h-56 w-56 rounded-full bg-primary/[0.08]" />
            <div className="relative z-10">
              <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-normal text-primary">
                <span className="h-2 w-2 rounded-full bg-primary" />
                A little room for something lovely
              </p>
              <h2 className="mt-6 max-w-md text-4xl font-bold leading-[1.08] tracking-normal sm:text-5xl">
                Your next favourite starts <span className="text-primary">here.</span>
              </h2>
              <p className="mt-5 max-w-sm text-sm leading-6 text-white/65">
                Pick a match-day essential or a handmade gift and make this space yours.
              </p>
              <Link
                href="/shop"
                className="mt-7 inline-flex items-center gap-3 rounded-full bg-primary px-5 py-3 text-sm font-bold text-[#171b18] transition-colors duration-300 hover:bg-primary-hover"
              >
                Explore the shop <span aria-hidden="true">↗</span>
              </Link>
            </div>
            <p className="relative z-10 mt-10 text-[10px] font-bold uppercase tracking-normal text-white/40">
              Pritizen · Find your kind of special
            </p>
          </div>

          <div className="relative min-h-[370px] overflow-hidden bg-[#edf4df] sm:min-h-[430px]">
            <div aria-hidden="true" className="absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/55 sm:h-80 sm:w-80" />
            <p className="absolute right-6 top-6 z-10 text-[10px] font-bold uppercase tracking-normal text-[#687b45] sm:right-8 sm:top-8">
              A few places to start
            </p>
            {starterCategories.map((item) => (
              <Link
                key={item.category}
                href={item.href}
                className={`group absolute ${item.className} z-10 rounded-2xl border border-white/80 bg-white p-2 shadow-[0_16px_40px_rgba(23,27,24,0.12)] transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_20px_44px_rgba(23,27,24,0.18)] sm:rounded-3xl sm:p-3`}
              >
                <div className="relative aspect-[1.3] overflow-hidden rounded-xl bg-[#e6e9df] sm:rounded-2xl">
                  <Image
                    src={item.image}
                    alt={item.imageAlt}
                    fill
                    loading="eager"
                    sizes="(max-width: 640px) 45vw, 260px"
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                </div>
                <div className="flex items-center justify-between gap-2 px-1 pb-1 pt-2 sm:px-2 sm:pt-3">
                  <span className="text-[10px] font-bold leading-normal sm:text-xs">{item.name}</span>
                  <span aria-hidden="true" className="text-xs text-[#7e9d38]">↗</span>
                </div>
              </Link>
            ))}
            <p className="absolute bottom-5 left-5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#687b45]/70 sm:bottom-8 sm:left-8">
              Kits · Keepsakes · Handmade joy
            </p>
          </div>
        </section>
      ) : (
        <div className="grid items-start gap-8 lg:grid-cols-[1fr_350px]">
          <section aria-label="Items in your cart" className="space-y-4">
            {visibleCart.map((item) => (
              <article
                key={item.id}
                aria-busy={removingItemId === item.id}
                className={`grid grid-cols-[88px_1fr] gap-4 rounded-3xl border border-border bg-white p-3 transition-all duration-300 ease-out sm:grid-cols-[128px_1fr_auto] sm:gap-5 sm:p-5 ${removingItemId === item.id ? "cart-item-removing" : ""
                  }`}
              >
                <div className="group relative aspect-square overflow-hidden rounded-2xl bg-[#edf0e9]">
                  {item.image ? (
                    <Image
                      src={item.image}
                      alt={item.name}
                      data-cart-item-image="true"
                      fill
                      sizes="(max-width: 640px) 88px, 128px"
                      className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-xs text-gray-400">
                      No Image
                    </div>
                  )}
                </div>
                <div className="min-w-0 py-1">
                  <p className="text-[10px] font-bold uppercase tracking-normal text-[#7e9d38]">Your pick</p>
                  <h2 className="mt-1 font-bold sm:text-lg">{item.name}</h2>
                  {formatStoreItemOptions(item).map((option) => (
                    <p key={option} className="mt-1 text-xs font-bold text-muted">
                      {option}
                    </p>
                  ))}
                  <p className="mt-1 text-sm font-bold tabular-nums">৳{item.price.toLocaleString("en-US")}</p>

                  <label className="mt-3 block text-xs font-bold text-[#454c3f]">
                    <span className="mb-1.5 block">Custom design/reference (optional)</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(event) => handleDesignChange(item.id, event)}
                      className="block w-full rounded-lg border border-dashed border-[#cbd1c1] bg-[#fafbf8] p-2 text-[10px] transition-colors duration-200 file:mr-2 file:rounded-full file:border-0 file:bg-[#eaf1dc] file:px-3 file:py-1.5 file:text-[10px] file:font-bold hover:border-[#9fab8c]"
                    />
                    <span className="mt-1 block font-normal text-muted">Image only · up to 8 MB</span>
                  </label>
                  {designErrors[item.id] && (
                    <p role="alert" className="mt-1 text-xs font-semibold text-[#b94a3b]">
                      {designErrors[item.id]}
                    </p>
                  )}
                  {item.customDesignDataUrl && (
                    <div className="mt-2 flex items-center gap-2 rounded-lg bg-[#f7f8f4] p-2">
                      <Image
                        src={item.customDesignDataUrl}
                        alt={`Custom design reference for ${item.name}`}
                        width={48}
                        height={48}
                        unoptimized
                        className="size-12 rounded-md object-cover"
                      />
                      <span className="min-w-0 flex-1 truncate text-[10px] font-bold text-muted">
                        {item.customDesignFileName}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartDesign(item.id)}
                        className="shrink-0 text-[10px] font-bold text-[#a94336] underline transition-colors duration-200 hover:text-[#7f332a]"
                      >
                        Remove
                      </button>
                    </div>
                  )}

                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <div className="flex items-center rounded-[1.25rem] border border-border bg-[#f7f8f4] p-1">
                      <button
                        type="button"
                        aria-label={`Decrease quantity of ${item.name}`}
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        disabled={removingItemId === item.id}
                        className="grid h-8 w-8 place-items-center rounded-[0.65rem] text-lg transition-colors duration-200 hover:bg-white disabled:cursor-wait disabled:opacity-50"
                      >
                        −
                      </button>
                      <span className="w-8 text-center text-sm font-bold tabular-nums">{item.quantity}</span>
                      <button
                        type="button"
                        aria-label={`Increase quantity of ${item.name}`}
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        disabled={removingItemId === item.id}
                        className="grid h-8 w-8 place-items-center rounded-[0.65rem] text-lg transition-colors duration-200 hover:bg-white disabled:cursor-wait disabled:opacity-50"
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={(event) => removeItem(item.id, item.image, event)}
                      disabled={removingItemId === item.id}
                      className="text-xs font-bold text-muted transition-colors duration-200 hover:text-[#181a18] disabled:cursor-wait disabled:opacity-50"
                    >
                      Remove
                    </button>
                  </div>
                </div>
                <p className="col-span-2 self-end text-sm font-bold tabular-nums sm:col-span-1 sm:self-start sm:pt-1">
                  ৳{(item.price * item.quantity).toLocaleString("en-US")}
                </p>
              </article>
            ))}
          </section>

          {/* Order summary styled as a receipt, with a perforated tear-edge at the bottom */}
          <aside className="h-fit lg:sticky lg:top-24">
            <div className="rounded-t-3xl bg-[#171b18] p-6 text-white">
              <p className="text-[10px] font-bold uppercase tracking-normal text-primary">Almost yours</p>
              <h2 className="mt-2 text-xl font-bold">Order summary</h2>

              <div className="mt-6 space-y-2 border-t border-dashed border-white/15 pt-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-white/60">
                    Subtotal · {itemCount} {itemCount === 1 ? "item" : "items"}
                  </span>
                  <span className="font-bold tabular-nums">৳{subtotal.toLocaleString("en-US")}</span>
                </div>
              </div>

              <p className="mt-4 text-xs leading-5 text-white/50">
                Delivery is ৳80 in Dhaka district and ৳150 elsewhere, paid in advance at checkout.
              </p>

              <Link
                href="/checkout"
                className="mt-6 flex h-12 w-full items-center justify-center rounded-full bg-primary text-sm font-bold text-[#171b18] transition-colors duration-300 hover:bg-primary-hover"
              >
                Proceed to checkout <span aria-hidden="true" className="ml-2">↗</span>
              </Link>
              <Link
                href="/shop"
                className="mt-4 block text-center text-xs font-bold text-white/70 transition-colors duration-200 hover:text-white"
              >
                Continue browsing
              </Link>
            </div>

            {/* Torn-edge effect, pure CSS, no extra assets */}
            <div
              aria-hidden="true"
              className="h-4 w-full bg-[#171b18]"
              style={{
                maskImage:
                  "radial-gradient(circle at 10px 0, transparent 7px, black 7.5px)",
                maskSize: "20px 16px",
                maskRepeat: "repeat-x",
                maskPosition: "0 -8px",
                WebkitMaskImage:
                  "radial-gradient(circle at 10px 0, transparent 7px, black 7.5px)",
                WebkitMaskSize: "20px 16px",
                WebkitMaskRepeat: "repeat-x",
                WebkitMaskPosition: "0 -8px",
              }}
            />
          </aside>
        </div>
      )}
    </div>
  );
}