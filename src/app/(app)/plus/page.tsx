"use client";

import { useEffect, useState } from "react";
import Script from "next/script";
import toast from "react-hot-toast";
import { PLANS, PlanId } from "@/lib/plans";

const FEATURES = [
  "Mood insights by month, weekday and tag",
  "Year book you can save as a PDF",
  "Client-side encryption for entry titles and text",
  "Extra colour themes and writing fonts",
  "Journal templates and writing prompts",
  "Voice notes on your entries",
];

export default function PlusPage() {
  const [plusUntil, setPlusUntil] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = () =>
    fetch("/api/plus")
      .then((r) => r.json())
      .then((d) => setPlusUntil(d.active ? d.plusUntil : null));
  useEffect(() => {
    load();
  }, []);

  async function buy(plan: PlanId) {
    setBusy(true);
    try {
      const res = await fetch("/api/plus", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan }),
      });
      if (!res.ok || !window.Razorpay) throw new Error("Could not start payment");
      const order = await res.json();
      new window.Razorpay({
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        name: "HeartLogs",
        description: `HeartLogs Plus, ${PLANS[plan].label.toLowerCase()}`,
        order_id: order.orderId,
        amount: order.amount,
        currency: order.currency,
        theme: { color: "#8b6f47" },
        handler: async (response: Record<string, string>) => {
          const verified = await fetch("/api/plus/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(response),
          });
          if (verified.ok) {
            toast.success("Welcome to Plus");
            load();
          } else {
            toast.error("We couldn't confirm your payment. Please contact us if you were charged.");
          }
        },
      }).open();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="max-w-lg mx-auto px-4 md:px-8 py-8">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="afterInteractive" />
      <h1 className="font-display text-3xl font-bold mb-2 text-[var(--text-primary)]">HeartLogs Plus</h1>
      <p className="text-sm mb-6 text-[var(--text-secondary)]">
        {plusUntil
          ? `Plus is active until ${new Date(plusUntil).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}. Paying again adds time.`
          : "Extras for your diary. Writing stays free."}
      </p>
      <ul className="list-disc pl-5 space-y-1 text-sm mb-8 text-[var(--text-secondary)]">
        {FEATURES.map((feature) => (
          <li key={feature}>{feature}</li>
        ))}
      </ul>
      <div className="grid grid-cols-2 gap-3">
        {(Object.keys(PLANS) as PlanId[]).map((id) => (
          <button
            key={id}
            disabled={busy}
            onClick={() => buy(id)}
            className="rounded-2xl border p-5 text-center disabled:opacity-60"
            style={{ background: "var(--card-bg)", borderColor: "var(--border)" }}
          >
            <span className="block text-sm text-[var(--text-muted)]">{PLANS[id].label}</span>
            <span className="block font-display text-2xl font-bold text-[var(--text-primary)]">{PLANS[id].price}</span>
            <span className="block text-xs text-[var(--text-muted)]">for {PLANS[id].days} days</span>
          </button>
        ))}
      </div>
      <p className="text-xs mt-4 text-[var(--text-muted)]">One-time payment through Razorpay. It does not renew by itself.</p>
    </div>
  );
}
