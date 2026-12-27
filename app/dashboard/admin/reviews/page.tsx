"use client";

import React from "react";
import { Star, Trash2 } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/shell";
import { EmptyBox, ErrorBox, LoadingRows, Pager, inputClass, useApi } from "@/components/dashboard/ui";
import { apiFetch, ApiError, formatDate, type Paged, type Review } from "@/lib/api";
import { useToast } from "@/components/toaster";

export default function AdminReviewsPage() {
  return (
    <DashboardShell area="admin" title="Manage Reviews">
      <Body />
    </DashboardShell>
  );
}

function Body() {
  const toast = useToast();
  const [search, setSearch] = React.useState("");
  const [page, setPage] = React.useState(1);
  const path = `/api/reviews/admin/all?page=${page}&limit=20${search.trim() ? `&search=${encodeURIComponent(search.trim())}` : ""}`;
  const { data, loading, error, reload } = useApi<{ reviews: Review[] } & Paged>(path);
  const [confirmId, setConfirmId] = React.useState("");
  const [busyId, setBusyId] = React.useState("");

  async function remove(id: string) {
    setBusyId(id);
    try {
      await apiFetch(`/api/reviews/admin/${id}`, { method: "DELETE" });
      toast("Review removed.");
      setConfirmId("");
      await reload();
    } catch (e) {
      toast(e instanceof ApiError ? e.message : "Could not remove review.", "error");
    } finally {
      setBusyId("");
    }
  }

  if (loading && !data) return <LoadingRows rows={4} />;
  return (
    <div>
      <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search reviews…" className={`${inputClass} mb-5 max-w-md`} aria-label="Search reviews" />
      {error ? <ErrorBox message={error} onRetry={reload} /> : loading ? <LoadingRows rows={4} /> : !data?.reviews?.length ? (
        <EmptyBox title="No reviews yet" text="Buyer reviews for delivered orders will appear here for moderation." />
      ) : (
        <>
          <div className="space-y-3">
            {data.reviews.map((r) => (
              <article key={r.id} className="flex flex-wrap items-start gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm">
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2">
                    <span className="flex gap-0.5 text-amber-500">
                      {Array.from({ length: 5 }).map((_, i) => <Star key={i} className={`size-4 ${i < r.rating ? "fill-current" : "opacity-30"}`} />)}
                    </span>
                    <span className="text-xs text-muted-foreground">{r.reviewerName} · {formatDate(r.createdAt)}</span>
                  </p>
                  <p className="mt-1.5 text-sm text-foreground">{r.comment || "No comment."}</p>
                  <p className="mt-1 text-xs text-muted-foreground">Listing: {r.listingTitle} · Order #{String(r.orderId).slice(-6).toUpperCase()}</p>
                </div>
                {confirmId === r.id ? (
                  <span className="flex gap-2">
                    <button type="button" disabled={busyId === r.id} onClick={() => remove(r.id)} className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-bold text-white disabled:opacity-50">Confirm remove</button>
                    <button type="button" onClick={() => setConfirmId("")} className="rounded-lg border border-border px-3 py-1.5 text-xs font-bold">Keep</button>
                  </span>
                ) : (
                  <button type="button" onClick={() => setConfirmId(r.id)} className="inline-flex items-center gap-1.5 rounded-lg border border-red-600/40 px-3 py-1.5 text-xs font-bold text-red-700 dark:text-red-300">
                    <Trash2 className="size-3.5" /> Remove abusive review
                  </button>
                )}
              </article>
            ))}
          </div>
          <Pager page={data.page} totalPages={data.totalPages} onPage={setPage} />
        </>
      )}
    </div>
  );
}
