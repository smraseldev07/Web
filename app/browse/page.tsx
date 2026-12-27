"use client";

import React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, SearchX } from "lucide-react";
import { apiFetch, ApiError, CONDITIONS, CONDITION_LABELS, type Category, type Listing, type Paged } from "@/lib/api";
import { ListingCard, ListingCardSkeleton } from "@/components/listing-card";

const inputClass =
  "h-11 w-full rounded-xl border border-border bg-card px-3.5 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-emerald-600 focus:ring-3 focus:ring-emerald-600/20";

export default function BrowsePage() {
  return (
    <React.Suspense fallback={<BrowseShell />}>
      <BrowseInner />
    </React.Suspense>
  );
}

function BrowseShell() {
  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6">
      <div className="h-10 w-64 animate-pulse rounded bg-muted" />
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => <ListingCardSkeleton key={i} />)}
      </div>
    </main>
  );
}

function BrowseInner() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [listings, setListings] = React.useState<Listing[]>([]);
  const [categories, setCategories] = React.useState<Category[]>([]);
  const [total, setTotal] = React.useState(0);
  const [page, setPage] = React.useState(1);
  const [totalPages, setTotalPages] = React.useState(1);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");

  const [search, setSearch] = React.useState(searchParams.get("search") || "");
  const [categoryId, setCategoryId] = React.useState(searchParams.get("categoryId") || "");
  const [condition, setCondition] = React.useState(searchParams.get("condition") || "");
  const [location, setLocation] = React.useState(searchParams.get("location") || "");
  const [minPrice, setMinPrice] = React.useState(searchParams.get("minPrice") || "");
  const [maxPrice, setMaxPrice] = React.useState(searchParams.get("maxPrice") || "");
  const [sort, setSort] = React.useState(searchParams.get("sort") || "newest");
  const [wishlistIds, setWishlistIds] = React.useState<string[]>([]);

  React.useEffect(() => {
    (async () => {
      try {
        const c = await apiFetch<{ categories: Category[] }>("/api/categories", { auth: false });
        setCategories(c.categories ?? []);
        // category may arrive as a name (old links) — resolve to id
        const catParam = searchParams.get("category");
        if (catParam && !searchParams.get("categoryId")) {
          const found = (c.categories ?? []).find((x) => x.name.toLowerCase() === catParam.toLowerCase());
          if (found) setCategoryId(found.id);
        }
      } catch {
        /* categories select will just show All */
      }
      try {
        const w = await apiFetch<{ ids?: string[]; wishlistIds?: string[] }>("/api/wishlist").catch(() => null);
        if (w) setWishlistIds(w.wishlistIds || w.ids || []);
      } catch {
        /* guests have no wishlist */
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const load = React.useCallback(
    async (nextPage: number) => {
      setLoading(true);
      setError("");
      const params = new URLSearchParams();
      params.set("page", String(nextPage));
      params.set("limit", "12");
      if (search.trim()) params.set("search", search.trim());
      if (categoryId) params.set("categoryId", categoryId);
      if (condition) params.set("condition", condition);
      if (location.trim()) params.set("location", location.trim());
      if (minPrice) params.set("minPrice", minPrice);
      if (maxPrice) params.set("maxPrice", maxPrice);
      params.set("sort", sort);
      // Keep URL in sync (shareable searches)
      const qs = params.toString();
      router.replace(`/browse?${qs}`, { scroll: false });
      try {
        const data = await apiFetch<{ listings: Listing[] } & Paged>(`/api/listings?${qs}`, { auth: false });
        setListings(data.listings ?? []);
        setTotal(data.total ?? 0);
        setTotalPages(data.totalPages ?? 1);
        setPage(data.page ?? nextPage);
      } catch (e) {
        setError(e instanceof ApiError ? e.message : "Could not load listings.");
        setListings([]);
      } finally {
        setLoading(false);
      }
    },
    [search, categoryId, condition, location, minPrice, maxPrice, sort, router]
  );

  React.useEffect(() => {
    const t = window.setTimeout(() => load(1), 350);
    return () => window.clearTimeout(t);
  }, [load]);

  function clearFilters() {
    setSearch("");
    setCategoryId("");
    setCondition("");
    setLocation("");
    setMinPrice("");
    setMaxPrice("");
    setSort("newest");
  }

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">Browse Listings</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted-foreground sm:text-base">
        Every approved, available listing from our sellers — searched and filtered on the server.
        Pending listings stay hidden until an admin approves them.
      </p>

      <div className="mt-8 grid gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm md:grid-cols-2 xl:grid-cols-[1.5fr_1fr_1fr_1fr_1fr_1fr]">
        <label className="relative block">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search title or description…" className={`${inputClass} pl-9`} aria-label="Search listings" />
        </label>
        <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className={inputClass} aria-label="Category">
          <option value="">All categories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select value={condition} onChange={(e) => setCondition(e.target.value)} className={inputClass} aria-label="Condition">
          <option value="">Any condition</option>
          {CONDITIONS.map((c) => <option key={c} value={c}>{CONDITION_LABELS[c]}</option>)}
        </select>
        <input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Location (e.g. Dhaka)" className={inputClass} aria-label="Location" />
        <input value={minPrice} onChange={(e) => setMinPrice(e.target.value.replace(/[^0-9.]/g, ""))} placeholder="Min price (BDT)" inputMode="decimal" className={inputClass} aria-label="Minimum price" />
        <input value={maxPrice} onChange={(e) => setMaxPrice(e.target.value.replace(/[^0-9.]/g, ""))} placeholder="Max price (BDT)" inputMode="decimal" className={inputClass} aria-label="Maximum price" />
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <select value={sort} onChange={(e) => setSort(e.target.value)} className={`${inputClass} w-auto`} aria-label="Sort by">
          <option value="newest">Newest first</option>
          <option value="price-asc">Price: low to high</option>
          <option value="price-desc">Price: high to low</option>
          <option value="popular">Most popular (views)</option>
        </select>
        <button type="button" onClick={clearFilters} className="text-sm font-bold text-emerald-700 hover:text-emerald-800 dark:text-emerald-400">
          Clear filters
        </button>
      </div>

      <p className="mt-5 text-sm text-muted-foreground">
        {loading ? "Loading listings…" : `${total} listing${total === 1 ? "" : "s"} found`}
      </p>

      {error ? (
        <div className="mt-4 rounded-2xl border border-red-600/30 bg-red-600/5 p-6 text-sm text-red-800 dark:text-red-300">
          {error}
          <button type="button" onClick={() => load(page)} className="ml-3 font-bold underline underline-offset-2">Retry</button>
        </div>
      ) : null}

      {loading ? (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => <ListingCardSkeleton key={i} />)}
        </div>
      ) : !error && listings.length === 0 ? (
        <div className="mt-6 flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border bg-card p-12 text-center">
          <SearchX className="size-10 text-muted-foreground" />
          <p className="font-display text-lg font-bold text-foreground">Nothing matches those filters</p>
          <p className="max-w-sm text-sm text-muted-foreground">Try a different search term, or clear the price, category and location filters.</p>
          <button type="button" onClick={clearFilters} className="mt-2 rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white">
            Clear filters
          </button>
        </div>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {listings.map((l) => <ListingCard key={l.id} listing={l} initialWished={wishlistIds.includes(l.id)} />)}
        </div>
      )}

      {totalPages > 1 ? (
        <div className="mt-10 flex items-center justify-center gap-3">
          <button type="button" disabled={page <= 1 || loading} onClick={() => load(page - 1)} className="rounded-lg border border-border bg-card px-4 py-2 text-sm font-bold disabled:opacity-40">
            Previous
          </button>
          <span className="text-sm text-muted-foreground">Page {page} of {totalPages}</span>
          <button type="button" disabled={page >= totalPages || loading} onClick={() => load(page + 1)} className="rounded-lg border border-border bg-card px-4 py-2 text-sm font-bold disabled:opacity-40">
            Next
          </button>
        </div>
      ) : null}
    </main>
  );
}
