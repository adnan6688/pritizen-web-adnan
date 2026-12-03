"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { useStore } from "@/app/context/StoreContext";
import type { PaymentMethod } from "@/app/types/commerce";
import { compressImageFile } from "@/app/utils/compressImage";
import { formatStoreItemOptions } from "@/app/utils/productOptions";
import { useClientMounted } from "@/app/utils/useClientMounted";

const divisions = [
  "Barishal",
  "Chattogram",
  "Dhaka",
  "Khulna",
  "Mymensingh",
  "Rajshahi",
  "Rangpur",
  "Sylhet",
];

const paymentMethods: { value: PaymentMethod; label: string }[] = [
  { value: "bkash", label: "bKash" },
  { value: "nagad", label: "Nagad" },
  { value: "rocket", label: "Rocket" },
  { value: "bank-transfer", label: "Bank transfer" },
  { value: "cash-on-delivery", label: "Cash on delivery" },
];

const merchantPaymentNumber = process.env.NEXT_PUBLIC_MERCHANT_PAYMENT_NUMBER?.trim();

export default function CheckoutExperience() {
  const router = useRouter();
  const { cart, createOrder, hydrated } = useStore();
  const mounted = useClientMounted();
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("bkash");
  const [proofDataUrl, setProofDataUrl] = useState("");
  const [proofFileName, setProofFileName] = useState("");
  const [proofError, setProofError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const subtotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);
  const isCashOnDelivery = paymentMethod === "cash-on-delivery";

  const handlePaymentChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const method = event.target.value as PaymentMethod;
    setPaymentMethod(method);
    setProofError("");
    if (method === "cash-on-delivery") {
      setProofDataUrl("");
      setProofFileName("");
    }
  };

  const handleProofChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    setProofError("");
    setProofDataUrl("");
    setProofFileName("");
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setProofError("Please choose an image file.");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setProofError("Choose a screenshot smaller than 8 MB.");
      return;
    }

    try {
      const imageData = await compressImageFile(file, { maxDataUrlLength: 900_000 });
      setProofDataUrl(imageData);
      setProofFileName(file.name);
    } catch (error) {
      setProofError(error instanceof Error ? error.message : "The screenshot could not be prepared.");
    }
  };

  const submitOrder = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError("");
    if (submitting) return;

    if (!isCashOnDelivery && !proofDataUrl) {
      setProofError("Add a screenshot of your payment to continue.");
      return;
    }

    const formData = new FormData(event.currentTarget);
    setSubmitting(true);
    try {
      createOrder({
        customer: {
          name: String(formData.get("name") ?? "").trim(),
          phone: String(formData.get("phone") ?? "").trim(),
          division: String(formData.get("division") ?? ""),
          district: String(formData.get("district") ?? "").trim(),
          area: String(formData.get("area") ?? "").trim(),
          address: String(formData.get("address") ?? "").trim(),
        },
        payment: {
          method: paymentMethod,
          transactionId: isCashOnDelivery ? "" : String(formData.get("transactionId") ?? "").trim(),
          proofDataUrl: isCashOnDelivery ? undefined : proofDataUrl,
          proofFileName: isCashOnDelivery ? undefined : proofFileName,
        },
      });
      router.push("/orders");
    } catch (error) {
      console.error("Could not save this order in browser storage.", error);
      setSubmitError(
        error instanceof Error
          ? error.message
          : "This order couldn’t be saved in this browser. Please try again.",
      );
      setSubmitting(false);
    }
  };

  if (!mounted || !hydrated) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-center text-sm text-muted" role="status">
        Preparing your checkout…
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#7e9d38]">Nothing to check out yet</p>
        <h1 className="mt-3 text-3xl font-extrabold">Your cart is waiting for a little something.</h1>
        <Link href="/shop" className="mt-6 inline-flex rounded-full bg-[#1b211a] px-5 py-3 text-sm font-bold text-white hover:bg-primary hover:text-[#1b211a]">
          Find something lovely
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <Link href="/cart" className="text-xs font-bold text-muted transition hover:text-[#1b211a]">← Back to cart</Link>
        <p className="mt-5 text-xs font-extrabold uppercase tracking-[0.2em] text-[#7e9d38]">One last step</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">Delivery &amp; payment</h1>
        <p className="mt-2 text-sm text-muted">Share where to send your order and how you’ve paid.</p>
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-[1fr_380px]">
        <form onSubmit={submitOrder} className="space-y-6">
          <section className="rounded-3xl border border-border bg-white p-5 sm:p-7">
            <div className="flex items-start gap-4">
              <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-[#edf4df] text-sm font-extrabold text-[#5b742b]">01</span>
              <div>
                <h2 className="text-lg font-extrabold">Who should we deliver to?</h2>
                <p className="mt-1 text-xs text-muted">We’ll use these details for delivery updates.</p>
              </div>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <label className="block sm:col-span-2">
                <span className="mb-2 block text-sm font-bold">Customer name</span>
                <input required name="name" autoComplete="name" maxLength={100} className="h-12 w-full rounded-xl border border-border px-4 text-sm outline-none focus:border-primary focus:ring-4 focus:ring-primary/15" placeholder="Full name" />
              </label>
              <label className="block sm:col-span-2">
                <span className="mb-2 block text-sm font-bold">Phone number <span className="text-[#b94a3b]">*</span></span>
                <input required name="phone" type="tel" autoComplete="tel" minLength={10} maxLength={15} className="h-12 w-full rounded-xl border border-border px-4 text-sm outline-none focus:border-primary focus:ring-4 focus:ring-primary/15" placeholder="01XXXXXXXXX" />
              </label>
              <label className="block">
                <span className="mb-2 block text-sm font-bold">Division</span>
                <select required name="division" defaultValue="" className="h-12 w-full rounded-xl border border-border bg-white px-3 text-sm outline-none focus:border-primary focus:ring-4 focus:ring-primary/15">
                  <option value="" disabled>Select division</option>
                  {divisions.map((division) => <option key={division} value={division}>{division}</option>)}
                </select>
              </label>
              <label className="block">
                <span className="mb-2 block text-sm font-bold">District</span>
                <input required name="district" maxLength={80} className="h-12 w-full rounded-xl border border-border px-4 text-sm outline-none focus:border-primary focus:ring-4 focus:ring-primary/15" placeholder="Your district" />
              </label>
              <label className="block sm:col-span-2">
                <span className="mb-2 block text-sm font-bold">Area / Upazila</span>
                <input required name="area" maxLength={100} className="h-12 w-full rounded-xl border border-border px-4 text-sm outline-none focus:border-primary focus:ring-4 focus:ring-primary/15" placeholder="Area, thana or upazila" />
              </label>
              <label className="block sm:col-span-2">
                <span className="mb-2 block text-sm font-bold">Full delivery address</span>
                <textarea required name="address" minLength={8} maxLength={500} rows={3} className="w-full resize-y rounded-xl border border-border px-4 py-3 text-sm outline-none focus:border-primary focus:ring-4 focus:ring-primary/15" placeholder="House, road, landmark and any delivery instructions" />
              </label>
            </div>
          </section>

          <section className="rounded-3xl border border-border bg-white p-5 sm:p-7">
            <div className="flex items-start gap-4">
              <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-[#edf4df] text-sm font-extrabold text-[#5b742b]">02</span>
              <div>
                <h2 className="text-lg font-extrabold">How would you like to pay?</h2>
                <p className="mt-1 text-xs text-muted">Select a method and add its payment details.</p>
              </div>
            </div>

            <label className="mt-6 block">
              <span className="mb-2 block text-sm font-bold">Payment method</span>
              <select name="paymentMethod" value={paymentMethod} onChange={handlePaymentChange} className="h-12 w-full rounded-xl border border-border bg-white px-3 text-sm outline-none focus:border-primary focus:ring-4 focus:ring-primary/15">
                {paymentMethods.map((method) => <option key={method.value} value={method.value}>{method.label}</option>)}
              </select>
            </label>

            {!isCashOnDelivery ? (
              <>
                <div className="mt-5 rounded-2xl border border-[#e7ebdb] bg-[#f7f9f2] p-4 sm:p-5">
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.17em] text-[#6d833b]">Send payment to</p>
                  <p className="mt-2 text-xl font-extrabold tracking-wide text-[#22271f]">
                    {merchantPaymentNumber || "Merchant number will be added soon"}
                  </p>
                  <p className="mt-1 text-xs leading-5 text-muted">
                    {merchantPaymentNumber
                      ? `Use this number for ${paymentMethods.find((method) => method.value === paymentMethod)?.label}.`
                      : "The store’s verified payment number has not been configured yet. Do not send money until it is provided."}
                  </p>
                </div>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <label className="block sm:col-span-2">
                    <span className="mb-2 block text-sm font-bold">Transaction ID</span>
                    <input required name="transactionId" maxLength={100} className="h-12 w-full rounded-xl border border-border px-4 text-sm outline-none focus:border-primary focus:ring-4 focus:ring-primary/15" placeholder="Enter the payment transaction ID" />
                  </label>
                  <label className="block sm:col-span-2">
                    <span className="mb-2 block text-sm font-bold">Payment screenshot</span>
                    <input required type="file" accept="image/*" onChange={handleProofChange} className="block w-full rounded-xl border border-dashed border-[#cbd1c1] bg-[#fafbf8] p-3 text-xs file:mr-3 file:rounded-full file:border-0 file:bg-[#eaf1dc] file:px-4 file:py-2 file:text-xs file:font-bold file:text-[#35451d]" />
                    <span className="mt-2 block text-xs text-muted">Image only · up to 8 MB. Stored in this browser for this demo.</span>
                  </label>
                </div>

                {proofDataUrl && (
                  <div className="mt-4 flex items-center gap-3 rounded-xl bg-[#f6f7f3] p-3">
                    <Image src={proofDataUrl} alt="Payment screenshot preview" width={96} height={72} unoptimized className="h-[72px] w-24 rounded-lg object-cover" />
                    <p className="min-w-0 truncate text-xs font-bold text-[#454c3f]">{proofFileName}</p>
                  </div>
                )}
                {proofError && <p role="alert" className="mt-3 text-xs font-semibold text-[#b94a3b]">{proofError}</p>}
              </>
            ) : (
              <p className="mt-5 rounded-2xl border border-[#e7ebdb] bg-[#f7f9f2] p-4 text-sm leading-6 text-[#555d4b]">
                Pay the delivery person when your order arrives. No transaction ID or screenshot is needed.
              </p>
            )}
          </section>

          {submitError && <p role="alert" className="rounded-xl border border-[#efd2cc] bg-[#fff4f1] px-4 py-3 text-sm text-[#9b3d30]">{submitError}</p>}

          <p className="rounded-2xl border border-[#f0dfb6] bg-[#fff9eb] px-4 py-3 text-xs leading-5 text-[#6b572e]">
            Demo checkout: your order and payment screenshot are saved only in this browser. No payment is processed and the store cannot see this order online.
          </p>

          <button type="submit" disabled={submitting} className="h-13 w-full rounded-full bg-primary px-6 py-3.5 text-sm font-extrabold text-[#303929] transition hover:bg-primary-hover disabled:cursor-wait disabled:opacity-60">
            {submitting ? "Saving your order…" : "Place order"}
          </button>
        </form>

        <aside className="rounded-3xl bg-[#1b211a] p-5 text-white sm:p-6 lg:sticky lg:top-24">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-primary">Your selection</p>
          <h2 className="mt-2 text-xl font-extrabold">Order summary</h2>
          <div className="mt-5 max-h-[360px] space-y-4 overflow-auto pr-1">
            {cart.map((item) => (
              <div key={item.id} className="flex items-center gap-3">
                <div className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-white/10">
                  <Image src={item.image} alt={item.name} fill sizes="56px" className="object-cover" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-xs font-bold">{item.name}</p>
                  <p className="mt-1 text-[10px] text-white/55">
                    Qty {item.quantity}{formatStoreItemOptions(item).length ? ` · ${formatStoreItemOptions(item).join(" · ")}` : ""}
                  </p>
                </div>
                <p className="shrink-0 text-xs font-bold">৳{(item.price * item.quantity).toLocaleString("en-US")}</p>
              </div>
            ))}
          </div>
          <div className="mt-5 flex justify-between border-t border-white/15 pt-4 text-sm">
            <span className="text-white/65">Subtotal</span>
            <span className="font-extrabold">৳{subtotal.toLocaleString("en-US")}</span>
          </div>
          <p className="mt-3 text-[11px] leading-5 text-white/50">Delivery charges are confirmed by the store after your order.</p>
        </aside>
      </div>
    </div>
  );
}
