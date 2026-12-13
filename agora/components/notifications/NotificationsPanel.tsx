"use client";

import React, { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { notificationsAPI } from "@/lib/api";
import Link from "next/link";
import {
  Bell,
  BellOff,
  CornerUpLeft,
  Flame,
  Megaphone,
  MessageSquare,
  ThumbsUp,
  TriangleAlert,
  UserPlus,
  Zap,
  type LucideIcon,
} from "lucide-react";

export interface NotificationItem {
  id: number;
  type: string;
  title: string;
  message: string;
  link?: string;
  status: "unread" | "read";
  createdAt: string;
}

/**
 * Une icône `lucide-react` par type de notification. La version précédente mappait des emoji
 * dont les octets étaient **corrompus dans le fichier** (mojibake) : le lecteur voyait des
 * caractères parasites. Les icônes les remplacent et suppriment le problème par construction.
 */
const typeIcon: Record<string, LucideIcon> = {
  comment: MessageSquare,
  reply: CornerUpLeft,
  vote: ThumbsUp,
  reaction: Flame,
  mention: Megaphone,
  system: Zap,
  follow: UserPlus,
  signalement: TriangleAlert,
};

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const sec = Math.round(diff / 1000);
  if (sec < 60) return `${sec}s`;
  const min = Math.round(sec / 60);
  if (min < 60) return `${min}m`;
  const hr = Math.round(min / 60);
  if (hr < 24) return `${hr}h`;
  const day = Math.round(hr / 24);
  return `${day}j`;
}

export default function NotificationsPanel() {
  const { isAuthenticated } = useAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [notifs, setNotifs] = useState<NotificationItem[]>([]);
  const panelRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifs.filter((n) => n.status === "unread").length;

  const fetchNotifs = async () => {
    setLoading(true);
    try {
      const res = await notificationsAPI.getAll();
      // L'API annonce `isRead`, la table porte `status` : on lit les deux sans inventer.
      setNotifs(
        res.data.map((n) => ({
          id: n.id,
          type: n.type,
          title: n.title,
          message: n.message,
          link: n.link,
          status: ((n as { status?: 'unread' | 'read' }).status ??
            (n.isRead ? 'read' : 'unread')) as 'unread' | 'read',
          createdAt: n.createdAt,
        }))
      );
    } catch (e) {
      console.error("failed to load notifications", e);
      setNotifs([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // `fetchNotifs` écrit `loading` : la microtâche évite un rendu synchrone dans l'effet
    // (règle react-hooks/set-state-in-effect).
    if (open && isAuthenticated) {
      void Promise.resolve().then(() => fetchNotifs());
    }
  }, [open, isAuthenticated]);

  // close when clicking outside
  useEffect(() => {
    const handle = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, []);

  const markRead = async (id: number) => {
    try {
      await notificationsAPI.markAsRead(id.toString());
      setNotifs((prev) =>
        prev.map((n) => (n.id === id ? { ...n, status: "read" } : n))
      );
    } catch (e) {
      console.error("mark read error", e);
    }
  };

  const markAll = async () => {
    try {
      await notificationsAPI.markAllAsRead();
      setNotifs((prev) => prev.map((n) => ({ ...n, status: "read" })));
    } catch (e) {
      console.error("mark all error", e);
    }
  };

  const handleBellClick = () => {
    if (!isAuthenticated) {
      router.push("/auth/login");
      return;
    }
    setOpen((v) => !v);
  };

  const handleNotifClick = (n: NotificationItem) => {
    if (n.status === "unread") {
      markRead(n.id);
    }
    if (n.link) {
      router.push(n.link);
      setOpen(false);
    }
  };

  return (
    <div className="relative" ref={panelRef}>
      <button
        onClick={handleBellClick}
        aria-label="Notifications"
        className="relative flex size-9 items-center justify-center rounded-sm text-ink-subtle transition-colors duration-150 hover:bg-surface-2 hover:text-ink"
      >
        <Bell aria-hidden="true" className="size-4" />
        {unreadCount > 0 && (
          <span className="absolute right-1.5 top-1.5 flex size-4 items-center justify-center rounded-full bg-zone-pulse text-[10px] font-semibold text-accent-ink">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {/* panel */}
      <div
        className={`absolute right-0 z-50 mt-2 w-80 origin-top-right rounded-md border border-line bg-surface-1 shadow-lg
          ${open ? "opacity-100 scale-100" : "opacity-0 scale-95 pointer-events-none"}`}
      >
        <div className="p-3 flex items-center justify-between">
          <span className="font-bold">Notifications</span>
          <button
            onClick={markAll}
            className="text-xs text-ink-muted transition-colors hover:text-ink"
            disabled={unreadCount === 0}
          >
            Tout lire
          </button>
        </div>
        <div className="max-h-[380px] divide-y divide-line overflow-auto">
          {loading ? (
            <div className="p-4 text-center">
              <div className="inline-block size-5 animate-spin rounded-full border-2 border-accent/30 border-t-accent" />
            </div>
          ) : notifs.length === 0 ? (
            <div className="p-6 text-center text-ink-subtle">
              <BellOff aria-hidden="true" className="mx-auto mb-2 size-6" />
              <p className="font-semibold text-ink">Aucune notification</p>
            </div>
          ) : (
            notifs.map((n) => {
              const Icon = typeIcon[n.type] ?? Bell;
              return (
                <div
                  key={n.id}
                  onClick={() => handleNotifClick(n)}
                  className={`relative flex cursor-pointer items-start gap-3 p-3 transition-colors hover:bg-surface-2
                  ${n.status === "unread" ? "bg-surface-2" : ""}`}
                >
                  <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-ink-muted" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm leading-snug text-ink">{n.message}</p>
                    <p className="mt-1 text-xs text-ink-muted">{timeAgo(n.createdAt)}</p>
                  </div>
                  {n.status === "unread" && (
                    <span className="absolute right-3 top-3 size-2 rounded-full bg-accent" />
                  )}
                </div>
              );
            })
          )}
        </div>
        <div className="border-t border-line p-3 text-center">
          <Link
            href="/profil"
            className="text-xs text-accent hover:underline"
            onClick={() => setOpen(false)}
          >
            Voir toutes
          </Link>
        </div>
      </div>
    </div>
  );
}
