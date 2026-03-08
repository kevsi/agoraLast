import { useState, useEffect, useCallback } from 'react';
import Modal from '../components/Modal';
import { getDebates, deleteDebate } from '../services/api';

// Types
interface Debate {
  id: number;
  title: string;
  author: string;
  participants: number;
  createdAt: string;
  status: 'active' | 'closed';
}

export default function Debats() {
  // State
  const [debates, setDebates] = useState<Debate[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  
  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedDebate, setSelectedDebate] = useState<Debate | null>(null);
  const [modalLoading, setModalLoading] = useState(false);
  
  // Toast state
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Show toast notification
  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Fetch debates from API
  const fetchDebates = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getDebates({ page: currentPage });
      
      if (data.debates) {
        setDebates(data.debates);
        setTotalPages(data.totalPages || 1);
      } else {
        setDebates(data);
      }
    } catch (error) {
      console.error('Error fetching debates:', error);
      // Mock data fallback
      setDebates([
        { id: 1, title: 'L\'IA va-t-elle remplacer les humains ?', author: 'john_doe', participants: 45, createdAt: '2024-03-10', status: 'active' },
        { id: 2, title: 'Faut-il interdire les réseaux sociaux aux mineurs ?', author: 'jane_smith', participants: 32, createdAt: '2024-03-08', status: 'active' },
        { id: 3, title: 'Le végétarisme est-il obligatoire pour sauver la planète ?', author: 'bob_wilson', participants: 28, createdAt: '2024-03-05', status: 'closed' },
      ]);
    } finally {
      setLoading(false);
    }
  }, [currentPage]);

  useEffect(() => {
    fetchDebates();
  }, [fetchDebates]);

  // Handlers
  const handleDelete = (debate: Debate) => {
    setSelectedDebate(debate);
    setModalOpen(true);
  };

  const handleView = (debate: Debate) => {
    window.open(`/forum/${debate.id}`, '_blank');
  };

  const confirmDelete = async () => {
    if (!selectedDebate) return;
    
    setModalLoading(true);
    try {
      await deleteDebate(selectedDebate.id);
      showToast('Débat supprimé', 'success');
      setModalOpen(false);
      fetchDebates();
    } catch (error: unknown) {
      console.error('Action error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Une erreur est survenue';
      showToast(errorMessage, 'error');
    } finally {
      setModalLoading(false);
    }
  };

  // Render
  return (
    <div style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 26, fontWeight: 800, color: '#1a1a2e', margin: 0, letterSpacing: -0.5 }}>
          Débats
        </h1>
        <p style={{ fontSize: 13, color: '#aaa', margin: '4px 0 0' }}>
          Gérer les débats du forum
        </p>
      </div>

      {/* Table */}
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
        ) : debates.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#aaa' }}>
            Aucun débat trouvé
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #f0f0f5' }}>
                {['Titre', 'Auteur', 'Participants', 'Date', 'Statut', 'Actions'].map((h) => (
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
              {debates.map((debate) => (
                <tr
                  key={debate.id}
                  style={{
                    borderBottom: '1px solid #f8f8fc',
                  }}
                >
                  <td style={{ padding: '14px 16px', fontWeight: 600, color: '#333' }}>
                    {debate.title}
                  </td>
                  <td style={{ padding: '14px 16px', color: '#555' }}>@{debate.author}</td>
                  <td style={{ padding: '14px 16px', fontWeight: 600, color: '#333' }}>
                    {debate.participants}
                  </td>
                  <td style={{ padding: '14px 16px', color: '#aaa', fontSize: 12 }}>{debate.createdAt}</td>
                  <td style={{ padding: '14px 16px' }}>
                    <span
                      style={{
                        background: debate.status === 'active' ? '#f0fdf4' : '#f3f4f6',
                        color: debate.status === 'active' ? '#16a34a' : '#6b7280',
                        padding: '4px 10px',
                        borderRadius: 20,
                        fontSize: 11,
                        fontWeight: 700,
                      }}
                    >
                      {debate.status === 'active' ? 'Actif' : 'Fermé'}
                    </span>
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        onClick={() => handleView(debate)}
                        style={{
                          fontSize: 11,
                          fontWeight: 600,
                          padding: '5px 10px',
                          borderRadius: 6,
                          border: '1px solid #6366f1',
                          color: '#6366f1',
                          background: 'transparent',
                          cursor: 'pointer',
                        }}
                      >
                        Voir
                      </button>
                      <button
                        onClick={() => handleDelete(debate)}
                        style={{
                          fontSize: 11,
                          fontWeight: 600,
                          padding: '5px 10px',
                          borderRadius: 6,
                          border: '1px solid #ef4444',
                          color: '#ef4444',
                          background: 'transparent',
                          cursor: 'pointer',
                        }}
                      >
                        Supprimer
                      </button>
                    </div>
                  </td>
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

      {/* Modal */}
      <Modal
        open={modalOpen}
        title="Supprimer le débat"
        onClose={() => setModalOpen(false)}
        onConfirm={confirmDelete}
        confirmLabel="Supprimer"
        danger
        loading={modalLoading}
      >
        <div>
          <p style={{ color: '#dc2626', fontWeight: 600 }}>Attention ! Cette action est irréversible.</p>
          <p>Êtes-vous sûr de vouloir supprimer le débat <strong>"{selectedDebate?.title}"</strong> ?</p>
        </div>
      </Modal>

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
