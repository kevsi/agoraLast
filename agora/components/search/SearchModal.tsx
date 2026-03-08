"use client";

import React, { useState, useEffect, useRef, MouseEvent } from "react";
import Link from "next/link";
import { searchAPI } from "@/lib/api";

// zone colour map used in badge
const zoneColor: Record<string, string> = {
  pulse: "bg-red-500",
  savoir: "bg-blue-500",
  avis: "bg-purple-500",
  place: "bg-emerald-500",
  forum: "bg-amber-500",
  profil: "bg-gray-500",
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
      setResults([]);
      return;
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
        data.articles.forEach((a: any) => {
          mapped.push({
            id: a.id?.toString() || "",
            title: a.title || "",
            excerpt: a.excerpt || "",
            zone: a.zone || "pulse",
            link: `/${a.zone || "pulse"}/${a.slug}`,
          });
        });
        data.debates.forEach((d: any) => {
          mapped.push({
            id: d.id?.toString() || "",
            title: d.title || "",
            excerpt: d.description || "",
            zone: "forum",
            link: `/forum/${d.id}`,
          });
        });
        data.annonces.forEach((a: any) => {
          mapped.push({
            id: a.id?.toString() || "",
            title: a.title || "",
            excerpt: a.description || "",
            zone: "place",
            link: `/place/${a.id}`,
          });
        });
        data.users.forEach((u: any) => {
          mapped.push({
            id: u.id?.toString() || u.username || "",
            title: u.username || "",
            excerpt: u.name || "",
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
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-start justify-center p-4"
      onMouseDown={handleBackdrop}
    >
      <div className="relative mt-20 w-full max-w-xl bg-gray-900 border border-gray-800 rounded-2xl shadow-2xl transition-all duration-200 transform opacity-100 translate-y-0">
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full px-4 py-3 bg-gray-800 text-white rounded-t-2xl outline-none"
          placeholder="Rechercher..."
        />
        {loading && (
          <div className="absolute top-3 right-4 w-5 h-5 border-2 border-yellow-400 border-t-transparent rounded-full animate-spin" />
        )}

        <div className="max-h-[60vh] overflow-auto">
          {query.trim() === "" ? (
            <div className="p-4 text-gray-500">
              <p className="mb-2">Suggestions :</p>
              <ul className="list-disc list-inside">
                {suggestions.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>
          ) : results.length === 0 && !loading ? (
            <div className="p-6 text-center text-gray-500">
              <p className="text-4xl mb-4">🔍</p>
              <p className="font-bold text-white">Aucun résultat</p>
              <p className="text-sm mt-1">Essayez avec d'autres termes</p>
            </div>
          ) : (
            <ul className="divide-y divide-gray-800">
              {results.map((r) => (
                <li key={r.id}>
                  <Link
                    href={r.link}
                    onClick={onClose}
                    className="block px-4 py-3 hover:bg-gray-800 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className={`w-2 h-2 rounded-full ${zoneColor[r.zone]}`} />
                      <span className="flex-1 text-white truncate">{r.title}</span>
                      <span className="text-gray-400">→</span>
                    </div>
                    {r.excerpt && (
                      <p className="text-sm text-gray-400 truncate mt-1">{r.excerpt}</p>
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
