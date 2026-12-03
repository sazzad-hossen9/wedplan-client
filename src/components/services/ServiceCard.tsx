"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { formatCurrency, getInitials } from "@/lib/constants";
import type { ServiceItem } from "@/types";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { PremiumBadge } from "@/components/shared/StatusBadge";

interface ServiceCardProps {
  service: ServiceItem;
}

export function ServiceCard({ service }: ServiceCardProps) {
  const { data: session } = useSession();
  const detailPath = `/services/${service._id}`;
  const targetHref = session?.user
    ? detailPath
    : `/sign-in?redirect=${encodeURIComponent(detailPath)}`;

  const coverImage =
    service.images?.[0] || "/images/categories/venues.jpg";
  const vendorDisplay =
    service.vendor?.businessName || service.vendor?.name || "Verified Vendor";

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#E3E5D3] bg-white shadow-xs transition duration-300 hover:-translate-y-1 hover:shadow-md">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#EEF1E1]">
        <Image
          src={coverImage}
          alt={service.serviceName}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition duration-500 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-medium text-[#4F5D2A] shadow-xs backdrop-blur-xs">
          {service.category}
        </span>
        <span className="absolute right-3 top-3 rounded-full bg-[#2B2F1E]/85 px-3 py-1 text-xs font-semibold text-[#FAF8F1] backdrop-blur-xs">
          {formatCurrency(service.price)}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="line-clamp-1 font-serif text-lg font-semibold text-[#2B2F1E]">
            {service.serviceName}
          </h3>
        </div>

        <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#6B6F5E]">
          <MapPin className="size-3.5 shrink-0 text-[#6B7B3A]" aria-hidden="true" />
          <span className="truncate">{service.location}</span>
        </p>

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#E3E5D3]/70 pt-3">
          <div className="flex min-w-0 items-center gap-2">
            <Avatar className="size-7 border border-[#E3E5D3]">
              <AvatarImage
                src={service.vendor?.image || undefined}
                alt={vendorDisplay}
              />
              <AvatarFallback className="bg-[#EEF1E1] text-[10px] font-semibold text-[#4F5D2A]">
                {getInitials(vendorDisplay)}
              </AvatarFallback>
            </Avatar>
            <span className="truncate text-xs font-medium text-[#2B2F1E]">
              {vendorDisplay}
            </span>
          </div>
          {service.vendor?.isPremium && <PremiumBadge compact />}
        </div>

        <div className="mt-4">
          <Button
            className="w-full bg-[#6B7B3A] text-white hover:bg-[#4F5D2A]"
            render={<Link href={targetHref} />}
            nativeButton={false}
          >
            View Details
            <ArrowRight className="ml-1.5 size-4" aria-hidden="true" />
          </Button>
        </div>
      </div>
    </article>
  );
}
