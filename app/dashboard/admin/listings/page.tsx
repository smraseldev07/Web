"use client";

import React from "react";
import Link from "next/link";
import { Eye } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/shell";
import { EmptyBox, ErrorBox, LoadingRows, Pager, StatusBadge, inputClass, useApi } from "@/components/dashboard/ui";
import { apiFetch, ApiError, formatPrice, type Listing, type Paged } from "@/lib/api";
import { useToast } from "@/components/toaster";

export default function AdminListingsPage() {
  return (
    <DashboardShell area="admin" title="Manage Listings">
      <Body />
    </DashboardShell>
  );
}

function Body() {
  const toast = useToast();
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("");
  const [sort, setSort] = React.useState("newest");
  const [page, setPage] = React.useState(1);
  const params = new URLSearchParams({ page: String(page), limit: "20", sort });
  if (search.trim()) params.set("search", search.trim());
  if (statusFilter) params.set("status", statusFilter);
  const { data, loading, error, reload } = useApi<{ listings: Listing[] } & Paged>(`/api/listings/admin/all?${params.toString()}`);
  const [busyId, setBusyId] = React.useState("");
  const [confirmDeleteId, setConfirmDeleteId] = React.useState("");

  async function patch(path: string, id: string, body: unknown, msg: string) {
    setBusyId(id);
    try {
      await apiFetch(path, { method: "PATCH", body });
      toast(msg);
      await reload();
    } catch (e) {
      toast(e instanceof ApiError ? e.message : "Action failed.", "error");
    } finally {
      setBusyId("");
    }
  }

  async function remove(id: string) {
    setBusyId(id);
    try {
      await apiFetch(`/api/listings/admin/${id}`, { method: "DELETE" });
      toast("Listing removed.");
      setConfirmDeleteId("");
      await reload();
    } catch (e) {
      toast(e instanceof ApiError ? e.message : "Could not remove listing.", "error");
    } finally {
      setBusyId("");
    }
  }

  if (loading && !data) return <LoadingRows rows={4} />;
  return (
    <div>
      <div className="mb-5 flex flex-wrap gap-3">
        <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search title or seller…" className={`${inputClass} max-w-sm`} aria-label="Search listings" />
        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} className="h-11 w-auto rounded-xl border border-border bg-card px-3.5 text-sm" aria-label="Filter by status">
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="sold">Sold</option>
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} className="h-11 w-auto rounded-xl border border-border bg-card px-3.5 text-sm" aria-label="Sort listings">
          <option value="newest">Newest first</option>
          <option value="price-asc">Price: low to high</option>
          <option value="price-desc">Price: high to low</option>
          <option value="popular">Most viewed</option>
        </select>
      </div>
      {error ? <ErrorBox message={error} onRetry={reload} /> : loading ? <LoadingRows rows={4} /> : !data?.listings?.length ? (
        <EmptyBox title="No listings match" text="Try a different search or status filter." />
      ) : (
        <>
          <div className="space-y-3">
            {data.listings.map((l) => (
              <article key={l.id} className="flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm">
                {l.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={l.image} alt="" className="size-16 rounded-xl object-cover" />
                ) : (
                  <div className="flex size-16 items-center justify-center rounded-xl bg-muted text-xs text-muted-foreground">No photo</div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="font-display font-bold text-foreground">{l.title}{l.isFeatured ? <span className="ml-2 rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-800 dark:text-amber-300">FEATURED</span> : null}</p>
                  <p className="text-xs text-muted-foreground">{l.sellerName} ({l.sellerEmail}) · {l.categoryName} · {l.location}</p>
                  <p className="mt-1 flex items-center gap-3 text-sm">
                    <span className="font-bold text-emerald-800 dark:text-emerald-300">{formatPrice(l.price)}</span>
                    <span className="flex items-center gap-1 text-xs text-muted-foreground"><Eye className="size-3.5" /> {l.views}</span>
                  </p>
                </div>
                <StatusBadge status={l.status} />
                <span className="flex flex-wrap gap-1.5">
                  <Link href={`/listings/${l.id}`} className="rounded-lg border border-border px-2.5 py-1.5 text-xs font-bold">View</Link>
                  {l.status === "pending" ? (
                    <>
                      <button type="button" disabled={busyId === l.id} onClick={() => patch(`/api/listings/admin/${l.id}/status`, l.id, { status: "approved" }, "Listing approved and now public.")} className="rounded-lg bg-emerald-700 px-2.5 py-1.5 text-xs font-bold text-white disabled:opacity-50">Approve</button>
                      <button type="button" disabled={busyId === l.id} onClick={() => patch(`/api/listings/admin/${l.id}/status`, l.id, { status: "rejected" }, "Listing rejected.")} className="rounded-lg border border-red-600/40 px-2.5 py-1.5 text-xs font-bold text-red-700 disabled:opacity-50 dark:text-red-300">Reject</button>
                    </>
                  ) : null}
                  <button type="button" disabled={busyId === l.id} onClick={() => patch(`/api/listings/admin/${l.id}/featured`, l.id, { isFeatured: !l.isFeatured }, l.isFeatured ? "Unfeatured." : "Featured on homepage.")} className="rounded-lg border border-border px-2.5 py-1.5 text-xs font-bold disabled:opacity-50">{l.isFeatured ? "Unfeature" : "Feature"}</button>
                  {confirmDeleteId === l.id ? (
                    <>
                      <button type="button" disabled={busyId === l.id} onClick={() => remove(l.id)} className="rounded-lg bg-red-600 px-2.5 py-1.5 text-xs font-bold text-white disabled:opacity-50">Confirm remove</button>
                      <button type="button" onClick={() => setConfirmDeleteId("")} className="rounded-lg border border-border px-2.5 py-1.5 text-xs font-bold">Keep</button>
                    </>
                  ) : (
                    <button type="button" onClick={() => setConfirmDeleteId(l.id)} className="rounded-lg border border-red-600/40 px-2.5 py-1.5 text-xs font-bold text-red-700 dark:text-red-300">Remove</button>
                  )}
                </span>
              </article>
            ))}
          </div>
          <Pager page={data.page} totalPages={data.totalPages} onPage={setPage} />
        </>
      )}
    </div>
  );
}
