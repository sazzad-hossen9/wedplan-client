"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  MessageSquarePlus,
  Quote,
  Star,
} from "lucide-react";
import { toast } from "sonner";
import { useSession } from "@/lib/auth-client";
import { ApiClientError } from "@/lib/api/client";
import { createTestimonial, getTestimonials } from "@/lib/api/testimonials";
import { getInitials } from "@/lib/constants";
import type { TTestimonial } from "@/types";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const RATING_LABELS: Record<number, string> = {
  1: "Poor",
  2: "Fair",
  3: "Good",
  4: "Very Good",
  5: "Amazing!",
};

interface TestimonialsSectionProps {
  initialTestimonials: TTestimonial[];
}

export function TestimonialsSection({
  initialTestimonials,
}: TestimonialsSectionProps) {
  const { data: session } = useSession();
  const [testimonials, setTestimonials] =
    useState<TTestimonial[]>(initialTestimonials);
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  // Review modal state
  const [dialogOpen, setDialogOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [roleLabel, setRoleLabel] = useState("");
  const [quote, setQuote] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const total = testimonials.length;

  // Keep fresh if server SSR list was empty on first load
  useEffect(() => {
    if (initialTestimonials.length > 0) return;
    getTestimonials()
      .then((res) => {
        if (res.data?.length) setTestimonials(res.data);
      })
      .catch(() => null);
  }, [initialTestimonials.length]);

  // Auto-rotate testimonials 1 by 1 and loop seamlessly through all reviews
  useEffect(() => {
    if (total <= 1 || paused || dialogOpen) return;

    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % total);
    }, 4200);

    return () => clearInterval(timer);
  }, [total, paused, dialogOpen]);

  function handlePrev() {
    if (total <= 1) return;
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }

  function handleNext() {
    if (total <= 1) return;
    setActiveIndex((prev) => (prev + 1) % total);
  }

  // Pick up to 3 visible cards starting at activeIndex (wrapping smoothly around the list)
  const visibleCount = Math.min(3, total);
  const visibleItems: Array<{ item: TTestimonial; slotKey: string }> = [];
  for (let offset = 0; offset < visibleCount; offset++) {
    const idx = (activeIndex + offset) % total;
    const item = testimonials[idx];
    if (item) {
      visibleItems.push({ item, slotKey: `${item._id}-${offset}` });
    }
  }

  async function handleSubmitReview(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (quote.trim().length < 10) {
      toast.error("Please write at least 10 characters for your review.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await createTestimonial({
        rating,
        quote: quote.trim(),
        roleLabel: roleLabel.trim() || undefined,
      });

      setTestimonials((prev) => [res.data, ...prev]);
      setActiveIndex(0);
      setQuote("");
      setRoleLabel("");
      setRating(5);
      setDialogOpen(false);
      toast.success("Thank you for sharing your review!");
    } catch (err) {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : "Could not submit your review. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  const displayStarValue = hoverRating || rating;

  return (
    <section
      id="testimonials"
      className="border-t border-[#E3E5D3] bg-[#EEF1E1]/45 py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-5 text-center md:flex-row md:text-left">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#6B7B3A]">
              Real Celebrations
            </p>
            <h2 className="mt-1.5 font-serif text-3xl font-semibold text-[#2B2F1E] sm:text-4xl">
              Loved by Couples &amp; Vendors
            </h2>
            <p className="mt-2 text-sm text-[#6B6F5E] sm:text-base">
              Verified ratings and stories shared by couples and wedding
              professionals on WedPlan.
            </p>
          </div>

          <Button
            type="button"
            onClick={() => setDialogOpen(true)}
            className="bg-[#6B7B3A] text-white hover:bg-[#4F5D2A]"
          >
            <MessageSquarePlus className="mr-2 size-4" />
            Write a Review
          </Button>
        </div>

        {total === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-[#DCE0C8] bg-white px-6 py-12 text-center">
            <p className="font-serif text-xl font-semibold text-[#2B2F1E]">
              Be the first to share your WedPlan experience
            </p>
            <p className="mt-1.5 text-sm text-[#6B6F5E]">
              Post a rating and review to help other couples plan their day.
            </p>
          </div>
        ) : (
          <div
            className="mt-10"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={activeIndex}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.35 }}
                className="grid gap-6 md:grid-cols-3"
              >
                {visibleItems.map(({ item, slotKey }, idx) => (
                  <figure
                    key={slotKey}
                    className={`flex flex-col justify-between rounded-2xl border border-[#E3E5D3] bg-white p-6 shadow-xs ${
                      idx > 0 ? "hidden md:flex" : "flex"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <div
                          className="flex items-center gap-0.5"
                          aria-label={`${item.rating} out of 5 stars`}
                        >
                          {Array.from({ length: 5 }).map((_, starIdx) => (
                            <Star
                              key={starIdx}
                              className={`size-4 ${
                                starIdx < item.rating
                                  ? "fill-[#C8A96A] text-[#C8A96A]"
                                  : "text-[#DCE0C8]"
                              }`}
                              aria-hidden="true"
                            />
                          ))}
                        </div>
                        <Quote
                          className="size-6 text-[#6B7B3A]/30"
                          aria-hidden="true"
                        />
                      </div>

                      <blockquote className="mt-4 text-sm leading-relaxed text-[#2B2F1E]/90">
                        &ldquo;{item.quote}&rdquo;
                      </blockquote>
                    </div>

                    <figcaption className="mt-6 flex items-center gap-3 border-t border-[#E3E5D3]/70 pt-4">
                      <Avatar className="size-10 border border-[#E3E5D3]">
                        <AvatarImage
                          src={item.image || undefined}
                          alt={item.name}
                        />
                        <AvatarFallback className="bg-[#EEF1E1] text-xs font-semibold text-[#4F5D2A]">
                          {getInitials(item.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#2B2F1E]">
                          {item.name}
                        </p>
                        <p className="truncate text-xs text-[#6B6F5E]">
                          {item.roleLabel}
                        </p>
                      </div>
                    </figcaption>
                  </figure>
                ))}
              </motion.div>
            </AnimatePresence>

            {/* Carousel Controls & Loop Dots */}
            {total > 1 && (
              <div className="mt-8 flex items-center justify-center gap-4">
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  onClick={handlePrev}
                  aria-label="Previous testimonial"
                  className="rounded-full border-[#DCE0C8] bg-white hover:bg-[#EEF1E1]"
                >
                  <ChevronLeft className="size-4" />
                </Button>

                <div className="flex items-center gap-2">
                  {testimonials.map((t, idx) => (
                    <button
                      key={t._id}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      aria-label={`Show review ${idx + 1}`}
                      className={`h-2.5 rounded-full transition-all ${
                        idx === activeIndex
                          ? "w-7 bg-[#6B7B3A]"
                          : "w-2.5 bg-[#DCE0C8] hover:bg-[#6B7B3A]/50"
                      }`}
                    />
                  ))}
                </div>

                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  onClick={handleNext}
                  aria-label="Next testimonial"
                  className="rounded-full border-[#DCE0C8] bg-white hover:bg-[#EEF1E1]"
                >
                  <ChevronRight className="size-4" />
                </Button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Write a Review Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="bg-white sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-serif text-2xl text-[#2B2F1E]">
              Share Your WedPlan Experience
            </DialogTitle>
            <DialogDescription>
              Rate your experience and leave a short review for couples &amp;
              vendors.
            </DialogDescription>
          </DialogHeader>

          {!session?.user ? (
            <div className="space-y-4 py-3 text-center">
              <p className="text-sm text-[#6B6F5E]">
                Please sign in to post a verified rating and review on WedPlan.
              </p>
              <Button
                className="w-full bg-[#6B7B3A] text-white hover:bg-[#4F5D2A]"
                render={<Link href="/sign-in?redirect=/#testimonials" />}
                nativeButton={false}
              >
                Sign In to Write a Review
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmitReview} className="space-y-5">
              {/* Interactive Star Picker */}
              <div className="space-y-2">
                <Label>Your Rating</Label>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                        onClick={() => setRating(star)}
                        aria-label={`Rate ${star} out of 5 stars`}
                        className="rounded-md p-1 transition hover:scale-110 focus-visible:outline-2 focus-visible:outline-[#6B7B3A]"
                      >
                        <Star
                          className={`size-7 transition ${
                            star <= displayStarValue
                              ? "fill-[#C8A96A] text-[#C8A96A]"
                              : "text-[#DCE0C8]"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                  <span className="text-sm font-medium text-[#4F5D2A]">
                    {displayStarValue} / 5 — {RATING_LABELS[displayStarValue]}
                  </span>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="review-role-label">
                  Event or Role{" "}
                  <span className="text-xs font-normal text-[#6B6F5E]">
                    (Optional)
                  </span>
                </Label>
                <Input
                  id="review-role-label"
                  value={roleLabel}
                  onChange={(e) => setRoleLabel(e.target.value)}
                  maxLength={60}
                  placeholder="e.g. Garden Wedding Couple, Bridal Studio"
                  className="h-10 border-[#DCE0C8] bg-[#FAF8F1]"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="review-quote">Your Review</Label>
                  <span className="text-xs text-[#6B6F5E]">
                    {quote.length} / 500
                  </span>
                </div>
                <Textarea
                  id="review-quote"
                  required
                  rows={4}
                  minLength={10}
                  maxLength={500}
                  value={quote}
                  onChange={(e) => setQuote(e.target.value)}
                  placeholder="Tell others how WedPlan helped with your wedding planning or business..."
                  className="border-[#DCE0C8] bg-[#FAF8F1]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setDialogOpen(false)}
                  className="border-[#DCE0C8]"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={submitting}
                  className="bg-[#6B7B3A] text-white hover:bg-[#4F5D2A]"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="mr-2 size-4 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    "Post Review"
                  )}
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}

