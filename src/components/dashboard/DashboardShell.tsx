"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  Briefcase,
  CalendarCheck2,
  CreditCard,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  PlusCircle,
  ReceiptText,
  Settings,
  ShieldCheck,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { signOut } from "@/lib/auth-client";
import { getInitials } from "@/lib/constants";
import type { UserRole } from "@/types";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Logo } from "@/components/shared/Logo";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const ROLE_NAV: Record<UserRole, NavItem[]> = {
  customer: [
    { label: "Overview", href: "/dashboard/customer", icon: LayoutDashboard },
    {
      label: "My Bookings",
      href: "/dashboard/customer/bookings",
      icon: CalendarCheck2,
    },
    {
      label: "Profile Settings",
      href: "/dashboard/customer/profile",
      icon: Settings,
    },
  ],
  vendor: [
    { label: "Overview", href: "/dashboard/vendor", icon: LayoutDashboard },
    {
      label: "My Services",
      href: "/dashboard/vendor/services",
      icon: Briefcase,
    },
    {
      label: "Add Service",
      href: "/dashboard/vendor/add-service",
      icon: PlusCircle,
    },
    {
      label: "Booking Requests",
      href: "/dashboard/vendor/bookings",
      icon: CalendarCheck2,
    },
    {
      label: "Subscription",
      href: "/dashboard/vendor/subscription",
      icon: CreditCard,
    },
    {
      label: "Profile Settings",
      href: "/dashboard/vendor/profile",
      icon: Settings,
    },
  ],
  admin: [
    { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
    { label: "Manage Users", href: "/dashboard/admin/users", icon: Users },
    {
      label: "Manage Services",
      href: "/dashboard/admin/services",
      icon: ShieldCheck,
    },
    {
      label: "Transactions",
      href: "/dashboard/admin/transactions",
      icon: ReceiptText,
    },
  ],
};

interface DashboardShellProps {
  user: {
    id: string;
    name: string;
    email: string;
    image: string | null;
    role: UserRole;
    businessName?: string;
    subscriptionPlan?: "free" | "premium";
  };
  children: React.ReactNode;
}

export function DashboardShell({ user, children }: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const navItems = ROLE_NAV[user.role] || ROLE_NAV.customer;

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await signOut();
      toast.success("Signed out successfully");
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Failed to sign out");
      setLoggingOut(false);
    }
  }

  function renderSidebarContent(onNavigate?: () => void) {
    return (
      <div className="flex h-full flex-col bg-[#4F5D2A] text-[#FAF8F1]">
        <div className="px-5 py-5 border-b border-[#FAF8F1]/15">
          <Logo variant="light" />
        </div>

        {/* User Badge */}
        <div className="px-5 py-5 border-b border-[#FAF8F1]/15">
          <div className="flex items-center gap-3">
            <Avatar className="size-11 border-2 border-[#FAF8F1]/25">
              <AvatarImage src={user.image || undefined} alt={user.name} />
              <AvatarFallback className="bg-[#6B7B3A] text-xs font-semibold text-white">
                {getInitials(user.name)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">
                {user.role === "vendor" && user.businessName
                  ? user.businessName
                  : user.name}
              </p>
              <p className="truncate text-xs capitalize text-[#EEF1E1]/75">
                {user.role === "vendor" && user.subscriptionPlan === "premium"
                  ? "Premium Vendor"
                  : `${user.role} Workspace`}
              </p>
            </div>
          </div>
        </div>

        {/* Role Nav Links */}
        <nav
          aria-label="Dashboard navigation"
          className="flex-1 space-y-1 overflow-y-auto px-3 py-4"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const isRoot =
              item.href === `/dashboard/${user.role}`;
            const active = isRoot
              ? pathname === item.href
              : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${active
                    ? "bg-[#6B7B3A] text-white shadow-xs"
                    : "text-[#EEF1E1]/85 hover:bg-white/10 hover:text-white"
                  }`}
              >
                <Icon className="size-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Bottom Utility Links */}
        <div className="border-t border-[#FAF8F1]/15 p-3 space-y-1">
          <Link
            href="/"
            onClick={onNavigate}
            className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#EEF1E1]/85 transition hover:bg-white/10 hover:text-white"
          >
            <Home className="size-4 shrink-0" aria-hidden="true" />
            <span>Back to Home</span>
          </Link>
          <button
            type="button"
            disabled={loggingOut}
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#EEF1E1]/85 transition hover:bg-red-500/20 hover:text-white disabled:opacity-60"
          >
            <LogOut className="size-4 shrink-0" aria-hidden="true" />
            <span>{loggingOut ? "Signing out..." : "Logout"}</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#FAF8F1]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">
        <div className="sticky top-0 h-screen">{renderSidebarContent()}</div>
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Mobile / Compact Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#E3E5D3] bg-[#FAF8F1]/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="lg:hidden">
              <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                <SheetTrigger
                  render={
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Open dashboard menu"
                    />
                  }
                >
                  <Menu className="size-5 text-[#2B2F1E]" />
                </SheetTrigger>
                <SheetContent side="left" className="w-64 p-0 border-0">
                  <SheetHeader className="sr-only">
                    <SheetTitle>Dashboard Navigation</SheetTitle>
                  </SheetHeader>
                  {renderSidebarContent(() => setMobileOpen(false))}
                </SheetContent>
              </Sheet>
            </div>
            <div className="lg:hidden">
              <Logo size="sm" />
            </div>
            <div className="hidden lg:block">
              <p className="text-xs font-medium uppercase tracking-wider text-[#6B7B3A]">
                {user.role} Dashboard
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              className="border-[#DCE0C8] bg-white text-[#2B2F1E] hover:bg-[#EEF1E1]"
              render={<Link href="/services" />}
              nativeButton={false}
            >
              Browse Services
            </Button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  );
}

