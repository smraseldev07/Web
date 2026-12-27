import Link from "next/link";
import { ShieldAlert } from "lucide-react";

export default function UnauthorizedPage() {
  return (
    <main className="mx-auto flex w-full max-w-lg flex-col items-center px-4 py-24 text-center">
      <ShieldAlert className="size-14 text-red-600" />
      <h1 className="mt-5 font-display text-3xl font-extrabold text-foreground">Unauthorized access</h1>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        You don&apos;t have permission to view this page with your current account.
        If you think this is a mistake, log in with the right account or contact support.
      </p>
      <Link href="/login" className="mt-6 rounded-xl bg-emerald-700 px-6 py-3 text-sm font-bold text-white transition hover:bg-emerald-800">
        Go to Login
      </Link>
      <Link href="/" className="mt-3 text-sm font-bold text-emerald-700 hover:text-emerald-800 dark:text-emerald-400">
        Back to Home
      </Link>
    </main>
  );
}
