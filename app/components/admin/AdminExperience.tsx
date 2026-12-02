"use client";

import Link from "next/link";
import { useState } from "react";
import AdminCategoriesPanel from "./AdminCategoriesPanel";
import AdminCustomersPanel from "./AdminCustomersPanel";
import AdminOrdersPanel from "./AdminOrdersPanel";
import AdminOverviewPanel from "./AdminOverviewPanel";
import AdminProductsPanel from "./AdminProductsPanel";
import AdminReviewsPanel from "./AdminReviewsPanel";
import type { AdminSection } from "./types";

const navigation: { id: AdminSection; label: string; icon: string }[] = [
  { id: "overview", label: "Overview", icon: "◫" },
  { id: "products", label: "Products & stock", icon: "▦" },
  { id: "categories", label: "Categories", icon: "▤" },
  { id: "orders", label: "Customer orders", icon: "↗" },
  { id: "customers", label: "Customers", icon: "◎" },
  { id: "reviews", label: "Review approval", icon: "★" },
];

export default function AdminExperience({
  initialSection = "overview",
}: {
  initialSection?: AdminSection;
}) {
  const [section, setSection] = useState<AdminSection>(initialSection);
  const activeSection = navigation.find((item) => item.id === section) ?? navigation[0];

  return (
    <div className="min-h-screen lg:flex">
      <aside className="border-b border-border bg-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-[250px] lg:shrink-0 lg:flex-col lg:border-b-0 lg:border-r">
        <Link href="/" className="mx-4 mt-4 flex w-fit items-center gap-2 rounded-xl p-2">
          <span className="grid size-9 place-items-center rounded-full bg-primary text-sm font-black text-[#1b211a]">K</span>
          <span className="text-sm font-extrabold tracking-tight">Kit&amp;Craft</span>
        </Link>
        <nav aria-label="Admin sections" className="px-3 pb-3 pt-5 lg:flex lg:flex-1 lg:flex-col">
          <p className="px-3 pb-2 text-sm font-extrabold uppercase tracking-[0.18em] text-muted">Workspace</p>
          <div className="flex gap-2 overflow-x-auto lg:flex-col">
            {navigation.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSection(item.id)}
                aria-current={section === item.id ? "page" : undefined}
                className={`flex shrink-0 items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-extrabold transition ${
                  section === item.id ? "bg-[#1b211a] text-white" : "text-[#60665d] hover:bg-[#f3f5ef]"
                }`}
              >
                <span aria-hidden="true" className="grid size-6 place-items-center rounded-lg bg-white/10 text-sm">{item.icon}</span>
                {item.label}
              </button>
            ))}
          </div>
          <Link href="/orders" className="mt-auto hidden rounded-xl border border-border px-3 py-3 text-sm font-bold text-muted transition hover:border-primary hover:text-[#1b211a] lg:block">
            Customer order view ↗
          </Link>
        </nav>
      </aside>

      <div className="min-w-0 flex-1 px-4 pb-10 pt-6 sm:px-6 lg:px-8 lg:pt-8">
        <div className="mx-auto max-w-[1440px]">
          <header className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-extrabold uppercase tracking-[0.2em] text-[#7e9d38]">Kit&amp;Craft · local demo</p>
              <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">Store admin</h1>
              <p className="mt-2 text-sm text-muted">Catalog, orders, stock and customer reviews in one place.</p>
            </div>
            <Link href="/shop" className="rounded-full border border-border bg-white px-4 py-2.5 text-sm font-bold transition hover:border-primary">
              View storefront ↗
            </Link>
          </header>

          <div role="alert" className="mb-6 rounded-2xl border border-[#efd2cc] bg-[#fff4f1] px-4 py-3 text-sm leading-5 text-[#8f3d32]">
            Prototype only: this admin panel has no sign-in or access control. All products, orders, reviews and payment screenshots are stored in this browser. Do not use it for live customer or payment data.
          </div>

          <main className="min-w-0 rounded-3xl border border-border bg-[#fafbf8] p-4 sm:p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#e9ebe5] pb-4">
              <h2 className="text-sm font-extrabold">{activeSection.label}</h2>
              <p className="text-sm font-bold text-muted">This browser only · not synced</p>
            </div>
            {section === "overview" && <AdminOverviewPanel onNavigate={setSection} />}
            {section === "products" && <AdminProductsPanel />}
            {section === "categories" && <AdminCategoriesPanel />}
            {section === "orders" && <AdminOrdersPanel />}
            {section === "customers" && <AdminCustomersPanel />}
            {section === "reviews" && <AdminReviewsPanel />}
          </main>
        </div>
      </div>
    </div>
  );
}
