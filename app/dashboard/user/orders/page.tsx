"use client";

import React from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/dashboard/shell";
import { EmptyBox, ErrorBox, LoadingRows, StatusBadge, useApi } from "@/components/dashboard/ui";
import { apiFetch, ApiError, formatDate, formatPrice, type Order } from "@/lib/api";
import { useToast } from "@/components/toaster";

export default function MyOrdersPage() {
  return (
    <DashboardShell area="user" title="My Orders">
      <Body />
    </DashboardShell>
  );
}

function Body() {
  const toast = useToast();
  const { data, loading, error, reload } = useApi<{ orders: Order[] }>("/api/orders/my");
  const [busyId, setBusyId] = React.useState("");

  async function cancel(order: Order) {
    setBusyId(order.id);
    try {
      await apiFetch(`/api/orders/${order.id}/cancel`, { method: "PATCH", body: {} });
      toast("Order cancelled.");
      await reload();
    } catch (e) {
      toast(e instanceof ApiError ? e.message : "Could not cancel this order.", "error");
    } finally {
      setBusyId("");
    }
  }

  if (loading) return <LoadingRows rows={4} />;
  if (error) return <ErrorBox message={error} onRetry={reload} />;
  if (!data?.orders?.length) {
    return <EmptyBox title="No orders yet" text="Browse listings and buy your first pre-loved find — it will appear here." action={<Link href="/browse" className="rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white">Browse listings</Link>} />;
  }

  return (
    <div className="space-y-3">
      {data.orders.map((o) => (
        <article key={o.id} className="flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm">
          {o.listingImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={o.listingImage} alt="" className="size-16 rounded-xl object-cover" />
          ) : (
            <div className="flex size-16 items-center justify-center rounded-xl bg-muted text-xs text-muted-foreground">No photo</div>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs text-muted-foreground">Order #{o.id.slice(-6).toUpperCase()} · {formatDate(o.createdAt)}</p>
            <Link href={`/dashboard/user/orders/${o.id}`} className="font-display font-bold text-foreground hover:text-emerald-800 dark:hover:text-emerald-300">{o.listingTitle}</Link>
            <p className="text-xs text-muted-foreground">Seller: {o.sellerName || "—"}</p>
            <p className="mt-1 text-sm font-bold text-emerald-800 dark:text-emerald-300">{formatPrice(o.amount)}</p>
          </div>
          <div className="flex flex-col items-end gap-1.5">
            <StatusBadge status={o.status} />
            <StatusBadge status={o.paymentStatus} />
          </div>
          <span className="flex flex-wrap gap-2">
            <Link href={`/dashboard/user/orders/${o.id}`} className="rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-bold text-white">Order details</Link>
            {o.status === "pending" && o.paymentStatus === "unpaid" ? (
              <button type="button" disabled={busyId === o.id} onClick={() => cancel(o)} className="rounded-lg border border-red-600/40 px-3.5 py-2 text-xs font-bold text-red-700 disabled:opacity-50 dark:text-red-300">
                {busyId === o.id ? "Cancelling…" : "Cancel"}
              </button>
            ) : null}
          </span>
        </article>
      ))}
    </div>
  );
}
