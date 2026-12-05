import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getDashboardPathForRole } from "@/lib/constants";
import type { ApiResponse, ServiceItem, TTestimonial, UserRole } from "@/types";
import { API_BASE_URL } from "./config";

export async function getServerSession() {
  const reqHeaders = await headers();
  try {
    return await auth.api.getSession({
      headers: reqHeaders,
    });
  } catch (err) {
    console.error("[getServerSession] Direct auth check failed, trying fallback:", err);
    // Fallback via our own Better Auth route handler in case a serverless MongoClient topology closed
    const cookie = reqHeaders.get("cookie");
    if (!cookie) return null;

    const host = reqHeaders.get("x-forwarded-host") || reqHeaders.get("host");
    const proto = reqHeaders.get("x-forwarded-proto") || "https";
    const origin =
      process.env.BETTER_AUTH_URL?.replace(/\/+$/, "") ||
      (host ? `${proto}://${host}` : "");
    if (!origin) return null;

    try {
      const res = await fetch(`${origin}/api/auth/get-session`, {
        headers: { cookie },
        cache: "no-store",
      });
      if (!res.ok) return null;
      const data = await res.json();
      return data?.user ? data : null;
    } catch {
      return null;
    }
  }
}

export async function getServerJwtToken(): Promise<string | null> {
  try {
    const result = await auth.api.getToken({
      headers: await headers(),
    });
    return result?.token ?? null;
  } catch {
    return null;
  }
}

export async function requireAuthenticatedUser(redirectTo?: string) {
  const session = await getServerSession();
  if (!session?.user) {
    const target = redirectTo
      ? `/sign-in?redirect=${encodeURIComponent(redirectTo)}`
      : "/sign-in";
    redirect(target);
  }
  return session;
}

export async function requireRoleAccess(allowedRole: UserRole) {
  const session = await requireAuthenticatedUser(`/dashboard/${allowedRole}`);
  const userRole = (session.user.role || "customer") as UserRole;
  if (userRole !== allowedRole) {
    redirect(getDashboardPathForRole(userRole));
  }
  return session;
}

export async function fetchPublicServices(
  params?: Record<string, string | number | undefined>,
): Promise<{
  services: ServiceItem[];
  total: number;
  page: number;
  totalPages: number;
}> {
  try {
    const searchParams = new URLSearchParams();
    if (params) {
      for (const [k, v] of Object.entries(params)) {
        if (v !== undefined && v !== "") {
          searchParams.set(k, String(v));
        }
      }
    }
    const qs = searchParams.toString();
    const res = await fetch(`${API_BASE_URL}/services${qs ? `?${qs}` : ""}`, {
      cache: "no-store",
    });
    if (!res.ok) {
      return { services: [], total: 0, page: 1, totalPages: 1 };
    }
    const json = (await res.json()) as ApiResponse<ServiceItem[]>;
    return {
      services: json.data || [],
      total: json.meta?.total ?? json.data?.length ?? 0,
      page: json.meta?.page ?? 1,
      totalPages: json.meta?.totalPages ?? 1,
    };
  } catch {
    return { services: [], total: 0, page: 1, totalPages: 1 };
  }
}

export async function fetchCategoryCounts(): Promise<
  Array<{ name: string; count: number }>
> {
  try {
    const res = await fetch(`${API_BASE_URL}/services/categories`, {
      cache: "no-store",
    });
    if (!res.ok) return [];
    const json = (await res.json()) as ApiResponse<
      Array<{ name: string; count: number }>
    >;
    return json.data || [];
  } catch {
    return [];
  }
}

export async function fetchPublicTestimonials(): Promise<TTestimonial[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/testimonials`, {
      cache: "no-store",
    });
    if (!res.ok) return [];
    const json = (await res.json()) as ApiResponse<TTestimonial[]>;
    return json.data || [];
  } catch {
    return [];
  }
}

