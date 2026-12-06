"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  ChevronLeft,
  ClipboardList,
  FolderTree,
  LayoutDashboard,
  Menu,
  PackageSearch,
  ShieldCheck,
  Star,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useState } from "react";
import AdminCategoriesPanel from "./AdminCategoriesPanel";
import AdminCustomersPanel from "./AdminCustomersPanel";
import AdminOrdersPanel from "./AdminOrdersPanel";
import AdminOverviewPanel from "./AdminOverviewPanel";
import AdminProductsPanel from "./AdminProductsPanel";
import AdminReviewsPanel from "./AdminReviewsPanel";
import AdminUsersPanel from "./AdminUsersPanel";
import { useAuth } from "@/app/hooks/useAuth";
import { normalizeUserRole } from "@/app/utils/authRole";
import { isAdminSection, type AdminSection } from "./types";

const navigation: { id: AdminSection; label: string; icon: LucideIcon }[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "products", label: "Products & stock", icon: PackageSearch },
  { id: "categories", label: "Categories", icon: FolderTree },
  { id: "orders", label: "Customer orders", icon: ClipboardList },
  { id: "customers", label: "Customers", icon: UsersRound },
  { id: "users", label: "Users & access", icon: ShieldCheck },
  { id: "reviews", label: "Review approval", icon: Star },
];

