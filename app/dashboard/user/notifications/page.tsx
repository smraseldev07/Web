"use client";

import { DashboardShell } from "@/components/dashboard/shell";
import { NotificationsList } from "@/components/notifications-list";

export default function UserNotificationsPage() {
  return (
    <DashboardShell area="user" title="Notifications">
      <NotificationsList />
    </DashboardShell>
  );
}
