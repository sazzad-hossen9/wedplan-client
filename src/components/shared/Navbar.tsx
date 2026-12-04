"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  ChevronDown,
} from "lucide-react";
import { toast } from "sonner";
import { signOut, useSession } from "@/lib/auth-client";
import { getDashboardPathForRole, getInitials } from "@/lib/constants";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Logo } from "./Logo";

const BASE_NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Browse Services" },
];

function getRoleNavLink(role?: string) {
  if (role === "vendor") {
    return { href: "/dashboard/vendor/add-service", label: "Add Service" };
  }
  if (role === "admin") {
    return { href: "/dashboard/admin", label: "Dashboard" };
  }
  return { href: "/dashboard/customer/bookings", label: "My Bookings" };
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const user = session?.user;
  const role = (user as { role?: string } | undefined)?.role || "customer";
  const dashboardHref = getDashboardPathForRole(role);
  const profileHref =
    role === "admin" ? "/dashboard/admin" : `/dashboard/${role}/profile`;
  const navLinks = user
    ? [...BASE_NAV_LINKS, getRoleNavLink(role)]
    : BASE_NAV_LINKS;

  async function handleLogout() {
    setSigningOut(true);
    try {
      await signOut();
      toast.success("Signed out successfully");
      setMobileOpen(false);
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Could not sign out. Please try again.");
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[#E3E5D3] bg-[#FAF8F1]/95 backdrop-blur-md">
      <div className="mx-auto flex h-[74px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Logo size="md" />

        {/* Desktop Nav */}
        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`rounded-lg px-4 py-2.5 text-[15px] font-medium transition-colors ${
                  active
                    ? "bg-[#EEF1E1] text-[#4F5D2A] underline decoration-[#6B7B3A] decoration-2 underline-offset-4"
                    : "text-[#2B2F1E]/85 hover:bg-[#EEF1E1]/60 hover:text-[#4F5D2A]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Auth Area */}
        <div className="hidden items-center gap-3 md:flex">
          {isPending ? (
            <div className="h-9 w-28 animate-pulse rounded-lg bg-[#EEF1E1]" />
          ) : user ? (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <button
                    type="button"
                    className="flex items-center gap-2.5 rounded-full border border-[#E3E5D3] bg-white py-1 pl-1.5 pr-3 text-sm font-medium text-[#2B2F1E] shadow-xs transition hover:border-[#6B7B3A]/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6B7B3A]"
                  />
                }
              >
                <Avatar className="size-7 border border-[#E3E5D3]">
                  <AvatarImage
                    src={user.image || undefined}
                    alt={user.name || "User avatar"}
                  />
                  <AvatarFallback className="bg-[#EEF1E1] text-xs font-semibold text-[#4F5D2A]">
                    {getInitials(user.name)}
                  </AvatarFallback>
                </Avatar>
                <span className="max-w-36 truncate">{user.name}</span>
                <ChevronDown className="size-4 text-[#6B6F5E]" aria-hidden="true" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 bg-white p-1.5">
                <div className="px-2.5 py-2">
                  <p className="truncate text-sm font-semibold text-[#2B2F1E]">
                    {user.name}
                  </p>
                  <p className="truncate text-xs text-[#6B6F5E]">{user.email}</p>
                  <span className="mt-1 inline-block rounded-full bg-[#EEF1E1] px-2 py-0.5 text-[11px] font-medium capitalize text-[#4F5D2A]">
                    {role}
                  </span>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="cursor-pointer py-2"
                  onClick={() => router.push(dashboardHref)}
                >
                  <LayoutDashboard className="size-4 text-[#6B7B3A]" />
                  <span>Dashboard</span>
                </DropdownMenuItem>
                {role !== "admin" && (
                  <DropdownMenuItem
                    className="cursor-pointer py-2"
                    onClick={() => router.push(profileHref)}
                  >
                    <Settings className="size-4 text-[#6B7B3A]" />
                    <span>Profile Settings</span>
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  variant="destructive"
                  disabled={signingOut}
                  className="cursor-pointer py-2"
                  onClick={handleLogout}
                >
                  <LogOut className="size-4" />
                  <span>{signingOut ? "Signing out..." : "Logout"}</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <>
              <Button
                variant="ghost"
                className="text-[#2B2F1E] hover:bg-[#EEF1E1] hover:text-[#4F5D2A]"
                render={<Link href="/sign-in" />}
                nativeButton={false}
              >
                Sign In
              </Button>
              <Button
                className="bg-[#6B7B3A] text-white hover:bg-[#4F5D2A]"
                render={<Link href="/sign-up" />}
                nativeButton={false}
              >
                Sign Up
              </Button>
            </>
          )}
        </div>

        {/* Mobile Menu Trigger */}
        <div className="md:hidden">
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Open navigation menu"
                />
              }
            >
              <Menu className="size-5 text-[#2B2F1E]" />
            </SheetTrigger>
            <SheetContent side="right" className="w-72 bg-[#FAF8F1] p-6">
              <SheetHeader className="text-left">
                <SheetTitle>
                  <Logo />
                </SheetTitle>
              </SheetHeader>
              <div className="mt-6 flex flex-col gap-2">
                {navLinks.map((link) => {
                  const active =
                    link.href === "/"
                      ? pathname === "/"
                      : pathname.startsWith(link.href);
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      aria-current={active ? "page" : undefined}
                      onClick={() => setMobileOpen(false)}
                      className={`rounded-lg px-3 py-2.5 text-sm font-medium ${
                        active
                          ? "bg-[#EEF1E1] text-[#4F5D2A]"
                          : "text-[#2B2F1E] hover:bg-[#EEF1E1]/60"
                      }`}
                    >
                      {link.label}
                    </Link>
                  );
                })}

                <div className="my-3 h-px bg-[#E3E5D3]" />

                {user ? (
                  <>
                    <div className="flex items-center gap-3 rounded-lg bg-white p-3 border border-[#E3E5D3]">
                      <Avatar className="size-9">
                        <AvatarImage
                          src={user.image || undefined}
                          alt={user.name || "User"}
                        />
                        <AvatarFallback className="bg-[#EEF1E1] text-xs font-semibold text-[#4F5D2A]">
                          {getInitials(user.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#2B2F1E]">
                          {user.name}
                        </p>
                        <p className="truncate text-xs capitalize text-[#6B6F5E]">
                          {role}
                        </p>
                      </div>
                    </div>
                    <Link
                      href={dashboardHref}
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-[#2B2F1E] hover:bg-[#EEF1E1]"
                    >
                      <LayoutDashboard className="size-4 text-[#6B7B3A]" />
                      Dashboard
                    </Link>
                    {role !== "admin" && (
                      <Link
                        href={profileHref}
                        onClick={() => setMobileOpen(false)}
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-[#2B2F1E] hover:bg-[#EEF1E1]"
                      >
                        <Settings className="size-4 text-[#6B7B3A]" />
                        Profile Settings
                      </Link>
                    )}
                    <Button
                      variant="outline"
                      disabled={signingOut}
                      onClick={handleLogout}
                      className="mt-2 justify-start border-red-200 text-red-700 hover:bg-red-50"
                    >
                      <LogOut className="mr-2 size-4" />
                      {signingOut ? "Signing out..." : "Logout"}
                    </Button>
                  </>
                ) : (
                  <div className="flex flex-col gap-2">
                    <Button
                      variant="outline"
                      className="w-full border-[#6B7B3A]/40 text-[#4F5D2A]"
                      render={
                        <Link
                          href="/sign-in"
                          onClick={() => setMobileOpen(false)}
                        />
                      }
                      nativeButton={false}
                    >
                      Sign In
                    </Button>
                    <Button
                      className="w-full bg-[#6B7B3A] text-white hover:bg-[#4F5D2A]"
                      render={
                        <Link
                          href="/sign-up"
                          onClick={() => setMobileOpen(false)}
                        />
                      }
                      nativeButton={false}
                    >
                      Sign Up
                    </Button>
                  </div>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

