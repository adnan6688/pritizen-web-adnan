"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { getAvailableOrderStatuses, useStore } from "@/app/context/StoreContext";
import { OrderStatusBadge } from "@/app/components/orders/OrderStatusView";
import type { OrderStatus } from "@/app/types/commerce";
import { formatStoreItemOptions } from "@/app/utils/productOptions";

const pageSize = 8;
const statusLabels: Record<OrderStatus, string> = {
  placed: "Placed",
  approved: "Approved",
  "handed-over": "Handed over",
  rejected: "Rejected",
};

const actionLabels: Record<Exclude<OrderStatus, "placed">, string> = {
  approved: "Approve",
  "handed-over": "Confirm handover",
  rejected: "Reject",
};

const paymentLabels = {
  bkash: "bKash",
  nagad: "Nagad",
  rocket: "Rocket",
  "bank-transfer": "Bank transfer",
  "cash-on-delivery": "Cash on delivery",
};

export default function AdminOrdersPanel() {
  const { orders, updateOrderStatus } = useStore();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [page, setPage] = useState(1);
  const [notice, setNotice] = useState("");

  const filteredOrders = useMemo(() => orders.filter((order) => {
    const searchText = `${order.id} ${order.customer.name} ${order.customer.phone} ${order.payment.transactionId}`.toLowerCase();
    const date = order.createdAt.slice(0, 10);
    return (!query || searchText.includes(query.toLowerCase()))
      && (statusFilter === "all" || order.status === statusFilter)
      && (!dateFrom || date >= dateFrom)
      && (!dateTo || date <= dateTo);
  }), [orders, query, statusFilter, dateFrom, dateTo]);
  const pageCount = Math.max(1, Math.ceil(filteredOrders.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const visibleOrders = filteredOrders.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const updateStatus = (orderId: string, status: OrderStatus) => {
    try {
      const changed = updateOrderStatus(orderId, status);
      setNotice(changed ? "Order status updated." : "That status transition is not available.");
    } catch (error) {
      console.error("Could not save order status.", error);
      setNotice("Order status could not be saved in this browser.");
    }
  };

  return (
    <section>
      <div className="mb-5">
        <h2 className="text-xl font-extrabold">Customer orders</h2>
        <p className="mt-1 text-sm text-muted">{filteredOrders.length} matching orders · newest first</p>
      </div>
      {notice && <p role="status" className="mb-4 text-sm font-bold text-[#607a2b]">{notice}</p>}

      <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <input value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} className="h-10 rounded-xl border border-border bg-white px-3 text-sm outline-none focus:border-primary sm:col-span-2" placeholder="Search order, customer, phone or transaction ID" />
        <select value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value); setPage(1); }} className="h-10 rounded-xl border border-border bg-white px-3 text-sm outline-none focus:border-primary">
          <option value="all">All statuses</option>
          {Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
        <label className="flex items-center gap-2 rounded-xl border border-border bg-white px-3">
          <span className="shrink-0 text-sm font-bold text-muted">From</span>
          <input type="date" value={dateFrom} onChange={(event) => { setDateFrom(event.target.value); setPage(1); }} className="min-w-0 flex-1 py-2 text-sm outline-none" />
        </label>
        <label className="flex items-center gap-2 rounded-xl border border-border bg-white px-3">
          <span className="shrink-0 text-sm font-bold text-muted">To</span>
          <input type="date" value={dateTo} onChange={(event) => { setDateTo(event.target.value); setPage(1); }} className="min-w-0 flex-1 py-2 text-sm outline-none" />
        </label>
      </div>

      <div className="space-y-3">
        {visibleOrders.map((order) => (
          <article key={order.id} className="rounded-2xl border border-border bg-white p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="text-sm font-extrabold">{order.id}</h3>
                <p className="mt-1 text-sm text-muted">{new Date(order.createdAt).toLocaleString("en-BD", { dateStyle: "medium", timeStyle: "short" })}</p>
              </div>
              <OrderStatusBadge status={order.status} size="md" />
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-[1fr_1fr_auto]">
              <div>
                <p className="text-sm font-extrabold">{order.customer.name}</p>
                <p className="mt-1 text-sm text-muted">{order.customer.phone}</p>
                <p className="mt-2 text-sm leading-5 text-[#555b52]">
                  {order.customer.address}, {order.customer.area}, {order.customer.district}, {order.customer.division}
                </p>
              </div>
              <div>
                <p className="text-sm font-bold">{paymentLabels[order.payment.method]} · ৳{order.subtotal.toLocaleString("en-US")}</p>
                {order.payment.transactionId && <p className="mt-1 break-all text-sm text-muted">TRX: {order.payment.transactionId}</p>}
                {order.payment.proofDataUrl && (
                  <details className="mt-2">
                    <summary className="cursor-pointer text-sm font-bold text-[#607a2b]">Payment proof</summary>
                    <Image src={order.payment.proofDataUrl} alt={`Payment proof for ${order.id}`} width={320} height={180} unoptimized className="mt-2 max-h-32 w-auto rounded-lg" />
                  </details>
                )}
              </div>
              <div className="flex flex-wrap gap-2 md:flex-col md:items-end">
                {getAvailableOrderStatuses(order.status).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => updateStatus(order.id, status)}
                    className={`rounded-full px-3 py-2 text-sm font-extrabold ${
                      status === "rejected"
                        ? "border border-[#efd2cc] text-[#a94336] hover:bg-[#fff4f1]"
                        : "bg-[#1b211a] text-white hover:bg-primary hover:text-[#1b211a]"
                    }`}
                  >
                    {actionLabels[status]}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2 border-t border-[#eff0eb] pt-3">
              {order.items.map((item) => (
                <span key={item.id} className="rounded-full bg-[#f4f5f0] px-3 py-1.5 text-sm font-bold text-[#535a4d]">
                  {item.name} × {item.quantity}{formatStoreItemOptions(item).length ? ` · ${formatStoreItemOptions(item).join(" · ")}` : ""}
                </span>
              ))}
            </div>
          </article>
        ))}
        {visibleOrders.length === 0 && <p className="rounded-2xl border border-dashed border-border bg-white p-10 text-center text-sm text-muted">No orders match your filters.</p>}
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
