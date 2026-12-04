"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AlertCircle, Loader2, Lock } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { apiRequest, ApiClientError } from "@/lib/api/client";
import { getInitials } from "@/lib/constants";
import type { UserProfile } from "@/types";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { ImageUploadField } from "@/components/shared/ImageUploadField";
import { PremiumBadge } from "@/components/shared/StatusBadge";

export function ProfileSettingsView() {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let active = true;
    apiRequest<UserProfile>("/users/me")
      .then((res) => {
        if (!active) return;
        setProfile(res.data);
        setName(res.data.name || "");
        setBusinessName(res.data.businessName || "");
        setImages(res.data.image ? [res.data.image] : []);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load profile settings.",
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

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!profile) return;

    if (name.trim().length < 2) {
      toast.error("Name must be at least 2 characters.");
      return;
    }

    setSaving(true);
    try {
      const payload: {
        name: string;
        image: string | null;
        businessName?: string;
      } = {
        name: name.trim(),
        image: images[0] || null,
      };
      if (profile.role === "vendor") {
        payload.businessName = businessName.trim();
      }

      const res = await apiRequest<UserProfile>("/users/me", {
        method: "PATCH",
        body: payload,
      });

      // Keep Better Auth client session cache synchronized for instant Navbar updates
      await authClient
        .updateUser({
          name: res.data.name,
          image: res.data.image || undefined,
        })
        .catch(() => null);

      setProfile(res.data);
      toast.success("Profile updated successfully.");
      router.refresh();
    } catch (err) {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : "Failed to update profile.",
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="max-w-2xl space-y-6">
        <Skeleton className="h-9 w-56 bg-[#EEF1E1]" />
        <Skeleton className="h-96 rounded-2xl bg-[#EEF1E1]" />
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="max-w-2xl rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
        <AlertCircle className="mx-auto size-10 text-red-500" />
        <p className="mt-2 font-medium text-red-900">
          {error || "Unable to load profile."}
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
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-[#2B2F1E]">
          Profile Settings
        </h1>
        <p className="mt-1 text-sm text-[#6B6F5E]">
          Update your display name, profile photo
          {profile.role === "vendor" ? ", and wedding studio name" : ""}.
        </p>
      </div>

      {/* Account Identity Summary */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E3E5D3] bg-white p-5 shadow-xs">
        <div className="flex items-center gap-4">
          <Avatar className="size-14 border border-[#E3E5D3]">
            <AvatarImage
              src={images[0] || undefined}
              alt={name || profile.name}
            />
            <AvatarFallback className="bg-[#EEF1E1] text-base font-semibold text-[#4F5D2A]">
              {getInitials(name || profile.name)}
            </AvatarFallback>
          </Avatar>
          <div>
            <p className="font-semibold text-[#2B2F1E]">
              {name || profile.name}
            </p>
            <p className="text-xs text-[#6B6F5E]">{profile.email}</p>
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#EEF1E1] px-2.5 py-0.5 text-[11px] font-medium capitalize text-[#4F5D2A]">
                {profile.role}
              </span>
              {profile.role === "vendor" && profile.isPremium && (
                <PremiumBadge compact />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Edit Form */}
      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-[#E3E5D3] bg-white p-6 shadow-xs space-y-5"
      >
        <div className="space-y-1.5">
          <Label htmlFor="profile-name">Full Name</Label>
          <Input
            id="profile-name"
            name="name"
            required
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="h-10 bg-[#FAF8F1] border-[#DCE0C8]"
          />
        </div>

        {profile.role === "vendor" && (
          <div className="space-y-1.5">
            <Label htmlFor="profile-business">Business Name</Label>
            <Input
              id="profile-business"
              name="businessName"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              placeholder="Your wedding studio or company name"
              className="h-10 bg-[#FAF8F1] border-[#DCE0C8]"
            />
          </div>
        )}

        <ImageUploadField
          label="Profile Photo"
          helperText="PNG, JPG, or WEBP up to 5MB"
          multiple={false}
          value={images}
          onChange={setImages}
          disabled={saving}
        />

        {/* Protected Read-Only Fields */}
        <div className="grid gap-4 rounded-xl border border-[#E3E5D3] bg-[#FAF8F1] p-4 sm:grid-cols-2">
          <div>
            <p className="flex items-center gap-1.5 text-xs font-medium text-[#6B6F5E]">
              <Lock className="size-3" aria-hidden="true" />
              Account Role
            </p>
            <p className="mt-1 text-sm font-semibold capitalize text-[#2B2F1E]">
              {profile.role}
            </p>
          </div>
          {profile.role === "vendor" && (
            <div>
              <p className="flex items-center gap-1.5 text-xs font-medium text-[#6B6F5E]">
                <Lock className="size-3" aria-hidden="true" />
                Subscription Plan
              </p>
              <p className="mt-1 text-sm font-semibold capitalize text-[#2B2F1E]">
                {profile.subscriptionPlan}
              </p>
            </div>
          )}
        </div>

        <div className="flex justify-end pt-2">
          <Button
            type="submit"
            disabled={saving}
            className="bg-[#6B7B3A] px-7 py-3 text-white hover:bg-[#4F5D2A]"
          >
            {saving ? (
              <>
                <Loader2 className="mr-2 size-4 animate-spin" />
                Saving Changes...
              </>
            ) : (
              "Save Profile"
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}

