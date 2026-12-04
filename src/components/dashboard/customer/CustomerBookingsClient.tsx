"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AlertCircle, Eye, XCircle } from "lucide-react";
import { toast } from "sonner";
import { ApiClientError } from "@/lib/api/client";
import { cancelBooking, getCustomerBookings } from "@/lib/api/bookings";
import { formatCurrency, formatDisplayDate } from "@/lib/constants";
import type { TBooking } from "@/types";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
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
import { PremiumBadge, StatusBadge } from "@/components/shared/StatusBadge";

const STATUS_TABS = ["all", "pending", "accepted", "rejected", "cancelled"] as const;

export function CustomerBookingsClient() {
  const [bookings, setBookings] = useState<TBooking[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedBooking, setSelectedBooking] = useState<TBooking | null>(null);
  const [cancelTarget, setCancelTarget] = useState<TBooking | null>(null);
  const [cancelling, setCancelling] = useState(false);

  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let active = true;
    getCustomerBookings(statusFilter)
      .then((res) => {
        if (!active) return;
        setBookings(res.data || []);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Failed to load your bookings.",
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [statusFilter, reloadTick]);

  function handleStatusChange(next: string) {
    setLoading(true);
    setStatusFilter(next);
  }

  function retryLoad() {
    setLoading(true);
    setError(null);
    setReloadTick((t) => t + 1);
  }

  async function handleConfirmCancel() {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      const res = await cancelBooking(cancelTarget._id);
      setBookings((prev) =>
        prev.map((b) => (b._id === cancelTarget._id ? res.data : b)),
      );
      toast.success("Booking request cancelled.");
      setCancelTarget(null);
    } catch (err) {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : "Could not cancel this booking.",
      );
    } finally {
      setCancelling(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-[#2B2F1E]">
            My Bookings
          </h1>
          <p className="mt-1 text-sm text-[#6B6F5E]">
            Review all booking requests you have sent to wedding vendors.
          </p>
        </div>
        <Button
          className="bg-[#6B7B3A] text-white hover:bg-[#4F5D2A]"
          render={<Link href="/services" />}
          nativeButton={false}
        >
          Browse Services
        </Button>
      </div>

      <Tabs value={statusFilter} onValueChange={(v) => handleStatusChange(v || "all")}>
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
      ) : bookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#DCE0C8] bg-white px-6 py-14 text-center">
          <p className="font-serif text-xl font-semibold text-[#2B2F1E]">
            No bookings found
          </p>
          <p className="mt-1.5 text-sm text-[#6B6F5E]">
            {statusFilter === "all"
              ? "You haven't submitted any booking requests yet."
              : `You have no ${statusFilter} booking requests.`}
          </p>
        </div>
      ) : (
        <>
          {/* Mobile Vertical Cards (no horizontal scroll on phone) */}
          <div className="space-y-4 md:hidden">
            {bookings.map((booking) => (
              <div
                key={booking._id}
                className="rounded-2xl border border-[#E3E5D3] bg-white p-4 shadow-xs space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="relative size-14 shrink-0 overflow-hidden rounded-xl border border-[#E3E5D3] bg-[#EEF1E1]">
                      <Image
                        src={
                          booking.service?.images?.[0] ||
                          "/images/categories/venues.jpg"
                        }
                        alt={booking.service?.serviceName || "Service"}
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold leading-snug text-[#2B2F1E]">
                        {booking.service?.serviceName || "Unavailable Service"}
                      </p>
                      {booking.service?.price !== undefined && (
                        <p className="mt-0.5 text-sm font-semibold text-[#6B7B3A]">
                          {formatCurrency(booking.service.price)}
                        </p>
                      )}
                    </div>
                  </div>
                  <StatusBadge status={booking.status} />
                </div>

                <div className="space-y-2.5 rounded-xl border border-[#E3E5D3] bg-[#FAF8F1] p-3.5 text-sm">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-[#6B6F5E]">
                      Vendor
                    </p>
                    <p className="mt-0.5 font-medium text-[#2B2F1E]">
                      {booking.vendor?.businessName ||
                        booking.vendor?.name ||
                        "Vendor"}
                    </p>
                    <p className="break-all text-xs text-[#6B6F5E]">
                      {booking.vendor?.email}
                    </p>
                  </div>

                  <div className="h-px bg-[#E3E5D3]" />

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wide text-[#6B6F5E]">
                        Event Date
                      </p>
                      <p className="mt-0.5 font-medium text-[#2B2F1E]">
                        {formatDisplayDate(booking.eventDate)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wide text-[#6B6F5E]">
                        Location
                      </p>
                      <p className="mt-0.5 font-medium text-[#2B2F1E]">
                        {booking.eventLocation}
                      </p>
                    </div>
                  </div>

                  <p className="text-xs text-[#6B6F5E]">
                    Requested on {formatDisplayDate(booking.createdAt)}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setSelectedBooking(booking)}
                    className="flex-1 border-[#DCE0C8]"
                  >
                    <Eye className="mr-1.5 size-4" />
                    Details
                  </Button>
                  {booking.status === "pending" && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setCancelTarget(booking)}
                      className="flex-1 border-red-200 text-red-700 hover:bg-red-50"
                    >
                      <XCircle className="mr-1.5 size-4" />
                      Cancel
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table */}
          <div
            role="region"
            tabIndex={0}
            aria-label="Customer bookings list"
            className="wedplan-table-wrap hidden rounded-2xl border border-[#E3E5D3] bg-white shadow-xs md:block"
          >
            <Table>
              <TableHeader>
                <TableRow className="bg-[#FAF8F1] hover:bg-[#FAF8F1]">
                  <TableHead className="w-[28%]">Service</TableHead>
                  <TableHead className="w-[22%]">Vendor</TableHead>
                  <TableHead className="w-[22%]">Event Details</TableHead>
                  <TableHead className="w-[10%]">Status</TableHead>
                  <TableHead className="w-[18%] text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {bookings.map((booking) => (
                  <TableRow key={booking._id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="relative size-12 shrink-0 overflow-hidden rounded-lg border border-[#E3E5D3] bg-[#EEF1E1]">
                          <Image
                            src={
                              booking.service?.images?.[0] ||
                              "/images/categories/venues.jpg"
                            }
                            alt={booking.service?.serviceName || "Service"}
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium leading-snug text-[#2B2F1E]">
                            {booking.service?.serviceName || "Unavailable Service"}
                          </p>
                          {booking.service?.price !== undefined && (
                            <p className="mt-0.5 text-sm font-medium text-[#6B7B3A]">
                              {formatCurrency(booking.service.price)}
                            </p>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="min-w-0">
                        <p className="font-medium leading-snug text-[#2B2F1E]">
                          {booking.vendor?.businessName ||
                            booking.vendor?.name ||
                            "Vendor"}
                        </p>
                        <p className="mt-0.5 break-all text-xs text-[#6B6F5E]">
                          {booking.vendor?.email}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-0.5">
                        <p className="font-medium text-[#2B2F1E]">
                          {formatDisplayDate(booking.eventDate)}
                        </p>
                        <p className="text-sm text-[#6B6F5E]">
                          {booking.eventLocation}
                        </p>
                        <p className="text-xs text-[#6B6F5E]/85">
                          Requested {formatDisplayDate(booking.createdAt)}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={booking.status} />
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex flex-wrap justify-end gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedBooking(booking)}
                          className="border-[#DCE0C8]"
                        >
                          <Eye className="mr-1.5 size-4" />
                          Details
                        </Button>
                        {booking.status === "pending" && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setCancelTarget(booking)}
                            className="border-red-200 text-red-700 hover:bg-red-50"
                          >
                            <XCircle className="mr-1.5 size-4" />
                            Cancel
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </>
      )}

      {/* Booking Detail Modal */}
      <Dialog
        open={Boolean(selectedBooking)}
        onOpenChange={(open) => !open && setSelectedBooking(null)}
      >
        <DialogContent className="bg-white sm:max-w-lg">
          {selectedBooking && (
            <>
              <DialogHeader>
                <DialogTitle className="font-serif text-xl text-[#2B2F1E]">
                  {selectedBooking.service?.serviceName || "Booking Details"}
                </DialogTitle>
                <DialogDescription>
                  Submitted on {formatDisplayDate(selectedBooking.createdAt)}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 text-sm">
                <div className="flex items-center justify-between rounded-xl bg-[#FAF8F1] p-3.5 border border-[#E3E5D3]">
                  <span className="text-[#6B6F5E]">Status</span>
                  <StatusBadge status={selectedBooking.status} />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-[#E3E5D3] p-3">
                    <p className="text-xs text-[#6B6F5E]">Event Date</p>
                    <p className="mt-0.5 font-medium text-[#2B2F1E]">
                      {formatDisplayDate(selectedBooking.eventDate)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#E3E5D3] p-3">
                    <p className="text-xs text-[#6B6F5E]">Package Price</p>
                    <p className="mt-0.5 font-medium text-[#2B2F1E]">
                      {selectedBooking.service?.price !== undefined
                        ? formatCurrency(selectedBooking.service.price)
                        : "—"}
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-[#E3E5D3] p-3">
                  <p className="text-xs text-[#6B6F5E]">Event Location</p>
                  <p className="mt-0.5 font-medium text-[#2B2F1E]">
                    {selectedBooking.eventLocation}
                  </p>
                </div>

                <div className="rounded-xl border border-[#E3E5D3] p-3">
                  <p className="text-xs text-[#6B6F5E]">Vendor</p>
                  <div className="mt-1 flex items-center gap-2">
                    <p className="font-medium text-[#2B2F1E]">
                      {selectedBooking.vendor?.businessName ||
                        selectedBooking.vendor?.name}
                    </p>
                    {selectedBooking.vendor?.isPremium && <PremiumBadge compact />}
                  </div>
                  <p className="text-xs text-[#6B6F5E]">
                    {selectedBooking.vendor?.email}
                  </p>
                </div>

                {selectedBooking.message && (
                  <div className="rounded-xl border border-[#E3E5D3] p-3">
                    <p className="text-xs text-[#6B6F5E]">Your Message</p>
                    <p className="mt-1 whitespace-pre-line text-[#2B2F1E]">
                      {selectedBooking.message}
                    </p>
                  </div>
                )}

                {selectedBooking.service?.id && (
                  <Button
                    variant="outline"
                    className="w-full border-[#DCE0C8]"
                    render={
                      <Link href={`/services/${selectedBooking.service.id}`} />
                    }
                    nativeButton={false}
                  >
                    View Service Page
                  </Button>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Cancel Confirm Dialog */}
      <ConfirmDialog
        open={Boolean(cancelTarget)}
        onOpenChange={(open) => !open && setCancelTarget(null)}
        title="Cancel Booking Request?"
        description={`Are you sure you want to cancel your pending request for "${cancelTarget?.service?.serviceName || "this service"}" on ${formatDisplayDate(cancelTarget?.eventDate)}? This action cannot be undone.`}
        confirmLabel="Yes, Cancel Request"
        loading={cancelling}
        onConfirm={handleConfirmCancel}
      />
    </div>
  );
}

