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
                  href="mailto:hello@wedplan.com"
                  className="transition hover:text-white"
                >
                  hello@wedplan.com
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="size-4 shrink-0 text-[#C8A96A]" aria-hidden="true" />
                <span>+1 (512) 555-0194</span>
              </li>
              <li className="flex items-center gap-2.5">
                <MapPin className="size-4 shrink-0 text-[#C8A96A]" aria-hidden="true" />
                <span>410 Botanical Way, Austin, TX</span>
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
              {[
                { label: "Instagram", href: "https://instagram.com", icon: "IG" },
                { label: "Pinterest", href: "https://pinterest.com", icon: "PI" },
                { label: "Facebook", href: "https://facebook.com", icon: "FB" },
                { label: "YouTube", href: "https://youtube.com", icon: "YT" },
              ].map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`WedPlan on ${social.label}`}
                  className="flex size-9 items-center justify-center rounded-full border border-[#FAF8F1]/25 bg-[#FAF8F1]/10 text-xs font-semibold text-[#FAF8F1] transition hover:bg-[#6B7B3A] hover:border-[#6B7B3A]"
                >
                  {social.icon}
                </a>
              ))}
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

