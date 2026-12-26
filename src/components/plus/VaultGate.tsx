"use client";

import { useEffect, useState } from "react";
import { signOut, useSession } from "next-auth/react";
import { Lock } from "lucide-react";
import { rewrapKey, unlockVault } from "@/lib/crypto";
import { convertEntries, setVaultKey, vaultUnlocked } from "@/lib/vault";

interface Vault {
  enabled: boolean;
  salt: string;
  wrappedKey: string;
  recoveryWrappedKey: string;
}

const field = "w-full px-3.5 py-2.5 rounded-xl text-sm border outline-none mb-3";
const fieldStyle = { background: "var(--bg-surface)", borderColor: "var(--border)", color: "var(--text-primary)" };

// Nothing inside renders until an encrypted diary is unlocked.
export function VaultGate({ children }: { children: React.ReactNode }) {
  const userId = useSession().data?.user?.id;
  const [state, setState] = useState<{ userId: string; vault: Vault | null } | null>(null);
  const [failed, setFailed] = useState(false);
  const [secret, setSecret] = useState("");
  const [recovering, setRecovering] = useState(false);
  const [newPassphrase, setNewPassphrase] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!userId) return;
    setVaultKey(null);
    fetch("/api/vault")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((v: Vault) => setState({ userId, vault: v.enabled ? v : null }))
      .catch(() => setFailed(true));
  }, [userId]);

  async function unlock(e: React.FormEvent) {
    e.preventDefault();
    const vault = state!.vault!;
    if (recovering && newPassphrase.length < 10) return setError("Use at least 10 characters for the new passphrase.");
    setBusy(true);
    setError("");
    try {
      const key = await unlockVault(secret, vault.salt, recovering ? vault.recoveryWrappedKey : vault.wrappedKey, recovering);
      if (recovering) {
        const res = await fetch("/api/vault", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ wrappedKey: await rewrapKey(key, newPassphrase, vault.salt) }),
        });
        if (!res.ok) throw new Error("save");
      }
      // Finishes the job if turning encryption on was interrupted.
      await convertEntries(key, true);
      setVaultKey(key);
      setSecret("");
      setNewPassphrase("");
      setState({ userId: state!.userId, vault: null });
    } catch {
      setError(recovering ? "That recovery key didn't work." : "That passphrase didn't work.");
    } finally {
      setBusy(false);
    }
  }

  if (failed) return <p className="p-8 text-sm">Could not open your diary. Please reload the page.</p>;
  if (!state || state.userId !== userId) return <p className="p-8 text-sm text-[var(--text-muted)]">Loading…</p>;
  if (!state.vault || vaultUnlocked()) return <>{children}</>;

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: "var(--bg)" }}>
      <form onSubmit={unlock} className="w-full max-w-sm text-center">
        <Lock size={28} className="mx-auto mb-4 text-[var(--accent)]" />
        <h1 className="font-display text-2xl font-bold mb-4 text-[var(--text-primary)]">Your diary is encrypted</h1>
        <input
          autoFocus
          type={recovering ? "text" : "password"}
          value={secret}
          onChange={(e) => setSecret(e.target.value)}
          placeholder={recovering ? "Recovery key" : "Encryption passphrase"}
          className={field}
          style={fieldStyle}
        />
        {recovering && (
          <input type="password" value={newPassphrase} onChange={(e) => setNewPassphrase(e.target.value)} placeholder="New passphrase" className={field} style={fieldStyle} />
        )}
        {error && <p className="text-xs text-red-500 mb-3">{error}</p>}
        <button disabled={busy || !secret} className="w-full py-3 rounded-xl text-sm font-medium text-white disabled:opacity-60" style={{ background: "var(--accent)" }}>
          {busy ? "Unlocking…" : "Unlock"}
        </button>
        <button type="button" onClick={() => { setRecovering(!recovering); setSecret(""); setError(""); }} className="mt-4 text-xs text-[var(--text-muted)] hover:underline">
          {recovering ? "Use my passphrase" : "Forgot your passphrase? Use your recovery key"}
        </button>
        <button type="button" onClick={() => signOut({ callbackUrl: "/login" })} className="block mx-auto mt-2 text-xs text-[var(--text-muted)] hover:underline">
          Sign out
        </button>
      </form>
    </div>
  );
}
