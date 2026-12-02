import type { Metadata } from "next";
import OrdersExperience from "./OrdersExperience";

export const metadata: Metadata = {
  title: "My orders | Kit&Craft",
  description: "Follow your Kit&Craft orders and delivery progress.",
};

export default function OrdersPage() {
  return <OrdersExperience />;
}
