import type { Metadata } from "next";
import AdminExperience from "@/app/components/admin/AdminExperience";

export const metadata: Metadata = {
  title: "Store admin | Kit&Craft",
  description: "Manage the demo product catalog, customer orders and reviews.",
};

export default function AdminPage() {
  return <AdminExperience />;
}
