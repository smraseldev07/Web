"use client";

import React from "react";
import { useParams } from "next/navigation";
import { DashboardShell } from "@/components/dashboard/shell";
import { ListingForm } from "@/components/listing-form";
import { ErrorBox, LoadingRows, useApi } from "@/components/dashboard/ui";
import type { Listing } from "@/lib/api";

export default function EditListingPage() {
  return (
    <DashboardShell area="seller" title="Edit Listing">
      <Body />
    </DashboardShell>
  );
}

function Body() {
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const { data, loading, error, reload } = useApi<{ listing: Listing }>(id ? `/api/listings/${id}` : null);
  if (loading) return <LoadingRows rows={3} />;
  if (error) return <ErrorBox message={error} onRetry={reload} />;
  if (!data?.listing) return <ErrorBox message="Listing not found." />;
  return <ListingForm listing={data.listing} />;
}
