'use client';

import { useState, useEffect } from 'react';
import AdminTable from '@/src/components/admin/AdminTable';
import AdminBadge from '@/src/components/admin/AdminBadge';
import AdminModal from '@/src/components/admin/AdminModal';
import { adminAPI } from '@/lib/api';

export default function AdminsPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [searchUser, setSearchUser] = useState('');
  const [selectedRole, setSelectedRole] = useState<'moderator' | 'admin'>('moderator');
  const [admins, setAdmins] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAdmins();
  }, []);

  const fetchAdmins = async () => {
    try {
      setLoading(true);
      const response = await adminAPI.getAdmins();
      setAdmins(response || []);
    } catch (error) {
      console.error('Error fetching admins:', error);
      setAdmins([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '26px', fontWeight: 800, color: '#1a1a2e', margin: '0 0 4px' }}>
          Gestion des admins
        </h1>
        <p style={{ fontSize: '13px', color: '#9ca3af', margin: 0 }}>
          {loading ? 'Chargement...' : `${admins.length} administrateurs`}
        </p>
      </div>

      {/* Promotion form */}
      <div
        style={{
          background: 'white',
          border: '1px solid #f0f0f5',
          borderRadius: '16px',
          padding: '20px 24px',
          marginBottom: '24px',
          boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
        }}
      >
        <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#1a1a2e', margin: '0 0 16px' }}>
          Promouvoir un utilisateur
        </h3>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-end' }}>
          <div style={{ flex: 1 }}>
            <label
              style={{
                display: 'block',
                fontSize: '12px',
                fontWeight: 600,
                color: '#1a1a2e',
                marginBottom: '6px',
              }}
            >
              Rechercher un utilisateur
            </label>
            <input
              type="text"
              value={searchUser}
              onChange={(e) => setSearchUser(e.target.value)}
              placeholder="Tapez un username..."
              style={{
                width: '100%',
                padding: '10px 12px',
                border: '1px solid #f0f0f5',
                borderRadius: '10px',
                fontSize: '13px',
                background: '#f8f8fc',
                color: '#1a1a2e',
                boxSizing: 'border-box',
                outline: 'none',
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = '#6366f1';
                e.currentTarget.style.background = 'white';
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = '#f0f0f5';
                e.currentTarget.style.background = '#f8f8fc';
              }}
            />
          </div>

          <div>
            <label
              style={{
                display: 'block',
                fontSize: '12px',
                fontWeight: 600,
                color: '#1a1a2e',
                marginBottom: '6px',
              }}
            >
              Rôle
            </label>
            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value as any)}
              style={{
                padding: '10px 12px',
                border: '1px solid #f0f0f5',
                borderRadius: '10px',
                fontSize: '13px',
                background: '#f8f8fc',
                color: '#1a1a2e',
                cursor: 'pointer',
                outline: 'none',
              }}
            >
              <option value="moderator">Modérateur</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <button
            onClick={() => setModalOpen(true)}
            style={{
              padding: '10px 16px',
              borderRadius: '10px',
              border: 'none',
              background: '#6366f1',
              color: 'white',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            Promouvoir
          </button>
        </div>
      </div>

      {/* Admins list */}
      <h3 style={{ fontSize: '14px', fontWeight: 700, color: '#1a1a2e', margin: '0 0 16px' }}>
        Administrateurs et modérateurs
      </h3>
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
                type={val === 'admin' ? 'red' : 'blue'}
                label={val === 'admin' ? 'Admin' : 'Modérateur'}
                size="sm"
              />
            ),
          },
          { key: 'createdAt', label: 'Nommé le', width: '120px' },
          {
            key: 'id',
            label: 'Actions',
            width: '100px',
            align: 'right',
            render: (val, row) => (
              <button
                style={{
                  padding: '6px 10px',
                  borderRadius: '6px',
                  border: 'none',
                  background: '#fef2f2',
                  color: '#ef4444',
                  fontSize: '11px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Rétrograder
              </button>
            ),
          },
        ]}
        data={admins}
      />

      {/* Modal */}
      <AdminModal
        isOpen={modalOpen}
        title="Confirmer la promotion"
        onClose={() => setModalOpen(false)}
        onConfirm={() => setModalOpen(false)}
        confirmText="Promouvoir"
      >
        <p style={{ fontSize: '13px', color: '#6b7280', margin: 0 }}>
          Êtes-vous sûr de vouloir promouvoir cet utilisateur en {selectedRole === 'admin' ? 'admin' : 'modérateur'} ?
        </p>
      </AdminModal>
    </div>
  );
}
