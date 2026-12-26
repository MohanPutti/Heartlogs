"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Sparkles, X } from "lucide-react";

// Runs from 26 December to 7 January, in the visitor's local time.
function season(now: Date) {
  const month = now.getMonth();
  const day = now.getDate();
  if (month === 11 && day >= 26) return { year: now.getFullYear() + 1, arrived: false };
  if (month === 0 && day <= 7) return { year: now.getFullYear(), arrived: true };
  return null;
}

export function NewYearPopup() {
  const [current, setCurrent] = useState<ReturnType<typeof season>>(null);

  useEffect(() => {
    const s = season(new Date());
    if (!s || localStorage.getItem(`heartlogs-new-year-${s.year}`)) return;
    // A short pause so the page is visible before the popup opens.
    const timer = setTimeout(() => setCurrent(s), 800);
    return () => clearTimeout(timer);
  }, []);

  if (!current) return null;

  function dismiss() {
    localStorage.setItem(`heartlogs-new-year-${current!.year}`, "1");
    setCurrent(null);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={dismiss}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="new-year-title"
        className="relative w-full max-w-sm rounded-2xl border p-8 text-center"
        style={{ background: "var(--card-bg)", borderColor: "var(--border)" }}
        onClick={(e) => e.stopPropagation()}
      >
        <button onClick={dismiss} className="absolute top-3 right-3 text-[var(--text-muted)]" aria-label="Close">
          <X size={18} />
        </button>
        <Sparkles size={32} className="mx-auto mb-4 text-[var(--accent)]" />
        <h2 id="new-year-title" className="font-display text-2xl font-bold mb-2 text-[var(--text-primary)]">
          {current.arrived ? `Happy New Year ${current.year}` : `${current.year} is almost here`}
        </h2>
        <p className="text-sm mb-6 text-[var(--text-secondary)]">
          {current.arrived
            ? "A fresh page. What would you like this year to hold?"
            : "Before the year ends, write down one moment you want to remember."}
        </p>
        <Link
          href="/entry/new"
          onClick={dismiss}
          className="block w-full py-3 rounded-xl text-sm font-medium text-white"
          style={{ background: "var(--accent)" }}
        >
          Write an entry
        </Link>
        <button onClick={dismiss} className="mt-3 text-xs text-[var(--text-muted)] hover:underline">
          Maybe later
        </button>
      </div>
    </div>
  );
}
