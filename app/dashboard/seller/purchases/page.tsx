"use client";

import React from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/dashboard/shell";
import { EmptyBox, ErrorBox, LoadingRows, StatusBadge, useApi } from "@/components/dashboard/ui";
import { formatDate, formatPrice, type Order } from "@/lib/api";

export default function SellerPurchasesPage() {
  return (
    <DashboardShell area="seller" title="My Purchases">
      <Body />
    </DashboardShell>
  );
}

function Body() {
  const { data, loading, error, reload } = useApi<{ orders: Order[] }>("/api/orders/my");
  if (loading) return <LoadingRows rows={4} />;
  if (error) return <ErrorBox message={error} onRetry={reload} />;
  if (!data?.orders?.length) {
    return <EmptyBox title="No purchases yet" text="As a seller you can also buy pre-loved finds — they will appear here." action={<Link href="/browse" className="rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white">Browse listings</Link>} />;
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
            <Link href={`/dashboard/user/orders/${o.id}`} className="font-display font-bold text-foreground hover:text-emerald-800 dark:hover:text-emerald-300">{o.listingTitle}</Link>
            <p className="text-xs text-muted-foreground">Seller: {o.sellerName || "—"} · {formatDate(o.createdAt)}</p>
            <p className="mt-1 text-sm font-bold text-emerald-800 dark:text-emerald-300">{formatPrice(o.amount)}</p>
          </div>
          <StatusBadge status={o.paymentStatus} />
          <StatusBadge status={o.status} />
        </article>
      ))}
    </div>
  );
}
