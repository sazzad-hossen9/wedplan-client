"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { getDashboardPathForRole } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Logo } from "@/components/shared/Logo";
import { GoogleAuthButton } from "./GoogleAuthButton";

export function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectParam = searchParams.get("redirect");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    if (!email.trim() || !password) {
      setErrorMessage("Please enter both your email address and password.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await authClient.signIn.email({
        email: email.trim().toLowerCase(),
        password,
      });

      if (res.error) {
        const msg =
          res.error.message || "Invalid email or password. Please try again.";
        setErrorMessage(msg);
        toast.error(msg);
        setSubmitting(false);
        return;
      }

      const sessionRes = await authClient.getSession();
      const user = sessionRes?.data?.user as
        | { role?: string; isBlocked?: boolean }
        | undefined;

      if (user?.isBlocked) {
        await authClient.signOut();
        const blockedMsg =
          "Your account has been blocked by an administrator. Please contact support.";
        setErrorMessage(blockedMsg);
        toast.error(blockedMsg);
        setSubmitting(false);
        return;
      }

      const role = user?.role || "customer";
      toast.success("Signed in successfully!");

      const safeRedirect =
        redirectParam &&
        redirectParam.startsWith("/") &&
        !redirectParam.startsWith("//")
          ? redirectParam
          : getDashboardPathForRole(role);

      router.push(safeRedirect);
      router.refresh();
    } catch {
      const msg = "Unable to sign in right now. Please try again.";
      setErrorMessage(msg);
      toast.error(msg);
      setSubmitting(false);
    }
  }

  return (
    <div className="rounded-3xl border border-[#E3E5D3] bg-white p-7 shadow-sm sm:p-8">
      <div className="flex flex-col items-center text-center">
        <Logo size="lg" />
        <h1 className="mt-5 font-serif text-3xl font-semibold text-[#2B2F1E]">
          Welcome Back!
        </h1>
        <p className="mt-1.5 text-sm text-[#6B6F5E]">
          Sign in to your WedPlan account to continue planning.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-7 space-y-4" noValidate>
        {errorMessage && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
          >
            {errorMessage}
          </div>
        )}

        <div className="space-y-1.5">
          <Label htmlFor="signin-email">Email Address</Label>
          <Input
            id="signin-email"
            name="email"
            type="email"
            required
            autoComplete="username"
            spellCheck={false}
            enterKeyHint="next"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="h-10 bg-[#FAF8F1] border-[#DCE0C8]"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="signin-password">Password</Label>
          <div className="relative">
            <Input
              id="signin-password"
              name="password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              enterKeyHint="done"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="h-10 bg-[#FAF8F1] pr-10 border-[#DCE0C8]"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B6F5E] hover:text-[#2B2F1E]"
            >
              {showPassword ? (
                <EyeOff className="size-4" />
              ) : (
                <Eye className="size-4" />
              )}
            </button>
          </div>
        </div>

        <Button
          type="submit"
          disabled={submitting}
          className="w-full bg-[#6B7B3A] py-3 text-white hover:bg-[#4F5D2A]"
        >
          {submitting ? (
            <>
              <Loader2 className="mr-2 size-4 animate-spin" />
              Signing In...
            </>
          ) : (
            "Sign In"
          )}
        </Button>
      </form>

      <div className="my-5 flex items-center gap-3">
        <div className="h-px flex-1 bg-[#E3E5D3]" />
        <span className="text-xs text-[#6B6F5E]">Or continue with</span>
        <div className="h-px flex-1 bg-[#E3E5D3]" />
      </div>

      <GoogleAuthButton
        callbackURL={redirectParam || "/dashboard"}
        label="Continue with Google"
      />

      <p className="mt-6 text-center text-sm text-[#6B6F5E]">
        Don&apos;t have an account?{" "}
        <Link
          href="/sign-up"
          className="font-semibold text-[#4F5D2A] hover:underline underline-offset-4"
        >
          Sign Up
        </Link>
      </p>
    </div>
  );
}

