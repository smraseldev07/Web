"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight, Bot, ClipboardCheck, CreditCard, PackageCheck, Search, ShieldCheck, ShoppingBag, Star, UserPlus,
} from "lucide-react";
import { apiFetch, ApiError, type Category, type Listing } from "@/lib/api";
import { ListingCard, ListingCardSkeleton } from "@/components/listing-card";
import { authClient } from "@/lib/auth-client";

export default function Home() {
  const [featured, setFeatured] = React.useState<Listing[]>([]);
  const [categories, setCategories] = React.useState<Category[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");
  const { data: session } = authClient.useSession();
  const loggedIn = Boolean(session?.user);

  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [f, c] = await Promise.all([
          apiFetch<{ listings: Listing[] }>("/api/listings?limit=8&featured=true&sort=popular", { auth: false }),
          apiFetch<{ categories: Category[] }>("/api/categories", { auth: false }),
        ]);
        if (cancelled) return;
        let list = f.listings ?? [];
        if (!list.length) {
          const fallback = await apiFetch<{ listings: Listing[] }>("/api/listings?limit=8&sort=popular", { auth: false });
          list = fallback.listings ?? [];
        }
        setFeatured(list);
        setCategories(c.categories ?? []);
      } catch (e) {
        if (!cancelled) setError(e instanceof ApiError ? e.message : "Could not load listings right now.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <section className="relative overflow-hidden bg-emerald-950 text-white">
        <div className="hero-pattern absolute inset-0" aria-hidden />
        <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:py-24">
          <div className="flex flex-col items-start justify-center gap-6">
            <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-emerald-100 ring-1 ring-white/20">
              Community Buy &amp; Sell Marketplace
            </span>
            <h1 className="font-display text-5xl font-extrabold leading-[1.02] tracking-tight sm:text-6xl">
              Beche dao,
              <br />
              kinte thako.
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-emerald-50/85 sm:text-lg">
              Sell what you no longer use, find pre-loved treasures near you — every listing is
              admin-moderated, payments are verified securely with Stripe, and the community
              reviews every seller.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href={loggedIn ? "/dashboard/seller/listings/create" : "/signup"} className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-bold text-white shadow-lg transition hover:bg-emerald-400">
                Start Selling <ArrowRight className="size-4" />
              </Link>
              <Link href="/browse" className="inline-flex items-center gap-2 rounded-xl border border-white/40 px-6 py-3 text-sm font-bold text-white transition hover:bg-white/10">
                <Search className="size-4" /> Explore Listings
              </Link>
            </div>
            <dl className="mt-2 flex flex-wrap gap-x-8 gap-y-2 text-sm text-emerald-50/80">
              <div className="flex items-center gap-2"><ShieldCheck className="size-4" /> Verified sellers</div>
              <div className="flex items-center gap-2"><CreditCard className="size-4" /> Secure Stripe payments</div>
              <div className="flex items-center gap-2"><Bot className="size-4" /> AI shopping assistant</div>
            </dl>
          </div>
          <div className="hidden items-center justify-center lg:flex" aria-hidden>
            <div className="grid grid-cols-2 gap-4">
              {["Electronics", "Furniture", "Fashion", "Books"].map((c, i) => (
                <div key={c} className={`flex size-44 flex-col items-center justify-center gap-2 rounded-3xl p-4 text-center ring-1 ring-white/25 backdrop-blur ${i % 2 ? "mt-8 bg-emerald-400/15" : "bg-white/10"}`}>
                  <ShoppingBag className="size-10 text-emerald-300" />
                  <p className="font-display text-lg font-bold">{c}</p>
                  <p className="text-xs text-emerald-50/70">pre-loved &amp; fairly priced</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Popular categories */}
      <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-display text-2xl font-extrabold text-foreground sm:text-3xl">Popular Categories</h2>
          <Link href="/categories" className="shrink-0 text-sm font-bold text-emerald-700 hover:text-emerald-800 dark:text-emerald-400">All categories</Link>
        </div>
        {loading ? (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-28 animate-pulse rounded-2xl bg-muted" />)}
          </div>
        ) : categories.length ? (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {categories.slice(0, 8).map((c) => (
              <Link key={c.id} href={`/browse?categoryId=${c.id}`} className="group overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-700/40">
                {c.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={c.image} alt={c.name} className="h-28 w-full object-cover transition group-hover:scale-[1.03]" />
                ) : (
                  <div className="h-28 bg-muted" />
                )}
                <div className="p-4">
                  <p className="font-display text-base font-bold text-foreground">{c.name}</p>
                  <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">{c.description}</p>
                  <p className="mt-2 text-xs font-bold text-emerald-700 dark:text-emerald-400">{c.listingCount ?? 0} live listing{(c.listingCount ?? 0) === 1 ? "" : "s"}</p>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <p className="mt-6 rounded-2xl border border-dashed border-border bg-card p-8 text-center text-sm text-muted-foreground">
            Categories are being set up — browse all listings instead.
          </p>
        )}
      </section>

      {/* Featured listings */}
      <section className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-display text-2xl font-extrabold text-foreground sm:text-3xl">Featured Listings</h2>
          <Link href="/browse" className="shrink-0 text-sm font-bold text-emerald-700 hover:text-emerald-800 dark:text-emerald-400">See all listings</Link>
        </div>
        {loading ? (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => <ListingCardSkeleton key={i} />)}
          </div>
        ) : error ? (
          <div className="mt-6 rounded-2xl border border-red-600/30 bg-red-600/5 p-6 text-sm text-red-800 dark:text-red-300">
            {error} Check that the API server (app/) is running, then refresh.
          </div>
        ) : featured.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-border bg-card p-10 text-center">
            <p className="font-display text-lg font-bold text-foreground">No live listings yet</p>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
              Approved sellers are preparing their first listings. Be the first to sell something
              you no longer use.
            </p>
            <Link href="/become-seller" className="mt-5 inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white">
              Become a seller <ArrowRight className="size-4" />
            </Link>
          </div>
        ) : (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((l) => <ListingCard key={l.id} listing={l} />)}
          </div>
        )}
      </section>

      {/* How it works */}
      <section className="border-t border-border bg-card">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <h2 className="font-display text-center text-2xl font-extrabold text-foreground sm:text-3xl">How It Works</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-4">
            <HowStep n={1} icon={<UserPlus className="size-6" />} title="Create an account" text="Register as a buyer instantly, or apply to sell with your business details and NID." />
            <HowStep n={2} icon={<Search className="size-6" />} title="Browse or list a product" text="Search approved listings with filters, or list your own — it goes live after admin approval." />
            <HowStep n={3} icon={<CreditCard className="size-6" />} title="Complete a secure transaction" text="Pay by Stripe Checkout; the server verifies payment before the order is confirmed." />
            <HowStep n={4} icon={<PackageCheck className="size-6" />} title="Receive & review" text="The seller ships, you confirm delivery, then leave a review to help the community." />
          </div>
        </div>
      </section>

      {/* Why choose */}
      <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6">
        <h2 className="font-display text-2xl font-extrabold text-foreground sm:text-3xl">Why Choose BechaBuy?</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <Why icon={<ShieldCheck className="size-6" />} title="Verified Sellers" text="Sellers are approved by an admin after reviewing their application and documents." />
          <Why icon={<ClipboardCheck className="size-6" />} title="Moderated Listings" text="Every listing is checked before it becomes visible to buyers." />
          <Why icon={<CreditCard className="size-6" />} title="Secure Payments" text="Prices come from our database and payments are verified server-side with Stripe." />
          <Why icon={<Star className="size-6" />} title="Community Reviews" text="Buyers rate sellers after delivery, so you can shop with confidence." />
          <Why icon={<Bot className="size-6" />} title="AI Shopping Assistant" text="Describe what you need and get matches from real, available listings only." />
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          <Testimonial quote="Found a like-new sofa near home for half the shop price. Payment and delivery were smooth, and the seller had great reviews." name="Nusrat J." role="Buyer, Dhaka" />
          <Testimonial quote="My old textbooks sold within a week of approval. The dashboard makes it easy to track orders and shipments." name="Arif H." role="Seller, Chattogram" />
          <Testimonial quote="The assistant found me a refurbished fridge under my budget in seconds — real listings, real prices." name="Sharmin A." role="Buyer, Sylhet" />
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-5 rounded-3xl bg-emerald-800 px-6 py-8 text-white sm:flex-row sm:px-10">
          <div>
            <p className="font-display text-2xl font-extrabold">Have something to sell?</p>
            <p className="mt-1 text-sm text-emerald-50/85">Join as an approved seller and reach buyers across Bangladesh.</p>
          </div>
          <Link href="/become-seller" className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-emerald-900 transition hover:bg-emerald-50">
            Become a Seller <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}

function HowStep({ n, icon, title, text }: { n: number; icon: React.ReactNode; title: string; text: string }) {
  return (
    <div className="rounded-2xl border border-border bg-background p-5">
      <div className="flex items-center gap-3">
        <span className="flex size-11 items-center justify-center rounded-xl bg-emerald-700 text-white">{icon}</span>
        <span className="text-xs font-bold text-muted-foreground">STEP {n}</span>
      </div>
      <h3 className="mt-3 font-display text-base font-bold text-foreground">{title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{text}</p>
    </div>
  );
}

function Why({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <span className="flex size-11 items-center justify-center rounded-xl bg-emerald-700/10 text-emerald-700 dark:text-emerald-400">{icon}</span>
      <h3 className="mt-3 font-display text-base font-bold text-foreground">{title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{text}</p>
    </div>
  );
}

function Testimonial({ quote, name, role }: { quote: string; name: string; role: string }) {
  return (
    <figure className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div className="flex gap-0.5 text-amber-500" aria-label="5 stars">
        {Array.from({ length: 5 }).map((_, i) => <Star key={i} className="size-4 fill-current" />)}
      </div>
      <blockquote className="mt-3 text-sm leading-relaxed text-foreground">“{quote}”</blockquote>
      <figcaption className="mt-3 text-xs text-muted-foreground">
        <span className="font-bold text-foreground">{name}</span> · {role}
      </figcaption>
    </figure>
  );
}
