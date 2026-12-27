"use client";

import React from "react";
import { DashboardShell } from "@/components/dashboard/shell";
import { ProfileForm } from "@/components/dashboard/profile-form";
import { ErrorBox, LoadingRows, useApi } from "@/components/dashboard/ui";
import type { Me } from "@/lib/api";

export default function SellerProfilePage() {
  return (
    <DashboardShell area="seller" title="Profile Settings">
      <Body />
    </DashboardShell>
  );
}

function Body() {
  const { data, loading, error, reload } = useApi<{ user: Me }>("/api/me");
  if (loading) return <LoadingRows rows={3} />;
  if (error) return <ErrorBox message={error} onRetry={reload} />;
  return <ProfileForm me={data?.user ?? null} seller />;
}
