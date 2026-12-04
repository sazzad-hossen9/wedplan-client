import type { Metadata } from "next";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { SignUpForm } from "@/components/auth/SignUpForm";

export const metadata: Metadata = {
  title: "Sign Up",
  description: "Create your WedPlan customer or wedding vendor account.",
};

export default function SignUpPage() {
  return (
    <Suspense
      fallback={<Skeleton className="h-[560px] w-full rounded-3xl bg-[#EEF1E1]" />}
    >
      <SignUpForm />
    </Suspense>
  );
}

