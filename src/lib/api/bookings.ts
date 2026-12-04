"use client";

import type { TBooking } from "@/types";
import { apiRequest } from "./client";

// Customer: submit a booking request for a wedding service
export async function createBooking(payload: {
  serviceId: string;
  eventDate: string;
  eventLocation: string;
  message: string;
}) {
  return apiRequest<TBooking>("/bookings", {
    method: "POST",
    body: payload,
  });
}

// Customer: fetch own booking requests
export async function getCustomerBookings(status?: string) {
  const query = status && status !== "all" ? `?status=${status}` : "";
  return apiRequest<TBooking[]>(`/bookings/customer${query}`);
}

// Customer: cancel a pending booking
export async function cancelBooking(bookingId: string) {
  return apiRequest<TBooking>(`/bookings/${bookingId}/cancel`, {
    method: "PATCH",
  });
}

// Vendor: fetch incoming booking requests
export async function getVendorBookings(status?: string) {
  const query = status && status !== "all" ? `?status=${status}` : "";
  return apiRequest<TBooking[]>(`/bookings/vendor${query}`);
}

// Vendor: accept or reject a pending booking request
export async function updateBookingStatus(
  bookingId: string,
  status: "accepted" | "rejected",
) {
  return apiRequest<TBooking>(`/bookings/${bookingId}/status`, {
    method: "PATCH",
    body: { status },
  });
}

