"use client";

import { useEffect, useState } from "react";
import { MOODS } from "@/types";
import { PlusGate } from "@/components/plus/PlusGate";

interface Row {
  mood: string;
  createdAt: string;
  tags: string[];
}

const SCORE: Record<string, number> = { great: 5, good: 4, okay: 3, low: 2, rough: 1 };
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function averages(rows: Row[], keysOf: (row: Row) => string[]) {
  const groups = new Map<string, { total: number; count: number }>();
  for (const row of rows) {
    for (const key of keysOf(row)) {
      const group = groups.get(key) ?? { total: 0, count: 0 };
      group.total += SCORE[row.mood];
      group.count += 1;
      groups.set(key, group);
    }
  }
  return [...groups].map(([label, g]) => ({ label, average: g.total / g.count, count: g.count }));
}

function Bars({ title, items }: { title: string; items: ReturnType<typeof averages> }) {
  if (!items.length) return null;
  return (
    <section className="rounded-2xl border p-5 mb-4" style={{ background: "var(--card-bg)", borderColor: "var(--border)" }}>
      <h2 className="text-sm font-semibold uppercase tracking-wide text-[var(--text-muted)] mb-4">{title}</h2>
      {items.map((item) => (
        <div key={item.label} className="flex items-center gap-3 mb-2 text-sm">
          <span className="w-24 truncate text-[var(--text-secondary)]">{item.label}</span>
          <div className="flex-1 h-2 rounded-full" style={{ background: "var(--bg-elevated)" }}>
            <div className="h-2 rounded-full" style={{ width: `${(item.average / 5) * 100}%`, background: "var(--accent)" }} />
          </div>
          <span className="w-24 text-right text-[var(--text-muted)]">
            {item.average.toFixed(1)} ({item.count})
          </span>
        </div>
      ))}
    </section>
  );
}

export default function InsightsPage() {
  return (
    <PlusGate feature="Mood insights">
      <Insights />
    </PlusGate>
  );
}

function Insights() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    fetch("/api/insights")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => setRows(d.entries.filter((e: Row) => e.mood in SCORE)))
      .catch(() => setFailed(true));
  }, []);

  const months = averages(rows ?? [], (r) => [
    new Date(r.createdAt).toLocaleDateString("en-US", { month: "short", year: "numeric" }),
  ]).slice(-12);
  const weekdays = averages(rows ?? [], (r) => [WEEKDAYS[new Date(r.createdAt).getDay()]]).sort(
    (a, b) => WEEKDAYS.indexOf(a.label) - WEEKDAYS.indexOf(b.label)
  );
  const tags = averages(rows ?? [], (r) => r.tags).sort((a, b) => b.count - a.count).slice(0, 10);

  return (
    <div className="max-w-2xl mx-auto px-4 md:px-8 py-8">
      <h1 className="font-display text-3xl font-bold text-[var(--text-primary)] mb-1">Mood insights</h1>
      <p className="text-sm text-[var(--text-muted)] mb-6">
        Average mood from 1 ({MOODS[4].label}) to 5 ({MOODS[0].label}), with the number of entries.
      </p>
      {failed && <p className="text-sm text-[var(--text-secondary)]">Could not load your insights. Please try again.</p>}
      {!failed && !rows && <p className="text-sm text-[var(--text-muted)]">Loading…</p>}
      {rows?.length === 0 && (
        <p className="text-sm text-[var(--text-secondary)]">Add a mood to your entries to see patterns here.</p>
      )}
      <Bars title="By month" items={months} />
      <Bars title="By weekday" items={weekdays} />
      <Bars title="By tag" items={tags} />
    </div>
  );
}
