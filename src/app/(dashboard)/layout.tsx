import Link from "next/link";
import { ShieldBan } from "lucide-react";
import { requireAuthenticatedUser } from "@/lib/api/server";
import type { UserRole } from "@/types";
import { Button } from "@/components/ui/button";
import { DashboardShell } from "@/components/dashboard/DashboardShell";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireAuthenticatedUser("/dashboard");
  const u = session.user as {
    id: string;
    name?: string | null;
    email?: string | null;
    image?: string | null;
    role?: string | null;
    isBlocked?: boolean;
    businessName?: string | null;
    subscriptionPlan?: string | null;
  };

  if (u.isBlocked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF8F1] px-4">
        <div className="max-w-md rounded-3xl border border-red-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-red-100 text-red-600">
            <ShieldBan className="size-7" />
          </div>
          <h1 className="mt-4 font-serif text-2xl font-semibold text-[#2B2F1E]">
            Account Blocked
          </h1>
          <p className="mt-2 text-sm text-[#6B6F5E]">
            Your WedPlan account has been restricted by an administrator and
            cannot access protected dashboard features.
          </p>
          <Button
            className="mt-6 bg-[#6B7B3A] text-white hover:bg-[#4F5D2A]"
            render={<Link href="/" />}
            nativeButton={false}
          >
            Return to Home
          </Button>
        </div>
      </div>
    );
  }

  const role = (u.role || "customer") as UserRole;

  return (
    <DashboardShell
      user={{
        id: u.id,
        name: u.name || "User",
        email: u.email || "",
        image: u.image || null,
        role,
        businessName: u.businessName || "",
        subscriptionPlan: u.subscriptionPlan === "premium" ? "premium" : "free",
      }}
    >
      {children}
    </DashboardShell>
  );
}

