"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import {
  ChevronDown,
  Heart,
  LogOut,
  Menu,
  Package,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { useStore } from "@/app/context/StoreContext";
import { useAuth } from "@/app/hooks/useAuth";
import { isAdminRole } from "@/app/utils/authRole";
import { signOutCurrentUser } from "@/app/utils/signOut";
import { useClientMounted } from "@/app/utils/useClientMounted";

function NavbarContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentCategory = searchParams.get("category");

  const [menuOpen, setMenuOpen] = useState(false);
  const [accountDropdownOpen, setAccountDropdownOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [authActionError, setAuthActionError] = useState("");

  const { cart } = useStore();
  const { user, loading: authLoading, role } = useAuth();
  const mounted = useClientMounted();

  const cartCount = mounted
    ? cart.reduce((total, item) => total + item.quantity, 0)
    : 0;
  const previousCartCount = useRef<number | null>(null);
  const [cartAnimationKey, setCartAnimationKey] = useState(0);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close account dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setAccountDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Lock body scroll when mobile drawer is open
  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  // Cart bounce animation trigger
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

  async function handleSignOut() {
    setSigningOut(true);
    setAuthActionError("");

    try {
      await signOutCurrentUser();
      setMenuOpen(false);
      setAccountDropdownOpen(false);
      router.replace("/login");
    } catch (error) {
      console.error("Sign out failed:", error);
      setAuthActionError("Unable to sign out. Please try again.");
      setSigningOut(false);
    }
  }

  const navLinks = [
    {
      label: "Home",
      href: "/",
      active: pathname === "/",
    },
    {
      label: "Jerseys",
      href: "/shop?category=jerseys",
      active: pathname === "/shop" && currentCategory === "jerseys",
    },
    {
      label: "Handmade",
      href: "/shop?category=crafts",
      active: pathname === "/shop" && currentCategory === "crafts",
    },
    {
      label: "All Shop",
      href: "/shop",
      active: pathname === "/shop" && !currentCategory,
    },
  ];

  const userInitial =
    user?.displayName?.[0]?.toUpperCase() ||
    user?.email?.[0]?.toUpperCase() ||
    "U";

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-[#e5dfcf]/90 bg-[#fbf7ed]/90 backdrop-blur-xl transition-all">
        {/* Subtle Top Craft Accent Strip */}
        <div className="bg-[#414a37] px-4 py-1 text-center text-[11px] font-medium tracking-wider text-[#fbf7ed]/90">
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="size-3 text-[#d4d8b8]" />
            Curated Football Jerseys & Handcrafted Keepsakes
          </span>
        </div>

        <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          {/* Brand Logo */}
          <Link
            href="/"
            className="group flex items-center gap-2.5 text-[#414a37] focus:outline-none"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#d9d4c4] bg-[#f3efe2] font-serif text-lg font-bold text-[#414a37] shadow-xs transition-transform duration-300 group-hover:scale-105 group-hover:border-[#414a37]">
              P
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-serif text-lg font-bold tracking-wider sm:text-xl">
                PRITIZEN
              </span>
              <span className="mt-0.5 font-serif text-[10px] italic tracking-wide text-[#73785e]">
                by Prity & Diya
              </span>
            </div>
          </Link>

          {/* Center Pill Navigation (Desktop) */}
          <div className="hidden items-center gap-1 rounded-full border border-[#e5dfcf] bg-[#f4efe3]/80 p-1 shadow-2xs lg:flex">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-full px-4 py-1.5 text-sm font-semibold transition-all duration-200 ${
                  link.active
                    ? "bg-[#414a37] text-[#fbf7ed] shadow-xs"
                    : "text-[#5f6552] hover:bg-[#eae4d3] hover:text-[#414a37]"
                }`}
              >
                {link.label}
              </Link>
            ))}
            {isAdminRole(role) && (
              <Link
                href="/admin"
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-semibold transition-all duration-200 ${
                  pathname.startsWith("/admin")
                    ? "bg-[#414a37] text-[#fbf7ed] shadow-xs"
                    : "text-[#5f6552] hover:bg-[#eae4d3] hover:text-[#414a37]"
                }`}
              >
                <ShieldCheck className="size-3.5" />
                Admin
              </Link>
            )}
          </div>

          {/* Right Actions (Desktop & Tablet) */}
          <div className="hidden items-center gap-2.5 md:flex">
            {/* Favorites Icon Button */}
            <Link
              href="/favorites"
              aria-label="Favorites"
              title="Favorites"
              className={`group relative grid h-10 w-10 place-items-center rounded-full border transition-all ${
                pathname === "/favorites"
                  ? "border-[#414a37] bg-[#414a37] text-[#fbf7ed]"
                  : "border-[#d9d4c4] bg-[#fbf7ed] text-[#414a37] hover:border-[#414a37] hover:bg-[#f2ede0]"
              }`}
            >
              <Heart className="size-4 transition-transform duration-200 group-hover:scale-110" />
            </Link>

            {/* Cart Button with Floating Counter */}
            <Link
              href="/cart"
              data-cart-link="true"
              className="group relative inline-flex h-10 items-center gap-2 rounded-full border border-[#d9d4c4] bg-[#fbf7ed] px-4 text-sm font-semibold text-[#414a37] transition-all hover:border-[#414a37] hover:bg-[#f2ede0]"
            >
              <ShoppingBag
                aria-hidden="true"
                className="size-4 transition-transform duration-200 group-hover:-rotate-6"
              />
              <span>Cart</span>
              <span
                key={cartAnimationKey}
                data-cart-count="true"
                className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#414a37] px-1.5 text-[11px] font-bold text-[#fbf7ed] ${
                  cartAnimationKey ? "cart-count-pop" : ""
                }`}
              >
                {cartCount}
              </span>
            </Link>

            <div className="mx-1 h-5 w-px bg-[#e5dfcf]" />

            {/* Auth Section */}
            {!authLoading &&
              (user ? (
                <div className="relative" ref={dropdownRef}>
                  <button
                    type="button"
                    onClick={() => setAccountDropdownOpen((prev) => !prev)}
                    aria-expanded={accountDropdownOpen}
                    className="inline-flex h-10 items-center gap-2 rounded-full border border-[#d9d4c4] bg-[#f3efe2] pl-1.5 pr-3 text-sm font-semibold text-[#414a37] transition hover:border-[#414a37]"
                  >
                    <span className="grid h-7 w-7 place-items-center rounded-full bg-[#414a37] text-xs font-bold text-[#fbf7ed]">
                      {userInitial}
                    </span>
                    <span className="max-w-[90px] truncate">
                      {user.displayName?.split(" ")[0] || "Account"}
                    </span>
                    <ChevronDown
                      className={`size-4 text-[#656b57] transition-transform duration-200 ${
                        accountDropdownOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {/* Account Dropdown Card */}
                  {accountDropdownOpen && (
                    <div className="absolute right-0 mt-2.5 w-56 origin-top-right rounded-2xl border border-[#e5dfcf] bg-[#fbf7ed] p-2 shadow-xl ring-1 ring-black/5">
                      <div className="border-b border-[#e5dfcf] px-3 py-2">
                        <p className="truncate text-xs font-bold text-[#414a37]">
                          {user.displayName || "Pritizen Member"}
                        </p>
                        <p className="truncate text-[11px] text-[#73785e]">
                          {user.email}
                        </p>
                      </div>

                      <div className="py-1.5">
                        <Link
                          href="/orders"
                          onClick={() => setAccountDropdownOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[#414a37] transition hover:bg-[#eeeddf]"
                        >
                          <Package className="size-4 text-[#656b57]" />
                          My Orders
                        </Link>
                        <Link
                          href="/profile"
                          onClick={() => setAccountDropdownOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[#414a37] transition hover:bg-[#eeeddf]"
                        >
                          <User className="size-4 text-[#656b57]" />
                          Profile Settings
                        </Link>
                        {isAdminRole(role) && (
                          <Link
                            href="/admin"
                            onClick={() => setAccountDropdownOpen(false)}
                            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[#414a37] transition hover:bg-[#eeeddf] lg:hidden"
                          >
                            <ShieldCheck className="size-4 text-[#656b57]" />
                            Admin Panel
                          </Link>
                        )}
                      </div>

                      <div className="border-t border-[#e5dfcf] pt-1.5">
                        <button
                          type="button"
                          onClick={handleSignOut}
                          disabled={signingOut}
                          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:opacity-60"
                        >
                          <LogOut className="size-4" />
                          {signingOut ? "Signing out…" : "Logout"}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Link
                    href="/login"
                    className="rounded-full px-4 py-2 text-sm font-semibold text-[#5f6552] transition hover:bg-[#eeeddf] hover:text-[#414a37]"
                  >
                    Login
                  </Link>
                  <Link
                    href="/register"
                    className="rounded-full bg-[#414a37] px-5 py-2 text-sm font-bold text-[#fbf7ed] shadow-xs transition hover:bg-[#303929]"
                  >
                    Sign Up
                  </Link>
                </div>
              ))}
          </div>

          {/* Mobile Action Bar */}
          <div className="flex items-center gap-2 md:hidden">
            <Link
              href="/favorites"
              aria-label="Favorites"
              className="grid h-9 w-9 place-items-center rounded-full border border-[#d9d4c4] bg-[#fbf7ed] text-[#414a37]"
            >
              <Heart className="size-4" />
            </Link>

            <Link
              href="/cart"
              data-cart-link="true"
              className="relative inline-flex h-9 items-center gap-1.5 rounded-full border border-[#d9d4c4] bg-[#fbf7ed] px-3 text-xs font-bold text-[#414a37]"
            >
              <ShoppingBag aria-hidden="true" className="size-4" />
              <span
                key={cartAnimationKey}
                data-cart-count="true"
                className={`inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#414a37] px-1 text-[10px] text-[#fbf7ed] ${
                  cartAnimationKey ? "cart-count-pop" : ""
                }`}
              >
                {cartCount}
              </span>
            </Link>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open Menu"
              className="grid h-9 w-9 place-items-center rounded-full border border-[#d9d4c4] bg-[#f3efe2] text-[#414a37] transition active:scale-95"
            >
              <Menu aria-hidden="true" className="size-5" />
            </button>
          </div>
        </nav>

        {authActionError && (
          <p
            role="alert"
            className="border-t border-red-200 bg-red-50 px-4 py-2 text-center text-xs font-semibold text-red-700"
          >
            {authActionError}
          </p>
        )}
      </header>

      {/* Mobile Slide-Over Drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-[#262b20]/40 backdrop-blur-xs transition-opacity"
            onClick={() => setMenuOpen(false)}
          />

          {/* Drawer Panel */}
          <aside className="fixed inset-y-0 right-0 flex w-[82%] max-w-xs flex-col justify-between border-l border-[#e5dfcf] bg-[#fbf7ed] p-5 shadow-2xl">
            <div>
              {/* Drawer Header */}
              <div className="flex items-center justify-between border-b border-[#e5dfcf] pb-4">
                <div>
                  <span className="font-serif text-lg font-bold tracking-wider text-[#414a37]">
                    PRITIZEN
                  </span>
                  <p className="font-serif text-[10px] italic text-[#73785e]">
                    by Prity & Diya
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close Menu"
                  className="grid h-9 w-9 place-items-center rounded-full border border-[#d9d4c4] text-[#414a37]"
                >
                  <X className="size-5" />
                </button>
              </div>

              {/* Navigation Links */}
              <div className="mt-5 flex flex-col gap-1.5">
                <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-[#8a8f76]">
                  Explore
                </p>
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    className={`rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                      link.active
                        ? "bg-[#414a37] text-[#fbf7ed]"
                        : "text-[#414a37] hover:bg-[#eeeddf]"
                    }`}
                  >
                    {link.label}
                  </Link>
                ))}
                <Link
                  href="/favorites"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#414a37] hover:bg-[#eeeddf]"
                >
                  <Heart className="size-4 text-[#656b57]" />
                  Favorites
                </Link>
              </div>

              {/* User Section in Mobile Drawer */}
              {!authLoading && user && (
                <div className="mt-6 flex flex-col gap-1.5 border-t border-[#e5dfcf] pt-5">
                  <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-[#8a8f76]">
                    Account
                  </p>
                  <Link
                    href="/orders"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#414a37] hover:bg-[#eeeddf]"
                  >
                    <Package className="size-4 text-[#656b57]" />
                    My Orders
                  </Link>
                  <Link
                    href="/profile"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#414a37] hover:bg-[#eeeddf]"
                  >
                    <User className="size-4 text-[#656b57]" />
                    Profile
                  </Link>
                  {isAdminRole(role) && (
                    <Link
                      href="/admin"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#414a37] hover:bg-[#eeeddf]"
                    >
                      <ShieldCheck className="size-4 text-[#656b57]" />
                      Admin Dashboard
                    </Link>
                  )}
                </div>
              )}
            </div>

            {/* Bottom Auth Actions */}
            {!authLoading && (
              <div className="border-t border-[#e5dfcf] pt-4">
                {user ? (
                  <button
                    type="button"
                    onClick={handleSignOut}
                    disabled={signingOut}
                    className="flex w-full items-center justify-center gap-2 rounded-full border border-red-200 bg-red-50 py-2.5 text-sm font-bold text-red-700 transition hover:bg-red-100 disabled:opacity-60"
                  >
                    <LogOut className="size-4" />
                    {signingOut ? "Signing out…" : "Logout"}
                  </button>
                ) : (
                  <div className="flex flex-col gap-2.5">
                    <Link
                      href="/login"
                      onClick={() => setMenuOpen(false)}
                      className="rounded-full border border-[#d9d4c4] py-2.5 text-center text-sm font-bold text-[#414a37]"
                    >
                      Login
                    </Link>
                    <Link
                      href="/register"
                      onClick={() => setMenuOpen(false)}
                      className="rounded-full bg-[#414a37] py-2.5 text-center text-sm font-bold text-[#fbf7ed]"
                    >
                      Create Account
                    </Link>
                  </div>
                )}
              </div>
            )}
          </aside>
        </div>
      )}
    </>
  );
}

export default function Navbar() {
  return (
    <Suspense
      fallback={
        <header className="sticky top-0 z-40 h-16 w-full border-b border-[#e5dfcf] bg-[#fbf7ed]/95" />
      }
    >
      <NavbarContent />
    </Suspense>
  );
}