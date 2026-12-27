"use client";

import React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2, RefreshCw, XCircle } from "lucide-react";
import { apiFetch, ApiError, type Order } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

type State = "verifying" | "success" | "error";

export default function PaymentSuccessPage() {
  return (
    <React.Suspense fallback={<Shell>Checking your payment…</Shell>}>
      <Inner />
    </React.Suspense>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto flex w-full max-w-lg flex-col items-center px-4 py-20 text-center">
      <p className="text-sm text-muted-foreground">{children}</p>
    </main>
  );
}

function Inner() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const orderIdParam = searchParams.get("orderId");
  const { refetch } = authClient.useSession();
  const [state, setState] = React.useState<State>("verifying");
  const [message, setMessage] = React.useState("");
  const [order, setOrder] = React.useState<Order | null>(null);
  const [attempts, setAttempts] = React.useState(0);
  const attempted = React.useRef(false);

  // Safe retry: backend verification is idempotent, never clears the session,
  // and a temporary failure leaves the payment in a re-checkable pending state.
  const verify = React.useCallback(async () => {
    if (!sessionId) {
      setState("error");
      setMessage("No Stripe session found in this link. If you already paid, open My Orders — payments are synced from Stripe on the server.");
      return;
    }
    setState("verifying");
    setMessage("");
    try {
      const data = await apiFetch<{ order: Order } & Record<string, unknown>>("/api/payments/verify", {
        method: "POST",
        body: { sessionId },
      });
      if (data.order) setOrder(data.order);
      await refetch();
      setState("success");
    } catch (e) {
      setState("error");
      setMessage(
        e instanceof ApiError
          ? `${e.message} You can safely retry — verification is idempotent and you will not be charged twice. Your login is unaffected.`
          : "Verification failed. Please retry."
      );
    }
  }, [sessionId, refetch]);

  React.useEffect(() => {
    if (attempted.current) return;
    attempted.current = true;
    void verify();
  }, [verify]);

  function retry() {
    setAttempts((a) => a + 1);
    void verify();
  }

  const orderHref = order ? `/dashboard/user/orders/${order.id}` : orderIdParam ? `/dashboard/user/orders/${orderIdParam}` : "/dashboard/user/orders";

  return (
    <main className="mx-auto flex w-full max-w-lg flex-col items-center px-4 py-20 text-center">
      {state === "verifying" ? (
        <>
          <Loader2 className="size-12 animate-spin text-emerald-700 dark:text-emerald-400" />
          <h1 className="mt-5 font-display text-2xl font-extrabold text-foreground">Verifying your payment…</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            We are confirming the paid Stripe session on the server before confirming your order.
            This usually takes a few seconds.
          </p>
        </>
      ) : state === "success" ? (
        <>
          <CheckCircle2 className="size-14 text-emerald-700 dark:text-emerald-400" />
          <h1 className="mt-5 font-display text-2xl font-extrabold text-foreground">Payment verified — order confirmed</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {order
              ? `Your payment for "${order.listingTitle}" is verified and the seller can now ship it. Track it any time in My Orders.`
              : "Your payment is verified and the seller can now ship your order. Track it any time in My Orders. No need to log out and back in."}
          </p>
          <Link href={orderHref} className="mt-6 rounded-xl bg-emerald-700 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-800">
            View my order
          </Link>
          <Link href="/browse" className="mt-3 text-sm font-bold text-emerald-700 hover:text-emerald-800 dark:text-emerald-400">
            Continue browsing
          </Link>
        </>
      ) : (
        <>
          <XCircle className="size-14 text-emerald-700 dark:text-emerald-400" />
          <h1 className="mt-5 font-display text-2xl font-extrabold text-foreground">Payment not verified yet</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{message}</p>
          <button type="button" onClick={retry} className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-800">
            <RefreshCw className="size-4" />
            Retry verification{attempts ? ` (attempt ${attempts + 1})` : ""}
          </button>
          <Link href={orderIdParam ? `/dashboard/user/orders/${orderIdParam}` : "/dashboard/user/orders"} className="mt-3 text-sm font-bold text-emerald-700 hover:text-emerald-800 dark:text-emerald-400">
            Check My Orders
          </Link>
        </>
      )}
    </main>
  );
}
