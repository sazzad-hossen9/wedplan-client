"use client";

import { authClient } from "@/lib/auth-client";
import type { ApiResponse } from "@/types";
import { API_BASE_URL } from "./config";

export class ApiClientError extends Error {
  status: number;
  details?: unknown;

  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.details = details;
  }
}

export async function getClientJwtToken(): Promise<string | null> {
  try {
    const result = await authClient.token();
    if (result?.data?.token) {
      return result.data.token;
    }
    return null;
  } catch {
    return null;
  }
}

interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  requireAuth?: boolean;
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<ApiResponse<T>> {
  const { method = "GET", body, requireAuth = true } = options;
  const headers: Record<string, string> = {};

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  if (requireAuth) {
    const token = await getClientJwtToken();
    if (!token) {
      throw new ApiClientError(401, "Please sign in to continue.");
    }
    headers["Authorization"] = `Bearer ${token}`;
  } else {
    const token = await getClientJwtToken();
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
  }

  const url = path.startsWith("http")
    ? path
    : `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;

  let res: Response;
  try {
    res = await fetch(url, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      credentials: "include",
      cache: "no-store",
    });
  } catch {
    throw new ApiClientError(
      0,
      "Unable to reach the WedPlan server. Please check your connection.",
    );
  }

  const payload = (await res.json().catch(() => null)) as
    | (ApiResponse<T> & { details?: unknown })
    | null;

  if (!res.ok || !payload?.success) {
    throw new ApiClientError(
      res.status,
      payload?.message || `Request failed with status ${res.status}`,
      payload?.details,
    );
  }

  return payload;
}

export async function uploadImageFile(file: File): Promise<string> {
  const formData = new FormData();
  formData.append("image", file);

  const res = await fetch("/api/upload", {
    method: "POST",
    body: formData,
  });

  const payload = (await res.json().catch(() => null)) as
    | { success?: boolean; message?: string; data?: { url?: string } }
    | null;

  if (!res.ok || !payload?.success || !payload?.data?.url) {
    throw new Error(
      payload?.message || "Failed to upload image. Please try again.",
    );
  }

  return payload.data.url;
}

