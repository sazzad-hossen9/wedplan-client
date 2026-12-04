import type { Metadata } from "next";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { BrowseServicesClient } from "@/components/services/BrowseServicesClient";

export const metadata: Metadata = {
  title: "Browse Wedding Services",
  description:
    "Search and filter approved wedding venues, photography, florals, catering, makeup, and bridal fashion services on WedPlan.",
};

function BrowseFallback() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Skeleton className="h-24 w-full rounded-2xl bg-[#EEF1E1]" />
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-80 w-full rounded-2xl bg-[#EEF1E1]" />
        ))}
      </div>
    </div>
  );
}

export default function BrowseServicesPage() {
  return (
    <Suspense fallback={<BrowseFallback />}>
      <BrowseServicesClient />
    </Suspense>
  );
}

