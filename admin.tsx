"use client";

import { useState } from "react";

// ═══════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════
interface NavItem {
  label: string;
  icon: string;
  path: string;
  badge?: number;
}

interface StatCard {
  label: string;
  value: string;
  icon: string;
  trend: "up" | "down";
  trendValue: string;
  trendLabel: string;
  color: string;
}

// ═══════════════════════════════════════════
// MOCK DATA — à remplacer par les vrais appels API
// ═══════════════════════════════════════════
const STATS: StatCard[] = [
  {
    label: "Utilisateurs",
    value: "12,847",
    icon: "👥",
    trend: "up",
    trendValue: "8.5%",
    trendLabel: "depuis hier",
    color: "#6366f1",
  },
  {
    label: "Articles publiés",
    value: "3,294",
    icon: "📰",
    trend: "up",
    trendValue: "1.3%",
    trendLabel: "cette semaine",
    color: "#22c55e",
  },
  {
    label: "Revenus ads",
    value: "$2,840",
    icon: "💰",
    trend: "down",
    trendValue: "4.2%",
    trendLabel: "depuis hier",
    color: "#f59e0b",
  },
  {
    label: "Signalements",
    value: "47",
    icon: "⚠️",
    trend: "up",
    trendValue: "1.8%",
    trendLabel: "en attente",
    color: "#ef4444",
  },
];

const RECENT_SIGNALEMENTS = [
  { user: "marc_dupont", content: "Article sur l'IA", reason: "Désinformation", date: "12.03.2026 - 14:22", status: "En attente" },
  { user: "sarah_k", content: "Annonce emploi #482", reason: "Spam", date: "12.03.2026 - 11:05", status: "Résolu" },
  { user: "le_pierre", content: "Débat télétravail", reason: "Harcèlement", date: "11.03.2026 - 18:40", status: "En attente" },
  { user: "amira_b", content: "Tuto React #12", reason: "Plagiat", date: "11.03.2026 - 09:12", status: "En attente" },
  { user: "tom_web", content: "Commentaire #7821", reason: "Insultes", date: "10.03.2026 - 22:55", status: "Résolu" },
];

const ACTIVITY_DATA = [45, 72, 58, 90, 63, 88, 76, 95, 70, 84, 61, 93, 78, 55];

const NAV_MAIN: NavItem[] = [
  { label: "Dashboard", icon: "⬡", path: "/admin" },
  { label: "Utilisateurs", icon: "👥", path: "/admin/users" },
  { label: "Articles", icon: "📰", path: "/admin/articles" },
  { label: "Annonces", icon: "📢", path: "/admin/annonces" },
];

const NAV_CONTENT: NavItem[] = [
  { label: "Débats", icon: "🔥", path: "/admin/debats" },
  { label: "Commentaires", icon: "💬", path: "/admin/commentaires" },
  { label: "Signalements", icon: "⚠️", path: "/admin/signalements", badge: 47 },
  { label: "Hall of Fame", icon: "🏆", path: "/admin/hall-of-fame" },
];

const NAV_SYSTEM: NavItem[] = [
  { label: "Admins", icon: "🛡️", path: "/admin/admins" },
  { label: "Logs", icon: "📋", path: "/admin/logs" },
  { label: "Paramètres", icon: "⚙️", path: "/admin/settings" },
];

// ═══════════════════════════════════════════
// MINI CHART (SVG pur)
// ═══════════════════════════════════════════
function ActivityChart({ data }: { data: number[] }) {
  const max = Math.max(...data);
  const width = 600;
  const height = 120;
  const points = data.map((v, i) => {
    const x = (i / (data.length - 1)) * width;
    const y = height - (v / max) * height;
    return `${x},${y}`;
  });
  const polyline = points.join(" ");
  const area = `0,${height} ${polyline} ${width},${height}`;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-28" preserveAspectRatio="none">
      <defs>
        <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#6366f1" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={area} fill="url(#chartGrad)" />
      <polyline points={polyline} fill="none" stroke="#6366f1" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      {data.map((v, i) => {
        const x = (i / (data.length - 1)) * width;
        const y = height - (v / max) * height;
        return (
          <circle key={i} cx={x} cy={y} r="3.5" fill="#6366f1" stroke="#1a1a2e" strokeWidth="2" />
        );
      })}
    </svg>
  );
}

