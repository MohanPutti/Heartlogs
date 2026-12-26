"use client";

import { useEffect, useState } from "react";

// null while loading. The server checks Plus again for anything that matters.
export function usePlus() {
  const [active, setActive] = useState<boolean | null>(null);
  useEffect(() => {
    fetch("/api/plus")
      .then((r) => (r.ok ? r.json() : { active: false }))
      .then((d) => setActive(d.active))
      .catch(() => setActive(false));
  }, []);
  return active;
}
