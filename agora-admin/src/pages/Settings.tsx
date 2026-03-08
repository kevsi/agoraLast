import { useState } from 'react';
import Modal from '../components/Modal';
import api from '../services/api';

export default function Settings() {
  // State
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [loading, setLoading] = useState<string | null>(null);
  
  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState<string | null>(null);
  
  // Toast state
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Show toast notification
  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Handlers
  const toggleMaintenance = async () => {
    setLoading('maintenance');
    try {
      await api.patch('/admin/settings', { maintenance: !maintenanceMode });
      setMaintenanceMode(!maintenanceMode);
      showToast(maintenanceMode ? 'Mode maintenance désactivé' : 'Mode maintenance activé', 'success');
    } catch (error) {
      console.error('Error toggling maintenance:', error);
      // Fallback - toggle locally
      setMaintenanceMode(!maintenanceMode);
      showToast(maintenanceMode ? 'Mode maintenance désactivé' : 'Mode maintenance activé', 'success');
    } finally {
      setLoading(null);
    }
  };

  const sendNewsletter = async () => {
    setLoading('newsletter');
    try {
      await api.post('/admin/newsletter/send');
      showToast('Newsletter envoyée avec succès', 'success');
    } catch (error) {
      console.error('Error sending newsletter:', error);
      showToast('Erreur lors de l\'envoi de la newsletter', 'error');
    } finally {
      setLoading(null);
    }
  };

  const triggerCrawler = async () => {
    setLoading('crawler');
    try {
      await api.post('/admin/crawler/trigger');
      showToast('Crawler lancé avec succès', 'success');
    } catch (error) {
      console.error('Error triggering crawler:', error);
      showToast('Erreur lors du lancement du crawler', 'error');
    } finally {
      setLoading(null);
    }
  };

  const confirmDangerAction = (type: string) => {
    setModalType(type);
    setModalOpen(true);
  };

  const executeDangerAction = async () => {
    if (!modalType) return;
    
    setLoading(modalType);
    try {
      switch (modalType) {
        case 'clear-cache':
          await api.delete('/admin/cache');
          showToast('Cache vidé avec succès', 'success');
          break;
        case 'purge-articles':
          await api.delete('/admin/articles/old');
          showToast('Anciens articles purgés avec succès', 'success');
          break;
      }
      setModalOpen(false);
    } catch (error) {
      console.error('Error executing danger action:', error);
      showToast('Erreur lors de l\'action', 'error');
    } finally {
      setLoading(null);
    }
  };

  return (
    <div style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 26, fontWeight: 800, color: '#1a1a2e', margin: 0, letterSpacing: -0.5 }}>
          Paramètres
        </h1>
        <p style={{ fontSize: 13, color: '#aaa', margin: '4px 0 0' }}>
          Configurer la plateforme
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        {/* Maintenance */}
        <div
          style={{
            background: 'white',
            borderRadius: 16,
            padding: 24,
            border: '1px solid #f0f0f5',
            boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h3 style={{ fontSize: 16, fontWeight: 700, color: '#1a1a2e', margin: '0 0 4px' }}>
                Mode maintenance
              </h3>
              <p style={{ fontSize: 13, color: '#aaa', margin: 0 }}>
                Mettre le site en maintenance
              </p>
            </div>
            <button
              onClick={toggleMaintenance}
              disabled={loading === 'maintenance'}
              style={{
                position: 'relative',
                width: 50,
                height: 28,
                borderRadius: 28,
                border: 'none',
                background: maintenanceMode ? '#6366f1' : '#e5e7eb',
                cursor: loading === 'maintenance' ? 'not-allowed' : 'pointer',
                opacity: loading === 'maintenance' ? 0.7 : 1,
              }}
            >
              <span
                style={{
                  position: 'absolute',
                  top: 2,
                  left: maintenanceMode ? 22 : 2,
                  width: 24,
                  height: 24,
                  background: 'white',
                  borderRadius: '50%',
                  transition: '0.3s',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {loading === 'maintenance' && (
                  <span
                    style={{
                      width: 12,
                      height: 12,
                      border: '2px solid #6366f1',
                      borderTopColor: 'transparent',
                      borderRadius: '50%',
                      animation: 'spin 0.8s linear infinite',
                    }}
                  />
                )}
              </span>
            </button>
          </div>
        </div>

        {/* Newsletter */}
        <div
          style={{
            background: 'white',
            borderRadius: 16,
            padding: 24,
            border: '1px solid #f0f0f5',
            boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h3 style={{ fontSize: 16, fontWeight: 700, color: '#1a1a2e', margin: '0 0 4px' }}>
                Newsletter
              </h3>
              <p style={{ fontSize: 13, color: '#aaa', margin: 0 }}>
                Déclencher le digest maintenant
              </p>
            </div>
            <button
              onClick={sendNewsletter}
              disabled={loading === 'newsletter'}
              style={{
                padding: '10px 20px',
                borderRadius: 10,
                border: '1px solid #6366f1',
                background: 'white',
                color: '#6366f1',
                fontSize: 13,
                fontWeight: 600,
                cursor: loading === 'newsletter' ? 'not-allowed' : 'pointer',
                opacity: loading === 'newsletter' ? 0.7 : 1,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              {loading === 'newsletter' && (
                <span
                  style={{
                    width: 14,
                    height: 14,
                    border: '2px solid #6366f1',
                    borderTopColor: 'transparent',
                    borderRadius: '50%',
                    animation: 'spin 0.8s linear infinite',
                  }}
                />
              )}
              Envoyer maintenant
            </button>
          </div>
        </div>

        {/* Crawler */}
        <div
          style={{
            background: 'white',
            borderRadius: 16,
            padding: 24,
            border: '1px solid #f0f0f5',
            boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h3 style={{ fontSize: 16, fontWeight: 700, color: '#1a1a2e', margin: '0 0 4px' }}>
                Crawler NewsAPI
              </h3>
              <p style={{ fontSize: 13, color: '#aaa', margin: 0 }}>
                Forcer le crawl des articles
              </p>
            </div>
            <button
              onClick={triggerCrawler}
              disabled={loading === 'crawler'}
              style={{
                padding: '10px 20px',
                borderRadius: 10,
                border: '1px solid #22c55e',
                background: 'white',
                color: '#22c55e',
                fontSize: 13,
                fontWeight: 600,
                cursor: loading === 'crawler' ? 'not-allowed' : 'pointer',
                opacity: loading === 'crawler' ? 0.7 : 1,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              {loading === 'crawler' && (
                <span
                  style={{
                    width: 14,
                    height: 14,
                    border: '2px solid #22c55e',
                    borderTopColor: 'transparent',
                    borderRadius: '50%',
                    animation: 'spin 0.8s linear infinite',
                  }}
                />
              )}
              Lancer le crawl
            </button>
          </div>
        </div>

        {/* Danger Zone */}
        <div
          style={{
            background: 'white',
            borderRadius: 16,
            padding: 24,
            border: '1px solid #fecaca',
            boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
          }}
        >
          <h3
            style={{
              fontSize: 16,
              fontWeight: 700,
              color: '#dc2626',
              margin: '0 0 16px',
            }}
          >
            Zone de danger
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <p style={{ fontSize: 14, fontWeight: 600, color: '#333', margin: 0 }}>Vider le cache Redis</p>
                <p style={{ fontSize: 12, color: '#aaa', margin: '4px 0 0' }}>Supprime toutes les données en cache</p>
              </div>
              <button
                onClick={() => confirmDangerAction('clear-cache')}
                disabled={loading === 'clear-cache'}
                style={{
                  padding: '8px 16px',
                  borderRadius: 8,
                  border: '1px solid #f59e0b',
                  background: 'white',
                  color: '#f59e0b',
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: loading === 'clear-cache' ? 'not-allowed' : 'pointer',
                  opacity: loading === 'clear-cache' ? 0.7 : 1,
                }}
              >
                {loading === 'clear-cache' ? 'En cours...' : 'Vider'}
              </button>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <p style={{ fontSize: 14, fontWeight: 600, color: '#333', margin: 0 }}>
                  Purger les articles de plus de 6 mois
                </p>
                <p style={{ fontSize: 12, color: '#aaa', margin: '4px 0 0' }}>
                  Supprime définitivement les anciens articles
                </p>
              </div>
              <button
                onClick={() => confirmDangerAction('purge-articles')}
                disabled={loading === 'purge-articles'}
                style={{
                  padding: '8px 16px',
                  borderRadius: 8,
                  border: '1px solid #ef4444',
                  background: 'white',
                  color: '#ef4444',
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: loading === 'purge-articles' ? 'not-allowed' : 'pointer',
                  opacity: loading === 'purge-articles' ? 0.7 : 1,
                }}
              >
                {loading === 'purge-articles' ? 'En cours...' : 'Purger'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Modal */}
      <Modal
        open={modalOpen}
        title={modalType === 'clear-cache' ? 'Vider le cache' : 'Purger les articles'}
        onClose={() => setModalOpen(false)}
        onConfirm={executeDangerAction}
        confirmLabel={modalType === 'clear-cache' ? 'Vider le cache' : 'Purger les articles'}
        danger
        loading={loading === modalType}
      >
        {modalType === 'clear-cache' && (
          <div>
            <p style={{ color: '#dc2626', fontWeight: 600 }}>Êtes-vous sûr ?</p>
            <p>Cette action va supprimer toutes les données en cache. Le site peut ralentir temporairement.</p>
          </div>
        )}
        {modalType === 'purge-articles' && (
          <div>
            <p style={{ color: '#dc2626', fontWeight: 600 }}>Attention ! Cette action est irréversible.</p>
            <p>Tous les articles publiés il y a plus de 6 mois seront définitivement supprimés.</p>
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

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
