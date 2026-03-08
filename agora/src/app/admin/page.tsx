'use client';

import AdminStatCard from '@/src/components/admin/AdminStatCard';
import AdminTable from '@/src/components/admin/AdminTable';
import AdminBadge from '@/src/components/admin/AdminBadge';

const STATS = [
  {
    label: 'Utilisateurs',
    value: '12,847',
    icon: '👥',
    trend: 'up' as const,
    trendValue: '8.5%',
    trendLabel: 'depuis hier',
    color: '#6366f1',
  },
  {
    label: 'Articles publiés',
    value: '3,294',
    icon: '📰',
    trend: 'up' as const,
    trendValue: '1.3%',
    trendLabel: 'cette semaine',
    color: '#22c55e',
  },
  {
    label: 'Revenus ads',
    value: '$2,840',
    icon: '💰',
    trend: 'down' as const,
    trendValue: '4.2%',
    trendLabel: 'depuis hier',
    color: '#f59e0b',
  },
  {
    label: 'Signalements',
    value: '47',
    icon: '⚠️',
    trend: 'up' as const,
    trendValue: '1.8%',
    trendLabel: 'en attente',
    color: '#ef4444',
  },
];

const RECENT_SIGNALEMENTS = [
  { id: 1, user: 'marc_dupont', content: 'Article sur l\'IA', reason: 'Désinformation', date: '12.03.2026 - 14:22', status: 'pending' },
  { id: 2, user: 'sarah_k', content: 'Annonce emploi #482', reason: 'Spam', date: '12.03.2026 - 11:05', status: 'resolved' },
  { id: 3, user: 'le_pierre', content: 'Débat télétravail', reason: 'Harcèlement', date: '11.03.2026 - 18:40', status: 'pending' },
  { id: 4, user: 'amira_b', content: 'Tuto React #12', reason: 'Plagiat', date: '11.03.2026 - 09:12', status: 'pending' },
];

const ACTIVITY_DATA = [45, 72, 58, 90, 63, 88, 76, 95, 70, 84, 61, 93, 78, 55];

function ActivityChart({ data }: { data: number[] }) {
  const maxValue = Math.max(...data);
  const width = 100 / data.length;

  return (
    <svg
      style={{
        width: '100%',
        height: '200px',
        display: 'block',
      }}
      viewBox={`0 0 ${data.length * 30} 200`}
      preserveAspectRatio="none"
    >
      {/* Grid lines */}
      {[0, 25, 50, 75, 100].map((y) => (
        <line key={`grid-${y}`} x1="0" y1={200 - (y / 100) * 180} x2={data.length * 30} y2={200 - (y / 100) * 180} stroke="#f0f0f5" strokeWidth="1" />
      ))}

      {/* Area fill */}
      <defs>
        <linearGradient id="gradArea" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#6366f1" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Path */}
      <polyline
        points={data.map((v, i) => `${i * 30 + 15},${200 - (v / maxValue) * 180}`).join(' ')}
        fill="url(#gradArea)"
        stroke="#6366f1"
        strokeWidth="2"
        vectorEffect="non-scaling-stroke"
      />

      {/* Points */}
      {data.map((v, i) => (
        <circle key={`point-${i}`} cx={i * 30 + 15} cy={200 - (v / maxValue) * 180} r="3" fill="#6366f1" />
      ))}
    </svg>
  );
}

export default function AdminDashboard() {
  return (
    <div>
      {/* Page header */}
      <div style={{ marginBottom: '28px' }}>
        <h1 style={{ fontSize: '26px', fontWeight: 800, color: '#1a1a2e', margin: '0 0 4px' }}>
          Dashboard
        </h1>
        <p style={{ fontSize: '13px', color: '#9ca3af', margin: 0 }}>
          Aperçu général de la plateforme — {new Date().toLocaleDateString('fr-FR')}
        </p>
      </div>

      {/* Stats cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '20px',
          marginBottom: '28px',
        }}
      >
        {STATS.map((stat) => (
          <AdminStatCard key={stat.label} {...stat} />
        ))}
      </div>

      {/* Charts row */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '2fr 1fr',
          gap: '20px',
          marginBottom: '28px',
        }}
      >
        {/* Activity chart */}
        <div
          style={{
            background: 'white',
            border: '1px solid #f0f0f5',
            borderRadius: '16px',
            padding: '20px 24px',
            boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
          }}
        >
          <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#1a1a2e', margin: '0 0 16px' }}>
            Activité
          </h3>
          <ActivityChart data={ACTIVITY_DATA} />
        </div>

        {/* Zone distribution */}
        <div
          style={{
            background: 'white',
            border: '1px solid #f0f0f5',
            borderRadius: '16px',
            padding: '20px 24px',
            boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
          }}
        >
          <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#1a1a2e', margin: '0 0 16px' }}>
            Zones
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {[
              { label: 'PULSE', percentage: 28, color: '#ef4444' },
              { label: 'SAVOIR', percentage: 24, color: '#3b82f6' },
              { label: 'AVIS', percentage: 18, color: '#f59e0b' },
              { label: 'PLACE', percentage: 18, color: '#22c55e' },
            ].map((zone) => (
              <div key={zone.label}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                  <span style={{ fontSize: '12px', fontWeight: 600, color: '#1a1a2e' }}>{zone.label}</span>
                  <span style={{ fontSize: '12px', fontWeight: 700, color: zone.color }}>
                    {zone.percentage}%
                  </span>
                </div>
                <div
                  style={{
                    height: '6px',
                    background: '#f0f0f5',
                    borderRadius: '3px',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      height: '100%',
                      background: zone.color,
                      width: `${zone.percentage}%`,
                      transition: 'width 300ms',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent signalements */}
      <div>
        <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#1a1a2e', margin: '0 0 16px' }}>
          Signalements récents
        </h3>
        <AdminTable
          columns={[
            { key: 'user', label: 'Utilisateur', width: '120px' },
            {
              key: 'content',
              label: 'Contenu signalé',
              render: (val) => <span style={{ color: '#374151', fontSize: '13px' }}>{val}</span>,
            },
            {
              key: 'reason',
              label: 'Motif',
              render: (val) => (
                <AdminBadge
                  type="orange"
                  label={val}
                  size="sm"
                />
              ),
            },
            { key: 'date', label: 'Date', width: '160px' },
            {
              key: 'status',
              label: 'Statut',
              width: '100px',
              render: (val) => (
                <AdminBadge
                  type={val === 'pending' ? 'orange' : 'green'}
                  label={val === 'pending' ? 'En attente' : 'Résolu'}
                  size="sm"
                />
              ),
            },
          ]}
          data={RECENT_SIGNALEMENTS}
        />
      </div>
    </div>
  );
}
