import type { Metadata } from "next";
import Link from "next/link";
import { XCircle } from "lucide-react";
import { requireAuthenticatedUser } from "@/lib/api/server";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Payment Cancelled",
};

export default async function PaymentCancelPage() {
  await requireAuthenticatedUser("/payment/cancel");

  return (
    <div className="mx-auto max-w-xl px-4 py-16 sm:px-6">
      <div className="rounded-3xl border border-[#E3E5D3] bg-white p-8 text-center shadow-sm sm:p-10">
        <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-red-100 text-red-600">
          <XCircle className="size-9" />
        </div>
        <h1 className="mt-5 font-serif text-3xl font-semibold text-[#2B2F1E]">
          Payment Cancelled
        </h1>
        <p className="mt-2 text-sm text-[#6B6F5E]">
          Your Stripe checkout session was cancelled and no charges were made.
          You can upgrade to Premium whenever you are ready.
        </p>

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Button
            className="bg-[#6B7B3A] text-white hover:bg-[#4F5D2A]"
            render={<Link href="/dashboard/vendor/subscription" />}
            nativeButton={false}
          >
            Try Again
          </Button>
          <Button
            variant="outline"
            className="border-[#DCE0C8]"
            render={<Link href="/dashboard/vendor" />}
            nativeButton={false}
          >
            Go to Dashboard
          </Button>
        </div>
      </div>
    </div>
  );
}

