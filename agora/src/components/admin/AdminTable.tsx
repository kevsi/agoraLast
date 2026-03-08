'use client';

import { ReactNode } from 'react';

interface Column {
  key: string;
  label: string;
  width?: string;
  align?: 'left' | 'center' | 'right';
  render?: (value: any, row: any) => ReactNode;
}

interface AdminTableProps {
  columns: Column[];
  data: any[];
  loading?: boolean;
  empty?: boolean;
  emptyMessage?: string;
}

export default function AdminTable({
  columns,
  data,
  loading = false,
  empty = false,
  emptyMessage = 'Aucune donnée',
}: AdminTableProps) {
  if (loading) {
    return (
      <div
        style={{
          background: 'white',
          borderRadius: '16px',
          border: '1px solid #f0f0f5',
          overflow: 'hidden',
          boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
        }}
      >
        {/* Skeleton loading */}
        {[1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            style={{
              display: 'flex',
              padding: '16px 20px',
              borderBottom: '1px solid #f0f0f5',
              gap: '16px',
            }}
          >
            {columns.map((col) => (
              <div
                key={col.key}
                style={{
                  flex: 1,
                  height: '16px',
                  background: '#f0f0f5',
                  borderRadius: '4px',
                  animation: 'shimmer 1.5s infinite',
                }}
              />
            ))}
          </div>
        ))}
        <style>
          {`
            @keyframes shimmer {
              0% { opacity: 0.6; }
              50% { opacity: 1; }
              100% { opacity: 0.6; }
            }
          `}
        </style>
      </div>
    );
  }

  if (empty || data.length === 0) {
    return (
      <div
        style={{
          background: 'white',
          borderRadius: '16px',
          border: '1px solid #f0f0f5',
          padding: '48px 24px',
          textAlign: 'center',
          boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
        }}
      >
        <div style={{ fontSize: '48px', marginBottom: '16px' }}>📭</div>
        <div style={{ fontSize: '16px', fontWeight: 600, color: '#1a1a2e', marginBottom: '8px' }}>
          {emptyMessage}
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        background: 'white',
        borderRadius: '16px',
        border: '1px solid #f0f0f5',
        overflow: 'hidden',
        boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
      }}
    >
      <table
        style={{
          width: '100%',
          borderCollapse: 'collapse',
          fontSize: '13px',
        }}
      >
        <thead>
          <tr
            style={{
              background: '#fafafa',
              borderBottom: '1px solid #f0f0f5',
            }}
          >
            {columns.map((col) => (
              <th
                key={col.key}
                style={{
                  padding: '14px 16px',
                  textAlign: col.align || 'left',
                  fontSize: '11px',
                  fontWeight: 700,
                  color: '#9ca3af',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                  width: col.width,
                }}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, idx) => (
            <tr
              key={idx}
              style={{
                background: idx % 2 === 0 ? 'white' : '#fafafa',
                borderBottom: idx === data.length - 1 ? 'none' : '1px solid #f0f0f5',
                transition: 'background 100ms',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = '#f5f5fa';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = idx % 2 === 0 ? 'white' : '#fafafa';
              }}
            >
              {columns.map((col) => (
                <td
                  key={col.key}
                  style={{
                    padding: '14px 16px',
                    textAlign: col.align || 'left',
                    color: '#374151',
                    verticalAlign: 'middle',
                  }}
                >
                  {col.render ? col.render(row[col.key], row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
