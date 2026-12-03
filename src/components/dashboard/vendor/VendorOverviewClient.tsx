"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Clock,
  Crown,
  PlusCircle,
  Sparkles,
} from "lucide-react";
import { apiRequest } from "@/lib/api/client";
import { formatDisplayDate } from "@/lib/constants";
import type { VendorStats } from "@/types";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StatCard } from "@/components/dashboard/StatCard";
import { PremiumBadge, StatusBadge } from "@/components/shared/StatusBadge";

export function VendorOverviewClient() {
  const [stats, setStats] = useState<VendorStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let active = true;
    apiRequest<VendorStats>("/stats/vendor")
      .then((res) => {
        if (!active) return;
        setStats(res.data);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Failed to load vendor stats.",
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadTick]);

  function retryLoad() {
    setLoading(true);
    setError(null);
    setReloadTick((t) => t + 1);
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-9 w-64 bg-[#EEF1E1]" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl bg-[#EEF1E1]" />
          ))}
        </div>
        <Skeleton className="h-36 rounded-2xl bg-[#EEF1E1]" />
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
        <AlertCircle className="mx-auto size-10 text-red-500" />
        <p className="mt-3 font-medium text-red-900">
          {error || "Unable to load Vendor Dashboard."}
        </p>
        <Button
          type="button"
          onClick={retryLoad}
          className="mt-4 bg-[#6B7B3A] text-white hover:bg-[#4F5D2A]"
        >
          Retry
        </Button>
      </div>
    );
  }

  const isPremium = stats.subscriptionPlan === "premium";

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-[#2B2F1E]">
            Vendor Dashboard
          </h1>
          <p className="mt-1 text-sm text-[#6B6F5E]">
            Manage your wedding listings, booking requests, and subscription
            plan.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Button
            className="bg-[#6B7B3A] text-white hover:bg-[#4F5D2A]"
            render={<Link href="/dashboard/vendor/add-service" />}
            nativeButton={false}
          >
            <PlusCircle className="mr-1.5 size-4" />
            Add Service
          </Button>
          <Button
            variant="outline"
            className="border-[#DCE0C8] bg-white"
            render={<Link href="/dashboard/vendor/bookings" />}
            nativeButton={false}
          >
            View Bookings
          </Button>
        </div>
      </div>

      {/* Required KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Services"
          value={stats.totalServices}
          icon={Briefcase}
          hint={`${stats.pendingServices} awaiting approval`}
          accent="olive"
        />
        <StatCard
          label="Active Services"
          value={stats.activeServices}
          icon={Sparkles}
          hint={
            isPremium
              ? "Unlimited active listings"
              : `${stats.activeSlotCount} / ${stats.maxActiveServices ?? 3} Free slots used`
          }
          accent="olive"
        />
        <StatCard
          label="Pending Booking Requests"
          value={stats.pendingBookings}
          icon={Clock}
          accent="amber"
        />
        <StatCard
          label="Accepted Bookings"
          value={stats.acceptedBookings}
          icon={CheckCircle2}
          accent="emerald"
        />
      </div>

      {/* Current Subscription Plan Banner */}
      <section
        className={`rounded-2xl border p-6 shadow-xs ${
          isPremium
            ? "border-[#C8A96A]/60 bg-gradient-to-r from-[#FAF8F1] to-[#F6EFE0]"
            : "border-[#E3E5D3] bg-white"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#6B6F5E]">
              Current Subscription Plan
            </p>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="font-serif text-2xl font-semibold text-[#2B2F1E]">
                {isPremium ? "Premium Plan" : "Free Plan"}
              </h2>
              {isPremium && <PremiumBadge />}
            </div>
            <p className="text-sm text-[#6B6F5E]">
              {isPremium
                ? `Unlimited active services enabled.${
                    stats.subscriptionExpiresAt
                      ? ` Active through ${formatDisplayDate(stats.subscriptionExpiresAt)}.`
                      : ""
                  }`
                : "Publish up to 3 active services. Upgrade to Premium for unlimited active services and the Premium Vendor badge."}
            </p>
          </div>

          <Button
            className={
              isPremium
                ? "border-[#C8A96A] bg-white text-[#7A5E24] hover:bg-[#FAF8F1]"
                : "bg-[#6B7B3A] text-white hover:bg-[#4F5D2A]"
            }
            variant={isPremium ? "outline" : "default"}
            render={<Link href="/dashboard/vendor/subscription" />}
            nativeButton={false}
          >
            <Crown className="mr-1.5 size-4" />
            {isPremium ? "Manage Subscription" : "Upgrade to Premium"}
          </Button>
        </div>
      </section>

      {/* Recent Booking Requests */}
      <section className="rounded-2xl border border-[#E3E5D3] bg-white p-6 shadow-xs">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-serif text-xl font-semibold text-[#2B2F1E]">
            Recent Booking Requests
          </h2>
          <Link
            href="/dashboard/vendor/bookings"
            className="inline-flex items-center gap-1 text-sm font-medium text-[#4F5D2A] hover:underline underline-offset-4"
          >
            View All
            <ArrowRight className="size-4" />
          </Link>
        </div>

        {stats.recentBookings.length === 0 ? (
          <div className="mt-6 rounded-xl border border-dashed border-[#DCE0C8] bg-[#FAF8F1] px-6 py-10 text-center">
            <p className="font-medium text-[#2B2F1E]">
              No booking requests yet
            </p>
            <p className="mt-1 text-sm text-[#6B6F5E]">
              Once your services are approved by an admin, couples can request
              bookings directly from your service pages.
            </p>
          </div>
        ) : (
          <div className="mt-5 divide-y divide-[#E3E5D3]">
            {stats.recentBookings.map((booking) => (
              <div
                key={booking._id}
                className="flex flex-wrap items-center justify-between gap-4 py-4 first:pt-0 last:pb-0"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="relative size-12 shrink-0 overflow-hidden rounded-xl border border-[#E3E5D3] bg-[#EEF1E1]">
                    <Image
                      src={
                        booking.service?.image ||
                        "/images/categories/venues.jpg"
                      }
                      alt={booking.service?.serviceName || "Service"}
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-medium text-[#2B2F1E]">
                      {booking.service?.serviceName || "Service"}
                    </p>
                    <p className="truncate text-xs text-[#6B6F5E]">
                      From {booking.customer?.name || "Customer"} •{" "}
                      {formatDisplayDate(booking.eventDate)} •{" "}
                      {booking.eventLocation}
                    </p>
                  </div>
                </div>
                <StatusBadge status={booking.status} />
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

