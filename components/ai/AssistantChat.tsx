"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { MessageCircle, Send, X } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { authClient, type SessionUser } from "@/lib/auth-client";
import { cn, formatBDT } from "@/lib/utils";

interface SuggestedPackage {
  id: string;
  name: string;
  pricePerPerson: number;
  minGuests: number;
  categoryName: string | null;
}

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  packages?: SuggestedPackage[];
}

const GREETING: ChatMessage = {
  role: "assistant",
  content:
    "Hi! I'm the CaterPro Assistant. Tell me your event type, guest count, budget, or food preferences and I'll suggest packages that fit.",
};

export function AssistantChat() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([GREETING]);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { data: session } = authClient.useSession();
  const user = session?.user as SessionUser | undefined;

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, pending, open]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    const message = input.trim();
    if (!message || pending) return;
    setInput("");
    const history = messages.slice(-10).map((m) => ({ role: m.role, content: m.content }));
    setMessages((prev) => [...prev, { role: "user", content: message }]);

    if (!user) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Please login first so I can help you plan your event." },
      ]);
      return;
    }

    setPending(true);
    try {
      const data = await apiFetch<{ reply: string; packages?: SuggestedPackage[] }>("/ai/chat", {
        method: "POST",
        body: JSON.stringify({ message, history }),
      });
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.reply, packages: data.packages },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            err instanceof Error
              ? `Sorry, I couldn't respond just now (${err.message}). Please try again shortly.`
              : "Sorry, I couldn't respond just now. Please try again shortly.",
        },
      ]);
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      {open && (
        <section
          aria-label="CaterPro Assistant chat"
          className="fixed bottom-24 right-4 z-50 flex h-[70vh] max-h-[34rem] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-brand-900/15 bg-white shadow-2xl sm:right-5"
        >
          <header className="flex items-center justify-between bg-brand-900 px-4 py-3 text-white">
            <div>
              <p className="font-semibold">CaterPro Assistant</p>
              <p className="text-xs text-brand-100/80">Package help, based on live listings</p>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close assistant" className="rounded-full p-1.5 hover:bg-white/10">
              <X className="h-5 w-5" aria-hidden />
            </button>
          </header>

          <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto bg-cream p-4">
            {messages.map((msg, i) => (
              <div key={i} className={cn("flex", msg.role === "user" ? "justify-end" : "justify-start")}>
                <div
                  className={cn(
                    "max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed",
                    msg.role === "user" ? "bg-brand-700 text-white" : "bg-white text-stone-700 shadow-sm",
                  )}
                >
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                  {msg.packages && msg.packages.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {msg.packages.map((pkg) => (
                        <Link
                          key={pkg.id}
                          href={`/packages/${pkg.id}`}
                          className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-800 hover:bg-brand-100"
                        >
                          {pkg.name} · {formatBDT(pkg.pricePerPerson)}/person
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {pending && (
              <p className="text-sm text-stone-500" role="status">
                <span className="inline-flex items-center gap-1">
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-brand-600" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-brand-600 [animation-delay:120ms]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-brand-600 [animation-delay:240ms]" />
                </span>{" "}
                Thinking…
              </p>
            )}
          </div>

          {!user && (
            <p className="border-t border-brand-900/10 bg-white px-4 py-2 text-center text-xs text-stone-600">
              <Link href="/login" className="font-semibold text-brand-700 hover:underline">Login</Link> to chat with the assistant.
            </p>
          )}

          <form onSubmit={handleSend} className="flex gap-2 border-t border-brand-900/10 bg-white p-3">
            <label htmlFor="assistant-input" className="sr-only">Message the CaterPro Assistant</label>
            <input
              id="assistant-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="e.g. Birthday for 80 guests, budget 40,000 BDT…"
              className="min-w-0 flex-1 rounded-full border border-stone-300 px-4 py-2.5 text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20"
            />
            <button
              type="submit"
              disabled={pending || !input.trim()}
              aria-label="Send message"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-700 text-white transition-colors hover:bg-brand-800 disabled:opacity-50"
            >
              <Send className="h-4 w-4" aria-hidden />
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label="Toggle CaterPro Assistant"
        className="fixed bottom-5 right-4 z-50 flex items-center gap-2 rounded-full bg-brand-700 px-4 py-3 text-sm font-semibold text-white shadow-lg transition-colors hover:bg-brand-800 sm:right-5"
      >
        {open ? <X className="h-5 w-5" aria-hidden /> : <MessageCircle className="h-5 w-5" aria-hidden />}
        <span className="hidden sm:inline">Ask Assistant</span>
      </button>
    </>
  );
}
