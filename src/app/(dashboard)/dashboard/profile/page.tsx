import { redirect } from "next/navigation";
import { requireAuthenticatedUser } from "@/lib/api/server";

export const dynamic = "force-dynamic";

export default async function GenericDashboardProfilePage() {
  const session = await requireAuthenticatedUser("/dashboard/profile");
  const role = (session.user as { role?: string }).role || "customer";
  if (role === "admin") {
    redirect("/dashboard/admin");
  }
  redirect(`/dashboard/${role}/profile`);
}

