"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { chatSuggestions } from "@/config/melroy";

type Msg = { role: "user" | "bot"; text: string };

const WELCOME: Msg = {
  role: "bot",
  text: "Hi! Ask me about hair preparation, prices, duration or booking.",
};

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Msg[]>([WELCOME]);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [messages, open]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  async function ask(question: string) {
    const text = question.trim();
    if (!text || busy) return;

    setMessages((m) => [...m, { role: "user", text }]);
    setInput("");
    setBusy(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
      });
      const data: { answer?: string } = await res.json();
      setMessages((m) => [...m, { role: "bot", text: data.answer ?? "Sorry, I couldn't answer that." }]);
    } catch {
      setMessages((m) => [
        ...m,
        { role: "bot", text: "I can't reach the assistant right now. Please contact the salon directly." },
      ]);
    } finally {
      setBusy(false);
    }
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    void ask(input);
  }

  return (
    <div className="mb-chat">
      <section
        id="mb-chat-panel"
        className="mb-chat__panel"
        role="dialog"
        aria-label="Ask any question"
        hidden={!open}
      >
        <header className="mb-chat__header">
          <span>Ask any question</span>
          <button type="button" className="mb-chat__close" onClick={() => setOpen(false)} aria-label="Close chat">
            ×
          </button>
        </header>

        <div className="mb-chat__messages" ref={listRef} aria-live="polite">
          {messages.map((m, i) => (
            <p key={i} className={`mb-chat__msg mb-chat__msg--${m.role}`}>{m.text}</p>
          ))}
          {busy && (
            <p className="mb-chat__msg mb-chat__msg--bot" aria-label="Typing">
              <span className="mb-typing" aria-hidden="true"><i /><i /><i /></span>
            </p>
          )}
        </div>

        {messages.length === 1 && (
          <div className="mb-chat__chips">
            {chatSuggestions.map((q) => (
              <button key={q} type="button" className="mb-chip" onClick={() => void ask(q)}>
                {q}
              </button>
            ))}
          </div>
        )}

        <form className="mb-chat__form" onSubmit={onSubmit}>
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            maxLength={500}
            placeholder="Type your question…"
            aria-label="Your question"
          />
          <button type="submit" disabled={busy || !input.trim()}>Send</button>
        </form>
      </section>

      <button
        type="button"
        className="mb-chat__fab"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="mb-chat-panel"
        aria-label={open ? "Close chat" : "Open chat: ask any question"}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M21 11.5a8.4 8.4 0 0 1-12.3 7.4L3 20.5l1.7-5.3A8.4 8.4 0 1 1 21 11.5Z" />
          <path d="M12 8.2l.8 1.8 1.8.8-1.8.8-.8 1.8-.8-1.8-1.8-.8 1.8-.8Z" />
        </svg>
        <span className="mb-chat__fab-label" aria-hidden="true">Ask any question</span>
      </button>
    </div>
  );
}
