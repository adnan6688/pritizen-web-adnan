
"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { useStore } from "@/app/context/StoreContext";
import type { PaymentMethod } from "@/app/types/commerce";
import { compressImageFile } from "@/app/utils/compressImage";
import {
  getAmountPaidUpfront,
  getDeliveryFee,
} from "@/app/utils/orderPricing";
import { formatStoreItemOptions } from "@/app/utils/productOptions";
import { useClientMounted } from "@/app/utils/useClientMounted";

// Bangladesh division and district mapping
const divisionDistricts: Record<string, string[]> = {
  Barishal: [
    "Barguna",
    "Barishal",
    "Bhola",
    "Jhalokati",
    "Patuakhali",
    "Pirojpur",
  ],

  Chattogram: [
    "Bandarban",
    "Brahmanbaria",
    "Chandpur",
    "Chattogram",
    "Cumilla",
    "Cox's Bazar",
    "Feni",
    "Khagrachhari",
    "Lakshmipur",
    "Noakhali",
    "Rangamati",
  ],

  Dhaka: [
    "Dhaka",
    "Faridpur",
    "Gazipur",
    "Gopalganj",
    "Kishoreganj",
    "Madaripur",
    "Manikganj",
    "Munshiganj",
    "Narayanganj",
    "Narsingdi",
    "Rajbari",
    "Shariatpur",
    "Tangail",
  ],

  Khulna: [
    "Bagerhat",
    "Chuadanga",
    "Jashore",
    "Jhenaidah",
    "Khulna",
    "Kushtia",
    "Magura",
    "Meherpur",
    "Narail",
    "Satkhira",
  ],

  Mymensingh: [
    "Jamalpur",
    "Mymensingh",
    "Netrokona",
    "Sherpur",
  ],

  Rajshahi: [
    "Bogura",
    "Joypurhat",
    "Naogaon",
    "Natore",
    "Chapai Nawabganj",
    "Pabna",
    "Rajshahi",
    "Sirajganj",
  ],

  Rangpur: [
    "Dinajpur",
    "Gaibandha",
    "Kurigram",
    "Lalmonirhat",
    "Nilphamari",
    "Panchagarh",
    "Rangpur",
    "Thakurgaon",
  ],

  Sylhet: [
    "Habiganj",
    "Moulvibazar",
    "Sunamganj",
    "Sylhet",
  ],
};

const divisions = Object.keys(divisionDistricts);

const paymentMethods: {
  value: PaymentMethod;
  label: string;
}[] = [
  { value: "bkash", label: "bKash" },
  { value: "nagad", label: "Nagad" },
  { value: "rocket", label: "Rocket" },
  { value: "bank-transfer", label: "Bank transfer" },
  { value: "cash-on-delivery", label: "Cash on delivery" },
];

const merchantPaymentNumber =
  process.env.NEXT_PUBLIC_MERCHANT_PAYMENT_NUMBER?.trim();

const inputClass =
  "h-12 w-full rounded-xl border border-[#e3e6dc] bg-[#fafbf8] px-4 text-sm text-[#414a37] outline-none transition-all placeholder:text-[#a0a596] hover:border-[#b7c39c] focus:border-[#84916a] focus:bg-white focus:ring-4 focus:ring-[#84916a]/10";

const labelClass =
  "mb-2 block text-sm font-bold text-[#414a37]";

