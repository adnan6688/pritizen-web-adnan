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
    <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-[#171b18]/95 shadow-[0_8px_30px_rgba(23,27,24,0.10)] backdrop-blur-xl">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-9">
          <Link
            href="/"
            className="group flex items-center gap-2.5 text-xl font-bold tracking-tight text-white"
          >
            <span className="grid h-9 w-9 place-items-center rounded-[0.85rem] border border-white/15 bg-primary text-sm text-[#171b18] shadow-[0_0_0_4px_rgba(168,207,69,0.08)]">
              K
            </span>
            <span>
              Kit<span className="text-secondary">&</span>Craft
            </span>
          </Link>

          <div className="hidden items-center gap-7 lg:flex">
            <Link
              href="/"
              className="text-sm font-semibold text-white transition hover:text-primary"
            >
              Home
            </Link>
            <Link
              href="/shop?category=jerseys"
              className="text-sm font-semibold text-white/75 transition hover:text-primary"
            >
              Jerseys
            </Link>
            <Link
              href="/shop?category=crafts"
              className="text-sm font-semibold text-white/75 transition hover:text-primary"
            >
              Handmade
            </Link>
            <Link
              href="/shop"
              className="text-sm font-semibold text-white/75 transition hover:text-primary"
            >
              Shop
            </Link>
            <Link
              href="/admin"
              className="text-sm font-semibold text-white/75 transition hover:text-primary"
            >
              Admin
            </Link>
          </div>
        </div>

        <div className="hidden items-center gap-2 md:flex">
          <Link
            href="/cart"
            data-cart-link="true"
            className="rounded-full border border-white/15 px-4 py-2.5 text-sm font-semibold text-white transition hover:border-white/30 hover:bg-white/5"
          >
            Cart
            <span
              key={cartAnimationKey}
              data-cart-count="true"
              className={`ml-2 inline-block rounded-full bg-white/10 px-2 py-0.5 text-xs text-primary ${cartAnimationKey ? "cart-count-pop" : ""}`}
            >
              {cartCount}
            </span>
          </Link>
          <Link
            href="/orders"
            className="rounded-full px-3.5 py-2.5 text-sm font-semibold text-white/80 transition hover:text-white"
          >
            My Orders
          </Link>
          <Link
            href="/login"
            className="rounded-full px-3.5 py-2.5 text-sm font-semibold text-white/80 transition hover:text-white"
          >
            Login
          </Link>
          <Link
            href="/register"
            className="rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-[#171b18] shadow-sm transition hover:bg-primary-hover"
          >
            Sign Up
          </Link>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <Link
            href="/cart"
            data-cart-link="true"
            className="rounded-full border border-white/15 px-3 py-2 text-xs font-bold text-white"
          >
            Cart{" "}
            <span
              key={cartAnimationKey}
              data-cart-count="true"
              className={`inline-block rounded-full bg-white/10 px-1.5 py-0.5 ${cartAnimationKey ? "cart-count-pop" : ""}`}
            >
              ({cartCount})
            </span>
          </Link>
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle Menu"
            className="grid h-9 w-9 place-items-center rounded-[0.85rem] border border-white/15 text-sm text-white"
          >
            {menuOpen ? "✕" : "☰"}
          </button>
        </div>
      </nav>

      {menuOpen && (
        <div className="border-t border-white/10 bg-[#171b18] px-4 py-5 md:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-4">
            <Link href="/" onClick={() => setMenuOpen(false)} className="text-sm font-semibold text-white">Home</Link>
            <Link href="/shop?category=jerseys" onClick={() => setMenuOpen(false)} className="text-sm font-semibold text-white/80">Football Jerseys</Link>
            <Link href="/shop?category=crafts" onClick={() => setMenuOpen(false)} className="text-sm font-semibold text-white/80">Handmade Gifts</Link>
            <Link href="/shop" onClick={() => setMenuOpen(false)} className="text-sm font-semibold text-white/80">All Products</Link>
            <Link href="/admin" onClick={() => setMenuOpen(false)} className="text-sm font-semibold text-white/80">Admin</Link>
            <Link href="/orders" onClick={() => setMenuOpen(false)} className="text-sm font-semibold text-white/80">My Orders</Link>
            <Link href="/login" onClick={() => setMenuOpen(false)} className="mt-2 rounded-full border border-white/15 py-2.5 text-center text-sm font-bold text-white">Login</Link>
            <Link href="/register" onClick={() => setMenuOpen(false)} className="rounded-full bg-primary py-2.5 text-center text-sm font-bold text-[#171b18]">Create account</Link>
          </div>
        </div>
      )}
    </header>
  );
}