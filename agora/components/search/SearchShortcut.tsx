"use client";

import { useEffect } from "react";

// this component lives in the client bundle and simply listens for the global
// keyboard shortcut. it does not accept any props so it can be inserted inside
// a server component without serialization issues.
export default function SearchShortcut() {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (typeof window !== "undefined") {
          window.dispatchEvent(new Event("open-search"));
        }
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  return null;
}
