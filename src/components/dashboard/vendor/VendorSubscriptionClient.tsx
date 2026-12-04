"use client";

import { useEffect, useState } from "react";
import { AlertCircle, Check, Crown, Loader2, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { ApiClientError } from "@/lib/api/client";
import {
  cancelSubscription,
  createCheckoutSession,
  getMySubscription,
} from "@/lib/api/payments";
import { formatCurrency, formatDisplayDate } from "@/lib/constants";
import type { TSubscriptionInfo } from "@/types";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { PremiumBadge, StatusBadge } from "@/components/shared/StatusBadge";

const FREE_FEATURES = [
  "Maximum 3 active wedding services",
  "Basic Vendor Dashboard & analytics",
  "Customer booking request management",
];

const PREMIUM_FEATURES = [
  "Unlimited active wedding services",
  "Exclusive Premium Vendor badge on all listings",
  "All Free Plan features included",
];

export function VendorSubscriptionClient() {
  const [data, setData] = useState<TSubscriptionInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [upgrading, setUpgrading] = useState(false);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let active = true;

    getMySubscription()
      .then((res) => {
        if (!active) return;
        setData(res.data);
        setError(null);

        if (res.data.isPremium) {
          void authClient
            .getSession({ query: { disableCookieCache: true } })
            .catch(() => null);
        }
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load subscription details.",
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadTick]);

  function refreshSubscription() {
    setLoading(true);
    setError(null);
    setReloadTick((t) => t + 1);
  }

  async function handleUpgrade() {
    setUpgrading(true);
    try {
      const res = await createCheckoutSession();
      if (!res.data?.url) {
        throw new Error("Stripe Checkout URL was not returned.");
      }
      window.location.href = res.data.url;
    } catch (err) {
      toast.error(
        err instanceof ApiClientError || err instanceof Error
          ? err.message
          : "Could not start Stripe Checkout.",
      );
      setUpgrading(false);
    }
  }

  async function handleCancelSubscription() {
    setCancelling(true);
    try {
      await cancelSubscription();
      toast.success(
        "Your subscription will remain active until the end of the current billing period.",
      );
      setCancelDialogOpen(false);
      refreshSubscription();
    } catch (err) {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : "Could not cancel subscription.",
      );
    } finally {
      setCancelling(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-9 w-64 bg-[#EEF1E1]" />
        <div className="grid gap-6 md:grid-cols-2">
          <Skeleton className="h-80 rounded-3xl bg-[#EEF1E1]" />
          <Skeleton className="h-80 rounded-3xl bg-[#EEF1E1]" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
        <AlertCircle className="mx-auto size-10 text-red-500" />
        <p className="mt-2 font-medium text-red-900">
          {error || "Unable to load subscription info."}
        </p>
        <Button
          type="button"
          onClick={refreshSubscription}
          className="mt-4 bg-[#6B7B3A] text-white hover:bg-[#4F5D2A]"
        >
          Retry
        </Button>
      </div>
    );
  }

  const isPremium = data.isPremium;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-[#2B2F1E]">
            Upgrade Your Plan
          </h1>
          <p className="mt-1 text-sm text-[#6B6F5E]">
            Unlock unlimited active listings and stand out to couples with the
            Premium Vendor badge.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {isPremium ? (
            <PremiumBadge />
          ) : (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={refreshSubscription}
              className="border-[#DCE0C8] bg-white text-[#2B2F1E]"
            >
              <RefreshCw className="mr-1.5 size-4" />
              Refresh Plan Status
            </Button>
          )}
        </div>
      </div>

      {/* Pricing Cards */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Free Plan */}
        <div className="flex flex-col justify-between rounded-3xl border border-[#E3E5D3] bg-white p-7 shadow-xs">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl font-semibold text-[#2B2F1E]">
                Free Plan
              </h2>
              {!isPremium && (
                <span className="rounded-full bg-[#EEF1E1] px-3 py-1 text-xs font-semibold text-[#4F5D2A]">
                  Current Plan
                </span>
              )}
            </div>
            <p className="mt-4 flex items-baseline gap-1">
              <span className="font-serif text-4xl font-semibold text-[#2B2F1E]">
                $0
              </span>
              <span className="text-sm text-[#6B6F5E]">/ month</span>
            </p>
            <p className="mt-2 text-sm text-[#6B6F5E]">
              Everything you need to start listing your wedding services on
              WedPlan.
            </p>

            <ul className="mt-6 space-y-3 text-sm text-[#2B2F1E]">
              {FREE_FEATURES.map((feat) => (
                <li key={feat} className="flex items-center gap-2.5">
                  <span className="flex size-5 items-center justify-center rounded-full bg-[#EEF1E1] text-[#4F5D2A]">
                    <Check className="size-3.5" aria-hidden="true" />
                  </span>
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8">
            <Button
              type="button"
              variant="outline"
              disabled
              className="w-full border-[#DCE0C8] bg-[#FAF8F1] py-3 text-[#6B6F5E]"
            >
              {isPremium ? "Included in Premium" : "Current Plan"}
            </Button>
          </div>
        </div>

        {/* Premium Plan */}
        <div className="relative flex flex-col justify-between rounded-3xl border-2 border-[#C8A96A] bg-gradient-to-b from-white to-[#FAF6EC] p-7 shadow-sm">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-serif text-2xl font-semibold text-[#2B2F1E]">
                Premium Plan
              </h2>
              <span className="inline-flex items-center gap-1 rounded-full border border-[#C8A96A]/50 bg-[#C8A96A]/20 px-3 py-1 text-xs font-semibold text-[#7A5E24]">
                <Crown className="size-3.5 text-[#B68E3F]" aria-hidden="true" />
                {isPremium ? "Active Plan" : "Most Popular"}
              </span>
            </div>

            <p className="mt-4 flex items-baseline gap-1">
              <span className="font-serif text-4xl font-semibold text-[#2B2F1E]">
                $9.99
              </span>
              <span className="text-sm text-[#6B6F5E]">/ month</span>
            </p>
            <p className="mt-2 text-sm text-[#6B6F5E]">
              Built for growing wedding studios ready to showcase unlimited
              packages.
            </p>

            <ul className="mt-6 space-y-3 text-sm text-[#2B2F1E]">
              {PREMIUM_FEATURES.map((feat) => (
                <li key={feat} className="flex items-center gap-2.5">
                  <span className="flex size-5 items-center justify-center rounded-full bg-[#C8A96A]/25 text-[#7A5E24]">
                    <Check className="size-3.5" aria-hidden="true" />
                  </span>
                  <span>{feat}</span>
                </li>
              ))}
            </ul>

            {isPremium && data.subscriptionExpiresAt && (
              <p className="mt-5 rounded-xl border border-[#C8A96A]/40 bg-white/80 px-3.5 py-2.5 text-xs text-[#7A5E24]">
                Current billing period valid through{" "}
                <strong>{formatDisplayDate(data.subscriptionExpiresAt)}</strong>.
              </p>
            )}
          </div>

          <div className="mt-8 space-y-2.5">
            {isPremium ? (
              <>
                <Button
                  type="button"
                  disabled
                  className="w-full bg-[#4F5D2A] py-3 text-white"
                >
                  <Crown className="mr-2 size-4 text-[#C8A96A]" />
                  Premium Active
                </Button>
                {data.hasStripeSubscription && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setCancelDialogOpen(true)}
                    className="w-full border-red-200 py-3 text-red-700 hover:bg-red-50"
                  >
                    Cancel Subscription
                  </Button>
                )}
              </>
            ) : (
              <Button
                type="button"
                disabled={upgrading}
                onClick={handleUpgrade}
                className="w-full bg-[#6B7B3A] py-3 text-white hover:bg-[#4F5D2A]"
              >
                {upgrading ? (
                  <>
                    <Loader2 className="mr-2 size-4 animate-spin" />
                    Redirecting to Stripe...
                  </>
                ) : (
                  <>
                    <Crown className="mr-2 size-4 text-[#F3DDA8]" />
                    Upgrade to Premium
                  </>
                )}
              </Button>
            )}
            <p className="text-center text-[11px] text-[#6B6F5E]">
              Secure checkout powered by Stripe. Premium activates automatically
              upon verified webhook confirmation.
            </p>
          </div>
        </div>
      </div>

      {/* Billing History */}
      <section className="rounded-2xl border border-[#E3E5D3] bg-white p-6 shadow-xs">
        <h2 className="font-serif text-xl font-semibold text-[#2B2F1E]">
          Billing History
        </h2>
        {data.transactions.length === 0 ? (
          <p className="mt-3 text-sm text-[#6B6F5E]">
            No subscription transactions recorded yet.
          </p>
        ) : (
          <>
            {/* Mobile Vertical Cards */}
            <div className="mt-4 space-y-3 md:hidden">
              {data.transactions.map((tx) => (
                <div
                  key={tx._id}
                  className="rounded-xl border border-[#E3E5D3] bg-[#FAF8F1] p-4 space-y-2 text-sm"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold capitalize text-[#2B2F1E]">
                      {tx.plan} Monthly
                    </span>
                    <StatusBadge status={tx.status} />
                  </div>
                  <div className="flex items-center justify-between text-xs text-[#6B6F5E]">
                    <span className="text-sm font-semibold text-[#2B2F1E]">
                      {formatCurrency(tx.amount, tx.currency)}
                    </span>
                    <span>{formatDisplayDate(tx.createdAt)}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div
              role="region"
              tabIndex={0}
              aria-label="Vendor billing history"
              className="wedplan-table-wrap mt-4 hidden rounded-xl border border-[#E3E5D3] md:block"
            >
              <Table>
                <TableHeader>
                  <TableRow className="bg-[#FAF8F1] hover:bg-[#FAF8F1]">
                    <TableHead>Plan</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.transactions.map((tx) => (
                    <TableRow key={tx._id}>
                      <TableCell className="font-medium capitalize text-[#2B2F1E]">
                        {tx.plan} Monthly
                      </TableCell>
                      <TableCell className="font-semibold">
                        {formatCurrency(tx.amount, tx.currency)}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={tx.status} />
                      </TableCell>
                      <TableCell className="text-sm text-[#6B6F5E]">
                        {formatDisplayDate(tx.createdAt)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </>
        )}
      </section>

      <ConfirmDialog
        open={cancelDialogOpen}
        onOpenChange={setCancelDialogOpen}
        title="Cancel Premium Subscription?"
        description="Your Premium plan will remain active until the end of the current billing period, after which your account will revert to the Free plan."
        confirmLabel="Confirm Cancellation"
        loading={cancelling}
        onConfirm={handleCancelSubscription}
      />
    </div>
  );
}
