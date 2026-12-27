"use client";

import React from "react";
import { DashboardShell } from "@/components/dashboard/shell";
import { ErrorBox, LoadingRows, StatusBadge, inputClass, useApi } from "@/components/dashboard/ui";
import { apiFetch, ApiError, type Category } from "@/lib/api";
import { useToast } from "@/components/toaster";

export default function AdminCategoriesPage() {
  return (
    <DashboardShell area="admin" title="Categories">
      <Body />
    </DashboardShell>
  );
}

function Body() {
  const toast = useToast();
  const { data, loading, error, reload } = useApi<{ categories: Category[] }>("/api/categories?includeInactive=true");
  const [name, setName] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [image, setImage] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [editId, setEditId] = React.useState("");
  const [confirmDeleteId, setConfirmDeleteId] = React.useState("");
  const [formError, setFormError] = React.useState("");

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");
    setBusy(true);
    try {
      await apiFetch("/api/categories", { method: "POST", body: { name: name.trim(), description: description.trim(), image: image.trim() } });
      toast("Category created.");
      setName("");
      setDescription("");
      setImage("");
      await reload();
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "Could not create category.");
    } finally {
      setBusy(false);
    }
  }

  async function patchCat(c: Category, body: Record<string, unknown>, msg: string) {
    setBusy(true);
    try {
      await apiFetch(`/api/categories/${c.id}`, { method: "PATCH", body });
      toast(msg);
      setEditId("");
      await reload();
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "Action failed.", "error");
    } finally {
      setBusy(false);
    }
  }

  async function remove(c: Category) {
    setBusy(true);
    try {
      await apiFetch(`/api/categories/${c.id}`, { method: "DELETE" });
      toast("Category deleted.");
      setConfirmDeleteId("");
      await reload();
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "Could not delete category.", "error");
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <LoadingRows rows={4} />;
  return (
    <div className="space-y-6">
      <form onSubmit={create} className="grid gap-3 rounded-2xl border border-border bg-card p-5 shadow-sm md:grid-cols-[1fr_1.4fr_1fr_auto]">
        <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Category name" className={inputClass} aria-label="Category name" />
        <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Description" className={inputClass} aria-label="Description" />
        <input value={image} onChange={(e) => setImage(e.target.value)} placeholder="Image URL (optional)" className={inputClass} aria-label="Image URL" />
        <button type="submit" disabled={busy} className="rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white disabled:opacity-50">Add category</button>
      </form>
      {formError ? <p role="alert" className="rounded-lg bg-red-600/10 px-3 py-2 text-xs font-medium text-red-800 dark:text-red-300">{formError}</p> : null}
      {error ? <ErrorBox message={error} onRetry={reload} /> : (
        <div className="grid gap-4 sm:grid-cols-2">
          {(data?.categories ?? []).map((c) => (
            <article key={c.id} className="rounded-2xl border border-border bg-card p-5 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-display text-lg font-bold text-foreground">{c.name}</p>
                  <p className="text-xs text-muted-foreground">{c.listingCount ?? 0} listings · {c.description}</p>
                </div>
                <StatusBadge status={c.isActive ? "approved" : "pending"} />
              </div>
              {editId === c.id ? <EditRow c={c} busy={busy} onSave={(body) => patchCat(c, body, "Category updated.")} onCancel={() => setEditId("")} /> : null}
              <div className="mt-4 flex flex-wrap gap-2">
                <button type="button" onClick={() => setEditId(editId === c.id ? "" : c.id)} className="rounded-lg border border-border px-3 py-1.5 text-xs font-bold">Edit</button>
                <button type="button" disabled={busy} onClick={() => patchCat(c, { isActive: !c.isActive }, c.isActive ? "Category deactivated." : "Category activated.")} className="rounded-lg border border-border px-3 py-1.5 text-xs font-bold disabled:opacity-50">{c.isActive ? "Deactivate" : "Activate"}</button>
                {confirmDeleteId === c.id ? (
                  <>
                    <button type="button" disabled={busy} onClick={() => remove(c)} className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-bold text-white disabled:opacity-50">Confirm delete</button>
                    <button type="button" onClick={() => setConfirmDeleteId("")} className="rounded-lg border border-border px-3 py-1.5 text-xs font-bold">Keep</button>
                  </>
                ) : (
                  <button type="button" onClick={() => setConfirmDeleteId(c.id)} className="rounded-lg border border-red-600/40 px-3 py-1.5 text-xs font-bold text-red-700 dark:text-red-300">Delete</button>
                )}
              </div>
              <p className="mt-2 text-[11px] text-muted-foreground">Deletion is blocked while listings still reference this category — deactivate instead.</p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

function EditRow({ c, busy, onSave, onCancel }: { c: Category; busy: boolean; onSave: (b: Record<string, unknown>) => void; onCancel: () => void }) {
  const [name, setName] = React.useState(c.name);
  const [description, setDescription] = React.useState(c.description);
  const [image, setImage] = React.useState(c.image || "");
  return (
    <div className="mt-3 grid gap-2">
      <input value={name} onChange={(e) => setName(e.target.value)} className={inputClass} aria-label="Name" />
      <input value={description} onChange={(e) => setDescription(e.target.value)} className={inputClass} aria-label="Description" />
      <input value={image} onChange={(e) => setImage(e.target.value)} className={inputClass} aria-label="Image URL" />
      <div className="flex gap-2">
        <button type="button" disabled={busy} onClick={() => onSave({ name: name.trim(), description: description.trim(), image: image.trim() })} className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white disabled:opacity-50">Save</button>
        <button type="button" onClick={onCancel} className="rounded-lg border border-border px-3 py-1.5 text-xs font-bold">Cancel</button>
      </div>
    </div>
  );
}
