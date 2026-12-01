"use client";

import { useRef, useState } from "react";

const SUGGESTIONS = [
  "What is grounding?",
  "How do I score a three-pointer?",
  "Who leads the league in scoring?",
  "Explain the forwarding line like I'm new",
  "What happens if I butt the ball in?",
  "Who has made the most two-pointers this season?",
];

export function DoorampAI() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [asked, setAsked] = useState("");
  const [status, setStatus] = useState<"idle" | "thinking" | "streaming" | "error">("idle");
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  async function ask(text: string) {
    const trimmed = text.trim();
    if (!trimmed || status === "thinking" || status === "streaming") return;

    setAsked(trimmed);
    setAnswer("");
    setError("");
    setStatus("thinking");

    try {
      const response = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: trimmed }),
      });

      if (!response.ok || !response.body) {
        const data = await response.json().catch(() => null);
        setError(data?.error ?? "Dooramp AI is unavailable right now.");
        setStatus("error");
        return;
      }

      setStatus("streaming");
      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        setAnswer((prev) => prev + decoder.decode(value, { stream: true }));
      }

      setStatus("idle");
    } catch {
      setError("Could not reach Dooramp AI. Check your connection and try again.");
      setStatus("error");
    }
  }

  const busy = status === "thinking" || status === "streaming";

  return (
    <div className="space-y-5">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask(question);
        }}
        className="flex flex-col sm:flex-row gap-2"
      >
        <label htmlFor="dooramp-ai-question" className="sr-only">
          Ask about dooramp
        </label>
        <input
          id="dooramp-ai-question"
          ref={inputRef}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          maxLength={400}
          placeholder="Ask anything about dooramp…"
          className="flex-1 min-w-0 bg-ndl-secondary border border-ndl-surface rounded px-4 py-3 text-ndl-text placeholder:text-ndl-muted focus:outline-none focus:border-ndl-accent transition-colors"
        />
        <button
          type="submit"
          disabled={busy || question.trim().length === 0}
          className="px-6 py-3 rounded font-heading font-bold text-xs uppercase tracking-widest bg-ndl-accent text-white disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90 transition-opacity"
        >
          {busy ? "Thinking…" : "Ask"}
        </button>
      </form>

      <div className="flex flex-wrap gap-2">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => {
              setQuestion(s);
              ask(s);
            }}
            disabled={busy}
            className="text-xs px-3 py-1.5 rounded-full border border-ndl-surface text-ndl-muted hover:text-ndl-text hover:border-ndl-accent/60 disabled:opacity-40 transition-colors"
          >
            {s}
          </button>
        ))}
      </div>

      {(asked || error) && (
        <div className="bg-ndl-secondary border border-ndl-surface rounded-lg p-5">
          {asked && (
            <p className="text-[10px] font-heading font-semibold uppercase tracking-widest text-ndl-muted mb-3">
              {asked}
            </p>
          )}

          {error ? (
            <p className="text-ndl-accent text-sm leading-relaxed">{error}</p>
          ) : (
            <p className="text-ndl-text leading-relaxed whitespace-pre-wrap">
              {answer}
              {status === "thinking" && <span className="text-ndl-muted">Reading the rulebook…</span>}
              {status === "streaming" && <span className="animate-pulse text-ndl-accent">▌</span>}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
