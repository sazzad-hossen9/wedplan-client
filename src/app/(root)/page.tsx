import {
  fetchCategoryCounts,
  fetchPublicServices,
  fetchPublicTestimonials,
} from "@/lib/api/server";
import { HomeSections } from "@/components/home/HomeSections";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [{ services }, categories, testimonials] = await Promise.all([
    fetchPublicServices({ limit: 6, sort: "newest" }),
    fetchCategoryCounts(),
    fetchPublicTestimonials(),
  ]);

  const categoryCounts = Object.fromEntries(
    categories.map((c) => [c.name, c.count]),
  );

  return (
    <HomeSections
      featuredServices={services}
      categoryCounts={categoryCounts}
      testimonials={testimonials}
    />
  );
}
