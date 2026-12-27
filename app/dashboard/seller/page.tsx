"use client";

import React from "react";
import Link from "next/link";
import { Clock, XCircle } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/shell";
import { EmptyBox, ErrorBox, LoadingRows, StatCard, StatusBadge, useApi } from "@/components/dashboard/ui";
import { formatDate, formatPrice, type Me, type Order } from "@/lib/api";
import { fetchMe } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

interface SellerDash {
  sellerStatus: string;
  listings: { total: number; active: number; pending: number; rejected: number; sold: number; views: number };
  orders: { total: number; pendingShipments: number };
  revenue: number;
  monthlySales: { month: string; revenue: number; orders: number }[];
  averageRating: number | null;
  reviewCount: number;
  recentOrders: Order[];
}

export default function SellerOverviewPage() {
  return (
    <DashboardShell area="seller" title="Seller Overview">
      <Body />
    </DashboardShell>
  );
}

function Body() {
  const { data: session } = authClient.useSession();
  const [me, setMe] = React.useState<Me | null>(null);
  const { data, loading, error, reload } = useApi<SellerDash>("/api/dashboard/seller");

  React.useEffect(() => {
    if (session?.user) fetchMe().then(setMe).catch(() => {});
  }, [session?.user]);

  if (loading) return <LoadingRows rows={4} />;
  if (error) return <ErrorBox message={error} onRetry={reload} />;

  const sellerStatus = me?.sellerStatus || data?.sellerStatus;
  if (sellerStatus !== "approved") {
    return (
      <div className={`flex items-start gap-4 rounded-3xl border p-6 sm:p-8 ${sellerStatus === "rejected" ? "border-red-600/30 bg-red-600/5" : "border-amber-600/30 bg-amber-600/5"}`}>
        {sellerStatus === "rejected" ? <XCircle className="mt-1 size-8 shrink-0 text-red-600" /> : <Clock className="mt-1 size-8 shrink-0 text-amber-600" />}
        <div>
          <h2 className="font-display text-2xl font-extrabold text-foreground">
            {sellerStatus === "rejected" ? "Seller application rejected" : "Seller application pending"}
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
            {sellerStatus === "rejected"
              ? "Your seller application was rejected, so you remain a buyer for now. You can submit a new application below — make sure your business details and NID document are clear."
              : "Thanks for applying! An admin is reviewing your seller application. You can log in and buy as usual, but listing creation unlocks only after approval."}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href={sellerStatus === "rejected" ? "/become-seller" : "/dashboard/user/become-seller"} className="rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white">
              {sellerStatus === "rejected" ? "Re-apply as seller" : "View my application"}
            </Link>
            <Link href="/dashboard/user" className="rounded-xl border border-border bg-card px-5 py-2.5 text-sm font-bold text-foreground">Buyer dashboard</Link>
          </div>
        </div>
      </div>
    );
  }

  const l = data?.listings;
  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total listings" value={l?.total ?? 0} hint={`${l?.views ?? 0} total views`} />
        <StatCard label="Active listings" value={l?.active ?? 0} hint="Visible to buyers" />
        <StatCard label="Pending approval" value={l?.pending ?? 0} />
        <StatCard label="Sold listings" value={l?.sold ?? 0} />
        <StatCard label="Orders received" value={data?.orders.total ?? 0} />
        <StatCard label="Total sales revenue" value={formatPrice(data?.revenue ?? 0)} hint="Paid orders" />
        <StatCard label="Pending shipments" value={data?.orders.pendingShipments ?? 0} hint="Confirmed, awaiting shipment" />
        <StatCard label="Seller rating" value={data?.averageRating ? `${data.averageRating}★` : "—"} hint={`${data?.reviewCount ?? 0} reviews`} />
      </div>

      {data?.monthlySales?.length ? (
        <section>
          <h2 className="font-display text-xl font-extrabold text-foreground">Monthly sales</h2>
          <div className="mt-4 grid gap-3 rounded-2xl border border-border bg-card p-5 shadow-sm sm:grid-cols-3">
            {data.monthlySales.slice(-3).map((m) => (
              <div key={m.month}>
                <p className="text-xs font-bold text-muted-foreground">{m.month}</p>
                <p className="font-display text-lg font-extrabold text-foreground">{formatPrice(m.revenue)}</p>
                <p className="text-xs text-muted-foreground">{m.orders} paid order{m.orders === 1 ? "" : "s"}</p>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-xl font-extrabold text-foreground">Recent orders received</h2>
          <Link href="/dashboard/seller/sales" className="text-sm font-bold text-emerald-700 hover:text-emerald-800 dark:text-emerald-400">View sales</Link>
        </div>
        {data?.recentOrders?.length ? (
          <div className="space-y-3">
            {data.recentOrders.map((o) => (
              <article key={o.id} className="flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm">
                <div className="min-w-0 flex-1">
                  <p className="font-display font-bold text-foreground">{o.listingTitle}</p>
                  <p className="text-xs text-muted-foreground">Buyer: {o.buyerName || o.buyerEmail || "—"} · {formatDate(o.createdAt)}</p>
                  <p className="mt-1 text-sm font-bold text-emerald-800 dark:text-emerald-300">{formatPrice(o.amount)}</p>
                </div>
                <StatusBadge status={o.paymentStatus} />
                <StatusBadge status={o.status} />
              </article>
            ))}
          </div>
        ) : (
          <EmptyBox title="No sales yet" text="When buyers pay for your listings, orders appear here for shipment." />
        )}
      </section>
    </div>
  );
}
