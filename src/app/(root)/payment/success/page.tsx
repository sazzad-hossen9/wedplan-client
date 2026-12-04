import type { Metadata } from "next";
import { Suspense } from "react";
import { requireAuthenticatedUser } from "@/lib/api/server";
import { Skeleton } from "@/components/ui/skeleton";
import { PaymentSuccessClient } from "@/components/payments/PaymentSuccessClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Payment Success",
};

export default async function PaymentSuccessPage() {
  await requireAuthenticatedUser("/payment/success");

  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-xl px-4 py-16">
          <Skeleton className="h-80 w-full rounded-3xl bg-[#EEF1E1]" />
        </div>
      }
    >
      <PaymentSuccessClient />
    </Suspense>
  );
}

