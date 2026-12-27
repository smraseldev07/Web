"use client";

import React from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/dashboard/shell";
import { EmptyBox, ErrorBox, LoadingRows, Pager, StatusBadge, inputClass, useApi } from "@/components/dashboard/ui";
import { apiFetch, ApiError, formatDate, formatPrice, type Order, type Paged } from "@/lib/api";
import { useToast } from "@/components/toaster";

export default function AdminOrdersPage() {
  return (
    <DashboardShell area="admin" title="Manage Orders">
      <Body />
    </DashboardShell>
  );
}

function Body() {
  const toast = useToast();
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("");
  const [paymentFilter, setPaymentFilter] = React.useState("");
  const [page, setPage] = React.useState(1);
  const params = new URLSearchParams({ page: String(page), limit: "20" });
  if (search.trim()) params.set("search", search.trim());
  if (statusFilter) params.set("status", statusFilter);
  if (paymentFilter) params.set("paymentStatus", paymentFilter);
  const { data, loading, error, reload } = useApi<{ orders: Order[] } & Paged>(`/api/orders/admin/all?${params.toString()}`);
  const [busyId, setBusyId] = React.useState("");

  async function refund(order: Order) {
    setBusyId(order.id);
    try {
      await apiFetch(`/api/orders/admin/${order.id}/refund`, { method: "PATCH", body: {} });
      toast("Refund processed — order and payment marked refunded.");
      await reload();
    } catch (e) {
      toast(e instanceof ApiError ? e.message : "Refund failed.", "error");
    } finally {
      setBusyId("");
    }
  }

  if (loading && !data) return <LoadingRows rows={4} />;
  return (
    <div>
      <div className="mb-5 flex flex-wrap gap-3">
        <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search order ID, buyer, seller, item…" className={`${inputClass} max-w-md`} aria-label="Search orders" />
        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} className="h-11 w-auto rounded-xl border border-border bg-card px-3.5 text-sm" aria-label="Order status">
          <option value="">All order statuses</option>
          {["pending", "confirmed", "shipped", "delivered", "cancelled", "refunded"].map((s) => <option key={s} value={s} className="capitalize">{s}</option>)}
        </select>
        <select value={paymentFilter} onChange={(e) => { setPaymentFilter(e.target.value); setPage(1); }} className="h-11 w-auto rounded-xl border border-border bg-card px-3.5 text-sm" aria-label="Payment status">
          <option value="">All payment statuses</option>
          {["unpaid", "paid", "failed", "refunded"].map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      {error ? <ErrorBox message={error} onRetry={reload} /> : loading ? <LoadingRows rows={4} /> : !data?.orders?.length ? (
        <EmptyBox title="No orders match" text="Try a different search or filter." />
      ) : (
        <>
          <div className="space-y-3">
            {data.orders.map((o) => (
              <article key={o.id} className="flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm">
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-muted-foreground">#{o.id.slice(-6).toUpperCase()} · {formatDate(o.createdAt)}</p>
                  <p className="font-display font-bold text-foreground">{o.listingTitle}</p>
                  <p className="text-xs text-muted-foreground">Buyer: {o.buyerName} ({o.buyerEmail}) · Seller: {o.sellerName}</p>
                  <p className="mt-1 text-sm font-bold text-emerald-800 dark:text-emerald-300">{formatPrice(o.amount)}</p>
                </div>
                <div className="flex flex-col items-end gap-1.5">
                  <StatusBadge status={o.status} />
                  <StatusBadge status={o.paymentStatus} />
                </div>
                <span className="flex flex-wrap gap-2">
                  <Link href={`/dashboard/user/orders/${o.id}`} className="rounded-lg border border-border px-3 py-1.5 text-xs font-bold">Details</Link>
                  {o.paymentStatus === "paid" && !["delivered", "refunded"].includes(o.status) ? (
                    <button type="button" disabled={busyId === o.id} onClick={() => refund(o)} className="rounded-lg border border-purple-600/40 px-3 py-1.5 text-xs font-bold text-purple-700 disabled:opacity-50 dark:text-purple-300">
                      {busyId === o.id ? "Refunding…" : "Refund"}
                    </button>
                  ) : null}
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
