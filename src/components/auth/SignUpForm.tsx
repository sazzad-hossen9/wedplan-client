"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Check, Eye, EyeOff, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import {
  getDashboardPathForRole,
  validatePasswordStrength,
} from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ImageUploadField } from "@/components/shared/ImageUploadField";
import { Logo } from "@/components/shared/Logo";
import { GoogleAuthButton } from "./GoogleAuthButton";

export function SignUpForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectParam = searchParams.get("redirect");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<"customer" | "vendor">("customer");
  const [businessName, setBusinessName] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const pwd = validatePasswordStrength(password);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    if (name.trim().length < 2) {
      setErrorMessage("Please enter your full name (at least 2 characters).");
      return;
    }

    if (!pwd.valid) {
      setErrorMessage(
        "Password must be at least 6 characters with at least one uppercase and one lowercase letter.",
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        image: images[0] || undefined,
        role,
        businessName: role === "vendor" ? businessName.trim() : "",
      });

      if (res.error) {
        const msg =
          res.error.message || "Could not create account. Please try again.";
        setErrorMessage(msg);
        toast.error(msg);
        setSubmitting(false);
        return;
      }

      toast.success("Welcome to WedPlan! Your account has been created.");
      const safeRedirect =
        redirectParam &&
        redirectParam.startsWith("/") &&
        !redirectParam.startsWith("//")
          ? redirectParam
          : getDashboardPathForRole(role);

      router.push(safeRedirect);
      router.refresh();
    } catch {
      const msg = "Something went wrong during sign up. Please try again.";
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
          Create Your Account
        </h1>
        <p className="mt-1.5 text-sm text-[#6B6F5E]">
          Join WedPlan to plan your celebration or showcase your wedding
          services.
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
          <Label htmlFor="signup-name">Full Name</Label>
          <Input
            id="signup-name"
            name="name"
            type="text"
            required
            autoComplete="name"
            enterKeyHint="next"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter your full name"
            className="h-10 bg-[#FAF8F1] border-[#DCE0C8]"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="signup-email">Email Address</Label>
          <Input
            id="signup-email"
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
          <Label htmlFor="signup-password">Password</Label>
          <div className="relative">
            <Input
              id="signup-password"
              name="password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="new-password"
              enterKeyHint="next"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a strong password"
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

          {/* Visible password rules */}
          <ul
            aria-label="Password requirements"
            className="mt-2 space-y-1 rounded-lg bg-[#FAF8F1] p-2.5 text-xs border border-[#E3E5D3]"
          >
            {[
              { ok: pwd.minLength, text: "At least 6 characters" },
              { ok: pwd.hasUppercase, text: "At least one uppercase letter (A–Z)" },
              { ok: pwd.hasLowercase, text: "At least one lowercase letter (a–z)" },
            ].map((rule) => (
              <li
                key={rule.text}
                className={`flex items-center gap-1.5 ${
                  rule.ok ? "text-emerald-700" : "text-[#6B6F5E]"
                }`}
              >
                {rule.ok ? (
                  <Check className="size-3.5 shrink-0" aria-hidden="true" />
                ) : (
                  <X className="size-3.5 shrink-0 opacity-60" aria-hidden="true" />
                )}
                <span>{rule.text}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Role Selector (Customer or Vendor only) */}
        <fieldset className="space-y-2">
          <legend className="text-sm font-medium text-[#2B2F1E]">
            Account Role
          </legend>
          <div className="grid grid-cols-2 gap-3">
            {(["customer", "vendor"] as const).map((option) => {
              const selected = role === option;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => setRole(option)}
                  aria-pressed={selected}
                  className={`rounded-xl border px-3.5 py-2.5 text-left transition ${
                    selected
                      ? "border-[#6B7B3A] bg-[#EEF1E1] text-[#2B2F1E] ring-1 ring-[#6B7B3A]"
                      : "border-[#DCE0C8] bg-[#FAF8F1] text-[#6B6F5E] hover:border-[#6B7B3A]/50"
                  }`}
                >
                  <p className="text-sm font-semibold capitalize text-[#2B2F1E]">
                    {option}
                  </p>
                  <p className="text-[11px] text-[#6B6F5E]">
                    {option === "customer"
                      ? "Discover & book services"
                      : "Publish wedding services"}
                  </p>
                </button>
              );
            })}
          </div>
        </fieldset>

        {role === "vendor" && (
          <div className="space-y-1.5">
            <Label htmlFor="signup-business">
              Business Name <span className="text-xs text-[#6B6F5E]">(Optional)</span>
            </Label>
            <Input
              id="signup-business"
              name="businessName"
              type="text"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              placeholder="e.g. Atelier Lumiere Weddings"
              className="h-10 bg-[#FAF8F1] border-[#DCE0C8]"
            />
          </div>
        )}

        {/* Optional Profile Image via server-side ImgBB */}
        <ImageUploadField
          label="Profile Image (Optional)"
          helperText="PNG, JPG, or WEBP up to 5MB"
          multiple={false}
          value={images}
          onChange={setImages}
          disabled={submitting}
        />

        <Button
          type="submit"
          disabled={submitting}
          className="w-full bg-[#6B7B3A] py-3 text-white hover:bg-[#4F5D2A]"
        >
          {submitting ? (
            <>
              <Loader2 className="mr-2 size-4 animate-spin" />
              Creating Account...
            </>
          ) : (
            "Create Account"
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
        Already have an account?{" "}
        <Link
          href="/sign-in"
          className="font-semibold text-[#4F5D2A] hover:underline underline-offset-4"
        >
          Sign In
        </Link>
      </p>
    </div>
  );
}

