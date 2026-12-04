import type { Metadata } from "next";
import { CustomerOverviewClient } from "@/components/dashboard/customer/CustomerOverviewClient";

export const metadata: Metadata = {
  title: "Customer Dashboard",
};

export default function CustomerOverviewPage() {
  return <CustomerOverviewClient />;
}

