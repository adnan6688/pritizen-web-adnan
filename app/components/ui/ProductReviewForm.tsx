"use client";

import { useState, type FormEvent } from "react";
import { useStore } from "@/app/context/StoreContext";
import type { CustomerOrder } from "@/app/types/commerce";

export default function ProductReviewForm({
  order,
  productId,
}: {
  order: CustomerOrder;
  productId: string;
}) {
  const { addReview } = useStore();
  const [rating, setRating] = useState(5);
  const [notice, setNotice] = useState("");

  const submitReview = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const customerName = String(formData.get("customerName") ?? "").trim();
    const message = String(formData.get("message") ?? "").trim();

    try {
      addReview({ productId, orderId: order.id, customerName, message, rating });
      setNotice("Your review was sent to the store for approval.");
    } catch (error) {
      console.error("Could not submit product review.", error);
      setNotice(error instanceof Error ? error.message : "The review could not be submitted.");
    }
  };

  return (
    <form onSubmit={submitReview} className="rounded-3xl border border-border bg-white p-5 sm:p-6">
      <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#7e9d38]">Order {order.id}</p>
      <h3 className="mt-2 text-base font-extrabold">How did you like it?</h3>
      <p className="mt-1 text-xs leading-5 text-muted">
        Your order has been handed over. Your review will appear after store approval.
      </p>

      <label className="mt-5 block">
        <span className="mb-2 block text-sm font-bold">Customer name</span>
        <input
          required
          name="customerName"
          defaultValue={order.customer.name}
          maxLength={70}
          className="h-11 w-full rounded-xl border border-border px-3 text-sm outline-none focus:border-primary focus:ring-4 focus:ring-primary/15"
        />
      </label>

      <fieldset className="mt-4">
        <legend className="text-sm font-bold">Your rating</legend>
        <div className="mt-1 flex gap-1" role="group" aria-label="Choose a rating">
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setRating(value)}
              aria-label={`${value} ${value === 1 ? "star" : "stars"}`}
              aria-pressed={rating === value}
              className={`text-2xl transition ${value <= rating ? "text-[#dfa927]" : "text-[#d6d9d0]"} hover:scale-110`}
            >
              ★
            </button>
          ))}
        </div>
      </fieldset>

      <label className="mt-4 block">
        <span className="mb-2 block text-sm font-bold">Your review</span>
        <textarea
          required
          name="message"
          minLength={5}
          maxLength={1000}
          rows={4}
          className="w-full resize-y rounded-xl border border-border px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-4 focus:ring-primary/15"
          placeholder="Share a little about your experience..."
        />
      </label>

      {notice && <p role="status" className="mt-3 text-xs font-semibold text-[#607a2b]">{notice}</p>}
      <button type="submit" className="mt-4 rounded-full bg-[#1b211a] px-5 py-3 text-sm font-bold text-white transition hover:bg-primary hover:text-[#1b211a]">
        Submit review
      </button>
    </form>
  );
}
