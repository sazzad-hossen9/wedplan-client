"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  AlertCircle,
  ExternalLink,
  Pencil,
  PlusCircle,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { ApiClientError } from "@/lib/api/client";
import {
  deleteService,
  getMyServices,
  toggleServiceAvailability,
  updateService,
} from "@/lib/api/services";
import { formatCurrency } from "@/lib/constants";
import type { TService } from "@/types";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { ServiceForm, type ServiceFormValues } from "./ServiceForm";

const STATUS_TABS = ["all", "approved", "pending", "rejected"] as const;

export function VendorServicesClient() {
  const [services, setServices] = useState<TService[]>([]);
  const [meta, setMeta] = useState<{
    activeCount?: number;
    maxActive?: number | null;
    isPremium?: boolean;
  } | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [editingService, setEditingService] = useState<TService | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<TService | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let active = true;
    getMyServices(statusFilter)
      .then((res) => {
        if (!active) return;
        setServices(res.data || []);
        setMeta(res.meta || null);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Failed to load your services.",
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [statusFilter, reloadTick]);

  function handleFilterChange(next: string) {
    setLoading(true);
    setStatusFilter(next);
  }

  function retryLoad() {
    setLoading(true);
    setError(null);
    setReloadTick((t) => t + 1);
  }

  async function handleToggleAvailability(service: TService) {
    setTogglingId(service._id);
    try {
      const res = await toggleServiceAvailability(service._id, !service.isActive);
      setServices((prev) =>
        prev.map((item) => (item._id === service._id ? res.data : item)),
      );
      toast.success(
        res.data.isActive
          ? "Service is now active."
          : "Service paused and hidden from customers.",
      );
    } catch (err) {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : "Could not update availability.",
      );
    } finally {
      setTogglingId(null);
    }
  }

  async function handleSaveEdit(values: ServiceFormValues) {
    if (!editingService) return;
    setSavingEdit(true);
    try {
      const res = await updateService(editingService._id, values);
      setServices((prev) =>
        prev.map((item) => (item._id === editingService._id ? res.data : item)),
      );
      toast.success("Service updated successfully.");
      setEditingService(null);
    } catch (err) {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : "Failed to update service.",
      );
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteService(deleteTarget._id);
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
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-[#2B2F1E]">
            My Services
          </h1>
          <p className="mt-1 text-sm text-[#6B6F5E]">
            {meta
              ? meta.isPremium
                ? "Premium Plan — Unlimited active services enabled."
                : `Free Plan — ${meta.activeCount ?? 0} of ${meta.maxActive ?? 3} active slots used.`
              : "Manage all wedding services you have submitted."}
          </p>
        </div>
        <Button
          className="bg-[#6B7B3A] text-white hover:bg-[#4F5D2A]"
          render={<Link href="/dashboard/vendor/add-service" />}
          nativeButton={false}
        >
          <PlusCircle className="mr-1.5 size-4" />
          Add New Service
        </Button>
      </div>

      <Tabs
        value={statusFilter}
        onValueChange={(v) => handleFilterChange(v || "all")}
      >
        <TabsList className="bg-[#EEF1E1] p-1 flex-wrap h-auto">
          {STATUS_TABS.map((tab) => (
            <TabsTrigger
              key={tab}
              value={tab}
              className="capitalize data-[state=active]:bg-white data-[state=active]:text-[#4F5D2A]"
            >
              {tab}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {loading ? (
        <div className="space-y-3 rounded-2xl border border-[#E3E5D3] bg-white p-5">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full rounded-xl bg-[#EEF1E1]" />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
          <AlertCircle className="mx-auto size-10 text-red-500" />
          <p className="mt-2 font-medium text-red-900">{error}</p>
          <Button
            type="button"
            onClick={retryLoad}
            className="mt-4 bg-[#6B7B3A] text-white hover:bg-[#4F5D2A]"
          >
            Try Again
          </Button>
        </div>
      ) : services.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#DCE0C8] bg-white px-6 py-14 text-center">
          <p className="font-serif text-xl font-semibold text-[#2B2F1E]">
            No services found
          </p>
          <p className="mt-1.5 text-sm text-[#6B6F5E]">
            {statusFilter === "all"
              ? "Add your first wedding service to reach couples on WedPlan."
              : `You have no ${statusFilter} services.`}
          </p>
          {statusFilter === "all" && (
            <Button
              className="mt-5 bg-[#6B7B3A] text-white hover:bg-[#4F5D2A]"
              render={<Link href="/dashboard/vendor/add-service" />}
              nativeButton={false}
            >
              Add Service
            </Button>
          )}
        </div>
      ) : (
        <>
          {/* Mobile Vertical Cards */}
          <div className="space-y-4 md:hidden">
            {services.map((service) => (
              <div
                key={service._id}
                className="rounded-2xl border border-[#E3E5D3] bg-white p-4 shadow-xs space-y-4"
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

                <div className="flex items-center justify-between rounded-xl border border-[#E3E5D3] bg-[#FAF8F1] px-3.5 py-2.5">
                  <StatusBadge status={service.status} />
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={service.isActive}
                      disabled={
                        service.status === "rejected" ||
                        togglingId === service._id
                      }
                      onCheckedChange={() =>
                        void handleToggleAvailability(service)
                      }
                      aria-label={`Toggle availability for ${service.serviceName}`}
                    />
                    <span className="text-xs font-medium text-[#6B6F5E]">
                      {service.status === "rejected"
                        ? "Hidden"
                        : service.isActive
                          ? "Active"
                          : "Paused"}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="outline"
                    className="flex-1 border-[#DCE0C8]"
                    render={<Link href={`/services/${service._id}`} />}
                    nativeButton={false}
                  >
                    <ExternalLink className="mr-1.5 size-4" />
                    View
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setEditingService(service)}
                    className="flex-1 border-[#DCE0C8]"
                  >
                    <Pencil className="mr-1.5 size-4" />
                    Edit
                  </Button>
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
            aria-label="Vendor services list"
            className="wedplan-table-wrap hidden rounded-2xl border border-[#E3E5D3] bg-white shadow-xs md:block"
          >
            <Table>
              <TableHeader>
                <TableRow className="bg-[#FAF8F1] hover:bg-[#FAF8F1]">
                  <TableHead className="w-[34%]">Service</TableHead>
                  <TableHead className="w-[18%]">Category</TableHead>
                  <TableHead className="w-[11%]">Price</TableHead>
                  <TableHead className="w-[11%]">Approval</TableHead>
                  <TableHead className="w-[12%]">Available</TableHead>
                  <TableHead className="w-[14%] text-right">Actions</TableHead>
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
                            {service.location}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-[#6B6F5E]">
                      {service.category}
                    </TableCell>
                    <TableCell className="whitespace-nowrap font-semibold text-[#2B2F1E]">
                      {formatCurrency(service.price)}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={service.status} />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={service.isActive}
                          disabled={
                            service.status === "rejected" ||
                            togglingId === service._id
                          }
                          onCheckedChange={() =>
                            void handleToggleAvailability(service)
                          }
                          aria-label={`Toggle availability for ${service.serviceName}`}
                        />
                        <span className="text-xs text-[#6B6F5E]">
                          {service.status === "rejected"
                            ? "Hidden"
                            : service.isActive
                              ? "Active"
                              : "Paused"}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1.5">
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
                        <Button
                          type="button"
                          variant="outline"
                          size="icon-sm"
                          title="Edit Service"
                          aria-label={`Edit ${service.serviceName}`}
                          onClick={() => setEditingService(service)}
                          className="border-[#DCE0C8]"
                        >
                          <Pencil className="size-4" />
                        </Button>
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

      {/* Edit Service Dialog */}
      <Dialog
        open={Boolean(editingService)}
        onOpenChange={(open) => !open && setEditingService(null)}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto bg-white sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-serif text-xl text-[#2B2F1E]">
              Edit Service
            </DialogTitle>
            <DialogDescription>
              Update your service details, pricing, location, or gallery images.
            </DialogDescription>
          </DialogHeader>
          {editingService && (
            <ServiceForm
              key={editingService._id}
              initialData={editingService}
              submitLabel="Save Changes"
              submitting={savingEdit}
              onSubmit={handleSaveEdit}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirm Dialog */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete Wedding Service?"
        description={`Are you sure you want to permanently delete "${deleteTarget?.serviceName || "this service"}"? Any pending booking requests for this service will be cancelled.`}
        confirmLabel="Delete Service"
        loading={deleting}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

