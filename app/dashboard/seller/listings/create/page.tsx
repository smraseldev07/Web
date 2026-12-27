"use client";

import React from "react";
import Link from "next/link";
import { Clock } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/shell";
import { ListingForm } from "@/components/listing-form";
import { fetchMe, type Me } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

export default function CreateListingPage() {
  return (
    <DashboardShell area="seller" title="Create Listing">
      <Body />
    </DashboardShell>
  );
}

function Body() {
  const { data: session } = authClient.useSession();
  const [me, setMe] = React.useState<Me | null>(null);
  React.useEffect(() => {
    if (session?.user) fetchMe().then(setMe).catch(() => {});
  }, [session?.user]);

  if (me && me.sellerStatus !== "approved") {
    return (
      <div className="flex items-start gap-4 rounded-3xl border border-amber-600/30 bg-amber-600/5 p-6 sm:p-8">
        <Clock className="mt-1 size-8 shrink-0 text-amber-600" />
        <div>
          <h2 className="font-display text-2xl font-extrabold text-foreground">Listing creation is locked</h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
            Only approved sellers can create listings. Your application is currently{" "}
            <strong className="capitalize text-foreground">{me.sellerStatus || "pending"}</strong> — you&apos;ll be
            notified as soon as an admin reviews it.
          </p>
          <Link href="/dashboard/user/become-seller" className="mt-4 inline-flex rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white">
            View my application
          </Link>
        </div>
      </div>
    );
  }
  return <ListingForm />;
}
