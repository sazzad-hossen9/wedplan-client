import Link from "next/link";

interface LogoProps {
  variant?: "dark" | "light";
  href?: string;
}

export function Logo({ variant = "dark", href = "/" }: LogoProps) {
  const textColor = variant === "light" ? "text-[#FAF8F1]" : "text-[#2B2F1E]";
  const iconColor = variant === "light" ? "text-[#EEF1E1]" : "text-[#6B7B3A]";

  return (
    <Link
      href={href}
      className="inline-flex items-center gap-2.5 group focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6B7B3A] rounded-md"
    >
      <span
        className={`flex size-9 items-center justify-center rounded-full border ${
          variant === "light"
            ? "border-[#FAF8F1]/25 bg-[#FAF8F1]/10"
            : "border-[#6B7B3A]/25 bg-[#EEF1E1]"
        } transition-transform duration-200 group-hover:scale-105`}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className={`size-5 ${iconColor}`}
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 20.5s-7.5-4.7-7.5-10.6A4.4 4.4 0 0 1 12 6.8a4.4 4.4 0 0 1 7.5 3.1c0 5.9-7.5 10.6-7.5 10.6Z" />
          <path d="M12 15.5V9.5" />
          <path d="M12 12.2c1.2-.2 2.2-1 2.6-2.1" />
          <path d="M12 13.4c-1.2-.2-2.2-1-2.6-2.1" />
        </svg>
      </span>
      <span
        className={`font-serif text-xl font-semibold tracking-tight ${textColor}`}
      >
        WedPlan
      </span>
    </Link>
  );
}

