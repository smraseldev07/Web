"use client";

import React from "react";
import Link from "next/link";
import { Eye, Trash2 } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/shell";
import { EmptyBox, ErrorBox, LoadingRows, StatusBadge, useApi } from "@/components/dashboard/ui";
import { apiFetch, ApiError, CONDITION_LABELS, formatPrice, type Listing } from "@/lib/api";
import { useToast } from "@/components/toaster";

export default function SellerListingsPage() {
  return (
    <DashboardShell area="seller" title="My Listings">
      <Body />
    </DashboardShell>
  );
}

function Body() {
  const toast = useToast();
  const { data, loading, error, reload } = useApi<{ listings: Listing[] }>("/api/listings/seller/mine");
  const [confirmDeleteId, setConfirmDeleteId] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [statusFilter, setStatusFilter] = React.useState("all");

  async function doDelete(id: string) {
    setBusy(true);
    try {
      await apiFetch(`/api/listings/${id}`, { method: "DELETE" });
      toast("Listing deleted. Past orders keep their records.");
      setConfirmDeleteId("");
      await reload();
    } catch (e) {
      toast(e instanceof ApiError ? e.message : "Could not delete this listing.", "error");
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <LoadingRows rows={4} />;
  if (error) return <ErrorBox message={error} onRetry={reload} />;
  const all = data?.listings ?? [];
  const shown = statusFilter === "all" ? all : all.filter((l) => l.status === statusFilter || (statusFilter === "active" && (l.status === "approved" || l.status === "active")));
  if (!all.length) {
    return (
      <EmptyBox
        title="No listings yet"
        text="Create your first listing — it starts as pending and goes public after admin approval."
        action={<Link href="/dashboard/seller/listings/create" className="rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white">Create listing</Link>}
      />
    );
  }

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center gap-2">
        {["all", "pending", "approved", "rejected", "sold"].map((s) => (
          <button key={s} type="button" onClick={() => setStatusFilter(s)} className={`rounded-full px-4 py-2 text-xs font-bold capitalize transition ${statusFilter === s ? "bg-emerald-700 text-white" : "border border-border bg-card text-foreground hover:border-emerald-700/40"}`}>
            {s === "approved" ? "Active / Approved" : s}
          </button>
        ))}
        <Link href="/dashboard/seller/listings/create" className="ml-auto rounded-lg bg-emerald-700 px-4 py-2 text-xs font-bold text-white">+ New listing</Link>
      </div>

      <div className="space-y-3">
        {shown.length === 0 ? <EmptyBox title="No listings with this status" /> : shown.map((l) => (
          <article key={l.id} className="flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm">
            {l.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={l.image} alt="" className="size-16 rounded-xl object-cover" />
            ) : (
              <div className="flex size-16 items-center justify-center rounded-xl bg-muted text-xs text-muted-foreground">No photo</div>
            )}
            <div className="min-w-0 flex-1">
              <p className="font-display font-bold text-foreground">{l.title}</p>
              <p className="text-xs text-muted-foreground">
                {l.categoryName} · {CONDITION_LABELS[l.condition] ?? l.condition} · {l.location}
              </p>
              <p className="mt-1 flex flex-wrap items-center gap-3 text-sm">
                <span className="font-bold text-emerald-800 dark:text-emerald-300">{formatPrice(l.price)}</span>
                <span className="flex items-center gap-1 text-xs text-muted-foreground"><Eye className="size-3.5" /> {l.views} views</span>
                {l.isFeatured ? <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-800 dark:text-amber-300">Featured</span> : null}
              </p>
            </div>
            <StatusBadge status={l.status} />
            <span className="flex flex-wrap gap-2">
              <Link href={`/dashboard/seller/listings/${l.id}/edit`} className="rounded-lg border border-border px-3.5 py-2 text-xs font-bold text-foreground">Edit</Link>
              {confirmDeleteId === l.id ? (
                <>
                  <button type="button" disabled={busy} onClick={() => doDelete(l.id)} className="rounded-lg bg-red-600 px-3.5 py-2 text-xs font-bold text-white disabled:opacity-50">Confirm delete</button>
                  <button type="button" onClick={() => setConfirmDeleteId("")} className="rounded-lg border border-border px-3.5 py-2 text-xs font-bold text-foreground">Keep</button>
                </>
              ) : (
                <button type="button" onClick={() => setConfirmDeleteId(l.id)} className="inline-flex items-center gap-1.5 rounded-lg border border-red-600/40 px-3.5 py-2 text-xs font-bold text-red-700 dark:text-red-300">
                  <Trash2 className="size-3.5" /> Delete
                </button>
              )}
            </span>
          </article>
        ))}
      </div>
    </div>
  );
}
