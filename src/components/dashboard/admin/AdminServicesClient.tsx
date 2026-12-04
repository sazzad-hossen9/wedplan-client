"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  Check,
  ExternalLink,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { ApiClientError } from "@/lib/api/client";
import {
  deleteAdminService,
  getAdminServices,
  updateAdminServiceStatus,
} from "@/lib/api/admin";
import { CATEGORY_NAMES, formatCurrency } from "@/lib/constants";
import type { TService, TServiceStatus } from "@/types";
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
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { PremiumBadge, StatusBadge } from "@/components/shared/StatusBadge";

export function AdminServicesClient() {
  const [services, setServices] = useState<TService[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<TService | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadServices = useCallback(
    async (q: string, cat: string, st: string) => {
      setLoading(true);
      setError(null);
      try {
        const res = await getAdminServices(q, cat, st);
        setServices(res.data || []);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load services.",
        );
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadServices(search, category, status);
    }, 200);
    return () => clearTimeout(timer);
  }, [search, category, status, loadServices]);

  async function handleStatusChange(
    service: TService,
    nextStatus: TServiceStatus,
  ) {
    setUpdatingId(service._id);
    try {
      const res = await updateAdminServiceStatus(service._id, nextStatus);
      setServices((prev) =>
        prev.map((item) => (item._id === service._id ? res.data : item)),
      );
      toast.success(`"${service.serviceName}" marked as ${nextStatus}.`);
    } catch (err) {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : "Failed to update service status.",
      );
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteAdminService(deleteTarget._id);
      setServices((prev) => prev.filter((item) => item._id !== deleteTarget._id));
      toast.success("Service deleted successfully.");
      setDeleteTarget(null);
    } catch (err) {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : "Failed to delete service.",
      );
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-[#2B2F1E]">
          Manage Services
        </h1>
        <p className="mt-1 text-sm text-[#6B6F5E]">
          Review pending wedding services, approve or reject submissions, adjust
          status, or remove inappropriate listings.
        </p>
      </div>

      {/* Filters */}
      <div className="grid gap-3 rounded-2xl border border-[#E3E5D3] bg-white p-4 shadow-xs md:grid-cols-12">
        <div className="relative md:col-span-6">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#6B6F5E]"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by service name, category, or location..."
            aria-label="Search services"
            className="h-10 bg-[#FAF8F1] pl-9 border-[#DCE0C8]"
          />
        </div>
        <div className="md:col-span-3">
          <Select
            value={category}
            onValueChange={(val) => setCategory(val || "all")}
          >
            <SelectTrigger
              aria-label="Filter by category"
              className="h-10 w-full bg-[#FAF8F1] border-[#DCE0C8]"
            >
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent className="bg-white">
              <SelectItem value="all">All Categories</SelectItem>
              {CATEGORY_NAMES.map((cat) => (
                <SelectItem key={cat} value={cat}>
                  {cat}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="md:col-span-3">
          <Select
            value={status}
            onValueChange={(val) => setStatus(val || "all")}
          >
            <SelectTrigger
              aria-label="Filter by status"
              className="h-10 w-full bg-[#FAF8F1] border-[#DCE0C8]"
            >
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
            <SelectContent className="bg-white">
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {loading ? (
        <div className="space-y-3 rounded-2xl border border-[#E3E5D3] bg-white p-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full rounded-xl bg-[#EEF1E1]" />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
          <AlertCircle className="mx-auto size-10 text-red-500" />
          <p className="mt-2 font-medium text-red-900">{error}</p>
          <Button
            type="button"
            onClick={() => void loadServices(search, category, status)}
            className="mt-4 bg-[#6B7B3A] text-white hover:bg-[#4F5D2A]"
          >
            Retry
          </Button>
        </div>
      ) : services.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#DCE0C8] bg-white px-6 py-14 text-center">
          <p className="font-serif text-xl font-semibold text-[#2B2F1E]">
            No services found
          </p>
        </div>
      ) : (
        <>
          {/* Mobile Vertical Cards */}
          <div className="space-y-4 md:hidden">
            {services.map((service) => (
              <div
                key={service._id}
                className="rounded-2xl border border-[#E3E5D3] bg-white p-4 shadow-xs space-y-3.5"
              >
                <div className="flex items-start gap-3">
                  <div className="relative size-14 shrink-0 overflow-hidden rounded-xl border border-[#E3E5D3] bg-[#EEF1E1]">
                    <Image
                      src={
                        service.images?.[0] || "/images/categories/venues.jpg"
                      }
                      alt={service.serviceName}
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold leading-snug text-[#2B2F1E]">
                      {service.serviceName}
                    </p>
                    <p className="mt-0.5 text-xs text-[#6B6F5E]">
                      {service.category} • {service.location}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-[#6B7B3A]">
                      {formatCurrency(service.price)}
                    </p>
                  </div>
                </div>

                <div className="space-y-2 rounded-xl border border-[#E3E5D3] bg-[#FAF8F1] p-3 text-xs">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-medium text-[#2B2F1E]">
                      {service.vendor?.businessName ||
                        service.vendor?.name ||
                        "Vendor"}
                    </span>
                    {service.vendor?.isPremium && <PremiumBadge compact />}
                  </div>
                  <p className="break-all text-[#6B6F5E]">
                    {service.vendor?.email}
                  </p>
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <StatusBadge status={service.status} />
                    <StatusBadge
                      status={service.isActive ? "active" : "paused"}
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="outline"
                    className="border-[#DCE0C8]"
                    render={<Link href={`/services/${service._id}`} />}
                    nativeButton={false}
                  >
                    <ExternalLink className="mr-1.5 size-4" />
                    View
                  </Button>
                  {service.status !== "approved" && (
                    <Button
                      type="button"
                      disabled={updatingId === service._id}
                      onClick={() =>
                        void handleStatusChange(service, "approved")
                      }
                      className="flex-1 bg-[#6B7B3A] text-white hover:bg-[#4F5D2A]"
                    >
                      <Check className="mr-1 size-4" />
                      Approve
                    </Button>
                  )}
                  {service.status !== "rejected" && (
                    <Button
                      type="button"
                      variant="outline"
                      disabled={updatingId === service._id}
                      onClick={() =>
                        void handleStatusChange(service, "rejected")
                      }
                      className="flex-1 border-amber-300 text-amber-800 hover:bg-amber-50"
                    >
                      <X className="mr-1 size-4" />
                      Reject
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setDeleteTarget(service)}
                    className="border-red-200 text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table */}
          <div
            role="region"
            tabIndex={0}
            aria-label="Admin services moderation table"
            className="wedplan-table-wrap hidden rounded-2xl border border-[#E3E5D3] bg-white shadow-xs md:block"
          >
            <Table>
              <TableHeader>
                <TableRow className="bg-[#FAF8F1] hover:bg-[#FAF8F1]">
                  <TableHead className="w-[30%]">Service</TableHead>
                  <TableHead className="w-[22%]">Vendor</TableHead>
                  <TableHead className="w-[10%]">Price</TableHead>
                  <TableHead className="w-[14%]">Status</TableHead>
                  <TableHead className="w-[24%] text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {services.map((service) => (
                  <TableRow key={service._id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="relative size-12 shrink-0 overflow-hidden rounded-lg border border-[#E3E5D3] bg-[#EEF1E1]">
                          <Image
                            src={
                              service.images?.[0] ||
                              "/images/categories/venues.jpg"
                            }
                            alt={service.serviceName}
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium leading-snug text-[#2B2F1E]">
                            {service.serviceName}
                          </p>
                          <p className="mt-0.5 text-xs text-[#6B6F5E]">
                            {service.category} • {service.location}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <p className="font-medium leading-snug text-[#2B2F1E]">
                            {service.vendor?.businessName ||
                              service.vendor?.name ||
                              "Vendor"}
                          </p>
                          {service.vendor?.isPremium && <PremiumBadge compact />}
                        </div>
                        <p className="break-all text-xs text-[#6B6F5E]">
                          {service.vendor?.email}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell className="whitespace-nowrap font-semibold text-[#2B2F1E]">
                      {formatCurrency(service.price)}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <StatusBadge status={service.status} />
                        <StatusBadge
                          status={service.isActive ? "active" : "paused"}
                        />
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex flex-wrap justify-end gap-1.5">
                        <Button
                          variant="outline"
                          size="icon-sm"
                          title="View Service"
                          aria-label={`View ${service.serviceName}`}
                          className="border-[#DCE0C8]"
                          render={<Link href={`/services/${service._id}`} />}
                          nativeButton={false}
                        >
                          <ExternalLink className="size-4" />
                        </Button>

                        {service.status !== "approved" && (
                          <Button
                            type="button"
                            size="sm"
                            disabled={updatingId === service._id}
                            onClick={() =>
                              void handleStatusChange(service, "approved")
                            }
                            className="bg-[#6B7B3A] text-white hover:bg-[#4F5D2A]"
                          >
                            <Check className="mr-1 size-4" />
                            Approve
                          </Button>
                        )}

                        {service.status !== "rejected" && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={updatingId === service._id}
                            onClick={() =>
                              void handleStatusChange(service, "rejected")
                            }
                            className="border-amber-300 text-amber-800 hover:bg-amber-50"
                          >
                            <X className="mr-1 size-4" />
                            Reject
                          </Button>
                        )}

                        <Button
                          type="button"
                          variant="outline"
                          size="icon-sm"
                          title="Delete Service"
                          aria-label={`Delete ${service.serviceName}`}
                          onClick={() => setDeleteTarget(service)}
                          className="border-red-200 text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete Service Permanently?"
        description={`Remove "${deleteTarget?.serviceName || "this service"}" from WedPlan? Pending bookings for this listing will be cancelled automatically.`}
        confirmLabel="Delete Service"
        loading={deleting}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

