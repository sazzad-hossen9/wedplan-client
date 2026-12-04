import type { Metadata } from "next";
import { AdminUsersClient } from "@/components/dashboard/admin/AdminUsersClient";

export const metadata: Metadata = {
  title: "Manage Users",
};

export default function AdminUsersPage() {
  return <AdminUsersClient />;
}

