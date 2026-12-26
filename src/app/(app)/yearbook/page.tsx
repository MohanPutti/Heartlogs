"use client";

import { useEffect, useState } from "react";
import { Printer } from "lucide-react";
import { DiaryEditor } from "@/components/editor/DiaryEditor";
import { MOODS } from "@/types";
import { openEntries } from "@/lib/vault";
import { PlusGate } from "@/components/plus/PlusGate";

interface Entry {
  id: string;
  title: string;
  content: string;
  mood: string | null;
  createdAt: string;
}

export default function YearBookPage() {
  return (
    <PlusGate feature="Year book">
      <YearBook />
    </PlusGate>
  );
}

function YearBook() {
  // In early January people want the year that just ended.
  const [year, setYear] = useState(() => {
    const now = new Date();
    return now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear();
  });
  const [entries, setEntries] = useState<Entry[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let stale = false;
    fetch(`/api/yearbook?year=${year}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => openEntries<Entry>(d.entries))
      .then((opened) => {
        if (!stale) setEntries(opened.filter((e) => new Date(e.createdAt).getFullYear() === year));
      })
      .catch(() => !stale && setFailed(true));
    return () => {
      stale = true;
    };
  }, [year]);

  const thisYear = new Date().getFullYear();

  return (
    <div className="max-w-2xl mx-auto px-4 md:px-8 py-8">
      <div className="flex items-center justify-between gap-3 mb-6 print:hidden">
        <select
          aria-label="Year"
          value={year}
          onChange={(e) => {
            setEntries(null);
            setFailed(false);
            setYear(Number(e.target.value));
          }}
          className="px-3 py-2 rounded-xl border text-sm"
          style={{ background: "var(--card-bg)", borderColor: "var(--border)", color: "var(--text-primary)" }}
        >
          {Array.from({ length: 6 }, (_, i) => thisYear - i).map((y) => (
            <option key={y} value={y}>{y}</option>
          ))}
        </select>
        <button
          onClick={() => window.print()}
          disabled={!entries?.length}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-white disabled:opacity-50"
          style={{ background: "var(--accent)" }}
        >
          <Printer size={15} />
          Save as PDF
        </button>
      </div>

      <h1 className="font-display text-4xl font-bold text-center text-[var(--text-primary)] mb-8">My {year}</h1>
      {failed && <p className="text-sm text-center">Could not load your entries. Please try again.</p>}
      {!failed && !entries && <p className="text-sm text-center text-[var(--text-muted)]">Loading…</p>}
      {entries?.length === 0 && <p className="text-sm text-center">No entries in {year}.</p>}
      {entries?.map((entry) => (
        <article key={entry.id} className="mb-10">
          <p className="text-xs text-[var(--text-muted)] break-after-avoid">
            {new Date(entry.createdAt).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
            {" "}
            {MOODS.find((m) => m.key === entry.mood)?.emoji}
          </p>
          {entry.title && <h2 className="font-display text-2xl font-bold break-after-avoid">{entry.title}</h2>}
          <DiaryEditor initialContent={entry.content} readOnly />
        </article>
      ))}
    </div>
  );
}