export default function CheckoutExperience() {
  const router = useRouter();

  const { cart, createOrder, hydrated } = useStore();
  const mounted = useClientMounted();

  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>("bkash");

  const [deliveryFeePaymentMethod, setDeliveryFeePaymentMethod] =
    useState<Exclude<PaymentMethod, "cash-on-delivery">>("bkash");

  const [division, setDivision] = useState("");
  const [district, setDistrict] = useState("");

  const [transactionId, setTransactionId] = useState("");
  const [proofDataUrl, setProofDataUrl] = useState("");
  const [proofFileName, setProofFileName] = useState("");
  const [proofError, setProofError] = useState("");

  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const subtotal = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const isCashOnDelivery =
    paymentMethod === "cash-on-delivery";

  const availableDistricts = division
    ? divisionDistricts[division] ?? []
    : [];

  const deliveryFee = district
    ? getDeliveryFee(district)
    : 0;

  const orderTotal = subtotal + deliveryFee;

  const upfrontAmount = getAmountPaidUpfront(
    subtotal,
    deliveryFee,
    paymentMethod
  );

  const proofPaymentMethod = isCashOnDelivery
    ? deliveryFeePaymentMethod
    : paymentMethod;

  // Reset payment proof
  const resetPaymentProof = () => {
    setTransactionId("");
    setProofDataUrl("");
    setProofFileName("");
    setProofError("");
  };

  // Division change
  const handleDivisionChange = (
    event: ChangeEvent<HTMLSelectElement>
  ) => {
    const selectedDivision = event.target.value;

    setDivision(selectedDivision);

    // Previous district will be cleared
    setDistrict("");

    resetPaymentProof();
    setSubmitError("");
  };

  // District change
  const handleDistrictChange = (
    event: ChangeEvent<HTMLSelectElement>
  ) => {
    setDistrict(event.target.value);

    resetPaymentProof();
    setSubmitError("");
  };

  // Payment method change
  const handlePaymentChange = (
    event: ChangeEvent<HTMLSelectElement>
  ) => {
    const method = event.target.value as PaymentMethod;

    setPaymentMethod(method);
    resetPaymentProof();
  };

  // Payment screenshot upload
  const handleProofChange = async (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const input = event.currentTarget;
    const file = input.files?.[0];

    setProofError("");
    setProofDataUrl("");
    setProofFileName("");

    if (!file) return;

    input.value = "";

    if (!file.type.startsWith("image/")) {
      setProofError("Please choose an image file.");
      return;
    }

    if (file.size > 8 * 1024 * 1024) {
      setProofError("Choose a screenshot smaller than 8 MB.");
      return;
    }

    try {
      const imageData = await compressImageFile(file, {
        maxDataUrlLength: 900_000,
      });

      setProofDataUrl(imageData);
      setProofFileName(file.name);
    } catch (error) {
      setProofError(
        error instanceof Error
          ? error.message
          : "The screenshot could not be prepared."
      );
    }
  };

  // Submit checkout
  const submitOrder = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setSubmitError("");

    if (submitting) return;

    if (!division || !divisionDistricts[division]) {
      setSubmitError("Please select a valid division.");
      return;
    }

    if (!district || !availableDistricts.includes(district)) {
      setSubmitError("Please select a district.");
      return;
    }

    if (!proofDataUrl) {
      setProofError(
        "Add a screenshot of your advance payment to continue."
      );
      return;
    }

    if (!transactionId.trim()) {
      setProofError(
        "Enter the transaction ID for your advance payment."
      );
      return;
    }

    const formData = new FormData(event.currentTarget);

    setSubmitting(true);

    try {
      const orderData = {
        customer: {
          name: String(formData.get("name") ?? "").trim(),
          phone: String(formData.get("phone") ?? "").trim(),
          division,
          district,
          area: String(formData.get("area") ?? "").trim(),
          address: String(formData.get("address") ?? "").trim(),
        },

        payment: {
          method: paymentMethod,
          advanceMethod: proofPaymentMethod,
          transactionId: transactionId.trim(),
          amountPaidUpfront: upfrontAmount,
          proofDataUrl,
          proofFileName,
        },

        deliveryFee,
      };

      console.log(orderData);

      // Connect createOrder here when the order storage flow is ready.
      // createOrder(orderData);

      router.push("/orders");
    } catch (error) {
      console.error(
        "Could not save this order in browser storage.",
        error
      );

      setSubmitError(
        error instanceof Error
          ? error.message
          : "This order couldn't be saved in this browser. Please try again."
      );

      setSubmitting(false);
    }
  };

  if (!mounted || !hydrated) {
    return (
      <div
        className="mx-auto max-w-7xl px-4 py-16 text-center text-sm text-[#84916a]"
        role="status"
      >
        Preparing your checkout...
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <p className="text-xs font-extrabold uppercase tracking-widest text-[#84916a]">
          Nothing to check out yet
        </p>

        <h1 className="mt-3 text-3xl font-extrabold text-[#414a37]">
          Your cart is waiting for a little something.
        </h1>

        <Link
          href="/shop"
          className="mt-6 inline-flex rounded-full bg-[#414a37] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#84916a]"
        >
          Find something lovely
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f7f2e7]">
      <div className="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="mb-8">
          <Link
            href="/cart"
            className="text-xs font-bold text-[#84916a] transition hover:text-[#414a37]"
          >
            ← Back to cart
          </Link>

          <div className="mt-6">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#84916a]/10 px-4 py-2 text-xs font-bold text-[#65754d]">
              <span className="size-2 rounded-full bg-[#84916a]" />
              Secure checkout
            </span>

            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#414a37] sm:text-4xl">
              Delivery &amp; payment
            </h1>

            <p className="mt-2 text-sm text-[#858a78]">
              Share your delivery details and complete your order.
            </p>
          </div>
        </div>

        <div className="grid items-start gap-8 lg:grid-cols-[1fr_380px]">

          {/* Checkout form */}
          <form onSubmit={submitOrder} className="space-y-6">

            {/* Customer details */}
            <section className="rounded-3xl border border-[#e8e8dc] bg-white p-5 shadow-sm sm:p-7">

              <div className="flex items-center gap-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#edf2e4] text-sm font-extrabold text-[#71834f]">
                  01
                </span>

                <div>
                  <h2 className="text-lg font-extrabold text-[#414a37]">
                    Delivery information
                  </h2>

                  <p className="mt-1 text-xs text-[#929789]">
                    Where should we deliver your order?
                  </p>
                </div>
              </div>

              <div className="mt-7 grid gap-5 sm:grid-cols-2">

                {/* Customer name */}
                <label className="block sm:col-span-2">
                  <span className={labelClass}>
                    Customer name *
                  </span>

                  <input
                    required
                    name="name"
                    autoComplete="name"
                    maxLength={100}
                    className={inputClass}
                    placeholder="Enter your full name"
                  />
                </label>

                {/* Phone */}
                <label className="block sm:col-span-2">
                  <span className={labelClass}>
                    Phone number *
                  </span>

                  <input
                    required
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    minLength={10}
                    maxLength={15}
                    className={inputClass}
                    placeholder="01XXXXXXXXX"
                  />
                </label>

                {/* Division */}
                <label className="block">
                  <span className={labelClass}>
                    Division *
                  </span>

                  <select
                    required
                    name="division"
                    value={division}
                    onChange={handleDivisionChange}
                    className={inputClass}
                  >
                    <option value="" disabled>
                      Select your division
                    </option>

                    {divisions.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>

                  <span className="mt-2 block text-[11px] text-[#929789]">
                    Select your delivery division.
                  </span>
                </label>

                {/* District */}
                <label className="block">
                  <span className={labelClass}>
                    District *
                  </span>

                  <select
                    required
                    name="district"
                    value={district}
                    onChange={handleDistrictChange}
                    disabled={!division}
                    className={`${inputClass} ${
                      !division
                        ? "cursor-not-allowed opacity-50"
                        : "cursor-pointer"
                    }`}
                  >
                    <option value="" disabled>
                      {!division
                        ? "Select division first"
                        : "Select your district"}
                    </option>

                    {availableDistricts.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>

                  <span className="mt-2 block text-[11px] text-[#929789]">
                    {division
                      ? `${availableDistricts.length} districts available`
                      : "Districts will appear after selecting division."}
                  </span>
                </label>

                {/* Area */}
                <label className="block sm:col-span-2">
                  <span className={labelClass}>
                    Area / Upazila *
                  </span>

                  <input
                    required
                    name="area"
                    maxLength={100}
                    className={inputClass}
                    placeholder="Area, thana or upazila"
                  />
                </label>

                {/* Full address */}
                <label className="block sm:col-span-2">
                  <span className={labelClass}>
                    Full delivery address *
                  </span>

                  <textarea
                    required
                    name="address"
                    minLength={8}
                    maxLength={500}
                    rows={4}
                    className="w-full resize-y rounded-xl border border-[#e3e6dc] bg-[#fafbf8] px-4 py-3 text-sm text-[#414a37] outline-none transition placeholder:text-[#a0a596] focus:border-[#84916a] focus:bg-white focus:ring-4 focus:ring-[#84916a]/10"
                    placeholder="House, road, landmark and any delivery instructions..."
                  />
                </label>
              </div>

              {/* Selected location preview */}
              {division && district && (
                <div className="mt-5 flex items-center gap-3 rounded-2xl border border-[#dfe8d2] bg-[#f5f8ef] p-4">
                  <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#84916a]/15 text-[#65754d]">
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
                      <circle cx="12" cy="10" r="2.5" />
                    </svg>
                  </div>

                  <div>
                    <p className="text-xs font-bold text-[#414a37]">
                      Delivery location selected
                    </p>

                    <p className="mt-1 text-xs text-[#788568]">
                      {district}, {division}, Bangladesh
                    </p>
                  </div>
                </div>
              )}
            </section>

            {/* Payment section */}
            <section className="rounded-3xl border border-[#e8e8dc] bg-white p-5 shadow-sm sm:p-7">

              <div className="flex items-center gap-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#edf2e4] text-sm font-extrabold text-[#71834f]">
                  02
                </span>

                <div>
                  <h2 className="text-lg font-extrabold text-[#414a37]">
                    Payment information
                  </h2>

                  <p className="mt-1 text-xs text-[#929789]">
                    Choose your preferred payment method.
                  </p>
                </div>
              </div>

              {/* Payment method */}
              <label className="mt-7 block">
                <span className={labelClass}>
                  Payment method *
                </span>

                <select
                  name="paymentMethod"
                  value={paymentMethod}
                  onChange={handlePaymentChange}
                  className={inputClass}
                >
                  {paymentMethods.map((method) => (
                    <option
                      key={method.value}
                      value={method.value}
                    >
                      {method.label}
                    </option>
                  ))}
                </select>
              </label>

              {/* COD payment method */}
              {isCashOnDelivery && (
                <label className="mt-5 block">
                  <span className={labelClass}>
                    Method for delivery fee *
                  </span>

                  <select
                    name="deliveryFeePaymentMethod"
                    value={deliveryFeePaymentMethod}
                    onChange={(event) => {
                      setDeliveryFeePaymentMethod(
                        event.target.value as typeof deliveryFeePaymentMethod
                      );

                      resetPaymentProof();
                    }}
                    className={inputClass}
                  >
                    {paymentMethods
                      .filter(
                        (method) =>
                          method.value !== "cash-on-delivery"
                      )
                      .map((method) => (
                        <option
                          key={method.value}
                          value={method.value}
                        >
                          {method.label}
                        </option>
                      ))}
                  </select>
                </label>
              )}

              {/* Merchant details */}
              <div className="mt-6 rounded-2xl border border-[#e1e8d5] bg-[#f5f8ef] p-5">

                <div className="flex items-center justify-between gap-3">
                  <p className="text-[10px] font-extrabold uppercase tracking-widest text-[#71834f]">
                    {isCashOnDelivery
                      ? "Pay delivery fee to"
                      : "Pay order total to"}
                  </p>

                  <span className="rounded-full bg-[#84916a]/15 px-3 py-1 text-[10px] font-bold text-[#65754d]">
                    {paymentMethods.find(
                      (method) =>
                        method.value === proofPaymentMethod
                    )?.label}
                  </span>
                </div>

                <p className="mt-3 break-all text-xl font-extrabold tracking-wide text-[#414a37]">
                  {merchantPaymentNumber ||
                    "Merchant number will be added soon"}
                </p>

                <p className="mt-2 text-xs leading-5 text-[#858a78]">
                  {merchantPaymentNumber
                    ? `Use this number for ${
                        paymentMethods.find(
                          (method) =>
                            method.value === proofPaymentMethod
                        )?.label
                      }.`
                    : "The store's verified payment number has not been configured yet. Do not send money until it is provided."}
                </p>

                <div className="mt-4 border-t border-[#dfe6d3] pt-4">
                  <p className="text-xs font-semibold text-[#788568]">
                    Amount to pay now
                  </p>

                  <p className="mt-1 text-2xl font-extrabold text-[#414a37]">
                    ৳{upfrontAmount.toLocaleString("en-US")}
                  </p>
                </div>
              </div>

              {/* Transaction ID and screenshot */}
              <div className="mt-6 grid gap-5">

                <label className="block">
                  <span className={labelClass}>
                    Transaction ID *
                  </span>

                  <input
                    required
                    name="transactionId"
                    value={transactionId}
                    onChange={(event) =>
                      setTransactionId(event.target.value)
                    }
                    maxLength={100}
                    className={inputClass}
                    placeholder="Enter your payment transaction ID"
                  />
                </label>

                <label className="block">
                  <span className={labelClass}>
                    Payment screenshot *
                  </span>

                  <input
                    key={`${paymentMethod}-${deliveryFeePaymentMethod}-${district}`}
                    type="file"
                    accept="image/*"
                    onChange={handleProofChange}
                    className="block w-full cursor-pointer rounded-xl border border-dashed border-[#cbd1c1] bg-[#fafbf8] p-3 text-xs text-[#788568] file:mr-3 file:rounded-full file:border-0 file:bg-[#eaf1dc] file:px-4 file:py-2 file:text-xs file:font-bold file:text-[#35451d]"
                  />

                  <span className="mt-2 block text-xs text-[#929789]">
                    Image only · Maximum size 8 MB.
                  </span>
                </label>
              </div>

              {/* Screenshot preview */}
              {proofDataUrl && (
                <div className="mt-5 flex items-center gap-4 rounded-2xl border border-[#e3e6dc] bg-[#fafbf8] p-3">
                  <Image
                    src={proofDataUrl}
                    alt="Payment screenshot preview"
                    width={96}
                    height={72}
                    unoptimized
                    className="h-[72px] w-24 rounded-xl object-cover"
                  />

                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-[#414a37]">
                      Screenshot uploaded
                    </p>

                    <p className="mt-1 truncate text-xs text-[#929789]">
                      {proofFileName}
                    </p>

                    <span className="mt-2 inline-block text-[10px] font-bold text-[#71834f]">
                      Ready to submit
                    </span>
                  </div>
                </div>
              )}

              {proofError && (
                <p
                  role="alert"
                  className="mt-4 rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-600"
                >
                  {proofError}
                </p>
              )}

              <p className="mt-5 rounded-xl bg-[#f7f8f4] p-4 text-xs leading-6 text-[#788568]">
                {isCashOnDelivery
                  ? "Pay the delivery fee now. The product subtotal is payable in cash when your order arrives."
                  : "This payment covers your products and delivery fee."}
              </p>
            </section>

            {/* Error message */}
            {submitError && (
              <p
                role="alert"
                className="rounded-xl border border-[#efd2cc] bg-[#fff4f1] px-4 py-3 text-sm text-[#9b3d30]"
              >
                {submitError}
              </p>
            )}

            {/* Demo notice */}
            <p className="rounded-2xl border border-[#f0dfb6] bg-[#fff9eb] px-4 py-4 text-xs leading-6 text-[#6b572e]">
              Demo checkout: your order and payment screenshot are
              saved only in this browser. No payment is processed
              and the store cannot see this order online.
            </p>

            {/* Submit button */}
            <button
              type="submit"
              disabled={submitting}
              className="flex h-14 w-full items-center justify-center gap-3 rounded-full bg-[#364438] px-6 text-sm font-extrabold text-white shadow-lg shadow-[#84916a]/20 transition hover:bg-[#364438] disabled:cursor-wait disabled:opacity-60"
            >
              {submitting
                ? "Saving your order..."
                : "Place order →"}
            </button>
          </form>

          {/* Order summary */}
          <aside className="rounded-3xl bg-[#364438] p-5 text-white shadow-xl sm:p-6 lg:sticky lg:top-24">

            <div className="flex items-center justify-between">
              <p className="text-[10px] font-extrabold uppercase tracking-widest text-[#c1d09f]">
                Your selection
              </p>

              <span className="rounded-full bg-white/10 px-3 py-1 text-[10px] font-bold text-white/70">
                {cart.length} items
              </span>
            </div>

            <h2 className="mt-3 text-xl font-extrabold">
              Order summary
            </h2>

            {/* Products */}
            <div className="mt-6 max-h-[360px] space-y-5 overflow-auto pr-1">

              {cart.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-3"
                >
                  <div className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-white/10">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-xs font-bold">
                      {item.name}
                    </p>

                    <p className="mt-1 text-[10px] text-white/55">
                      Qty {item.quantity}
                      {formatStoreItemOptions(item).length
                        ? ` · ${formatStoreItemOptions(item).join(" · ")}`
                        : ""}
                    </p>
                  </div>

                  <p className="shrink-0 text-xs font-bold">
                    ৳
                    {(
                      item.price * item.quantity
                    ).toLocaleString("en-US")}
                  </p>
                </div>
              ))}
            </div>

            {/* Delivery location */}
            {division && district && (
              <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#c1d09f]">
                  Delivery location
                </p>

                <p className="mt-2 text-sm font-bold">
                  {district}
                </p>

                <p className="mt-1 text-xs text-white/50">
                  {division}, Bangladesh
                </p>
              </div>
            )}

            {/* Pricing */}
            <div className="mt-6 space-y-4 border-t border-white/15 pt-5 text-sm">

              <div className="flex justify-between">
                <span className="text-white/60">
                  Subtotal
                </span>

                <span className="font-bold">
                  ৳{subtotal.toLocaleString("en-US")}
                </span>
              </div>

              <div className="flex justify-between gap-3">
                <span className="text-white/60">
                  Delivery fee
                  {district ? ` · ${district}` : ""}
                </span>

                <span className="font-bold">
                  {district
                    ? `৳${deliveryFee.toLocaleString("en-US")}`
                    : "Select district"}
                </span>
              </div>

              <div className="flex justify-between border-t border-white/15 pt-4">
                <span className="font-extrabold">
                  Order total
                </span>

                <span className="text-lg font-extrabold text-[#d5e5b3]">
                  ৳{orderTotal.toLocaleString("en-US")}
                </span>
              </div>

              <div className="flex justify-between text-xs">
                <span className="text-white/60">
                  Pay now
                </span>

                <span className="font-bold">
                  ৳{upfrontAmount.toLocaleString("en-US")}
                </span>
              </div>

              {isCashOnDelivery && (
                <div className="flex justify-between text-xs">
                  <span className="text-white/60">
                    Cash on delivery
                  </span>

                  <span className="font-bold">
                    ৳{subtotal.toLocaleString("en-US")}
                  </span>
                </div>
              )}
            </div>

            {/* Delivery fee information */}
            <div className="mt-6 rounded-2xl bg-white/5 p-4">
              <p className="text-xs font-bold text-[#d5e5b3]">
                Delivery information
              </p>

              <p className="mt-2 text-xs leading-6 text-white/60">
                Dhaka district ৳80
                <br />
                All other districts ৳150.
              </p>
            </div>

            <p className="mt-5 text-center text-[10px] leading-5 text-white/40">
              Thank you for shopping with Pritizen.
            </p>
          </aside>
        </div>
      </div>
    </div>
  );
}
