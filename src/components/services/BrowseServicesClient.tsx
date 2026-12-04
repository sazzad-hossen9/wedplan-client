"use client";

import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  MapPin,
  RotateCcw,
  Search,
  SlidersHorizontal,
  AlertCircle,
} from "lucide-react";
import { API_BASE_URL } from "@/lib/api/config";
import { CATEGORY_NAMES } from "@/lib/constants";
import type { ApiResponse, ServiceItem } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { ServiceCard } from "./ServiceCard";

export function BrowseServicesClient() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [location, setLocation] = useState(searchParams.get("location") || "");
  const [category, setCategory] = useState(
    searchParams.get("category") || "all",
  );
  const [sort, setSort] = useState(searchParams.get("sort") || "newest");
  const [page, setPage] = useState(
    Math.max(1, Number(searchParams.get("page")) || 1),
  );

  const [services, setServices] = useState<ServiceItem[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchServices = useCallback(
    async (opts: {
      search: string;
      location: string;
      category: string;
      sort: string;
      page: number;
    }) => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        if (opts.search.trim()) params.set("search", opts.search.trim());
        if (opts.location.trim()) params.set("location", opts.location.trim());
        if (opts.category && opts.category !== "all") {
          params.set("category", opts.category);
        }
        if (opts.sort) params.set("sort", opts.sort);
        params.set("page", String(opts.page));
        params.set("limit", "9");

        const res = await fetch(`${API_BASE_URL}/services?${params.toString()}`, {
          cache: "no-store",
        });
        const json = (await res.json().catch(() => null)) as ApiResponse<
          ServiceItem[]
        > | null;

        if (!res.ok || !json?.success) {
          throw new Error(json?.message || "Failed to load wedding services.");
        }

        setServices(json.data || []);
        setTotal(json.meta?.total ?? json.data?.length ?? 0);
        setTotalPages(json.meta?.totalPages ?? 1);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load services right now.",
        );
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      const qs = new URLSearchParams();
      if (search.trim()) qs.set("search", search.trim());
      if (location.trim()) qs.set("location", location.trim());
      if (category !== "all") qs.set("category", category);
      if (sort !== "newest") qs.set("sort", sort);
      if (page > 1) qs.set("page", String(page));

      const nextUrl = qs.toString() ? `/services?${qs.toString()}` : "/services";
      router.replace(nextUrl, { scroll: false });

      void fetchServices({ search, location, category, sort, page });
    }, 220);

    return () => clearTimeout(timer);
  }, [search, location, category, sort, page, router, fetchServices]);

  function handleReset() {
    setSearch("");
    setLocation("");
    setCategory("all");
    setSort("newest");
    setPage(1);
  }

  const hasActiveFilters =
    Boolean(search.trim()) ||
    Boolean(location.trim()) ||
    category !== "all" ||
    sort !== "newest";

  return (
    <div className="pb-16">
      {/* Header Banner */}
      <section className="border-b border-[#E3E5D3] bg-[#EEF1E1]/60">
        <div className="mx-auto grid max-w-7xl items-center gap-6 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-8">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#6B7B3A]">
              Curated Marketplace
            </p>
            <h1 className="mt-1.5 font-serif text-3xl font-semibold text-[#2B2F1E] sm:text-4xl">
              Browse Wedding Services
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-[#6B6F5E] sm:text-base">
              Explore approved wedding photographers, venues, florists,
              caterers, stylists, and fashion ateliers. Filter by category,
              location, or price to find your match.
            </p>
          </div>
          <div className="hidden lg:col-span-4 lg:block">
            <div className="relative h-32 w-full overflow-hidden rounded-2xl border border-[#E3E5D3] shadow-xs">
              <Image
                src="/images/hero/browse-flowers.jpg"
                alt="Ivory and greenery wedding bouquet"
                fill
                sizes="360px"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Filter Bar */}
      <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-[#E3E5D3] bg-white p-4 shadow-xs">
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-12">
            {/* Search by Name */}
            <div className="relative lg:col-span-4">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#6B6F5E]"
                aria-hidden="true"
              />
              <Input
                type="search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search services by name or keyword..."
                aria-label="Search services"
                enterKeyHint="search"
                className="h-10 bg-[#FAF8F1] pl-9 border-[#DCE0C8]"
              />
            </div>

            {/* Location Filter */}
            <div className="relative lg:col-span-3">
              <MapPin
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#6B6F5E]"
                aria-hidden="true"
              />
              <Input
                type="text"
                value={location}
                onChange={(e) => {
                  setLocation(e.target.value);
                  setPage(1);
                }}
                placeholder="Filter by city or location..."
                aria-label="Filter by location"
                className="h-10 bg-[#FAF8F1] pl-9 border-[#DCE0C8]"
              />
            </div>

            {/* Category Filter */}
            <div className="lg:col-span-3">
              <Select
                value={category}
                onValueChange={(val) => {
                  setCategory(val || "all");
                  setPage(1);
                }}
              >
                <SelectTrigger
                  aria-label="Filter by category"
                  className="h-10 w-full bg-[#FAF8F1] border-[#DCE0C8]"
                >
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent className="bg-white">
                  <SelectItem value="all">All Categories</SelectItem>
                  {CATEGORY_NAMES.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Price Sort */}
            <div className="lg:col-span-2">
              <Select
                value={sort}
                onValueChange={(val) => {
                  setSort(val || "newest");
                  setPage(1);
                }}
              >
                <SelectTrigger
                  aria-label="Sort services"
                  className="h-10 w-full bg-[#FAF8F1] border-[#DCE0C8]"
                >
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent className="bg-white">
                  <SelectItem value="newest">Newest First</SelectItem>
                  <SelectItem value="price_asc">Price: Low to High</SelectItem>
                  <SelectItem value="price_desc">Price: High to Low</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#E3E5D3]/70 pt-3 text-xs text-[#6B6F5E]">
            <p className="flex items-center gap-1.5">
              <SlidersHorizontal className="size-3.5 text-[#6B7B3A]" aria-hidden="true" />
              {loading
                ? "Searching approved wedding services..."
                : `Showing ${services.length} of ${total} approved ${total === 1 ? "service" : "services"}`}
            </p>
            {hasActiveFilters && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleReset}
                className="h-7 px-2.5 text-xs text-[#4F5D2A] hover:bg-[#EEF1E1]"
              >
                <RotateCcw className="mr-1.5 size-3" />
                Reset Filters
              </Button>
            )}
          </div>
        </div>

        {/* Results Grid */}
        <div className="mt-8">
          {loading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="overflow-hidden rounded-2xl border border-[#E3E5D3] bg-white p-4 space-y-4"
                >
                  <Skeleton className="aspect-[16/10] w-full rounded-xl bg-[#EEF1E1]" />
                  <Skeleton className="h-5 w-3/4 bg-[#EEF1E1]" />
                  <Skeleton className="h-4 w-1/2 bg-[#EEF1E1]" />
                  <Skeleton className="h-9 w-full rounded-lg bg-[#EEF1E1]" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-red-200 bg-red-50/70 px-6 py-12 text-center">
              <AlertCircle className="mx-auto size-10 text-red-500" />
              <h2 className="mt-3 font-serif text-xl font-semibold text-red-900">
                Could not load services
              </h2>
              <p className="mt-1 text-sm text-red-700">{error}</p>
              <Button
                type="button"
                onClick={() =>
                  void fetchServices({ search, location, category, sort, page })
                }
                className="mt-5 bg-[#6B7B3A] text-white hover:bg-[#4F5D2A]"
              >
                Try Again
              </Button>
            </div>
          ) : services.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#DCE0C8] bg-white px-6 py-16 text-center">
              <p className="font-serif text-2xl font-semibold text-[#2B2F1E]">
                No wedding services matched your search
              </p>
              <p className="mt-2 text-sm text-[#6B6F5E]">
                Try clearing a filter, adjusting your location, or exploring
                another category.
              </p>
              {hasActiveFilters && (
                <Button
                  type="button"
                  onClick={handleReset}
                  className="mt-5 bg-[#6B7B3A] text-white hover:bg-[#4F5D2A]"
                >
                  Clear All Filters
                </Button>
              )}
            </div>
          ) : (
            <>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {services.map((service) => (
                  <ServiceCard key={service._id} service={service} />
                ))}
              </div>

              {totalPages > 1 && (
                <nav
                  aria-label="Pagination"
                  className="mt-10 flex items-center justify-center gap-2"
                >
                  <Button
                    type="button"
                    variant="outline"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="border-[#DCE0C8]"
                  >
                    Previous
                  </Button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (p) => (
                      <Button
                        key={p}
                        type="button"
                        variant={p === page ? "default" : "outline"}
                        onClick={() => setPage(p)}
                        className={
                          p === page
                            ? "bg-[#6B7B3A] text-white hover:bg-[#4F5D2A]"
                            : "border-[#DCE0C8] text-[#2B2F1E]"
                        }
                      >
                        {p}
                      </Button>
                    ),
                  )}
                  <Button
                    type="button"
                    variant="outline"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="border-[#DCE0C8]"
                  >
                    Next
                  </Button>
                </nav>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  );
}

