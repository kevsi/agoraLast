'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

interface NavItem {
  label: string;
  icon: string;
  path: string;
  badge?: number;
}

const NAV_MAIN: NavItem[] = [
  { label: 'Dashboard', icon: '⬡', path: '/admin' },
  { label: 'Utilisateurs', icon: '👥', path: '/admin/users' },
  { label: 'Articles', icon: '📰', path: '/admin/articles' },
  { label: 'Annonces', icon: '📢', path: '/admin/annonces' },
];

const NAV_CONTENT: NavItem[] = [
  { label: 'Débats', icon: '🔥', path: '/admin/debates' },
  { label: 'Commentaires', icon: '💬', path: '/admin/comments' },
  { label: 'Signalements', icon: '⚠️', path: '/admin/signalements', badge: 47 },
  { label: 'Hall of Fame', icon: '🏆', path: '/admin/hall-of-fame' },
];

const NAV_SYSTEM: NavItem[] = [
  { label: 'Admins', icon: '🛡️', path: '/admin/admins' },
  { label: 'Logs', icon: '📋', path: '/admin/logs' },
  { label: 'Paramètres', icon: '⚙️', path: '/admin/settings' },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const [hoveredPath, setHoveredPath] = useState<string | null>(null);

  const isActive = (path: string) => pathname === path || pathname.startsWith(path + '/');

  return (
    <aside
      style={{
        position: 'fixed',
        left: 0,
        top: 0,
        width: '240px',
        height: '100vh',
        background: 'white',
        borderRight: '1px solid #f0f0f5',
        display: 'flex',
        flexDirection: 'column',
        zIndex: 50,
      }}
    >
      {/* Logo */}
      <div
        style={{
          padding: '24px 20px',
          borderBottom: '1px solid #f0f0f5',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
        }}
      >
        <div
          style={{
            width: '32px',
            height: '32px',
            background: '#1a1a2e',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#facc15',
            fontWeight: 800,
            fontSize: '16px',
          }}
        >
          A
        </div>
        <div>
          <div style={{ fontSize: '13px', fontWeight: 800, color: '#1a1a2e' }}>AGORA</div>
          <div
            style={{
              fontSize: '9px',
              fontWeight: 700,
              background: '#fee2e2',
              color: '#dc2626',
              padding: '2px 8px',
              borderRadius: '4px',
              display: 'inline-block',
              marginTop: '2px',
            }}
          >
            ADMIN
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav style={{ flex: 1, overflowY: 'auto', padding: '8px 12px' }}>
        <NavSection items={NAV_MAIN} title="CONTENU" pathname={pathname} hoveredPath={hoveredPath} setHoveredPath={setHoveredPath} />
        <NavSection items={NAV_CONTENT} title="MODÉRATION" pathname={pathname} hoveredPath={hoveredPath} setHoveredPath={setHoveredPath} />
        <NavSection items={NAV_SYSTEM} title="SYSTÈME" pathname={pathname} hoveredPath={hoveredPath} setHoveredPath={setHoveredPath} />
      </nav>

      {/* User section */}
      <div
        style={{
          borderTop: '1px solid #f0f0f5',
          padding: '16px 12px',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
          }}
        >
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              background: '#1a1a2e',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#facc15',
              fontWeight: 700,
              fontSize: '13px',
            }}
          >
            A
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '12px', fontWeight: 700, color: '#1a1a2e' }}>agora_admin</div>
            <div
              style={{
                fontSize: '9px',
                fontWeight: 700,
                background: '#fee2e2',
                color: '#dc2626',
                padding: '1px 6px',
                borderRadius: '3px',
                display: 'inline-block',
                marginTop: '2px',
              }}
            >
              ADMIN
            </div>
          </div>
        </div>

        <button
          onClick={() => {
            localStorage.removeItem('admin_token');
            window.location.href = '/admin/login';
          }}
          style={{
            width: '100%',
            padding: '9px 12px',
            borderRadius: '8px',
            border: '1px solid #f0f0f5',
            background: 'white',
            color: '#666',
            fontSize: '12px',
            fontWeight: 600,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            transition: 'all 150ms',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = '#f5f5fa';
            e.currentTarget.style.borderColor = '#f0f0f5';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'white';
          }}
        >
          <span>🚪</span> Déconnexion
        </button>

        <a
          href="http://localhost:3000"
          target="_blank"
          rel="noreferrer"
          style={{
            fontSize: '11px',
            color: '#aaa',
            textDecoration: 'none',
            textAlign: 'center',
            marginTop: '4px',
          }}
        >
          ← Retour au site
        </a>
      </div>
    </aside>
  );
}

function NavSection({
  items,
  title,
  pathname,
  hoveredPath,
  setHoveredPath,
}: {
  items: NavItem[];
  title: string;
  pathname: string;
  hoveredPath: string | null;
  setHoveredPath: (path: string | null) => void;
}) {
  return (
    <div style={{ marginBottom: '24px' }}>
      <div
        style={{
          fontSize: '10px',
          fontWeight: 800,
          color: '#aaa',
          letterSpacing: '1.5px',
          padding: '0 8px 8px',
          textTransform: 'uppercase',
        }}
      >
        {title}
      </div>

      {items.map((item) => {
        const isActive = pathname === item.path || pathname.startsWith(item.path + '/');
        const accentColor = '#6366f1';

        return (
          <Link key={item.path} href={item.path}>
            <div
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '9px 12px',
                borderRadius: '10px',
                marginBottom: '2px',
                cursor: 'pointer',
                textDecoration: 'none',
                border: 'none',
                transition: 'all 150ms',
                background: isActive ? `${accentColor}15` : hoveredPath === item.path ? '#f5f5fa' : 'transparent',
                color: isActive ? accentColor : hoveredPath === item.path ? '#1a1a2e' : '#555',
                fontWeight: isActive ? 700 : 500,
                fontSize: '13px',
                borderLeft: `3px solid ${isActive ? accentColor : 'transparent'}`,
              }}
              onMouseEnter={() => setHoveredPath(item.path)}
              onMouseLeave={() => setHoveredPath(null)}
            >
              <span style={{ fontSize: '15px' }}>{item.icon}</span>
              <span style={{ flex: 1 }}>{item.label}</span>
              {item.badge ? (
                <span
                  style={{
                    background: '#ef4444',
                    color: 'white',
                    fontSize: '10px',
                    fontWeight: 800,
                    padding: '1px 6px',
                    borderRadius: '99px',
                    minWidth: '20px',
                    textAlign: 'center',
                  }}
                >
                  {item.badge}
                </span>
              ) : null}
            </div>
          </Link>
        );
      })}
    </div>
  );
}
