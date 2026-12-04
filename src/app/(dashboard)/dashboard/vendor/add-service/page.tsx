import type { Metadata } from "next";
import { AddServiceClient } from "@/components/dashboard/vendor/AddServiceClient";

export const metadata: Metadata = {
  title: "Add Service",
};

export default function VendorAddServicePage() {
  return <AddServiceClient />;
}

