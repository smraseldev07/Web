"use client";

import React from "react";
import { DashboardShell } from "@/components/dashboard/shell";
import { EmptyBox, ErrorBox, LoadingRows, StatusBadge, useApi } from "@/components/dashboard/ui";
import { apiFetch, ApiError, formatDate, formatPrice, type Order } from "@/lib/api";
import { useToast } from "@/components/toaster";

export default function SellerSalesPage() {
  return (
    <DashboardShell area="seller" title="My Sales">
      <Body />
    </DashboardShell>
  );
}

function Body() {
  const toast = useToast();
  const [statusFilter, setStatusFilter] = React.useState("all");
  const path = statusFilter === "all" ? "/api/orders/seller" : `/api/orders/seller?status=${statusFilter}`;
  const { data, loading, error, reload } = useApi<{ orders: Order[] }>(path);
  const [busyId, setBusyId] = React.useState("");

  async function changeStatus(order: Order, status: string) {
    setBusyId(order.id);
    try {
      await apiFetch(`/api/orders/seller/${order.id}/status`, { method: "PATCH", body: { status } });
      toast(status === "confirmed" ? "Order confirmed." : status === "shipped" ? "Order marked as shipped." : "Order cancelled.");
      await reload();
    } catch (e) {
      toast(e instanceof ApiError ? e.message : "Could not update this order.", "error");
    } finally {
      setBusyId("");
    }
  }

  return (
    <div>
      <div className="mb-5 flex flex-wrap gap-2">
        {["all", "pending", "confirmed", "shipped", "delivered", "cancelled"].map((s) => (
          <button key={s} type="button" onClick={() => setStatusFilter(s)} className={`rounded-full px-4 py-2 text-xs font-bold capitalize transition ${statusFilter === s ? "bg-emerald-700 text-white" : "border border-border bg-card text-foreground hover:border-emerald-700/40"}`}>
            {s}
          </button>
        ))}
      </div>
      {loading ? <LoadingRows rows={4} /> : error ? <ErrorBox message={error} onRetry={reload} /> : !data?.orders?.length ? (
        <EmptyBox title="No sales yet" text="Paid orders for your listings will appear here so you can confirm and ship them." />
      ) : (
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
                <p className="font-display font-bold text-foreground">{o.listingTitle}</p>
                <p className="text-xs text-muted-foreground">
                  Buyer: {o.buyerName || o.buyerEmail || "—"} · {formatDate(o.createdAt)}
                </p>
                {o.shippingAddress?.address ? <p className="text-xs text-muted-foreground">Deliver to: {o.shippingAddress.name} · {o.shippingAddress.phone} · {o.shippingAddress.address}</p> : null}
                <p className="mt-1 text-sm font-bold text-emerald-800 dark:text-emerald-300">{formatPrice(o.amount)}</p>
              </div>
              <div className="flex flex-col items-end gap-1.5">
                <StatusBadge status={o.paymentStatus} />
                <StatusBadge status={o.status} />
              </div>
              <span className="flex flex-wrap gap-2">
                {o.status === "pending" && o.paymentStatus === "paid" ? (
                  <button type="button" disabled={busyId === o.id} onClick={() => changeStatus(o, "confirmed")} className="rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-bold text-white disabled:opacity-50">
                    Confirm order
                  </button>
                ) : null}
                {o.status === "confirmed" ? (
                  <button type="button" disabled={busyId === o.id} onClick={() => changeStatus(o, "shipped")} className="rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-bold text-white disabled:opacity-50">
                    {busyId === o.id ? "Updating…" : "Mark as Shipped"}
                  </button>
                ) : null}
                {["pending", "confirmed"].includes(o.status) ? (
                  <button type="button" disabled={busyId === o.id} onClick={() => changeStatus(o, "cancelled")} className="rounded-lg border border-red-600/40 px-3.5 py-2 text-xs font-bold text-red-700 disabled:opacity-50 dark:text-red-300">
                    Cancel
                  </button>
                ) : null}
              </span>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
