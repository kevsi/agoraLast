export default function Topbar() {
  return (
    <header
      style={{
        height: 64,
        background: 'white',
        borderBottom: '1px solid #f0f0f5',
        display: 'flex',
        alignItems: 'center',
        padding: '0 28px',
        gap: 16,
        position: 'sticky',
        top: 0,
        zIndex: 40,
      }}
    >
      {/* Search */}
      <div
        style={{
          flex: 1,
          maxWidth: 400,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          background: '#f8f8fc',
          borderRadius: 10,
          padding: '8px 16px',
          border: '1px solid #f0f0f5',
        }}
      >
        <span style={{ color: '#aaa', fontSize: 14 }}>🔍</span>
        <input
          placeholder="Rechercher utilisateur, article..."
          style={{
            border: 'none',
            background: 'none',
            outline: 'none',
            fontSize: 13,
            color: '#333',
            width: '100%',
          }}
        />
      </div>

      <div style={{ flex: 1 }} />

      {/* Notifs */}
      <div style={{ position: 'relative', cursor: 'pointer' }}>
        <span style={{ fontSize: 20 }}>🔔</span>
        <span
          style={{
            position: 'absolute',
            top: -4,
            right: -4,
            background: '#ef4444',
            color: 'white',
            borderRadius: '50%',
            width: 16,
            height: 16,
            fontSize: 9,
            fontWeight: 800,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          3
        </span>
      </div>

      {/* Return to site */}
      <a
        href="http://localhost:3000"
        target="_blank"
        rel="noreferrer"
        style={{
          fontSize: 12,
          fontWeight: 600,
          color: '#6366f1',
          textDecoration: 'none',
          padding: '6px 14px',
          border: '1px solid #6366f1',
          borderRadius: 8,
        }}
      >
        ← Voir le site
      </a>

      {/* Avatar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: '50%',
            background: '#1a1a2e',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#facc15',
            fontWeight: 800,
            fontSize: 14,
          }}
        >
          A
        </div>
        <div>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#1a1a2e' }}>agora_admin</div>
          <div style={{ fontSize: 11, color: '#aaa' }}>Admin</div>
        </div>
        <span style={{ color: '#aaa', fontSize: 12 }}>▾</span>
      </div>
    </header>
  );
}
