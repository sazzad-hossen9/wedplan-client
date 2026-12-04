import { requireRoleAccess } from "@/lib/api/server";

export const dynamic = "force-dynamic";

export default async function VendorDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireRoleAccess("vendor");
  return <>{children}</>;
}

