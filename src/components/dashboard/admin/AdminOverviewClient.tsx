"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  Briefcase,
  Clock,
  ReceiptText,
  Store,
  UserCheck,
  Users,
} from "lucide-react";
import { apiRequest } from "@/lib/api/client";
import { formatCurrency, formatDisplayDate } from "@/lib/constants";
import type { AdminStats } from "@/types";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StatCard } from "@/components/dashboard/StatCard";
import { StatusBadge } from "@/components/shared/StatusBadge";

export function AdminOverviewClient() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let active = true;
    apiRequest<AdminStats>("/stats/admin")
      .then((res) => {
        if (!active) return;
        setStats(res.data);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Failed to load admin overview.",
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
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl bg-[#EEF1E1]" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
        <AlertCircle className="mx-auto size-10 text-red-500" />
        <p className="mt-2 font-medium text-red-900">
          {error || "Unable to load admin overview."}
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
      <div>
        <h1 className="font-serif text-3xl font-semibold text-[#2B2F1E]">
          Admin Dashboard
        </h1>
        <p className="mt-1 text-sm text-[#6B6F5E]">
          Monitor registered accounts, review pending wedding services, and
          audit verified transactions.
        </p>
      </div>

      {/* Exact 6 Required Admin Overview KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          label="Total Registered Users"
          value={stats.totalUsers}
          icon={Users}
          accent="olive"
        />
        <StatCard
          label="Total Vendors"
          value={stats.totalVendors}
          icon={Store}
          accent="olive"
        />
        <StatCard
          label="Total Customers"
          value={stats.totalCustomers}
          icon={UserCheck}
          accent="emerald"
        />
        <StatCard
          label="Total Services"
          value={stats.totalServices}
          icon={Briefcase}
          accent="olive"
        />
        <StatCard
          label="Pending Services"
          value={stats.pendingServices}
          icon={Clock}
          accent="amber"
        />
        <StatCard
          label="Total Transactions"
          value={stats.totalTransactions}
          icon={ReceiptText}
          accent="gold"
        />
      </div>

      {/* Activity Panels */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Pending Services Queue */}
        <section className="rounded-2xl border border-[#E3E5D3] bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-serif text-xl font-semibold text-[#2B2F1E]">
              Pending Services Queue
            </h2>
            <Link
              href="/dashboard/admin/services"
              className="inline-flex items-center gap-1 text-sm font-medium text-[#4F5D2A] hover:underline underline-offset-4"
            >
              Manage
              <ArrowRight className="size-4" />
            </Link>
          </div>
          {stats.recentPendingServices.length === 0 ? (
            <p className="mt-5 text-sm text-[#6B6F5E]">
              All submitted services have been reviewed.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-[#E3E5D3]">
              {stats.recentPendingServices.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[#2B2F1E]">
                      {s.serviceName}
                    </p>
                    <p className="truncate text-xs text-[#6B6F5E]">
                      {s.vendorName} • {s.category} • {formatCurrency(s.price)}
                    </p>
                  </div>
                  <StatusBadge status="pending" />
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Recent Transactions */}
        <section className="rounded-2xl border border-[#E3E5D3] bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-serif text-xl font-semibold text-[#2B2F1E]">
              Recent Transactions
            </h2>
            <Link
              href="/dashboard/admin/transactions"
              className="inline-flex items-center gap-1 text-sm font-medium text-[#4F5D2A] hover:underline underline-offset-4"
            >
              View All
              <ArrowRight className="size-4" />
            </Link>
          </div>
          {stats.recentTransactions.length === 0 ? (
            <p className="mt-5 text-sm text-[#6B6F5E]">
              No subscription transactions recorded yet.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-[#E3E5D3]">
              {stats.recentTransactions.map((tx) => (
                <div
                  key={tx.id}
                  className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[#2B2F1E]">
                      {tx.vendorName}
                    </p>
                    <p className="truncate text-xs text-[#6B6F5E]">
                      {tx.plan} • {formatDisplayDate(tx.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="text-sm font-semibold text-[#2B2F1E]">
                      {formatCurrency(tx.amount, tx.currency)}
                    </span>
                    <StatusBadge status={tx.status} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

