"use client";

import { useEffect, useState } from "react";
import { AlertCircle, Check, Eye, X } from "lucide-react";
import { toast } from "sonner";
import { ApiClientError } from "@/lib/api/client";
import { getVendorBookings, updateBookingStatus } from "@/lib/api/bookings";
import {
  formatCurrency,
  formatDisplayDate,
  getInitials,
} from "@/lib/constants";
import type { TBooking } from "@/types";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
import { StatusBadge } from "@/components/shared/StatusBadge";

const STATUS_TABS = ["all", "pending", "accepted", "rejected", "cancelled"] as const;

export function VendorBookingsClient() {
  const [bookings, setBookings] = useState<TBooking[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedBooking, setSelectedBooking] = useState<TBooking | null>(null);
  const [actionTarget, setActionTarget] = useState<{
    booking: TBooking;
    nextStatus: "accepted" | "rejected";
  } | null>(null);
  const [processing, setProcessing] = useState(false);

  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let active = true;
    getVendorBookings(statusFilter)
      .then((res) => {
        if (!active) return;
        setBookings(res.data || []);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load booking requests.",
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

  async function handleConfirmDecision() {
    if (!actionTarget) return;
    setProcessing(true);
    try {
      const res = await updateBookingStatus(
        actionTarget.booking._id,
        actionTarget.nextStatus,
      );
      setBookings((prev) =>
        prev.map((b) => (b._id === actionTarget.booking._id ? res.data : b)),
      );
      toast.success(`Booking request ${actionTarget.nextStatus}.`);
      setActionTarget(null);
    } catch (err) {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : "Could not update booking status.",
      );
    } finally {
      setProcessing(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-[#2B2F1E]">
          Booking Requests
        </h1>
        <p className="mt-1 text-sm text-[#6B6F5E]">
          Review incoming wedding booking requests. Pending requests can be
          accepted or rejected once.
        </p>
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
      ) : bookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#DCE0C8] bg-white px-6 py-14 text-center">
          <p className="font-serif text-xl font-semibold text-[#2B2F1E]">
            No booking requests found
          </p>
          <p className="mt-1.5 text-sm text-[#6B6F5E]">
            {statusFilter === "all"
              ? "When customers request your services, their inquiries will appear here."
              : `No ${statusFilter} booking requests right now.`}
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
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar className="size-11 shrink-0 border border-[#E3E5D3]">
                      <AvatarImage
                        src={booking.customer?.image || undefined}
                        alt={booking.customer?.name || "Customer"}
                      />
                      <AvatarFallback className="bg-[#EEF1E1] text-xs font-semibold text-[#4F5D2A]">
                        {getInitials(booking.customer?.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="font-semibold leading-snug text-[#2B2F1E]">
                        {booking.customer?.name || "Customer"}
                      </p>
                      <p className="break-all text-xs text-[#6B6F5E]">
                        {booking.customer?.email}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={booking.status} />
                </div>

                <div className="space-y-2.5 rounded-xl border border-[#E3E5D3] bg-[#FAF8F1] p-3.5 text-sm">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-[#6B6F5E]">
                      Service
                    </p>
                    <p className="mt-0.5 font-medium text-[#2B2F1E]">
                      {booking.service?.serviceName || "Service"}
                    </p>
                    {booking.service?.price !== undefined && (
                      <p className="mt-0.5 text-sm font-semibold text-[#6B7B3A]">
                        {formatCurrency(booking.service.price)}
                      </p>
                    )}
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

                  {booking.message && (
                    <p className="text-xs text-[#6B6F5E]">
                      &ldquo;{booking.message}&rdquo;
                    </p>
                  )}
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
                    <>
                      <Button
                        type="button"
                        onClick={() =>
                          setActionTarget({
                            booking,
                            nextStatus: "accepted",
                          })
                        }
                        className="flex-1 bg-[#6B7B3A] text-white hover:bg-[#4F5D2A]"
                      >
                        <Check className="mr-1.5 size-4" />
                        Accept
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() =>
                          setActionTarget({
                            booking,
                            nextStatus: "rejected",
                          })
                        }
                        className="flex-1 border-red-200 text-red-700 hover:bg-red-50"
                      >
                        <X className="mr-1.5 size-4" />
                        Reject
                      </Button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table */}
          <div
            role="region"
            tabIndex={0}
            aria-label="Vendor booking requests table"
            className="wedplan-table-wrap hidden rounded-2xl border border-[#E3E5D3] bg-white shadow-xs md:block"
          >
            <Table>
              <TableHeader>
                <TableRow className="bg-[#FAF8F1] hover:bg-[#FAF8F1]">
                  <TableHead className="w-[22%]">Customer</TableHead>
                  <TableHead className="w-[22%]">Service</TableHead>
                  <TableHead className="w-[24%]">Event Details</TableHead>
                  <TableHead className="w-[10%]">Status</TableHead>
                  <TableHead className="w-[22%] text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {bookings.map((booking) => (
                  <TableRow key={booking._id}>
                    <TableCell>
                      <div className="flex items-center gap-2.5">
                        <Avatar className="size-9 shrink-0 border border-[#E3E5D3]">
                          <AvatarImage
                            src={booking.customer?.image || undefined}
                            alt={booking.customer?.name || "Customer"}
                          />
                          <AvatarFallback className="bg-[#EEF1E1] text-xs font-semibold text-[#4F5D2A]">
                            {getInitials(booking.customer?.name)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <p className="font-medium leading-snug text-[#2B2F1E]">
                            {booking.customer?.name || "Customer"}
                          </p>
                          <p className="break-all text-xs text-[#6B6F5E]">
                            {booking.customer?.email}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="min-w-0">
                        <p className="font-medium leading-snug text-[#2B2F1E]">
                          {booking.service?.serviceName || "Service"}
                        </p>
                        {booking.service?.price !== undefined && (
                          <p className="mt-0.5 text-sm font-medium text-[#6B7B3A]">
                            {formatCurrency(booking.service.price)}
                          </p>
                        )}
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
                        {booking.message && (
                          <p className="line-clamp-1 text-xs text-[#6B6F5E]/85">
                            &ldquo;{booking.message}&rdquo;
                          </p>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={booking.status} />
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex flex-wrap justify-end gap-1.5">
                        <Button
                          type="button"
                          variant="outline"
                          size="icon-sm"
                          title="View Details"
                          aria-label="View booking details"
                          onClick={() => setSelectedBooking(booking)}
                          className="border-[#DCE0C8]"
                        >
                          <Eye className="size-4" />
                        </Button>
                        {booking.status === "pending" && (
                          <>
                            <Button
                              type="button"
                              size="sm"
                              onClick={() =>
                                setActionTarget({
                                  booking,
                                  nextStatus: "accepted",
                                })
                              }
                              className="bg-[#6B7B3A] text-white hover:bg-[#4F5D2A]"
                            >
                              <Check className="mr-1 size-4" />
                              Accept
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                setActionTarget({
                                  booking,
                                  nextStatus: "rejected",
                                })
                              }
                              className="border-red-200 text-red-700 hover:bg-red-50"
                            >
                              <X className="mr-1 size-4" />
                              Reject
                            </Button>
                          </>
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

      {/* Booking Details Modal */}
      <Dialog
        open={Boolean(selectedBooking)}
        onOpenChange={(open) => !open && setSelectedBooking(null)}
      >
        <DialogContent className="bg-white sm:max-w-lg">
          {selectedBooking && (
            <>
              <DialogHeader>
                <DialogTitle className="font-serif text-xl text-[#2B2F1E]">
                  Booking Inquiry Details
                </DialogTitle>
                <DialogDescription>
                  Requested on {formatDisplayDate(selectedBooking.createdAt)}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between rounded-xl bg-[#FAF8F1] p-3.5 border border-[#E3E5D3]">
                  <span className="text-[#6B6F5E]">Status</span>
                  <StatusBadge status={selectedBooking.status} />
                </div>
                <div className="rounded-xl border border-[#E3E5D3] p-3">
                  <p className="text-xs text-[#6B6F5E]">Customer</p>
                  <p className="mt-0.5 font-medium text-[#2B2F1E]">
                    {selectedBooking.customer?.name} (
                    {selectedBooking.customer?.email})
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-[#E3E5D3] p-3">
                    <p className="text-xs text-[#6B6F5E]">Event Date</p>
                    <p className="mt-0.5 font-medium text-[#2B2F1E]">
                      {formatDisplayDate(selectedBooking.eventDate)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#E3E5D3] p-3">
                    <p className="text-xs text-[#6B6F5E]">Event Location</p>
                    <p className="mt-0.5 font-medium text-[#2B2F1E]">
                      {selectedBooking.eventLocation}
                    </p>
                  </div>
                </div>
                <div className="rounded-xl border border-[#E3E5D3] p-3">
                  <p className="text-xs text-[#6B6F5E]">Customer Message</p>
                  <p className="mt-1 whitespace-pre-line text-[#2B2F1E]">
                    {selectedBooking.message || "No additional message provided."}
                  </p>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Accept/Reject Confirmation Dialog */}
      <ConfirmDialog
        open={Boolean(actionTarget)}
        onOpenChange={(open) => !open && setActionTarget(null)}
        title={
          actionTarget?.nextStatus === "accepted"
            ? "Accept Booking Request?"
            : "Reject Booking Request?"
        }
        description={
          actionTarget?.nextStatus === "accepted"
            ? `Accept ${actionTarget.booking.customer?.name || "this customer"}'s booking for "${actionTarget.booking.service?.serviceName || "your service"}" on ${formatDisplayDate(actionTarget.booking.eventDate)}? Decisions are final and cannot be changed later.`
            : `Reject ${actionTarget?.booking.customer?.name || "this customer"}'s booking request? Decisions are final and cannot be undone.`
        }
        confirmLabel={
          actionTarget?.nextStatus === "accepted"
            ? "Yes, Accept Booking"
            : "Yes, Reject Booking"
        }
        destructive={actionTarget?.nextStatus === "rejected"}
        loading={processing}
        onConfirm={handleConfirmDecision}
      />
    </div>
  );
}

