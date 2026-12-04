import type { Metadata } from "next";
import { CustomerBookingsClient } from "@/components/dashboard/customer/CustomerBookingsClient";

export const metadata: Metadata = {
  title: "My Bookings",
};

export default function CustomerBookingsPage() {
  return <CustomerBookingsClient />;
}

