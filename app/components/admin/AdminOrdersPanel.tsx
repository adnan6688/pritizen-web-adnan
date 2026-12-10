"use client";

import { useMemo, useState } from "react";
import { getAvailableOrderStatuses, useStore } from "@/app/context/StoreContext";
import { OrderStatusBadge } from "@/app/components/orders/OrderStatusView";
import ImagePreview from "@/app/components/ui/ImagePreview";
import type { OrderStatus } from "@/app/types/commerce";
import { formatStoreItemOptions } from "@/app/utils/productOptions";
import { useClientMounted } from "@/app/utils/useClientMounted";

const pageSize = 8;
const statusLabels: Record<OrderStatus, string> = {
  placed: "Request",
  approved: "Approved",
  "handed-over": "Delivered",
  rejected: "Rejected",
};

const actionLabels: Record<Exclude<OrderStatus, "placed">, string> = {
  approved: "Approve",
  "handed-over": "Mark delivered",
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
  const { orders, updateOrderStatus, hydrated } = useStore();
  const mounted = useClientMounted();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [page, setPage] = useState(1);
  const [notice, setNotice] = useState("");
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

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
  const selectedOrder = orders.find((order) => order.id === selectedOrderId);

  if (!mounted || !hydrated) {
    return (
      <section>
        <p className="text-sm text-muted" role="status">Loading customer orders…</p>
      </section>
    );
  }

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

      <div className="overflow-x-auto rounded-2xl border border-border bg-white">
        <table className="w-full min-w-[1050px] border-collapse text-left">
          <thead className="bg-[#f5f6f1] text-sm uppercase tracking-normalr text-muted">
            <tr>
              <th scope="col" className="px-4 py-3 font-extrabold">Order</th>
              <th scope="col" className="px-4 py-3 font-extrabold">Customer</th>
              <th scope="col" className="px-4 py-3 font-extrabold">Items / images</th>
              <th scope="col" className="px-4 py-3 font-extrabold">Payment</th>
              <th scope="col" className="px-4 py-3 font-extrabold">Status</th>
              <th scope="col" className="px-4 py-3 text-right font-extrabold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#eff0eb]">
            {visibleOrders.map((order) => (
              <tr key={order.id} className="align-top hover:bg-[#fbfcf9]">
                <td className="px-4 py-4">
                  <p className="whitespace-nowrap text-sm font-extrabold">{order.id}</p>
                  <p className="mt-1 whitespace-nowrap text-xs text-muted">
                    {new Date(order.createdAt).toLocaleString("en-BD", { dateStyle: "medium", timeStyle: "short" })}
                  </p>
                </td>
                <td className="max-w-56 px-4 py-4">
                  <p className="text-sm font-extrabold">{order.customer.name}</p>
                  <p className="mt-1 text-sm text-muted">{order.customer.phone}</p>
                  <p className="mt-2 text-xs leading-5 text-[#555b52]">
                    {order.customer.address}, {order.customer.area}, {order.customer.district}, {order.customer.division}
                  </p>
                </td>
                <td className="px-4 py-4">
                  <div className="flex flex-wrap gap-2">
                    {order.items.map((item) => (
                      <div key={item.id} className="flex items-center gap-1.5 rounded-lg bg-[#f7f8f4] p-1.5">
                        <ImagePreview
                          src={item.image}
                          alt={item.name}
                          width={44}
                          height={44}
                          className="block size-11 overflow-hidden rounded-md"
                          imageClassName="size-full object-cover"
                        />
                        {item.customDesignDataUrl && (
                          <ImagePreview
                            src={item.customDesignDataUrl}
                            alt={`Customer design for ${item.name}`}
                            width={44}
                            height={44}
                            className="block size-11 overflow-hidden rounded-md"
                            imageClassName="size-full object-cover"
                          />
                        )}
                      </div>
                    ))}
                  </div>
                  <p className="mt-2 text-xs text-muted">{order.items.length} item{order.items.length === 1 ? "" : "s"}</p>
                </td>
                <td className="px-4 py-4">
                  <p className="whitespace-nowrap text-sm font-bold">
                    {order.payment.method === "cash-on-delivery" && order.payment.advanceMethod
                      ? `COD · ${paymentLabels[order.payment.advanceMethod]} advance`
                      : paymentLabels[order.payment.method]}
                  </p>
                  <p className="mt-1 whitespace-nowrap text-xs text-muted">
                    Total ৳{(order.subtotal + (order.deliveryFee ?? 0)).toLocaleString("en-US")}
                  </p>
                  <p className="mt-1 whitespace-nowrap text-xs text-muted">
                    Paid ৳{order.payment.amountPaidUpfront.toLocaleString("en-US")}
                    {order.payment.method === "cash-on-delivery" ? ` · COD ৳${order.subtotal.toLocaleString("en-US")}` : ""}
                  </p>
                  {order.payment.proofDataUrl && (
                    <ImagePreview
                      src={order.payment.proofDataUrl}
                      alt={`Payment proof for ${order.id}`}
                      width={64}
                      height={44}
                      className="mt-2 block h-11 w-16 overflow-hidden rounded-md"
                      imageClassName="size-full object-cover"
                    />
                  )}
                </td>
                <td className="px-4 py-4"><OrderStatusBadge status={order.status} /></td>
                <td className="px-4 py-4">
                  <div className="flex min-w-32 flex-col items-end gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedOrderId(order.id)}
                      className="rounded-full border border-border px-3 py-2 text-sm font-bold hover:border-primary"
                    >
                      Details
                    </button>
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
                </td>
              </tr>
            ))}
            {visibleOrders.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-12 text-center text-sm text-muted">No orders match your filters.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 text-sm">
        <span className="text-muted">
          Showing {visibleOrders.length ? (currentPage - 1) * pageSize + 1 : 0}–{Math.min(currentPage * pageSize, filteredOrders.length)} of {filteredOrders.length} orders · Page {currentPage} of {pageCount}
        </span>
        <div className="flex gap-2">
          <button type="button" disabled={currentPage <= 1} onClick={() => setPage(currentPage - 1)} className="rounded-full border border-border bg-white px-4 py-2 font-bold disabled:opacity-40">Previous</button>
          <button type="button" disabled={currentPage >= pageCount} onClick={() => setPage(currentPage + 1)} className="rounded-full border border-border bg-white px-4 py-2 font-bold disabled:opacity-40">Next</button>
        </div>

        {selectedOrder && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="order-details-title"
            onClick={() => setSelectedOrderId(null)}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-[#111711]/65 p-4"
          >
            <section
              onClick={(event) => event.stopPropagation()}
              className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl sm:p-7"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-extrabold uppercase tracking-[0.16em] text-[#7e9d38]">Order details</p>
                  <h3 id="order-details-title" className="mt-1 text-xl font-extrabold">{selectedOrder.id}</h3>
                  <p className="mt-1 text-sm text-muted">
                    {new Date(selectedOrder.createdAt).toLocaleString("en-BD", { dateStyle: "medium", timeStyle: "short" })}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <OrderStatusBadge status={selectedOrder.status} size="md" />
                  <button type="button" onClick={() => setSelectedOrderId(null)} className="rounded-full border border-border px-4 py-2 text-sm font-bold">Close</button>
                </div>
              </div>

              <div className="mt-5 grid gap-4 md:grid-cols-2">
                <section className="rounded-2xl bg-[#f7f8f4] p-4">
                  <h4 className="text-sm font-extrabold">Customer &amp; delivery</h4>
                  <p className="mt-3 text-sm font-bold">{selectedOrder.customer.name}</p>
                  <p className="mt-1 text-sm">{selectedOrder.customer.phone}</p>
                  <p className="mt-2 text-sm leading-5 text-[#555b52]">
                    {selectedOrder.customer.address}, {selectedOrder.customer.area}, {selectedOrder.customer.district}, {selectedOrder.customer.division}
                  </p>
                </section>
                <section className="rounded-2xl bg-[#f7f8f4] p-4">
                  <h4 className="text-sm font-extrabold">Payment &amp; totals</h4>
                  <p className="mt-3 text-sm font-bold">
                    {selectedOrder.payment.method === "cash-on-delivery" && selectedOrder.payment.advanceMethod
                      ? `Cash on delivery · ${paymentLabels[selectedOrder.payment.advanceMethod]} delivery-fee advance`
                      : paymentLabels[selectedOrder.payment.method]}
                  </p>
                  {selectedOrder.payment.transactionId && (
                    <p className="mt-1 break-all text-xs text-muted">Transaction: {selectedOrder.payment.transactionId}</p>
                  )}
                  <dl className="mt-3 space-y-2 border-t border-[#e4e7df] pt-3 text-sm">
                    <div className="flex justify-between gap-3"><dt className="text-muted">Products</dt><dd className="font-bold">৳{selectedOrder.subtotal.toLocaleString("en-US")}</dd></div>
                    <div className="flex justify-between gap-3"><dt className="text-muted">Delivery fee</dt><dd className="font-bold">৳{(selectedOrder.deliveryFee ?? 0).toLocaleString("en-US")}</dd></div>
                    <div className="flex justify-between gap-3 border-t border-[#e4e7df] pt-2"><dt className="font-bold">Order total</dt><dd className="font-extrabold">৳{(selectedOrder.subtotal + (selectedOrder.deliveryFee ?? 0)).toLocaleString("en-US")}</dd></div>
                    <div className="flex justify-between gap-3"><dt className="text-muted">Paid upfront</dt><dd className="font-bold">৳{selectedOrder.payment.amountPaidUpfront.toLocaleString("en-US")}</dd></div>
                    {selectedOrder.payment.method === "cash-on-delivery" && (
                      <div className="flex justify-between gap-3"><dt className="text-muted">Due on delivery</dt><dd className="font-bold">৳{selectedOrder.subtotal.toLocaleString("en-US")}</dd></div>
                    )}
                  </dl>
                  {selectedOrder.payment.proofDataUrl && (
                    <div className="mt-3">
                      <p className="mb-2 text-xs font-bold text-muted">
                        {selectedOrder.payment.method === "cash-on-delivery" ? "Delivery-fee payment proof" : "Payment proof"}
                      </p>
                      <ImagePreview
                        src={selectedOrder.payment.proofDataUrl}
                        alt={`Payment proof for ${selectedOrder.id}`}
                        width={240}
                        height={160}
                        className="block h-24 w-36 overflow-hidden rounded-lg"
                        imageClassName="size-full object-cover"
                      />
                    </div>
                  )}
                </section>
              </div>

              <section className="mt-5">
                <h4 className="text-sm font-extrabold">Ordered items and customer references</h4>
                <div className="mt-3 space-y-3">
                  {selectedOrder.items.map((item) => (
                    <article key={item.id} className="flex flex-wrap items-start gap-3 rounded-2xl border border-border bg-white p-3">
                      <ImagePreview
                        src={item.image}
                        alt={item.name}
                        width={88}
                        height={88}
                        className="block size-[88px] shrink-0 overflow-hidden rounded-xl"
                        imageClassName="size-full object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-extrabold">{item.name} × {item.quantity}</p>
                        {formatStoreItemOptions(item).map((option) => (
                          <p key={option} className="mt-1 text-xs text-muted">{option}</p>
                        ))}
                        <p className="mt-2 text-sm font-bold">৳{(item.price * item.quantity).toLocaleString("en-US")}</p>
                      </div>
                      {item.customDesignDataUrl && (
                        <div className="flex items-center gap-2 rounded-xl bg-[#f7f8f4] p-2">
                          <ImagePreview
                            src={item.customDesignDataUrl}
                            alt={`Customer design for ${item.name}`}
                            width={64}
                            height={64}
                            className="block size-16 overflow-hidden rounded-lg"
                            imageClassName="size-full object-cover"
                          />
                          <span className="max-w-40 text-xs font-bold text-[#607a2b]">
                            {item.customDesignFileName || "Customer design reference"}
                          </span>
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              </section>

              <div className="mt-5 flex flex-wrap justify-end gap-2">
                {getAvailableOrderStatuses(selectedOrder.status).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => updateStatus(selectedOrder.id, status)}
                    className={`rounded-full px-4 py-2.5 text-sm font-extrabold ${
                      status === "rejected"
                        ? "border border-[#efd2cc] text-[#a94336] hover:bg-[#fff4f1]"
                        : "bg-[#1b211a] text-white hover:bg-primary hover:text-[#1b211a]"
                    }`}
                  >
                    {actionLabels[status]}
                  </button>
                ))}
              </div>
            </section>
          </div>
        )}
      </div>
    </section>
  );
}