export default function AdminExperience({
  initialSection = "overview",
}: {
  initialSection?: AdminSection;
}) {
  const [section, setSection] = useState<AdminSection>(initialSection);
  const [mobileSidebarExpanded, setMobileSidebarExpanded] = useState(false);
  const { role } = useAuth();

  useEffect(() => {
    const requestedSection = new URLSearchParams(window.location.search).get("section") ?? undefined;
    if (isAdminSection(requestedSection)) {
      queueMicrotask(() => setSection(requestedSection));
    }
  }, []);

  const selectSection = (nextSection: AdminSection) => {
    setSection(nextSection);
    const url = new URL(window.location.href);
    if (nextSection === "overview") {
      url.searchParams.delete("section");
    } else {
      url.searchParams.set("section", nextSection);
    }
    window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
  };
  const visibleNavigation = navigation.filter((item) =>
    item.id !== "users" || normalizeUserRole(role) === "admin",
  );
  const activeSection = visibleNavigation.find((item) => item.id === section) ?? visibleNavigation[0];

  return (
    <div className="min-h-screen lg:flex">
      {mobileSidebarExpanded && (
        <button
          type="button"
          aria-label="Close admin sidebar"
          onClick={() => setMobileSidebarExpanded(false)}
          className="fixed inset-0 z-30 bg-[#20251c]/20 backdrop-blur-[2px] lg:hidden"
        />
      )}
      <aside
        className={`fixed left-3 top-1/2 z-40 flex h-[min(76dvh,560px)] max-h-[calc(100dvh-2rem)] ${
          mobileSidebarExpanded ? "w-[220px]" : "w-[68px]"
        } -translate-y-1/2 flex-col overflow-x-hidden overflow-y-auto rounded-2xl border border-white/10 bg-[#25301f] p-2 text-white shadow-[0_20px_70px_rgba(27,33,26,0.28)] transition-[width,background-color,box-shadow] duration-300 lg:sticky lg:left-auto lg:top-0 lg:h-screen lg:max-h-none lg:w-[250px] lg:translate-y-0 lg:rounded-none lg:border-y-0 lg:border-l-0 lg:border-r lg:border-white/10 lg:p-0 lg:shadow-none`}
      >
        <div className="mb-1 flex items-center justify-center lg:mx-4 lg:mt-4 lg:justify-between">
          <Link
            href="/"
            className={`${mobileSidebarExpanded ? "flex" : "hidden"} w-fit items-center gap-2 rounded-xl p-2 lg:flex`}
          >
            <span className="font-serif text-sm font-extrabold tracking-[0.12em] text-white">PRITIZEN</span>
          </Link>
          <button
            type="button"
            aria-label={mobileSidebarExpanded ? "Collapse admin sidebar" : "Expand admin sidebar"}
            aria-expanded={mobileSidebarExpanded}
            onClick={() => setMobileSidebarExpanded((expanded) => !expanded)}
            className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/10 text-lg font-bold text-white shadow-sm transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a8ba88] lg:hidden"
          >
            {mobileSidebarExpanded ? <ChevronLeft aria-hidden="true" className="size-5" /> : <Menu aria-hidden="true" className="size-5" />}
          </button>
        </div>
        <nav
          aria-label="Admin sections"
          className="flex min-h-0 flex-1 flex-col pt-2 lg:px-3 lg:pb-3 lg:pt-5"
        >
          <p
            className={`px-3 pb-2 text-sm font-extrabold uppercase tracking-[0.18em] text-white/55 ${
              mobileSidebarExpanded ? "block" : "hidden"
            } lg:block`}
          >
            Workspace
          </p>
          <div className="flex flex-col gap-2">
            {visibleNavigation.map((item) => (
              <button
                key={item.id}
                type="button"
                title={item.label}
                aria-label={item.label}
                onClick={() => {
                  selectSection(item.id);
                  setMobileSidebarExpanded(false);
                }}
                aria-current={section === item.id ? "page" : undefined}
                className={`flex w-full items-center rounded-xl py-3 text-left text-sm font-extrabold transition ${
                  mobileSidebarExpanded ? "justify-start gap-3 px-3" : "justify-center px-2"
                } lg:justify-start lg:gap-3 lg:px-3 ${
                  section === item.id ? "bg-[#84916a] text-white shadow-sm" : "text-white/75 hover:bg-white/10 hover:text-white"
                }`}
              >
                <span aria-hidden="true" className="grid size-6 shrink-0 place-items-center rounded-lg bg-white/10">
                  <item.icon className="size-4" />
                </span>
                <span className={mobileSidebarExpanded ? "inline" : "hidden lg:inline"}>
                  {item.label}
                </span>
              </button>
            ))}
          </div>
          <Link
            href="/orders"
            className={`mt-auto rounded-xl border border-white/15 px-3 py-3 text-sm font-bold text-white/75 transition hover:border-white/35 hover:bg-white/10 hover:text-white ${
              mobileSidebarExpanded ? "block" : "hidden"
            } lg:block`}
          >
            Customer order view <ArrowUpRight aria-hidden="true" className="ml-1 inline size-4" />
          </Link>
        </nav>
      </aside>

      <div className="min-w-0 flex-1 pb-10 pl-[92px] pr-4 pt-6 sm:pl-[92px] sm:pr-6 lg:px-8 lg:pt-8">
        <div className="mx-auto">
          <header className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-extrabold uppercase tracking-normal text-[#6e7c56]">Pritizen · store admin</p>
              <h1 className="mt-2 text-3xl font-extrabold tracking-normal sm:text-4xl">Store admin</h1>
              <p className="mt-2 text-sm text-muted">Catalog, orders, stock and customer reviews in one place.</p>
            </div>
            <Link href="/shop" className="rounded-full border border-border bg-white px-4 py-2.5 text-sm font-bold transition hover:border-primary">
              View storefront ↗
            </Link>
          </header>

          <div role="alert" className="mb-6 rounded-2xl border border-[#efd2cc] bg-[#fff4f1] px-4 py-3 text-sm leading-5 text-[#8f3d32]">
            Admin routes require an admin or subadmin account. User accounts and access settings are managed securely through Firebase; other store data is stored in this browser only.
          </div>

          <main className="min-w-0 rounded-3xl border border-border bg-[#fafbf8] p-4 sm:p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#e9ebe5] pb-4">
              <h2 className="text-sm font-extrabold">{activeSection.label}</h2>
              <p className="text-sm font-bold text-muted">This browser only · not synced</p>
            </div>
            {section === "overview" && <AdminOverviewPanel onNavigate={selectSection} />}
            {section === "products" && <AdminProductsPanel />}
            {section === "categories" && <AdminCategoriesPanel />}
            {section === "orders" && <AdminOrdersPanel />}
            {section === "customers" && <AdminCustomersPanel />}
            {section === "users" && normalizeUserRole(role) === "admin" && <AdminUsersPanel />}
            {section === "reviews" && <AdminReviewsPanel />}
          </main>
        </div>
      </div>
    </div>
  );
}
