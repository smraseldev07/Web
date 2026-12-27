"use client";

import React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { XCircle } from "lucide-react";

export default function PaymentCancelPage() {
  return (
    <React.Suspense fallback={<main className="mx-auto w-full max-w-lg px-4 py-20 text-center text-sm text-muted-foreground">Loading…</main>}>
      <Inner />
    </React.Suspense>
  );
}

function Inner() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId");
  return (
    <main className="mx-auto flex w-full max-w-lg flex-col items-center px-4 py-20 text-center">
      <XCircle className="size-14 text-emerald-700 dark:text-emerald-400" />
      <h1 className="mt-5 font-display text-2xl font-extrabold text-foreground">Checkout cancelled</h1>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        No charge was made and your order was not marked paid. You are still signed in —
        you can retry payment for this order whenever you&apos;re ready, without creating a duplicate.
      </p>
      {orderId ? (
        <Link href={`/dashboard/user/orders/${orderId}`} className="mt-6 rounded-xl bg-emerald-700 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-800">
          Return to my order &amp; retry payment
        </Link>
      ) : (
        <Link href="/dashboard/user/orders" className="mt-6 rounded-xl bg-emerald-700 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-800">
          Go to My Orders
        </Link>
      )}
      <Link href="/browse" className="mt-3 text-sm font-bold text-emerald-700 hover:text-emerald-800 dark:text-emerald-400">
        Continue browsing
      </Link>
    </main>
  );
}
