"use client";

import type { TPaymentSessionStatus, TSubscriptionInfo } from "@/types";
import { apiRequest } from "./client";

// Vendor: start Stripe Checkout for Premium subscription
export async function createCheckoutSession() {
  return apiRequest<{ sessionId: string; url: string }>(
    "/payments/create-checkout-session",
    { method: "POST" },
  );
}

// Vendor: load current plan and billing history
export async function getMySubscription() {
  return apiRequest<TSubscriptionInfo>("/payments/subscription");
}

// Vendor: check if Stripe webhook has confirmed a checkout session
export async function getPaymentSessionStatus(sessionId: string) {
  return apiRequest<TPaymentSessionStatus>(
    `/payments/session/${encodeURIComponent(sessionId)}`,
  );
}

// Vendor: cancel active Stripe subscription at end of billing period
export async function cancelSubscription() {
  return apiRequest("/payments/cancel-subscription", {
    method: "POST",
  });
}

