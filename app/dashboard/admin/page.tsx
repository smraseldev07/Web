"use client";

import React from "react";
import { DashboardShell } from "@/components/dashboard/shell";
import { ErrorBox, LoadingRows, StatCard, useApi } from "@/components/dashboard/ui";
import { formatPrice } from "@/lib/api";

interface AdminDash {
  totalUsers: number;
  totalSellers: number;
  pendingSellers: number;
  approvedSellers: number;
  totalBuyers: number;
  totalListings: number;
  listingsByStatus: Record<string, number>;
  pendingListings: number;
  totalOrders: number;
  totalRevenue: number;
  monthlyOrders: { month: string; count: number }[];
  monthlyListings: { month: string; count: number }[];
  monthlyRevenue: { month: string; revenue: number }[];
  popularCategories: { categoryName: string; count: number; views: number }[];
}

export default function AdminOverviewPage() {
  return (
    <DashboardShell area="admin" title="Admin Overview">
      <Body />
    </DashboardShell>
  );
}

function BarRow({ label, value, max, suffix }: { label: string; value: number; max: number; suffix?: string }) {
  const pct = max > 0 ? Math.max(4, Math.round((value / max) * 100)) : 0;
  return (
    <div className="flex items-center gap-3 text-sm">
      <span className="w-20 shrink-0 text-xs font-bold text-muted-foreground">{label}</span>
      <div className="h-3 flex-1 overflow-hidden rounded-full bg-muted">
        <div className="h-full rounded-full bg-emerald-600" style={{ width: `${pct}%` }} />
      </div>
      <span className="w-24 shrink-0 text-right font-bold text-foreground">{suffix ?? value}</span>
    </div>
  );
}

function MonthlyBars({ title, rows, getValue, format }: { title: string; rows: { month: string; count?: number; revenue?: number }[]; getValue: (r: { month: string; count?: number; revenue?: number }) => number; format?: (n: number) => string }) {
  const max = Math.max(1, ...rows.map((r) => getValue(r)));
  return (
    <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <h3 className="font-display text-lg font-extrabold text-foreground">{title}</h3>
      <div className="mt-4 space-y-2.5">
        {rows.length ? rows.slice(-6).map((r) => (
          <BarRow key={r.month} label={r.month} value={getValue(r)} max={max} suffix={format ? format(getValue(r)) : undefined} />
        )) : <p className="text-sm text-muted-foreground">No data yet — trends appear as activity grows.</p>}
      </div>
    </section>
  );
}

function Body() {
  const { data, loading, error, reload } = useApi<AdminDash>("/api/dashboard/admin");
  if (loading) return <LoadingRows rows={4} />;
  if (error) return <ErrorBox message={error} onRetry={reload} />;
  if (!data) return null;
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total users" value={data.totalUsers} hint={`${data.totalBuyers} buyers`} />
        <StatCard label="Total sellers" value={data.totalSellers} hint={`${data.approvedSellers} approved`} />
        <StatCard label="Pending sellers" value={data.pendingSellers} hint="Awaiting review" />
        <StatCard label="Approved sellers" value={data.approvedSellers} />
        <StatCard label="Total listings" value={data.totalListings} hint={`${data.pendingListings} pending approval`} />
        <StatCard label="Total orders" value={data.totalOrders} />
        <StatCard label="Total revenue" value={formatPrice(data.totalRevenue)} hint="Paid orders" />
        <StatCard label="Listing status" value={Object.entries(data.listingsByStatus || {}).map(([k, v]) => `${k}: ${v}`).join(" · ") || "—"} hint="Distribution across statuses" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <MonthlyBars title="Monthly order trends" rows={data.monthlyOrders} getValue={(r) => r.count ?? 0} />
        <MonthlyBars title="Monthly listing trends" rows={data.monthlyListings} getValue={(r) => r.count ?? 0} />
        <MonthlyBars title="Monthly revenue" rows={data.monthlyRevenue} getValue={(r) => r.revenue ?? 0} format={(n) => formatPrice(n)} />
        <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <h3 className="font-display text-lg font-extrabold text-foreground">Popular categories</h3>
          <div className="mt-4 space-y-2.5">
            {data.popularCategories?.length ? data.popularCategories.map((c) => (
              <div key={c.categoryName} className="flex items-center justify-between text-sm">
                <span className="font-semibold text-foreground">{c.categoryName}</span>
                <span className="text-muted-foreground">{c.count} listings · {c.views} views</span>
              </div>
            )) : <p className="text-sm text-muted-foreground">No approved listings yet.</p>}
          </div>
        </section>
      </div>
      <p className="text-xs text-muted-foreground">All figures are computed on the server with MongoDB aggregation pipelines.</p>
    </div>
  );
}
