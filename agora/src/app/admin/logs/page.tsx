'use client';

import { useState, useEffect } from 'react';
import AdminTable from '@/src/components/admin/AdminTable';
import AdminBadge from '@/src/components/admin/AdminBadge';
import { adminAPI } from '@/lib/api';

export default function LogsPage() {
  const [adminFilter, setAdminFilter] = useState('Tous');
  const [actionFilter, setActionFilter] = useState('Tous');
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [admins, setAdmins] = useState<any[]>([]);

  useEffect(() => {
    fetchLogs();
  }, [adminFilter, actionFilter]);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const params: any = { page: 1, limit: 100 };
      if (adminFilter !== 'Tous') params.adminId = admins.find(a => a.username === adminFilter)?.id;
      if (actionFilter !== 'Tous') params.action = actionFilter;
      
      const response = await adminAPI.getLogs(params);
      setLogs(response.data || []);
    } catch (error) {
      console.error('Error fetching logs:', error);
      setLogs([]);
    } finally {
      setLoading(false);
    }
  };

  const filteredLogs = logs.filter((log) => {
    const matchAdmin = adminFilter === 'Tous' || log.admin === adminFilter;
    const matchAction = actionFilter === 'Tous' || log.action === actionFilter;
    return matchAdmin && matchAction;
  });

const ACTION_COLORS: Record<string, 'red' | 'orange' | 'blue' | 'green'> = {
  'Suppression d\'article': 'red',
  'Ban utilisateur': 'red',
  'Édition article': 'blue',
  'Avertissement commentaire': 'orange',
  'Changement rôle': 'green',
  'Suppression commentaire': 'red',
};

  const [periodFilter, setPeriodFilter] = useState('7d');

  const adminOptions = ['Tous', ...admins.map(a => a.username)];
  const actions = [
    'Tous',
    'Suppression d\'article',
    'Ban utilisateur',
    'Édition article',
    'Avertissement commentaire',
    'Changement rôle',
    'Suppression commentaire',
  ];

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '26px', fontWeight: 800, color: '#1a1a2e', margin: '0 0 4px' }}>
          Journaux d'activité
        </h1>
        <p style={{ fontSize: '13px', color: '#9ca3af', margin: 0 }}>
          {loading ? 'Chargement...' : `${filteredLogs.length} actions trouvées`}
        </p>
      </div>

      {/* Filters */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr 1fr 140px',
          gap: '12px',
          marginBottom: '24px',
        }}
      >
        <div>
          <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#1a1a2e', marginBottom: '6px' }}>
            Admin
          </label>
          <select
            value={adminFilter}
            onChange={(e) => setAdminFilter(e.target.value)}
            style={{
              width: '100%',
              padding: '10px 12px',
              border: '1px solid #f0f0f5',
              borderRadius: '10px',
              fontSize: '13px',
              background: '#f8f8fc',
              color: '#1a1a2e',
              boxSizing: 'border-box',
              cursor: 'pointer',
            }}
          >
            {adminOptions.map((admin) => (
              <option key={admin} value={admin}>
                {admin === 'Tous' ? 'Tous les admins' : admin}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#1a1a2e', marginBottom: '6px' }}>
            Action
          </label>
          <select
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            style={{
              width: '100%',
              padding: '10px 12px',
              border: '1px solid #f0f0f5',
              borderRadius: '10px',
              fontSize: '13px',
              background: '#f8f8fc',
              color: '#1a1a2e',
              boxSizing: 'border-box',
              cursor: 'pointer',
            }}
          >
            {actions.map((action) => (
              <option key={action} value={action}>
                {action}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#1a1a2e', marginBottom: '6px' }}>
            Période
          </label>
          <select
            value={periodFilter}
            onChange={(e) => setPeriodFilter(e.target.value)}
            style={{
              width: '100%',
              padding: '10px 12px',
              border: '1px solid #f0f0f5',
              borderRadius: '10px',
              fontSize: '13px',
              background: '#f8f8fc',
              color: '#1a1a2e',
              boxSizing: 'border-box',
              cursor: 'pointer',
            }}
          >
            <option value="1d">24 dernières heures</option>
            <option value="7d">7 derniers jours</option>
            <option value="30d">30 derniers jours</option>
            <option value="all">Toute l'histoire</option>
          </select>
        </div>

        <button
          onClick={() => {
            const csv = ['Admin,Action,Target,Details,Date']
              .concat(
                filteredLogs.map((log) => `${log.admin},${log.action},${log.target},${log.details},${log.date}`)
              )
              .join('\n');
            const blob = new Blob([csv], { type: 'text/csv' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `logs-export-${new Date().toISOString().split('T')[0]}.csv`;
            a.click();
          }}
          style={{
            padding: '10px 16px',
            borderRadius: '10px',
            border: '1px solid #f0f0f5',
            background: 'white',
            color: '#6366f1',
            fontSize: '13px',
            fontWeight: 600,
            cursor: 'pointer',
            alignSelf: 'flex-end',
          }}
        >
          📥 Exporter CSV
        </button>
      </div>

      {/* Logs table */}
      <AdminTable
        columns={[
          {
            key: 'admin',
            label: 'Admin',
            width: '100px',
            render: (val) => (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    background: '#f0f0f5',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '11px',
                    fontWeight: 700,
                    color: '#6b7280',
                  }}
                >
                  {val.charAt(0).toUpperCase()}
                </div>
                <span style={{ fontSize: '12px', color: '#1a1a2e', fontWeight: 600 }}>@{val}</span>
              </div>
            ),
          },
          {
            key: 'action',
            label: 'Action',
            width: '130px',
            render: (val) => (
              <AdminBadge type={ACTION_COLORS[val] || 'gray'} label={val} size="sm" />
            ),
          },
          {
            key: 'target',
            label: 'Cible',
            width: '160px',
            render: (val) => (
              <div style={{ fontSize: '12px', color: '#1a1a2e', maxWidth: '160px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {val}
              </div>
            ),
          },
          {
            key: 'details',
            label: 'Détails',
            width: '160px',
            render: (val) => (
              <div style={{ fontSize: '12px', color: '#6b7280', maxWidth: '160px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {val}
              </div>
            ),
          },
          { key: 'date', label: 'Date et heure', width: '140px', render: (val) => <span style={{ fontSize: '12px', color: '#9ca3af' }}>{val}</span> },
        ]}
        data={filteredLogs}
      />

      {/* Results count */}
      <div style={{ marginTop: '16px' }}>
        <p style={{ fontSize: '12px', color: '#9ca3af', margin: 0 }}>
          {loading ? 'Chargement...' : `${filteredLogs.length} entrée${filteredLogs.length !== 1 ? 's' : ''} affichée${filteredLogs.length !== 1 ? 's' : ''}`}
        </p>
      </div>
    </div>
  );
}
