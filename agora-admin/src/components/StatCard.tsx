import type { StatCard as StatCardType } from '../types';

interface StatCardProps {
  stat: StatCardType;
}

export default function StatCard({ stat }: StatCardProps) {
  return (
    <div
      style={{
        background: 'white',
        borderRadius: 16,
        padding: '22px 24px',
        border: '1px solid #f0f0f5',
        flex: 1,
        boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          marginBottom: 16,
        }}
      >
        <div>
          <div
            style={{
              fontSize: 12,
              color: '#aaa',
              fontWeight: 600,
              marginBottom: 6,
              letterSpacing: 0.5,
            }}
          >
            {stat.label.toUpperCase()}
          </div>
          <div
            style={{
              fontSize: 28,
              fontWeight: 800,
              color: '#1a1a2e',
              letterSpacing: -1,
            }}
          >
            {stat.value}
          </div>
        </div>
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: 12,
            background: `${stat.color}18`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 20,
          }}
        >
          {stat.icon}
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12 }}>
        <span
          style={{
            color: stat.trend === 'up' ? '#22c55e' : '#ef4444',
            fontWeight: 700,
          }}
        >
          {stat.trend === 'up' ? '↑' : '↓'} {stat.trendValue}
        </span>
        <span style={{ color: '#aaa' }}>{stat.trendLabel}</span>
      </div>
    </div>
  );
}
