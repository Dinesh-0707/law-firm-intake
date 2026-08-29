"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { scenarios, type RecordPatch } from "./data";

export default function CaseFile() {
  const [scenarioIndex, setScenarioIndex] = useState(0);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(true);
  const draftRef = useRef<HTMLDivElement>(null);

  const scenario = scenarios[scenarioIndex];
  const stages = scenario.stages;

  const record = useMemo(() => {
    const acc: RecordPatch = {};
    for (let i = 0; i <= step && i < stages.length; i++) {
      Object.assign(acc, stages[i].patch);
    }
    return acc;
  }, [step, stages]);

  const draftText = useMemo(() => {
    return stages
      .slice(0, step + 1)
      .map((s) => s.draft ?? "")
      .join("");
  }, [step, stages]);

  const activeFlag = stages[step]?.flag;

  useEffect(() => {
    if (!playing) return;
    if (step >= stages.length - 1) return;
    const t = setTimeout(() => setStep((s) => s + 1), 2600);
    return () => clearTimeout(t);
  }, [step, playing, stages]);

  useEffect(() => {
    draftRef.current?.scrollTo({ top: draftRef.current.scrollHeight, behavior: "smooth" });
  }, [draftText]);

  function selectScenario(i: number) {
    setScenarioIndex(i);
    setStep(0);
    setPlaying(true);
  }

  function replay() {
    setStep(0);
    setPlaying(true);
  }

  return (
    <div className="w-full">
      <div className="flex flex-wrap gap-2 mb-6">
        {scenarios.map((s, i) => (
          <button
            key={s.id}
            onClick={() => selectScenario(i)}
            className={`px-4 py-2 rounded-sm text-sm font-medium border transition ${
              i === scenarioIndex
                ? "bg-[#c9a227] text-[#1a1508] border-[#c9a227]"
                : "bg-transparent text-stone-400 border-stone-700 hover:border-stone-500"
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 border border-stone-800 rounded-sm overflow-hidden">
        {/* Stepper */}
        <div className="lg:col-span-4 bg-[#11151c] p-6 border-b lg:border-b-0 lg:border-r border-stone-800">
          <p className="text-xs uppercase tracking-[0.2em] text-stone-500 mb-6">Matter progress</p>
          <ol className="relative">
            {stages.map((s, i) => {
              const active = i === step;
              const done = i < step;
              return (
                <li key={s.id} className="relative pl-8 pb-7 last:pb-0">
                  {i < stages.length - 1 && (
                    <span
                      className={`absolute left-[9px] top-5 w-px h-full ${
                        done ? "bg-[#c9a227]" : "bg-stone-800"
                      }`}
                    />
                  )}
                  <span
                    className={`absolute left-0 top-0.5 h-[19px] w-[19px] rounded-full border-2 flex items-center justify-center text-[10px] ${
                      done
                        ? "bg-[#c9a227] border-[#c9a227] text-[#1a1508]"
                        : active
                        ? "border-[#c9a227] text-[#c9a227]"
                        : "border-stone-700 text-stone-700"
                    }`}
                  >
                    {done ? "✓" : i + 1}
                  </span>
                  <p
                    className={`text-sm font-semibold ${
                      active || done ? "text-stone-100" : "text-stone-600"
                    }`}
                  >
                    {s.label}
                  </p>
                  <p className="text-[11px] text-stone-500 mt-0.5">{s.time}</p>
                  {(active || done) && (
                    <p className="text-xs text-stone-400 mt-1.5 leading-relaxed">{s.narration}</p>
                  )}
                </li>
              );
            })}
          </ol>
          <button
            onClick={replay}
            className="mt-2 text-xs px-3 py-1.5 border border-stone-700 rounded-sm text-stone-400 hover:border-stone-500 transition"
          >
            ↺ Replay
          </button>
        </div>

        {/* Case file / document */}
        <div className="lg:col-span-8 bg-[#f6f1e7] text-stone-900 p-8 font-serif min-h-[520px] flex flex-col">
          <div className="flex items-start justify-between border-b border-stone-300 pb-4 mb-5">
            <div>
              <p className="text-lg font-semibold tracking-tight">{scenario.letterhead}</p>
              <p className="text-xs text-stone-500 mt-0.5">{scenario.reference}</p>
            </div>
            <p className="text-[10px] uppercase tracking-[0.15em] text-stone-500 pt-1">Matter file</p>
          </div>

          <dl className="grid sm:grid-cols-2 gap-x-8 gap-y-3 text-sm mb-6">
            <Field label="Client" value={record.client} />
            <Field label="Counterparty" value={record.counterparty} />
            <Field label="Matter" value={record.matter} />
            <Field
              label="Urgency"
              value={record.urgency}
              tone={record.urgency ? "warn" : undefined}
            />
            <Field
              label="Conflict check"
              value={record.conflict}
              tone={record.conflict?.startsWith("Clear") ? "good" : undefined}
            />
            <Field label={`${scenario.crmName} sync`} value={record.crm} tone={record.crm ? "good" : undefined} />
          </dl>

          {draftText && (
            <div className="flex-1 min-h-0 flex flex-col">
              <p className="text-[10px] uppercase tracking-[0.15em] text-stone-500 mb-2">Draft preview</p>
              <div
                ref={draftRef}
                className="flex-1 overflow-y-auto whitespace-pre-wrap text-[13px] leading-relaxed text-stone-800 bg-white/60 border border-stone-300 rounded-sm p-4"
              >
                {draftText}
              </div>
            </div>
          )}

          <div className="mt-auto pt-5">
            {activeFlag ? (
              <p className="text-xs text-amber-800 bg-amber-100 border border-amber-300 rounded-sm px-3 py-2">
                ⚑ {activeFlag}
              </p>
            ) : (
              <p className="text-xs text-stone-400">No items flagged for review yet.</p>
            )}
          </div>
        </div>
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
        className={`text-sm mt-0.5 ${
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
