"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { createVault, unlockVault } from "@/lib/crypto";
import { convertEntries, setVaultKey } from "@/lib/vault";
import { usePlus } from "./usePlus";

type NewVault = Awaited<ReturnType<typeof createVault>>;

const field = "w-full px-3.5 py-2.5 rounded-xl text-sm border outline-none";
const fieldStyle = { background: "var(--bg-surface)", borderColor: "var(--border)", color: "var(--text-primary)" };
const button = "px-4 py-2 rounded-xl text-sm font-medium text-white disabled:opacity-60";

export function EncryptionSettings() {
  const plus = usePlus();
  const [vault, setVault] = useState<{ enabled: boolean; salt: string; wrappedKey: string } | null>(null);
  const [passphrase, setPassphrase] = useState("");
  const [repeat, setRepeat] = useState("");
  const [pending, setPending] = useState<NewVault | null>(null);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = () => fetch("/api/vault").then((r) => r.json()).then(setVault);
  useEffect(() => {
    load();
  }, []);

  async function prepare(e: React.FormEvent) {
    e.preventDefault();
    if (passphrase.length < 10) return toast.error("Use at least 10 characters");
    if (passphrase !== repeat) return toast.error("The passphrases don't match");
    setBusy(true);
    setPending(await createVault(passphrase));
    setBusy(false);
  }

  async function turnOn() {
    setBusy(true);
    try {
      const res = await fetch("/api/vault", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(pending!.stored),
      });
      if (!res.ok) throw new Error((await res.json()).error);
      setVaultKey(pending!.key);
      await convertEntries(pending!.key, true);
      toast.success("Encryption is on");
      setPending(null);
      setPassphrase("");
      setRepeat("");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Something went wrong");
    } finally {
      setBusy(false);
      load();
    }
  }

  async function turnOff(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const key = await unlockVault(passphrase, vault!.salt, vault!.wrappedKey).catch(() => {
        throw new Error("That passphrase didn't work");
      });
      await convertEntries(key, false);
      const res = await fetch("/api/vault", { method: "DELETE" });
      if (!res.ok) throw new Error((await res.json()).error);
      setVaultKey(null);
      setPassphrase("");
      toast.success("Encryption is off");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Something went wrong");
    } finally {
      setBusy(false);
      load();
    }
  }

  if (!vault || plus === null) return <p className="text-sm text-[var(--text-muted)]">Loading…</p>;

  const intro = (
    <div>
      <p className="text-sm font-medium text-[var(--text-primary)]">Client-side encryption {vault.enabled ? "(on)" : ""}</p>
      <p className="text-xs text-[var(--text-muted)] mt-0.5">
        Locks entry titles and text in your browser before they are saved. Moods, tags, dates, photos and voice notes are not encrypted.
      </p>
    </div>
  );

  if (vault.enabled) {
    return (
      <form onSubmit={turnOff} className="space-y-3">
        {intro}
        <input type="password" value={passphrase} onChange={(e) => setPassphrase(e.target.value)} placeholder="Passphrase, to turn encryption off" className={field} style={fieldStyle} />
        <button disabled={busy || !passphrase} className={button} style={{ background: "var(--accent)" }}>
          {busy ? "Working…" : "Turn off"}
        </button>
      </form>
    );
  }

  if (!plus) {
    return (
      <div className="space-y-2">
        {intro}
        <Link href="/plus" className="text-sm font-medium text-[var(--accent)] hover:underline">Part of HeartLogs Plus</Link>
      </div>
    );
  }

  if (pending) {
    return (
      <div className="space-y-3">
        {intro}
        <p className="text-sm text-[var(--text-secondary)]">Your recovery key. Save it somewhere safe. It is shown only once.</p>
        <code className="block text-sm break-all rounded-xl border p-3 amp-block" style={fieldStyle}>{pending.recoveryKey}</code>
        <p className="text-xs text-red-500">If you lose both your passphrase and this key, your entries cannot be recovered by anyone.</p>
        <label className="flex gap-2 text-sm text-[var(--text-secondary)]">
          <input type="checkbox" checked={saved} onChange={(e) => setSaved(e.target.checked)} />
          I have saved my recovery key
        </label>
        <button onClick={turnOn} disabled={!saved || busy} className={button} style={{ background: "var(--accent)" }}>
          {busy ? "Encrypting…" : "Turn on encryption"}
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={prepare} className="space-y-3">
      {intro}
      <input type="password" value={passphrase} onChange={(e) => setPassphrase(e.target.value)} placeholder="New passphrase (10+ characters)" className={field} style={fieldStyle} />
      <input type="password" value={repeat} onChange={(e) => setRepeat(e.target.value)} placeholder="Repeat passphrase" className={field} style={fieldStyle} />
      <button disabled={busy || !passphrase || !repeat} className={button} style={{ background: "var(--accent)" }}>
        Continue
      </button>
    </form>
  );
}
