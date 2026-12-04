"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, MotionConfig } from "motion/react";
import {
  ArrowRight,
  CalendarCheck2,
  ShieldCheck,
  Sparkles,
  Users,
  Quote,
} from "lucide-react";
import { SERVICE_CATEGORIES } from "@/lib/constants";
import type { ServiceItem } from "@/types";
import { Button } from "@/components/ui/button";
import { ServiceCard } from "@/components/services/ServiceCard";

interface HomeSectionsProps {
  featuredServices: ServiceItem[];
  categoryCounts: Record<string, number>;
}

const WHY_CHOOSE_ITEMS = [
  {
    icon: ShieldCheck,
    title: "Curated & Admin-Reviewed Vendors",
    description:
      "Every published wedding service is reviewed before going live, giving couples confidence in every vendor they book.",
  },
  {
    icon: CalendarCheck2,
    title: "Effortless Booking Requests",
    description:
      "Submit date-specific requests directly from service pages, track real-time status updates, and avoid double bookings.",
  },
  {
    icon: Users,
    title: "Dedicated Role Workspaces",
    description:
      "Tailored dashboards for couples, wedding vendors, and administrators keep schedules, services, and requests organized.",
  },
  {
    icon: Sparkles,
    title: "Transparent Pricing & Packages",
    description:
      "Compare venues, florists, photographers, caterers, and stylists side-by-side with clear pricing and zero hidden surprises.",
  },
];

const TESTIMONIALS = [
  {
    quote:
      "WedPlan brought calm to our entire wedding timeline. We booked our botanical venue and photographer in one afternoon and tracked every confirmation effortlessly.",
    name: "Sarah Ahmed",
    role: "Spring Garden Bride",
    avatar: "/images/avatars/avatar-1.jpg",
  },
  {
    quote:
      "Having clear pricing, verified vendors, and instant status updates meant zero guesswork. Our catering and floral teams coordinated seamlessly.",
    name: "Daniel Morales",
    role: "Autumn Estate Groom",
    avatar: "/images/avatars/avatar-2.jpg",
  },
  {
    quote:
      "From bridal styling to reception decor, every service matched our olive-and-ivory aesthetic. Planning felt joyful instead of overwhelming.",
    name: "Nadia Rahman",
    role: "Botanical Courtyard Bride",
    avatar: "/images/avatars/avatar-3.jpg",
  },
];

