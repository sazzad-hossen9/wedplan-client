"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { CheckCircle2, Clock, Loader2, RefreshCw } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { getPaymentSessionStatus } from "@/lib/api/payments";
import { formatCurrency, formatDisplayDate } from "@/lib/constants";
import type { TPaymentSessionStatus } from "@/types";
import { Button } from "@/components/ui/button";
import { PremiumBadge } from "@/components/shared/StatusBadge";

export function PaymentSuccessClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");

  const [status, setStatus] = useState<TPaymentSessionStatus | null>(null);
  const [checking, setChecking] = useState(Boolean(sessionId));
  const [error, setError] = useState<string | null>(null);

  async function syncFreshSession() {
    // Clear Better Auth's 5-minute cookie cache so the new Premium plan shows everywhere
    await authClient
      .getSession({ query: { disableCookieCache: true } })
      .catch(() => null);
    router.refresh();
  }

  async function checkConfirmation() {
    if (!sessionId) return;
    setChecking(true);
    setError(null);
    try {
      const res = await getPaymentSessionStatus(sessionId);
      setStatus(res.data);
      if (res.data.confirmed || res.data.subscriptionPlan === "premium") {
        await syncFreshSession();
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to verify subscription status right now.",
      );
    } finally {
      setChecking(false);
    }
  }

  useEffect(() => {
    if (!sessionId) return;
    let cancelled = false;

    async function pollWebhookStatus() {
      let lastError: string | null = null;

      // Poll up to 12 times (18s total) to give Stripe webhook time to finish on cold starts
      for (let attempt = 1; attempt <= 12; attempt++) {
        if (cancelled) return;
        try {
          const res = await getPaymentSessionStatus(sessionId!);
          if (cancelled) return;
          setStatus(res.data);
          setError(null);

          if (res.data.confirmed || res.data.subscriptionPlan === "premium") {
            setChecking(false);
            await authClient
              .getSession({ query: { disableCookieCache: true } })
              .catch(() => null);
            router.refresh();
            return;
          }
        } catch (err) {
          lastError =
            err instanceof Error
              ? err.message
              : "Could not check payment status.";
        }

        await new Promise((resolve) => setTimeout(resolve, 1500));
      }

      if (!cancelled) {
        if (lastError) setError(lastError);
        setChecking(false);
      }
    }

    void pollWebhookStatus();
    return () => {
      cancelled = true;
    };
  }, [sessionId, router]);

  const isConfirmed = Boolean(
    status?.confirmed || status?.subscriptionPlan === "premium",
  );

  return (
    <div className="mx-auto max-w-xl px-4 py-16 sm:px-6">
      <div className="rounded-3xl border border-[#E3E5D3] bg-white p-8 text-center shadow-sm sm:p-10">
        {checking && !isConfirmed ? (
          <>
            <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-[#EEF1E1] text-[#6B7B3A]">
              <Loader2 className="size-8 animate-spin" />
            </div>
            <h1 className="mt-5 font-serif text-3xl font-semibold text-[#2B2F1E]">
              Confirming Your Payment
            </h1>
            <p className="mt-2 text-sm text-[#6B6F5E]">
              Waiting for verified Stripe webhook confirmation before activating
              your Premium Vendor plan...
            </p>
          </>
        ) : isConfirmed ? (
          <>
            <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <CheckCircle2 className="size-9" />
            </div>
            <h1 className="mt-5 font-serif text-3xl font-semibold text-[#2B2F1E]">
              Payment Successful!
            </h1>
            <p className="mt-2 text-sm text-[#6B6F5E]">
              Your Stripe payment has been verified and your Premium Vendor plan
              is now active.
            </p>
            <div className="mt-4 flex justify-center">
              <PremiumBadge />
            </div>

            {status?.transaction && (
              <div className="mt-6 space-y-2 rounded-2xl border border-[#E3E5D3] bg-[#FAF8F1] p-4 text-left text-sm">
                <div className="flex justify-between">
                  <span className="text-[#6B6F5E]">Plan</span>
                  <span className="font-medium capitalize text-[#2B2F1E]">
                    {status.transaction.plan} Monthly
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6B6F5E]">Amount Paid</span>
                  <span className="font-medium text-[#2B2F1E]">
                    {formatCurrency(
                      status.transaction.amount,
                      status.transaction.currency,
                    )}
                  </span>
                </div>
                {status.subscriptionExpiresAt && (
                  <div className="flex justify-between">
                    <span className="text-[#6B6F5E]">Active Through</span>
                    <span className="font-medium text-[#2B2F1E]">
                      {formatDisplayDate(status.subscriptionExpiresAt)}
                    </span>
                  </div>
                )}
              </div>
            )}

            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Button
                className="bg-[#6B7B3A] text-white hover:bg-[#4F5D2A]"
                render={<Link href="/dashboard/vendor/subscription" />}
                nativeButton={false}
              >
                View Premium Plan
              </Button>
              <Button
                variant="outline"
                className="border-[#DCE0C8]"
                render={<Link href="/dashboard/vendor/add-service" />}
                nativeButton={false}
              >
                Add New Service
              </Button>
            </div>
          </>
        ) : (
          <>
            <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-amber-100 text-amber-700">
              <Clock className="size-8" />
            </div>
            <h1 className="mt-5 font-serif text-3xl font-semibold text-[#2B2F1E]">
              Payment Received — Awaiting Confirmation
            </h1>
            <p className="mt-2 text-sm text-[#6B6F5E]">
              {error ||
                "For your security, Premium access is activated only after Stripe's signed webhook event is verified by our server. Check again in a moment."}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {sessionId && (
                <Button
                  type="button"
                  onClick={() => void checkConfirmation()}
                  className="bg-[#6B7B3A] text-white hover:bg-[#4F5D2A]"
                >
                  <RefreshCw className="mr-2 size-4" />
                  Refresh Status
                </Button>
              )}
              <Button
                variant="outline"
                className="border-[#DCE0C8]"
                render={<Link href="/dashboard/vendor/subscription" />}
                nativeButton={false}
              >
                Back to Subscription
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
