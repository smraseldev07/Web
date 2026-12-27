"use client";

import React from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Download, Star } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/shell";
import { EmptyBox, ErrorBox, LoadingRows, StatusBadge, inputClass, useApi } from "@/components/dashboard/ui";
import { apiFetch, ApiError, formatDate, formatPrice, type Order, type Payment, type Review } from "@/lib/api";
import { useToast } from "@/components/toaster";

export default function OrderDetailPage() {
  return (
    <DashboardShell area="user" title="Order Details">
      <Body />
    </DashboardShell>
  );
}

const TIMELINE = ["pending", "confirmed", "shipped", "delivered"] as const;

function Body() {
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const toast = useToast();
  const router = useRouter();
  const { data, loading, error, reload } = useApi<{ order: Order }>(id ? `/api/orders/${id}` : null);
  const { data: paymentsData } = useApi<{ payments: Payment[] }>(id ? `/api/payments/status/${id}` : null);
  const { data: myReviews } = useApi<{ reviews: Review[] }>("/api/reviews/my");
  const [busy, setBusy] = React.useState(false);
  const [rating, setRating] = React.useState(5);
  const [comment, setComment] = React.useState("");
  const [polls, setPolls] = React.useState(0);

  const order = data?.order;
  const myReview = order ? myReviews?.reviews?.find((r) => r.orderId === order.id) : undefined;
  const payment = paymentsData?.payments?.[0];

  // Limited polling for pending payments: re-check Stripe-synced status a few
  // times, stop when paid/refunded/cancelled. Never logs the user out.
  React.useEffect(() => {
    if (!order || order.paymentStatus === "paid" || order.paymentStatus === "refunded" || order.status === "cancelled") return;
    if (polls >= 3) return;
    const t = window.setTimeout(() => {
      setPolls((p) => p + 1);
      void reload();
    }, 4000);
    return () => window.clearTimeout(t);
  }, [order, polls, reload]);

  async function markDelivered() {
    if (!order) return;
    setBusy(true);
    try {
      await apiFetch(`/api/orders/${order.id}/delivered`, { method: "PATCH", body: {} });
      toast("Marked as delivered. You can now leave a review.");
      await reload();
    } catch (e) {
      toast(e instanceof ApiError ? e.message : "Could not mark delivered.", "error");
    } finally {
      setBusy(false);
    }
  }

  async function retryPayment() {
    if (!order) return;
    setBusy(true);
    try {
      const res = await apiFetch<{ url: string }>("/api/payments/create-checkout-session", {
        method: "POST",
        body: { orderId: order.id },
      });
      window.location.href = res.url;
    } catch (e) {
      toast(e instanceof ApiError ? e.message : "Could not restart checkout. You are still signed in.", "error");
      setBusy(false);
    }
  }

  async function submitReview(e: React.FormEvent) {
    e.preventDefault();
    if (!order) return;
    setBusy(true);
    try {
      await apiFetch("/api/reviews", { method: "POST", body: { orderId: order.id, rating, comment: comment.trim() } });
      toast("Thanks — review submitted.");
      router.refresh();
      window.location.reload();
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "Could not submit review.", "error");
    } finally {
      setBusy(false);
    }
  }

  function downloadReceipt() {
    if (!order) return;
    const lines = [
      "Bechedaw.com — Payment Receipt",
      "------------------------------",
      `Order ID: ${order.id}`,
      `Date: ${formatDate(order.createdAt)}`,
      `Item: ${order.listingTitle}`,
      `Seller: ${order.sellerName || "—"}`,
      `Buyer: ${order.buyerName || ""} (${order.buyerEmail || ""})`,
      `Amount: ${formatPrice(order.amount)} (${order.paymentStatus})`,
      `Transaction: ${order.transactionId || payment?.transactionId || "—"}`,
      `Delivery: ${order.shippingAddress?.name || ""} · ${order.shippingAddress?.phone || ""} · ${order.shippingAddress?.address || ""}`,
    ].join("\n");
    const blob = new Blob([lines], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `bechedaw-receipt-${order.id.slice(-6)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (loading) return <LoadingRows rows={4} />;
  if (error) return <ErrorBox message={error} onRetry={reload} />;
  if (!order) return <EmptyBox title="Order not found" text="This order doesn't exist or isn't yours." />;

  const stepIndex = TIMELINE.indexOf(order.status as typeof TIMELINE[number]);

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-border bg-card p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold text-muted-foreground">ORDER #{order.id.slice(-6).toUpperCase()} · {formatDate(order.createdAt)}</p>
            <h2 className="mt-1 font-display text-2xl font-extrabold text-foreground">{order.listingTitle}</h2>
            <p className="mt-1 text-sm text-muted-foreground">Seller: <span className="font-semibold text-foreground">{order.sellerName || "—"}</span></p>
          </div>
          <div className="flex flex-col items-end gap-1.5">
            <StatusBadge status={order.status} />
            <StatusBadge status={order.paymentStatus} />
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl bg-muted/50 p-4">
            <p className="text-xs font-bold text-muted-foreground">Amount</p>
            <p className="mt-1 font-display text-xl font-extrabold text-foreground">{formatPrice(order.amount)}</p>
            <p className="text-xs text-muted-foreground">Price from listing database</p>
          </div>
          <div className="rounded-2xl bg-muted/50 p-4">
            <p className="text-xs font-bold text-muted-foreground">Delivery address</p>
            <p className="mt-1 text-sm text-foreground">{order.shippingAddress?.name || "—"}</p>
            <p className="text-xs text-muted-foreground">{order.shippingAddress?.phone || ""} · {order.shippingAddress?.address || ""}</p>
          </div>
          <div className="rounded-2xl bg-muted/50 p-4">
            <p className="text-xs font-bold text-muted-foreground">Listing</p>
            <Link href={`/listings/${order.listingId}`} className="mt-1 inline-block text-sm font-bold text-emerald-700 hover:underline dark:text-emerald-400">View listing</Link>
            {order.transactionId ? <p className="mt-1 truncate text-[11px] text-muted-foreground">Tx: {order.transactionId}</p> : null}
          </div>
        </div>

        {order.status !== "cancelled" && order.status !== "refunded" ? (
          <div className="mt-6">
            <p className="text-xs font-bold text-muted-foreground">Timeline</p>
            <ol className="mt-2 flex flex-wrap items-center gap-2">
              {TIMELINE.map((s, i) => (
                <React.Fragment key={s}>
                  <li className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${i <= stepIndex && stepIndex >= 0 ? "bg-emerald-700 text-white" : "bg-muted text-muted-foreground"}`}>{s}</li>
                  {i < TIMELINE.length - 1 ? <span className="text-muted-foreground">→</span> : null}
                </React.Fragment>
              ))}
            </ol>
          </div>
        ) : null}

        <div className="mt-6 flex flex-wrap gap-2">
          {order.paymentStatus !== "paid" && order.status !== "cancelled" && order.status !== "refunded" ? (
            <button type="button" disabled={busy} onClick={retryPayment} className="rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white disabled:opacity-50">
              {busy ? "Opening checkout…" : "Pay now (Stripe Checkout)"}
            </button>
          ) : null}
          {order.status === "shipped" ? (
            <button type="button" disabled={busy} onClick={markDelivered} className="rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white disabled:opacity-50">
              {busy ? "Updating…" : "Mark as Delivered"}
            </button>
          ) : null}
          {order.paymentStatus === "paid" ? (
            <button type="button" onClick={downloadReceipt} className="inline-flex items-center gap-2 rounded-xl border border-border px-5 py-2.5 text-sm font-bold text-foreground">
              <Download className="size-4" /> Download receipt
            </button>
          ) : null}
          <Link href={`/listings/${order.listingId}`} className="rounded-xl border border-border px-5 py-2.5 text-sm font-bold text-foreground">Listing</Link>
        </div>
        {order.paymentStatus !== "paid" && order.status !== "cancelled" ? (
          <p className="mt-3 text-xs text-muted-foreground">
            This payment is still pending. We re-check its Stripe status automatically a few times; you can also use “Pay now” safely — verification never duplicates an order.
          </p>
        ) : null}
      </div>

      {order.status === "delivered" ? (
        myReview ? (
          <div className="rounded-3xl border border-border bg-card p-6 shadow-sm">
            <h3 className="font-display text-lg font-extrabold text-foreground">Your review</h3>
            <p className="mt-2 flex items-center gap-1 text-amber-500">
              {Array.from({ length: 5 }).map((_, i) => <Star key={i} className={`size-4 ${i < myReview.rating ? "fill-current" : "opacity-30"}`} />)}
            </p>
            <p className="mt-2 text-sm text-muted-foreground">{myReview.comment || "No comment."}</p>
          </div>
        ) : (
          <form onSubmit={submitReview} className="space-y-4 rounded-3xl border border-border bg-card p-6 shadow-sm">
            <h3 className="font-display text-lg font-extrabold text-foreground">Leave a review</h3>
            <div className="flex items-center gap-1" role="radiogroup" aria-label="Rating">
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n} star${n === 1 ? "" : "s"}`} onClick={() => setRating(n)} className="p-0.5">
                  <Star className={`size-7 ${n <= rating ? "fill-amber-400 text-amber-400" : "text-muted-foreground"}`} />
                </button>
              ))}
              <span className="ml-2 text-sm font-bold text-foreground">{rating}/5</span>
            </div>
            <textarea rows={3} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="How was the item and seller?" className={`${inputClass} h-auto py-2.5`} />
            <button type="submit" disabled={busy} className="rounded-xl bg-emerald-700 px-6 py-3 text-sm font-bold text-white disabled:opacity-50">
              {busy ? "Submitting…" : "Submit review"}
            </button>
          </form>
        )
      ) : null}
    </div>
  );
}
