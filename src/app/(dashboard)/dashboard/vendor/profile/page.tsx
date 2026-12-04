import type { Metadata } from "next";
import { ProfileSettingsView } from "@/components/dashboard/ProfileSettingsView";

export const metadata: Metadata = {
  title: "Profile Settings",
};

export default function VendorProfilePage() {
  return <ProfileSettingsView />;
}

