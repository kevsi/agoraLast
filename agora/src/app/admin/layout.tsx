import { ReactNode } from 'react';
import AdminSidebar from '@/src/components/admin/AdminSidebar';

export const metadata = {
  title: 'Admin - AGORA',
  description: 'Panel d\'administration AGORA',
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr">
      <head>
        <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
        <style>
          {`
            * {
              font-family: 'DM Sans', sans-serif;
            }
          `}
        </style>
      </head>
      <body style={{ margin: 0, padding: 0, backgroundColor: '#f8f8fc' }}>
        <div style={{ display: 'flex', minHeight: '100vh' }}>
          {/* Sidebar */}
          <AdminSidebar />
          
          {/* Main content */}
          <div style={{ marginLeft: '240px', flex: 1, display: 'flex', flexDirection: 'column' }}>
            {/* Topbar will be added here */}
            <header
              style={{
                height: '64px',
                background: 'white',
                borderBottom: '1px solid #f0f0f5',
                display: 'flex',
                alignItems: 'center',
                padding: '0 28px',
                gap: '16px',
                position: 'sticky',
                top: 0,
                zIndex: 40,
              }}
            >
              {/* Search */}
              <div
                style={{
                  flex: 1,
                  maxWidth: '400px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  background: '#f8f8fc',
                  borderRadius: '10px',
                  padding: '8px 16px',
                  border: '1px solid #f0f0f5',
                }}
              >
                <span style={{ color: '#aaa', fontSize: '14px' }}>🔍</span>
                <input
                  placeholder="Rechercher..."
                  style={{
                    border: 'none',
                    background: 'none',
                    outline: 'none',
                    fontSize: '13px',
                    color: '#333',
                    width: '100%',
                  }}
                />
              </div>

              <div style={{ flex: 1 }} />

              {/* Notifications */}
              <div style={{ position: 'relative', cursor: 'pointer' }}>
                <span style={{ fontSize: '20px' }}>🔔</span>
                <span
                  style={{
                    position: 'absolute',
                    top: '-4px',
                    right: '-4px',
                    background: '#ef4444',
                    color: 'white',
                    borderRadius: '50%',
                    width: '16px',
                    height: '16px',
                    fontSize: '9px',
                    fontWeight: 800,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  3
                </span>
              </div>

              {/* View site button */}
              <a
                href="http://localhost:3000"
                target="_blank"
                rel="noreferrer"
                style={{
                  fontSize: '12px',
                  fontWeight: 600,
                  color: '#6366f1',
                  textDecoration: 'none',
                  padding: '6px 14px',
                  border: '1px solid #6366f1',
                  borderRadius: '8px',
                }}
              >
                ← Voir le site
              </a>

              {/* User avatar */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                <div
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '50%',
                    background: '#1a1a2e',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#facc15',
                    fontWeight: 800,
                    fontSize: '14px',
                  }}
                >
                  A
                </div>
                <div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#1a1a2e' }}>agora_admin</div>
                  <div style={{ fontSize: '11px', color: '#aaa' }}>Admin</div>
                </div>
              </div>
            </header>

            {/* Page content */}
            <main
              style={{
                flex: 1,
                padding: '28px 32px',
                overflowY: 'auto',
              }}
            >
              {children}
            </main>
          </div>
        </div>
      </body>
    </html>
  );
}
