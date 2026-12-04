import type { Metadata } from "next";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { SignInForm } from "@/components/auth/SignInForm";

export const metadata: Metadata = {
  title: "Sign In",
  description: "Sign in to your WedPlan account.",
};

export default function SignInPage() {
  return (
    <Suspense
      fallback={<Skeleton className="h-[440px] w-full rounded-3xl bg-[#EEF1E1]" />}
    >
      <SignInForm />
    </Suspense>
  );
}

