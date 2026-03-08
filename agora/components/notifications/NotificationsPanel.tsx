"use client";

import React, { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { notificationsAPI } from "@/lib/api";
import Link from "next/link";

export interface NotificationItem {
  id: number;
  type: string;
  title: string;
  message: string;
  link?: string;
  status: "unread" | "read";
  createdAt: string;
}

const typeIcon: Record<string, string> = {
  comment: "💬",
  reply: "↩️",
  vote: "👍",
  reaction: "🔥",
  mention: "📣",
  system: "⚡",
  follow: "👤",
  signalement: "🚨",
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
      setNotifs((res as any).data || []);
    } catch (e) {
      console.error("failed to load notifications", e);
      setNotifs([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open && isAuthenticated) {
      fetchNotifs();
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
        className="relative w-9 h-9 flex items-center justify-center rounded-xl text-gray-500 hover:text-white hover:bg-white/5 transition-all duration-150"
      >
        <svg
          className="w-4 h-4"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6 6 0 10-12 0v3.159c0
            .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
          />
        </svg>
        {unreadCount > 0 && (
          <span className="absolute top-1.5 right-1.5 flex items-center justify-center w-4 h-4 bg-red-500 rounded-full text-[10px] font-bold text-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {/* panel */}
      <div
        className={`absolute right-0 mt-2 w-80 bg-gray-900 border border-gray-800 rounded-2xl shadow-2xl shadow-black/60 transition-all duration-200 transform origin-top-right z-50
          ${open ? "opacity-100 scale-100" : "opacity-0 scale-95 pointer-events-none"}`}
      >
        <div className="p-3 flex items-center justify-between">
          <span className="font-bold">Notifications</span>
          <button
            onClick={markAll}
            className="text-xs text-gray-400 hover:text-white"
            disabled={unreadCount === 0}
          >
            Tout lire
          </button>
        </div>
        <div className="max-h-[380px] overflow-auto divide-y divide-gray-800">
          {loading ? (
            <div className="p-4 text-center">
              <div className="inline-block w-5 h-5 border-2 border-yellow-400 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : notifs.length === 0 ? (
            <div className="p-6 text-center text-gray-500">
              <p className="text-4xl mb-2">🔕</p>
              <p className="font-bold text-white">Aucune notification</p>
            </div>
          ) : (
            notifs.map((n) => (
              <div
                key={n.id}
                onClick={() => handleNotifClick(n)}
                className={`p-3 flex items-start gap-3 cursor-pointer hover:bg-gray-800 transition-colors relative
                  ${n.status === "unread" ? "bg-gray-800" : ""}`}
              >
                <span className="text-lg mt-0.5">{typeIcon[n.type] || "🔔"}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white leading-tight">{n.message}</p>
                  <p className="text-xs text-gray-400 mt-1">{timeAgo(n.createdAt)}</p>
                </div>
                {n.status === "unread" && (
                  <span className="absolute top-3 right-3 w-2 h-2 bg-yellow-400 rounded-full" />
                )}
              </div>
            ))
          )}
        </div>
        <div className="p-3 border-t border-gray-800 text-center">
          <Link
            href="/profil"
            className="text-xs text-yellow-400 hover:underline"
            onClick={() => setOpen(false)}
          >
            Voir toutes
          </Link>
        </div>
      </div>
    </div>
  );
}
