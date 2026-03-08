import type { NavItem } from '../types';

const NAV_MAIN: NavItem[] = [
  { label: 'Dashboard', icon: '⬡', path: '/admin' },
  { label: 'Utilisateurs', icon: '👥', path: '/admin/users' },
  { label: 'Articles', icon: '📰', path: '/admin/articles' },
  { label: 'Annonces', icon: '📢', path: '/admin/annonces' },
];

const NAV_CONTENT: NavItem[] = [
  { label: 'Débats', icon: '🔥', path: '/admin/debats' },
  { label: 'Commentaires', icon: '💬', path: '/admin/commentaires' },
  { label: 'Signalements', icon: '⚠️', path: '/admin/signalements', badge: 47 },
  { label: 'Hall of Fame', icon: '🏆', path: '/admin/hall-of-fame' },
];

const NAV_SYSTEM: NavItem[] = [
  { label: 'Admins', icon: '🛡️', path: '/admin/admins' },
  { label: 'Logs', icon: '📋', path: '/admin/logs' },
  { label: 'Paramètres', icon: '⚙️', path: '/admin/settings' },
];

interface NavSectionProps {
  label: string;
  items: NavItem[];
  active: string;
  setActive: (path: string) => void;
  accentColor: string;
}

function NavSection({ label, items, active, setActive, accentColor }: NavSectionProps) {
  return (
    <div style={{ marginBottom: 24 }}>
      <div
        style={{
          fontSize: 10,
          fontWeight: 800,
          color: '#aaa',
          letterSpacing: 1.5,
          padding: '0 8px 8px',
        }}
      >
        {label}
      </div>
      {items.map((item) => {
        const isActive = active === item.path;
        return (
          <button
            key={item.path}
            onClick={() => setActive(item.path)}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '9px 12px',
              borderRadius: 10,
              marginBottom: 2,
              cursor: 'pointer',
              textAlign: 'left',
              border: 'none',
              transition: 'all 0.15s',
              background: isActive ? `${accentColor}15` : 'transparent',
              color: isActive ? accentColor : '#555',
              fontWeight: isActive ? 700 : 500,
              fontSize: 13,
              borderLeft: isActive ? `3px solid ${accentColor}` : '3px solid transparent',
            }}
          >
            <span style={{ fontSize: 15 }}>{item.icon}</span>
            <span style={{ flex: 1 }}>{item.label}</span>
            {item.badge ? (
              <span
                style={{
                  background: '#ef4444',
                  color: 'white',
                  fontSize: 10,
                  fontWeight: 800,
                  padding: '1px 6px',
                  borderRadius: 20,
                  minWidth: 20,
                  textAlign: 'center',
                }}
              >
                {item.badge}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

interface SidebarProps {
  active: string;
  setActive: (path: string) => void;
}

export default function Sidebar({ active, setActive }: SidebarProps) {
  return (
    <aside
      style={{
        width: 240,
        minHeight: '100vh',
        background: '#ffffff',
        borderRight: '1px solid #f0f0f5',
        display: 'flex',
        flexDirection: 'column',
        position: 'fixed',
        top: 0,
        left: 0,
        bottom: 0,
        zIndex: 50,
        fontFamily: "'DM Sans', sans-serif",
      }}
    >
      {/* Logo */}
      <div style={{ padding: '24px 20px 20px', borderBottom: '1px solid #f0f0f5' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 34,
              height: 34,
              background: '#1a1a2e',
              borderRadius: 8,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#facc15',
              fontWeight: 900,
              fontSize: 14,
              letterSpacing: -1,
            }}
          >
            AG
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 15, color: '#1a1a2e', letterSpacing: -0.5 }}>
              AGORA
            </div>
            <div
              style={{
                fontSize: 10,
                fontWeight: 700,
                background: '#ef4444',
                color: 'white',
                padding: '1px 6px',
                borderRadius: 4,
                letterSpacing: 1,
                display: 'inline-block',
              }}
            >
              ADMIN
            </div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '16px 12px', overflowY: 'auto' }}>
        <NavSection label="PRINCIPAL" items={NAV_MAIN} active={active} setActive={setActive} accentColor="#6366f1" />
        <NavSection label="CONTENU" items={NAV_CONTENT} active={active} setActive={setActive} accentColor="#ef4444" />
        <NavSection label="SYSTÈME" items={NAV_SYSTEM} active={active} setActive={setActive} accentColor="#f59e0b" />
      </nav>

      {/* User + Logout */}
      <div style={{ padding: '16px 12px', borderTop: '1px solid #f0f0f5' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '10px 12px',
            borderRadius: 10,
            marginBottom: 8,
            background: '#f8f8fc',
          }}
        >
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: '50%',
              background: '#1a1a2e',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#facc15',
              fontWeight: 700,
              fontSize: 13,
            }}
          >
            A
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#1a1a2e' }}>agora_admin</div>
            <div
              style={{
                fontSize: 10,
                color: 'white',
                background: '#f59e0b',
                padding: '1px 6px',
                borderRadius: 4,
                fontWeight: 700,
                display: 'inline-block',
                letterSpacing: 0.5,
              }}
            >
              ADMIN
            </div>
          </div>
        </div>
        <button
          onClick={() => {
            localStorage.removeItem('admin_token');
            window.location.href = '/login';
          }}
          style={{
            width: '100%',
            padding: '9px 12px',
            borderRadius: 8,
            border: '1px solid #f0f0f5',
            background: 'white',
            color: '#666',
            fontSize: 13,
            fontWeight: 600,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <span>🚪</span> Déconnexion
        </button>
      </div>
    </aside>
  );
}
