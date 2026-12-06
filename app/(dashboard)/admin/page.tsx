import { Suspense } from "react";
import type { Metadata } from "next";
import AdminExperience from "@/app/components/admin/AdminExperience";
import { isAdminSection } from "@/app/components/admin/types";

export const metadata: Metadata = {
  title: "Store admin | Pritizen",
  description: "Manage the demo product catalog, customer orders and reviews.",
};

export default function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-muted" role="status">Loading admin panel…</p>}>
      <AdminPageContent searchParams={searchParams} />
    </Suspense>
  );
}

async function AdminPageContent({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const sectionParam = (await searchParams).section;
  const section = Array.isArray(sectionParam) ? sectionParam[0] : sectionParam;

  return <AdminExperience initialSection={isAdminSection(section) ? section : "overview"} />;
}
