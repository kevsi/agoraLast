'use client';

import { useState } from 'react';
import AdminTable from '@/src/components/admin/AdminTable';
import AdminBadge from '@/src/components/admin/AdminBadge';
import AdminModal from '@/src/components/admin/AdminModal';

const MOCK_USERS = [
  { id: 1, username: 'john_doe', email: 'john@example.com', role: 'user', score: 1250, isActive: true, createdAt: '2024-01-15' },
  { id: 2, username: 'jane_smith', email: 'jane@example.com', role: 'moderator', score: 3400, isActive: true, createdAt: '2024-06-20' },
  { id: 3, username: 'admin_agora', email: 'admin@agora.com', role: 'admin', score: 5000, isActive: true, createdAt: '2024-01-01' },
  { id: 4, username: 'banned_user', email: 'banned@example.com', role: 'user', score: 0, isActive: false, createdAt: '2025-03-01' },
  { id: 5, username: 'creator_one', email: 'creator@example.com', role: 'user', score: 2100, isActive: true, createdAt: '2024-08-10' },
];

export default function UsersPage() {
  const [filter, setFilter] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [actionModal, setActionModal] = useState<{ type: 'ban' | 'unban' | 'role' | null; user: any | null }>({
    type: null,
    user: null,
  });

  const filteredUsers = MOCK_USERS.filter((user) => {
    if (filter === 'banned') return !user.isActive;
    if (filter === 'moderator') return user.role === 'moderator';
    if (filter === 'admin') return user.role === 'admin';
    return true;
  }).filter((user) =>
    user.username.toLowerCase().includes(search.toLowerCase()) ||
    user.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '26px', fontWeight: 800, color: '#1a1a2e', margin: '0 0 4px' }}>
          Utilisateurs
        </h1>
        <p style={{ fontSize: '13px', color: '#9ca3af', margin: 0 }}>
          {MOCK_USERS.length} utilisateurs total
        </p>
      </div>

      {/* Search and filters */}
      <div
        style={{
          display: 'flex',
          gap: '12px',
          alignItems: 'center',
          marginBottom: '24px',
          flexWrap: 'wrap',
        }}
      >
        {/* Search */}
        <div
          style={{
            flex: 1,
            minWidth: '300px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            background: 'white',
            border: '1px solid #f0f0f5',
            borderRadius: '10px',
            padding: '8px 12px',
          }}
        >
          <span style={{ color: '#aaa', fontSize: '14px' }}>🔍</span>
          <input
            placeholder="Rechercher un utilisateur..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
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

        {/* Filter pills */}
        <div style={{ display: 'flex', gap: '8px' }}>
          {[
            { label: 'Tous', value: 'all' },
            { label: 'Bannis', value: 'banned' },
            { label: 'Modérateurs', value: 'moderator' },
            { label: 'Admins', value: 'admin' },
          ].map((pill) => (
            <button
              key={pill.value}
              onClick={() => setFilter(pill.value)}
              style={{
                padding: '6px 14px',
                borderRadius: '20px',
                border: filter === pill.value ? 'none' : '1px solid #f0f0f5',
                background: filter === pill.value ? '#6366f115' : 'white',
                color: filter === pill.value ? '#6366f1' : '#6b7280',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 150ms',
              }}
              onMouseEnter={(e) => {
                if (filter !== pill.value) {
                  e.currentTarget.style.background = '#f8f8fc';
                }
              }}
              onMouseLeave={(e) => {
                if (filter !== pill.value) {
                  e.currentTarget.style.background = 'white';
                }
              }}
            >
              {pill.label}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <AdminTable
        columns={[
          {
            key: 'username',
            label: 'Utilisateur',
            width: '140px',
            render: (val, row) => (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    background: '#f0f0f5',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '12px',
                    fontWeight: 700,
                    color: '#6b7280',
                  }}
                >
                  {val.charAt(0).toUpperCase()}
                </div>
                <div>
                  <div style={{ fontSize: '13px', fontWeight: 600, color: '#1a1a2e' }}>@{val}</div>
                  <div style={{ fontSize: '11px', color: '#9ca3af' }}>{row.email}</div>
                </div>
              </div>
            ),
          },
          {
            key: 'role',
            label: 'Rôle',
            width: '100px',
            render: (val) => (
              <AdminBadge
                type={val === 'admin' ? 'red' : val === 'moderator' ? 'blue' : 'gray'}
                label={val === 'admin' ? 'Admin' : val === 'moderator' ? 'Modérateur' : 'Membre'}
                size="sm"
              />
            ),
          },
          {
            key: 'score',
            label: 'Score',
            width: '80px',
            render: (val) => (
              <span style={{ fontWeight: 600, color: '#6366f1' }}>
                {val}
              </span>
            ),
          },
          {
            key: 'isActive',
            label: 'Statut',
            width: '100px',
            render: (val) => (
              <AdminBadge
                type={val ? 'green' : 'red'}
                label={val ? 'Actif' : 'Banni'}
                size="sm"
              />
            ),
          },
          { key: 'createdAt', label: 'Inscrit', width: '120px' },
          {
            key: 'id',
            label: 'Actions',
            width: '100px',
            align: 'right',
            render: (val, row) => (
              <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
                <button
                  onClick={() => setActionModal({ type: row.isActive ? 'ban' : 'unban', user: row })}
                  style={{
                    padding: '6px 10px',
                    borderRadius: '6px',
                    border: 'none',
                    background: row.isActive ? '#fef2f2' : '#f0fdf4',
                    color: row.isActive ? '#ef4444' : '#22c55e',
                    fontSize: '11px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  {row.isActive ? '🔒' : '🔓'}
                </button>
              </div>
            ),
          },
        ]}
        data={filteredUsers}
      />

      {/* Modal */}
      <AdminModal
        isOpen={actionModal.type !== null}
        title={actionModal.type === 'ban' ? 'Bannir utilisateur' : actionModal.type === 'unban' ? 'Débannir utilisateur' : 'Modifier rôle'}
        onClose={() => setActionModal({ type: null, user: null })}
        onConfirm={() => setActionModal({ type: null, user: null })}
        confirmText={actionModal.type === 'ban' ? 'Bannir' : actionModal.type === 'unban' ? 'Débannir' : 'Modifier'}
        isDanger={actionModal.type === 'ban'}
      >
        <p style={{ fontSize: '13px', color: '#6b7280', margin: 0 }}>
          {actionModal.type === 'ban' && `Êtes-vous sûr de vouloir bannir @${actionModal.user?.username} ?`}
          {actionModal.type === 'unban' && `Êtes-vous sûr de vouloir débannir @${actionModal.user?.username} ?`}
        </p>
      </AdminModal>
    </div>
  );
}
