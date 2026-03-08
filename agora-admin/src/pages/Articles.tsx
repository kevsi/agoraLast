import { useState, useEffect, useCallback } from 'react';
import Modal from '../components/Modal';
import { getArticles, updateArticleStatus, deleteArticle } from '../services/api';

// Types
interface Article {
  id: number;
  title: string;
  zone: string;
  author: string;
  likes: number;
  reports: number;
  createdAt: string;
  status: 'published' | 'hidden' | 'pending';
}

type FilterType = 'all' | 'reported' | 'hidden' | 'published';

const ZONE_COLORS: Record<string, { bg: string; text: string }> = {
  PULSE: { bg: '#fef2f2', text: '#ef4444' },
  SAVOIR: { bg: '#eff6ff', text: '#3b82f6' },
  AVIS: { bg: '#f5f3ff', text: '#8b5cf6' },
  PLACE: { bg: '#f0fdf4', text: '#22c55e' },
  FORUM: { bg: '#fffbeb', text: '#f59e0b' },
};

const STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  published: { bg: '#f0fdf4', text: '#16a34a' },
  hidden: { bg: '#fef2f2', text: '#dc2626' },
  pending: { bg: '#fffbeb', text: '#d97706' },
};

export default function Articles() {
  // State
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterType>('all');
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  
  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState<'hide' | 'show' | 'delete' | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [modalLoading, setModalLoading] = useState(false);
  
  // Toast state
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Show toast notification
  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Fetch articles from API
  const fetchArticles = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string | number | boolean | undefined> = {
        page: currentPage,
      };
      
      if (search) params.search = search;
      if (filter === 'reported') params.reported = true;
      if (filter === 'hidden') params.status = 'hidden';
      if (filter === 'published') params.status = 'published';
      
      const data = await getArticles(params);
      
      if (data.articles) {
        setArticles(data.articles);
        setTotalPages(data.totalPages || 1);
      } else {
        setArticles(data);
      }
    } catch (error) {
      console.error('Error fetching articles:', error);
      // Mock data fallback
      setArticles([
        { id: 1, title: 'Les nouvelles technologies révolutionnent notre quotidien', zone: 'PULSE', author: 'john_doe', likes: 245, reports: 0, createdAt: '2024-03-01', status: 'published' },
        { id: 2, title: 'Guide complet pour débutants', zone: 'SAVOIR', author: 'jane_smith', likes: 89, reports: 2, createdAt: '2024-03-05', status: 'pending' },
        { id: 3, title: 'Comparatif des meilleurs produits 2024', zone: 'AVIS', author: 'bob_wilson', likes: 156, reports: 0, createdAt: '2024-03-10', status: 'published' },
        { id: 4, title: 'Appartement centre-ville', zone: 'PLACE', author: 'alice_jones', likes: 34, reports: 1, createdAt: '2024-03-12', status: 'hidden' },
        { id: 5, title: 'Débat: Intelligence Artificielle', zone: 'FORUM', author: 'charlie_b', likes: 78, reports: 0, createdAt: '2024-03-15', status: 'published' },
      ]);
    } finally {
      setLoading(false);
    }
  }, [currentPage, search, filter]);

  useEffect(() => {
    fetchArticles();
  }, [fetchArticles]);

  // Filter buttons
  const filters: { label: string; value: FilterType }[] = [
    { label: 'Toutes zones', value: 'all' },
    { label: 'Signalés', value: 'reported' },
    { label: 'Cachés', value: 'hidden' },
    { label: 'Publiés', value: 'published' },
  ];

  // Handlers
  const handleHide = (article: Article) => {
    setSelectedArticle(article);
    setModalType('hide');
    setModalOpen(true);
  };

  const handleShow = (article: Article) => {
    setSelectedArticle(article);
    setModalType('show');
    setModalOpen(true);
  };

  const handleDelete = (article: Article) => {
    setSelectedArticle(article);
    setModalType('delete');
    setModalOpen(true);
  };

  const handleView = (article: Article) => {
    window.open(`/${article.zone.toLowerCase()}/${article.id}`, '_blank');
  };

  const confirmAction = async () => {
    if (!selectedArticle || !modalType) return;
    
    setModalLoading(true);
    try {
      switch (modalType) {
        case 'hide':
          await updateArticleStatus(selectedArticle.id, 'hidden');
          showToast('Article caché', 'success');
          break;
        case 'show':
          await updateArticleStatus(selectedArticle.id, 'published');
          showToast('Article publié', 'success');
          break;
        case 'delete':
          await deleteArticle(selectedArticle.id);
          showToast('Article supprimé', 'success');
          break;
      }
      setModalOpen(false);
      fetchArticles();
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
          Articles
        </h1>
        <p style={{ fontSize: 13, color: '#aaa', margin: '4px 0 0' }}>
          Gérer les articles de la plateforme
        </p>
      </div>

      {/* Search Bar */}
      <div style={{ marginBottom: 20 }}>
        <input
          type="text"
          placeholder="Rechercher un article..."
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
      <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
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
        ) : articles.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#aaa' }}>
            Aucun article trouvé
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #f0f0f5' }}>
                {['Titre', 'Zone', 'Auteur', 'Likes', 'Signalements', 'Date', 'Statut', 'Actions'].map((h) => (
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
              {articles.map((article) => (
                <tr
                  key={article.id}
                  style={{
                    borderBottom: '1px solid #f8f8fc',
                  }}
                >
                  <td style={{ padding: '14px 16px', maxWidth: 250 }}>
                    <span style={{ fontWeight: 600, color: '#333', display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                      {article.title}
                    </span>
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <span
                      style={{
                        background: ZONE_COLORS[article.zone]?.bg || '#f3f4f6',
                        color: ZONE_COLORS[article.zone]?.text || '#6b7280',
                        padding: '4px 10px',
                        borderRadius: 20,
                        fontSize: 11,
                        fontWeight: 700,
                      }}
                    >
                      {article.zone}
                    </span>
                  </td>
                  <td style={{ padding: '14px 16px', color: '#555' }}>@{article.author}</td>
                  <td style={{ padding: '14px 16px', fontWeight: 600, color: '#333' }}>
                    {article.likes}
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    {article.reports > 0 ? (
                      <span
                        style={{
                          background: '#fef2f2',
                          color: '#dc2626',
                          padding: '4px 10px',
                          borderRadius: 20,
                          fontSize: 11,
                          fontWeight: 700,
                        }}
                      >
                        {article.reports}
                      </span>
                    ) : (
                      <span style={{ color: '#aaa' }}>0</span>
                    )}
                  </td>
                  <td style={{ padding: '14px 16px', color: '#aaa', fontSize: 12 }}>
                    {article.createdAt}
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <span
                      style={{
                        background: STATUS_COLORS[article.status]?.bg || '#f3f4f6',
                        color: STATUS_COLORS[article.status]?.text || '#6b7280',
                        padding: '4px 10px',
                        borderRadius: 20,
                        fontSize: 11,
                        fontWeight: 700,
                      }}
                    >
                      {article.status === 'published' ? 'Publié' : article.status === 'hidden' ? 'Caché' : 'En attente'}
                    </span>
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        onClick={() => handleView(article)}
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
                        onClick={() => article.status === 'published' ? handleHide(article) : handleShow(article)}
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
                        {article.status === 'published' ? 'Cacher' : 'Afficher'}
                      </button>
                      <button
                        onClick={() => handleDelete(article)}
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
          modalType === 'hide' ? 'Cacher l\'article' :
          modalType === 'show' ? 'Publier l\'article' :
          'Supprimer l\'article'
        }
        onClose={() => setModalOpen(false)}
        onConfirm={confirmAction}
        confirmLabel={
          modalType === 'hide' ? 'Cacher' :
          modalType === 'show' ? 'Publier' :
          'Supprimer'
        }
        danger={modalType === 'delete'}
        loading={modalLoading}
      >
        {modalType === 'delete' && (
          <div>
            <p style={{ color: '#dc2626', fontWeight: 600 }}>Attention ! Cette action est irréversible.</p>
            <p>Êtes-vous sûr de vouloir supprimer l'article <strong>"{selectedArticle?.title}"</strong> ?</p>
          </div>
        )}
        {modalType === 'hide' && (
          <p>Êtes-vous sûr de vouloir cacher l'article <strong>"{selectedArticle?.title}"</strong> ?</p>
        )}
        {modalType === 'show' && (
          <p>Êtes-vous sûr de vouloir publier l'article <strong>"{selectedArticle?.title}"</strong> ?</p>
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
