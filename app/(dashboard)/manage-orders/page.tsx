import type { Metadata } from "next";
import ManageOrdersExperience from "./ManageOrdersExperience";

export const metadata: Metadata = {
  title: "Manage orders | Pritizen",
  description: "Review demo orders and update their status.",
};

export default function ManageOrdersPage() {
  return <ManageOrdersExperience />;
}
