"use client";

import Link from "next/link";
import { Sparkles } from "lucide-react";
import { usePlus } from "./usePlus";

export function PlusGate({ feature, children }: { feature: string; children: React.ReactNode }) {
  const active = usePlus();
  if (active === null) return <p className="p-8 text-sm text-[var(--text-muted)]">Loading…</p>;
  if (active) return <>{children}</>;
  return (
    <div className="max-w-sm mx-auto px-4 py-20 text-center">
      <Sparkles size={32} className="mx-auto mb-4 text-[var(--accent)]" />
      <h1 className="font-display text-2xl font-bold mb-2 text-[var(--text-primary)]">{feature}</h1>
      <p className="text-sm mb-6 text-[var(--text-secondary)]">This is part of HeartLogs Plus.</p>
      <Link href="/plus" className="inline-block px-5 py-2.5 rounded-xl text-sm font-medium text-white" style={{ background: "var(--accent)" }}>
        See Plus
      </Link>
    </div>
  );
}
