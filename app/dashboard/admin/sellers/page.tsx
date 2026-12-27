"use client";

import React from "react";
import { DashboardShell } from "@/components/dashboard/shell";
import { ErrorBox, LoadingRows, Pager, StatusBadge, inputClass, useApi } from "@/components/dashboard/ui";
import { apiFetch, ApiError, formatDate, type AdminUser, type Paged } from "@/lib/api";
import { useToast } from "@/components/toaster";

export default function AdminSellersPage() {
  return (
    <DashboardShell area="admin" title="Manage Sellers">
      <Body />
    </DashboardShell>
  );
}

function Body() {
  const toast = useToast();
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("");
  const [page, setPage] = React.useState(1);
  const params = new URLSearchParams({ page: String(page), limit: "20" });
  if (search.trim()) params.set("search", search.trim());
  if (statusFilter) params.set("sellerStatus", statusFilter);
  const { data, loading, error, reload } = useApi<{ users: AdminUser[] } & Paged>(`/api/users/admin/sellers?${params.toString()}`);
  const [busyId, setBusyId] = React.useState("");

  async function setSellerStatus(user: AdminUser, sellerStatus: string) {
    setBusyId(user.id);
    try {
      await apiFetch(`/api/users/admin/users/${user.id}/seller-status`, { method: "PATCH", body: { sellerStatus } });
      toast(`Seller status for ${user.name}: ${sellerStatus}.`);
      await reload();
    } catch (e) {
      toast(e instanceof ApiError ? e.message : "Action failed.", "error");
    } finally {
      setBusyId("");
    }
  }

  async function toggleBan(user: AdminUser) {
    setBusyId(user.id);
    try {
      await apiFetch(`/api/users/admin/users/${user.id}/ban`, { method: "PATCH", body: { isBanned: !user.isBanned } });
      toast(user.isBanned ? `${user.name} unbanned.` : `${user.name} suspended (banned).`);
      await reload();
    } catch (e) {
      toast(e instanceof ApiError ? e.message : "Action failed.", "error");
    } finally {
      setBusyId("");
    }
  }

  if (loading && !data) return <LoadingRows rows={4} />;
  return (
    <div>
      <div className="mb-5 flex flex-wrap gap-3">
        <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search sellers…" className={`${inputClass} max-w-sm`} aria-label="Search sellers" />
        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} className="h-11 w-auto rounded-xl border border-border bg-card px-3.5 text-sm" aria-label="Filter by seller status">
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>
      {error ? <ErrorBox message={error} onRetry={reload} /> : loading ? <LoadingRows rows={4} /> : !data?.users?.length ? (
        <p className="rounded-2xl border border-dashed border-border bg-card p-10 text-center text-sm text-muted-foreground">No seller accounts match.</p>
      ) : (
        <>
          <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-sm">
            <table className="w-full min-w-180 text-left text-sm">
              <thead className="border-b border-border bg-muted/60 text-xs text-muted-foreground">
                <tr><th className="px-4 py-3 font-bold">Seller</th><th className="px-4 py-3 font-bold">Status</th><th className="px-4 py-3 font-bold">Listings / Sales</th><th className="px-4 py-3 font-bold">Joined</th><th className="px-4 py-3 font-bold">Actions</th></tr>
              </thead>
              <tbody>
                {data.users.map((u) => (
                  <tr key={u.id} className="border-b border-border last:border-0">
                    <td className="px-4 py-3"><p className="font-bold text-foreground">{u.businessName || u.name}</p><p className="text-xs text-muted-foreground">{u.email}{u.isBanned ? " · BANNED" : ""}</p></td>
                    <td className="px-4 py-3">{u.sellerStatus ? <StatusBadge status={u.sellerStatus} /> : "—"}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{u.listingCount ?? 0} listings · {u.salesCount ?? 0} paid sales</td>
                    <td className="px-4 py-3 whitespace-nowrap">{formatDate(u.createdAt)}</td>
                    <td className="px-4 py-3">
                      <span className="flex flex-wrap gap-1.5">
                        {u.sellerStatus !== "approved" ? <button type="button" disabled={busyId === u.id} onClick={() => setSellerStatus(u, "approved")} className="rounded-lg bg-emerald-700 px-2.5 py-1.5 text-xs font-bold text-white disabled:opacity-50">Approve</button> : null}
                        {u.sellerStatus !== "rejected" ? <button type="button" disabled={busyId === u.id} onClick={() => setSellerStatus(u, "rejected")} className="rounded-lg border border-red-600/40 px-2.5 py-1.5 text-xs font-bold text-red-700 disabled:opacity-50 dark:text-red-300">Reject</button> : null}
                        <button type="button" disabled={busyId === u.id} onClick={() => toggleBan(u)} className="rounded-lg border border-border px-2.5 py-1.5 text-xs font-bold disabled:opacity-50">{u.isBanned ? "Unsuspend" : "Suspend"}</button>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pager page={data.page} totalPages={data.totalPages} onPage={setPage} />
        </>
      )}
    </div>
  );
}
