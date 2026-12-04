import {
  fetchCategoryCounts,
  fetchPublicServices,
} from "@/lib/api/server";
import { HomeSections } from "@/components/home/HomeSections";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [{ services }, categories] = await Promise.all([
    fetchPublicServices({ limit: 6, sort: "newest" }),
    fetchCategoryCounts(),
  ]);

  const categoryCounts = Object.fromEntries(
    categories.map((c) => [c.name, c.count]),
  );

  return (
    <HomeSections
      featuredServices={services}
      categoryCounts={categoryCounts}
    />
  );
}

