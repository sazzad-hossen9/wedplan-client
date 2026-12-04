import type { Metadata } from "next";
import { VendorSubscriptionClient } from "@/components/dashboard/vendor/VendorSubscriptionClient";

export const metadata: Metadata = {
  title: "Subscription Plans",
};

export default function VendorSubscriptionPage() {
  return <VendorSubscriptionClient />;
}

