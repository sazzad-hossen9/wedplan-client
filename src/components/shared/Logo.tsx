import Image from "next/image";
import Link from "next/link";

interface LogoProps {
  variant?: "dark" | "light";
  size?: "sm" | "md" | "lg";
  href?: string;
}

const SIZE_CLASSES = {
  sm: "h-11 w-auto",
  md: "h-13 w-auto",
  lg: "h-20 w-auto",
};

export function Logo({
  variant = "dark",
  size = "md",
  href = "/",
}: LogoProps) {
  const isLightOnDark = variant === "light";

  return (
    <Link
      href={href}
      aria-label="WedPlan Home"
      className={`inline-flex items-center group focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6B7B3A] ${
        isLightOnDark
          ? "rounded-2xl bg-[#FAF8F1] px-3.5 py-1.5 shadow-xs"
          : "rounded-lg"
      }`}
    >
      <Image
        src="/images/logo.png"
        alt="WedPlan — Plan, Book, Celebrate"
        width={1024}
        height={682}
        priority
        className={`${SIZE_CLASSES[size]} object-contain transition-transform duration-200 group-hover:scale-[1.03] ${
          isLightOnDark ? "" : "mix-blend-multiply"
        }`}
      />
    </Link>
  );
}
