'use client';

import { useState } from 'react';
import AdminTable from '@/src/components/admin/AdminTable';
import AdminBadge from '@/src/components/admin/AdminBadge';
import AdminModal from '@/src/components/admin/AdminModal';

const MOCK_SIGNALEMENTS = [
  { id: 1, type: 'article', content: 'Article IA', reason: 'Désinformation', reportedBy: 'marc_dupont', createdAt: '12.03.2026', status: 'pending' },
  { id: 2, type: 'annonce', content: 'Annonce emploi', reason: 'Spam', reportedBy: 'sarah_k', createdAt: '12.03.2026', status: 'resolved' },
  { id: 3, type: 'comment', content: 'Commentaire débat', reason: 'Harcèlement', reportedBy: 'le_pierre', createdAt: '11.03.2026', status: 'pending' },
  { id: 4, type: 'article', content: 'Tuto React', reason: 'Plagiat', reportedBy: 'amira_b', createdAt: '11.03.2026', status: 'pending' },
  { id: 5, type: 'comment', content: 'Insulte forum', reason: 'Insultes', reportedBy: 'tom_web', createdAt: '10.03.2026', status: 'resolved' },
];

const REASON_COLORS: Record<string, string> = {
  'Désinformation': 'orange',
  'Spam': 'red',
  'Harcèlement': 'red',
  'Plagiat': 'orange',
  'Insultes': 'red',
};

export default function SignalementsPage() {
  const [tab, setTab] = useState<'pending' | 'resolved'>('pending');
  const [selectedSignalement, setSelectedSignalement] = useState<any>(null);
  const [actionModal, setActionModal] = useState<{ type: 'ignore' | 'warn' | 'remove' | null }>({ type: null });

  const filteredSignalements = MOCK_SIGNALEMENTS.filter((s) =>
    tab === 'pending' ? s.status === 'pending' : s.status === 'resolved'
  );

  const pendingCount = MOCK_SIGNALEMENTS.filter((s) => s.status === 'pending').length;

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '26px', fontWeight: 800, color: '#1a1a2e', margin: '0 0 4px' }}>
          Signalements
        </h1>
        <p style={{ fontSize: '13px', color: '#9ca3af', margin: 0 }}>
          {pendingCount} signalements en attente
        </p>
      </div>

      {/* Tabs */}
      <div
        style={{
          display: 'flex',
          gap: '24px',
          borderBottom: '1px solid #f0f0f5',
          marginBottom: '24px',
        }}
      >
        {[
          { label: `En attente (${pendingCount})`, value: 'pending' as const },
          { label: `Résolus`, value: 'resolved' as const },
        ].map((t) => (
          <button
            key={t.value}
            onClick={() => setTab(t.value)}
            style={{
              padding: '12px 0',
              border: 'none',
              background: 'none',
              fontSize: '13px',
              fontWeight: tab === t.value ? 700 : 500,
              color: tab === t.value ? '#6366f1' : '#9ca3af',
              cursor: 'pointer',
              borderBottom: tab === t.value ? '2px solid #6366f1' : 'none',
              transition: 'all 150ms',
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Table */}
      <AdminTable
        columns={[
          {
            key: 'type',
            label: 'Type',
            width: '80px',
            render: (val) => {
              const icons: Record<string, string> = {
                article: '📰',
                annonce: '📢',
                comment: '💬',
              };
              return (
                <span style={{ fontSize: '18px' }}>
                  {icons[val] || '📝'}
                </span>
              );
            },
          },
          {
            key: 'content',
            label: 'Contenu',
            render: (val) => (
              <span style={{ fontSize: '13px', color: '#1a1a2e' }}>
                {val}
              </span>
            ),
          },
          {
            key: 'reason',
            label: 'Motif',
            width: '120px',
            render: (val) => (
              <AdminBadge
                type={REASON_COLORS[val] as any || 'gray'}
                label={val}
                size="sm"
              />
            ),
          },
          { key: 'reportedBy', label: 'Signalé par', width: '120px' },
          { key: 'createdAt', label: 'Date', width: '100px' },
          {
            key: 'id',
            label: 'Actions',
            width: '180px',
            align: 'right',
            render: (val, row) => (
              <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
                <button
                  onClick={() => {
                    setSelectedSignalement(row);
                    setActionModal({ type: 'ignore' });
                  }}
                  style={{
                    padding: '6px 8px',
                    borderRadius: '6px',
                    border: 'none',
                    background: '#f3f4f6',
                    color: '#6b7280',
                    fontSize: '11px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Ignorer
                </button>
                <button
                  onClick={() => {
                    setSelectedSignalement(row);
                    setActionModal({ type: 'warn' });
                  }}
                  style={{
                    padding: '6px 8px',
                    borderRadius: '6px',
                    border: 'none',
                    background: '#fff7ed',
                    color: '#f59e0b',
                    fontSize: '11px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Avertir
                </button>
                <button
                  onClick={() => {
                    setSelectedSignalement(row);
                    setActionModal({ type: 'remove' });
                  }}
                  style={{
                    padding: '6px 8px',
                    borderRadius: '6px',
                    border: 'none',
                    background: '#fef2f2',
                    color: '#ef4444',
                    fontSize: '11px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Supprimer
                </button>
              </div>
            ),
          },
        ]}
        data={filteredSignalements}
      />

      {/* Modal */}
      <AdminModal
        isOpen={actionModal.type !== null}
        title={
          actionModal.type === 'ignore'
            ? 'Ignorer le signalement'
            : actionModal.type === 'warn'
            ? 'Avertir l\'auteur'
            : 'Supprimer le contenu'
        }
        onClose={() => setActionModal({ type: null })}
        onConfirm={() => setActionModal({ type: null })}
        confirmText={
          actionModal.type === 'ignore'
            ? 'Ignorer'
            : actionModal.type === 'warn'
            ? 'Avertir'
            : 'Supprimer'
        }
        isDanger={actionModal.type === 'remove'}
      >
        <p style={{ fontSize: '13px', color: '#6b7280', margin: 0 }}>
          {actionModal.type === 'ignore' && 'Êtes-vous sûr de vouloir ignorer ce signalement ?'}
          {actionModal.type === 'warn' && 'Un avertissement sera envoyé à l\'auteur du contenu.'}
          {actionModal.type === 'remove' && 'Le contenu sera supprimé et l\'auteur reçevra un avertissement.'}
        </p>
      </AdminModal>
    </div>
  );
}
