"use client";

import type { TTestimonial } from "@/types";
import { apiRequest } from "./client";

// Public: load all testimonials from MongoDB
export async function getTestimonials() {
  return apiRequest<TTestimonial[]>("/testimonials", {
    requireAuth: false,
  });
}

// Logged-in user: post a new rating & review
export async function createTestimonial(payload: {
  rating: number;
  quote: string;
  roleLabel?: string;
}) {
  return apiRequest<TTestimonial>("/testimonials", {
    method: "POST",
    body: payload,
  });
}

