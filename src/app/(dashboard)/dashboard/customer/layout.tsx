import { requireRoleAccess } from "@/lib/api/server";

export const dynamic = "force-dynamic";

export default async function CustomerDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireRoleAccess("customer");
  return <>{children}</>;
}

