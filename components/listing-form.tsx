"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Trash2, Upload } from "lucide-react";
import {
  apiFetch, ApiError, CONDITIONS, CONDITION_LABELS, type Category, type Condition, type Listing,
} from "@/lib/api";
import { useToast } from "@/components/toaster";
import { inputClass } from "@/components/dashboard/ui";

export function ListingForm({ listing }: { listing?: Listing }) {
  const toast = useToast();
  const router = useRouter();
  const isEdit = Boolean(listing);

  const [title, setTitle] = React.useState(listing?.title ?? "");
  const [description, setDescription] = React.useState(listing?.description ?? "");
  const [price, setPrice] = React.useState(listing ? String(listing.price) : "");
  const [categoryId, setCategoryId] = React.useState(listing?.categoryId ?? "");
  const [condition, setCondition] = React.useState<Condition>(listing?.condition ?? "used");
  const [location, setLocation] = React.useState(listing?.location ?? "");
  const [categories, setCategories] = React.useState<Category[]>([]);
  const [images, setImages] = React.useState<string[]>(listing?.images?.length ? listing.images : listing?.image ? [listing.image] : []);
  const [imageUrl, setImageUrl] = React.useState("");
  const [files, setFiles] = React.useState<File[]>([]);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState("");

  React.useEffect(() => {
    apiFetch<{ categories: Category[] }>("/api/categories", { auth: false })
      .then((d) => setCategories(d.categories ?? []))
      .catch(() => {});
  }, []);

  function onFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const picked = Array.from(e.target.files ?? []);
    const valid = picked.filter((f) => ["image/jpeg", "image/png", "image/webp", "image/gif"].includes(f.type));
    if (valid.length !== picked.length) setError("Images must be JPG, PNG, WebP or GIF.");
    setFiles((prev) => [...prev, ...valid].slice(0, 6));
  }

  async function uploadFiles(): Promise<string[]> {
    const urls: string[] = [];
    for (const f of files) {
      const form = new FormData();
      form.append("image", f);
      const up = await apiFetch<{ url: string }>("/api/upload/listing-image", { formData: form });
      urls.push(up.url);
    }
    return urls;
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!title.trim() || !description.trim() || !categoryId || !location.trim()) {
      setError("Title, description, category and location are required.");
      return;
    }
    const priceNum = Number(price);
    if (!Number.isFinite(priceNum) || priceNum <= 0) {
      setError("Price must be greater than 0.");
      return;
    }
    setBusy(true);
    try {
      const uploaded = files.length ? await uploadFiles() : [];
      const allImages = [...images, ...uploaded];
      if (!allImages.length) {
        setError("Please add at least one image (upload or URL).");
        setBusy(false);
        return;
      }
      const body = {
        title: title.trim(),
        description: description.trim(),
        price: priceNum,
        categoryId,
        condition,
        location: location.trim(),
        images: allImages,
      };
      if (isEdit && listing) {
        await apiFetch(`/api/listings/${listing.id}`, { method: "PATCH", body });
        toast("Listing saved. If details changed it returns to pending for re-approval.");
      } else {
        await apiFetch("/api/listings", { method: "POST", body });
        toast("Listing submitted. It will go public after admin approval.");
      }
      router.push("/dashboard/seller/listings");
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not save this listing.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-5 rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
      <label className="flex flex-col gap-1.5 text-sm font-medium text-foreground">
        Title
        <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. iPhone 13 — 128GB, Battery 89%" className={inputClass} />
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-medium text-foreground">
        Description
        <textarea required rows={4} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Condition details, what's included, reason for selling…" className={`${inputClass} h-auto py-2.5`} />
      </label>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5 text-sm font-medium text-foreground">
          Price (BDT)
          <input required type="number" min="0.01" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="15000" className={inputClass} />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium text-foreground">
          Category
          <select required value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className={inputClass}>
            <option value="">Select a category…</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium text-foreground">
          Condition
          <select value={condition} onChange={(e) => setCondition(e.target.value as Condition)} className={inputClass}>
            {CONDITIONS.map((c) => <option key={c} value={c}>{CONDITION_LABELS[c]}</option>)}
          </select>
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium text-foreground">
          Location
          <input required value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g. Dhaka" className={inputClass} />
        </label>
      </div>

      <div className="flex flex-col gap-1.5">
        <span className="text-sm font-medium text-foreground">Images</span>
        {(images.length || files.length) ? (
          <div className="flex flex-wrap gap-3">
            {images.map((src, i) => (
              <span key={`u${i}`} className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" className="size-20 rounded-xl object-cover" />
                <button type="button" aria-label="Remove image" onClick={() => setImages(images.filter((_, x) => x !== i))} className="absolute -right-1.5 -top-1.5 rounded-full bg-red-600 p-1 text-white">
                  <Trash2 className="size-3" />
                </button>
              </span>
            ))}
            {files.map((f, i) => (
              <span key={`f${i}`} className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={URL.createObjectURL(f)} alt="" className="size-20 rounded-xl object-cover" />
                <button type="button" aria-label="Remove image" onClick={() => setFiles(files.filter((_, x) => x !== i))} className="absolute -right-1.5 -top-1.5 rounded-full bg-red-600 p-1 text-white">
                  <Trash2 className="size-3" />
                </button>
              </span>
            ))}
          </div>
        ) : null}
        <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-muted/40 px-4 py-6 text-sm font-medium text-muted-foreground transition hover:border-emerald-700 hover:text-emerald-800 dark:hover:text-emerald-300">
          <Upload className="size-4" /> Upload photos (up to 6)
          <input type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif" onChange={onFiles} className="sr-only" />
        </label>
        <div className="flex gap-2">
          <input type="url" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="…or paste an image URL" className={inputClass} />
          <button
            type="button"
            onClick={() => {
              const u = imageUrl.trim();
              if (u) setImages((prev) => [...prev, u].slice(0, 6));
              setImageUrl("");
            }}
            className="shrink-0 rounded-xl border border-border px-4 text-sm font-bold text-foreground"
          >
            Add URL
          </button>
        </div>
      </div>

      {error ? <p role="alert" className="rounded-lg bg-red-600/10 px-3 py-2 text-xs font-medium text-red-800 dark:text-red-300">{error}</p> : null}

      <button type="submit" disabled={busy} className="inline-flex items-center justify-center rounded-xl bg-emerald-700 px-6 py-3 text-sm font-bold text-white transition hover:bg-emerald-800 disabled:opacity-50">
        {busy ? "Saving…" : isEdit ? "Save changes" : "Submit for admin approval"}
      </button>
      <p className="text-xs text-muted-foreground">
        New listings start as <strong>pending</strong> and become public only after admin approval.
        Editing an approved listing sends it back for re-approval.
      </p>
    </form>
  );
}
