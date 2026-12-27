"use client";

import React from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/dashboard/shell";
import { EmptyBox, ErrorBox, LoadingRows, useApi } from "@/components/dashboard/ui";
import { ListingCard } from "@/components/listing-card";
import type { Listing } from "@/lib/api";

export default function WishlistPage() {
  return (
    <DashboardShell area="user" title="Wishlist">
      <Body />
    </DashboardShell>
  );
}

function Body() {
  const { data, loading, error, reload } = useApi<{ listings: Listing[] }>("/api/wishlist");
  if (loading) return <LoadingRows rows={4} />;
  if (error) return <ErrorBox message={error} onRetry={reload} />;
  if (!data?.listings?.length) {
    return <EmptyBox title="Wishlist is empty" text="Tap the heart on any listing to save it here for later." action={<Link href="/browse" className="rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white">Browse listings</Link>} />;
  }
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {data.listings.map((l) => <ListingCard key={l.id} listing={l} initialWished />)}
    </div>
  );
}
