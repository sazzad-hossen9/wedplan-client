import type { Metadata } from "next";
import { AdminServicesClient } from "@/components/dashboard/admin/AdminServicesClient";

export const metadata: Metadata = {
  title: "Manage Services",
};

export default function AdminServicesPage() {
  return <AdminServicesClient />;
}

