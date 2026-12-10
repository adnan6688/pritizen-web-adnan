"use client";

import { useMemo, useState } from "react";
import { useStore } from "@/app/context/StoreContext";
import type { CustomerOrder } from "@/app/types/commerce";

type CustomerSummary = {
  key: string;
  name: string;
  phone: string;
  address: string;
  orders: CustomerOrder[];
  completedSpend: number;
  latestOrder: CustomerOrder;
};

const pageSize = 10;

export default function AdminCustomersPanel() {
  const { orders } = useStore();
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  const customers = useMemo(() => {
    const summaries = new Map<string, CustomerSummary>();
    for (const order of orders) {
      const key = order.customer.phone.replace(/\D/g, "") || order.customer.name.trim().toLowerCase();
      const existing = summaries.get(key);
      if (existing) {
        existing.orders.push(order);
        if (order.status === "handed-over") existing.completedSpend += order.subtotal;
        if (order.createdAt > existing.latestOrder.createdAt) existing.latestOrder = order;
        continue;
      }

      summaries.set(key, {
        key,
        name: order.customer.name,
        phone: order.customer.phone,
        address: `${order.customer.area}, ${order.customer.district}, ${order.customer.division}`,
        orders: [order],
        completedSpend: order.status === "handed-over" ? order.subtotal : 0,
        latestOrder: order,
      });
    }

    return [...summaries.values()]
      .filter((customer) =>
        `${customer.name} ${customer.phone} ${customer.address}`.toLowerCase().includes(query.toLowerCase()),
      )
      .sort((a, b) => b.latestOrder.createdAt.localeCompare(a.latestOrder.createdAt));
  }, [orders, query]);
  const pageCount = Math.max(1, Math.ceil(customers.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const visibleCustomers = customers.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <section>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold">Customer list</h2>
          <p className="mt-1 text-sm text-muted">{customers.length} unique customers from local orders</p>
        </div>
        <label className="w-full sm:w-80">
          <span className="sr-only">Search customers</span>
          <input
            value={query}
            onChange={(event) => { setQuery(event.target.value); setPage(1); }}
            className="h-10 w-full rounded-xl border border-border bg-white px-3 text-sm outline-none focus:border-primary"
            placeholder="Search name, phone or address"
          />
        </label>
      </div>

      <div className="space-y-3">
        {visibleCustomers.map((customer) => (
          <article key={customer.key} className="rounded-2xl border border-border bg-white p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h3 className="text-sm font-extrabold">{customer.name}</h3>
                <a href={`tel:${customer.phone}`} className="mt-1 inline-flex text-sm font-bold text-[#5b742b] underline underline-offset-2">{customer.phone}</a>
                <p className="mt-2 text-sm leading-5 text-muted">{customer.address}</p>
              </div>
              <div className="grid grid-cols-2 gap-3 text-right">
                <div>
                  <p className="text-sm font-extrabold uppercase tracking-normalr text-muted">Orders</p>
                  <p className="mt-1 text-sm font-extrabold">{customer.orders.length}</p>
                </div>
                <div>
                  <p className="text-sm font-extrabold uppercase tracking-normalr text-muted">Completed spend</p>
                  <p className="mt-1 text-sm font-extrabold">৳{customer.completedSpend.toLocaleString("en-US")}</p>
                </div>
              </div>
            </div>
            <p className="mt-3 border-t border-[#eff0eb] pt-3 text-sm text-muted">
              Latest order · {customer.latestOrder.id} · {new Date(customer.latestOrder.createdAt).toLocaleDateString("en-BD", { dateStyle: "medium" })}
            </p>
          </article>
        ))}
        {visibleCustomers.length === 0 && (
          <p className="rounded-2xl border border-dashed border-border bg-white p-10 text-center text-sm text-muted">
            {query ? "No customers match your search." : "Customers will appear here after orders are placed in this browser."}
          </p>
        )}
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 text-sm">
        <span className="text-muted">Page {currentPage} of {pageCount}</span>
        <div className="flex gap-2">
          <button type="button" disabled={currentPage <= 1} onClick={() => setPage(currentPage - 1)} className="rounded-full border border-border bg-white px-4 py-2 font-bold disabled:opacity-40">Previous</button>
          <button type="button" disabled={currentPage >= pageCount} onClick={() => setPage(currentPage + 1)} className="rounded-full border border-border bg-white px-4 py-2 font-bold disabled:opacity-40">Next</button>
        </div>
      </div>
    </section>
  );
}
