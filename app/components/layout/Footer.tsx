"use client";

import Link from "next/link";
import { useAuth } from "@/app/hooks/useAuth";

export default function Footer() {
  const { user, loading } = useAuth();

  return (
    <footer className="w-full bg-[#414a37] text-[#fffaf0]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link
              href="/"
              className="flex items-center gap-2.5 text-xl font-bold tracking-normal"
            >
              <span className="font-serif text-lg font-bold tracking-[0.14em]">PRITIZEN</span>
            </Link>
            <p className="mt-2 font-serif text-sm italic text-white/70">by Prity &amp; Diya</p>
            <p className="mt-4 max-w-xs text-sm leading-6 text-white/60">
              Handmade gifts, customised jewellery and football jerseys, thoughtfully made for every occasion.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Sports & Jerseys</h3>
            <ul className="mt-4 space-y-3 text-sm text-white/65">
              <li>
                <Link href="/shop?category=club-jerseys" className="transition hover:text-white">Club Jerseys</Link>
              </li>
              <li>
                <Link href="/shop?category=national-kits" className="transition hover:text-white">National Team Kits</Link>
              </li>
              <li>
                <Link href="/shop?category=retro-editions" className="transition hover:text-white">Retro Editions</Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Handmade</h3>
            <ul className="mt-4 space-y-3 text-sm text-white/65">
              <li>
                <Link href="/shop?category=jewellery" className="transition hover:text-white">Jewellery & Bracelets</Link>
              </li>
              <li>
                <Link href="/shop?category=keychains" className="transition hover:text-white">Flower Keychains</Link>
              </li>
              <li>
                <Link href="/shop?category=bouquets" className="transition hover:text-white">Bouquets & Gifts</Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Account & Help</h3>
            <ul className="mt-4 space-y-3 text-sm text-white/65">
              {!loading && user && (
                <>
                  <li>
                    <Link href="/orders" className="transition hover:text-white">My Orders</Link>
                  </li>
                  <li>
                    <Link href="/profile" className="transition hover:text-white">Profile</Link>
                  </li>
                </>
              )}
              <li>
                <Link href="/cart" className="transition hover:text-white">Shopping Cart</Link>
              </li>
              {!loading && !user && (
                <li>
                  <Link href="/login" className="transition hover:text-white">Login / Register</Link>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-4 border-t border-white/10 pt-6 text-xs sm:flex-row sm:items-center">
          <p className="text-white/45">© 2026 Pritizen. All rights reserved.</p>
          <div className="flex gap-5 text-white/55">
            <Link href="/privacy" className="transition hover:text-white">Privacy Policy</Link>
            <Link href="/terms" className="transition hover:text-white">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}