import { useState, useEffect, useCallback } from 'react';
import Modal from '../components/Modal';
import { getAnnonces, updateAnnonceStatus, deleteAnnonce } from '../services/api';

// Types
interface Annonce {
  id: number;
  title: string;
  author: string;
  price: number;
  createdAt: string;
  status: 'active' | 'hidden' | 'pending';
  category?: string;
}

type FilterType = 'all' | 'active' | 'pending' | 'hidden';

const STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  active: { bg: '#f0fdf4', text: '#16a34a' },
  pending: { bg: '#fffbeb', text: '#d97706' },
  hidden: { bg: '#fef2f2', text: '#dc2626' },
};

export default function Annonces() {
  // State
  const [annonces, setAnnonces] = useState<Annonce[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterType>('all');
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  
  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState<'hide' | 'show' | 'delete' | null>(null);
  const [selectedAnnonce, setSelectedAnnonce] = useState<Annonce | null>(null);
  const [modalLoading, setModalLoading] = useState(false);
  
  // Toast state
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Show toast notification
  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Fetch annonces from API
  const fetchAnnonces = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string | number | undefined> = {
        page: currentPage,
      };
      
      if (search) params.search = search;
      if (filter === 'active') params.status = 'active';
      if (filter === 'pending') params.status = 'pending';
      if (filter === 'hidden') params.status = 'hidden';
      
      const data = await getAnnonces(params);
      
      if (data.annonces) {
        setAnnonces(data.annonces);
        setTotalPages(data.totalPages || 1);
      } else {
        setAnnonces(data);
      }
    } catch (error) {
      console.error('Error fetching annonces:', error);
      // Mock data fallback
      setAnnonces([
        { id: 1, title: 'Appartement T3 centre-ville', author: 'john_doe', price: 850, createdAt: '2024-03-10', status: 'active', category: 'immobilier' },
        { id: 2, title: 'Développeur Web freelance', author: 'jane_smith', price: 0, createdAt: '2024-03-12', status: 'active', category: 'emploi' },
        { id: 3, title: 'Vente voiture BMW X5', author: 'bob_wilson', price: 35000, createdAt: '2024-03-08', status: 'pending', category: 'vente' },
        { id: 4, title: 'Colocation chambre disponible', author: 'alice_jones', price: 450, createdAt: '2024-03-05', status: 'hidden', category: 'immobilier' },
      ]);
    } finally {
      setLoading(false);
    }
  }, [currentPage, search, filter]);

  useEffect(() => {
    fetchAnnonces();
  }, [fetchAnnonces]);

  // Filter buttons
  const filters: { label: string; value: FilterType }[] = [
    { label: 'Tous', value: 'all' },
    { label: 'Actifs', value: 'active' },
    { label: 'En attente', value: 'pending' },
    { label: 'Cachés', value: 'hidden' },
  ];

  // Handlers
  const handleHide = (annonce: Annonce) => {
    setSelectedAnnonce(annonce);
    setModalType('hide');
    setModalOpen(true);
  };

  const handleShow = (annonce: Annonce) => {
    setSelectedAnnonce(annonce);
    setModalType('show');
    setModalOpen(true);
  };

  const handleDelete = (annonce: Annonce) => {
    setSelectedAnnonce(annonce);
    setModalType('delete');
    setModalOpen(true);
  };

  const handleView = (annonce: Annonce) => {
    window.open(`/place/${annonce.id}`, '_blank');
  };

  const confirmAction = async () => {
    if (!selectedAnnonce || !modalType) return;
    
    setModalLoading(true);
    try {
      switch (modalType) {
        case 'hide':
          await updateAnnonceStatus(selectedAnnonce.id, 'hidden');
          showToast('Annonce cachée', 'success');
          break;
        case 'show':
          await updateAnnonceStatus(selectedAnnonce.id, 'active');
          showToast('Annonce activée', 'success');
          break;
        case 'delete':
          await deleteAnnonce(selectedAnnonce.id);
          showToast('Annonce supprimée', 'success');
          break;
      }
      setModalOpen(false);
      fetchAnnonces();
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
          Annonces
        </h1>
        <p style={{ fontSize: 13, color: '#aaa', margin: '4px 0 0' }}>
          Gérer les annonces (emploi, immobilier, vente)
        </p>
      </div>

      {/* Search Bar */}
      <div style={{ marginBottom: 20 }}>
        <input
          type="text"
          placeholder="Rechercher une annonce..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            padding: '12px 16px',
            borderRadius: 10,
            border: '1px solid #e5e7eb',
            background: 'white',
            color: '#333',
            fontSize: 14,
            width: '100%',
            maxWidth: 400,
            outline: 'none',
          }}
        />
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
        ) : annonces.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#aaa' }}>
            Aucune annonce trouvée
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #f0f0f5' }}>
                {['Titre', 'Auteur', 'Prix', 'Date', 'Statut', 'Actions'].map((h) => (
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
              {annonces.map((annonce) => (
                <tr
                  key={annonce.id}
                  style={{
                    borderBottom: '1px solid #f8f8fc',
                  }}
                >
                  <td style={{ padding: '14px 16px', fontWeight: 600, color: '#333' }}>
                    {annonce.title}
                  </td>
                  <td style={{ padding: '14px 16px', color: '#555' }}>@{annonce.author}</td>
                  <td style={{ padding: '14px 16px', fontWeight: 600, color: '#22c55e' }}>
                    {annonce.price > 0 ? `${annonce.price.toLocaleString()} €` : 'Voir détails'}
                  </td>
                  <td style={{ padding: '14px 16px', color: '#aaa', fontSize: 12 }}>{annonce.createdAt}</td>
                  <td style={{ padding: '14px 16px' }}>
                    <span
                      style={{
                        background: STATUS_COLORS[annonce.status]?.bg || '#f3f4f6',
                        color: STATUS_COLORS[annonce.status]?.text || '#6b7280',
                        padding: '4px 10px',
                        borderRadius: 20,
                        fontSize: 11,
                        fontWeight: 700,
                      }}
                    >
                      {annonce.status === 'active' ? 'Actif' : annonce.status === 'pending' ? 'En attente' : 'Caché'}
                    </span>
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        onClick={() => handleView(annonce)}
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
                      {annonce.status !== 'active' && (
                        <button
                          onClick={() => handleShow(annonce)}
                          style={{
                            fontSize: 11,
                            fontWeight: 600,
                            padding: '5px 10px',
                            borderRadius: 6,
                            border: '1px solid #22c55e',
                            color: '#22c55e',
                            background: 'transparent',
                            cursor: 'pointer',
                          }}
                        >
                          Activer
                        </button>
                      )}
                      {annonce.status === 'active' && (
                        <button
                          onClick={() => handleHide(annonce)}
                          style={{
                            fontSize: 11,
                            fontWeight: 600,
                            padding: '5px 10px',
                            borderRadius: 6,
                            border: '1px solid #f59e0b',
                            color: '#f59e0b',
                            background: 'transparent',
                            cursor: 'pointer',
                          }}
                        >
                          Cacher
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(annonce)}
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
          modalType === 'hide' ? 'Cacher l\'annonce' :
          modalType === 'show' ? 'Activer l\'annonce' :
          'Supprimer l\'annonce'
        }
        onClose={() => setModalOpen(false)}
        onConfirm={confirmAction}
        confirmLabel={
          modalType === 'hide' ? 'Cacher' :
          modalType === 'show' ? 'Activer' :
          'Supprimer'
        }
        danger={modalType === 'delete'}
        loading={modalLoading}
      >
        {modalType === 'delete' && (
          <div>
            <p style={{ color: '#dc2626', fontWeight: 600 }}>Attention ! Cette action est irréversible.</p>
            <p>Êtes-vous sûr de vouloir supprimer l'annonce <strong>"{selectedAnnonce?.title}"</strong> ?</p>
          </div>
        )}
        {modalType === 'hide' && (
          <p>Êtes-vous sûr de vouloir cacher l'annonce <strong>"{selectedAnnonce?.title}"</strong> ?</p>
        )}
        {modalType === 'show' && (
          <p>Êtes-vous sûr de vouloir activer l'annonce <strong>"{selectedAnnonce?.title}"</strong> ?</p>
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
