import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  hint?: string;
  accent?: "olive" | "amber" | "emerald" | "red" | "gold";
}

const ACCENT_MAP = {
  olive: "bg-[#EEF1E1] text-[#4F5D2A]",
  amber: "bg-amber-50 text-amber-700",
  emerald: "bg-emerald-50 text-emerald-700",
  red: "bg-red-50 text-red-700",
  gold: "bg-[#C8A96A]/20 text-[#7A5E24]",
};

export function StatCard({
  label,
  value,
  icon: Icon,
  hint,
  accent = "olive",
}: StatCardProps) {
  return (
    <div className="rounded-2xl border border-[#E3E5D3] bg-white p-5 shadow-xs">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-[#6B6F5E]">{label}</p>
          <p className="mt-2 font-serif text-2xl font-semibold text-[#2B2F1E] sm:text-3xl">
            {value}
          </p>
          {hint && <p className="mt-1 text-xs text-[#6B6F5E]">{hint}</p>}
        </div>
        <div
          className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${ACCENT_MAP[accent]}`}
        >
          <Icon className="size-5" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}

