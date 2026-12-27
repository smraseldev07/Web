"use client";

import { DashboardShell } from "@/components/dashboard/shell";
import { SellerApplicationForm } from "@/components/seller-application-form";

export default function BecomeSellerDashboardPage() {
  return (
    <DashboardShell area="user" title="Become a Seller">
      <SellerApplicationForm embedded />
    </DashboardShell>
  );
}
