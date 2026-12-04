import { redirect } from "next/navigation";
import { requireAuthenticatedUser } from "@/lib/api/server";
import { getDashboardPathForRole } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function DashboardIndexPage() {
  const session = await requireAuthenticatedUser("/dashboard");
  const role = (session.user as { role?: string }).role || "customer";
  redirect(getDashboardPathForRole(role));
}

