import Link from "next/link";
import { Compass } from "lucide-react";
import { Footer } from "@/components/shared/Footer";
import { Navbar } from "@/components/shared/Navbar";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F1]">
      <Navbar />
      <main className="flex flex-1 items-center justify-center px-4 py-20 sm:px-6">
        <div className="w-full max-w-lg rounded-3xl border border-[#E3E5D3] bg-white p-10 text-center shadow-sm">
          <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-[#EEF1E1] text-[#6B7B3A]">
            <Compass className="size-8" aria-hidden="true" />
          </div>
          <p className="mt-5 text-xs font-semibold uppercase tracking-widest text-[#6B7B3A]">
            Error 404
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-[#2B2F1E] sm:text-4xl">
            Oops! This page wandered off.
          </h1>
          <p className="mt-3 text-sm text-[#6B6F5E]">
            The page you are looking for might have been moved, renamed, or no
            longer exists.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Button
              className="bg-[#6B7B3A] text-white hover:bg-[#4F5D2A]"
              render={<Link href="/" />}
              nativeButton={false}
            >
              Go to Home
            </Button>
            <Button
              variant="outline"
              className="border-[#DCE0C8]"
              render={<Link href="/services" />}
              nativeButton={false}
            >
              Browse Services
            </Button>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

