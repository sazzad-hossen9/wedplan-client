import type { ServiceCategory, UserRole } from "@/types";

export const SERVICE_CATEGORIES: Array<{
  name: ServiceCategory;
  shortDesc: string;
  image: string;
}> = [
  {
    name: "Photography & Videography",
    shortDesc: "Editorial photography & cinematic wedding films",
    image: "/images/categories/photography.jpg",
  },
  {
    name: "Wedding Venues",
    shortDesc: "Botanical gardens, estates & timeless ballrooms",
    image: "/images/categories/venues.jpg",
  },
  {
    name: "Decoration & Florist",
    shortDesc: "Organic floral arches, bouquets & tablescapes",
    image: "/images/categories/decoration.jpg",
  },
  {
    name: "Catering Services",
    shortDesc: "Bespoke multi-course dining & artisan wedding cakes",
    image: "/images/categories/catering.jpg",
  },
  {
    name: "Makeup & Styling",
    shortDesc: "Radiant bridal makeup & hair artistry",
    image: "/images/categories/makeup.jpg",
  },
  {
    name: "Wedding Fashion",
    shortDesc: "Couture bridal gowns, veils & bespoke tailoring",
    image: "/images/categories/fashion.jpg",
  },
];

export const CATEGORY_NAMES: ServiceCategory[] = SERVICE_CATEGORIES.map(
  (c) => c.name,
);

export function formatCurrency(amount: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency.toUpperCase(),
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
  }).format(amount);
}

export function formatDisplayDate(value?: string | Date | null): string {
  if (!value) return "—";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return String(value);
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export function getDashboardPathForRole(role?: string | null): string {
  switch (role) {
    case "admin":
      return "/dashboard/admin";
    case "vendor":
      return "/dashboard/vendor";
    case "customer":
    default:
      return "/dashboard/customer";
  }
}

export function validatePasswordStrength(password: string): {
  valid: boolean;
  minLength: boolean;
  hasUppercase: boolean;
  hasLowercase: boolean;
} {
  const minLength = password.length >= 6;
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  return {
    valid: minLength && hasUppercase && hasLowercase,
    minLength,
    hasUppercase,
    hasLowercase,
  };
}

export function getInitials(name?: string | null): string {
  if (!name) return "WP";
  const parts = name.trim().split(/\s+/).slice(0, 2);
  return parts.map((p) => p[0]?.toUpperCase() || "").join("") || "WP";
}
