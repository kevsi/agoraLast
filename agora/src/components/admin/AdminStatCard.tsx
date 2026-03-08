'use client';

interface AdminStatCardProps {
  label: string;
  value: string;
  icon: string;
  trend: 'up' | 'down';
  trendValue: string;
  trendLabel: string;
  color: string;
}

export default function AdminStatCard({
  label,
  value,
  icon,
  trend,
  trendValue,
  trendLabel,
  color,
}: AdminStatCardProps) {
  const trendColor = trend === 'up' ? '#22c55e' : '#ef4444';
  const trendArrow = trend === 'up' ? '↑' : '↓';

  return (
    <div
      style={{
        background: 'white',
        border: '1px solid #f0f0f5',
        borderRadius: '16px',
        padding: '22px 24px',
        boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
        }}
      >
        <div>
          <div
            style={{
              fontSize: '11px',
              fontWeight: 700,
              color: '#9ca3af',
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
              marginBottom: '8px',
            }}
          >
            {label}
          </div>
          <div
            style={{
              fontSize: '28px',
              fontWeight: 800,
              color: '#1a1a2e',
              marginBottom: '12px',
            }}
          >
            {value}
          </div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <span
              style={{
                color: trendColor,
                fontWeight: 700,
                fontSize: '12px',
              }}
            >
              {trendArrow} {trendValue}
            </span>
            <span
              style={{
                color: '#9ca3af',
                fontSize: '12px',
              }}
            >
              {trendLabel}
            </span>
          </div>
        </div>

        {/* Icon */}
        <div
          style={{
            width: '44px',
            height: '44px',
            borderRadius: '12px',
            background: `${color}15`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '22px',
          }}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}
