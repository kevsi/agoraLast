import { useState, useEffect, useCallback } from 'react';
import Modal from '../components/Modal';
import { getSignalements, resolveSignalement } from '../services/api';

// Types
interface Signalement {
  id: number;
  user: string;
  content: string;
  reason: string;
  date: string;
  status: 'pending' | 'resolved';
  contentType?: string;
  contentId?: number;
}

type FilterType = 'pending' | 'resolved';

export default function Signalements() {
  // State
  const [signalements, setSignalements] = useState<Signalement[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterType>('pending');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  
  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState<'ignore' | 'warn' | 'remove' | null>(null);
  const [selectedSignalement, setSelectedSignalement] = useState<Signalement | null>(null);
  const [modalLoading, setModalLoading] = useState(false);
  
  // Toast state
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Show toast notification
  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Fetch signalements from API
  const fetchSignalements = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string | number | undefined> = {
        page: currentPage,
        status: filter,
      };
      
      const data = await getSignalements(params);
      
      if (data.signalements) {
        setSignalements(data.signalements);
        setTotalPages(data.totalPages || 1);
      } else {
        setSignalements(data);
      }
    } catch (error) {
      console.error('Error fetching signalements:', error);
      // Mock data fallback
      setSignalements([
        { id: 1, user: 'john_doe', content: 'Commentaire inapproprié sur l\'article...', reason: 'Spam', date: '2024-03-15', status: 'pending', contentType: 'comment', contentId: 123 },
        { id: 2, user: 'jane_smith', content: 'Contenu violent dans le débat...', reason: 'Contenu inapproprié', date: '2024-03-14', status: 'pending', contentType: 'debate', contentId: 456 },
        { id: 3, user: 'bob_wilson', content: 'Faux avis produit...', reason: 'Tromperie', date: '2024-03-10', status: 'resolved', contentType: 'review', contentId: 789 },
      ]);
    } finally {
      setLoading(false);
    }
  }, [currentPage, filter]);

  useEffect(() => {
    fetchSignalements();
  }, [fetchSignalements]);

  // Filter buttons
  const filters: { label: string; value: FilterType }[] = [
    { label: 'En attente', value: 'pending' },
    { label: 'Résolus', value: 'resolved' },
  ];

  // Handlers
  const handleIgnore = (signalement: Signalement) => {
    setSelectedSignalement(signalement);
    setModalType('ignore');
    setModalOpen(true);
  };

  const handleWarn = (signalement: Signalement) => {
    setSelectedSignalement(signalement);
    setModalType('warn');
    setModalOpen(true);
  };

  const handleRemove = (signalement: Signalement) => {
    setSelectedSignalement(signalement);
    setModalType('remove');
    setModalOpen(true);
  };

  const confirmAction = async () => {
    if (!selectedSignalement || !modalType) return;
    
    setModalLoading(true);
    try {
      const action = modalType === 'ignore' ? 'ignore' : modalType === 'warn' ? 'warn' : 'remove';
      await resolveSignalement(selectedSignalement.id, action);
      
      switch (modalType) {
        case 'ignore':
          showToast('Signalement ignoré', 'success');
          break;
        case 'warn':
          showToast('Avertissement envoyé à l\'auteur', 'success');
          break;
        case 'remove':
          showToast('Contenu supprimé', 'success');
          break;
      }
      setModalOpen(false);
      fetchSignalements();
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
          Signalements
        </h1>
        <p style={{ fontSize: 13, color: '#aaa', margin: '4px 0 0' }}>
          Gérer les signalements de contenu
        </p>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 24 }}>
        {filters.map((f) => (
          <button
            key={f.value}
            onClick={() => { setFilter(f.value); setCurrentPage(1); }}
            style={{
              padding: '8px 16px',
              borderRadius: 20,
              border: filter === f.value ? 'none' : '1px solid #f0f0f5',
              background: filter === f.value ? '#1a1a2e' : 'white',
              color: filter === f.value ? 'white' : '#666',
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            {f.label}
          </button>
        ))}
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
        ) : signalements.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#aaa' }}>
            Aucun signalement trouvé
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #f0f0f5' }}>
                {['Utilisateur', 'Contenu', 'Raison', 'Date', 'Statut', 'Actions'].map((h) => (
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
              {signalements.map((signalement) => (
                <tr
                  key={signalement.id}
                  style={{
                    borderBottom: '1px solid #f8f8fc',
                  }}
                >
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div
                        style={{
                          width: 28,
                          height: 28,
                          borderRadius: '50%',
                          background: '#1a1a2e',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: '#facc15',
                          fontSize: 11,
                          fontWeight: 800,
                        }}
                      >
                        {signalement.user[0].toUpperCase()}
                      </div>
                      <span style={{ fontWeight: 600, color: '#333' }}>@{signalement.user}</span>
                    </div>
                  </td>
                  <td style={{ padding: '14px 16px', color: '#555', maxWidth: 200 }}>
                    <span style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                      {signalement.content}
                    </span>
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <span
                      style={{
                        background: '#fff0f0',
                        color: '#ef4444',
                        padding: '4px 10px',
                        borderRadius: 20,
                        fontSize: 11,
                        fontWeight: 700,
                      }}
                    >
                      {signalement.reason}
                    </span>
                  </td>
                  <td style={{ padding: '14px 16px', color: '#aaa', fontSize: 12 }}>
                    {signalement.date}
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <span
                      style={{
                        background: signalement.status === 'resolved' ? '#f0fdf4' : '#fffbeb',
                        color: signalement.status === 'resolved' ? '#16a34a' : '#d97706',
                        padding: '4px 10px',
                        borderRadius: 20,
                        fontSize: 11,
                        fontWeight: 700,
                      }}
                    >
                      {signalement.status === 'resolved' ? 'Résolu' : 'En attente'}
                    </span>
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        onClick={() => handleIgnore(signalement)}
                        disabled={signalement.status === 'resolved'}
                        style={{
                          fontSize: 11,
                          fontWeight: 600,
                          padding: '5px 10px',
                          borderRadius: 6,
                          border: '1px solid #22c55e',
                          color: '#22c55e',
                          background: 'transparent',
                          cursor: signalement.status === 'resolved' ? 'not-allowed' : 'pointer',
                          opacity: signalement.status === 'resolved' ? 0.5 : 1,
                        }}
                      >
                        Ignorer
                      </button>
                      <button
                        onClick={() => handleWarn(signalement)}
                        disabled={signalement.status === 'resolved'}
                        style={{
                          fontSize: 11,
                          fontWeight: 600,
                          padding: '5px 10px',
                          borderRadius: 6,
                          border: '1px solid #f59e0b',
                          color: '#f59e0b',
                          background: 'transparent',
                          cursor: signalement.status === 'resolved' ? 'not-allowed' : 'pointer',
                          opacity: signalement.status === 'resolved' ? 0.5 : 1,
                        }}
                      >
                        Avertir
                      </button>
                      <button
                        onClick={() => handleRemove(signalement)}
                        disabled={signalement.status === 'resolved'}
                        style={{
                          fontSize: 11,
                          fontWeight: 600,
                          padding: '5px 10px',
                          borderRadius: 6,
                          border: '1px solid #ef4444',
                          color: '#ef4444',
                          background: 'transparent',
                          cursor: signalement.status === 'resolved' ? 'not-allowed' : 'pointer',
                          opacity: signalement.status === 'resolved' ? 0.5 : 1,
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
          {Array.from({ length: Math.min(5, totalPages) }, (_unknown, idx) => idx + 1).map(page => (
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
        title={
          modalType === 'ignore' ? 'Ignorer le signalement' :
          modalType === 'warn' ? 'Avertir l\'auteur' :
          'Supprimer le contenu'
        }
        onClose={() => setModalOpen(false)}
        onConfirm={confirmAction}
        confirmLabel={
          modalType === 'ignore' ? 'Ignorer' :
          modalType === 'warn' ? 'Envoyer l\'avertissement' :
          'Supprimer'
        }
        danger={modalType === 'remove'}
        loading={modalLoading}
      >
        {modalType === 'ignore' && (
          <p>Êtes-vous sûr de vouloir ignorer ce signalement ? Le contenu sera gardé.</p>
        )}
        {modalType === 'warn' && (
          <div>
            <p>Êtes-vous sûr de vouloir envoyer un avertissement à <strong>@{selectedSignalement?.user}</strong> ?</p>
            <p style={{ fontSize: 13, color: '#666', marginTop: 8 }}>
              L'utilisateur recevra une notification l'avertissant que son contenu ne respecte pas les règles.
            </p>
          </div>
        )}
        {modalType === 'remove' && (
          <div>
            <p style={{ color: '#dc2626', fontWeight: 600 }}>Attention ! Cette action est irréversible.</p>
            <p>Êtes-vous sûr de vouloir supprimer le contenu signalé ?</p>
            <p style={{ fontSize: 13, color: '#666', marginTop: 8 }}>
              Contenu : <em>"{selectedSignalement?.content}"</em>
            </p>
          </div>
        )}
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