// ═══════════════════════════════════════════
// SIDEBAR
// ═══════════════════════════════════════════
function Sidebar({ active, setActive }: { active: string; setActive: (p: string) => void }) {
  return (
    <aside
      style={{
        width: 240,
        minHeight: "100vh",
        background: "#ffffff",
        borderRight: "1px solid #f0f0f5",
        display: "flex",
        flexDirection: "column",
        position: "fixed",
        top: 0,
        left: 0,
        bottom: 0,
        zIndex: 50,
        fontFamily: "'DM Sans', sans-serif",
      }}
    >
      {/* Logo */}
      <div style={{ padding: "24px 20px 20px", borderBottom: "1px solid #f0f0f5" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 34, height: 34, background: "#1a1a2e",
            borderRadius: 8, display: "flex", alignItems: "center",
            justifyContent: "center", color: "#facc15", fontWeight: 900,
            fontSize: 14, letterSpacing: -1,
          }}>AG</div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 15, color: "#1a1a2e", letterSpacing: -0.5 }}>AGORA</div>
            <div style={{
              fontSize: 10, fontWeight: 700, background: "#ef4444",
              color: "white", padding: "1px 6px", borderRadius: 4,
              letterSpacing: 1, display: "inline-block",
            }}>ADMIN</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: "16px 12px", overflowY: "auto" }}>
        <NavSection label="PRINCIPAL" items={NAV_MAIN} active={active} setActive={setActive} accentColor="#6366f1" />
        <NavSection label="CONTENU" items={NAV_CONTENT} active={active} setActive={setActive} accentColor="#ef4444" />
        <NavSection label="SYSTÈME" items={NAV_SYSTEM} active={active} setActive={setActive} accentColor="#f59e0b" />
      </nav>

      {/* User + Logout */}
      <div style={{ padding: "16px 12px", borderTop: "1px solid #f0f0f5" }}>
        <div style={{
          display: "flex", alignItems: "center", gap: 10,
          padding: "10px 12px", borderRadius: 10, marginBottom: 8,
          background: "#f8f8fc",
        }}>
          <div style={{
            width: 32, height: 32, borderRadius: "50%",
            background: "#1a1a2e", display: "flex", alignItems: "center",
            justifyContent: "center", color: "#facc15", fontWeight: 700, fontSize: 13,
          }}>A</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: "#1a1a2e" }}>agora_admin</div>
            <div style={{
              fontSize: 10, color: "white", background: "#f59e0b",
              padding: "1px 6px", borderRadius: 4, fontWeight: 700,
              display: "inline-block", letterSpacing: 0.5,
            }}>ADMIN</div>
          </div>
        </div>
        <button
          onClick={() => setActive("/admin/login")}
          style={{
            width: "100%", padding: "9px 12px", borderRadius: 8,
            border: "1px solid #f0f0f5", background: "white",
            color: "#666", fontSize: 13, fontWeight: 600,
            cursor: "pointer", display: "flex", alignItems: "center", gap: 8,
          }}
        >
          <span>🚪</span> Déconnexion
        </button>
      </div>
    </aside>
  );
}

