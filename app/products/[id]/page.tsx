"use client";

import React from "react";
import { useParams, useRouter } from "next/navigation";

/** Legacy PizzaHub path — listings now live at /listings/[id]. */
export default function LegacyProductRedirect() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  React.useEffect(() => {
    if (params?.id) router.replace(`/listings/${params.id}`);
  }, [params?.id, router]);
  return (
    <main className="mx-auto w-full max-w-lg px-4 py-20 text-center">
      <p className="text-sm text-muted-foreground">Taking you to the listing…</p>
    </main>
  );
}
