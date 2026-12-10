"use client";

import { useState } from "react";
import { useStore } from "@/app/context/StoreContext";
import type { CustomerReview } from "@/app/types/commerce";

const moderationLabels: Record<CustomerReview["moderationStatus"] | "all", string> = {
  all: "All reviews",
  pending: "Awaiting approval",
  approved: "Approved",
  rejected: "Rejected",
};

export default function AdminReviewsPanel() {
  const { products, reviews, updateReviewModeration } = useStore();
  const [filter, setFilter] = useState<CustomerReview["moderationStatus"] | "all">("pending");
  const [notice, setNotice] = useState("");
  const visibleReviews = reviews
    .filter((review) => filter === "all" || review.moderationStatus === filter)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const moderate = (reviewId: string, status: CustomerReview["moderationStatus"]) => {
    try {
      const updated = updateReviewModeration(reviewId, status);
      setNotice(updated ? `Review ${status}.` : "Review could not be found.");
    } catch (error) {
      console.error("Could not save review moderation.", error);
      setNotice("Review moderation could not be saved in this browser.");
    }
  };

  return (
    <section>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold">Customer reviews</h2>
          <p className="mt-1 text-sm text-muted">Only approved reviews appear on product pages.</p>
        </div>
        <select value={filter} onChange={(event) => setFilter(event.target.value as typeof filter)} className="h-10 rounded-xl border border-border bg-white px-3 text-sm font-bold">
          {Object.entries(moderationLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </div>

      {notice && <p role="status" className="mb-4 text-sm font-bold text-[#607a2b]">{notice}</p>}
      <div className="space-y-3">
        {visibleReviews.map((review) => {
          const product = products.find((item) => item.id === review.productId);
          return (
            <article key={review.id} className="rounded-2xl border border-border bg-white p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-extrabold uppercase tracking-[0.14em] text-[#7e9d38]">{product?.name ?? "Removed product"}</p>
                  <h3 className="mt-1 text-sm font-extrabold">{review.customerName}</h3>
                  <p className="mt-1 text-sm text-muted">
                    Order {review.orderId} · {new Date(review.createdAt).toLocaleDateString("en-BD", { dateStyle: "medium" })}
                  </p>
                </div>
                <div className="text-right">
                  <p aria-label={`${review.rating} out of 5 stars`} className="tracking-normalst text-[#dfa927]">
                    {"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}
                  </p>
                  <span className={`mt-1 inline-flex rounded-full px-2.5 py-1 text-sm font-extrabold ${
                    review.moderationStatus === "approved" ? "bg-[#eaf1dc] text-[#506b20]"
                      : review.moderationStatus === "rejected" ? "bg-[#fde8e7] text-[#b42318]"
                        : "bg-[#fff4dd] text-[#8a5a00]"
                  }`}>
                    {moderationLabels[review.moderationStatus]}
                  </span>
                </div>
              </div>
              <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-[#555b52]">{review.message}</p>
              <div className="mt-4 flex flex-wrap gap-2 border-t border-[#eff0eb] pt-3">
                {review.moderationStatus !== "approved" && (
                  <button type="button" onClick={() => moderate(review.id, "approved")} className="rounded-full bg-[#1b211a] px-4 py-2 text-sm font-extrabold text-white hover:bg-primary hover:text-[#1b211a]">
                    Approve
                  </button>
                )}
                {review.moderationStatus !== "rejected" && (
                  <button type="button" onClick={() => moderate(review.id, "rejected")} className="rounded-full border border-[#efd2cc] px-4 py-2 text-sm font-extrabold text-[#a94336] hover:bg-[#fff4f1]">
                    Reject
                  </button>
                )}
                {review.moderationStatus !== "pending" && (
                  <button type="button" onClick={() => moderate(review.id, "pending")} className="rounded-full border border-border px-4 py-2 text-sm font-extrabold text-muted hover:border-primary">
                    Return to pending
                  </button>
                )}
              </div>
            </article>
          );
        })}
        {visibleReviews.length === 0 && <p className="rounded-2xl border border-dashed border-border bg-white p-10 text-center text-sm text-muted">No reviews in this queue.</p>}
      </div>
    </section>
  );
}
