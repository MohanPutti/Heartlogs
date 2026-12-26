// The unlocked key lives only in this tab's memory. Reloading locks the diary.
import { isSealed, openText, sealText } from "@/lib/crypto";

let key: CryptoKey | null = null;

export const setVaultKey = (value: CryptoKey | null) => {
  key = value;
};
export const vaultUnlocked = () => key !== null;

export async function sealFields(fields: { title: string; content: string }) {
  if (!key) return fields;
  return { title: await sealText(key, fields.title), content: await sealText(key, fields.content) };
}

export async function openEntry<T extends { title: string; content: string }>(entry: T): Promise<T> {
  if (!isSealed(entry.title) && !isSealed(entry.content)) return entry;
  if (!key) throw new Error("Diary is locked");
  return { ...entry, title: await openText(key, entry.title), content: await openText(key, entry.content) };
}

export const openEntries = <T extends { title: string; content: string }>(entries: T[]) =>
  Promise.all(entries.map(openEntry));

// Rewrites every entry, including hidden ones, as encrypted or readable. It can
// be run again after an interruption because finished entries are skipped.
export async function convertEntries(current: CryptoKey, encrypt: boolean) {
  const res = await fetch("/api/vault/entries");
  if (!res.ok) throw new Error("Could not load entries");
  const { entries } = await res.json();

  for (const entry of entries) {
    const convert = encrypt ? sealText : openText;
    const title = await convert(current, entry.title);
    const content = await convert(current, entry.content);
    if (title === entry.title && content === entry.content) continue;
    // Check the locked copy opens again before it replaces the original.
    if (encrypt && ((await openText(current, content)) !== (await openText(current, entry.content)))) {
      throw new Error("Encryption check failed");
    }
    const saved = await fetch("/api/vault/entries", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: entry.id, updatedAt: entry.updatedAt, title, content }),
    });
    if (!saved.ok) throw new Error("Could not save an entry. Please try again.");
  }
}
