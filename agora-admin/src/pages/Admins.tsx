import { useState, useEffect, useCallback } from 'react';
import Modal from '../components/Modal';
import { getAdmins, promoteUser, demoteAdmin, getUsers } from '../services/api';

// Types
interface Admin {
  id: number;
  username: string;
  email: string;
  role: 'moderator' | 'admin';
  reputation: number;
  createdAt: string;
}

interface User {
  id: number;
  username: string;
  email: string;
}

const ROLE_COLORS: Record<string, { bg: string; text: string }> = {
  admin: { bg: '#fee2e2', text: '#dc2626' },
  moderator: { bg: '#dbeafe', text: '#2563eb' },
};

export default function Admins() {
  // State
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [loading, setLoading] = useState(true);
  const [availableUsers, setAvailableUsers] = useState<User[]>([]);
  
  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState<'promote' | 'demote' | null>(null);
  const [selectedAdmin, setSelectedAdmin] = useState<Admin | null>(null);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [newRole, setNewRole] = useState<'moderator' | 'admin'>('moderator');
  const [searchQuery, setSearchQuery] = useState('');
  const [modalLoading, setModalLoading] = useState(false);
  
  // Toast state
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Show toast notification
  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Get current user from localStorage
  const currentUser = JSON.parse(localStorage.getItem('admin_user') || '{}');

  // Fetch admins from API
  const fetchAdmins = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getAdmins();
      setAdmins(data.admins || data);
    } catch (error) {
      console.error('Error fetching admins:', error);
      // Mock data fallback
      setAdmins([
        { id: 1, username: 'admin_agora', email: 'admin@agora.com', role: 'admin', reputation: 5000, createdAt: '2023-12-01' },
        { id: 2, username: 'content_manager', email: 'content@agora.com', role: 'admin', reputation: 2500, createdAt: '2024-01-15' },
        { id: 3, username: 'moderator_1', email: 'mod1@agora.com', role: 'moderator', reputation: 1200, createdAt: '2024-02-01' },
      ]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAdmins();
  }, [fetchAdmins]);

  // Search users for promotion
  const searchUsers = async (query: string) => {
    if (query.length < 2) {
      setAvailableUsers([]);
      return;
    }
    try {
      const data = await getUsers({ search: query });
      // Filter out existing admins
      const adminIds = admins.map(a => a.id);
      const regularUsers = Array.isArray(data) ? data.filter((u: User) => !adminIds.includes(u.id)) : [];
      setAvailableUsers(regularUsers.slice(0, 5));
    } catch (error) {
      console.error('Error searching users:', error);
    }
  };

  // Handlers
  const handlePromote = () => {
    setSelectedUser(null);
    setSearchQuery('');
    setNewRole('moderator');
    setAvailableUsers([]);
    setModalType('promote');
    setModalOpen(true);
  };

  const handleDemote = (admin: Admin) => {
    setSelectedAdmin(admin);
    setModalType('demote');
    setModalOpen(true);
  };

  const confirmPromote = async () => {
    if (!selectedUser) {
      showToast('Veuillez sélectionner un utilisateur', 'error');
      return;
    }
    
    setModalLoading(true);
    try {
      await promoteUser(selectedUser.id, newRole);
      showToast(`${selectedUser.username} a été promu ${newRole}`, 'success');
      setModalOpen(false);
      fetchAdmins();
    } catch (error: unknown) {
      console.error('Action error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Une erreur est survenue';
      showToast(errorMessage, 'error');
    } finally {
      setModalLoading(false);
    }
  };

  const confirmDemote = async () => {
    if (!selectedAdmin) return;
    
    // Prevent self-demotion
    if (selectedAdmin.id === currentUser.id) {
      showToast('Vous ne pouvez pas vous rétrograder vous-même', 'error');
      return;
    }
    
    setModalLoading(true);
    try {
      await demoteAdmin(selectedAdmin.id);
      showToast(`${selectedAdmin.username} a été rétrogradé`, 'success');
      setModalOpen(false);
      fetchAdmins();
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
      <div style={{ marginBottom: 28, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 style={{ fontSize: 26, fontWeight: 800, color: '#1a1a2e', margin: 0, letterSpacing: -0.5 }}>
            Administrateurs
          </h1>
          <p style={{ fontSize: 13, color: '#aaa', margin: '4px 0 0' }}>
            Gérer les droits d'administration
          </p>
        </div>
        <button
          onClick={handlePromote}
          style={{
            padding: '10px 20px',
            borderRadius: 10,
            border: 'none',
            background: '#6366f1',
            color: 'white',
            fontSize: 13,
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          + Promouvoir un utilisateur
        </button>
      </div>

      {/* Admins List */}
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
        ) : admins.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#aaa' }}>
            Aucun administrateur trouvé
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #f0f0f5' }}>
                {['Utilisateur', 'Email', 'Rôle', 'Réputation', 'Actions'].map((h) => (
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
              {admins.map((admin) => (
                <tr
                  key={admin.id}
                  style={{
                    borderBottom: '1px solid #f8f8fc',
                  }}
                >
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div
                        style={{
                          width: 36,
                          height: 36,
                          borderRadius: '50%',
                          background: '#1a1a2e',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: '#facc15',
                          fontWeight: 700,
                          fontSize: 14,
                        }}
                      >
                        {admin.username[0].toUpperCase()}
                      </div>
                      <span style={{ fontWeight: 600, color: '#333' }}>@{admin.username}</span>
                    </div>
                  </td>
                  <td style={{ padding: '14px 16px', color: '#555' }}>{admin.email}</td>
                  <td style={{ padding: '14px 16px' }}>
                    <span
                      style={{
                        background: ROLE_COLORS[admin.role]?.bg || '#f3f4f6',
                        color: ROLE_COLORS[admin.role]?.text || '#6b7280',
                        padding: '4px 10px',
                        borderRadius: 20,
                        fontSize: 11,
                        fontWeight: 700,
                        textTransform: 'uppercase',
                      }}
                    >
                      {admin.role}
                    </span>
                  </td>
                  <td style={{ padding: '14px 16px', fontWeight: 600, color: '#333' }}>
                    {admin.reputation.toLocaleString()}
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ display: 'flex', gap: 6 }}>
                      {admin.id !== currentUser.id && (
                        <button
                          onClick={() => handleDemote(admin)}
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
                          Rétrograder
                        </button>
                      )}
                      {admin.id === currentUser.id && (
                        <span style={{ fontSize: 11, color: '#aaa', fontStyle: 'italic' }}>
                          (vous)
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal */}
      <Modal
        open={modalOpen}
        title={modalType === 'promote' ? 'Promouvoir un utilisateur' : 'Rétrograder un administrateur'}
        onClose={() => setModalOpen(false)}
        onConfirm={modalType === 'promote' ? confirmPromote : confirmDemote}
        confirmLabel={modalType === 'promote' ? 'Promouvoir' : 'Rétrograder'}
        danger={modalType === 'demote'}
        loading={modalLoading}
      >
        {modalType === 'promote' && (
          <div>
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', marginBottom: 8, fontWeight: 600, color: '#333' }}>
                Rechercher un utilisateur
              </label>
              <input
                type="text"
                placeholder="Entrez un nom d'utilisateur..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  searchUsers(e.target.value);
                }}
                style={{
                  width: '100%',
                  padding: 12,
                  borderRadius: 8,
                  border: '1px solid #e5e7eb',
                  fontSize: 14,
                }}
              />
            </div>
            
            {/* Search Results */}
            {availableUsers.length > 0 && (
              <div style={{ marginBottom: 16, maxHeight: 150, overflowY: 'auto' }}>
                {availableUsers.map(user => (
                  <div
                    key={user.id}
                    onClick={() => setSelectedUser(user)}
                    style={{
                      padding: 10,
                      borderRadius: 8,
                      cursor: 'pointer',
                      background: selectedUser?.id === user.id ? '#f0f0ff' : '#f8f8fc',
                      marginBottom: 4,
                    }}
                  >
                    <span style={{ fontWeight: 600 }}>@{user.username}</span>
                    <span style={{ color: '#aaa', fontSize: 12, marginLeft: 8 }}>{user.email}</span>
                  </div>
                ))}
              </div>
            )}
            
            {selectedUser && (
              <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', marginBottom: 8, fontWeight: 600, color: '#333' }}>
                  Rôle à attribuer
                </label>
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value as 'moderator' | 'admin')}
                  style={{
                    width: '100%',
                    padding: 12,
                    borderRadius: 8,
                    border: '1px solid #e5e7eb',
                    fontSize: 14,
                    background: 'white',
                  }}
                >
                  <option value="moderator">Modérateur</option>
                  <option value="admin">Administrateur</option>
                </select>
              </div>
            )}
            
            {selectedUser && (
              <p style={{ fontSize: 13, color: '#666' }}>
                <strong>@{selectedUser.username}</strong> sera promu <strong>{newRole}</strong>.
              </p>
            )}
          </div>
        )}
        
        {modalType === 'demote' && (
          <div>
            <p>Êtes-vous sûr de vouloir rétrograder <strong>@{selectedAdmin?.username}</strong> ?</p>
            <p style={{ fontSize: 13, color: '#666', marginTop: 8 }}>
              Il perdra ses droits d'administration et deviendra un utilisateur обычный.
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
