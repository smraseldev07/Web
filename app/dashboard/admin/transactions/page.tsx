"use client";

import React from "react";
import { DashboardShell } from "@/components/dashboard/shell";
import { EmptyBox, ErrorBox, LoadingRows, Pager, StatusBadge, inputClass, useApi } from "@/components/dashboard/ui";
import { formatDate, formatPrice, type Paged, type Payment } from "@/lib/api";

export default function AdminTransactionsPage() {
  return (
    <DashboardShell area="admin" title="Transactions">
      <Body />
    </DashboardShell>
  );
}

function Body() {
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("");
  const [page, setPage] = React.useState(1);
  const params = new URLSearchParams({ page: String(page), limit: "20" });
  if (search.trim()) params.set("search", search.trim());
  if (statusFilter) params.set("status", statusFilter);
  const { data, loading, error, reload } = useApi<{ payments: Payment[] } & Paged>(`/api/payments/admin/transactions?${params.toString()}`);

  if (loading && !data) return <LoadingRows rows={4} />;
  return (
    <div>
      <div className="mb-5 flex flex-wrap gap-3">
        <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search transaction / order / buyer email…" className={`${inputClass} max-w-md`} aria-label="Search transactions" />
        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} className="h-11 w-auto rounded-xl border border-border bg-card px-3.5 text-sm" aria-label="Payment status">
          <option value="">All statuses</option>
          {["pending", "paid", "failed", "refunded"].map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      {error ? <ErrorBox message={error} onRetry={reload} /> : loading ? <LoadingRows rows={4} /> : !data?.payments?.length ? (
        <EmptyBox title="No transactions yet" text="Verified Stripe payments for orders will be listed here." />
      ) : (
        <>
          <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-sm">
            <table className="w-full min-w-200 text-left text-sm">
              <thead className="border-b border-border bg-muted/60 text-xs text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-bold">Date</th><th className="px-4 py-3 font-bold">Transaction ID</th>
                  <th className="px-4 py-3 font-bold">Order</th><th className="px-4 py-3 font-bold">Buyer</th>
                  <th className="px-4 py-3 font-bold">Amount</th><th className="px-4 py-3 font-bold">Method</th><th className="px-4 py-3 font-bold">Status</th>
                </tr>
              </thead>
              <tbody>
                {data.payments.map((p) => (
                  <tr key={p.id} className="border-b border-border last:border-0">
                    <td className="px-4 py-3 whitespace-nowrap">{formatDate(p.createdAt)}</td>
                    <td className="max-w-45 truncate px-4 py-3 font-mono text-xs">{p.transactionId || p.stripeCheckoutSessionId}</td>
                    <td className="px-4 py-3">
                      <p className="font-mono text-xs">#{String(p.orderId).slice(-6).toUpperCase()}</p>
                      <p className="text-xs text-muted-foreground">{p.order?.listingTitle || ""}</p>
                    </td>
                    <td className="px-4 py-3"><p>{p.order?.buyerName || "—"}</p><p className="text-xs text-muted-foreground">{p.buyerEmail || p.order?.buyerEmail || ""}</p></td>
                    <td className="px-4 py-3 font-bold whitespace-nowrap">{formatPrice(p.amount, (p.currency || "usd").toUpperCase())}</td>
                    <td className="px-4 py-3 capitalize">{p.method || "stripe"}</td>
                    <td className="px-4 py-3"><StatusBadge status={p.status} /></td>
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
