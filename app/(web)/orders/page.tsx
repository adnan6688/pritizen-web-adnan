import type { Metadata } from "next";
import OrdersExperience from "./OrdersExperience";

export const metadata: Metadata = {
  title: "My orders | Pritizen",
  description: "Follow your Pritizen orders and delivery progress.",
};

export default function OrdersPage() {
  return <OrdersExperience />;
}
