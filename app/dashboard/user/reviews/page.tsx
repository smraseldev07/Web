"use client";

import React from "react";
import { DashboardShell } from "@/components/dashboard/shell";
import { EmptyBox, ErrorBox, LoadingRows, useApi } from "@/components/dashboard/ui";
import { formatDate, type Review } from "@/lib/api";
import { Star } from "lucide-react";

export default function MyReviewsPage() {
  return (
    <DashboardShell area="user" title="My Reviews">
      <Body />
    </DashboardShell>
  );
}

function Body() {
  const { data, loading, error, reload } = useApi<{ reviews: Review[] }>("/api/reviews/my");
  if (loading) return <LoadingRows rows={3} />;
  if (error) return <ErrorBox message={error} onRetry={reload} />;
  if (!data?.reviews?.length) return <EmptyBox title="No reviews yet" text="Reviews unlock after an order is delivered — one per order." />;
  return (
    <div className="space-y-3">
      {data.reviews.map((r) => (
        <article key={r.id} className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <p className="flex flex-wrap items-center gap-2">
            <span className="flex gap-0.5 text-amber-500">
              {Array.from({ length: 5 }).map((_, i) => <Star key={i} className={`size-4 ${i < r.rating ? "fill-current" : "opacity-30"}`} />)}
            </span>
            <span className="font-display font-bold text-foreground">{r.listingTitle}</span>
            <span className="text-xs text-muted-foreground">{formatDate(r.createdAt)}</span>
          </p>
          <p className="mt-2 text-sm text-muted-foreground">{r.comment || "No comment."}</p>
        </article>
      ))}
    </div>
  );
}