function NavSection({
  label, items, active, setActive, accentColor,
}: {
  label: string;
  items: NavItem[];
  active: string;
  setActive: (p: string) => void;
  accentColor: string;
}) {
  return (
    <div style={{ marginBottom: 24 }}>
      <div style={{
        fontSize: 10, fontWeight: 800, color: "#aaa",
        letterSpacing: 1.5, padding: "0 8px 8px",
      }}>{label}</div>
      {items.map((item) => {
        const isActive = active === item.path;
        return (
          <button
            key={item.path}
            onClick={() => setActive(item.path)}
            style={{
              width: "100%", display: "flex", alignItems: "center",
              gap: 10, padding: "9px 12px", borderRadius: 10,
              marginBottom: 2, cursor: "pointer", textAlign: "left",
              border: "none", transition: "all 0.15s",
              background: isActive ? `${accentColor}15` : "transparent",
              color: isActive ? accentColor : "#555",
              fontWeight: isActive ? 700 : 500,
              fontSize: 13,
              borderLeft: isActive ? `3px solid ${accentColor}` : "3px solid transparent",
            }}
          >
            <span style={{ fontSize: 15 }}>{item.icon}</span>
            <span style={{ flex: 1 }}>{item.label}</span>
            {item.badge ? (
              <span style={{
                background: "#ef4444", color: "white",
                fontSize: 10, fontWeight: 800, padding: "1px 6px",
                borderRadius: 20, minWidth: 20, textAlign: "center",
              }}>{item.badge}</span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

// ═══════════════════════════════════════════
// TOPBAR
// ═══════════════════════════════════════════
function Topbar() {
  return (
    <header style={{
      height: 64, background: "white", borderBottom: "1px solid #f0f0f5",
      display: "flex", alignItems: "center", padding: "0 28px",
      gap: 16, position: "sticky", top: 0, zIndex: 40,
    }}>
      {/* Search */}
      <div style={{
        flex: 1, maxWidth: 400, display: "flex", alignItems: "center",
        gap: 10, background: "#f8f8fc", borderRadius: 10,
        padding: "8px 16px", border: "1px solid #f0f0f5",
      }}>
        <span style={{ color: "#aaa", fontSize: 14 }}>🔍</span>
        <input
          placeholder="Rechercher utilisateur, article..."
          style={{
            border: "none", background: "none", outline: "none",
            fontSize: 13, color: "#333", width: "100%",
          }}
        />
      </div>

      <div style={{ flex: 1 }} />

      {/* Notifs */}
      <div style={{ position: "relative", cursor: "pointer" }}>
        <span style={{ fontSize: 20 }}>🔔</span>
        <span style={{
          position: "absolute", top: -4, right: -4,
          background: "#ef4444", color: "white", borderRadius: "50%",
          width: 16, height: 16, fontSize: 9, fontWeight: 800,
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>3</span>
      </div>

      {/* Return to site */}
      <a
        href="/"
        target="_blank"
        rel="noreferrer"
        style={{
          fontSize: 12, fontWeight: 600, color: "#6366f1",
          textDecoration: "none", padding: "6px 14px",
          border: "1px solid #6366f1", borderRadius: 8,
        }}
      >
        ← Voir le site
      </a>

      {/* Avatar */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
        <div style={{
          width: 36, height: 36, borderRadius: "50%",
          background: "#1a1a2e", display: "flex", alignItems: "center",
          justifyContent: "center", color: "#facc15", fontWeight: 800, fontSize: 14,
        }}>A</div>
        <div>
          <div style={{ fontSize: 13, fontWeight: 700, color: "#1a1a2e" }}>agora_admin</div>
          <div style={{ fontSize: 11, color: "#aaa" }}>Admin</div>
        </div>
        <span style={{ color: "#aaa", fontSize: 12 }}>▾</span>
      </div>
    </header>
  );
}

// ═══════════════════════════════════════════
// STAT CARD
// ═══════════════════════════════════════════
function StatCardComp({ stat }: { stat: StatCard }) {
  return (
    <div style={{
      background: "white", borderRadius: 16, padding: "22px 24px",
      border: "1px solid #f0f0f5", flex: 1,
      boxShadow: "0 2px 12px rgba(0,0,0,0.04)",
    }}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 16 }}>
        <div>
          <div style={{ fontSize: 12, color: "#aaa", fontWeight: 600, marginBottom: 6, letterSpacing: 0.5 }}>
            {stat.label.toUpperCase()}
          </div>
          <div style={{ fontSize: 28, fontWeight: 800, color: "#1a1a2e", letterSpacing: -1 }}>
            {stat.value}
          </div>
        </div>
        <div style={{
          width: 44, height: 44, borderRadius: 12,
          background: `${stat.color}18`,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 20,
        }}>
          {stat.icon}
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12 }}>
        <span style={{
          color: stat.trend === "up" ? "#22c55e" : "#ef4444",
          fontWeight: 700,
        }}>
          {stat.trend === "up" ? "↑" : "↓"} {stat.trendValue}
        </span>
        <span style={{ color: "#aaa" }}>{stat.trendLabel}</span>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════
// DASHBOARD PAGE
// ═══════════════════════════════════════════
function DashboardPage() {
  return (
    <div style={{ fontFamily: "'DM Sans', sans-serif" }}>
      {/* Page title */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 26, fontWeight: 800, color: "#1a1a2e", margin: 0, letterSpacing: -0.5 }}>
          Dashboard
        </h1>
        <p style={{ fontSize: 13, color: "#aaa", margin: "4px 0 0" }}>
          Samedi 07 Mars 2026 — Bienvenue, agora_admin 👋
        </p>
      </div>

      {/* Stat Cards */}
      <div style={{ display: "flex", gap: 20, marginBottom: 28, flexWrap: "wrap" }}>
        {STATS.map((s) => <StatCardComp key={s.label} stat={s} />)}
      </div>

      {/* Charts row */}
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 20, marginBottom: 28 }}>

        {/* Activity Chart */}
        <div style={{
          background: "white", borderRadius: 16, padding: 24,
          border: "1px solid #f0f0f5", boxShadow: "0 2px 12px rgba(0,0,0,0.04)",
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
            <div>
              <div style={{ fontSize: 15, fontWeight: 800, color: "#1a1a2e" }}>Activité — 14 derniers jours</div>
              <div style={{ fontSize: 12, color: "#aaa" }}>Publications + commentaires</div>
            </div>
            <select style={{
              fontSize: 12, border: "1px solid #f0f0f5", borderRadius: 8,
              padding: "5px 10px", color: "#666", background: "#f8f8fc", cursor: "pointer",
            }}>
              <option>Mars 2026</option>
              <option>Février 2026</option>
            </select>
          </div>
          <ActivityChart data={ACTIVITY_DATA} />
        </div>

        {/* Zone breakdown */}
        <div style={{
          background: "white", borderRadius: 16, padding: 24,
          border: "1px solid #f0f0f5", boxShadow: "0 2px 12px rgba(0,0,0,0.04)",
        }}>
          <div style={{ fontSize: 15, fontWeight: 800, color: "#1a1a2e", marginBottom: 4 }}>Par zone</div>
          <div style={{ fontSize: 12, color: "#aaa", marginBottom: 20 }}>Répartition des articles</div>
          {[
            { label: "PULSE", pct: 34, color: "#ef4444" },
            { label: "SAVOIR", pct: 27, color: "#3b82f6" },
            { label: "AVIS", pct: 18, color: "#8b5cf6" },
            { label: "PLACE", pct: 12, color: "#22c55e" },
            { label: "FORUM", pct: 9, color: "#f59e0b" },
          ].map((z) => (
            <div key={z.label} style={{ marginBottom: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 6 }}>
                <span style={{ fontWeight: 700, color: "#444", letterSpacing: 0.5 }}>{z.label}</span>
                <span style={{ fontWeight: 700, color: z.color }}>{z.pct}%</span>
              </div>
              <div style={{ height: 6, background: "#f0f0f5", borderRadius: 99 }}>
                <div style={{
                  height: "100%", width: `${z.pct}%`,
                  background: z.color, borderRadius: 99,
                  transition: "width 0.6s ease",
                }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Signalements Table */}
      <div style={{
        background: "white", borderRadius: 16, padding: 24,
        border: "1px solid #f0f0f5", boxShadow: "0 2px 12px rgba(0,0,0,0.04)",
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <div>
            <div style={{ fontSize: 15, fontWeight: 800, color: "#1a1a2e" }}>Signalements récents</div>
            <div style={{ fontSize: 12, color: "#aaa" }}>À traiter en priorité</div>
          </div>
          <button style={{
            fontSize: 12, fontWeight: 700, color: "#6366f1",
            background: "#6366f115", border: "none", borderRadius: 8,
            padding: "7px 14px", cursor: "pointer",
          }}>
            Voir tout →
          </button>
        </div>

        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ borderBottom: "2px solid #f0f0f5" }}>
              {["Utilisateur", "Contenu", "Raison", "Date - Heure", "Statut", "Action"].map((h) => (
                <th key={h} style={{
                  textAlign: "left", padding: "8px 12px",
                  fontSize: 11, color: "#aaa", fontWeight: 700,
                  letterSpacing: 0.5, textTransform: "uppercase",
                }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {RECENT_SIGNALEMENTS.map((row, i) => (
              <tr key={i} style={{
                borderBottom: "1px solid #f8f8fc",
                background: i % 2 === 0 ? "white" : "#fafafa",
              }}>
                <td style={{ padding: "12px 12px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{
                      width: 28, height: 28, borderRadius: "50%",
                      background: "#1a1a2e", display: "flex", alignItems: "center",
                      justifyContent: "center", color: "#facc15", fontSize: 11, fontWeight: 800,
                    }}>
                      {row.user[0].toUpperCase()}
                    </div>
                    <span style={{ fontWeight: 600, color: "#333" }}>@{row.user}</span>
                  </div>
                </td>
                <td style={{ padding: "12px", color: "#555" }}>{row.content}</td>
                <td style={{ padding: "12px" }}>
                  <span style={{
                    background: "#fff0f0", color: "#ef4444",
                    padding: "3px 10px", borderRadius: 20,
                    fontSize: 11, fontWeight: 700,
                  }}>{row.reason}</span>
                </td>
                <td style={{ padding: "12px", color: "#aaa", fontSize: 12 }}>{row.date}</td>
                <td style={{ padding: "12px" }}>
                  <span style={{
                    background: row.status === "Résolu" ? "#f0fdf4" : "#fffbeb",
                    color: row.status === "Résolu" ? "#22c55e" : "#f59e0b",
                    padding: "3px 10px", borderRadius: 20,
                    fontSize: 11, fontWeight: 700,
                  }}>{row.status}</span>
                </td>
                <td style={{ padding: "12px" }}>
                  <div style={{ display: "flex", gap: 6 }}>
                    <button style={{
                      fontSize: 11, fontWeight: 700, padding: "4px 10px",
                      borderRadius: 6, border: "1px solid #22c55e",
                      color: "#22c55e", background: "transparent", cursor: "pointer",
                    }}>✓</button>
                    <button style={{
                      fontSize: 11, fontWeight: 700, padding: "4px 10px",
                      borderRadius: 6, border: "1px solid #ef4444",
                      color: "#ef4444", background: "transparent", cursor: "pointer",
                    }}>✕</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════
// PLACEHOLDER PAGE (pour les autres routes)
// ═══════════════════════════════════════════
function PlaceholderPage({ path }: { path: string }) {
  const labels: Record<string, string> = {
    "/admin/users": "👥 Gestion des utilisateurs",
    "/admin/articles": "📰 Gestion des articles",
    "/admin/annonces": "📢 Gestion des annonces",
    "/admin/debats": "🔥 Gestion des débats",
    "/admin/commentaires": "💬 Gestion des commentaires",
    "/admin/signalements": "⚠️ Signalements",
    "/admin/hall-of-fame": "🏆 Hall of Fame",
    "/admin/admins": "🛡️ Gestion des admins",
    "/admin/logs": "📋 Logs d'activité",
    "/admin/settings": "⚙️ Paramètres",
  };

  return (
    <div style={{
      display: "flex", flexDirection: "column", alignItems: "center",
      justifyContent: "center", height: "60vh",
      fontFamily: "'DM Sans', sans-serif",
    }}>
      <div style={{ fontSize: 48, marginBottom: 16 }}>🔧</div>
      <h2 style={{ fontSize: 22, fontWeight: 800, color: "#1a1a2e", margin: "0 0 8px" }}>
        {labels[path] ?? path}
      </h2>
      <p style={{ color: "#aaa", fontSize: 14 }}>
        Cette section sera complétée par l'agent IA.
      </p>
    </div>
  );
}

// ═══════════════════════════════════════════
// ROOT LAYOUT
// ═══════════════════════════════════════════
export default function AdminDashboard() {
  const [activePath, setActivePath] = useState("/admin");

  return (
    <div style={{
      display: "flex", minHeight: "100vh",
      background: "#f8f8fc",
      fontFamily: "'DM Sans', sans-serif",
    }}>
      {/* Google Fonts */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #e0e0e8; border-radius: 99px; }
        button:hover { opacity: 0.85; }
      `}</style>

      {/* Sidebar */}
      <Sidebar active={activePath} setActive={setActivePath} />

      {/* Main */}
      <div style={{ marginLeft: 240, flex: 1, display: "flex", flexDirection: "column" }}>
        <Topbar />
        <main style={{ flex: 1, padding: "28px 32px" }}>
          {activePath === "/admin" ? (
            <DashboardPage />
          ) : (
            <PlaceholderPage path={activePath} />
          )}
        </main>
      </div>
    </div>
  );
}