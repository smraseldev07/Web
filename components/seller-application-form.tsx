"use client";

import React from "react";
import Link from "next/link";
import { CheckCircle2, Clock, Upload, XCircle } from "lucide-react";
import { apiFetch, ApiError, formatDate, type Me, type SellerApplication } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { useToast } from "@/components/toaster";

const inputClass =
  "h-11 w-full rounded-xl border border-border bg-card px-3.5 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-emerald-600 focus:ring-3 focus:ring-emerald-600/20";

export function SellerApplicationForm({ embedded = false }: { embedded?: boolean }) {
  const toast = useToast();
  const { data: session, isPending } = authClient.useSession();
  const [me, setMe] = React.useState<Me | null>(null);
  const [applications, setApplications] = React.useState<SellerApplication[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [businessName, setBusinessName] = React.useState("");
  const [businessDescription, setBusinessDescription] = React.useState("");
  const [docUrl, setDocUrl] = React.useState("");
  const [docFile, setDocFile] = React.useState<File | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState("");

  const load = React.useCallback(async () => {
    try {
      const [meData, apps] = await Promise.all([
        apiFetch<{ user: Me }>("/api/me").catch(() => null),
        apiFetch<{ applications: SellerApplication[] }>("/api/seller-applications/me").catch(() => null),
      ]);
      if (meData) setMe(meData.user);
      if (apps) setApplications(apps.applications ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    if (session?.user) void load();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- stop skeleton when signed out
    else if (!isPending) setLoading(false);
  }, [session?.user, isPending, load]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      let documentRef = docUrl.trim();
      if (docFile) {
        const form = new FormData();
        form.append("image", docFile);
        const uploaded = await apiFetch<{ url: string }>("/api/upload/document", { formData: form });
        documentRef = uploaded.url;
      }
      if (!documentRef) throw new ApiError("Please upload your NID/document or paste its URL.", 400);
      await apiFetch("/api/seller-applications", {
        method: "POST",
        body: { businessName: businessName.trim(), businessDescription: businessDescription.trim(), nidOrDocument: documentRef },
      });
      toast("Seller application submitted. An admin will review it.");
      setBusinessName("");
      setBusinessDescription("");
      setDocUrl("");
      setDocFile(null);
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not submit your application.");
    } finally {
      setBusy(false);
    }
  }

  if (isPending || loading) {
    return <div className="h-40 animate-pulse rounded-3xl bg-muted" />;
  }

  if (!session?.user) {
    return (
      <div className="rounded-3xl border border-border bg-card p-8 text-center shadow-sm">
        <p className="font-display text-xl font-extrabold text-foreground">Log in to become a seller</p>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
          Create a free buyer account first, then submit your seller application from here.
        </p>
        <Link href={`/login?next=${encodeURIComponent("/become-seller")}`} className="mt-5 inline-flex rounded-xl bg-emerald-700 px-6 py-3 text-sm font-bold text-white">
          Login / Register
        </Link>
      </div>
    );
  }

  const latest = applications[0];
  const isApprovedSeller = me?.role === "seller" && me?.sellerStatus === "approved";

  return (
    <div className={embedded ? "space-y-6" : "space-y-6"}>
      {isApprovedSeller ? (
        <div className="flex items-start gap-3 rounded-2xl border border-emerald-600/30 bg-emerald-700/5 p-5">
          <CheckCircle2 className="mt-0.5 size-6 shrink-0 text-emerald-700 dark:text-emerald-400" />
          <div>
            <p className="font-display text-lg font-bold text-foreground">You are an approved seller</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {me.businessName ? `"${me.businessName}" — ` : ""}You can create listings from your seller dashboard.
            </p>
            <Link href="/dashboard/seller/listings/create" className="mt-3 inline-flex rounded-lg bg-emerald-700 px-4 py-2 text-sm font-bold text-white">Create a listing</Link>
          </div>
        </div>
      ) : latest ? (
        <div className={`flex items-start gap-3 rounded-2xl border p-5 ${latest.status === "pending" ? "border-amber-600/30 bg-amber-600/5" : latest.status === "approved" ? "border-emerald-600/30 bg-emerald-700/5" : "border-red-600/30 bg-red-600/5"}`}>
          {latest.status === "pending" ? <Clock className="mt-0.5 size-6 shrink-0 text-amber-600" /> : latest.status === "approved" ? <CheckCircle2 className="mt-0.5 size-6 shrink-0 text-emerald-700 dark:text-emerald-400" /> : <XCircle className="mt-0.5 size-6 shrink-0 text-red-600" />}
          <div>
            <p className="font-display text-lg font-bold text-foreground">
              Latest application: <span className="capitalize">{latest.status}</span>
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              “{latest.businessName}” submitted {formatDate(latest.createdAt)}
              {latest.status === "pending" ? " — waiting for an admin to review it." : latest.status === "rejected" ? " — rejected. You remain a buyer and may re-apply below." : " — approved!"}
            </p>
          </div>
        </div>
      ) : null}

      {!isApprovedSeller && latest?.status !== "pending" ? (
        <form onSubmit={submit} className="space-y-4 rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
          <h2 className="font-display text-xl font-extrabold text-foreground">Apply to become a seller</h2>
          <label className="flex flex-col gap-1.5 text-sm font-medium text-foreground">
            Business name
            <input required value={businessName} onChange={(e) => setBusinessName(e.target.value)} placeholder="e.g. Rasel Trading Co." className={inputClass} />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium text-foreground">
            Business description
            <textarea required rows={4} value={businessDescription} onChange={(e) => setBusinessDescription(e.target.value)} placeholder="What do you sell, and where from?" className={`${inputClass} h-auto py-2.5`} />
          </label>
          <div className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-foreground">NID / document</span>
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-muted/40 px-4 py-6 text-sm font-medium text-muted-foreground transition hover:border-emerald-700 hover:text-emerald-800 dark:hover:text-emerald-300">
              <Upload className="size-4" />
              {docFile ? docFile.name : "Upload a photo/scan of your NID or document"}
              <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={(e) => setDocFile(e.target.files?.[0] ?? null)} className="sr-only" />
            </label>
            <p className="text-center text-xs text-muted-foreground">or paste a document URL</p>
            <input type="url" value={docUrl} onChange={(e) => setDocUrl(e.target.value)} placeholder="https://example.com/document.jpg" className={inputClass} />
          </div>
          {error ? <p role="alert" className="rounded-lg bg-red-600/10 px-3 py-2 text-xs font-medium text-red-800 dark:text-red-300">{error}</p> : null}
          <button type="submit" disabled={busy} className="inline-flex w-full items-center justify-center rounded-xl bg-emerald-700 px-6 py-3 text-sm font-bold text-white transition hover:bg-emerald-800 disabled:opacity-50 sm:w-auto">
            {busy ? "Submitting…" : "Submit application"}
          </button>
          <p className="text-xs text-muted-foreground">
            On approval your account becomes a seller and you can create listings (still moderated before going public).
          </p>
        </form>
      ) : null}
    </div>
  );
}
