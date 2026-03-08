import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('admin_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Don't redirect on any errors - just log and let the caller handle it
    console.warn('API Error:', error.response?.status, error.message);
    return Promise.reject(error);
  }
);

// Auth
export const login = async (email: string, password: string) => {
  const response = await api.post('/auth/login', { email, password });
  return response.data;
};

// Stats
export const getStats = async () => {
  const response = await api.get('/admin/stats');
  return response.data;
};

// Users
export const getUsers = async (params?: { page?: number; search?: string; role?: string; status?: string }) => {
  const response = await api.get('/admin/users', { params });
  return response.data;
};

export const updateUserRole = async (userId: number, role: string) => {
  const response = await api.patch(`/admin/users/${userId}/role`, { role });
  return response.data;
};

export const banUser = async (userId: number, reason: string, duration?: number) => {
  const response = await api.patch(`/admin/users/${userId}/ban`, { reason, duration });
  return response.data;
};

export const unbanUser = async (userId: number) => {
  const response = await api.patch(`/admin/users/${userId}/unban`);
  return response.data;
};

export const deleteUser = async (userId: number) => {
  const response = await api.delete(`/admin/users/${userId}`);
  return response.data;
};

// Articles
export const getArticles = async (params?: { page?: number; zone?: string; status?: string; reported?: boolean }) => {
  const response = await api.get('/admin/articles', { params });
  return response.data;
};

export const updateArticleStatus = async (articleId: number, status: string) => {
  const response = await api.patch(`/admin/articles/${articleId}/status`, { status });
  return response.data;
};

export const deleteArticle = async (articleId: number) => {
  const response = await api.delete(`/admin/articles/${articleId}`);
  return response.data;
};

// Annonces
export const getAnnonces = async (params?: { page?: number; status?: string }) => {
  const response = await api.get('/admin/annonces', { params });
  return response.data;
};

export const updateAnnonceStatus = async (annonceId: number, status: string) => {
  const response = await api.patch(`/admin/annonces/${annonceId}/status`, { status });
  return response.data;
};

export const deleteAnnonce = async (annonceId: number) => {
  const response = await api.delete(`/admin/annonces/${annonceId}`);
  return response.data;
};

// Debates
export const getDebates = async (params?: { page?: number }) => {
  const response = await api.get('/admin/debates', { params });
  return response.data;
};

export const deleteDebate = async (debateId: number) => {
  const response = await api.delete(`/admin/debates/${debateId}`);
  return response.data;
};

// Signalements
export const getSignalements = async (params?: { page?: number; status?: string; type?: string }) => {
  const response = await api.get('/admin/signalements', { params });
  return response.data;
};

export const resolveSignalement = async (signalementId: number, action: 'ignore' | 'warn' | 'remove') => {
  const response = await api.patch(`/admin/signalements/${signalementId}/resolve`, { action });
  return response.data;
};

// Admins
export const getAdmins = async () => {
  const response = await api.get('/admin/admins');
  return response.data;
};

export const promoteUser = async (userId: number, role: 'moderator' | 'admin') => {
  const response = await api.post('/admin/admins', { userId, role });
  return response.data;
};

export const demoteAdmin = async (adminId: number) => {
  const response = await api.delete(`/admin/admins/${adminId}`);
  return response.data;
};

// Logs
export const getLogs = async (params?: { page?: number; adminId?: string; action?: string; date?: string }) => {
  const response = await api.get('/admin/logs', { params });
  return response.data;
};

// Settings
export const getSettings = async () => {
  const response = await api.get('/admin/settings');
  return response.data;
};

export const updateSettings = async (settings: Record<string, unknown>) => {
  const response = await api.patch('/admin/settings', settings);
  return response.data;
};

export default api;
