"use client";

import React from "react";
import { Mail, MapPin, Phone, Send } from "lucide-react";
import { apiFetch, ApiError } from "@/lib/api";
import { useToast } from "@/components/toaster";
import { authClient } from "@/lib/auth-client";

const inputClass =
  "h-11 w-full rounded-xl border border-border bg-card px-3.5 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-emerald-600 focus:ring-3 focus:ring-emerald-600/20";

export default function ContactPage() {
  const toast = useToast();
  const { data: session } = authClient.useSession();
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [message, setMessage] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState("");

  React.useEffect(() => {
    const u = session?.user as { name?: string; email?: string } | undefined;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- prefill once from session
    if (u?.name) setName((v) => v || u.name || "");
    if (u?.email) setEmail((v) => v || u.email || "");
  }, [session]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await apiFetch("/api/contact", {
        method: "POST",
        body: { name: name.trim(), email: email.trim(), message: message.trim() },
        auth: false,
      });
      toast("Message sent — we'll reply within one business day.");
      setMessage("");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not send your message.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-4xl font-extrabold tracking-tight text-foreground">Contact Us</h1>
      <p className="mt-3 max-w-2xl leading-relaxed text-muted-foreground">
        Questions about an order, a listing, selling or payments? Send us a message and
        we&apos;ll get back to you.
      </p>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <div className="space-y-3">
          <Info icon={<MapPin className="size-5" />} title="Office" text="Dhaka, Bangladesh" />
          <Info icon={<Mail className="size-5" />} title="Email" text="hello@bechabuy.com" />
          <Info icon={<Phone className="size-5" />} title="Phone" text="+880 1700-000000 (Sat–Thu, 10am–6pm)" />
        </div>

        <form onSubmit={submit} className="space-y-4 rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
          <label className="flex flex-col gap-1.5 text-sm font-medium text-foreground">
            Name
            <input required value={name} onChange={(e) => setName(e.target.value)} className={inputClass} placeholder="Your name" />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium text-foreground">
            Email
            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} placeholder="you@example.com" />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium text-foreground">
            Message
            <textarea required rows={5} value={message} onChange={(e) => setMessage(e.target.value)} className={`${inputClass} h-auto py-2.5`} placeholder="How can we help?" />
          </label>
          {error ? <p role="alert" className="rounded-lg bg-red-600/10 px-3 py-2 text-xs font-medium text-red-800 dark:text-red-300">{error}</p> : null}
          <button type="submit" disabled={busy} className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-6 py-3 text-sm font-bold text-white transition hover:bg-emerald-800 disabled:opacity-50">
            <Send className="size-4" /> {busy ? "Sending…" : "Send message"}
          </button>
        </form>
      </div>
    </main>
  );
}

function Info({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-border bg-card p-5 shadow-sm">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-700/10 text-emerald-700 dark:text-emerald-400">{icon}</span>
      <div>
        <p className="font-display font-bold text-foreground">{title}</p>
        <p className="mt-0.5 text-sm text-muted-foreground">{text}</p>
      </div>
    </div>
  );
}
