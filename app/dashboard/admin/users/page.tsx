"use client";

import React from "react";
import { DashboardShell } from "@/components/dashboard/shell";
import { ErrorBox, LoadingRows, Pager, StatusBadge, inputClass, useApi } from "@/components/dashboard/ui";
import { apiFetch, ApiError, formatDate, type AdminUser, type Paged } from "@/lib/api";
import { useToast } from "@/components/toaster";

export default function AdminUsersPage() {
  return (
    <DashboardShell area="admin" title="Manage Users">
      <Body />
    </DashboardShell>
  );
}

function Body() {
  const toast = useToast();
  const [search, setSearch] = React.useState("");
  const [roleFilter, setRoleFilter] = React.useState("");
  const [page, setPage] = React.useState(1);
  const params = new URLSearchParams({ page: String(page), limit: "20" });
  if (search.trim()) params.set("search", search.trim());
  if (roleFilter) params.set("role", roleFilter);
  const { data, loading, error, reload } = useApi<{ users: AdminUser[] } & Paged>(`/api/users/admin/users?${params.toString()}`);
  const [busyId, setBusyId] = React.useState("");
  const [detail, setDetail] = React.useState<AdminUser | null>(null);

  async function act(user: AdminUser, action: "ban" | "unban" | "promote") {
    setBusyId(user.id);
    try {
      if (action === "promote") {
        await apiFetch(`/api/users/admin/users/${user.id}/role`, { method: "PATCH", body: { role: "seller", sellerStatus: "approved" } });
        toast(`${user.name} promoted to approved seller.`);
      } else {
        await apiFetch(`/api/users/admin/users/${user.id}/ban`, { method: "PATCH", body: { isBanned: action === "ban" } });
        toast(action === "ban" ? `${user.name} banned.` : `${user.name} unbanned.`);
      }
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
        <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search by name or email…" className={`${inputClass} max-w-sm`} aria-label="Search users" />
        <select value={roleFilter} onChange={(e) => { setRoleFilter(e.target.value); setPage(1); }} className="h-11 w-auto rounded-xl border border-border bg-card px-3.5 text-sm" aria-label="Filter by role">
          <option value="">All roles</option>
          <option value="user">Buyers</option>
          <option value="seller">Sellers</option>
          <option value="admin">Admins</option>
        </select>
      </div>
      {error ? <ErrorBox message={error} onRetry={reload} /> : loading ? <LoadingRows rows={4} /> : !data?.users?.length ? (
        <p className="rounded-2xl border border-dashed border-border bg-card p-10 text-center text-sm text-muted-foreground">No users match.</p>
      ) : (
        <>
          <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-sm">
            <table className="w-full min-w-180 text-left text-sm">
              <thead className="border-b border-border bg-muted/60 text-xs text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-bold">User</th><th className="px-4 py-3 font-bold">Role</th>
                  <th className="px-4 py-3 font-bold">Seller status</th><th className="px-4 py-3 font-bold">Joined</th>
                  <th className="px-4 py-3 font-bold">Listings / Orders</th><th className="px-4 py-3 font-bold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.users.map((u) => (
                  <tr key={u.id} className="border-b border-border last:border-0">
                    <td className="px-4 py-3">
                      <p className="font-bold text-foreground">{u.name}</p>
                      <p className="text-xs text-muted-foreground">{u.email}{u.isBanned ? " · BANNED" : ""}</p>
                    </td>
                    <td className="px-4 py-3 capitalize">{u.role}</td>
                    <td className="px-4 py-3">{u.sellerStatus ? <StatusBadge status={u.sellerStatus} /> : "—"}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{formatDate(u.createdAt)}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{u.listingCount ?? 0} / {u.orderCount ?? 0}</td>
                    <td className="px-4 py-3">
                      <span className="flex flex-wrap gap-1.5">
                        <button type="button" onClick={() => setDetail(u)} className="rounded-lg border border-border px-2.5 py-1.5 text-xs font-bold">Details</button>
                        {u.role === "user" ? (
                          <button type="button" disabled={busyId === u.id} onClick={() => act(u, "promote")} className="rounded-lg bg-emerald-700 px-2.5 py-1.5 text-xs font-bold text-white disabled:opacity-50">Promote to seller</button>
                        ) : null}
                        {u.role !== "admin" ? (
                          u.isBanned ? (
                            <button type="button" disabled={busyId === u.id} onClick={() => act(u, "unban")} className="rounded-lg border border-emerald-600/40 px-2.5 py-1.5 text-xs font-bold text-emerald-700 disabled:opacity-50 dark:text-emerald-300">Unban</button>
                          ) : (
                            <button type="button" disabled={busyId === u.id} onClick={() => act(u, "ban")} className="rounded-lg border border-red-600/40 px-2.5 py-1.5 text-xs font-bold text-red-700 disabled:opacity-50 dark:text-red-300">Ban</button>
                          )
                        ) : null}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {detail ? (
            <div className="mt-4 rounded-2xl border border-border bg-card p-5 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-display text-lg font-extrabold text-foreground">{detail.name}</h3>
                <button type="button" onClick={() => setDetail(null)} className="text-sm font-bold text-muted-foreground">Close</button>
              </div>
              <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                <div><dt className="text-xs font-bold text-muted-foreground">Email</dt><dd>{detail.email}</dd></div>
                <div><dt className="text-xs font-bold text-muted-foreground">Phone</dt><dd>{detail.phone || "—"}</dd></div>
                <div><dt className="text-xs font-bold text-muted-foreground">Address</dt><dd>{detail.address || "—"}</dd></div>
                <div><dt className="text-xs font-bold text-muted-foreground">Business</dt><dd>{detail.businessName || "—"}</dd></div>
                <div className="sm:col-span-2"><dt className="text-xs font-bold text-muted-foreground">Business description</dt><dd>{detail.businessDescription || "—"}</dd></div>
                <div><dt className="text-xs font-bold text-muted-foreground">Joined</dt><dd>{formatDate(detail.createdAt)}</dd></div>
                <div><dt className="text-xs font-bold text-muted-foreground">Activity</dt><dd>{detail.listingCount ?? 0} listings · {detail.orderCount ?? 0} purchases · {detail.incomingOrderCount ?? 0} sales</dd></div>
              </dl>
            </div>
          ) : null}
          <Pager page={data.page} totalPages={data.totalPages} onPage={setPage} />
        </>
      )}
    </div>
  );
}
