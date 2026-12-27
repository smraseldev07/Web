"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell, Boxes, ClipboardCheck, CreditCard, Heart, LayoutDashboard, LogOut, Menu, Package, PlusCircle,
  Settings, ShieldCheck, ShoppingBag, Star, Store, Tags, User, Users, X, type LucideIcon,
} from "lucide-react";
import { authClient, type AppUser } from "@/lib/auth-client";
import { dashboardPathForRole, fetchMe, type Me, type Role } from "@/lib/api";
import { ThemeToggle } from "@/components/theme-toggle";
import { Logo } from "@/components/navbar";
import { useToast } from "@/components/toaster";

export type DashboardArea = "user" | "seller" | "admin";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

const USER_NAV: NavItem[] = [
  { href: "/dashboard/user", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/user/orders", label: "My Orders", icon: ShoppingBag },
  { href: "/dashboard/user/wishlist", label: "Wishlist", icon: Heart },
  { href: "/dashboard/user/reviews", label: "My Reviews", icon: Star },
  { href: "/dashboard/user/become-seller", label: "Become a Seller", icon: Store },
  { href: "/dashboard/user/notifications", label: "Notifications", icon: Bell },
  { href: "/dashboard/user/profile", label: "Profile Settings", icon: Settings },
];

const SELLER_NAV: NavItem[] = [
  { href: "/dashboard/seller", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/seller/listings", label: "My Listings", icon: Package },
  { href: "/dashboard/seller/listings/create", label: "Create Listing", icon: PlusCircle },
  { href: "/dashboard/seller/sales", label: "My Sales", icon: ClipboardCheck },
  { href: "/dashboard/seller/purchases", label: "My Purchases", icon: ShoppingBag },
  { href: "/dashboard/seller/notifications", label: "Notifications", icon: Bell },
  { href: "/dashboard/seller/profile", label: "Profile Settings", icon: Settings },
];

const ADMIN_NAV: NavItem[] = [
  { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/admin/users", label: "Manage Users", icon: Users },
  { href: "/dashboard/admin/sellers", label: "Manage Sellers", icon: Store },
  { href: "/dashboard/admin/applications", label: "Seller Applications", icon: ShieldCheck },
  { href: "/dashboard/admin/listings", label: "Manage Listings", icon: Boxes },
  { href: "/dashboard/admin/categories", label: "Categories", icon: Tags },
  { href: "/dashboard/admin/orders", label: "Manage Orders", icon: ClipboardCheck },
  { href: "/dashboard/admin/transactions", label: "Transactions", icon: CreditCard },
  { href: "/dashboard/admin/reviews", label: "Reviews", icon: Star },
];

function navForArea(area: DashboardArea): NavItem[] {
  if (area === "admin") return ADMIN_NAV;
  if (area === "seller") return SELLER_NAV;
  return USER_NAV;
}

function areaAllowed(area: DashboardArea, role: Role): boolean {
  if (area === "admin") return role === "admin";
  if (area === "seller") return role === "seller";
  return role === "user" || role === "seller";
}

export function DashboardShell({
  area,
  title,
  children,
}: {
  area: DashboardArea;
  title: string;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const toast = useToast();
  const { data: session, isPending } = authClient.useSession();
  const sessionUser = session?.user as AppUser | undefined;
  const [me, setMe] = React.useState<Me | null>(null);
  const [meLoaded, setMeLoaded] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);

  React.useEffect(() => {
    if (!isPending && !sessionUser) {
      router.replace(`/login?next=${encodeURIComponent(pathname || "/dashboard")}`);
    }
  }, [isPending, sessionUser, router, pathname]);

  React.useEffect(() => {
    if (!sessionUser) return;
    let cancelled = false;
    (async () => {
      const fresh = await fetchMe();
      if (!cancelled) {
        setMe(fresh);
        setMeLoaded(true);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionUser?.id]);

  const role: Role = me?.role ?? "user";
  const allowed = !meLoaded || !me ? true : areaAllowed(area, role);

  React.useEffect(() => {
    if (meLoaded && me && !allowed) {
      router.replace(dashboardPathForRole(me.role, me.sellerStatus));
    }
  }, [meLoaded, me, allowed, router]);

  async function handleSignOut() {
    await authClient.signOut();
    toast("Signed out. See you soon.");
    router.push("/");
    router.refresh();
  }

  if (isPending || !sessionUser || !meLoaded) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-muted">
        <div className="flex flex-col items-center gap-4">
          <div className="size-12 animate-pulse rounded-2xl bg-emerald-700/30" />
          <p className="text-sm text-muted-foreground">Loading your dashboard…</p>
        </div>
      </div>
    );
  }

  if (me && !allowed) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-muted">
        <p className="text-sm text-muted-foreground">Taking you to your dashboard…</p>
      </div>
    );
  }

  const nav = navForArea(area);
  const displayName = me?.name || sessionUser.name || "";
  const displayEmail = me?.email || sessionUser.email || "";
  const displayImage = me?.image || sessionUser.image || null;

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2.5 border-b border-border px-5 py-4">
        <Link href="/" aria-label="Bechedaw.com home">
          <Logo />
        </Link>
        <button type="button" aria-label="Close menu" onClick={() => setMobileOpen(false)} className="ml-auto rounded-lg p-1.5 text-muted-foreground hover:bg-muted lg:hidden">
          <X className="size-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Dashboard">
        {nav.map((item) => {
          const active =
            item.href === `/dashboard/${area}`
              ? pathname === item.href
              : pathname?.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                active ? "bg-emerald-700 text-white shadow-sm" : "text-foreground hover:bg-muted"
              }`}
            >
              <Icon className="size-4.5 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-border px-4 py-4">
        <div className="flex items-center gap-3">
          <Avatar name={displayName} email={displayEmail} image={displayImage} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-foreground">{displayName || displayEmail}</p>
            <p className="truncate text-xs text-muted-foreground">{displayEmail}</p>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="inline-flex rounded-full bg-emerald-700/10 px-2.5 py-1 text-[11px] font-bold capitalize text-emerald-800 dark:bg-emerald-400/10 dark:text-emerald-300">
            {role}
          </span>
          {role === "seller" ? (
            <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold capitalize ${me?.sellerStatus === "approved" ? "bg-emerald-700 text-white" : "bg-amber-600/15 text-amber-800 dark:text-amber-300"}`}>
              {me?.sellerStatus || "pending"}
            </span>
          ) : null}
        </div>
        <button type="button" onClick={handleSignOut} className="mt-4 flex w-full items-center gap-2 rounded-xl border border-border px-3 py-2.5 text-sm font-semibold text-foreground transition hover:border-emerald-700 hover:text-emerald-800 dark:hover:text-emerald-300">
          <LogOut className="size-4" /> Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-muted">
      <aside className="sticky top-0 hidden h-screen w-72 shrink-0 border-r border-border bg-card lg:block">{sidebarContent}</aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <aside className="absolute left-0 top-0 h-full w-72 max-w-[85vw] border-r border-border bg-card shadow-xl">{sidebarContent}</aside>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-border bg-card/90 px-4 py-3 backdrop-blur sm:px-6">
          <button type="button" aria-label="Open menu" onClick={() => setMobileOpen(true)} className="rounded-lg border border-border p-2 text-foreground lg:hidden">
            <Menu className="size-5" />
          </button>
          <div className="min-w-0 flex-1">
            <h1 className="font-display truncate text-xl font-extrabold text-foreground sm:text-2xl">{title}</h1>
            <p className="truncate text-xs capitalize text-muted-foreground">
              {area === "user" ? "Buyer" : area} account
            </p>
          </div>
          <ThemeToggle />
          <Link href="/browse" className="hidden rounded-lg border border-border px-3.5 py-2 text-xs font-bold text-foreground transition hover:border-emerald-700 hover:text-emerald-800 sm:block dark:hover:text-emerald-300">
            Browse listings
          </Link>
          <Link href={`/dashboard/${area}/notifications`} aria-label="Notifications" className="hidden rounded-lg border border-border p-2 text-foreground sm:block">
            <Bell className="size-4" />
          </Link>
          <div className="flex items-center gap-2.5">
            <Avatar name={displayName} email={displayEmail} image={displayImage} />
            <div className="hidden min-w-0 sm:block">
              <p className="max-w-40 truncate text-sm font-bold leading-tight text-foreground">{displayName || displayEmail}</p>
              <p className="max-w-40 truncate text-xs leading-tight text-muted-foreground">{displayEmail}</p>
            </div>
            <User className="hidden" />
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">{children}</main>
      </div>
    </div>
  );
}

function Avatar({ name, email, image }: { name: string; email: string; image: string | null }) {
  const initial = (name || email).trim().charAt(0).toUpperCase() || "?";
  return (
    <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-emerald-700 font-display text-sm font-extrabold text-white">
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt="" className="h-full w-full object-cover" />
      ) : (
        initial
      )}
    </div>
  );
}
