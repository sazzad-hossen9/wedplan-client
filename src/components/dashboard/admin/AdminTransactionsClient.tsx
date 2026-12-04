"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertCircle, Lock, Search } from "lucide-react";
import { apiRequest } from "@/lib/api/client";
import { formatCurrency, formatDisplayDate } from "@/lib/constants";
import type { TransactionItem } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { StatusBadge } from "@/components/shared/StatusBadge";

export function AdminTransactionsClient() {
  const [transactions, setTransactions] = useState<TransactionItem[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadTransactions = useCallback(async (q: string, st: string) => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set("search", q.trim());
      if (st !== "all") params.set("status", st);
      const qs = params.toString();
      const res = await apiRequest<TransactionItem[]>(
        `/admin/transactions${qs ? `?${qs}` : ""}`,
      );
      setTransactions(res.data || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load transactions.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadTransactions(search, status);
    }, 200);
    return () => clearTimeout(timer);
  }, [search, status, loadTransactions]);

  const totalPaid = transactions
    .filter((t) => t.status === "paid")
    .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-[#2B2F1E]">
            Platform Transactions
          </h1>
          <p className="mt-1 text-sm text-[#6B6F5E]">
            Read-only ledger of Stripe subscription payments recorded via
            verified webhooks.
          </p>
        </div>
        <div className="rounded-xl border border-[#E3E5D3] bg-white px-4 py-2.5 text-right shadow-xs">
          <p className="text-[11px] uppercase tracking-wider text-[#6B6F5E]">
            Verified Revenue
          </p>
          <p className="font-serif text-xl font-semibold text-[#4F5D2A]">
            {formatCurrency(totalPaid)}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2.5 rounded-xl border border-[#E3E5D3] bg-[#EEF1E1]/60 px-4 py-3 text-xs text-[#4F5D2A]">
        <Lock className="size-4 shrink-0" aria-hidden="true" />
        <span>
          Payment records are read-only and populated exclusively by verified
          Stripe webhook events. Administrators cannot manually modify payment
          status.
        </span>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#E3E5D3] bg-white p-4 shadow-xs sm:flex-row">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#6B6F5E]"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by vendor name, email, or Stripe session ID..."
            aria-label="Search transactions"
            className="h-10 bg-[#FAF8F1] pl-9 border-[#DCE0C8]"
          />
        </div>
        <div className="w-full sm:w-44">
          <Select
            value={status}
            onValueChange={(val) => setStatus(val || "all")}
          >
            <SelectTrigger
              aria-label="Filter by payment status"
              className="h-10 w-full bg-[#FAF8F1] border-[#DCE0C8]"
            >
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
            <SelectContent className="bg-white">
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="paid">Paid</SelectItem>
              <SelectItem value="failed">Failed</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {loading ? (
        <div className="space-y-3 rounded-2xl border border-[#E3E5D3] bg-white p-5">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-14 w-full rounded-xl bg-[#EEF1E1]" />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
          <AlertCircle className="mx-auto size-10 text-red-500" />
          <p className="mt-2 font-medium text-red-900">{error}</p>
          <Button
            type="button"
            onClick={() => void loadTransactions(search, status)}
            className="mt-4 bg-[#6B7B3A] text-white hover:bg-[#4F5D2A]"
          >
            Retry
          </Button>
        </div>
      ) : transactions.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#DCE0C8] bg-white px-6 py-14 text-center">
          <p className="font-serif text-xl font-semibold text-[#2B2F1E]">
            No transactions recorded yet
          </p>
          <p className="mt-1 text-sm text-[#6B6F5E]">
            Completed Stripe vendor subscription payments will appear here
            automatically.
          </p>
        </div>
      ) : (
        <div
          role="region"
          tabIndex={0}
          aria-label="Platform transactions table"
          className="wedplan-table-wrap rounded-2xl border border-[#E3E5D3] bg-white shadow-xs"
        >
          <Table>
            <TableHeader>
              <TableRow className="bg-[#FAF8F1] hover:bg-[#FAF8F1]">
                <TableHead>Vendor</TableHead>
                <TableHead>Plan</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Stripe Reference</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions.map((tx) => (
                <TableRow key={tx._id}>
                  <TableCell>
                    <div className="min-w-0">
                      <p className="font-medium text-[#2B2F1E]">
                        {tx.vendor?.businessName ||
                          tx.vendor?.name ||
                          "Vendor"}
                      </p>
                      <p className="break-all text-xs text-[#6B6F5E]">
                        {tx.vendor?.email || tx.vendorId}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell className="capitalize text-sm font-medium text-[#2B2F1E]">
                    {tx.plan}
                  </TableCell>
                  <TableCell className="whitespace-nowrap font-semibold text-[#2B2F1E]">
                    {formatCurrency(tx.amount, tx.currency)}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={tx.status} />
                  </TableCell>
                  <TableCell className="font-mono text-xs text-[#6B6F5E]">
                    {tx.stripeSessionId.length > 22
                      ? `${tx.stripeSessionId.slice(0, 18)}...`
                      : tx.stripeSessionId}
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-sm text-[#6B6F5E]">
                    {formatDisplayDate(tx.createdAt)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}

