import type { Metadata } from "next";
import { VendorServicesClient } from "@/components/dashboard/vendor/VendorServicesClient";

export const metadata: Metadata = {
  title: "My Services",
};

export default function VendorServicesPage() {
  return <VendorServicesClient />;
}

