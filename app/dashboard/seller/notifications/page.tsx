"use client";

import { DashboardShell } from "@/components/dashboard/shell";
import { NotificationsList } from "@/components/notifications-list";

export default function SellerNotificationsPage() {
  return (
    <DashboardShell area="seller" title="Notifications">
      <NotificationsList />
    </DashboardShell>
  );
}
