"use client";

import { useEffect, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePlus } from "./usePlus";

const THEMES = [["", "Classic"], ["rose", "Rose"], ["forest", "Forest"], ["ocean", "Ocean"]];
const FONTS = [["", "Default"], ["serif", "Serif"], ["typewriter", "Typewriter"], ["handwritten", "Handwritten"]];
const EVENT = "heartlogs-style";

const read = (name: "theme" | "font") => localStorage.getItem(`heartlogs-diary-${name}`) ?? "";

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  return () => window.removeEventListener(EVENT, onChange);
}

function useChoice(name: "theme" | "font") {
  const value = useSyncExternalStore(subscribe, () => read(name), () => "");
  const set = (next: string) => {
    localStorage.setItem(`heartlogs-diary-${name}`, next);
    window.dispatchEvent(new Event(EVENT));
  };
  return [value, set] as const;
}

// Applies the saved look. The choice is kept on this device.
export function DiaryStyle() {
  const plus = usePlus();
  const [theme] = useChoice("theme");
  const [font] = useChoice("font");
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.diaryTheme = plus ? theme : "";
    root.dataset.diaryFont = plus ? font : "";
    return () => {
      delete root.dataset.diaryTheme;
      delete root.dataset.diaryFont;
    };
  }, [plus, theme, font]);
  return null;
}

export function DiaryStyleSettings() {
  const plus = usePlus();
  const [theme, setTheme] = useChoice("theme");
  const [font, setFont] = useChoice("font");

  if (!plus) {
    return <Link href="/plus" className="text-sm font-medium text-[var(--accent)] hover:underline">Colour themes and fonts are part of HeartLogs Plus</Link>;
  }
  const row = (label: string, options: string[][], value: string, set: (v: string) => void) => (
    <label className="flex items-center justify-between gap-3 text-sm text-[var(--text-primary)]">
      {label}
      <select value={value} onChange={(e) => set(e.target.value)} className="px-3 py-2 rounded-xl border text-sm" style={{ background: "var(--bg-surface)", borderColor: "var(--border)" }}>
        {options.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
      </select>
    </label>
  );
  return (
    <div className="space-y-3">
      {row("Colour", THEMES, theme, setTheme)}
      {row("Writing font", FONTS, font, setFont)}
    </div>
  );
}
