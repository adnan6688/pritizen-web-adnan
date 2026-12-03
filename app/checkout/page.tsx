import type { Metadata } from "next";
import CheckoutExperience from "./CheckoutExperience";

export const metadata: Metadata = {
  title: "Checkout | Pritizen",
  description: "Enter your delivery details and payment information.",
};

export default function CheckoutPage() {
  return <CheckoutExperience />;
}
