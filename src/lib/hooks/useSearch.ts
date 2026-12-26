"use client";

import { useState, useEffect, useCallback } from "react";
import { EntryType } from "@/types";
import { openEntries, vaultUnlocked } from "@/lib/vault";
import { extractTextFromTipTap } from "@/lib/utils";

// The server cannot read an encrypted diary, so it is searched here instead.
async function searchEncrypted(q: string) {
  const found: EntryType[] = [];
  const needle = q.toLowerCase();
  for (let page = 1; found.length < 30; page++) {
    const res = await fetch(`/api/entries?limit=100&page=${page}`);
    if (!res.ok) throw new Error("Search failed");
    const { entries, total } = await res.json();
    for (const entry of await openEntries<EntryType>(entries)) {
      const text = `${entry.title} ${extractTextFromTipTap(entry.content)}`.toLowerCase();
      if (text.includes(needle)) found.push(entry);
    }
    if (!entries.length || page * 100 >= total) break;
  }
  return found.slice(0, 30);
}

export function useSearch(query: string, delay = 400) {
  const [results, setResults] = useState<EntryType[]>([]);
  const [loading, setLoading] = useState(false);

  const search = useCallback(async (q: string) => {
    if (!q.trim()) {
      setResults([]);
      return;
    }
    setLoading(true);
    try {
      if (vaultUnlocked()) {
        setResults(await searchEncrypted(q));
        return;
      }
      const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
      if (res.ok) {
        const data = await res.json();
        setResults(data);
      }
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => search(query), delay);
    return () => clearTimeout(timer);
  }, [query, search, delay]);

  return { results, loading };
}
