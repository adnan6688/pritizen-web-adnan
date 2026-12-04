"use client";

import Link from "next/link";
import { useStore } from "@/app/context/StoreContext";
import { OrderStatusBadge, OrderStatusView } from "@/app/components/orders/OrderStatusView";
import ImagePreview from "@/app/components/ui/ImagePreview";
import { formatStoreItemOptions } from "@/app/utils/productOptions";
import { useClientMounted } from "@/app/utils/useClientMounted";

const paymentLabels = {
  bkash: "bKash",
  nagad: "Nagad",
  rocket: "Rocket",
  "bank-transfer": "Bank transfer",
  "cash-on-delivery": "Cash on delivery",
};

export default function OrdersExperience() {
  const { orders, products, hydrated } = useStore();
  const mounted = useClientMounted();

  if (!mounted || !hydrated) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-center text-sm text-muted" role="status">
        Loading your orders…
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-normal text-[#7e9d38]">Your order journey</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-normal sm:text-4xl">My orders</h1>
          <p className="mt-2 text-sm text-muted">Check your selected product photos and follow each delivery step.</p>
        </div>
        <Link href="/shop" className="rounded-full border border-border bg-white px-4 py-2.5 text-sm font-bold transition hover:border-primary">
          Keep browsing
        </Link>
      </div>

      <div className="mb-7 rounded-2xl border border-[#f0dfb6] bg-[#fff9eb] px-4 py-3 text-xs leading-5 text-[#6b572e]">
        Demo orders are saved only in this browser. Sign in, server sync and real payment verification are not connected.
      </div>

      {orders.length === 0 ? (
        <section className="rounded-[2rem] border border-dashed border-[#d6dbcf] bg-white px-6 py-16 text-center">
          <span aria-hidden="true" className="mx-auto grid size-14 place-items-center rounded-2xl bg-[#edf4df] text-2xl">✦</span>
          <h2 className="mt-5 text-xl font-extrabold">Your order story starts here.</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">Place an order and come back to follow its journey from confirmation to delivery.</p>
          <Link href="/shop" className="mt-6 inline-flex rounded-full bg-[#1b211a] px-5 py-3 text-sm font-bold text-white transition hover:bg-primary hover:text-[#1b211a]">
            Explore the shop
          </Link>
        </section>
      ) : (
        <div className="space-y-5">
          {orders.map((order) => (
            <article key={order.id} className="overflow-hidden rounded-[1.75rem] border border-border bg-white shadow-[0_8px_24px_rgba(23,27,24,0.04)]">
              <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eff0eb] bg-[#fafbf8] px-5 py-4 sm:px-6">
                <div>
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#7e9d38]">Order reference</p>
                  <h2 className="mt-1 text-sm font-extrabold tracking-wide">{order.id}</h2>
                  <p className="mt-1 text-[11px] text-muted">
                    {new Date(order.createdAt).toLocaleString("en-BD", { dateStyle: "medium", timeStyle: "short" })}
                  </p>
                </div>
                <OrderStatusBadge status={order.status} />
              </header>

              <div className="grid gap-6 p-5 sm:p-6 lg:grid-cols-[1fr_0.85fr]">
                <div>
                  <h3 className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#747a70]">Delivery progress</h3>
                  <div className="mt-4">
                    <OrderStatusView status={order.status} />
                  </div>
                  <div className="mt-6 space-y-3">
                    {order.items.map((item) => {
                      const product = order.status === "handed-over"
                        ? products.find((candidate) =>
                            candidate.id === item.productId
                            || (!item.productId && (
                              item.id === `product-${candidate.id}`
                              || item.id.startsWith(`product-${candidate.id}-`)
                            )),
                          )
                        : undefined;
                      return (
                        <div key={item.id} className="flex items-center gap-3 rounded-xl bg-[#f7f8f4] p-2.5">
                          <ImagePreview
                            src={item.image}
                            alt={`${item.name} product`}
                            width={48}
                            height={48}
                            className="block size-12 shrink-0 overflow-hidden rounded-lg bg-white"
                            imageClassName="size-full object-cover"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="line-clamp-1 text-xs font-bold">{item.name}</p>
                            <p className="mt-1 text-[10px] text-muted">Qty {item.quantity}{formatStoreItemOptions(item).length ? ` · ${formatStoreItemOptions(item).join(" · ")}` : ""}</p>
                            {item.customDesignDataUrl && (
                              <div className="mt-2 flex items-center gap-2">
                                <ImagePreview
                                  src={item.customDesignDataUrl}
                                  alt={`Your design reference for ${item.name}`}
                                  width={40}
                                  height={40}
                                  className="block size-10 shrink-0 overflow-hidden rounded-md"
                                  imageClassName="size-full object-cover"
                                />
                                <span className="min-w-0 truncate text-[10px] font-bold text-[#5b742b]">
                                  Your design: {item.customDesignFileName || "Reference image"}
                                </span>
                              </div>
                            )}
                            {product && (
                              <Link href={`/product/${encodeURIComponent(product.id)}#reviews`} className="mt-1 inline-flex text-[10px] font-extrabold text-[#607a2b] underline underline-offset-2">
                                Write a review
                              </Link>
                            )}
                          </div>
                          <p className="text-xs font-bold">৳{(item.price * item.quantity).toLocaleString("en-US")}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-2xl bg-[#f7f8f4] p-4 sm:p-5">
                  <h3 className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#747a70]">Delivery details</h3>
                  <p className="mt-3 text-sm font-extrabold">{order.customer.name}</p>
                  <p className="mt-1 text-xs text-[#555b52]">{order.customer.phone}</p>
                  <p className="mt-2 text-xs leading-5 text-[#555b52]">
                    {order.customer.address}, {order.customer.area}, {order.customer.district}, {order.customer.division}
                  </p>
                  <div className="mt-4 border-t border-[#e4e7df] pt-4">
                    <div className="flex justify-between gap-3 text-xs">
                      <span className="text-muted">Payment method</span>
                      <span className="text-right font-bold">
                        {order.payment.method === "cash-on-delivery" && order.payment.advanceMethod
                          ? `Cash on delivery · ${paymentLabels[order.payment.advanceMethod]} delivery fee`
                          : paymentLabels[order.payment.method]}
                      </span>
                    </div>
                    {order.payment.transactionId && (
                      <div className="mt-2 flex justify-between gap-3 text-xs">
                        <span className="text-muted">Transaction ID</span>
                        <span className="max-w-[60%] break-all text-right font-bold">{order.payment.transactionId}</span>
                      </div>
                    )}
                    <div className="mt-4 space-y-2 border-t border-[#e4e7df] pt-3 text-xs">
                      <div className="flex justify-between gap-3">
                        <span className="text-muted">Products</span>
                        <span className="font-bold">৳{order.subtotal.toLocaleString("en-US")}</span>
                      </div>
                      <div className="flex justify-between gap-3">
                        <span className="text-muted">Delivery fee</span>
                        <span className="font-bold">৳{(order.deliveryFee ?? 0).toLocaleString("en-US")}</span>
                      </div>
                      <div className="flex justify-between gap-3 border-t border-[#e4e7df] pt-2 text-sm">
                        <span className="font-bold">Order total</span>
                        <span className="font-extrabold">৳{(order.subtotal + (order.deliveryFee ?? 0)).toLocaleString("en-US")}</span>
                      </div>
                      <div className="flex justify-between gap-3">
                        <span className="text-muted">Paid upfront</span>
                        <span className="font-bold">৳{order.payment.amountPaidUpfront.toLocaleString("en-US")}</span>
                      </div>
                      {order.payment.method === "cash-on-delivery" && (
                        <div className="flex justify-between gap-3">
                          <span className="text-muted">Cash on delivery</span>
                          <span className="font-bold">৳{order.subtotal.toLocaleString("en-US")}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  {order.payment.proofDataUrl && (
                    <details className="mt-4">
                      <summary className="cursor-pointer text-xs font-bold text-[#5b742b]">
                        {order.payment.method === "cash-on-delivery" ? "View delivery fee screenshot" : "View payment screenshot"}
                      </summary>
                      <ImagePreview
                        src={order.payment.proofDataUrl}
                        alt="Payment screenshot"
                        width={560}
                        height={420}
                        className="mt-3 block h-56 max-h-56 w-full overflow-hidden rounded-xl"
                        imageClassName="max-h-56 w-full object-contain"
                      />
                    </details>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <p className="mt-8 text-center text-[11px] text-muted">
        Store manager demo: <Link href="/manage-orders" className="font-bold underline underline-offset-2">update order statuses</Link>
      </p>
    </div>
  );
}
