"use client";

import React, { useState, useEffect, useRef, MouseEvent } from "react";
import Link from "next/link";
import { SearchX } from "lucide-react";
import { searchAPI } from "@/lib/api";

// zone colour map used in badge
const zoneColor: Record<string, string> = {
  pulse: "bg-zone-pulse",
  savoir: "bg-zone-savoir",
  avis: "bg-zone-avis",
  place: "bg-zone-place",
  forum: "bg-zone-forum",
  profil: "bg-ink-subtle",
};

export interface SearchResultItem {
  id: string;
  title: string;
  excerpt?: string;
  zone: string;
  link: string;
}

interface Props {
  open: boolean;
  onClose: () => void;
}

const suggestions = [
  "Derniers articles",
  "Débats populaires",
  "Annonces près de chez vous",
  "Membres à découvrir",
];

export default function SearchModal({ open, onClose }: Props) {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<SearchResultItem[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  // focus the input when the modal opens
  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [open]);

  // handle escape key to close
  useEffect(() => {
    if (!open) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  // perform search with debounce
  useEffect(() => {
    if (!open) {
      // Panneau fermé : on repart d'une recherche vierge, hors du corps de l'effet (règle
      // react-hooks/set-state-in-effect). Sans cette remise à zéro de la requête, la
      // réouverture affichait « Aucun résultat » pendant le debounce alors que des résultats
      // existaient pour la requête précédente.
      const reset = setTimeout(() => {
        setQuery("");
        setResults([]);
      }, 0);
      return () => clearTimeout(reset);
    }

    const handler = setTimeout(async () => {
      if (!query.trim()) {
        setResults([]);
        return;
      }
      setLoading(true);
      try {
        const data = await searchAPI.search(query);
        const mapped: SearchResultItem[] = [];
        data.articles.forEach((a) => {
          mapped.push({
            id: a.id?.toString() || "",
            title: a.title || "",
            excerpt: a.excerpt || "",
            zone: a.zone || "pulse",
            link: `/${a.zone || "pulse"}/${a.slug}`,
          });
        });
        data.debates.forEach((d) => {
          mapped.push({
            id: d.id?.toString() || "",
            title: d.title || "",
            excerpt: d.description || "",
            zone: "forum",
            link: `/forum/${d.id}`,
          });
        });
        data.annonces.forEach((a) => {
          mapped.push({
            id: a.id?.toString() || "",
            title: a.title || "",
            excerpt: a.description || "",
            zone: "place",
            link: `/place/${a.id}`,
          });
        });
        data.users.forEach((u) => {
          mapped.push({
            id: u.id?.toString() || u.username || "",
            title: u.username || "",
            excerpt: u.role || "",
            zone: "profil",
            link: `/profil/${u.username}`,
          });
        });
        setResults(mapped);
      } catch (err) {
        console.error("search error", err);
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(handler);
  }, [query, open]);

  const handleBackdrop = (e: MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) onClose();
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-bg/80 p-4 backdrop-blur-sm"
      onMouseDown={handleBackdrop}
    >
      <div className="relative mt-20 w-full max-w-xl rounded-md border border-line bg-surface-1 shadow-lg">
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full rounded-t-md border-b border-line bg-surface-2 px-4 py-3 text-ink placeholder:text-ink-subtle focus:outline-none"
          placeholder="Rechercher..."
          aria-label="Rechercher sur AGORA"
        />
        {loading && (
          <div className="absolute right-4 top-3 size-5 animate-spin rounded-full border-2 border-accent/30 border-t-accent" />
        )}

        <div className="max-h-[60vh] overflow-auto">
          {query.trim() === "" ? (
            <div className="p-4 text-ink-subtle">
              <p className="mb-2">Suggestions :</p>
              <ul className="list-inside list-disc">
                {suggestions.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>
          ) : results.length === 0 && !loading ? (
            <div className="p-6 text-center text-ink-subtle">
              <SearchX aria-hidden="true" className="mx-auto mb-4 size-8" />
              <p className="font-semibold text-ink">Aucun résultat</p>
              <p className="mt-1 text-sm">Essayez avec d&apos;autres termes</p>
            </div>
          ) : (
            <ul className="divide-y divide-line">
              {results.map((r) => (
                <li key={r.id}>
                  <Link
                    href={r.link}
                    onClick={onClose}
                    className="block px-4 py-3 transition-colors hover:bg-surface-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className={`size-2 shrink-0 rounded-full ${zoneColor[r.zone]}`} />
                      <span className="flex-1 truncate text-ink">{r.title}</span>
                      <span className="text-ink-subtle">→</span>
                    </div>
                    {r.excerpt && (
                      <p className="mt-1 truncate text-sm text-ink-muted">{r.excerpt}</p>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
