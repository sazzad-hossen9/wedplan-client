import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="border-t border-[#4F5D2A] bg-[#4F5D2A] text-[#FAF8F1]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-3">
            <Logo variant="light" />
            <p className="text-sm leading-relaxed text-[#EEF1E1]/85">
              Plan. Celebrate. Remember. Connect with vetted wedding vendors,
              compare curated packages, and coordinate your big day in one calm
              workspace.
            </p>
          </div>

          {/* Quick Links (only existing pages) */}
          <div>
            <h3 className="font-serif text-base font-semibold text-white">
              Quick Links
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[#EEF1E1]/85">
              <li>
                <Link
                  href="/"
                  className="transition hover:text-white hover:underline underline-offset-4"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/services"
                  className="transition hover:text-white hover:underline underline-offset-4"
                >
                  Browse Services
                </Link>
              </li>
              <li>
                <Link
                  href="/sign-in"
                  className="transition hover:text-white hover:underline underline-offset-4"
                >
                  Sign In
                </Link>
              </li>
              <li>
                <Link
                  href="/sign-up"
                  className="transition hover:text-white hover:underline underline-offset-4"
                >
                  Sign Up
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="font-serif text-base font-semibold text-white">
              Contact Us
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-[#EEF1E1]/85">
              <li className="flex items-center gap-2.5">
                <Mail className="size-4 shrink-0 text-[#C8A96A]" aria-hidden="true" />
                <a
                  href="mailto:sazzad967@gmail.com"
                  className="transition hover:text-white"
                >
                  sazzad967@gmail.com
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="size-4 shrink-0 text-[#C8A96A]" aria-hidden="true" />
                <a
                  href="tel:01635692211"
                  className="transition hover:text-white"
                >
                  01635692211
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <MapPin className="size-4 shrink-0 text-[#C8A96A]" aria-hidden="true" />
                <span>Dhaka, Bangladesh</span>
              </li>
            </ul>
          </div>

          {/* Social Links */}
          <div>
            <h3 className="font-serif text-base font-semibold text-white">
              Follow Us
            </h3>
            <p className="mt-3 text-sm text-[#EEF1E1]/80">
              Wedding inspiration, real celebrations, and seasonal florals.
            </p>
            <div className="mt-4 flex items-center gap-3">
              {/* Facebook */}
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                aria-label="WedPlan on Facebook"
                className="flex size-10 items-center justify-center rounded-full border border-[#FAF8F1]/25 bg-[#FAF8F1]/10 text-[#FAF8F1] transition hover:border-[#C8A96A] hover:bg-[#6B7B3A]"
              >
                <svg viewBox="0 0 24 24" className="size-4.5 fill-current" aria-hidden="true">
                  <path d="M13.5 21v-8.2h2.75l.41-3.2H13.5V7.55c0-.93.26-1.56 1.59-1.56h1.7V3.13A22.8 22.8 0 0 0 14.3 3c-2.46 0-4.15 1.5-4.15 4.27V9.6H7.4v3.2h2.75V21h3.35Z" />
                </svg>
              </a>
              {/* Instagram */}
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="WedPlan on Instagram"
                className="flex size-10 items-center justify-center rounded-full border border-[#FAF8F1]/25 bg-[#FAF8F1]/10 text-[#FAF8F1] transition hover:border-[#C8A96A] hover:bg-[#6B7B3A]"
              >
                <svg viewBox="0 0 24 24" className="size-4.5 fill-none stroke-current" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect width="18" height="18" x="3" y="3" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="1" className="fill-current stroke-none" />
                </svg>
              </a>
              {/* Pinterest */}
              <a
                href="https://pinterest.com"
                target="_blank"
                rel="noreferrer"
                aria-label="WedPlan on Pinterest"
                className="flex size-10 items-center justify-center rounded-full border border-[#FAF8F1]/25 bg-[#FAF8F1]/10 text-[#FAF8F1] transition hover:border-[#C8A96A] hover:bg-[#6B7B3A]"
              >
                <svg viewBox="0 0 24 24" className="size-4.5 fill-current" aria-hidden="true">
                  <path d="M12.02 3C7.05 3 4.5 6.32 4.5 9.94c0 1.67.89 3.74 2.31 4.4.22.1.34.05.39-.15.04-.15.22-.9.3-1.24.03-.11.01-.21-.07-.31-.47-.57-.85-1.61-.85-2.59 0-2.5 1.9-4.92 5.13-4.92 2.79 0 4.74 1.9 4.74 4.62 0 3.07-1.56 5.2-3.58 5.2-1.12 0-1.96-.93-1.69-2.06.32-1.36.95-2.83.95-3.81 0-.88-.47-1.61-1.45-1.61-1.15 0-2.07 1.19-2.07 2.78 0 1.01.34 1.7.34 1.7s-1.14 4.82-1.35 5.71c-.36 1.54-.05 3.43-.03 3.62.02.11.15.14.21.06.09-.12 1.24-1.54 1.63-2.96.11-.4.64-2.46.64-2.46.34.64 1.32 1.18 2.36 1.18 3.11 0 5.22-2.83 5.22-6.62C19.5 6.08 16.47 3 12.02 3Z" />
                </svg>
              </a>
              {/* YouTube */}
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                aria-label="WedPlan on YouTube"
                className="flex size-10 items-center justify-center rounded-full border border-[#FAF8F1]/25 bg-[#FAF8F1]/10 text-[#FAF8F1] transition hover:border-[#C8A96A] hover:bg-[#6B7B3A]"
              >
                <svg viewBox="0 0 24 24" className="size-4.5 fill-current" aria-hidden="true">
                  <path d="M21.58 7.19a2.5 2.5 0 0 0-1.76-1.77C18.25 5 12 5 12 5s-6.25 0-7.82.42a2.5 2.5 0 0 0-1.76 1.77C2 8.77 2 12 2 12s0 3.23.42 4.81a2.5 2.5 0 0 0 1.76 1.77C5.75 19 12 19 12 19s6.25 0 7.82-.42a2.5 2.5 0 0 0 1.76-1.77C22 15.23 22 12 22 12s0-3.23-.42-4.81ZM10 15.2V8.8L15.5 12 10 15.2Z" />
                </svg>
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-[#FAF8F1]/15 pt-6 text-center text-xs text-[#EEF1E1]/75">
          &copy; 2026 WedPlan. All rights reserved.
        </div>
      </div>
    </footer>
  );
}

