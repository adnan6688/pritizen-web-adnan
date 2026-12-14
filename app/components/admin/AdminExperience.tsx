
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
  UserRound,
  UsersRound,
  X,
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

import ComboPackPage from "@/app/(dashboard)/combo-pack/page";
import AdminComboPacksTable from "@/app/(dashboard)/AdminComboPacksTable/page";

const navigation: {
  id: AdminSection;
  label: string;
  icon: LucideIcon;
}[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "products", label: "Products & stock", icon: PackageSearch },
    { id: "categories", label: "Categories", icon: FolderTree },
    { id: "orders", label: "Customer orders", icon: ClipboardList },
    { id: "customers", label: "Customers", icon: UsersRound },
    { id: "comboPacks", label: "Combo Pack", icon: UserRound },
    { id: "users", label: "Users & access", icon: ShieldCheck },
    { id: "reviews", label: "Review approval", icon: Star },
    { id: "combopackslist", label: "Combo pack List", icon: Star },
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
    const requestedSection = new URLSearchParams(
      window.location.search,
    ).get("section") ?? undefined;

    if (isAdminSection(requestedSection)) {
      queueMicrotask(() => setSection(requestedSection));
    }
  }, []);

  // Close sidebar when pressing Escape
  useEffect(() => {
    if (!mobileSidebarExpanded) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileSidebarExpanded(false);
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, [mobileSidebarExpanded]);

  const selectSection = (nextSection: AdminSection) => {
    setSection(nextSection);

    const url = new URL(window.location.href);

    if (nextSection === "overview") {
      url.searchParams.delete("section");
    } else {
      url.searchParams.set("section", nextSection);
    }

    window.history.replaceState(
      null,
      "",
      `${url.pathname}${url.search}${url.hash}`,
    );

    setMobileSidebarExpanded(false);
  };

  const visibleNavigation = navigation.filter(
    (item) =>
      item.id !== "users" ||
      normalizeUserRole(role) === "admin",
  );

  return (
    <div className="min-h-screen lg:flex">

      {/* ================= MOBILE HEADER ================= */}

      <header className="fixed inset-x-0 top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-background/95 px-4 shadow-sm backdrop-blur-md lg:hidden">

        <Link
          href="/"
          className="font-serif text-lg font-extrabold tracking-[0.12em] text-foreground"
        >
          PRITIZEN
        </Link>

        <button
          type="button"
          aria-label="Open admin sidebar"
          aria-expanded={mobileSidebarExpanded}
          onClick={() => setMobileSidebarExpanded(true)}
          className="grid size-10 place-items-center rounded-xl border border-border bg-card text-foreground transition-all duration-200 hover:bg-muted active:scale-95"
        >
          <Menu className="size-5" />
        </button>

      </header>

      {/* ================= MOBILE OVERLAY ================= */}

      <div
        className={`
          fixed inset-0 z-40 bg-black/40 backdrop-blur-[2px]
          transition-opacity duration-300 lg:hidden
          ${mobileSidebarExpanded
            ? "visible opacity-100"
            : "invisible pointer-events-none opacity-0"
          }
        `}
        onClick={() => setMobileSidebarExpanded(false)}
        aria-hidden="true"
      />

      {/* ================= SIDEBAR ================= */}

      <aside
        aria-label="Admin sidebar"
        aria-hidden={
          !mobileSidebarExpanded &&
          typeof window !== "undefined" &&
          window.innerWidth < 1024
        }
        className={`
          fixed inset-y-0 left-0 z-50
          flex h-dvh w-[270px] max-w-[85vw]
          flex-col overflow-y-auto overflow-x-hidden
          border-r border-white/10
          bg-[#25301f] p-3 text-white
          shadow-[0_20px_70px_rgba(0,0,0,0.25)]
          transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]
          ${mobileSidebarExpanded
            ? "translate-x-0"
            : "-translate-x-full"
          }
          lg:sticky lg:top-0 lg:h-screen lg:w-[250px]
          lg:max-w-none lg:translate-x-0 lg:shadow-none
        `}
      >

        {/* Sidebar Header */}

        <div className="mb-7 flex shrink-0 items-center justify-between px-2 pt-2">

          <Link
            href="/"
            className="rounded-lg py-2 font-serif text-sm font-extrabold tracking-[0.12em] text-white"
          >
            PRITIZEN
          </Link>

          <button
            type="button"
            aria-label="Close admin sidebar"
            onClick={() => setMobileSidebarExpanded(false)}
            className="grid size-9 place-items-center rounded-xl bg-white/10 text-white transition hover:bg-white/20 active:scale-95 lg:hidden"
          >
            <X className="size-5" />
          </button>

        </div>

        {/* Navigation */}

        <nav
          aria-label="Admin sections"
          className="flex min-h-0 flex-1 flex-col"
        >

          <p className="mb-3 px-3 text-xs font-extrabold uppercase tracking-[0.12em] text-white/45">
            Workspace
          </p>

          <div className="flex flex-col gap-1.5">

            {visibleNavigation.map((item) => {
              const isActive = section === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  title={item.label}
                  aria-label={item.label}
                  aria-current={isActive ? "page" : undefined}
                  onClick={() => selectSection(item.id)}
                  className={`
                    group flex w-full items-center gap-3
                    rounded-xl px-3 py-3
                    text-left text-sm font-bold
                    transition-all duration-200
                    active:scale-[0.98]
                    ${isActive
                      ? "bg-[#84916a] text-white shadow-md shadow-black/10"
                      : "text-white/70 hover:bg-white/10 hover:text-white"
                    }
                  `}
                >

                  <span
                    className={`
                      grid size-8 shrink-0 place-items-center
                      rounded-lg transition-colors duration-200
                      ${isActive
                        ? "bg-white/15"
                        : "bg-white/5 group-hover:bg-white/10"
                      }
                    `}
                  >
                    <item.icon className="size-[18px]" />
                  </span>

                  <span className="truncate">
                    {item.label}
                  </span>

                </button>
              );
            })}

          </div>

          {/* Bottom Link */}

          <div className="mt-auto pt-6">

            <Link
              href="/orders"
              className="flex items-center justify-between gap-2 rounded-xl border border-white/15 px-3 py-3 text-sm font-bold text-white/70 transition-all duration-200 hover:border-white/30 hover:bg-white/10 hover:text-white"
            >
              <span>Customer order view</span>
              <ArrowUpRight className="size-4 shrink-0" />
            </Link>

          </div>

        </nav>

      </aside>

      {/* ================= MAIN CONTENT ================= */}

      <div className="min-w-0 flex-1 px-4 pb-10 pt-20 sm:px-6 lg:px-8 lg:pt-8">

        <div className="mx-auto w-full">

          <main className="min-w-0 rounded-3xl border border-border p-4 sm:p-5">

            {section === "overview" && (
              <AdminOverviewPanel onNavigate={selectSection} />
            )}

            {section === "products" && (
              <AdminProductsPanel />
            )}

            {section === "categories" && (
              <AdminCategoriesPanel />
            )}

            {section === "orders" && (
              <AdminOrdersPanel />
            )}

            {section === "customers" && (
              <AdminCustomersPanel />
            )}

            {section === "comboPacks" && (
              <ComboPackPage />
            )}

            {section === "combopackslist" && (
              <AdminComboPacksTable></AdminComboPacksTable>
            )}

            {section === "users" &&
              normalizeUserRole(role) === "admin" && (
                <AdminUsersPanel />
              )}

            {section === "reviews" && (
              <AdminReviewsPanel />
            )}

          </main>

        </div>

      </div>

    </div>
  );
}
