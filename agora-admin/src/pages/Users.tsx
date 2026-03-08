import { useState, useEffect, useCallback } from 'react';
import Modal from '../components/Modal';
import { 
  getUsers, 
  updateUserRole, 
  banUser, 
  unbanUser, 
  deleteUser
} from '../services/api';

// Types
interface User {
  id: number;
  username: string;
  email: string;
  role: 'user' | 'moderator' | 'admin';
  reputation: number;
  isActive: boolean;
  createdAt: string;
}

type FilterType = 'all' | 'banned' | 'admin' | 'moderator';

const ROLE_COLORS: Record<string, { bg: string; text: string }> = {
  admin: { bg: '#fee2e2', text: '#dc2626' },
  moderator: { bg: '#dbeafe', text: '#2563eb' },
  user: { bg: '#f3f4f6', text: '#6b7280' },
};

export default function Users() {
  // State
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterType>('all');
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  
  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState<'ban' | 'unban' | 'delete' | 'role' | null>(null);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [modalLoading, setModalLoading] = useState(false);
  const [banReason, setBanReason] = useState('');
  const [newRole, setNewRole] = useState<string>('');
  
  // Toast state
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Show toast notification
  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Fetch users from API
  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string | number | undefined> = {
        page: currentPage,
        search: search || undefined,
      };
      
      if (filter === 'banned') params.status = 'banned';
      if (filter === 'admin') params.role = 'admin';
      if (filter === 'moderator') params.role = 'moderator';
      
      const data = await getUsers(params);
      
      if (data.users) {
        setUsers(data.users);
        setTotalPages(data.totalPages || 1);
      } else {
        // Fallback to mock data if API doesn't return expected format
        setUsers(data);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
      // Use mock data as fallback
      const MOCK_USERS: User[] = [
        { id: 1, username: 'john_doe', email: 'john@example.com', role: 'admin', reputation: 1250, isActive: true, createdAt: '2024-01-15' },
        { id: 2, username: 'jane_smith', email: 'jane@example.com', role: 'moderator', reputation: 890, isActive: true, createdAt: '2024-02-20' },
        { id: 3, username: 'bob_wilson', email: 'bob@example.com', role: 'user', reputation: 450, isActive: false, createdAt: '2024-03-10' },
        { id: 4, username: 'alice_jones', email: 'alice@example.com', role: 'user', reputation: 1200, isActive: true, createdAt: '2024-01-05' },
        { id: 5, username: 'charlie_b', email: 'charlie@example.com', role: 'admin', reputation: 2500, isActive: true, createdAt: '2023-12-01' },
      ];
      setUsers(MOCK_USERS);
    } finally {
      setLoading(false);
    }
  }, [currentPage, search, filter]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // Filter buttons
  const filters: { label: string; value: FilterType }[] = [
    { label: 'Tous', value: 'all' },
    { label: 'Bannis', value: 'banned' },
    { label: 'Admin', value: 'admin' },
    { label: 'Modérateur', value: 'moderator' },
  ];

  // Handlers
  const handleBan = (user: User) => {
    setSelectedUser(user);
    setModalType('ban');
    setBanReason('');
    setModalOpen(true);
  };

  const handleUnban = (user: User) => {
    setSelectedUser(user);
    setModalType('unban');
    setModalOpen(true);
  };

  const handleDelete = (user: User) => {
    setSelectedUser(user);
    setModalType('delete');
    setModalOpen(true);
  };

  const handleChangeRole = (user: User) => {
    setSelectedUser(user);
    setModalType('role');
    setNewRole(user.role);
    setModalOpen(true);
  };

  const handleViewProfile = (username: string) => {
    window.open(`/profil/${username}`, '_blank');
  };

  const confirmAction = async () => {
    if (!selectedUser || !modalType) return;
    
    setModalLoading(true);
    try {
      switch (modalType) {
        case 'ban':
          await banUser(selectedUser.id, banReason);
          showToast(`${selectedUser.username} a été banni`, 'success');
          break;
        case 'unban':
          await unbanUser(selectedUser.id);
          showToast(`${selectedUser.username} a été débanni`, 'success');
          break;
        case 'delete':
          await deleteUser(selectedUser.id);
          showToast(`${selectedUser.username} a été supprimé`, 'success');
          break;
        case 'role':
          await updateUserRole(selectedUser.id, newRole);
          showToast(`Rôle de ${selectedUser.username} mis à jour`, 'success');
          break;
      }
      setModalOpen(false);
      fetchUsers();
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
          Utilisateurs
        </h1>
        <p style={{ fontSize: 13, color: '#aaa', margin: '4px 0 0' }}>
          Gérer les utilisateurs de la plateforme
        </p>
      </div>

      {/* Search Bar */}
      <div style={{ marginBottom: 20 }}>
        <input
          type="text"
          placeholder="Rechercher un utilisateur..."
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
        ) : users.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#aaa' }}>
            Aucun utilisateur trouvé
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #f0f0f5' }}>
                {['Utilisateur', 'Email', 'Rôle', 'Réputation', 'Membre depuis', 'Statut', 'Actions'].map((h) => (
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
              {users.map((user, idx) => (
                <tr
                  key={user.id}
                  style={{
                    borderBottom: '1px solid #f8f8fc',
                    background: idx % 2 === 0 ? 'white' : '#fafafa',
                  }}
                >
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: '50%',
                          background: '#1a1a2e',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: '#facc15',
                          fontWeight: 700,
                          fontSize: 12,
                        }}
                      >
                        {user.username[0].toUpperCase()}
                      </div>
                      <span style={{ fontWeight: 600, color: '#333' }}>@{user.username}</span>
                    </div>
                  </td>
                  <td style={{ padding: '14px 16px', color: '#555' }}>{user.email}</td>
                  <td style={{ padding: '14px 16px' }}>
                    <span
                      style={{
                        background: ROLE_COLORS[user.role]?.bg || '#f3f4f6',
                        color: ROLE_COLORS[user.role]?.text || '#6b7280',
                        padding: '4px 10px',
                        borderRadius: 20,
                        fontSize: 11,
                        fontWeight: 700,
                        textTransform: 'uppercase',
                      }}
                    >
                      {user.role}
                    </span>
                  </td>
                  <td style={{ padding: '14px 16px', fontWeight: 600, color: '#333' }}>
                    {user.reputation?.toLocaleString() || 0}
                  </td>
                  <td style={{ padding: '14px 16px', color: '#aaa', fontSize: 12 }}>
                    {user.createdAt}
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <span
                      style={{
                        background: user.isActive ? '#f0fdf4' : '#fef2f2',
                        color: user.isActive ? '#16a34a' : '#dc2626',
                        padding: '4px 10px',
                        borderRadius: 20,
                        fontSize: 11,
                        fontWeight: 700,
                      }}
                    >
                      {user.isActive ? 'Actif' : 'Banni'}
                    </span>
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <button
                        onClick={() => handleViewProfile(user.username)}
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
                        onClick={() => handleChangeRole(user)}
                        style={{
                          fontSize: 11,
                          fontWeight: 600,
                          padding: '5px 10px',
                          borderRadius: 6,
                          border: '1px solid #8b5cf6',
                          color: '#8b5cf6',
                          background: 'transparent',
                          cursor: 'pointer',
                        }}
                      >
                        Rôle
                      </button>
                      <button
                        onClick={() => user.isActive ? handleBan(user) : handleUnban(user)}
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
                        {user.isActive ? 'Bannir' : 'Débannir'}
                      </button>
                      <button
                        onClick={() => handleDelete(user)}
                        style={{
                          fontSize: 11,
                          fontWeight: 600,
                          padding: '5px 10px',
                          borderRadius: 6,
                          border: '1px solid #dc2626',
                          color: '#dc2626',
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
          modalType === 'ban' ? 'Bannir l\'utilisateur' :
          modalType === 'unban' ? 'Débannir l\'utilisateur' :
          modalType === 'delete' ? 'Supprimer l\'utilisateur' :
          'Modifier le rôle'
        }
        onClose={() => setModalOpen(false)}
        onConfirm={confirmAction}
        confirmLabel={
          modalType === 'ban' ? 'Bannir' :
          modalType === 'unban' ? 'Débannir' :
          modalType === 'delete' ? 'Supprimer' :
          'Enregistrer'
        }
        danger={modalType === 'ban' || modalType === 'delete'}
        loading={modalLoading}
      >
        {modalType === 'ban' && (
          <div>
            <p>Êtes-vous sûr de vouloir bannir <strong>@{selectedUser?.username}</strong> ?</p>
            <div style={{ marginTop: 16 }}>
              <label style={{ display: 'block', marginBottom: 8, fontWeight: 600, color: '#333' }}>
                Raison du bannissement
              </label>
              <textarea
                value={banReason}
                onChange={(e) => setBanReason(e.target.value)}
                placeholder="Motif du bannissement..."
                rows={3}
                style={{
                  width: '100%',
                  padding: 12,
                  borderRadius: 8,
                  border: '1px solid #e5e7eb',
                  fontSize: 14,
                  resize: 'vertical',
                  fontFamily: 'inherit',
                }}
              />
            </div>
          </div>
        )}
        {modalType === 'unban' && (
          <p>Êtes-vous sûr de vouloir débannir <strong>@{selectedUser?.username}</strong> ?</p>
        )}
        {modalType === 'delete' && (
          <div>
            <p style={{ color: '#dc2626', fontWeight: 600 }}>Attention ! Cette action est irréversible.</p>
            <p>Êtes-vous sûr de vouloir supprimer définitivement <strong>@{selectedUser?.username}</strong> ?</p>
          </div>
        )}
        {modalType === 'role' && (
          <div>
            <label style={{ display: 'block', marginBottom: 8, fontWeight: 600, color: '#333' }}>
              Nouveau rôle
            </label>
            <select
              value={newRole}
              onChange={(e) => setNewRole(e.target.value)}
              style={{
                width: '100%',
                padding: 12,
                borderRadius: 8,
                border: '1px solid #e5e7eb',
                fontSize: 14,
                background: 'white',
              }}
            >
              <option value="user">Utilisateur</option>
              <option value="moderator">Modérateur</option>
              <option value="admin">Administrateur</option>
            </select>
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
