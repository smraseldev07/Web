"use client";

import React from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Eye, Heart, MapPin, ShieldCheck, ShoppingBag, Star, Store } from "lucide-react";
import {
  apiFetch, ApiError, CONDITION_LABELS, formatDate, formatPrice, type Listing, type Review,
} from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { useToast } from "@/components/toaster";
import { ListingCard } from "@/components/listing-card";

const inputClass =
  "h-11 w-full rounded-xl border border-border bg-card px-3.5 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-emerald-600 focus:ring-3 focus:ring-emerald-600/20";

export default function ListingDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const router = useRouter();
  const toast = useToast();
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const userId = (session?.user as { id?: string } | undefined)?.id;

  const [listing, setListing] = React.useState<Listing | null>(null);
  const [reviews, setReviews] = React.useState<Review[]>([]);
  const [similar, setSimilar] = React.useState<Listing[]>([]);
  const [activeImage, setActiveImage] = React.useState(0);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");
  const [buying, setBuying] = React.useState(false);
  const [wished, setWished] = React.useState(false);
  const [shipName, setShipName] = React.useState("");
  const [shipPhone, setShipPhone] = React.useState("");
  const [shipAddress, setShipAddress] = React.useState("");

  React.useEffect(() => {
    if (!id) return;
    let cancelled = false;
    (async () => {
      try {
        const data = await apiFetch<{ listing: Listing }>(`/api/listings/${id}`, { auth: false });
        if (cancelled) return;
        setListing(data.listing);
        const [r, s] = await Promise.all([
          apiFetch<{ reviews: Review[] }>(`/api/reviews/listing/${id}`, { auth: false }).catch(() => ({ reviews: [] })),
          data.listing.categoryId
            ? apiFetch<{ listings: Listing[] }>(`/api/listings?categoryId=${data.listing.categoryId}&limit=4&sort=popular`, { auth: false }).catch(() => ({ listings: [] }))
            : Promise.resolve({ listings: [] }),
        ]);
        if (!cancelled) {
          setReviews(r.reviews ?? []);
          setSimilar((s.listings ?? []).filter((x) => x.id !== id).slice(0, 4));
        }
      } catch (e) {
        if (!cancelled) setError(e instanceof ApiError ? e.message : "This listing is not available.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id]);

  React.useEffect(() => {
    if (!userId) return;
    apiFetch<{ ids?: string[]; wishlistIds?: string[] }>("/api/wishlist")
      .then((w) => setWished([...(w.wishlistIds || []), ...(w.ids || [])].includes(id || "")))
      .catch(() => {});
  }, [userId, id]);

  async function toggleWishlist() {
    if (!session?.user) {
      toast("Please log in to save listings.", "info");
      router.push(`/login?next=${encodeURIComponent(`/listings/${id}`)}`);
      return;
    }
    try {
      if (wished) {
        await apiFetch(`/api/wishlist/${id}`, { method: "DELETE" });
        setWished(false);
      } else {
        await apiFetch("/api/wishlist", { method: "POST", body: { listingId: id } });
        setWished(true);
      }
    } catch (e) {
      toast(e instanceof ApiError ? e.message : "Could not update wishlist.", "error");
    }
  }

  async function buyNow(e: React.FormEvent) {
    e.preventDefault();
    if (!session?.user) {
      toast("Please log in to buy this listing.", "info");
      router.push(`/login?next=${encodeURIComponent(`/listings/${id}`)}`);
      return;
    }
    if (!shipName.trim() || !shipPhone.trim() || !shipAddress.trim()) {
      toast("Please add your name, phone and delivery address.", "error");
      return;
    }
    setBuying(true);
    try {
      // Price/seller are ALWAYS derived from the database on the server.
      const data = await apiFetch<{ url: string }>("/api/payments/create-checkout-session", {
        method: "POST",
        body: {
          listingId: id,
          shippingAddress: { name: shipName.trim(), phone: shipPhone.trim(), address: shipAddress.trim() },
        },
      });
      window.location.href = data.url;
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "Could not start checkout. You are still signed in — please retry.", "error");
      setBuying(false);
    }
  }

  if (loading || sessionPending) {
    return (
      <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
        <div className="h-8 w-40 animate-pulse rounded bg-muted" />
        <div className="mt-6 grid gap-8 md:grid-cols-2">
          <div className="aspect-[4/3] animate-pulse rounded-3xl bg-muted" />
          <div className="space-y-4">
            <div className="h-10 w-3/4 animate-pulse rounded bg-muted" />
            <div className="h-5 w-full animate-pulse rounded bg-muted" />
            <div className="h-5 w-2/3 animate-pulse rounded bg-muted" />
            <div className="h-12 w-full animate-pulse rounded-xl bg-muted" />
          </div>
        </div>
      </main>
    );
  }

  if (error || !listing) {
    return (
      <main className="mx-auto w-full max-w-3xl px-4 py-16 text-center sm:px-6">
        <h1 className="font-display text-2xl font-extrabold text-foreground">This listing is not available</h1>
        <p className="mt-2 text-sm text-muted-foreground">{error || "It may have been sold or is still awaiting approval."}</p>
        <Link href="/browse" className="mt-6 inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white">
          <ArrowLeft className="size-4" /> Back to Browse Listings
        </Link>
      </main>
    );
  }

  const images = listing.images?.length ? listing.images : listing.image ? [listing.image] : [];
  const isOwn = userId && listing.sellerId === userId;
  const sold = listing.status === "sold";
  const avgRating = reviews.length ? reviews.reduce((a, r) => a + r.rating, 0) / reviews.length : null;

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <Link href="/browse" className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700 hover:text-emerald-800 dark:text-emerald-400">
        <ArrowLeft className="size-4" /> Browse Listings
      </Link>

      <div className="mt-6 grid gap-8 md:grid-cols-2">
        <div>
          <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
            {images[activeImage] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={images[activeImage]} alt={listing.title} className="aspect-[4/3] w-full object-cover" />
            ) : (
              <div className="flex aspect-[4/3] items-center justify-center text-muted-foreground">No photo</div>
            )}
          </div>
          {images.length > 1 ? (
            <div className="mt-3 flex gap-2">
              {images.map((src, i) => (
                <button key={i} type="button" onClick={() => setActiveImage(i)} aria-label={`Photo ${i + 1}`} className={`overflow-hidden rounded-xl border-2 ${i === activeImage ? "border-emerald-600" : "border-transparent"}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" className="size-16 object-cover" />
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div>
          <div className="flex flex-wrap gap-2">
            <span className="rounded-full bg-emerald-700 px-3 py-1 text-xs font-bold text-white">{listing.categoryName}</span>
            <span className="rounded-full bg-muted px-3 py-1 text-xs font-bold text-foreground">{CONDITION_LABELS[listing.condition] ?? listing.condition}</span>
            {sold ? <span className="rounded-full bg-red-600 px-3 py-1 text-xs font-bold text-white">Sold</span> : null}
          </div>
          <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">{listing.title}</h1>
          <p className="mt-3 leading-relaxed text-muted-foreground">{listing.description}</p>

          <p className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-foreground">
            <span className="flex items-center gap-1.5"><Store className="size-4 text-emerald-700 dark:text-emerald-400" /> <span className="font-semibold">{listing.sellerName || "Local seller"}</span></span>
            <span className="flex items-center gap-1 text-muted-foreground"><MapPin className="size-4" /> {listing.location}</span>
            <span className="flex items-center gap-1 text-muted-foreground"><Eye className="size-4" /> {listing.views} views</span>
            <span className="text-muted-foreground">Listed {formatDate(listing.createdAt)}</span>
          </p>
          {avgRating ? (
            <p className="mt-2 flex items-center gap-1.5 text-sm text-foreground">
              <Star className="size-4 fill-amber-400 text-amber-400" /> <span className="font-bold">{avgRating.toFixed(1)}</span>
              <span className="text-muted-foreground">({reviews.length} review{reviews.length === 1 ? "" : "s"} for this listing)</span>
            </p>
          ) : null}

          <p className="mt-6 font-display text-3xl font-extrabold text-emerald-800 dark:text-emerald-300">
            {formatPrice(listing.price)}
            <span className="ml-2 text-sm font-medium text-muted-foreground">fixed price from seller</span>
          </p>

          <p className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
            <ShieldCheck className="size-4 text-emerald-700 dark:text-emerald-400" />
            Moderated listing · Payment verified server-side with Stripe after checkout
          </p>

          {!sold && !isOwn ? (
            <form onSubmit={buyNow} className="mt-6 space-y-3 rounded-2xl border border-border bg-card p-5 shadow-sm">
              <p className="font-display text-base font-bold text-foreground">Delivery details</p>
              <input value={shipName} onChange={(e) => setShipName(e.target.value)} placeholder="Full name" required className={inputClass} aria-label="Delivery name" />
              <input value={shipPhone} onChange={(e) => setShipPhone(e.target.value)} placeholder="Phone number" required className={inputClass} aria-label="Delivery phone" />
              <input value={shipAddress} onChange={(e) => setShipAddress(e.target.value)} placeholder="Delivery address (house, area, city)" required className={inputClass} aria-label="Delivery address" />
              <div className="flex flex-wrap gap-2">
                <button type="submit" disabled={buying} className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-800 disabled:opacity-50">
                  <ShoppingBag className="size-4" />
                  {buying ? "Opening secure checkout…" : "Buy Now"}
                </button>
                <button type="button" onClick={toggleWishlist} aria-pressed={wished} className={`inline-flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-bold ${wished ? "border-red-300 bg-red-50 text-red-700 dark:bg-red-400/10" : "border-border text-foreground hover:border-red-300 hover:text-red-700"}`}>
                  <Heart className={`size-4 ${wished ? "fill-current" : ""}`} /> {wished ? "Saved" : "Wishlist"}
                </button>
              </div>
              <p className="text-xs text-muted-foreground">
                You&apos;ll be redirected to Stripe Checkout. The price is taken from this listing in our database — never typed in the browser.
              </p>
            </form>
          ) : isOwn ? (
            <div className="mt-6 rounded-2xl border border-border bg-card p-5">
              <p className="text-sm text-muted-foreground">This is your listing.</p>
              <Link href="/dashboard/seller/listings" className="mt-3 inline-flex rounded-lg bg-emerald-700 px-4 py-2 text-sm font-bold text-white">Manage in Seller Dashboard</Link>
            </div>
          ) : (
            <p className="mt-6 rounded-2xl border border-border bg-card p-5 text-sm text-muted-foreground">This item has been sold and is no longer available for purchase.</p>
          )}
        </div>
      </div>

      {reviews.length ? (
        <section className="mt-12">
          <h2 className="font-display text-xl font-extrabold text-foreground">Buyer reviews</h2>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {reviews.map((r) => (
              <article key={r.id} className="rounded-2xl border border-border bg-card p-4 shadow-sm">
                <p className="flex items-center gap-1 text-amber-500">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className={`size-4 ${i < r.rating ? "fill-current" : "opacity-30"}`} />
                  ))}
                  <span className="ml-2 text-xs font-bold text-foreground">{r.reviewerName}</span>
                  <span className="text-xs text-muted-foreground">· {formatDate(r.createdAt)}</span>
                </p>
                <p className="mt-2 text-sm text-muted-foreground">{r.comment || "No comment."}</p>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      {similar.length ? (
        <section className="mt-12">
          <h2 className="font-display text-xl font-extrabold text-foreground">Similar listings</h2>
          <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {similar.map((l) => <ListingCard key={l.id} listing={l} />)}
          </div>
        </section>
      ) : null}
    </main>
  );
}
