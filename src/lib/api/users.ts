"use client";

import type {
  TAdminStats,
  TCustomerStats,
  TUserProfile,
  TVendorStats,
} from "@/types";
import { apiRequest } from "./client";

// Get logged-in user's live profile
export async function getMyProfile() {
  return apiRequest<TUserProfile>("/users/me");
}

// Update logged-in user's profile fields
export async function updateMyProfile(payload: {
  name: string;
  image: string | null;
  businessName?: string;
}) {
  return apiRequest<TUserProfile>("/users/me", {
    method: "PATCH",
    body: payload,
  });
}

// Dashboard stats by role
export async function getCustomerStats() {
  return apiRequest<TCustomerStats>("/stats/customer");
}

export async function getVendorStats() {
  return apiRequest<TVendorStats>("/stats/vendor");
}

export async function getAdminStats() {
  return apiRequest<TAdminStats>("/stats/admin");
}

