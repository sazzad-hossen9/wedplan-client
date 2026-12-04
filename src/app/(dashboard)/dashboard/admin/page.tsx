import type { Metadata } from "next";
import { AdminOverviewClient } from "@/components/dashboard/admin/AdminOverviewClient";

export const metadata: Metadata = {
  title: "Admin Dashboard",
};

export default function AdminOverviewPage() {
  return <AdminOverviewClient />;
}

