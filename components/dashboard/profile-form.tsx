"use client";

import React from "react";
import { Upload } from "lucide-react";
import { apiFetch, ApiError, type Me } from "@/lib/api";
import { useToast } from "@/components/toaster";
import { inputClass } from "./ui";

export function ProfileForm({ me, seller = false }: { me: Me | null; seller?: boolean }) {
  const toast = useToast();
  const [name, setName] = React.useState(me?.name ?? "");
  const [phone, setPhone] = React.useState(me?.phone ?? "");
  const [address, setAddress] = React.useState(me?.address ?? "");
  const [businessName, setBusinessName] = React.useState(me?.businessName ?? "");
  const [businessDescription, setBusinessDescription] = React.useState(me?.businessDescription ?? "");
  const [file, setFile] = React.useState<File | null>(null);
  const [preview, setPreview] = React.useState(me?.image ?? "");
  const [busy, setBusy] = React.useState(false);
  const [formError, setFormError] = React.useState("");

  React.useEffect(() => {
    if (!me) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sync fields when profile loads
    setName(me.name ?? "");
    setPhone(me.phone ?? "");
    setAddress(me.address ?? "");
    setBusinessName(me.businessName ?? "");
    setBusinessDescription(me.businessDescription ?? "");
    setPreview((p) => p || me.image || "");
  }, [me?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    if (preview.startsWith("blob:")) URL.revokeObjectURL(preview);
    setFile(f);
    setPreview(URL.createObjectURL(f));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");
    setBusy(true);
    try {
      let image: string | undefined;
      if (file) {
        const form = new FormData();
        form.append("image", file);
        const uploaded = await apiFetch<{ url: string }>("/api/upload/profile-image", { formData: form });
        image = uploaded.url;
      }
      await apiFetch<Me>("/api/me/profile", {
        method: "PATCH",
        body: {
          name: name.trim(),
          phone: phone.trim(),
          address: address.trim(),
          ...(seller ? { businessName: businessName.trim(), businessDescription: businessDescription.trim() } : {}),
          ...(image !== undefined ? { image } : {}),
        },
      });
      setFile(null);
      toast("Profile saved.");
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "Could not save your profile.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
      <div className="rounded-3xl border border-border bg-card p-6 text-center shadow-sm">
        <div className="mx-auto flex size-24 items-center justify-center overflow-hidden rounded-full bg-emerald-700 font-display text-3xl font-extrabold text-white">
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="" className="h-full w-full object-cover" />
          ) : (
            (name || me?.email || "?").trim().charAt(0).toUpperCase()
          )}
        </div>
        <p className="mt-4 font-display text-lg font-extrabold text-foreground">{me?.name || "—"}</p>
        <p className="text-sm text-muted-foreground">{me?.email || "—"}</p>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          <span className="rounded-full bg-emerald-700/10 px-3 py-1 text-[11px] font-bold capitalize text-emerald-800 dark:bg-emerald-400/10 dark:text-emerald-300">
            {me?.role ?? "user"}
          </span>
          {me?.role === "seller" ? (
            <span className="rounded-full bg-muted px-3 py-1 text-[11px] font-bold capitalize text-foreground">
              {me.sellerStatus || "pending"}
            </span>
          ) : null}
        </div>
        <label className="mt-5 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-border px-4 py-3 text-sm font-medium text-muted-foreground transition hover:border-emerald-700 hover:text-emerald-800 dark:hover:text-emerald-300">
          <Upload className="size-4" />
          Change photo
          <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={onFile} className="sr-only" />
        </label>
        {file ? <p className="mt-2 truncate text-xs text-muted-foreground">{file.name}</p> : null}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
        <label className="flex flex-col gap-1.5 text-sm font-medium text-foreground">
          Name
          <input className={inputClass} value={name} onChange={(e) => setName(e.target.value)} required />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5 text-sm font-medium text-foreground">
            Phone
            <input className={inputClass} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="01700-000000" />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium text-foreground">
            Address
            <input className={inputClass} value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Dhaka, Bangladesh" />
          </label>
        </div>
        {seller ? (
          <>
            <label className="flex flex-col gap-1.5 text-sm font-medium text-foreground">
              Business name
              <input className={inputClass} value={businessName} onChange={(e) => setBusinessName(e.target.value)} />
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-medium text-foreground">
              Business description
              <textarea rows={3} className={`${inputClass} h-auto py-2.5`} value={businessDescription} onChange={(e) => setBusinessDescription(e.target.value)} />
            </label>
          </>
        ) : null}
        {formError ? <p role="alert" className="rounded-lg bg-red-600/10 px-3 py-2 text-xs font-medium text-red-800 dark:text-red-300">{formError}</p> : null}
        <button type="submit" disabled={busy} className="rounded-xl bg-emerald-700 px-6 py-3 text-sm font-bold text-white transition hover:bg-emerald-800 disabled:opacity-50">
          {busy ? "Saving…" : "Save profile"}
        </button>
      </form>
    </div>
  );
}
