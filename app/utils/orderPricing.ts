import type { PaymentMethod } from "@/app/types/commerce";

export function getDeliveryFee(district: string) {
  return district.trim().toLowerCase() === "dhaka" ? 80 : 150;
}

export function getAmountPaidUpfront(
  subtotal: number,
  deliveryFee: number,
  paymentMethod: PaymentMethod,
) {
  return paymentMethod === "cash-on-delivery" ? deliveryFee : subtotal + deliveryFee;
}
