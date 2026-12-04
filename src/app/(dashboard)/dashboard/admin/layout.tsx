import { requireRoleAccess } from "@/lib/api/server";

export const dynamic = "force-dynamic";

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireRoleAccess("admin");
  return <>{children}</>;
}

