import type { Metadata } from "next";
import { VendorBookingsClient } from "@/components/dashboard/vendor/VendorBookingsClient";

export const metadata: Metadata = {
  title: "Booking Requests",
};

export default function VendorBookingsPage() {
  return <VendorBookingsClient />;
}

