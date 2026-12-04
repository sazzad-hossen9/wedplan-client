import type { Metadata } from "next";
import { requireAuthenticatedUser } from "@/lib/api/server";
import type { UserRole } from "@/types";
import { ServiceDetailsClient } from "@/components/services/ServiceDetailsClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Service Details",
};

export default async function ServiceDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await requireAuthenticatedUser(`/services/${id}`);

  const role = ((session.user as { role?: string }).role ||
    "customer") as UserRole;

  return (
    <ServiceDetailsClient
      serviceId={id}
      currentUserId={session.user.id}
      currentUserRole={role}
    />
  );
}

