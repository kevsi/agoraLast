import StatCard from '../components/StatCard';
import ActivityChart from '../components/ActivityChart';
import { STATS, RECENT_SIGNALEMENTS, ACTIVITY_DATA, ZONE_DATA } from '../data/mock';

export default function Dashboard() {
  const today = new Date();
  const dateStr = today.toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div style={{ fontFamily: "'DM Sans', sans-serif" }}>
      {/* Page title */}
      <div style={{ marginBottom: 28 }}>
        <h1
          style={{
            fontSize: 26,
            fontWeight: 800,
            color: '#1a1a2e',
            margin: 0,
            letterSpacing: -0.5,
          }}
        >
          Dashboard
        </h1>
        <p style={{ fontSize: 13, color: '#aaa', margin: '4px 0 0' }}>
          {dateStr} — Bienvenue, agora_admin 👋
        </p>
      </div>

      {/* Stat Cards */}
      <div
        style={{
          display: 'flex',
          gap: 20,
          marginBottom: 28,
          flexWrap: 'wrap',
        }}
      >
        {STATS.map((s) => (
          <StatCard key={s.label} stat={s} />
        ))}
      </div>

      {/* Charts row */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '2fr 1fr',
          gap: 20,
          marginBottom: 28,
        }}
      >
        {/* Activity Chart */}
        <div
          style={{
            background: 'white',
            borderRadius: 16,
            padding: 24,
            border: '1px solid #f0f0f5',
            boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 20,
            }}
          >
            <div>
              <div style={{ fontSize: 15, fontWeight: 800, color: '#1a1a2e' }}>
                Activité — 14 derniers jours
              </div>
              <div style={{ fontSize: 12, color: '#aaa' }}>
                Publications + commentaires
              </div>
            </div>
            <select
              style={{
                fontSize: 12,
                border: '1px solid #f0f0f5',
                borderRadius: 8,
                padding: '5px 10px',
                color: '#666',
                background: '#f8f8fc',
                cursor: 'pointer',
              }}
            >
              <option>Mars 2026</option>
              <option>Février 2026</option>
            </select>
          </div>
          <ActivityChart data={ACTIVITY_DATA} />
        </div>

        {/* Zone breakdown */}
        <div
          style={{
            background: 'white',
            borderRadius: 16,
            padding: 24,
            border: '1px solid #f0f0f5',
            boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
          }}
        >
          <div style={{ fontSize: 15, fontWeight: 800, color: '#1a1a2e', marginBottom: 4 }}>
            Par zone
          </div>
          <div style={{ fontSize: 12, color: '#aaa', marginBottom: 20 }}>
            Répartition des articles
          </div>
          {ZONE_DATA.map((z) => (
            <div key={z.label} style={{ marginBottom: 14 }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: 12,
                  marginBottom: 6,
                }}
              >
                <span style={{ fontWeight: 700, color: '#444', letterSpacing: 0.5 }}>
                  {z.label}
                </span>
                <span style={{ fontWeight: 700, color: z.color }}>{z.percentage}%</span>
              </div>
              <div style={{ height: 6, background: '#f0f0f5', borderRadius: 99 }}>
                <div
                  style={{
                    height: '100%',
                    width: `${z.percentage}%`,
                    background: z.color,
                    borderRadius: 99,
                    transition: 'width 0.6s ease',
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Signalements Table */}
      <div
        style={{
          background: 'white',
          borderRadius: 16,
          padding: 24,
          border: '1px solid #f0f0f5',
          boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 20,
          }}
        >
          <div>
            <div style={{ fontSize: 15, fontWeight: 800, color: '#1a1a2e' }}>
              Signalements récents
            </div>
            <div style={{ fontSize: 12, color: '#aaa' }}>À traiter en priorité</div>
          </div>
          <button
            style={{
              fontSize: 12,
              fontWeight: 700,
              color: '#6366f1',
              background: '#6366f115',
              border: 'none',
              borderRadius: 8,
              padding: '7px 14px',
              cursor: 'pointer',
            }}
          >
            Voir tout →
          </button>
        </div>

        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ borderBottom: '2px solid #f0f0f5' }}>
              {['Utilisateur', 'Contenu', 'Raison', 'Date - Heure', 'Statut', 'Action'].map(
                (h) => (
                  <th
                    key={h}
                    style={{
                      textAlign: 'left',
                      padding: '8px 12px',
                      fontSize: 11,
                      color: '#aaa',
                      fontWeight: 700,
                      letterSpacing: 0.5,
                      textTransform: 'uppercase',
                    }}
                  >
                    {h}
                  </th>
                )
              )}
            </tr>
          </thead>
          <tbody>
            {RECENT_SIGNALEMENTS.map((row, i) => (
              <tr
                key={row.id}
                style={{
                  borderBottom: '1px solid #f8f8fc',
                  background: i % 2 === 0 ? 'white' : '#fafafa',
                }}
              >
                <td style={{ padding: '12px 12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: '50%',
                        background: '#1a1a2e',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#facc15',
                        fontSize: 11,
                        fontWeight: 800,
                      }}
                    >
                      {row.user[0].toUpperCase()}
                    </div>
                    <span style={{ fontWeight: 600, color: '#333' }}>@{row.user}</span>
                  </div>
                </td>
                <td style={{ padding: '12px', color: '#555' }}>{row.content}</td>
                <td style={{ padding: '12px' }}>
                  <span
                    style={{
                      background: '#fff0f0',
                      color: '#ef4444',
                      padding: '3px 10px',
                      borderRadius: 20,
                      fontSize: 11,
                      fontWeight: 700,
                    }}
                  >
                    {row.reason}
                  </span>
                </td>
                <td style={{ padding: '12px', color: '#aaa', fontSize: 12 }}>{row.date}</td>
                <td style={{ padding: '12px' }}>
                  <span
                    style={{
                      background: row.status === 'resolved' ? '#f0fdf4' : '#fffbeb',
                      color: row.status === 'resolved' ? '#22c55e' : '#f59e0b',
                      padding: '3px 10px',
                      borderRadius: 20,
                      fontSize: 11,
                      fontWeight: 700,
                    }}
                  >
                    {row.status === 'resolved' ? 'Résolu' : 'En attente'}
                  </span>
                </td>
                <td style={{ padding: '12px' }}>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      style={{
                        fontSize: 11,
                        fontWeight: 700,
                        padding: '4px 10px',
                        borderRadius: 6,
                        border: '1px solid #22c55e',
                        color: '#22c55e',
                        background: 'transparent',
                        cursor: 'pointer',
                      }}
                    >
                      ✓
                    </button>
                    <button
                      style={{
                        fontSize: 11,
                        fontWeight: 700,
                        padding: '4px 10px',
                        borderRadius: 6,
                        border: '1px solid #ef4444',
                        color: '#ef4444',
                        background: 'transparent',
                        cursor: 'pointer',
                      }}
                    >
                      ✕
                    </button>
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