export function HomeSections({
  featuredServices,
  categoryCounts,
}: HomeSectionsProps) {
  return (
    <MotionConfig reducedMotion="user">
      {/* Hero Banner */}
      <section className="relative overflow-hidden border-b border-[#E3E5D3] bg-[#EEF1E1]/60">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-12 sm:px-6 md:py-16 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-20">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: "easeOut" }}
            className="lg:col-span-6 space-y-6"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-[#6B7B3A]/25 bg-white/80 px-3.5 py-1 text-xs font-medium text-[#4F5D2A]">
              Botanical Wedding Planning Platform
            </span>

            <h1 className="font-serif text-4xl font-semibold leading-[1.12] text-[#2B2F1E] sm:text-5xl lg:text-[3.25rem]">
              Plan Your Perfect Wedding with{" "}
              <span className="text-[#6B7B3A]">WedPlan</span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-[#6B6F5E] sm:text-lg">
              Discover trusted wedding vendors, explore curated venues and
              floral artistry, and manage every booking request in one serene,
              organized place.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button
                size="lg"
                className="rounded-xl bg-[#6B7B3A] px-7 py-3.5 text-base font-medium text-white shadow-xs hover:bg-[#4F5D2A]"
                render={<Link href="/services" />}
                nativeButton={false}
              >
                Explore Wedding Services
                <ArrowRight className="ml-2 size-4" aria-hidden="true" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="rounded-xl border-[#6B7B3A]/35 bg-white/80 px-6 py-3.5 text-base font-medium text-[#4F5D2A] hover:bg-[#EEF1E1]"
                render={<Link href="/sign-up" />}
                nativeButton={false}
              >
                Join as a Vendor
              </Button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.1, ease: "easeOut" }}
            className="lg:col-span-6"
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl border border-[#E3E5D3] bg-[#EEF1E1] shadow-lg">
              <Image
                src="/images/hero/hero-couple.jpg"
                alt="Bride and groom celebrating outdoors in a sunlit botanical wedding garden"
                fill
                priority
                fetchPriority="high"
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#2B2F1E]/25 via-transparent to-transparent" />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Featured Wedding Services */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#6B7B3A]">
              Curated Selection
            </p>
            <h2 className="mt-1.5 font-serif text-3xl font-semibold text-[#2B2F1E] sm:text-4xl">
              Featured Wedding Services
            </h2>
          </div>
          <Link
            href="/services"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4F5D2A] transition hover:text-[#6B7B3A] hover:underline underline-offset-4"
          >
            View All Services
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        {featuredServices.length > 0 ? (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredServices.map((service, index) => (
              <motion.div
                key={service._id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.4, delay: Math.min(index * 0.06, 0.3) }}
              >
                <ServiceCard service={service} />
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="mt-10 rounded-2xl border border-dashed border-[#DCE0C8] bg-white px-6 py-14 text-center">
            <p className="font-serif text-xl font-medium text-[#2B2F1E]">
              Wedding services are coming soon
            </p>
            <p className="mt-2 text-sm text-[#6B6F5E]">
              Vendors are publishing curated wedding packages. Browse the
              catalog or sign up as a vendor to list your services.
            </p>
            <div className="mt-5 flex justify-center gap-3">
              <Button
                className="bg-[#6B7B3A] text-white hover:bg-[#4F5D2A]"
                render={<Link href="/services" />}
                nativeButton={false}
              >
                Browse Services
              </Button>
            </div>
          </div>
        )}
      </section>

      {/* Wedding Service Categories */}
      <section className="border-y border-[#E3E5D3] bg-white/75 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#6B7B3A]">
              Explore By Specialty
            </p>
            <h2 className="mt-1.5 font-serif text-3xl font-semibold text-[#2B2F1E] sm:text-4xl">
              Wedding Service Categories
            </h2>
            <p className="mt-2.5 text-sm text-[#6B6F5E] sm:text-base">
              Everything you need for a cohesive celebration — from lush
              botanical florals to heirloom wedding photography.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICE_CATEGORIES.map((category, index) => {
              const count = categoryCounts[category.name] ?? 0;
              return (
                <motion.div
                  key={category.name}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.4, delay: Math.min(index * 0.05, 0.25) }}
                >
                  <Link
                    href={`/services?category=${encodeURIComponent(category.name)}`}
                    className="group relative block overflow-hidden rounded-2xl border border-[#E3E5D3] bg-[#EEF1E1] shadow-xs transition hover:-translate-y-1 hover:shadow-md"
                  >
                    <div className="relative aspect-[16/10] w-full">
                      <Image
                        src={category.image}
                        alt={category.name}
                        fill
                        loading="lazy"
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover transition duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#2B2F1E]/80 via-[#2B2F1E]/25 to-transparent" />
                      <div className="absolute inset-x-0 bottom-0 p-5 text-[#FAF8F1]">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-serif text-lg font-semibold text-white">
                            {category.name}
                          </h3>
                          {count > 0 && (
                            <span className="shrink-0 rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-medium backdrop-blur-xs">
                              {count} {count === 1 ? "listing" : "listings"}
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-xs text-[#EEF1E1]/90">
                          {category.shortDesc}
                        </p>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Why Choose WedPlan? */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#6B7B3A]">
            Thoughtfully Designed
          </p>
          <h2 className="mt-1.5 font-serif text-3xl font-semibold text-[#2B2F1E] sm:text-4xl">
            Why Choose WedPlan?
          </h2>
          <p className="mt-2.5 text-sm text-[#6B6F5E] sm:text-base">
            Built to bring clarity, trust, and ease to every wedding milestone.
          </p>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {WHY_CHOOSE_ITEMS.map((item, index) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.4, delay: index * 0.06 }}
                className="rounded-2xl border border-[#E3E5D3] bg-white p-6 shadow-xs transition hover:-translate-y-0.5 hover:shadow-sm"
              >
                <div className="flex size-11 items-center justify-center rounded-xl bg-[#EEF1E1] text-[#4F5D2A]">
                  <Icon className="size-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 font-serif text-lg font-semibold text-[#2B2F1E]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#6B6F5E]">
                  {item.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Customer Testimonials */}
      <section className="border-t border-[#E3E5D3] bg-[#EEF1E1]/45 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#6B7B3A]">
              Real Celebrations
            </p>
            <h2 className="mt-1.5 font-serif text-3xl font-semibold text-[#2B2F1E] sm:text-4xl">
              Loved by Couples & Vendors
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((t, index) => (
              <motion.figure
                key={t.name}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.4, delay: index * 0.07 }}
                className="flex flex-col justify-between rounded-2xl border border-[#E3E5D3] bg-white p-6 shadow-xs"
              >
                <div>
                  <Quote
                    className="size-7 text-[#6B7B3A]/35"
                    aria-hidden="true"
                  />
                  <blockquote className="mt-3 text-sm leading-relaxed text-[#2B2F1E]/90">
                    &ldquo;{t.quote}&rdquo;
                  </blockquote>
                </div>
                <figcaption className="mt-6 flex items-center gap-3 border-t border-[#E3E5D3]/70 pt-4">
                  <div className="relative size-10 overflow-hidden rounded-full border border-[#E3E5D3]">
                    <Image
                      src={t.avatar}
                      alt={t.name}
                      fill
                      loading="lazy"
                      sizes="40px"
                      className="object-cover"
                    />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#2B2F1E]">
                      {t.name}
                    </p>
                    <p className="text-xs text-[#6B6F5E]">{t.role}</p>
                  </div>
                </figcaption>
              </motion.figure>
            ))}
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}

