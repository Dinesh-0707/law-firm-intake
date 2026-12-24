"use client";

import { useEffect, useRef, useState } from "react";

type ChatMessage = { role: "user" | "assistant"; content: string };

type MatterState = {
  reference: string;
  clientName: string | null;
  counterparty: string | null;
  matterType: string | null;
  urgency: string | null;
  crmStatus: string;
  drafts: { content: string; flags: string | null }[];
  reviewItems: { status: string }[];
} | null;

export default function LiveChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content:
        "Hi, thanks for reaching out to Harlow & Bright. I'm Intake — what can I help you with today?",
    },
  ]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [matter, setMatter] = useState<MatterState>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, sending]);

  async function send() {
    const text = input.trim();
    if (!text || sending) return;
    setInput("");
    setMessages((m) => [...m, { role: "user", content: text }]);
    setSending(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessages((m) => [...m, { role: "assistant", content: data.error ?? "Something went wrong." }]);
        return;
      }
      setMessages((m) => [...m, { role: "assistant", content: data.reply }]);
      setMatter(data.matter);
    } catch {
      setMessages((m) => [
        ...m,
        { role: "assistant", content: "Sorry, something went wrong reaching Intake. Please try again." },
      ]);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 border border-stone-800 rounded-sm overflow-hidden">
      <div className="lg:col-span-4 bg-[#11151c] p-6 border-b lg:border-b-0 lg:border-r border-stone-800 flex flex-col h-[560px]">
        <p className="text-xs uppercase tracking-[0.2em] text-stone-500 mb-4">Talk to Intake</p>
        <div ref={scrollRef} className="flex-1 overflow-y-auto flex flex-col gap-2.5 pr-1">
          {messages.map((m, i) => (
            <div
              key={i}
              className={`max-w-[90%] rounded-sm border px-3 py-2 text-sm leading-relaxed ${
                m.role === "assistant"
                  ? "bg-white/5 border-white/10 text-stone-100 self-start"
                  : "bg-[#c9a227]/10 border-[#c9a227]/30 text-stone-100 self-end"
              }`}
            >
              {m.content}
            </div>
          ))}
          {sending && (
            <div className="max-w-[90%] rounded-sm border border-white/10 bg-white/5 px-3 py-2 text-sm text-stone-500 self-start">
              Intake is typing…
            </div>
          )}
        </div>
        <p className="mt-3 text-[11px] text-amber-400">
          Portfolio demo with fictional data: do not enter real personal or confidential details. Phone calls and Clio sync are switched off.
        </p>
        <div className="mt-2 flex gap-2">
          <input
            value={input}
            maxLength={1000}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") send();
            }}
            placeholder="Describe what's happened…"
            className="flex-1 bg-black/30 border border-stone-700 rounded-sm px-3 py-2 text-sm text-stone-100 placeholder:text-stone-600 focus:outline-none focus:border-[#c9a227]"
          />
          <button
            onClick={send}
            disabled={sending}
            className="px-4 py-2 rounded-sm bg-[#c9a227] text-[#1a1508] text-sm font-medium disabled:opacity-50"
          >
            Send
          </button>
        </div>
      </div>

      <div className="lg:col-span-8 bg-[#f6f1e7] text-stone-900 p-8 font-serif min-h-[560px] flex flex-col">
        <div className="flex items-start justify-between border-b border-stone-300 pb-4 mb-5">
          <div>
            <p className="text-lg font-semibold tracking-tight">Harlow & Bright Solicitors</p>
            <p className="text-xs text-stone-500 mt-0.5">
              {matter ? `Matter ${matter.reference}` : "No matter opened yet"}
            </p>
          </div>
          <p className="text-[10px] uppercase tracking-[0.15em] text-stone-500 pt-1">Matter file</p>
        </div>

        {!matter ? (
          <p className="text-sm text-stone-400">
            This fills in live as you talk to Intake on the left — driven by a real Gemini agent and a
            real database, not a script.
          </p>
        ) : (
          <>
            <dl className="grid sm:grid-cols-2 gap-x-8 gap-y-3 text-sm mb-6">
              <Field label="Client" value={matter.clientName ?? undefined} />
              <Field label="Counterparty" value={matter.counterparty ?? undefined} />
              <Field label="Matter" value={matter.matterType ?? undefined} />
              <Field label="Urgency" value={matter.urgency ?? undefined} tone="warn" />
              <Field
                label="CRM sync"
                value={matter.crmStatus.replace("_", " ").toLowerCase()}
                tone={matter.crmStatus === "SYNCED" ? "good" : undefined}
              />
            </dl>

            {matter.drafts.length > 0 && (
              <div className="flex-1 min-h-0 flex flex-col">
                <p className="text-[10px] uppercase tracking-[0.15em] text-stone-500 mb-2">
                  Draft preview
                </p>
                <div className="flex-1 overflow-y-auto whitespace-pre-wrap text-[13px] leading-relaxed text-stone-800 bg-white/60 border border-stone-300 rounded-sm p-4">
                  {matter.drafts[matter.drafts.length - 1].content}
                </div>
                {matter.drafts[matter.drafts.length - 1].flags && (
                  <p className="mt-2 text-xs text-amber-800 bg-amber-100 border border-amber-300 rounded-sm px-3 py-2">
                    ⚑ {matter.drafts[matter.drafts.length - 1].flags}
                  </p>
                )}
              </div>
            )}

            <div className="mt-auto pt-5">
              {matter.reviewItems.length > 0 ? (
                <p className="text-xs text-amber-800 bg-amber-100 border border-amber-300 rounded-sm px-3 py-2">
                  ⚑ Queued for solicitor review — nothing is sent until a human signs off.
                </p>
              ) : (
                <p className="text-xs text-stone-400">No items flagged for review yet.</p>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  tone,
}: {
  label: string;
  value?: string;
  tone?: "good" | "warn";
}) {
  return (
    <div>
      <dt className="text-[11px] uppercase tracking-wide text-stone-500">{label}</dt>
      <dd
        className={`text-sm mt-0.5 capitalize ${
          !value
            ? "text-stone-400"
            : tone === "good"
            ? "text-emerald-700 font-medium"
            : tone === "warn"
            ? "text-red-700 font-medium"
            : "text-stone-900"
        }`}
      >
        {value ?? "—"}
      </dd>
    </div>
  );
}
