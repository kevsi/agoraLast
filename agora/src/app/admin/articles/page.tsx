'use client';

import AdminTable from '@/src/components/admin/AdminTable';
import AdminBadge from '@/src/components/admin/AdminBadge';
import { useState, useEffect } from 'react';
import { adminAPI } from '@/lib/api';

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
  const [articles, setArticles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    fetchArticles();
  }, [zoneFilter]);

  const fetchArticles = async () => {
    try {
      setLoading(true);
      const params: any = { page: 1, limit: 100 };
      if (zoneFilter !== 'all') params.zone = zoneFilter.toLowerCase();
      
      const response = await adminAPI.getArticles(params);
      setArticles(response.data || []);
      setTotal(response.meta?.total || 0);
    } catch (error) {
      console.error('Error fetching articles:', error);
      setArticles([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  };

  const filteredArticles = articles.filter((article) => {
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
          {loading ? 'Chargement...' : `${total} articles au total`}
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
                label={val?.toUpperCase() || 'PULSE'}
                size="sm"
              />
            ),
          },
          { 
            key: 'author', 
            label: 'Auteur', 
            width: '120px',
            render: (val, row) => val?.username || row.authorId || 'Unknown'
          },
          { 
            key: 'viewCount', 
            label: 'Vues', 
            width: '80px', 
            align: 'center',
            render: (val) => val || 0
          },
          {
            key: 'reports',
            label: 'Signalements',
            width: '100px',
            align: 'center',
            render: () => (
              <AdminBadge
                type="gray"
                label="0"
                size="sm"
              />
            ),
          },
          { 
            key: 'createdAt', 
            label: 'Date', 
            width: '100px',
            render: (val) => new Date(val).toLocaleDateString('fr-FR')
          },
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
