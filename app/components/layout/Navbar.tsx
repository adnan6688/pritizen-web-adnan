"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useStore } from "@/app/context/StoreContext";
import { useClientMounted } from "@/app/utils/useClientMounted";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { cart } = useStore();
  const mounted = useClientMounted();
  const cartCount = mounted ? cart.reduce((total, item) => total + item.quantity, 0) : 0;
  const previousCartCount = useRef<number | null>(null);
  const [cartAnimationKey, setCartAnimationKey] = useState(0);

  useEffect(() => {
    if (!mounted) return;
    if (previousCartCount.current === null) {
      previousCartCount.current = cartCount;
      return;
    }
    if (cartCount > previousCartCount.current) {
      setCartAnimationKey((current) => current + 1);
    }
    previousCartCount.current = cartCount;
  }, [cartCount, mounted]);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#e5dfcf] bg-[#fbf7ed]/95 shadow-[0_5px_24px_rgba(65,74,55,0.08)] backdrop-blur-xl">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-9">
          <Link
            href="/"
            className="group flex flex-col leading-none text-[#414a37]"
          >
            <span className="font-serif text-lg font-bold tracking-[0.14em] sm:text-xl">
              PRITIZEN
            </span>
            <span className="mt-1 hidden sm:block font-serif text-[10px] italic tracking-wide text-[#73785e]">
              by Prity &amp; Diya
            </span>
          </Link>

          <div className="hidden items-center gap-7 lg:flex">
            <Link
              href="/"
              className="text-sm font-semibold text-[#414a37] transition hover:text-primary-hover"
            >
              Home
            </Link>
            <Link
              href="/shop?category=jerseys"
              className="text-sm font-semibold text-[#656b57] transition hover:text-primary-hover"
            >
              Jerseys
            </Link>
            <Link
              href="/shop?category=crafts"
              className="text-sm font-semibold text-[#656b57] transition hover:text-primary-hover"
            >
              Handmade
            </Link>
            <Link
              href="/shop"
              className="text-sm font-semibold text-[#656b57] transition hover:text-primary-hover"
            >
              Shop
            </Link>
            <Link
              href="/admin"
              className="text-sm font-semibold text-[#656b57] transition hover:text-primary-hover"
            >
              Admin
            </Link>
          </div>
        </div>

        <div className="hidden items-center gap-2 md:flex">
          <Link
            href="/cart"
            data-cart-link="true"
            className="rounded-full border border-[#d9d4c4] px-4 py-2.5 text-sm font-semibold text-[#414a37] transition hover:border-primary hover:bg-[#eeeddf]"
          >
            Cart
            <span
              key={cartAnimationKey}
              data-cart-count="true"
              className={`ml-2 inline-block rounded-full bg-[#eeeddf] px-2 py-0.5 text-xs text-[#596646] ${cartAnimationKey ? "cart-count-pop" : ""}`}
            >
              {cartCount}
            </span>
          </Link>
          <Link
            href="/orders"
            className="rounded-full px-3.5 py-2.5 text-sm font-semibold text-[#656b57] transition hover:text-[#414a37]"
          >
            My Orders
          </Link>
          <Link
            href="/login"
            className="rounded-full px-3.5 py-2.5 text-sm font-semibold text-[#656b57] transition hover:text-[#414a37]"
          >
            Login
          </Link>
          <Link
            href="/register"
            className="rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-[#303929] shadow-sm transition hover:bg-primary-hover"
          >
            Sign Up
          </Link>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <Link
            href="/cart"
            data-cart-link="true"
            className="rounded-full border border-[#d9d4c4] px-3 py-2 text-xs font-bold text-[#414a37]"
          >
            Cart{" "}
            <span
              key={cartAnimationKey}
              data-cart-count="true"
              className={`inline-block rounded-full bg-[#eeeddf] px-1.5 py-0.5 text-[#596646] ${cartAnimationKey ? "cart-count-pop" : ""}`}
            >
              ({cartCount})
            </span>
          </Link>
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle Menu"
            className="grid h-9 w-9 place-items-center rounded-[0.85rem] border border-[#d9d4c4] text-sm text-[#414a37]"
          >
            {menuOpen ? "✕" : "☰"}
          </button>
        </div>
      </nav>

      {menuOpen && (
        <div className="border-t border-[#e5dfcf] bg-[#fbf7ed] px-4 py-5 md:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-4">
            <Link href="/" onClick={() => setMenuOpen(false)} className="text-sm font-semibold text-[#414a37]">Home</Link>
            <Link href="/shop?category=jerseys" onClick={() => setMenuOpen(false)} className="text-sm font-semibold text-[#656b57]">Football Jerseys</Link>
            <Link href="/shop?category=crafts" onClick={() => setMenuOpen(false)} className="text-sm font-semibold text-[#656b57]">Handmade Gifts</Link>
            <Link href="/shop" onClick={() => setMenuOpen(false)} className="text-sm font-semibold text-[#656b57]">All Products</Link>
            <Link href="/admin" onClick={() => setMenuOpen(false)} className="text-sm font-semibold text-[#656b57]">Admin</Link>
            <Link href="/orders" onClick={() => setMenuOpen(false)} className="text-sm font-semibold text-[#656b57]">My Orders</Link>
            <Link href="/login" onClick={() => setMenuOpen(false)} className="mt-2 rounded-full border border-[#d9d4c4] py-2.5 text-center text-sm font-bold text-[#414a37]">Login</Link>
            <Link href="/register" onClick={() => setMenuOpen(false)} className="rounded-full bg-primary py-2.5 text-center text-sm font-bold text-[#303929]">Create account</Link>
          </div>
        </div>
      )}
    </header>
  );
}