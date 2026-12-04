"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useStore } from "@/app/context/StoreContext";
import { useClientMounted } from "@/app/utils/useClientMounted";

function localDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default function AdminOverviewPanel({
  onNavigate,
}: {
  onNavigate: (section: "products" | "orders" | "reviews") => void;
}) {
  const { products, orders, reviews, hydrated } = useStore();
  const mounted = useClientMounted();
  const handedOverOrders = useMemo(() => orders.filter((order) => order.status === "handed-over"), [orders]);
  const totalSales = handedOverOrders.reduce((sum, order) => sum + order.subtotal, 0);
  const lowStock = products.filter((product) => (product.stock ?? 0) > 0 && (product.stock ?? 0) < 5).length;
  const outOfStock = products.filter((product) => (product.stock ?? 0) <= 0).length;
  const pendingOrders = orders.filter((order) => order.status === "placed").length;
  const pendingReviews = reviews.filter((review) => review.moderationStatus === "pending").length;
  const [chartAnchor, setChartAnchor] = useState<number | null>(null);

  useEffect(() => {
    queueMicrotask(() => setChartAnchor(Date.now()));
  }, []);

  const weekSales = useMemo(() => {
    if (chartAnchor === null) return [];
    const today = new Date(chartAnchor);
    const days = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(today);
      date.setHours(0, 0, 0, 0);
      date.setDate(date.getDate() - (6 - index));
      return { key: localDateKey(date), label: date.toLocaleDateString("en-BD", { weekday: "short" }), amount: 0 };
    });
    const totals = new Map(days.map((day) => [day.key, day]));
    for (const order of handedOverOrders) {
      const day = totals.get(localDateKey(new Date(order.handedOverAt ?? order.createdAt)));
      if (day) day.amount += order.subtotal;
    }
    return days;
  }, [handedOverOrders, chartAnchor]);
  const chartMax = Math.max(1, ...weekSales.map((day) => day.amount));

  if (!mounted || !hydrated) {
    return (
      <section>
        <p className="text-sm text-muted" role="status">Loading store overview…</p>
      </section>
    );
  }

  const metrics = [
    { label: "Sales · delivered", value: `৳${totalSales.toLocaleString("en-US")}`, note: `${handedOverOrders.length} completed orders`, color: "bg-[#edf4df] text-[#536e20]" },
    { label: "Total orders", value: String(orders.length), note: `${pendingOrders} awaiting approval`, color: "bg-[#eef2fc] text-[#435b9c]" },
    { label: "Low stock", value: String(lowStock), note: `${outOfStock} out of stock`, color: "bg-[#fff4dd] text-[#8a5a00]" },
    { label: "Review queue", value: String(pendingReviews), note: "Waiting for moderation", color: "bg-[#fcecf3] text-[#9d174d]" },
  ];

  return (
    <section>
      <div className="mb-5">
        <p className="text-sm font-extrabold uppercase tracking-[0.18em] text-[#7e9d38]">Store at a glance</p>
        <h2 className="mt-1 text-xl font-extrabold">Today’s overview</h2>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <article key={metric.label} className="rounded-2xl border border-border bg-white p-4">
            <p className="text-sm font-bold text-muted">{metric.label}</p>
            <p className="mt-3 text-2xl font-extrabold">{metric.value}</p>
            <p className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-sm font-bold ${metric.color}`}>{metric.note}</p>
          </article>
        ))}
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1.4fr_0.6fr]">
        <section className="rounded-3xl border border-border bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h3 className="font-extrabold">Daily sales</h3>
              <p className="mt-1 text-sm text-muted">Last 7 days · delivered orders only</p>
            </div>
            <span className="text-sm font-bold text-muted">৳{totalSales.toLocaleString("en-US")} lifetime demo sales</span>
          </div>
          <div className="mt-7 grid h-48 grid-cols-7 items-end gap-2 border-b border-[#e9ebe5] pb-2 sm:gap-4">
            {weekSales.map((day) => {
              const height = day.amount ? Math.max(8, (day.amount / chartMax) * 100) : 2;
              return (
                <div key={day.key} className="flex h-full flex-col items-center justify-end gap-2">
                  <span className="max-w-full truncate text-sm font-bold text-muted">{day.amount ? `৳${day.amount}` : "—"}</span>
                  <div
                    role="img"
                    aria-label={`${day.label}: ৳${day.amount.toLocaleString("en-US")} sales`}
                    className={`w-full max-w-12 rounded-t-lg ${day.amount ? "bg-primary" : "bg-[#eef0e9]"}`}
                    style={{ height: `${height}%` }}
                  />
                  <span className="text-sm font-bold text-muted">{day.label}</span>
                </div>
              );
            })}
          </div>
        </section>

        <section className="rounded-3xl bg-[#1b211a] p-5 text-white sm:p-6">
          <p className="text-sm font-extrabold uppercase tracking-[0.18em] text-primary">Quick actions</p>
          <h3 className="mt-2 text-lg font-extrabold">Keep things moving.</h3>
          <div className="mt-5 grid gap-2">
            <button type="button" onClick={() => onNavigate("products")} className="rounded-xl bg-white/10 px-4 py-3 text-left text-sm font-bold transition hover:bg-white/15">Add or update products ↗</button>
            <button type="button" onClick={() => onNavigate("orders")} className="rounded-xl bg-white/10 px-4 py-3 text-left text-sm font-bold transition hover:bg-white/15">Review customer orders ↗</button>
            <button type="button" onClick={() => onNavigate("reviews")} className="rounded-xl bg-white/10 px-4 py-3 text-left text-sm font-bold transition hover:bg-white/15">Moderate reviews ↗</button>
            <Link href="/shop" className="rounded-xl bg-white/10 px-4 py-3 text-sm font-bold transition hover:bg-white/15">Preview the shop ↗</Link>
          </div>
        </section>
      </div>
    </section>
  );
}
