"use client";

import React from "react";
import Link from "next/link";
import { Mail, MapPin, Phone, Send } from "lucide-react";

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-label="Facebook">
      <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.9h2.54V9.85c0-2.52 1.5-3.91 3.78-3.91 1.09 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.78-1.63 1.58v1.88h2.78l-.45 2.9h-2.33V22c4.78-.76 8.44-4.92 8.44-9.94Z" />
    </svg>
  );
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-label="Instagram">
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.4" cy="6.6" r="0.6" fill="currentColor" stroke="none" />
    </svg>
  );
}

function LinkedinIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-label="LinkedIn">
      <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.47-.9 1.63-1.85 3.36-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.12 20.45H3.55V9h3.57v11.45Z" />
    </svg>
  );
}
import { Logo } from "@/components/navbar";
import { apiFetch, ApiError } from "@/lib/api";
import { useToast } from "@/components/toaster";

function XLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-label="X">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export function Footer() {
  const toast = useToast();
  const [email, setEmail] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  async function subscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setBusy(true);
    try {
      await apiFetch("/api/newsletter", { method: "POST", body: { email: email.trim() }, auth: false });
      toast("Subscribed! Fresh listings will land in your inbox.");
      setEmail("");
    } catch (err) {
      toast(err instanceof ApiError ? err.message : "Could not subscribe right now.", "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <footer className="bg-emerald-950 px-6 pb-6 pt-12 text-emerald-50">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-start justify-between gap-10">
          <div className="max-w-sm">
            <Logo dark />
            <p className="mt-3 text-xs leading-5 text-emerald-100/60">
              Bechedaw.com — Bangladesh&apos;s community buy &amp; sell marketplace. Pre-loved
              electronics, furniture, vehicles and more from verified local sellers.
            </p>
            <div className="mt-4 space-y-1.5 text-xs text-emerald-100/70">
              <p className="flex items-center gap-2"><MapPin className="size-3.5" /> Dhaka, Bangladesh</p>
              <p className="flex items-center gap-2"><Mail className="size-3.5" /> hello@bechedaw.com</p>
              <p className="flex items-center gap-2"><Phone className="size-3.5" /> +880 1700-000000</p>
            </div>
            <div className="mt-5 flex gap-2">
              <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook" className="flex size-9 items-center justify-center rounded-lg bg-white/10 transition hover:bg-white/20"><FacebookIcon className="size-4" /></a>
              <a href="https://x.com" target="_blank" rel="noreferrer" aria-label="X" className="flex size-9 items-center justify-center rounded-lg bg-white/10 transition hover:bg-white/20"><XLogo className="size-4" /></a>
              <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram" className="flex size-9 items-center justify-center rounded-lg bg-white/10 transition hover:bg-white/20"><InstagramIcon className="size-4" /></a>
              <a href="https://linkedin.com" target="_blank" rel="noreferrer" aria-label="LinkedIn" className="flex size-9 items-center justify-center rounded-lg bg-white/10 transition hover:bg-white/20"><LinkedinIcon className="size-4" /></a>
            </div>
          </div>

          <nav className="flex gap-12 text-sm">
            <div className="flex flex-col gap-2">
              <p className="font-bold">Marketplace</p>
              <Link href="/browse" className="text-emerald-100/60 hover:text-white">Browse Listings</Link>
              <Link href="/categories" className="text-emerald-100/60 hover:text-white">Categories</Link>
              <Link href="/become-seller" className="text-emerald-100/60 hover:text-white">Become a Seller</Link>
              <Link href="/about" className="text-emerald-100/60 hover:text-white">About Us</Link>
              <Link href="/contact" className="text-emerald-100/60 hover:text-white">Contact</Link>
            </div>
            <div className="flex flex-col gap-2">
              <p className="font-bold">Account</p>
              <Link href="/login" className="text-emerald-100/60 hover:text-white">Login</Link>
              <Link href="/signup" className="text-emerald-100/60 hover:text-white">Register</Link>
              <Link href="/dashboard/user" className="text-emerald-100/60 hover:text-white">My Dashboard</Link>
              <Link href="/dashboard/user/orders" className="text-emerald-100/60 hover:text-white">My Orders</Link>
              <Link href="/about#terms" className="text-emerald-100/60 hover:text-white">Terms</Link>
            </div>
          </nav>

          <div className="w-full max-w-xs">
            <p className="font-bold">Get fresh listings first</p>
            <p className="mt-2 text-xs leading-5 text-emerald-100/60">
              One short email a week — new deals near you, no spam.
            </p>
            <form onSubmit={subscribe} className="mt-3 flex gap-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                aria-label="Newsletter email"
                className="h-11 min-w-0 flex-1 rounded-xl border border-white/20 bg-white/10 px-3 text-sm text-white outline-none placeholder:text-emerald-100/40 focus:border-emerald-300"
              />
              <button type="submit" disabled={busy} className="inline-flex h-11 items-center gap-1.5 rounded-xl bg-emerald-600 px-4 text-sm font-bold text-white transition hover:bg-emerald-500 disabled:opacity-60">
                <Send className="size-4" /> {busy ? "…" : "Subscribe"}
              </button>
            </form>
          </div>
        </div>
        <div className="mt-10 border-t border-white/10 pt-5">
          <p className="text-[11px] text-emerald-100/45">
            © {new Date().getFullYear()} Bechedaw.com — Buy &amp; sell preloved, locally. All listings are moderated by our team.
          </p>
        </div>
      </div>
    </footer>
  );
}
