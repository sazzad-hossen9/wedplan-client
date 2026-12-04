"use client";

import type { TService } from "@/types";
import { apiRequest } from "./client";

// Get a single service by ID (requires login on service details page)
export async function getServiceById(serviceId: string) {
  return apiRequest<TService>(`/services/${serviceId}`, {
    requireAuth: true,
  });
}

// Vendor: fetch own wedding services (optional status filter)
export async function getMyServices(status?: string) {
  const query = status && status !== "all" ? `?status=${status}` : "";
  return apiRequest<TService[]>(`/services/mine${query}`);
}

// Vendor: create a new wedding service
export async function createService(payload: {
  serviceName: string;
  category: string;
  description: string;
  price: number;
  location: string;
  images: string[];
}) {
  return apiRequest<TService>("/services", {
    method: "POST",
    body: payload,
  });
}

// Vendor: edit an existing service
export async function updateService(
  serviceId: string,
  payload: {
    serviceName: string;
    category: string;
    description: string;
    price: number;
    location: string;
    images: string[];
  },
) {
  return apiRequest<TService>(`/services/${serviceId}`, {
    method: "PATCH",
    body: payload,
  });
}

// Vendor: toggle active/paused availability for a service
export async function toggleServiceAvailability(
  serviceId: string,
  isActive: boolean,
) {
  return apiRequest<TService>(`/services/${serviceId}/availability`, {
    method: "PATCH",
    body: { isActive },
  });
}

// Vendor: delete a service
export async function deleteService(serviceId: string) {
  return apiRequest<{ id: string }>(`/services/${serviceId}`, {
    method: "DELETE",
  });
}

