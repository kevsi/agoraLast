'use client';

import AdminTable from '@/src/components/admin/AdminTable';
import AdminBadge from '@/src/components/admin/AdminBadge';
import { useState } from 'react';

const MOCK_ARTICLES = [
  { id: 1, title: "L'IA va-t-elle remplacer les développeurs ?", zone: 'PULSE', author: 'john_doe', likes: 234, reports: 0, createdAt: '12.03.2026', status: 'published' },
  { id: 2, title: 'Guide: Comment créer son premier site web', zone: 'SAVOIR', author: 'jane_smith', likes: 567, reports: 2, createdAt: '11.03.2026', status: 'published' },
  { id: 3, title: 'Avis: Le meilleur laptop pour le développement', zone: 'AVIS', author: 'tech_review', likes: 123, reports: 5, createdAt: '10.03.2026', status: 'published' },
  { id: 4, title: 'Annonce: Recrutement développeur fullstack', zone: 'PLACE', author: 'hr_company', likes: 45, reports: 0, createdAt: '09.03.2026', status: 'published' },
  { id: 5, title: 'Débat: Le télétravail c\'est bien ?', zone: 'FORUM', author: 'discussion', likes: 890, reports: 12, createdAt: '08.03.2026', status: 'hidden' },
];

const ZONE_COLORS: Record<string, string> = {
  PULSE: '#ef4444',
  SAVOIR: '#3b82f6',
  AVIS: '#f59e0b',
  PLACE: '#22c55e',
  FORUM: '#8b5cf6',
};

export default function ArticlesPage() {
  const [zoneFilter, setZoneFilter] = useState<string>('all');
  const [search, setSearch] = useState('');

  const filteredArticles = MOCK_ARTICLES.filter((article) => {
    if (zoneFilter !== 'all' && article.zone !== zoneFilter) return false;
    if (search && !article.title.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '26px', fontWeight: 800, color: '#1a1a2e', margin: '0 0 4px' }}>
          Articles
        </h1>
        <p style={{ fontSize: '13px', color: '#9ca3af', margin: 0 }}>
          {MOCK_ARTICLES.length} articles au total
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
            placeholder="Rechercher un article..."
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

        {/* Zone filters */}
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {['all', 'PULSE', 'SAVOIR', 'AVIS', 'PLACE', 'FORUM'].map((zone) => (
            <button
              key={zone}
              onClick={() => setZoneFilter(zone)}
              style={{
                padding: '6px 14px',
                borderRadius: '20px',
                border: zoneFilter === zone ? 'none' : '1px solid #f0f0f5',
                background: zoneFilter === zone ? `${ZONE_COLORS[zone] || '#6366f1'}15` : 'white',
                color: zoneFilter === zone ? ZONE_COLORS[zone] || '#6366f1' : '#6b7280',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {zone === 'all' ? 'Tous' : zone}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <AdminTable
        columns={[
          {
            key: 'title',
            label: 'Titre',
            render: (val) => (
              <span style={{ fontSize: '13px', color: '#1a1a2e', fontWeight: 500 }}>
                {val.substring(0, 50)}...
              </span>
            ),
          },
          {
            key: 'zone',
            label: 'Zone',
            width: '100px',
            render: (val) => (
              <AdminBadge
                type="blue"
                label={val}
                size="sm"
              />
            ),
          },
          { key: 'author', label: 'Auteur', width: '120px' },
          { key: 'likes', label: 'Likes', width: '80px', align: 'center' },
          {
            key: 'reports',
            label: 'Signalements',
            width: '100px',
            align: 'center',
            render: (val) => (
              <AdminBadge
                type={val > 0 ? 'red' : 'gray'}
                label={val.toString()}
                size="sm"
              />
            ),
          },
          { key: 'createdAt', label: 'Date', width: '100px' },
          {
            key: 'status',
            label: 'Statut',
            width: '100px',
            render: (val) => (
              <AdminBadge
                type={val === 'published' ? 'green' : 'orange'}
                label={val === 'published' ? 'Publié' : 'Caché'}
                size="sm"
              />
            ),
          },
          {
            key: 'id',
            label: 'Actions',
            width: '100px',
            align: 'right',
            render: (val) => (
              <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
                <button
                  style={{
                    padding: '6px 10px',
                    borderRadius: '6px',
                    border: 'none',
                    background: '#f0fdf4',
                    color: '#22c55e',
                    fontSize: '11px',
                    cursor: 'pointer',
                  }}
                >
                  👁️
                </button>
                <button
                  style={{
                    padding: '6px 10px',
                    borderRadius: '6px',
                    border: 'none',
                    background: '#fef2f2',
                    color: '#ef4444',
                    fontSize: '11px',
                    cursor: 'pointer',
                  }}
                >
                  🗑️
                </button>
              </div>
            ),
          },
        ]}
        data={filteredArticles}
      />
    </div>
  );
}
