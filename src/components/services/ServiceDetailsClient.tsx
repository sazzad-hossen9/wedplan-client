"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Loader2,
  Mail,
  MapPin,
  ShieldAlert,
} from "lucide-react";
import { toast } from "sonner";
import { apiRequest, ApiClientError } from "@/lib/api/client";
import { formatCurrency, getInitials } from "@/lib/constants";
import type { ServiceItem, UserRole } from "@/types";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { PremiumBadge, StatusBadge } from "@/components/shared/StatusBadge";

interface ServiceDetailsClientProps {
  serviceId: string;
  currentUserId: string;
  currentUserRole: UserRole;
}

export function ServiceDetailsClient({
  serviceId,
  currentUserId,
  currentUserRole,
}: ServiceDetailsClientProps) {
  const [service, setService] = useState<ServiceItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  // Booking form state
  const [eventDate, setEventDate] = useState("");
  const [eventLocation, setEventLocation] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [bookedSuccess, setBookedSuccess] = useState(false);

  const todayStr = new Date().toISOString().split("T")[0];

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await apiRequest<ServiceItem>(`/services/${serviceId}`, {
          requireAuth: true,
        });
        if (active) {
          setService(res.data);
          setActiveImageIndex(0);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Service not found or unavailable.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [serviceId]);

  async function handleBookingSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!service) return;

    if (!eventDate) {
      toast.error("Please choose an event date.");
      return;
    }
    if (eventLocation.trim().length < 2) {
      toast.error("Please enter the event location.");
      return;
    }

    setSubmitting(true);
    try {
      await apiRequest("/bookings", {
        method: "POST",
        body: {
          serviceId: service._id,
          eventDate,
          eventLocation: eventLocation.trim(),
          message: message.trim(),
        },
      });
      toast.success("Booking request submitted! The vendor will review it soon.");
      setBookedSuccess(true);
      setEventDate("");
      setEventLocation("");
      setMessage("");
    } catch (err) {
      const msg =
        err instanceof ApiClientError
          ? err.message
          : "Failed to submit booking request.";
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
        <Skeleton className="h-6 w-40 bg-[#EEF1E1]" />
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8 space-y-4">
            <Skeleton className="aspect-[16/10] w-full rounded-2xl bg-[#EEF1E1]" />
            <Skeleton className="h-9 w-2/3 bg-[#EEF1E1]" />
            <Skeleton className="h-28 w-full rounded-xl bg-[#EEF1E1]" />
          </div>
          <div className="lg:col-span-4">
            <Skeleton className="h-96 w-full rounded-2xl bg-[#EEF1E1]" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !service) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
        <div className="rounded-3xl border border-[#E3E5D3] bg-white p-10 shadow-xs">
          <AlertCircle className="mx-auto size-12 text-red-500" />
          <h1 className="mt-4 font-serif text-2xl font-semibold text-[#2B2F1E]">
            Service Not Available
          </h1>
          <p className="mt-2 text-sm text-[#6B6F5E]">
            {error ||
              "We couldn't find the wedding service you were looking for. It may have been removed or is not yet approved."}
          </p>
          <Button
            className="mt-6 bg-[#6B7B3A] text-white hover:bg-[#4F5D2A]"
            render={<Link href="/services" />}
            nativeButton={false}
          >
            <ArrowLeft className="mr-2 size-4" />
            Back to Browse Services
          </Button>
        </div>
      </div>
    );
  }

  const gallery =
    service.images && service.images.length > 0
      ? service.images
      : ["/images/categories/venues.jpg"];
  const mainImage = gallery[activeImageIndex] || gallery[0];
  const vendorName =
    service.vendor?.businessName || service.vendor?.name || "Verified Vendor";

  const isOwnService = service.vendorId === currentUserId;
  const isApprovedAndActive = service.status === "approved" && service.isActive;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <Link
        href="/services"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4F5D2A] hover:underline underline-offset-4"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to Browse Services
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-12">
        {/* Left: Gallery + Details + Vendor */}
        <div className="lg:col-span-8 space-y-6">
          {/* Main Gallery */}
          <div className="overflow-hidden rounded-3xl border border-[#E3E5D3] bg-white p-3 shadow-xs">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-[#EEF1E1]">
              <Image
                src={mainImage}
                alt={service.serviceName}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 66vw"
                className="object-cover"
              />
              <span className="absolute right-4 top-4 rounded-full bg-[#2B2F1E]/85 px-4 py-1.5 text-sm font-semibold text-[#FAF8F1] backdrop-blur-xs">
                {formatCurrency(service.price)}
              </span>
            </div>

            {gallery.length > 1 && (
              <div className="mt-3 flex gap-2.5 overflow-x-auto pb-1">
                {gallery.map((img, idx) => (
                  <button
                    key={`${img}-${idx}`}
                    type="button"
                    onClick={() => setActiveImageIndex(idx)}
                    aria-label={`View image ${idx + 1}`}
                    className={`relative h-18 w-26 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                      idx === activeImageIndex
                        ? "border-[#6B7B3A] ring-2 ring-[#6B7B3A]/25"
                        : "border-transparent opacity-75 hover:opacity-100"
                    }`}
                  >
                    <Image
                      src={img}
                      alt={`${service.serviceName} gallery ${idx + 1}`}
                      fill
                      sizes="110px"
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Service Info */}
          <div className="rounded-3xl border border-[#E3E5D3] bg-white p-6 shadow-xs sm:p-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#EEF1E1] px-3 py-1 text-xs font-medium text-[#4F5D2A]">
                {service.category}
              </span>
              {service.status !== "approved" && (
                <StatusBadge status={service.status} />
              )}
              {!service.isActive && <StatusBadge status="paused" />}
            </div>

            <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="font-serif text-3xl font-semibold text-[#2B2F1E]">
                  {service.serviceName}
                </h1>
                <p className="mt-2 flex items-center gap-1.5 text-sm text-[#6B6F5E]">
                  <MapPin
                    className="size-4 shrink-0 text-[#6B7B3A]"
                    aria-hidden="true"
                  />
                  <span>{service.location}</span>
                </p>
              </div>
              <div className="text-left sm:text-right">
                <p className="text-xs uppercase tracking-wider text-[#6B6F5E]">
                  Package Price
                </p>
                <p className="font-serif text-2xl font-semibold text-[#4F5D2A]">
                  {formatCurrency(service.price)}
                </p>
              </div>
            </div>

            <div className="my-6 h-px bg-[#E3E5D3]" />

            <div>
              <h2 className="font-serif text-xl font-semibold text-[#2B2F1E]">
                About This Service
              </h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#2B2F1E]/85 sm:text-base">
                {service.description}
              </p>
            </div>

            <div className="my-6 h-px bg-[#E3E5D3]" />

            {/* Vendor Information */}
            <div>
              <h2 className="font-serif text-lg font-semibold text-[#2B2F1E]">
                Vendor Information
              </h2>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E3E5D3] bg-[#FAF8F1] p-4">
                <div className="flex items-center gap-3.5">
                  <Avatar className="size-12 border border-[#E3E5D3]">
                    <AvatarImage
                      src={service.vendor?.image || undefined}
                      alt={vendorName}
                    />
                    <AvatarFallback className="bg-[#EEF1E1] text-sm font-semibold text-[#4F5D2A]">
                      {getInitials(vendorName)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold text-[#2B2F1E]">{vendorName}</p>
                      {service.vendor?.isPremium && <PremiumBadge />}
                    </div>
                    {service.vendor?.email && (
                      <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[#6B6F5E]">
                        <Mail className="size-3.5" aria-hidden="true" />
                        {service.vendor.email}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Sticky Booking Form */}
        <aside className="lg:col-span-4">
          <div className="sticky top-24 rounded-3xl border border-[#E3E5D3] bg-white p-6 shadow-sm">
            <h2 className="font-serif text-2xl font-semibold text-[#2B2F1E]">
              Book This Service
            </h2>
            <p className="mt-1 text-xs text-[#6B6F5E]">
              Submit a booking request directly to {vendorName}.
            </p>

            <div className="mt-5">
              {!isApprovedAndActive ? (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                  <ShieldAlert className="mb-1.5 size-5" />
                  This service is currently not approved and active for new
                  booking requests.
                </div>
              ) : currentUserRole === "admin" ? (
                <div className="rounded-xl border border-[#E3E5D3] bg-[#FAF8F1] p-4 text-sm text-[#6B6F5E]">
                  <ShieldAlert className="mb-1.5 size-5 text-[#6B7B3A]" />
                  Administrators cannot submit customer booking requests.
                </div>
              ) : isOwnService ? (
                <div className="rounded-xl border border-[#E3E5D3] bg-[#FAF8F1] p-4 text-sm text-[#6B6F5E]">
                  <ShieldAlert className="mb-1.5 size-5 text-[#6B7B3A]" />
                  You cannot book your own wedding service. Manage this listing
                  from your Vendor Dashboard.
                </div>
              ) : currentUserRole !== "customer" ? (
                <div className="rounded-xl border border-[#E3E5D3] bg-[#FAF8F1] p-4 text-sm text-[#6B6F5E]">
                  <ShieldAlert className="mb-1.5 size-5 text-[#6B7B3A]" />
                  Vendor accounts cannot submit booking requests. Sign in with a
                  Customer account to book wedding services.
                </div>
              ) : bookedSuccess ? (
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-center space-y-3">
                  <CheckCircle2 className="mx-auto size-10 text-emerald-600" />
                  <h3 className="font-serif text-lg font-semibold text-emerald-950">
                    Booking Request Sent!
                  </h3>
                  <p className="text-xs text-emerald-800">
                    Your request is now pending vendor review. You can track its
                    status in your Customer Dashboard.
                  </p>
                  <div className="flex flex-col gap-2 pt-2">
                    <Button
                      className="w-full bg-[#6B7B3A] text-white hover:bg-[#4F5D2A]"
                      render={<Link href="/dashboard/customer/bookings" />}
                      nativeButton={false}
                    >
                      View My Bookings
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setBookedSuccess(false)}
                      className="w-full border-[#DCE0C8]"
                    >
                      Request Another Date
                    </Button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleBookingSubmit} className="space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="booking-date">Event Date</Label>
                    <div className="relative">
                      <CalendarDays
                        className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#6B6F5E]"
                        aria-hidden="true"
                      />
                      <Input
                        id="booking-date"
                        name="eventDate"
                        type="date"
                        required
                        min={todayStr}
                        value={eventDate}
                        onChange={(e) => setEventDate(e.target.value)}
                        className="h-10 bg-[#FAF8F1] pl-9 border-[#DCE0C8]"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="booking-location">Event Location</Label>
                    <Input
                      id="booking-location"
                      name="eventLocation"
                      type="text"
                      required
                      value={eventLocation}
                      onChange={(e) => setEventLocation(e.target.value)}
                      placeholder="Venue or city for your wedding"
                      className="h-10 bg-[#FAF8F1] border-[#DCE0C8]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="booking-message">
                      Additional Message{" "}
                      <span className="text-xs text-[#6B6F5E]">(Optional)</span>
                    </Label>
                    <Textarea
                      id="booking-message"
                      name="message"
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Share your guest count, theme, or special requests..."
                      className="bg-[#FAF8F1] border-[#DCE0C8]"
                    />
                  </div>

                  <Button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-[#6B7B3A] py-3 text-white hover:bg-[#4F5D2A]"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="mr-2 size-4 animate-spin" />
                        Submitting Request...
                      </>
                    ) : (
                      "Request Booking"
                    )}
                  </Button>
                </form>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

