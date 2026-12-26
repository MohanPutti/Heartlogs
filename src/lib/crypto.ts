// Client-side encryption with the browser's Web Crypto API (also available in Node).
// One random key locks the entries. That key is stored twice, locked with the
// passphrase and locked with the recovery key.

const PREFIX = "enc:v1:";
const ITERATIONS = 600_000;

export const isSealed = (value: string) => value.startsWith(PREFIX);

function toBase64(bytes: Uint8Array) {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary);
}

function fromBase64(value: string) {
  return Uint8Array.from(atob(value), (c) => c.charCodeAt(0));
}

async function encryptBytes(key: CryptoKey, data: Uint8Array<ArrayBuffer>) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const sealed = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, data);
  return `${toBase64(iv)}:${toBase64(new Uint8Array(sealed))}`;
}

async function decryptBytes(key: CryptoKey, value: string) {
  const [iv, data] = value.split(":");
  return new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv: fromBase64(iv) }, key, fromBase64(data)));
}

export async function sealText(key: CryptoKey, text: string) {
  if (!text || isSealed(text)) return text;
  return PREFIX + (await encryptBytes(key, new TextEncoder().encode(text)));
}

export async function openText(key: CryptoKey, value: string) {
  if (!isSealed(value)) return value;
  return new TextDecoder().decode(await decryptBytes(key, value.slice(PREFIX.length)));
}

async function wrappingKey(secret: string, salt: string) {
  const material = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", hash: "SHA-256", salt: fromBase64(salt), iterations: ITERATIONS },
    material,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

const normalizeRecovery = (value: string) => value.replace(/[^0-9a-f]/gi, "").toLowerCase();

const importEntryKey = (raw: Uint8Array<ArrayBuffer>) =>
  crypto.subtle.importKey("raw", raw, "AES-GCM", true, ["encrypt", "decrypt"]);

export async function createVault(passphrase: string) {
  const raw = crypto.getRandomValues(new Uint8Array(32));
  const salt = toBase64(crypto.getRandomValues(new Uint8Array(16)));
  const recovery = [...crypto.getRandomValues(new Uint8Array(20))].map((b) => b.toString(16).padStart(2, "0")).join("");
  return {
    key: await importEntryKey(raw),
    recoveryKey: recovery.match(/.{5}/g)!.join("-"),
    stored: {
      salt,
      wrappedKey: await encryptBytes(await wrappingKey(passphrase, salt), raw),
      recoveryWrappedKey: await encryptBytes(await wrappingKey(recovery, salt), raw),
    },
  };
}

// Throws if the passphrase or recovery key is wrong.
export async function unlockVault(secret: string, salt: string, wrapped: string, isRecovery = false) {
  const value = isRecovery ? normalizeRecovery(secret) : secret;
  return importEntryKey(await decryptBytes(await wrappingKey(value, salt), wrapped));
}

// Locks the same entry key with a new passphrase, keeping the salt so the
// recovery key keeps working.
export async function rewrapKey(key: CryptoKey, passphrase: string, salt: string) {
  const raw = new Uint8Array(await crypto.subtle.exportKey("raw", key));
  return encryptBytes(await wrappingKey(passphrase, salt), raw);
}
