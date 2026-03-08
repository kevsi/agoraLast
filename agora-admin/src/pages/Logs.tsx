import { useState, useEffect, useCallback } from 'react';
import { getLogs } from '../services/api';

// Types
interface Log {
  id: number;
  admin: string;
  action: string;
  target: string;
  details: string;
  createdAt: string;
}

const ACTION_COLORS: Record<string, { bg: string; text: string }> = {
  Bannissement: { bg: '#fee2e2', text: '#dc2626' },
  Suppression: { bg: '#fee2e2', text: '#dc2626' },
  Promotion: { bg: '#dbeafe', text: '#2563eb' },
  Rétrogradation: { bg: '#fef3c7', text: '#d97706' },
  Publication: { bg: '#f0fdf4', text: '#16a34a' },
  Modération: { bg: '#f5f3ff', text: '#8b5cf6' },
};

export default function Logs() {
  // State
  const [logs, setLogs] = useState<Log[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterAdmin, setFilterAdmin] = useState('');
  const [filterAction, setFilterAction] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  
  // Toast state
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Show toast notification
  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Fetch logs from API
  const fetchLogs = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string | number | undefined> = {
        page: currentPage,
      };
      
      if (filterAdmin) params.adminId = filterAdmin;
      if (filterAction) params.action = filterAction;
      if (filterDate) params.date = filterDate;
      
      const data = await getLogs(params);
      
      if (data.logs) {
        setLogs(data.logs);
        setTotalPages(data.totalPages || 1);
      } else {
        setLogs(data);
      }
    } catch (error) {
      console.error('Error fetching logs:', error);
      // Mock data fallback
      setLogs([
        { id: 1, admin: 'admin_agora', action: 'Bannissement', target: '@john_doe', details: 'Spam répété', createdAt: '2024-03-15 14:30' },
        { id: 2, admin: 'content_manager', action: 'Publication', target: 'Article #123', details: 'Approuvé', createdAt: '2024-03-15 12:15' },
        { id: 3, admin: 'moderator_1', action: 'Modération', target: 'Commentaire #456', details: 'Avertissement envoyé', createdAt: '2024-03-14 16:45' },
        { id: 4, admin: 'admin_agora', action: 'Promotion', target: '@jane_smith', details: 'Rôle: moderateur', createdAt: '2024-03-14 10:00' },
        { id: 5, admin: 'admin_agora', action: 'Suppression', target: 'Article #99', details: 'Contenu inapproprié', createdAt: '2024-03-13 09:20' },
      ]);
    } finally {
      setLoading(false);
    }
  }, [currentPage, filterAdmin, filterAction, filterDate]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  // Export to CSV
  const exportToCSV = () => {
    const headers = ['Admin', 'Action', 'Cible', 'Détails', 'Date'];
    const csvContent = [
      headers.join(','),
      ...logs.map(log => [
        log.admin,
        log.action,
        `"${log.target}"`,
        `"${log.details}"`,
        log.createdAt,
      ].join(',')),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `admin-logs-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    
    showToast('Logs exportés avec succès', 'success');
  };

  // Unique values for filters
  const adminOptions = Array.from(new Set(logs.map(l => l.admin)));
  const actionOptions = Array.from(new Set(logs.map(l => l.action)));

  // Render
  return (
    <div style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <div style={{ marginBottom: 28, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 style={{ fontSize: 26, fontWeight: 800, color: '#1a1a2e', margin: 0, letterSpacing: -0.5 }}>
            Logs d'activité
          </h1>
          <p style={{ fontSize: 13, color: '#aaa', margin: '4px 0 0' }}>
            Historique des actions admin
          </p>
        </div>
        <button
          onClick={exportToCSV}
          style={{
            padding: '10px 20px',
            borderRadius: 10,
            border: '1px solid #f0f0f5',
            background: 'white',
            color: '#666',
            fontSize: 13,
            fontWeight: 600,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          📥 Exporter CSV
        </button>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
        <select
          value={filterAdmin}
          onChange={(e) => { setFilterAdmin(e.target.value); setCurrentPage(1); }}
          style={{
            padding: '8px 16px',
            borderRadius: 10,
            border: '1px solid #f0f0f5',
            background: 'white',
            color: '#666',
            fontSize: 13,
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          <option value="">Tous les admins</option>
          {adminOptions.map(admin => (
            <option key={admin} value={admin}>{admin}</option>
          ))}
        </select>
        <select
          value={filterAction}
          onChange={(e) => { setFilterAction(e.target.value); setCurrentPage(1); }}
          style={{
            padding: '8px 16px',
            borderRadius: 10,
            border: '1px solid #f0f0f5',
            background: 'white',
            color: '#666',
            fontSize: 13,
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          <option value="">Toutes les actions</option>
          {actionOptions.map(action => (
            <option key={action} value={action}>{action}</option>
          ))}
        </select>
        <input
          type="date"
          value={filterDate}
          onChange={(e) => { setFilterDate(e.target.value); setCurrentPage(1); }}
          style={{
            padding: '8px 16px',
            borderRadius: 10,
            border: '1px solid #f0f0f5',
            background: 'white',
            color: '#666',
            fontSize: 13,
            fontWeight: 600,
          }}
        />
        {(filterAdmin || filterAction || filterDate) && (
          <button
            onClick={() => { setFilterAdmin(''); setFilterAction(''); setFilterDate(''); setCurrentPage(1); }}
            style={{
              padding: '8px 16px',
              borderRadius: 10,
              border: 'none',
              background: '#ef4444',
              color: 'white',
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            ✕ Effacer
          </button>
        )}
      </div>

      {/* Logs Table */}
      <div
        style={{
          background: 'white',
          borderRadius: 16,
          border: '1px solid #f0f0f5',
          boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
          overflow: 'hidden',
        }}
      >
        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#aaa' }}>
            Chargement...
          </div>
        ) : logs.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#aaa' }}>
            Aucun log trouvé
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #f0f0f5' }}>
                {['Admin', 'Action', 'Cible', 'Détails', 'Date'].map((h) => (
                  <th
                    key={h}
                    style={{
                      textAlign: 'left',
                      padding: '14px 16px',
                      fontSize: 11,
                      color: '#aaa',
                      fontWeight: 700,
                      letterSpacing: 0.5,
                      textTransform: 'uppercase',
                    }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr
                  key={log.id}
                  style={{
                    borderBottom: '1px solid #f8f8fc',
                  }}
                >
                  <td style={{ padding: '14px 16px' }}>
                    <span style={{ fontWeight: 600, color: '#333' }}>@{log.admin}</span>
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <span
                      style={{
                        background: ACTION_COLORS[log.action]?.bg || '#f3f4f6',
                        color: ACTION_COLORS[log.action]?.text || '#6b7280',
                        padding: '4px 10px',
                        borderRadius: 20,
                        fontSize: 11,
                        fontWeight: 700,
                      }}
                    >
                      {log.action}
                    </span>
                  </td>
                  <td style={{ padding: '14px 16px', color: '#555' }}>{log.target}</td>
                  <td style={{ padding: '14px 16px', color: '#666', fontSize: 12 }}>{log.details}</td>
                  <td style={{ padding: '14px 16px', color: '#aaa', fontSize: 12 }}>{log.createdAt}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 20 }}>
          <button
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            style={{
              padding: '8px 16px',
              borderRadius: 8,
              border: '1px solid #e5e7eb',
              background: 'white',
              color: currentPage === 1 ? '#aaa' : '#666',
              cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
            }}
          >
            Précédent
          </button>
          {Array.from({ length: Math.min(5, totalPages) }, (_, idx) => idx + 1).map(page => (
            <button
              key={page}
              onClick={() => setCurrentPage(page)}
              style={{
                padding: '8px 14px',
                borderRadius: 8,
                border: 'none',
                background: currentPage === page ? '#1a1a2e' : '#f3f4f6',
                color: currentPage === page ? 'white' : '#666',
                cursor: 'pointer',
                fontWeight: 600,
              }}
            >
              {page}
            </button>
          ))}
          <button
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            style={{
              padding: '8px 16px',
              borderRadius: 8,
              border: '1px solid #e5e7eb',
              background: 'white',
              color: currentPage === totalPages ? '#aaa' : '#666',
              cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
            }}
          >
            Suivant
          </button>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div
          style={{
            position: 'fixed',
            bottom: 20,
            right: 20,
            background: toast.type === 'success' ? '#10b981' : '#ef4444',
            color: 'white',
            padding: '12px 20px',
            borderRadius: 10,
            fontWeight: 600,
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            zIndex: 1001,
          }}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}
