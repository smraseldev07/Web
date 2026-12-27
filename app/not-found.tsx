import Link from "next/link";
import { SearchX } from "lucide-react";

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-lg flex-col items-center px-4 py-24 text-center">
      <SearchX className="size-14 text-emerald-700 dark:text-emerald-400" />
      <h1 className="mt-5 font-display text-3xl font-extrabold text-foreground">404 — Page not found</h1>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        The page you&apos;re looking for doesn&apos;t exist or may have moved.
      </p>
      <Link href="/" className="mt-6 rounded-xl bg-emerald-700 px-6 py-3 text-sm font-bold text-white transition hover:bg-emerald-800">
        Back to Home
      </Link>
      <Link href="/browse" className="mt-3 text-sm font-bold text-emerald-700 hover:text-emerald-800 dark:text-emerald-400">
        Browse listings instead
      </Link>
    </main>
  );
}
