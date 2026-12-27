"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Bot, Send, Sparkles, X } from "lucide-react";
import { apiFetch, ApiError, formatPrice, type Listing } from "@/lib/api";
import { WEBSITE_CONTEXT } from "@/lib/ai/website-context";

interface Msg {
  role: "user" | "assistant";
  text: string;
  listings?: Listing[];
}

const SUGGESTIONS = [
  "What is Bechedaw.com?",
  "How do I sell an item?",
  "How do payments work?",
  "I need a used iPhone under 50000 in Dhaka",
];

export function AiAssistant() {
  const [open, setOpen] = React.useState(false);
  const [messages, setMessages] = React.useState<Msg[]>([
    {
      role: "assistant",
      text: "Hi! I'm Bechedaw Assistant 👋 Ask me how Bechedaw.com works, or tell me what you need — e.g. \"I need a used iPhone under 30,000 BDT in Dhaka\" — and I'll search real listings from our sellers.",
    },
  ]);
  const [input, setInput] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, busy, open]);

  React.useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  async function ask(rawText: string) {
    const text = rawText.trim();
    if (!text || busy) return;
    setMessages((m) => [...m, { role: "user", text }]);
    setInput("");
    setBusy(true);
    try {
      const data = await apiFetch<{ reply: string; listings: Listing[] }>("/api/ai/chat", {
        method: "POST",
        // Official public website context (web/lib/ai/website-context.js) so the
        // assistant answers site/role/fee/FAQ questions accurately. The backend
        // still only recommends listings that exist in MongoDB.
        body: { message: text, websiteContext: WEBSITE_CONTEXT },
        auth: false,
      });
      setMessages((m) => [...m, { role: "assistant", text: data.reply, listings: data.listings }]);
    } catch (err) {
      setMessages((m) => [
        ...m,
        {
          role: "assistant",
          text:
            err instanceof ApiError
              ? err.message
              : "Sorry, I couldn't answer right now. Please try again in a moment.",
        },
      ]);
    } finally {
      setBusy(false);
    }
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    void ask(input);
  }

  return (
    <>
      {/* Floating launcher */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Close Bechedaw Assistant" : "Open Bechedaw Assistant"}
        aria-expanded={open}
        className="fixed bottom-4 right-4 z-50 inline-flex h-12 items-center gap-2 rounded-full bg-emerald-700 px-4 text-sm font-bold text-white shadow-lg ring-1 ring-black/10 transition hover:bg-emerald-800 sm:bottom-6 sm:right-6"
      >
        {open ? <X className="size-5" /> : <Bot className="size-5" />}
        <span className="hidden sm:inline">{open ? "Close chat" : "Bechedaw Assistant"}</span>
        <span className="sm:hidden">{open ? "Close" : "Assistant"}</span>
      </button>

      {open ? (
        <div
          role="dialog"
          aria-label="Bechedaw Assistant chat"
          onKeyDown={(e) => {
            if (e.key === "Escape") setOpen(false);
          }}
          className="fixed inset-x-3 bottom-[5.25rem] z-50 flex h-[min(78dvh,620px)] flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-2xl sm:inset-x-auto sm:bottom-24 sm:right-6 sm:w-[400px]"
        >
          {/* Header */}
          <div className="flex items-center gap-3 bg-emerald-800 px-4 py-3.5 text-white">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/25">
              <Bot className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-display text-sm font-extrabold leading-tight">Bechedaw Assistant</p>
              <p className="flex items-center gap-1.5 text-[11px] text-emerald-100/90">
                <span className="size-1.5 rounded-full bg-emerald-300" aria-hidden />
                Online · answers from Bechedaw.com &amp; real listings
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="rounded-full p-1.5 text-white/90 transition hover:bg-white/15"
            >
              <X className="size-5" />
            </button>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto bg-background px-3.5 py-4">
            {messages.map((m, i) =>
              m.role === "user" ? (
                <div key={i} className="flex justify-end">
                  <div className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-tr-sm bg-emerald-700 px-3.5 py-2.5 text-sm leading-relaxed text-white shadow-sm">
                    {m.text}
                  </div>
                </div>
              ) : (
                <div key={i} className="flex items-start gap-2">
                  <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-emerald-700/10 text-emerald-700 dark:text-emerald-400" aria-hidden>
                    <Bot className="size-3.5" />
                  </span>
                  <div className="flex min-w-0 max-w-[88%] flex-col gap-2">
                    <div className="whitespace-pre-wrap rounded-2xl rounded-tl-sm bg-muted px-3.5 py-2.5 text-sm leading-relaxed text-foreground shadow-sm">
                      {m.text}
                    </div>
                    {m.listings && m.listings.length ? (
                      <div className="space-y-1.5">
                        {m.listings.slice(0, 4).map((l) => (
                          <Link
                            key={l.id}
                            href={`/listings/${l.id}`}
                            onClick={() => setOpen(false)}
                            className="flex items-center gap-2.5 rounded-2xl border border-border bg-card p-2 shadow-sm transition hover:border-emerald-600/50 hover:shadow"
                          >
                            {l.image ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={l.image} alt="" className="size-11 shrink-0 rounded-xl object-cover" />
                            ) : (
                              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-muted text-[10px] text-muted-foreground">No photo</span>
                            )}
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-xs font-bold text-foreground">{l.title}</span>
                              <span className="block truncate text-[11px] text-muted-foreground">
                                {formatPrice(l.price)} · {l.condition} · {l.location}
                              </span>
                            </span>
                            <ArrowRight className="size-4 shrink-0 text-emerald-700 dark:text-emerald-400" />
                          </Link>
                        ))}
                      </div>
                    ) : null}
                  </div>
                </div>
              )
            )}

            {busy ? (
              <div className="flex items-center gap-2" aria-label="Assistant is typing">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-emerald-700/10 text-emerald-700 dark:text-emerald-400" aria-hidden>
                  <Bot className="size-3.5" />
                </span>
                <div className="flex items-center gap-1 rounded-2xl rounded-tl-sm bg-muted px-3.5 py-3 shadow-sm">
                  {[0, 150, 300].map((d) => (
                    <span
                      key={d}
                      className="size-1.5 animate-bounce rounded-full bg-muted-foreground"
                      style={{ animationDelay: `${d}ms` }}
                      aria-hidden
                    />
                  ))}
                </div>
                <span className="text-xs text-muted-foreground">Searching real listings…</span>
              </div>
            ) : null}
          </div>

          {/* Suggestion chips (start of conversation) */}
          {messages.length <= 1 && !busy ? (
            <div className="flex flex-wrap gap-1.5 border-t border-border bg-card px-3.5 pt-3">
              <span className="flex w-full items-center gap-1 text-[11px] font-bold text-muted-foreground">
                <Sparkles className="size-3.5 text-emerald-700 dark:text-emerald-400" /> Try asking
              </span>
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => void ask(s)}
                  className="rounded-full border border-emerald-700/30 bg-emerald-700/5 px-3 py-1.5 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-700 hover:text-white dark:text-emerald-300 dark:hover:bg-emerald-700 dark:hover:text-white"
                >
                  {s}
                </button>
              ))}
            </div>
          ) : null}

          {/* Input */}
          <div className="border-t border-border bg-card px-3.5 pb-3 pt-2.5">
            <form onSubmit={onSubmit} className="flex items-center gap-2">
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about Bechedaw, or describe what you need…"
                aria-label="Message Bechedaw Assistant"
                className="h-11 min-w-0 flex-1 rounded-full border border-border bg-background px-4 text-sm outline-none placeholder:text-muted-foreground focus:border-emerald-600 focus:ring-3 focus:ring-emerald-600/20"
              />
              <button
                type="submit"
                disabled={busy || !input.trim()}
                aria-label="Send message"
                className="flex size-11 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-white shadow-sm transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Send className="size-4.5" />
              </button>
            </form>
            <p className="pt-2 text-center text-[10px] leading-tight text-muted-foreground">
              Bechedaw Assistant only recommends real, approved listings — never invented products or prices.
            </p>
          </div>
        </div>
      ) : null}
    </>
  );
}
