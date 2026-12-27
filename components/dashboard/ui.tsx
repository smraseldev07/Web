"use client";

import React from "react";
import { apiFetch, ApiError } from "@/lib/api";

export const inputClass =
  "h-11 w-full rounded-xl border border-border bg-card px-3.5 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-emerald-600 focus:ring-3 focus:ring-emerald-600/20";

export function StatCard({ label, value, hint }: { label: string; value: React.ReactNode; hint?: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <p className="text-xs font-bold text-muted-foreground">{label}</p>
      <p className="mt-1.5 font-display text-3xl font-extrabold text-foreground">{value}</p>
      {hint ? <p className="mt-1 text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

export function LoadingRows({ rows = 3 }: { rows?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-20 animate-pulse rounded-2xl bg-muted" />
      ))}
    </div>
  );
}

export function ErrorBox({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="rounded-2xl border border-red-600/30 bg-red-600/5 p-5 text-sm text-red-800 dark:text-red-300" role="alert">
      {message}
      {onRetry ? (
        <button type="button" onClick={onRetry} className="ml-3 font-bold underline underline-offset-2">Retry</button>
      ) : null}
    </div>
  );
}

export function EmptyBox({ title, text, action }: { title: string; text?: string; action?: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center">
      <p className="font-display text-lg font-bold text-foreground">{title}</p>
      {text ? <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">{text}</p> : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-amber-600/10 text-amber-800 dark:text-amber-300",
  approved: "bg-emerald-700/10 text-emerald-800 dark:text-emerald-300",
  active: "bg-emerald-700/10 text-emerald-800 dark:text-emerald-300",
  confirmed: "bg-emerald-700/10 text-emerald-800 dark:text-emerald-300",
  shipped: "bg-sky-600/10 text-sky-800 dark:text-sky-300",
  delivered: "bg-emerald-700/10 text-emerald-800 dark:text-emerald-300",
  rejected: "bg-red-600/10 text-red-800 dark:text-red-300",
  cancelled: "bg-red-600/10 text-red-800 dark:text-red-300",
  refunded: "bg-purple-600/10 text-purple-800 dark:text-purple-300",
  paid: "bg-emerald-700/10 text-emerald-800 dark:text-emerald-300",
  unpaid: "bg-amber-600/10 text-amber-800 dark:text-amber-300",
  failed: "bg-red-600/10 text-red-800 dark:text-red-300",
  sold: "bg-muted text-muted-foreground",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`inline-flex shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold capitalize ${STATUS_STYLES[status] ?? "bg-muted text-muted-foreground"}`}>
      {status}
    </span>
  );
}

export function useApi<T>(path: string | null) {
  const [data, setData] = React.useState<T | null>(null);
  const [loading, setLoading] = React.useState(Boolean(path));
  const [error, setError] = React.useState("");
  const load = React.useCallback(async () => {
    if (!path) return;
    setLoading(true);
    setError("");
    try {
      const result = await apiFetch<T>(path);
      setData(result);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not load this data.");
    } finally {
      setLoading(false);
    }
  }, [path]);
  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial data fetch
    void load();
  }, [load]);
  return { data, loading, error, reload: load, setData };
}

export function Pager({ page, totalPages, loading, onPage }: { page: number; totalPages: number; loading?: boolean; onPage: (p: number) => void }) {
  if (totalPages <= 1) return null;
  return (
    <div className="mt-8 flex items-center justify-center gap-3">
      <button type="button" disabled={page <= 1 || loading} onClick={() => onPage(page - 1)} className="rounded-lg border border-border bg-card px-4 py-2 text-sm font-bold disabled:opacity-40">
        Previous
      </button>
      <span className="text-sm text-muted-foreground">Page {page} of {totalPages}</span>
      <button type="button" disabled={page >= totalPages || loading} onClick={() => onPage(page + 1)} className="rounded-lg border border-border bg-card px-4 py-2 text-sm font-bold disabled:opacity-40">
        Next
      </button>
    </div>
  );
}

export async function patchWithToast(path: string, body: unknown): Promise<void> {
  await apiFetch(path, { method: "PATCH", body });
}
