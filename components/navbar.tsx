"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Heart, LayoutDashboard, LogOut, Menu, Package, Search, ShoppingBag, Store, User, X, type LucideIcon,
} from "lucide-react";
import { authClient, type AppUser } from "@/lib/auth-client";
import { dashboardPathForRole } from "@/lib/api";
import { ThemeToggle } from "@/components/theme-toggle";
import {
  Popover, PopoverContent, PopoverTitle, PopoverTrigger,
} from "@/components/ui/popover";

export function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <span className="flex items-center gap-2">
      <span className="flex size-9 items-center justify-center rounded-xl bg-emerald-700 text-white shadow-sm">
        <Store className="size-5" />
      </span>
      <span className={`font-display text-lg font-extrabold tracking-tight ${dark ? "text-white" : "text-foreground"}`}>
        Bechedaw<span className="text-emerald-700 dark:text-emerald-400">.com</span>
      </span>
    </span>
  );
}

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/browse", label: "Browse Listings" },
  { href: "/categories", label: "Categories" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const { data: session, isPending } = authClient.useSession();
  const router = useRouter();
  const user = session?.user as AppUser | undefined;
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");

  async function handleSignOut() {
    await authClient.signOut();
    router.push("/");
    router.refresh();
  }

  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = query.trim();
    router.push(q ? `/browse?search=${encodeURIComponent(q)}` : "/browse");
    setMobileOpen(false);
  }

  const role = (user?.role === "seller" || user?.role === "admin" ? user.role : "user") as string;
  const dashHref = dashboardPathForRole(role);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link href="/" aria-label="Bechedaw.com home">
          <Logo />
        </Link>

        <nav className="hidden items-center gap-5 lg:flex" aria-label="Primary">
          {NAV_LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="text-sm font-semibold text-foreground transition hover:text-emerald-700 dark:hover:text-emerald-400">
              {l.label}
            </Link>
          ))}
        </nav>

        <form onSubmit={submitSearch} className="hidden min-w-0 flex-1 max-w-xs items-center md:flex" role="search">
          <label className="relative block w-full">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products…"
              aria-label="Search products"
              className="h-10 w-full rounded-xl border border-border bg-background pl-9 pr-3 text-sm outline-none placeholder:text-muted-foreground focus:border-emerald-600 focus:ring-3 focus:ring-emerald-600/20"
            />
          </label>
        </form>

        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Toggle menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
            className="rounded-lg border border-border p-2 text-foreground lg:hidden"
          >
            {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
          <ThemeToggle />
          {isPending ? null : user ? (
            <SignedInMenu user={user} dashHref={dashHref} onSignOut={handleSignOut} />
          ) : (
            <>
              <Link
                href="/login"
                className="hidden rounded-lg border border-border px-4 py-2 text-sm font-bold text-foreground transition-colors hover:border-emerald-700 hover:text-emerald-700 sm:block dark:hover:text-emerald-400"
              >
                Login
              </Link>
              <Link
                href="/signup"
                className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-800"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </div>

      {mobileOpen ? (
        <nav className="border-t border-border px-4 py-4 lg:hidden" aria-label="Mobile">
          <form onSubmit={submitSearch} className="mb-3" role="search">
            <label className="relative block">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search products…"
                aria-label="Search products"
                className="h-11 w-full rounded-xl border border-border bg-background pl-9 pr-3 text-sm outline-none focus:border-emerald-600"
              />
            </label>
          </form>
          <div className="grid gap-1">
            {NAV_LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-bold text-foreground hover:bg-muted"
              >
                {l.label}
              </Link>
            ))}
            {user ? (
              <Link href={dashHref} onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2.5 text-sm font-bold text-emerald-700 hover:bg-muted dark:text-emerald-400">
                Dashboard
              </Link>
            ) : (
              <>
                <Link href="/login" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2.5 text-sm font-bold text-foreground hover:bg-muted">Login</Link>
                <Link href="/signup" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2.5 text-sm font-bold text-foreground hover:bg-muted">Register</Link>
              </>
            )}
          </div>
        </nav>
      ) : null}
    </header>
  );
}

function SignedInMenu({ user, dashHref, onSignOut }: { user: AppUser; dashHref: string; onSignOut: () => void }) {
  const initial = (user.name || user.email).trim().charAt(0).toUpperCase();
  const role = user.role || "user";
  return (
    <Popover>
      <PopoverTrigger
        className="rounded-full outline-none focus-visible:ring-3 focus-visible:ring-emerald-600/30"
        aria-label="Account menu"
      >
        <div className="flex size-9 items-center justify-center overflow-hidden rounded-full bg-emerald-700 text-sm font-bold text-white">
          {user.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={user.image} alt="" className="h-full w-full object-cover" />
          ) : (
            initial
          )}
        </div>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-64">
        <PopoverTitle>{user.name || user.email}</PopoverTitle>
        <p className="text-xs text-muted-foreground">{user.email}</p>
        <p className="mt-1">
          <span className="inline-flex items-center rounded-full bg-emerald-700/10 px-2 py-0.5 text-[11px] font-bold capitalize text-emerald-800 dark:bg-emerald-400/10 dark:text-emerald-300">
            {role}
            {role === "seller" ? ` · ${user.sellerStatus || "pending"}` : ""}
          </span>
        </p>
        <div className="my-2 h-px bg-border" />
        <PopoverLink href={dashHref} icon={LayoutDashboard} label="Dashboard" />
        {role === "seller" ? <PopoverLink href="/dashboard/seller/listings" icon={Package} label="My Listings" /> : null}
        <PopoverLink href="/dashboard/user/orders" icon={ShoppingBag} label="My Orders" />
        <PopoverLink href="/dashboard/user/wishlist" icon={Heart} label="My Wishlist" />
        <PopoverLink href="/dashboard/user/profile" icon={User} label="Profile Settings" />
        <div className="my-2 h-px bg-border" />
        <button
          type="button"
          onClick={onSignOut}
          className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm font-semibold text-foreground transition-colors hover:bg-muted"
        >
          <LogOut className="size-4 text-muted-foreground" />
          Logout
        </button>
      </PopoverContent>
    </Popover>
  );
}

function PopoverLink({
  href,
  icon: Icon,
  label,
}: {
  href: string;
  icon: LucideIcon;
  label: string;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-2 rounded-lg px-2 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
    >
      <Icon className="size-4 text-emerald-700 dark:text-emerald-400" />
      {label}
    </Link>
  );
}
