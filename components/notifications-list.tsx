"use client";

import React from "react";
import Link from "next/link";
import { EmptyBox, ErrorBox, LoadingRows, useApi } from "@/components/dashboard/ui";
import { apiFetch, ApiError, formatDate, type AppNotification } from "@/lib/api";
import { useToast } from "@/components/toaster";

export function NotificationsList() {
  const toast = useToast();
  const { data, loading, error, reload } = useApi<{ notifications: AppNotification[]; unreadCount: number }>("/api/notifications");

  async function markAllRead() {
    try {
      await apiFetch("/api/notifications/read-all", { method: "PATCH", body: {} });
      await reload();
    } catch (e) {
      toast(e instanceof ApiError ? e.message : "Could not update notifications.", "error");
    }
  }

  async function markRead(id: string) {
    await apiFetch(`/api/notifications/${id}/read`, { method: "PATCH", body: {} }).catch(() => {});
    void reload();
  }

  if (loading) return <LoadingRows rows={3} />;
  if (error) return <ErrorBox message={error} onRetry={reload} />;
  if (!data?.notifications?.length) return <EmptyBox title="No notifications yet" text="Order, payment, listing and seller-application updates will appear here." />;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{data.unreadCount} unread</p>
        {data.unreadCount ? (
          <button type="button" onClick={markAllRead} className="text-sm font-bold text-emerald-700 hover:text-emerald-800 dark:text-emerald-400">Mark all read</button>
        ) : null}
      </div>
      {data.notifications.map((n) => (
        <article key={n.id} className={`rounded-2xl border p-4 shadow-sm ${n.isRead ? "border-border bg-card" : "border-emerald-600/30 bg-emerald-700/5"}`}>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="font-display font-bold text-foreground">{n.title}</p>
              <p className="mt-0.5 text-sm text-muted-foreground">{n.message}</p>
              <p className="mt-1 text-xs text-muted-foreground">{formatDate(n.createdAt)}</p>
            </div>
            {!n.isRead ? (
              <button type="button" onClick={() => markRead(n.id)} className="rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-bold text-foreground">Mark read</button>
            ) : null}
          </div>
          {n.link ? (
            <Link href={n.link} onClick={() => markRead(n.id)} className="mt-2 inline-block text-sm font-bold text-emerald-700 hover:text-emerald-800 dark:text-emerald-400">Open →</Link>
          ) : null}
        </article>
      ))}
    </div>
  );
}
