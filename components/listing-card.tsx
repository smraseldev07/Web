"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Eye, Heart, MapPin } from "lucide-react";
import { apiFetch, ApiError, CONDITION_LABELS, formatPrice, type Listing } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { useToast } from "@/components/toaster";

export function ListingCard({ listing, initialWished }: { listing: Listing; initialWished?: boolean }) {
  const toast = useToast();
  const { data: session } = authClient.useSession();
  const [wished, setWished] = React.useState(Boolean(initialWished));
  const [busy, setBusy] = React.useState(false);
  const image = listing.images?.[0] || listing.image;

  async function toggleWishlist(e: React.MouseEvent) {
    e.preventDefault();
    if (!session?.user) {
      toast("Please log in to save listings to your wishlist.", "info");
      return;
    }
    setBusy(true);
    try {
      if (wished) {
        await apiFetch(`/api/wishlist/${listing.id}`, { method: "DELETE" });
        setWished(false);
        toast("Removed from wishlist.");
      } else {
        await apiFetch("/api/wishlist", { method: "POST", body: { listingId: listing.id } });
        setWished(true);
        toast("Saved to your wishlist.");
      }
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "Could not update wishlist.", "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-700/40 hover:shadow-md dark:hover:border-emerald-400/40">
      <Link href={`/listings/${listing.id}`} className="block">
        <div className="relative aspect-[16/10] overflow-hidden bg-emerald-950/5 dark:bg-emerald-400/5">
          {image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={image}
              alt={listing.title}
              className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-muted-foreground">No photo yet</div>
          )}
          <span className="absolute left-3 top-3 rounded-full bg-emerald-700 px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
            {listing.categoryName}
          </span>
          <span className="absolute right-3 top-3 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-bold text-white">
            {CONDITION_LABELS[listing.condition] ?? listing.condition}
          </span>
        </div>
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-start justify-between gap-2">
          <Link href={`/listings/${listing.id}`}>
            <h3 className="font-display text-lg font-bold leading-snug text-foreground group-hover:text-emerald-800 dark:group-hover:text-emerald-300">
              {listing.title}
            </h3>
          </Link>
          <button
            type="button"
            onClick={toggleWishlist}
            disabled={busy}
            aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
            aria-pressed={wished}
            className={`shrink-0 rounded-full border p-1.5 transition ${wished ? "border-red-200 bg-red-50 text-red-600 dark:bg-red-400/10" : "border-border text-muted-foreground hover:border-red-300 hover:text-red-600"} disabled:opacity-50`}
          >
            <Heart className={`size-4 ${wished ? "fill-current" : ""}`} />
          </button>
        </div>
        <p className="line-clamp-2 text-sm text-muted-foreground">{listing.description}</p>
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <span className="flex items-center gap-1"><MapPin className="size-3.5" /> {listing.location}</span>
          <span>{listing.sellerName || "Local seller"}</span>
          <span className="flex items-center gap-1"><Eye className="size-3.5" /> {listing.views || 0}</span>
        </p>
        <div className="mt-auto flex items-center justify-between pt-2">
          <p className="font-display text-xl font-extrabold text-emerald-800 dark:text-emerald-300">
            {formatPrice(listing.price)}
          </p>
          <Link
            href={`/listings/${listing.id}`}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-800"
          >
            View Details
            <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}

export function ListingCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card">
      <div className="aspect-[16/10] animate-pulse bg-muted" />
      <div className="space-y-3 p-4">
        <div className="h-5 w-2/3 animate-pulse rounded bg-muted" />
        <div className="h-4 w-full animate-pulse rounded bg-muted" />
        <div className="h-4 w-1/2 animate-pulse rounded bg-muted" />
        <div className="h-9 w-full animate-pulse rounded-lg bg-muted" />
      </div>
    </div>
  );
}

// Back-compat names used by older imports during migration
export { ListingCard as ProductCard };
export { ListingCardSkeleton as ProductCardSkeleton };
