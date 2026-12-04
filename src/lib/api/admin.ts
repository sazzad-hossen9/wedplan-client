"use client";

import type {
  TAdminUser,
  TService,
  TServiceStatus,
  TTransaction,
} from "@/types";
import { apiRequest } from "./client";

// Admin: list users with optional search & role filter
export async function getAdminUsers(search: string, role: string) {
  const params = new URLSearchParams();
  if (search.trim()) params.set("search", search.trim());
  if (role !== "all") params.set("role", role);
  const query = params.toString();
  return apiRequest<TAdminUser[]>(`/admin/users${query ? `?${query}` : ""}`);
}

// Admin: fetch single user details & stats
export async function getAdminUserById(userId: string) {
  return apiRequest<TAdminUser>(`/admin/users/${userId}`);
}

// Admin: block or unblock a user
export async function toggleUserBlock(userId: string, isBlocked: boolean) {
  return apiRequest<TAdminUser>(`/admin/users/${userId}/block`, {
    method: "PATCH",
    body: { isBlocked },
  });
}

// Admin: list all services for moderation
export async function getAdminServices(
  search: string,
  category: string,
  status: string,
) {
  const params = new URLSearchParams();
  if (search.trim()) params.set("search", search.trim());
  if (category !== "all") params.set("category", category);
  if (status !== "all") params.set("status", status);
  const query = params.toString();
  return apiRequest<TService[]>(`/admin/services${query ? `?${query}` : ""}`);
}

// Admin: approve or reject a service
export async function updateAdminServiceStatus(
  serviceId: string,
  status: TServiceStatus,
) {
  return apiRequest<TService>(`/admin/services/${serviceId}/status`, {
    method: "PATCH",
    body: { status },
  });
}

// Admin: permanently delete a service
export async function deleteAdminService(serviceId: string) {
  return apiRequest<{ id: string }>(`/admin/services/${serviceId}`, {
    method: "DELETE",
  });
}

// Admin: fetch read-only Stripe subscription transactions
export async function getAdminTransactions(search: string, status: string) {
  const params = new URLSearchParams();
  if (search.trim()) params.set("search", search.trim());
  if (status !== "all") params.set("status", status);
  const query = params.toString();
  return apiRequest<TTransaction[]>(
    `/admin/transactions${query ? `?${query}` : ""}`,
  );
}

