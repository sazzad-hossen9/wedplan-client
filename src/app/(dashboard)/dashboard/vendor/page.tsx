import type { Metadata } from "next";
import { VendorOverviewClient } from "@/components/dashboard/vendor/VendorOverviewClient";

export const metadata: Metadata = {
  title: "Vendor Dashboard",
};

export default function VendorOverviewPage() {
  return <VendorOverviewClient />;
}

