"use client";

import React from "react";
import { DashboardShell } from "@/components/dashboard/shell";
import { EmptyBox, ErrorBox, LoadingRows, Pager, StatusBadge, useApi } from "@/components/dashboard/ui";
import { apiFetch, ApiError, formatDate, type Paged, type SellerApplication } from "@/lib/api";
import { useToast } from "@/components/toaster";

export default function AdminApplicationsPage() {
  return (
    <DashboardShell area="admin" title="Seller Applications">
      <Body />
    </DashboardShell>
  );
}

function Body() {
  const toast = useToast();
  const [statusFilter, setStatusFilter] = React.useState("pending");
  const [page, setPage] = React.useState(1);
  const path = `/api/seller-applications/admin/all?page=${page}&limit=20${statusFilter ? `&status=${statusFilter}` : ""}`;
  const { data, loading, error, reload } = useApi<{ applications: SellerApplication[] } & Paged>(path);
  const [busyId, setBusyId] = React.useState("");

  async function review(app: SellerApplication, status: string) {
    setBusyId(app.id);
    try {
      await apiFetch(`/api/seller-applications/admin/${app.id}/review`, { method: "PATCH", body: { status } });
      toast(status === "approved" ? `${app.businessName} approved as seller.` : `${app.businessName} application rejected.`);
      await reload();
    } catch (e) {
      toast(e instanceof ApiError ? e.message : "Action failed.", "error");
    } finally {
      setBusyId("");
    }
  }

  return (
    <div>
      <div className="mb-5 flex flex-wrap gap-2">
        {["pending", "approved", "rejected", ""].map((s) => (
          <button key={s || "all"} type="button" onClick={() => { setStatusFilter(s); setPage(1); }} className={`rounded-full px-4 py-2 text-xs font-bold capitalize transition ${statusFilter === s ? "bg-emerald-700 text-white" : "border border-border bg-card text-foreground hover:border-emerald-700/40"}`}>
            {s || "All"}
          </button>
        ))}
      </div>
      {loading ? <LoadingRows rows={4} /> : error ? <ErrorBox message={error} onRetry={reload} /> : !data?.applications?.length ? (
        <EmptyBox title="No applications here" text="New seller applications will appear for review." />
      ) : (
        <>
          <div className="space-y-3">
            {data.applications.map((a) => (
              <article key={a.id} className="rounded-2xl border border-border bg-card p-5 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-display text-lg font-bold text-foreground">{a.businessName}</p>
                    <p className="text-xs text-muted-foreground">{a.userName} · {a.userEmail} · {formatDate(a.createdAt)}</p>
                  </div>
                  <StatusBadge status={a.status} />
                </div>
                <p className="mt-2 text-sm text-muted-foreground">{a.businessDescription}</p>
                <p className="mt-2 text-sm">
                  <span className="font-bold text-foreground">Document: </span>
                  {/^https?:\/\//.test(a.nidOrDocument) ? <a href={a.nidOrDocument} target="_blank" rel="noreferrer" className="break-all text-emerald-700 underline dark:text-emerald-400">{a.nidOrDocument}</a> : a.nidOrDocument}
                </p>
                {a.status === "pending" ? (
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button type="button" disabled={busyId === a.id} onClick={() => review(a, "approved")} className="rounded-lg bg-emerald-700 px-4 py-2 text-xs font-bold text-white disabled:opacity-50">Approve seller</button>
                    <button type="button" disabled={busyId === a.id} onClick={() => review(a, "rejected")} className="rounded-lg border border-red-600/40 px-4 py-2 text-xs font-bold text-red-700 disabled:opacity-50 dark:text-red-300">Reject</button>
                  </div>
                ) : a.reviewedAt ? (
                  <p className="mt-3 text-xs text-muted-foreground">Reviewed {formatDate(a.reviewedAt)}</p>
                ) : null}
              </article>
            ))}
          </div>
          <Pager page={data.page} totalPages={data.totalPages} onPage={setPage} />
        </>
      )}
    </div>
  );
}
