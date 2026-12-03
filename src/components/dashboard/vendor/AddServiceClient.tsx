"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Crown, Info } from "lucide-react";
import { toast } from "sonner";
import { apiRequest, ApiClientError } from "@/lib/api/client";
import type { VendorStats } from "@/types";
import { Button } from "@/components/ui/button";
import { ServiceForm, type ServiceFormValues } from "./ServiceForm";

export function AddServiceClient() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [planInfo, setPlanInfo] = useState<{
    isPremium: boolean;
    activeSlotCount: number;
    maxActiveServices: number | null;
  } | null>(null);

  useEffect(() => {
    apiRequest<VendorStats>("/stats/vendor")
      .then((res) => {
        setPlanInfo({
          isPremium: res.data.subscriptionPlan === "premium",
          activeSlotCount: res.data.activeSlotCount,
          maxActiveServices: res.data.maxActiveServices,
        });
      })
      .catch(() => null);
  }, []);

  const atFreeLimit = Boolean(
    planInfo &&
      !planInfo.isPremium &&
      planInfo.maxActiveServices !== null &&
      planInfo.activeSlotCount >= planInfo.maxActiveServices,
  );

  async function handleCreate(values: ServiceFormValues) {
    setSubmitting(true);
    try {
      await apiRequest("/services", {
        method: "POST",
        body: values,
      });
      toast.success("Service submitted! It is now pending admin approval.");
      router.push("/dashboard/vendor/services");
      router.refresh();
    } catch (err) {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : "Failed to create service.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-[#2B2F1E]">
          Add New Service
        </h1>
        <p className="mt-1 text-sm text-[#6B6F5E]">
          Submit a wedding service package. All new services start in Pending
          status until approved by an administrator.
        </p>
      </div>

      {atFreeLimit && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#C8A96A]/60 bg-[#FAF3E3] p-5">
          <div className="flex items-start gap-3">
            <Crown className="mt-0.5 size-5 shrink-0 text-[#B68E3F]" />
            <div>
              <p className="font-semibold text-[#2B2F1E]">
                Free Plan Limit Reached (3 / 3 Active Services)
              </p>
              <p className="mt-0.5 text-sm text-[#6B6F5E]">
                Upgrade to Premium for unlimited active services, or pause an
                existing service under My Services.
              </p>
            </div>
          </div>
          <Button
            className="bg-[#6B7B3A] text-white hover:bg-[#4F5D2A]"
            render={<Link href="/dashboard/vendor/subscription" />}
            nativeButton={false}
          >
            Upgrade to Premium
          </Button>
        </div>
      )}

      {!atFreeLimit && planInfo && !planInfo.isPremium && (
        <div className="flex items-center gap-2.5 rounded-xl border border-[#E3E5D3] bg-[#EEF1E1]/60 px-4 py-3 text-xs text-[#4F5D2A]">
          <Info className="size-4 shrink-0" />
          <span>
            Free plan active slots used:{" "}
            <strong>
              {planInfo.activeSlotCount} / {planInfo.maxActiveServices ?? 3}
            </strong>
            . Upgrade anytime for unlimited listings.
          </span>
        </div>
      )}

      <div className="rounded-2xl border border-[#E3E5D3] bg-white p-6 shadow-xs sm:p-8">
        <ServiceForm
          submitLabel="Submit for Approval"
          submitting={submitting}
          onSubmit={handleCreate}
        />
      </div>
    </div>
  );
}

