"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { apiFetch, ApiError, type Category } from "@/lib/api";

export default function CategoriesPage() {
  const [categories, setCategories] = React.useState<Category[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");

  React.useEffect(() => {
    (async () => {
      try {
        const data = await apiFetch<{ categories: Category[] }>("/api/categories", { auth: false });
        setCategories(data.categories ?? []);
      } catch (e) {
        setError(e instanceof ApiError ? e.message : "Could not load categories.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">Categories</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted-foreground sm:text-base">
        Browse approved listings by category, loaded live from our marketplace database.
      </p>

      {loading ? (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => <div key={i} className="h-52 animate-pulse rounded-2xl bg-muted" />)}
        </div>
      ) : error ? (
        <div className="mt-8 rounded-2xl border border-red-600/30 bg-red-600/5 p-6 text-sm text-red-800 dark:text-red-300">{error}</div>
      ) : categories.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-border bg-card p-10 text-center text-sm text-muted-foreground">
          No categories yet — check back soon.
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((c) => (
            <Link key={c.id} href={`/browse?categoryId=${c.id}`} className="group overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-700/40">
              {c.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={c.image} alt={c.name} className="h-40 w-full object-cover transition group-hover:scale-[1.03]" />
              ) : (
                <div className="flex h-40 items-center justify-center bg-muted font-display text-lg font-bold text-muted-foreground">{c.name}</div>
              )}
              <div className="p-4">
                <p className="font-display text-lg font-bold text-foreground">{c.name}</p>
                <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{c.description}</p>
                <p className="mt-3 flex items-center gap-1.5 text-sm font-bold text-emerald-700 dark:text-emerald-400">
                  {c.listingCount ?? 0} live listing{(c.listingCount ?? 0) === 1 ? "" : "s"} <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
