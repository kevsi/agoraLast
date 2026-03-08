const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

async function fetchAPI<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = typeof window !== 'undefined'
    ? localStorage.getItem('agora_token')
    : null;

  const res = await fetch(`${API_URL}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
    ...options,
  });

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.message || 'Erreur API');
  }

  return res.json();
}

// ── Auth ──────────────────────────────────────────────
export const authAPI = {
  register: (data: { username: string; email: string; password: string }) =>
    fetchAPI<{ accessToken: string; user: unknown }>('/auth/register', { 
      method: 'POST', 
      body: JSON.stringify(data) 
    }),

  login: (data: { email: string; password: string }) =>
    fetchAPI<{ accessToken: string; user: unknown }>('/auth/login', { 
      method: 'POST', 
      body: JSON.stringify(data) 
    }),
};

// ── Users ─────────────────────────────────────────────
export const usersAPI = {
  getAll: (params?: { page?: number; limit?: number; search?: string }) => {
    const query = new URLSearchParams(params as Record<string, string>).toString();
    return fetchAPI<{ data: unknown[]; meta: unknown }>(`/users${query ? `?${query}` : ''}`);
  },
  getOne: (id: string) => fetchAPI<unknown>(`/users/${id}`),
  search: (query: string, limit = 5) =>
    fetchAPI<{ data: unknown[]; meta: unknown }>(`/users?search=${encodeURIComponent(query)}&limit=${limit}`),
};

// ── Articles ──────────────────────────────────────────
export const articlesAPI = {
  getAll: (params?: { zone?: string; page?: number }) => {
    const query = new URLSearchParams(params as Record<string, string>).toString();
    return fetchAPI<{ data: unknown[]; meta: unknown }>(`/articles${query ? `?${query}` : ''}`);
  },
  getOne: (slug: string) => fetchAPI<unknown>(`/articles/slug/${slug}`),
  create: (data: unknown) =>
    fetchAPI('/articles', { method: 'POST', body: JSON.stringify(data) }),
  share: (id: number) =>
    fetchAPI<{ sharesCount: number }>(`/articles/${id}/share`, { method: 'POST' }),
};

// ── Comments ──────────────────────────────────────────
export const commentsAPI = {
  getAll: (targetId: number, targetType: string, page = 1, limit = 10) =>
    fetchAPI<any>(`/comments?targetId=${targetId}&targetType=${targetType}&page=${page}&limit=${limit}`),

  getReplies: (commentId: number) =>
    fetchAPI<any>(`/comments/${commentId}/replies`),

  create: (data: { content: string; targetId: number; targetType: string; parentId?: number }) =>
    fetchAPI<any>('/comments', { method: 'POST', body: JSON.stringify(data) }),

  update: (id: number, content: string) =>
    fetchAPI<any>(`/comments/${id}`, { method: 'PATCH', body: JSON.stringify({ content }) }),

  delete: (id: number) =>
    fetchAPI<any>(`/comments/${id}`, { method: 'DELETE' }),

  like: (id: number) =>
    fetchAPI<any>(`/comments/${id}/like`, { method: 'POST' }),

  unlike: (id: number) =>
    fetchAPI<any>(`/comments/${id}/like`, { method: 'DELETE' }),

  // Pinning
  pin: (id: number) =>
    fetchAPI<any>(`/comments/${id}/pin`, { method: 'POST' }),

  unpin: (id: number) =>
    fetchAPI<any>(`/comments/${id}/pin`, { method: 'DELETE' }),

  // Reporting
  report: (id: number, data: { reason: string; details?: string }) =>
    fetchAPI<any>('/signalements', {
      method: 'POST',
      body: JSON.stringify({
        targetId: id,
        targetType: 'comment',
        reason: data.reason,
        description: data.details,
      }),
    }),

  // Legacy
  getByArticle: (articleId: string) => 
    fetchAPI<any>(`/comments?targetId=${articleId}&targetType=article`),
};

// ── Avis ──────────────────────────────────────────────
export const avisAPI = {
  getChoices: (articleId: number) =>
    fetchAPI<any>(`/avis/${articleId}/choices`),

  createChoices: (articleId: number, data: any) =>
    fetchAPI<any>(`/avis/${articleId}/choices`, { method: 'POST', body: JSON.stringify(data) }),

  vote: (articleId: number, choiceId: number) =>
    fetchAPI<any>(`/avis/${articleId}/vote`, { method: 'POST', body: JSON.stringify({ choiceId }) }),

  getResults: (articleId: number) =>
    fetchAPI<any>(`/avis/${articleId}/results`),
};

// ── Votes ─────────────────────────────────────────────
export const votesAPI = {
  vote: (data: { targetId: string; targetType: string; value: number }) =>
    fetchAPI('/votes', { method: 'POST', body: JSON.stringify(data) }),
  getByTarget: (targetId: string, targetType: string) => 
    fetchAPI<unknown[]>(`/votes/target/${targetId}/${targetType}`),
};

// ── Reactions ─────────────────────────────────────────
export const reactionsAPI = {
  react: (data: { targetId: string; targetType: string; type: string }) =>
    fetchAPI('/reactions', { method: 'POST', body: JSON.stringify(data) }),
  getByTarget: (targetId: string, targetType: string) => 
    fetchAPI<unknown[]>(`/reactions/target/${targetId}/${targetType}`),
};

// ── Annonces ─────────────────────────────────────────
export const annoncesAPI = {
  getAll: () => fetchAPI<{ data: unknown[]; meta: unknown }>('/annonces'),
  getOne: (id: string | number) => fetchAPI<unknown>(`/annonces/${id}`),
  share: (id: number) =>
    fetchAPI<{ sharesCount: number }>(`/annonces/${id}/share`, { method: 'POST' }),
  create: (data: unknown) =>
    fetchAPI('/annonces', { method: 'POST', body: JSON.stringify(data) }),
};

// ── Forum ─────────────────────────────────────────────
export const forumAPI = {
  getDebates: (params?: { page?: number }) => {
    const query = new URLSearchParams(params as Record<string, string>).toString();
    return fetchAPI<{ data: unknown[]; meta: unknown }>(`/forum/debates${query ? `?${query}` : ''}`);
  },
  getOne: (id: string) => fetchAPI<unknown>(`/forum/debates/${id}`),
  getArguments: (debateId: string) => fetchAPI<unknown[]>(`/forum/debates/${debateId}/arguments`),
  share: (id: number) =>
    fetchAPI<{ sharesCount: number }>(`/forum/debates/${id}/share`, { method: 'POST' }),
  createDebate: (data: unknown) =>
    fetchAPI('/forum/debates', { method: 'POST', body: JSON.stringify(data) }),
  createArgument: (data: unknown) =>
    fetchAPI('/forum/arguments', { method: 'POST', body: JSON.stringify(data) }),
};

// ── Trending ──────────────────────────────────────────
export const trendingAPI = {
  getArticles: () => fetchAPI<unknown[]>('/trending/articles'),
  getDebates: () => fetchAPI<unknown[]>('/trending/debates'),
  getFeatured: () => fetchAPI<unknown[]>('/trending/featured'),
};

// ── Search ────────────────────────────────────────────
export const searchAPI = {
  search: (q: string) => fetchAPI<{ articles: unknown[]; debates: unknown[]; annonces: unknown[]; users: unknown[] }>(`/search?q=${encodeURIComponent(q)}`),
};

// ── Signalements ─────────────────────────────────────
export const signalementsAPI = {
  create: (data: unknown) =>
    fetchAPI('/signalements', { method: 'POST', body: JSON.stringify(data) }),
  getAll: () => fetchAPI<{ data: unknown[]; meta: unknown }>('/signalements'),
};

// ── Notifications ───────────────────────────────────
export const notificationsAPI = {
  getAll: () => fetchAPI<{ data: unknown[] }>('/notifications'),
  markAsRead: (id: string) => fetchAPI<unknown>(`/notifications/${id}/read`, { method: 'PUT' }),
  markAllAsRead: () => fetchAPI('/notifications/read-all', { method: 'PUT' }),
};

// Legacy exports for backward compatibility
export function fetchArticles() {
  return articlesAPI.getAll();
}

export function fetchArticleBySlug(slug: string) {
  return articlesAPI.getOne(slug);
}

export function fetchAnnonces() {
  return annoncesAPI.getAll();
}

export function fetchAnnonceById(id: string) {
  return annoncesAPI.getOne(id);
}

export function fetchDebats() {
  return forumAPI.getDebates();
}

export function fetchDebatById(id: string) {
  return forumAPI.getOne(id);
}

export function searchAll(query: string) {
  return searchAPI.search(query);
}

// ── Admin ────────────────────────────────────────────
export const adminAPI = {
  getStats: () => fetchAPI<any>('/admin/stats'),
  
  // Users
  getUsers: (params?: { page?: number; limit?: number; search?: string; role?: string; status?: string }) => {
    const query = new URLSearchParams(params as Record<string, string>).toString();
    return fetchAPI<any>(`/admin/users${query ? `?${query}` : ''}`);
  },
  getUser: (id: string) => fetchAPI<any>(`/admin/users/${id}`),
  updateUserRole: (id: string, role: string) => 
    fetchAPI<any>(`/admin/users/${id}/role`, { method: 'PATCH', body: JSON.stringify({ role }) }),
  banUser: (id: string, reason: string) => 
    fetchAPI<any>(`/admin/users/${id}/ban`, { method: 'PATCH', body: JSON.stringify({ reason }) }),
  unbanUser: (id: string) => 
    fetchAPI<any>(`/admin/users/${id}/unban`, { method: 'PATCH' }),
  deleteUser: (id: string) => 
    fetchAPI<any>(`/admin/users/${id}`, { method: 'DELETE' }),
  
  // Articles
  getArticles: (params?: { page?: number; limit?: number; zone?: string; status?: string }) => {
    const query = new URLSearchParams(params as Record<string, string>).toString();
    return fetchAPI<any>(`/admin/articles${query ? `?${query}` : ''}`);
  },
  updateArticleStatus: (id: string, status: string) => 
    fetchAPI<any>(`/admin/articles/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  deleteArticle: (id: string) => 
    fetchAPI<any>(`/admin/articles/${id}`, { method: 'DELETE' }),
  
  // Annonces
  getAnnonces: (params?: { page?: number; limit?: number; status?: string }) => {
    const query = new URLSearchParams(params as Record<string, string>).toString();
    return fetchAPI<any>(`/admin/annonces${query ? `?${query}` : ''}`);
  },
  updateAnnonceStatus: (id: string, status: string) => 
    fetchAPI<any>(`/admin/annonces/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  deleteAnnonce: (id: string) => 
    fetchAPI<any>(`/admin/annonces/${id}`, { method: 'DELETE' }),
  
  // Debates
  getDebates: (params?: { page?: number; limit?: number }) => {
    const query = new URLSearchParams(params as Record<string, string>).toString();
    return fetchAPI<any>(`/admin/debates${query ? `?${query}` : ''}`);
  },
  deleteDebate: (id: string) => 
    fetchAPI<any>(`/admin/debates/${id}`, { method: 'DELETE' }),
  
  // Signalements
  getSignalements: (params?: { page?: number; limit?: number; status?: string; type?: string }) => {
    const query = new URLSearchParams(params as Record<string, string>).toString();
    return fetchAPI<any>(`/admin/signalements${query ? `?${query}` : ''}`);
  },
  resolveSignalement: (id: string, action: string) => 
    fetchAPI<any>(`/admin/signalements/${id}/resolve`, { method: 'PATCH', body: JSON.stringify({ action }) }),
  
  // Admins
  getAdmins: () => fetchAPI<any[]>('/admin/admins'),
  promoteUser: (userId: number, role: string) => 
    fetchAPI<any>('/admin/admins', { method: 'POST', body: JSON.stringify({ userId, role }) }),
  demoteAdmin: (id: string) => 
    fetchAPI<any>(`/admin/admins/${id}`, { method: 'DELETE' }),
  
  // Logs
  getLogs: (params?: { page?: number; limit?: number; adminId?: number; action?: string }) => {
    const query = new URLSearchParams(params as Record<string, string>).toString();
    return fetchAPI<any>(`/admin/logs${query ? `?${query}` : ''}`);
  },
};
