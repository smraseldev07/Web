"use client";

import React from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/dashboard/shell";
import { EmptyBox, ErrorBox, LoadingRows, StatCard, StatusBadge } from "@/components/dashboard/ui";
import { formatDate, formatPrice, type Order, type Review } from "@/lib/api";
import { useApi } from "@/components/dashboard/ui";

interface UserDash {
  stats: { totalOrders: number; totalAmountSpent: number; pending: number; shipped: number; delivered: number };
  recentOrders: Order[];
  recentReviews: Review[];
  wishlistCount: number;
}

export default function UserOverviewPage() {
  return (
    <DashboardShell area="user" title="Overview">
      <Body />
    </DashboardShell>
  );
}

function Body() {
  const { data, loading, error, reload } = useApi<UserDash>("/api/dashboard/user");
  if (loading) return <LoadingRows rows={4} />;
  if (error) return <ErrorBox message={error} onRetry={reload} />;
  const s = data?.stats;
  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total orders" value={s?.totalOrders ?? 0} />
        <StatCard label="Total amount spent" value={formatPrice(s?.totalAmountSpent ?? 0)} hint="Paid orders only" />
        <StatCard label="Wishlist items" value={data?.wishlistCount ?? 0} />
        <StatCard label="Delivered" value={s?.delivered ?? 0} hint={`${s?.shipped ?? 0} shipped · ${s?.pending ?? 0} pending`} />
      </div>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-xl font-extrabold text-foreground">Recent orders</h2>
          <Link href="/dashboard/user/orders" className="text-sm font-bold text-emerald-700 hover:text-emerald-800 dark:text-emerald-400">View all</Link>
        </div>
        {data?.recentOrders?.length ? (
          <div className="space-y-3">
            {data.recentOrders.map((o) => (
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
        ) : (
          <EmptyBox title="No orders yet" text="When you buy a listing, it shows up here with payment and delivery tracking." action={<Link href="/browse" className="rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white">Browse listings</Link>} />
        )}
      </section>

      <section>
        <h2 className="font-display text-xl font-extrabold text-foreground">Recent reviews</h2>
        <div className="mt-4">
          {data?.recentReviews?.length ? (
            <div className="space-y-3">
              {data.recentReviews.map((r) => (
                <article key={r.id} className="rounded-2xl border border-border bg-card p-4 shadow-sm">
                  <p className="text-sm text-foreground"><span className="font-bold">{r.rating}★</span> — {r.comment || "No comment"}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{r.listingTitle} · {formatDate(r.createdAt)}</p>
                </article>
              ))}
            </div>
          ) : (
            <EmptyBox title="No reviews yet" text="After an order is delivered, you can review the seller here." />
          )}
        </div>
      </section>
    </div>
  );
}
