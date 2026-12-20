"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, MessageCircle, RotateCcw, Send, X } from "lucide-react";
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
  /** Assistant error bubble with a Retry action (§7.9 graceful error state). */
  failed?: boolean;
}

/**
 * Minimal safe rich-text for assistant replies: renders **bold**, *italic*,
 * `code`, and `* ` bullet lines as React nodes (text is never injected as HTML).
 */
function renderInline(text: string) {
  return text.split(/(\*\*[^*\n]+\*\*|\*[^*\n]+\*|`[^`\n]+`)/g).map((part, i) => {
    if (part.length > 4 && part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className="font-semibold text-ink">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.length > 2 && part.startsWith("*") && part.endsWith("*")) {
      return <em key={i}>{part.slice(1, -1)}</em>;
    }
    if (part.length > 2 && part.startsWith("`") && part.endsWith("`")) {
      return (
        <code key={i} className="rounded-sm bg-surface-2 px-1 py-px font-mono text-[12px] text-ink">
          {part.slice(1, -1)}
        </code>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

function MessageBody({ content }: { content: string }) {
  const lines = content.split("\n").filter((line) => line.trim() !== "");
  return (
    <div className="space-y-2">
      {lines.map((line, i) => {
        const bullet = line.match(/^\s*[*-]\s+(.*)$/);
        if (bullet) {
          return (
            <p key={i} className="flex gap-1.5">
              <span aria-hidden className="shrink-0 text-accent">
                •
              </span>
              <span>{renderInline(bullet[1])}</span>
            </p>
          );
        }
        return <p key={i}>{renderInline(line)}</p>;
      })}
    </div>
  );
}

const GREETING: ChatMessage = {
  role: "assistant",
  content:
    "Hi! I'm the CaterPro Assistant. Tell me your event type, guest count, budget, or food preferences and I'll suggest packages that fit.",
};

/** §7.9 suggested prompt chips — shown until the first exchange. */
const SUGGESTED_PROMPTS = [
  "Birthday for 80 guests under ৳40,000",
  "Wedding catering for 250 guests",
  "Corporate lunch packages",
];

export function AssistantChat() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([GREETING]);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { data: session } = authClient.useSession();
  const user = session?.user as SessionUser | undefined;

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, pending, open]);

  // Focus the composer when the panel opens; Escape closes it.
  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  async function sendMessage(message: string) {
    if (!message || pending) return;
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
          failed: true,
          content:
            err instanceof Error
              ? `Sorry, I couldn't respond just now (${err.message}).`
              : "Sorry, I couldn't respond just now.",
        },
      ]);
    } finally {
      setPending(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const message = input.trim();
    if (!message) return;
    setInput("");
    void sendMessage(message);
  }

  function handleRetry(messageIndex: number) {
    const failed = messages[messageIndex];
    if (!failed?.failed || pending) return;
    const lastUser = [...messages.slice(0, messageIndex)].reverse().find((m) => m.role === "user");
    if (!lastUser) return;
    setMessages((prev) => prev.filter((_, i) => i !== messageIndex));
    void sendMessage(lastUser.content);
  }

  const showPrompts = messages.length === 1 && !pending;

  return (
    <>
      {open && (
        <section
          aria-label="CaterPro Assistant chat"
          className="fixed inset-0 z-50 flex flex-col overflow-hidden bg-canvas shadow-2 sm:inset-auto sm:bottom-24 sm:right-5 sm:h-[560px] sm:max-h-[calc(100vh-7rem)] sm:w-[380px] sm:rounded-lg sm:border sm:border-line"
        >
          <header className="flex items-center justify-between border-b border-line bg-surface px-4 py-3">
            <div className="flex items-center gap-2">
              <p className="text-sm font-medium text-ink">CaterPro Assistant</p>
              <span className="rounded-full border border-line bg-surface-2 px-1.5 py-px text-[9px] font-semibold uppercase tracking-[0.12em] text-muted">
                AI
              </span>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close assistant"
              className="flex h-9 w-9 items-center justify-center rounded-sm text-ink transition-colors hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <X className="h-5 w-5" aria-hidden />
            </button>
          </header>

          <div
            ref={scrollRef}
            role="log"
            aria-live="polite"
            aria-label="Conversation with the CaterPro Assistant"
            className="flex-1 space-y-3 overflow-y-auto p-4"
          >
            {messages.map((msg, i) => (
              <div key={i} className={cn("flex", msg.role === "user" ? "justify-end" : "justify-start")}>
                <div
                  className={cn(
                    "max-w-[85%] rounded-lg px-3.5 py-2.5 text-sm leading-relaxed",
                    msg.role === "user"
                      ? "bg-ink text-canvas"
                      : "border border-line bg-surface text-ink-2",
                  )}
                >
                  {msg.role === "assistant" ? (
                    <MessageBody content={msg.content} />
                  ) : (
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                  )}
                  {msg.packages && msg.packages.length > 0 && (
                    <div className="mt-3 space-y-2">
                      {msg.packages.map((pkg) => (
                        <div key={pkg.id} className="rounded-sm border border-line bg-canvas p-3">
                          <p className="text-[13px] font-medium leading-snug text-ink">{pkg.name}</p>
                          <p className="mt-0.5 text-xs text-muted">
                            {pkg.categoryName ? `${pkg.categoryName} · ` : ""}
                            {formatBDT(pkg.pricePerPerson)}/person · Min {pkg.minGuests} guests
                          </p>
                          <Link
                            href={`/packages/${pkg.id}`}
                            className="group mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-accent underline-offset-4 hover:underline"
                          >
                            View details
                            <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" aria-hidden />
                          </Link>
                        </div>
                      ))}
                    </div>
                  )}
                  {msg.failed && (
                    <button
                      type="button"
                      onClick={() => handleRetry(i)}
                      disabled={pending}
                      className="mt-2 inline-flex items-center gap-1.5 rounded-sm border border-line bg-surface px-2.5 py-1 text-xs font-medium text-ink transition-colors hover:bg-surface-2 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    >
                      <RotateCcw className="h-3 w-3" aria-hidden /> Retry
                    </button>
                  )}
                </div>
              </div>
            ))}
            {showPrompts && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {SUGGESTED_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => void sendMessage(prompt)}
                    className="rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink-2 transition-colors hover:border-accent hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}
            {pending && (
              <div className="flex justify-start" role="status">
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3.5 py-2.5" aria-hidden>
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-accent" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-accent [animation-delay:120ms]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-accent [animation-delay:240ms]" />
                </span>
                <span className="sr-only">Assistant is thinking…</span>
              </div>
            )}
          </div>

          {!user && (
            <p className="border-t border-line bg-surface px-4 py-2 text-center text-xs text-muted">
              <Link href="/login" className="font-medium text-accent underline-offset-4 hover:underline">
                Login
              </Link>{" "}
              to chat with the assistant.
            </p>
          )}

          <form onSubmit={handleSubmit} className="flex gap-2 border-t border-line bg-surface p-3">
            <label htmlFor="assistant-input" className="sr-only">
              Message the CaterPro Assistant
            </label>
            <input
              ref={inputRef}
              id="assistant-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="e.g. Birthday for 80 guests, budget 40,000 BDT…"
              className="h-10 min-w-0 flex-1 rounded-sm border border-line bg-canvas px-3 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent"
            />
            <button
              type="submit"
              disabled={pending || !input.trim()}
              aria-label="Send message"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent text-accent-ink transition-all hover:-translate-y-px hover:shadow-1 disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
            >
              <Send className="h-4 w-4" aria-hidden />
            </button>
          </form>
        </section>
      )}

      {/* §7.9 — floating round launcher (40px, accent). */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={open ? "Close CaterPro Assistant" : "Open CaterPro Assistant"}
        className="fixed bottom-5 right-4 z-50 flex h-10 w-10 items-center justify-center rounded-full bg-accent text-accent-ink shadow-1 transition-all hover:-translate-y-px hover:shadow-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas sm:right-5"
      >
        {open ? <X className="h-5 w-5" aria-hidden /> : <MessageCircle className="h-5 w-5" aria-hidden />}
      </button>
    </>
  );
}
