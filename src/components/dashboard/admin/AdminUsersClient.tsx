"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertCircle, Eye, Search, ShieldBan, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { ApiClientError } from "@/lib/api/client";
import {
  getAdminUserById,
  getAdminUsers,
  toggleUserBlock,
} from "@/lib/api/admin";
import { formatDisplayDate, getInitials } from "@/lib/constants";
import type { TAdminUser } from "@/types";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { PremiumBadge, StatusBadge } from "@/components/shared/StatusBadge";

export function AdminUsersClient() {
  const [users, setUsers] = useState<TAdminUser[]>([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [detailUser, setDetailUser] = useState<TAdminUser | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const [blockTarget, setBlockTarget] = useState<TAdminUser | null>(null);
  const [updatingBlock, setUpdatingBlock] = useState(false);

  const loadUsers = useCallback(async (q: string, role: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await getAdminUsers(q, role);
      setUsers(res.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load users.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadUsers(search, roleFilter);
    }, 200);
    return () => clearTimeout(timer);
  }, [search, roleFilter, loadUsers]);

  async function openUserDetails(user: TAdminUser) {
    setDetailUser(user);
    setLoadingDetail(true);
    try {
      const res = await getAdminUserById(user.id);
      setDetailUser(res.data);
    } catch {
      // Keep basic user info if detailed fetch fails
    } finally {
      setLoadingDetail(false);
    }
  }

  async function handleConfirmBlockToggle() {
    if (!blockTarget) return;
    setUpdatingBlock(true);
    try {
      const nextBlocked = !blockTarget.isBlocked;
      const res = await toggleUserBlock(blockTarget.id, nextBlocked);
      setUsers((prev) =>
        prev.map((u) => (u.id === blockTarget.id ? res.data : u)),
      );
      toast.success(
        nextBlocked
          ? `${blockTarget.name} has been blocked.`
          : `${blockTarget.name} has been unblocked.`,
      );
      setBlockTarget(null);
    } catch (err) {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : "Could not update user status.",
      );
    } finally {
      setUpdatingBlock(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-[#2B2F1E]">
          Manage Users
        </h1>
        <p className="mt-1 text-sm text-[#6B6F5E]">
          Search registered users, filter by role, inspect account activity, and
          block or unblock access.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#E3E5D3] bg-white p-4 shadow-xs sm:flex-row">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#6B6F5E]"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, or business name..."
            aria-label="Search users"
            className="h-10 bg-[#FAF8F1] pl-9 border-[#DCE0C8]"
          />
        </div>
        <div className="w-full sm:w-48">
          <Select
            value={roleFilter}
            onValueChange={(val) => setRoleFilter(val || "all")}
          >
            <SelectTrigger
              aria-label="Filter by role"
              className="h-10 w-full bg-[#FAF8F1] border-[#DCE0C8]"
            >
              <SelectValue placeholder="All Roles" />
            </SelectTrigger>
            <SelectContent className="bg-white">
              <SelectItem value="all">All Roles</SelectItem>
              <SelectItem value="customer">Customers</SelectItem>
              <SelectItem value="vendor">Vendors</SelectItem>
              <SelectItem value="admin">Admins</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {loading ? (
        <div className="space-y-3 rounded-2xl border border-[#E3E5D3] bg-white p-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-14 w-full rounded-xl bg-[#EEF1E1]" />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
          <AlertCircle className="mx-auto size-10 text-red-500" />
          <p className="mt-2 font-medium text-red-900">{error}</p>
          <Button
            type="button"
            onClick={() => void loadUsers(search, roleFilter)}
            className="mt-4 bg-[#6B7B3A] text-white hover:bg-[#4F5D2A]"
          >
            Retry
          </Button>
        </div>
      ) : users.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#DCE0C8] bg-white px-6 py-14 text-center">
          <p className="font-serif text-xl font-semibold text-[#2B2F1E]">
            No users matched your search
          </p>
        </div>
      ) : (
        <>
          {/* Mobile Vertical Cards */}
          <div className="space-y-4 md:hidden">
            {users.map((u) => (
              <div
                key={u.id}
                className="rounded-2xl border border-[#E3E5D3] bg-white p-4 shadow-xs space-y-3.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar className="size-11 shrink-0 border border-[#E3E5D3]">
                      <AvatarImage src={u.image || undefined} alt={u.name} />
                      <AvatarFallback className="bg-[#EEF1E1] text-xs font-semibold text-[#4F5D2A]">
                        {getInitials(u.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="font-semibold leading-snug text-[#2B2F1E]">
                        {u.name}
                      </p>
                      <p className="break-all text-xs text-[#6B6F5E]">
                        {u.email}
                      </p>
                      {u.businessName && (
                        <p className="mt-0.5 text-xs text-[#6B6F5E]">
                          {u.businessName}
                        </p>
                      )}
                    </div>
                  </div>
                  <StatusBadge status={u.isBlocked ? "blocked" : "active"} />
                </div>

                <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#E3E5D3] bg-[#FAF8F1] px-3.5 py-2.5 text-xs">
                  <span className="rounded-full bg-[#EEF1E1] px-3 py-1 font-semibold capitalize text-[#4F5D2A]">
                    {u.role}
                  </span>
                  {u.role === "vendor" &&
                    (u.isPremium ? (
                      <PremiumBadge compact />
                    ) : (
                      <span className="text-[#6B6F5E]">Free Plan</span>
                    ))}
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => void openUserDetails(u)}
                    className="flex-1 border-[#DCE0C8]"
                  >
                    <Eye className="mr-1.5 size-4" />
                    View
                  </Button>
                  {u.role !== "admin" && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setBlockTarget(u)}
                      className={`flex-1 ${
                        u.isBlocked
                          ? "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                          : "border-red-200 text-red-700 hover:bg-red-50"
                      }`}
                    >
                      {u.isBlocked ? (
                        <>
                          <ShieldCheck className="mr-1.5 size-4" />
                          Unblock
                        </>
                      ) : (
                        <>
                          <ShieldBan className="mr-1.5 size-4" />
                          Block
                        </>
                      )}
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table */}
          <div
            role="region"
            tabIndex={0}
            aria-label="Registered users table"
            className="wedplan-table-wrap hidden rounded-2xl border border-[#E3E5D3] bg-white shadow-xs md:block"
          >
            <Table>
              <TableHeader>
                <TableRow className="bg-[#FAF8F1] hover:bg-[#FAF8F1]">
                  <TableHead className="w-[38%]">User</TableHead>
                  <TableHead className="w-[12%]">Role</TableHead>
                  <TableHead className="w-[14%]">Plan</TableHead>
                  <TableHead className="w-[12%]">Status</TableHead>
                  <TableHead className="w-[24%] text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((u) => (
                  <TableRow key={u.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="size-9 shrink-0 border border-[#E3E5D3]">
                          <AvatarImage src={u.image || undefined} alt={u.name} />
                          <AvatarFallback className="bg-[#EEF1E1] text-xs font-semibold text-[#4F5D2A]">
                            {getInitials(u.name)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <p className="font-medium leading-snug text-[#2B2F1E]">
                            {u.name}
                            {u.businessName ? (
                              <span className="ml-1.5 text-xs font-normal text-[#6B6F5E]">
                                ({u.businessName})
                              </span>
                            ) : null}
                          </p>
                          <p className="break-all text-xs text-[#6B6F5E]">
                            {u.email}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="rounded-full bg-[#EEF1E1] px-3 py-1 text-xs font-semibold capitalize text-[#4F5D2A]">
                        {u.role}
                      </span>
                    </TableCell>
                    <TableCell>
                      {u.role === "vendor" ? (
                        u.isPremium ? (
                          <PremiumBadge compact />
                        ) : (
                          <span className="text-sm text-[#6B6F5E]">Free</span>
                        )
                      ) : (
                        <span className="text-sm text-[#6B6F5E]">—</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={u.isBlocked ? "blocked" : "active"} />
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex flex-wrap justify-end gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => void openUserDetails(u)}
                          className="border-[#DCE0C8]"
                        >
                          <Eye className="mr-1.5 size-4" />
                          View
                        </Button>
                        {u.role !== "admin" && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setBlockTarget(u)}
                            className={
                              u.isBlocked
                                ? "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                                : "border-red-200 text-red-700 hover:bg-red-50"
                            }
                          >
                            {u.isBlocked ? (
                              <>
                                <ShieldCheck className="mr-1.5 size-4" />
                                Unblock
                              </>
                            ) : (
                              <>
                                <ShieldBan className="mr-1.5 size-4" />
                                Block
                              </>
                            )}
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </>
      )}

      {/* User Details Modal */}
      <Dialog
        open={Boolean(detailUser)}
        onOpenChange={(open) => !open && setDetailUser(null)}
      >
        <DialogContent className="bg-white sm:max-w-md">
          {detailUser && (
            <>
              <DialogHeader>
                <DialogTitle className="font-serif text-xl text-[#2B2F1E]">
                  {detailUser.name}
                </DialogTitle>
                <DialogDescription>{detailUser.email}</DialogDescription>
              </DialogHeader>
              <div className="space-y-3 text-sm">
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-[#E3E5D3] p-3">
                    <p className="text-xs text-[#6B6F5E]">Role</p>
                    <p className="mt-0.5 font-medium capitalize text-[#2B2F1E]">
                      {detailUser.role}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#E3E5D3] p-3">
                    <p className="text-xs text-[#6B6F5E]">Account Status</p>
                    <div className="mt-1">
                      <StatusBadge
                        status={detailUser.isBlocked ? "blocked" : "active"}
                      />
                    </div>
                  </div>
                </div>

                {detailUser.businessName && (
                  <div className="rounded-xl border border-[#E3E5D3] p-3">
                    <p className="text-xs text-[#6B6F5E]">Business Name</p>
                    <p className="mt-0.5 font-medium text-[#2B2F1E]">
                      {detailUser.businessName}
                    </p>
                  </div>
                )}

                <div className="rounded-xl border border-[#E3E5D3] p-3">
                  <p className="text-xs text-[#6B6F5E]">Joined</p>
                  <p className="mt-0.5 font-medium text-[#2B2F1E]">
                    {formatDisplayDate(detailUser.createdAt)}
                  </p>
                </div>

                {loadingDetail ? (
                  <Skeleton className="h-16 w-full rounded-xl bg-[#EEF1E1]" />
                ) : (
                  detailUser.stats && (
                    <div className="grid grid-cols-2 gap-3 rounded-xl bg-[#FAF8F1] p-3.5 border border-[#E3E5D3]">
                      {detailUser.role === "vendor" ? (
                        <>
                          <div>
                            <p className="text-xs text-[#6B6F5E]">Services</p>
                            <p className="font-semibold text-[#2B2F1E]">
                              {detailUser.stats.servicesCount}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-[#6B6F5E]">
                              Incoming Bookings
                            </p>
                            <p className="font-semibold text-[#2B2F1E]">
                              {detailUser.stats.vendorBookingsCount}
                            </p>
                          </div>
                        </>
                      ) : (
                        <div>
                          <p className="text-xs text-[#6B6F5E]">
                            Booking Requests
                          </p>
                          <p className="font-semibold text-[#2B2F1E]">
                            {detailUser.stats.customerBookingsCount}
                          </p>
                        </div>
                      )}
                    </div>
                  )
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Block / Unblock Confirm Dialog */}
      <ConfirmDialog
        open={Boolean(blockTarget)}
        onOpenChange={(open) => !open && setBlockTarget(null)}
        title={
          blockTarget?.isBlocked ? "Unblock User Account?" : "Block User Account?"
        }
        description={
          blockTarget?.isBlocked
            ? `Restore full platform access for ${blockTarget.name} (${blockTarget.email})?`
            : `Block ${blockTarget?.name} (${blockTarget?.email})? They will immediately lose access to all protected platform features.`
        }
        confirmLabel={blockTarget?.isBlocked ? "Unblock User" : "Block User"}
        destructive={!blockTarget?.isBlocked}
        loading={updatingBlock}
        onConfirm={handleConfirmBlockToggle}
      />
    </div>
  );
}

