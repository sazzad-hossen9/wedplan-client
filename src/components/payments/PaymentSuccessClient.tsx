"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { CheckCircle2, Clock, Loader2, RefreshCw } from "lucide-react";
import { apiRequest } from "@/lib/api/client";
import { formatCurrency, formatDisplayDate } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { PremiumBadge } from "@/components/shared/StatusBadge";

interface SessionStatusData {
  confirmed: boolean;
  subscriptionPlan: "free" | "premium";
  subscriptionExpiresAt: string | null;
  transaction: {
    _id: string;
    plan: string;
    amount: number;
    currency: string;
    status: string;
    createdAt: string;
  } | null;
}

export function PaymentSuccessClient() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");

  const [status, setStatus] = useState<SessionStatusData | null>(null);
  const [checking, setChecking] = useState(Boolean(sessionId));
  const [error, setError] = useState<string | null>(null);

  async function checkConfirmation() {
    if (!sessionId) return;
    setChecking(true);
    setError(null);
    try {
      const res = await apiRequest<SessionStatusData>(
        `/payments/session/${encodeURIComponent(sessionId)}`,
      );
      setStatus(res.data);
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
    let attempts = 0;

    async function poll() {
      while (!cancelled && attempts < 6) {
        attempts += 1;
        try {
          const res = await apiRequest<SessionStatusData>(
            `/payments/session/${encodeURIComponent(sessionId!)}`,
          );
          if (cancelled) return;
          setStatus(res.data);
          if (res.data.confirmed || res.data.subscriptionPlan === "premium") {
            setChecking(false);
            return;
          }
        } catch (err) {
          if (cancelled) return;
          setError(
            err instanceof Error
              ? err.message
              : "Could not check payment status.",
          );
          setChecking(false);
          return;
        }
        await new Promise((r) => setTimeout(r, 2000));
      }
      if (!cancelled) setChecking(false);
    }

    void poll();
    return () => {
      cancelled = true;
    };
  }, [sessionId]);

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
              <div className="mt-6 rounded-2xl border border-[#E3E5D3] bg-[#FAF8F1] p-4 text-left text-sm space-y-2">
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
                render={<Link href="/dashboard/vendor" />}
                nativeButton={false}
              >
                Go to Dashboard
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

