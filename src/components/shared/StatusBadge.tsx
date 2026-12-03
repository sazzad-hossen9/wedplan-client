import { Crown } from "lucide-react";

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-amber-50 text-amber-800 border-amber-200",
  accepted: "bg-emerald-50 text-emerald-800 border-emerald-200",
  approved: "bg-emerald-50 text-emerald-800 border-emerald-200",
  paid: "bg-emerald-50 text-emerald-800 border-emerald-200",
  active: "bg-emerald-50 text-emerald-800 border-emerald-200",
  rejected: "bg-red-50 text-red-800 border-red-200",
  failed: "bg-red-50 text-red-800 border-red-200",
  blocked: "bg-red-50 text-red-800 border-red-200",
  cancelled: "bg-stone-100 text-stone-600 border-stone-200",
  paused: "bg-stone-100 text-stone-600 border-stone-200",
  inactive: "bg-stone-100 text-stone-600 border-stone-200",
};

export function StatusBadge({
  status,
  label,
}: {
  status: string;
  label?: string;
}) {
  const key = status.toLowerCase();
  const style =
    STATUS_STYLES[key] || "bg-stone-100 text-stone-700 border-stone-200";
  const text = label || key.charAt(0).toUpperCase() + key.slice(1);

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${style}`}
    >
      {text}
    </span>
  );
}

export function PremiumBadge({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-[#C8A96A]/20 border border-[#C8A96A]/50 px-2.5 py-0.5 text-xs font-semibold text-[#7A5E24]">
      <Crown className="size-3 text-[#B68E3F]" aria-hidden="true" />
      {compact ? "Premium" : "Premium Vendor"}
    </span>
  );
}
