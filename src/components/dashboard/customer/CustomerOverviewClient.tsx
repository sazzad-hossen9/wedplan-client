"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  CalendarCheck2,
  CheckCircle2,
  Clock,
  XCircle,
  AlertCircle,
} from "lucide-react";
import { apiRequest } from "@/lib/api/client";
import { formatCurrency, formatDisplayDate } from "@/lib/constants";
import type { CustomerStats } from "@/types";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StatCard } from "@/components/dashboard/StatCard";
import { StatusBadge } from "@/components/shared/StatusBadge";

export function CustomerOverviewClient() {
  const [stats, setStats] = useState<CustomerStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let active = true;
    apiRequest<CustomerStats>("/stats/customer")
      .then((res) => {
        if (!active) return;
        setStats(res.data);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Failed to load dashboard stats.",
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
        <Skeleton className="h-72 rounded-2xl bg-[#EEF1E1]" />
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
        <AlertCircle className="mx-auto size-10 text-red-500" />
        <p className="mt-3 font-medium text-red-900">
          {error || "Unable to load your dashboard overview."}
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

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-[#2B2F1E]">
            Customer Dashboard
          </h1>
          <p className="mt-1 text-sm text-[#6B6F5E]">
            Track your wedding service booking requests and upcoming events.
          </p>
        </div>
        <Button
          className="bg-[#6B7B3A] text-white hover:bg-[#4F5D2A]"
          render={<Link href="/services" />}
          nativeButton={false}
        >
          Explore Wedding Services
          <ArrowRight className="ml-1.5 size-4" />
        </Button>
      </div>

      {/* 4 Required KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Booking Requests"
          value={stats.totalBookings}
          icon={CalendarCheck2}
          accent="olive"
        />
        <StatCard
          label="Pending Bookings"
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
        <StatCard
          label="Rejected Bookings"
          value={stats.rejectedBookings}
          icon={XCircle}
          accent="red"
        />
      </div>

      {/* Recent Bookings */}
      <section className="rounded-2xl border border-[#E3E5D3] bg-white p-6 shadow-xs">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-serif text-xl font-semibold text-[#2B2F1E]">
            Recent Booking Requests
          </h2>
          <Link
            href="/dashboard/customer/bookings"
            className="inline-flex items-center gap-1 text-sm font-medium text-[#4F5D2A] hover:underline underline-offset-4"
          >
            View All
            <ArrowRight className="size-4" />
          </Link>
        </div>

        {stats.recentBookings.length === 0 ? (
          <div className="mt-6 rounded-xl border border-dashed border-[#DCE0C8] bg-[#FAF8F1] px-6 py-10 text-center">
            <p className="font-medium text-[#2B2F1E]">No booking requests yet</p>
            <p className="mt-1 text-sm text-[#6B6F5E]">
              Browse approved wedding services to submit your first booking
              request.
            </p>
            <Button
              className="mt-4 bg-[#6B7B3A] text-white hover:bg-[#4F5D2A]"
              render={<Link href="/services" />}
              nativeButton={false}
            >
              Browse Services
            </Button>
          </div>
        ) : (
          <div className="mt-5 divide-y divide-[#E3E5D3]">
            {stats.recentBookings.map((booking) => (
              <div
                key={booking._id}
                className="flex flex-wrap items-center justify-between gap-4 py-4 first:pt-0 last:pb-0"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="relative size-14 shrink-0 overflow-hidden rounded-xl border border-[#E3E5D3] bg-[#EEF1E1]">
                    <Image
                      src={
                        booking.service?.image ||
                        "/images/categories/venues.jpg"
                      }
                      alt={booking.service?.serviceName || "Wedding service"}
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-medium text-[#2B2F1E]">
                      {booking.service?.serviceName || "Wedding Service"}
                    </p>
                    <p className="truncate text-xs text-[#6B6F5E]">
                      {booking.vendor?.businessName || booking.vendor?.name} •{" "}
                      {formatDisplayDate(booking.eventDate)} •{" "}
                      {booking.eventLocation}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {booking.service?.price !== undefined && (
                    <span className="text-sm font-semibold text-[#2B2F1E]">
                      {formatCurrency(booking.service.price)}
                    </span>
                  )}
                  <StatusBadge status={booking.status} />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

