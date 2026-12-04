import type { Metadata } from "next";
import { AdminTransactionsClient } from "@/components/dashboard/admin/AdminTransactionsClient";

export const metadata: Metadata = {
  title: "Platform Transactions",
};

export default function AdminTransactionsPage() {
  return <AdminTransactionsClient />;
}

