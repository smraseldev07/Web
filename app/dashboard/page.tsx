"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { dashboardPathForRole, fetchMe } from "@/lib/api";

/** /dashboard redirects to the correct role dashboard once the session +
 *  MongoDB profile are known — no flash of the wrong dashboard. */
export default function DashboardIndex() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  React.useEffect(() => {
    if (isPending) return;
    if (!session?.user) {
      router.replace(`/login?next=${encodeURIComponent("/dashboard")}`);
      return;
    }
    let cancelled = false;
    (async () => {
      const me = await fetchMe();
      if (!cancelled) router.replace(dashboardPathForRole(me?.role));
    })();
    return () => {
      cancelled = true;
    };
  }, [isPending, session?.user, router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted">
      <div className="flex flex-col items-center gap-4">
        <div className="size-12 animate-pulse rounded-2xl bg-emerald-700/30" />
        <p className="text-sm text-muted-foreground">Opening your dashboard…</p>
      </div>
    </div>
  );
}
