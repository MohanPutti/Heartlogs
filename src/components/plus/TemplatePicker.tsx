"use client";

import { PROMPTS, TEMPLATES, promptContent } from "@/lib/templates";
import { usePlus } from "./usePlus";

const chip = "px-3 py-1 rounded-full text-xs shrink-0 border text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]";

export function TemplatePicker({ onPick }: { onPick: (content: string) => void }) {
  if (!usePlus()) return null;
  return (
    <div className="flex gap-2 overflow-x-auto px-4 md:px-6 py-2 border-b shrink-0" style={{ borderColor: "var(--border)" }}>
      <button type="button" className={chip} style={{ borderColor: "var(--border)" }} onClick={() => onPick(promptContent(PROMPTS[Math.floor(Math.random() * PROMPTS.length)]))}>
        ✨ Give me a prompt
      </button>
      {TEMPLATES.map((t) => (
        <button type="button" key={t.name} className={chip} style={{ borderColor: "var(--border)" }} onClick={() => onPick(t.content)}>
          {t.name}
        </button>
      ))}
    </div>
  );
}
