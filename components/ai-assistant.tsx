"use client";

import React from "react";
import Link from "next/link";
import { Bot, Loader2, Send, X } from "lucide-react";
import { apiFetch, ApiError, formatPrice, type Listing } from "@/lib/api";

interface Msg {
  role: "user" | "assistant";
  text: string;
  listings?: Listing[];
}

export function AiAssistant() {
  const [open, setOpen] = React.useState(false);
  const [messages, setMessages] = React.useState<Msg[]>([
    {
      role: "assistant",
      text: "Hi, I'm Bechedaw Assistant. Tell me what you need — e.g. \"I need a used iPhone under 30,000 BDT in Dhaka\" — and I'll search real listings from our sellers.",
    },
  ]);
  const [input, setInput] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const scrollRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, busy, open]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || busy) return;
    setMessages((m) => [...m, { role: "user", text }]);
    setInput("");
    setBusy(true);
    try {
      const data = await apiFetch<{ reply: string; listings: Listing[] }>("/api/ai/chat", {
        method: "POST",
        body: { message: text },
        auth: false,
      });
      setMessages((m) => [...m, { role: "assistant", text: data.reply, listings: data.listings }]);
    } catch (err) {
      setMessages((m) => [
        ...m,
        { role: "assistant", text: err instanceof ApiError ? err.message : "Sorry, I couldn't search right now. Please try again." },
      ]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Open Bechedaw Assistant"
        className="fixed bottom-5 right-5 z-50 flex size-13 items-center gap-2 rounded-full bg-emerald-700 px-4 text-sm font-bold text-white shadow-lg transition hover:bg-emerald-800"
      >
        {open ? <X className="size-5" /> : <Bot className="size-5" />}
        <span className="hidden sm:inline">{open ? "Close" : "Bechedaw Assistant"}</span>
      </button>

      {open ? (
        <div className="fixed bottom-20 right-5 z-50 flex h-[min(70vh,560px)] w-[min(92vw,380px)] flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-2xl">
          <div className="flex items-center gap-2 border-b border-border bg-emerald-700 px-4 py-3 text-white">
            <Bot className="size-5" />
            <div>
              <p className="font-display text-sm font-extrabold leading-tight">Bechedaw Assistant</p>
              <p className="text-[11px] text-emerald-100/80">Real listings only — no invented products</p>
            </div>
          </div>

          <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
            {messages.map((m, i) => (
              <div key={i} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                    m.role === "user" ? "bg-emerald-700 text-white" : "bg-muted text-foreground"
                  }`}
                >
                  <p className="whitespace-pre-wrap">{m.text}</p>
                  {m.listings && m.listings.length ? (
                    <div className="mt-2 space-y-1.5">
                      {m.listings.slice(0, 4).map((l) => (
                        <Link
                          key={l.id}
                          href={`/listings/${l.id}`}
                          onClick={() => setOpen(false)}
                          className="flex items-center gap-2 rounded-xl bg-card p-2 text-foreground shadow-sm transition hover:ring-1 hover:ring-emerald-600/40"
                        >
                          {l.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={l.image} alt="" className="size-10 rounded-lg object-cover" />
                          ) : null}
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-xs font-bold">{l.title}</span>
                            <span className="block text-[11px] text-muted-foreground">
                              {formatPrice(l.price)} · {l.location}
                            </span>
                          </span>
                        </Link>
                      ))}
                    </div>
                  ) : null}
                </div>
              </div>
            ))}
            {busy ? (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="size-4 animate-spin text-emerald-700 dark:text-emerald-400" /> Searching real listings…
              </div>
            ) : null}
          </div>

          <form onSubmit={send} className="flex gap-2 border-t border-border p-3">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="I need a…"
              aria-label="Message Bechedaw Assistant"
              className="h-11 min-w-0 flex-1 rounded-xl border border-border bg-background px-3 text-sm outline-none focus:border-emerald-600"
            />
            <button
              type="submit"
              disabled={busy || !input.trim()}
              aria-label="Send message"
              className="inline-flex h-11 items-center gap-1.5 rounded-xl bg-emerald-700 px-4 text-sm font-bold text-white transition hover:bg-emerald-800 disabled:opacity-50"
            >
              <Send className="size-4" />
            </button>
          </form>
        </div>
      ) : null}
    </>
  );
}
