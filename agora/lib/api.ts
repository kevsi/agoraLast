import type {
  Article,
  AuthUser,
  AuthResponse,
  Comment,
  PaginationMeta,
  PaginatedResponse,
  AvisChoice,
  AvisChoicesResult,
  Annonce,
  Debat,
  DebateArgument,
  Notification,
  Report,
  AdminStats,
  AdminLogPage,
  UserWithStats,
  SearchResults,
  TrendingArticle,
  TrendingDebate,
  Vote,
  Reaction,
  ReliabilityScore,
  Dossier,
  Badge,
  UserBadge,
} from '@/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

async function fetchAPI<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = typeof window !== 'undefined'
    ? localStorage.getItem('agora_token')
    : null;

  const res = await fetch(`${API_URL}${endpoint}`, {
    // no-store : sans ça, Next met les réponses en Data Cache et
    // router.refresh() renvoyait des listes périmées (mesuré 2026-12-12 :
    // une proposition créée n'apparaissait jamais après refresh).
    cache: 'no-store',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
    ...options,
  });

  if (res.status === 401) {
    // Token expired or invalid - clear localStorage and dispatch event for auth update
    if (typeof window !== 'undefined') {
      localStorage.removeItem('agora_token');
      localStorage.removeItem('agora_user');
      // Dispatch custom event to notify auth context to update state
      window.dispatchEvent(new Event('agora:tokenExpired'));
      // Only redirect if not already on login page
      if (!window.location.pathname.includes('/auth/login')) {
        window.location.href = '/auth/login?reason=token_expired';
      }
    }
    const error = await res.json();
    throw new Error(error.message || 'Session expirée. Veuillez vous reconnecter.');
  }

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.message || 'Erreur API');
  }

  return res.json();
}

// ── Newsletter ────────────────────────────────────────
export const newsletterAPI = {
  /** Inscription à la newsletter du footer. L'API est idempotente :
   * renvoie {status:'created'|'reactivated'|'already', emailSent}. */
  subscribe: (email: string) =>
    fetchAPI<{ status: 'created' | 'reactivated' | 'already'; emailSent: boolean }>(
      '/newsletter',
      { method: 'POST', body: JSON.stringify({ email }) },
    ),
};

// ── Auth ──────────────────────────────────────────────
export const authAPI = {
  register: (data: { username: string; email: string; password: string }) =>
    fetchAPI<AuthResponse>('/auth/register', { 
      method: 'POST', 
      body: JSON.stringify(data) 
    }),

  login: (data: { email: string; password: string }) =>
    fetchAPI<AuthResponse>('/auth/login', { 
      method: 'POST', 
      body: JSON.stringify(data) 
    }),
};

// ── Users ─────────────────────────────────────────────
export const usersAPI = {
  getAll: (params?: { page?: number; limit?: number; search?: string }) => {
    const query = new URLSearchParams(params as Record<string, string>).toString();
    return fetchAPI<PaginatedResponse<AuthUser>>(`/users${query ? `?${query}` : ''}`);
  },
  getOne: (id: string) => fetchAPI<AuthUser>(`/users/${id}`),
  search: (query: string, limit = 5) =>
    fetchAPI<PaginatedResponse<AuthUser>>(`/users?search=${encodeURIComponent(query)}&limit=${limit}`),
};

// ── Articles ──────────────────────────────────────────
export const articlesAPI = {
  getAll: (params?: { zone?: string; category?: string; sourceName?: string; page?: number; limit?: number; authorId?: number }) => {
    const query = new URLSearchParams(params as Record<string, string>).toString();
    return fetchAPI<PaginatedResponse<Article>>(`/articles${query ? `?${query}` : ''}`);
  },
  getOne: (slug: string) => fetchAPI<Article>(`/articles/slug/${slug}`),
  create: (data: Partial<Article>) =>
    fetchAPI<Article>('/articles', { method: 'POST', body: JSON.stringify(data) }),
  share: (id: number) =>
    fetchAPI<{ sharesCount: number }>(`/articles/${id}/share`, { method: 'POST' }),
  getByUser: (userId: number) =>
    fetchAPI<PaginatedResponse<Article>>(`/articles?authorId=${userId}`),
};

// ── Reliability (Thermometer of Truth) ─────────────────────
export const reliabilityAPI = {
  getScore: (articleId: number) =>
    fetchAPI<ReliabilityScore>(`/articles/${articleId}/reliability`),
  vote: (articleId: number, vote: 'fiable' | 'douteux' | 'faux') =>
    fetchAPI<ReliabilityScore>(`/articles/${articleId}/reliability`, { 
      method: 'POST', 
      body: JSON.stringify({ vote }) 
    }),
};

// ── Comments ──────────────────────────────────────────
export const commentsAPI = {
  getAll: (targetId: number, targetType: string, page = 1, limit = 10, sort = 'newest') =>
    fetchAPI<PaginatedResponse<Comment>>(`/comments?targetId=${targetId}&targetType=${targetType}&page=${page}&limit=${limit}&sort=${sort}`),

  getReplies: (commentId: number) =>
    fetchAPI<Comment[]>(`/comments/${commentId}/replies`),

  create: (data: { content: string; targetId: number; targetType: string; parentId?: number }) =>
    fetchAPI<Comment>('/comments', { method: 'POST', body: JSON.stringify(data) }),

  update: (id: number | string, content: string) =>
    fetchAPI<Comment>(`/comments/${id}`, { method: 'PATCH', body: JSON.stringify({ content }) }),

  delete: (id: number | string) =>
    fetchAPI<void>(`/comments/${id}`, { method: 'DELETE' }),

  like: (id: number | string) =>
    fetchAPI<Comment>(`/comments/${id}/like`, { method: 'POST' }),

  unlike: (id: number | string) =>
    fetchAPI<Comment>(`/comments/${id}/like`, { method: 'DELETE' }),

  // Pinning
  pin: (id: number | string) =>
    fetchAPI<Comment>(`/comments/${id}/pin`, { method: 'POST' }),

  unpin: (id: number | string) =>
    fetchAPI<Comment>(`/comments/${id}/pin`, { method: 'DELETE' }),

  // Reporting
  report: (id: number | string, data: { reason: string; details?: string }) =>
    fetchAPI<Report>('/signalements', {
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
    fetchAPI<PaginatedResponse<Comment>>(`/comments?targetId=${articleId}&targetType=article`),
};

// ── Avis ──────────────────────────────────────────────
export const avisAPI = {
  getChoices: (articleId: number) =>
    fetchAPI<AvisChoicesResult>(`/avis/${articleId}/choices`),

  createChoices: (
    articleId: number,
    data: {
      label: string;
      deadline: string;
      choices: { label: string; emoji: string; color: string }[];
    },
  ) =>
    fetchAPI<AvisChoice[]>(`/avis/${articleId}/choices`, { method: 'POST', body: JSON.stringify(data) }),

  vote: (articleId: number, choiceId: number) =>
    fetchAPI<AvisChoicesResult>(`/avis/${articleId}/vote`, { method: 'POST', body: JSON.stringify({ choiceId }) }),

  getResults: (articleId: number) =>
    fetchAPI<AvisChoicesResult>(`/avis/${articleId}/results`),
};

// ── Votes ─────────────────────────────────────────────
export const votesAPI = {
  // Contrat réel du DTO : `voteType: 'up' | 'down'` et un `targetId` **numérique**
  // (envoyer `value` ou une chaîne fait rejeter la requête en 400).
  vote: (data: { targetId: number; targetType: string; voteType: 'up' | 'down' }) =>
    fetchAPI<Vote>('/votes', { method: 'POST', body: JSON.stringify(data) }),
  getByTarget: (targetId: string, targetType: string) => 
    fetchAPI<Vote[]>(`/votes/target/${targetId}/${targetType}`),
};

// ── Reactions ─────────────────────────────────────────
export const reactionsAPI = {
  react: (data: { targetId: string; targetType: string; type: string }) =>
    fetchAPI<Reaction>('/reactions', { method: 'POST', body: JSON.stringify(data) }),
  getByTarget: (targetId: string, targetType: string) => 
    fetchAPI<Reaction[]>(`/reactions/target/${targetId}/${targetType}`),
};

// ── Annonces ─────────────────────────────────────────
export const annoncesAPI = {
  getAll: (params?: { authorId?: number }) => {
    const query = params?.authorId ? `?authorId=${params.authorId}` : '';
    return fetchAPI<PaginatedResponse<Annonce>>(`/annonces${query}`);
  },
  getOne: (id: string | number) => fetchAPI<Annonce>(`/annonces/${id}`),
  share: (id: number) =>
    fetchAPI<{ sharesCount: number }>(`/annonces/${id}/share`, { method: 'POST' }),
  create: (data: Partial<Annonce>) =>
    fetchAPI<Annonce>('/annonces', { method: 'POST', body: JSON.stringify(data) }),
  getByUser: (userId: number) =>
    fetchAPI<PaginatedResponse<Annonce>>(`/annonces?authorId=${userId}`),
};

// ── Forum ─────────────────────────────────────────────
export const forumAPI = {
  getDebates: (params?: { page?: number; limit?: number; authorId?: number }) => {
    const query = new URLSearchParams(params as Record<string, string>).toString();
    return fetchAPI<PaginatedResponse<Debat>>(`/forum/debates${query ? `?${query}` : ''}`);
  },
  getOne: (id: string) => fetchAPI<Debat>(`/forum/debates/${id}`),
  getArguments: (debateId: string) => fetchAPI<DebateArgument[]>(`/forum/debates/${debateId}/arguments`),
  share: (id: number) =>
    fetchAPI<{ sharesCount: number }>(`/forum/debates/${id}/share`, { method: 'POST' }),
  createDebate: (data: Partial<Debat>) =>
    fetchAPI<Debat>('/forum/debates', { method: 'POST', body: JSON.stringify(data) }),
  createArgument: (data: Partial<DebateArgument>) =>
    fetchAPI<DebateArgument>('/forum/arguments', { method: 'POST', body: JSON.stringify(data) }),
  getByUser: (userId: number) =>
    fetchAPI<PaginatedResponse<Debat>>(`/forum/debates?authorId=${userId}`),
};

// ── Trending ──────────────────────────────────────────
export const trendingAPI = {
  getArticles: () => fetchAPI<TrendingArticle[]>('/trending/articles'),
  getDebates: () => fetchAPI<TrendingDebate[]>('/trending/debates'),
  getFeatured: () => fetchAPI<Article[]>('/trending/featured'),
};

// ── Hall of Fame ──────────────────────────────────────
/**
 * Projection réellement renvoyée par `/hall-of-fame` (mesurée au curl) : les scores sont
 * souvent à 0, ce sont des champs réels et non des valeurs de repli.
 */
export interface HallOfFameResponse {
  period: string;
  topUsers: Array<{
    id: number;
    username: string;
    score: number;
    rank: number;
    badge?: string;
  }>;
  topArticles: Array<{
    id: number;
    title: string;
    slug: string;
    zone: string;
    score: number;
    rank: number;
  }>;
  generatedAt: string;
}

export const hallOfFameAPI = {
  getAll: () => fetchAPI<HallOfFameResponse>('/hall-of-fame'),
};

// ── Search ────────────────────────────────────────────
export const searchAPI = {
  search: (q: string) => fetchAPI<SearchResults>(`/search?q=${encodeURIComponent(q)}`),
};

// ── Signalements ─────────────────────────────────────
export const signalementsAPI = {
  create: (data: Partial<Report>) =>
    fetchAPI<Report>('/signalements', { method: 'POST', body: JSON.stringify(data) }),
  getAll: () => fetchAPI<PaginatedResponse<Report>>('/signalements'),
};

// ── Notifications ───────────────────────────────────
export const notificationsAPI = {
  getAll: () => fetchAPI<PaginatedResponse<Notification>>('/notifications'),
  markAsRead: (id: string) => fetchAPI<Notification>(`/notifications/${id}/read`, { method: 'PUT' }),
  markAllAsRead: () => fetchAPI<void>('/notifications/read-all', { method: 'PUT' }),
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
  getStats: () => fetchAPI<AdminStats>('/admin/stats'),
  
  // Users
  getUsers: (params?: { page?: number; limit?: number; search?: string; role?: string; status?: string }) => {
    const query = new URLSearchParams(params as Record<string, string>).toString();
    return fetchAPI<PaginatedResponse<UserWithStats>>(`/admin/users${query ? `?${query}` : ''}`);
  },
  getUser: (id: string) => fetchAPI<UserWithStats>(`/admin/users/${id}`),
  updateUserRole: (id: string, role: string) => 
    fetchAPI<UserWithStats>(`/admin/users/${id}/role`, { method: 'PATCH', body: JSON.stringify({ role }) }),
  banUser: (id: string, reason: string) => 
    fetchAPI<UserWithStats>(`/admin/users/${id}/ban`, { method: 'PATCH', body: JSON.stringify({ reason }) }),
  unbanUser: (id: string) => 
    fetchAPI<UserWithStats>(`/admin/users/${id}/unban`, { method: 'PATCH' }),
  deleteUser: (id: string) => 
    fetchAPI<void>(`/admin/users/${id}`, { method: 'DELETE' }),
  
  // Articles
  getArticles: (params?: { page?: number; limit?: number; zone?: string; status?: string }) => {
    const query = new URLSearchParams(params as Record<string, string>).toString();
    return fetchAPI<PaginatedResponse<Article>>(`/admin/articles${query ? `?${query}` : ''}`);
  },
  updateArticleStatus: (id: string, status: string) => 
    fetchAPI<Article>(`/admin/articles/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  deleteArticle: (id: string) => 
    fetchAPI<void>(`/admin/articles/${id}`, { method: 'DELETE' }),
  
  // Annonces
  getAnnonces: (params?: { page?: number; limit?: number; status?: string }) => {
    const query = new URLSearchParams(params as Record<string, string>).toString();
    return fetchAPI<PaginatedResponse<Annonce>>(`/admin/annonces${query ? `?${query}` : ''}`);
  },
  updateAnnonceStatus: (id: string, status: string) => 
    fetchAPI<Annonce>(`/admin/annonces/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  deleteAnnonce: (id: string) => 
    fetchAPI<void>(`/admin/annonces/${id}`, { method: 'DELETE' }),
  
  // Debates
  getDebates: (params?: { page?: number; limit?: number }) => {
    const query = new URLSearchParams(params as Record<string, string>).toString();
    return fetchAPI<PaginatedResponse<Debat>>(`/admin/debates${query ? `?${query}` : ''}`);
  },
  deleteDebate: (id: string) => 
    fetchAPI<void>(`/admin/debates/${id}`, { method: 'DELETE' }),
  
  // Signalements
  getSignalements: (params?: { page?: number; limit?: number; status?: string; type?: string }) => {
    const query = new URLSearchParams(params as Record<string, string>).toString();
    return fetchAPI<PaginatedResponse<Report>>(`/admin/signalements${query ? `?${query}` : ''}`);
  },
  resolveSignalement: (id: string, action: string) => 
    fetchAPI<Report>(`/admin/signalements/${id}/resolve`, { method: 'PATCH', body: JSON.stringify({ action }) }),
  
  // Admins
  getAdmins: () => fetchAPI<AuthUser[]>('/admin/admins'),
  promoteUser: (userId: number, role: string) => 
    fetchAPI<AuthUser>('/admin/admins', { method: 'POST', body: JSON.stringify({ userId, role }) }),
  demoteAdmin: (id: string) => 
    fetchAPI<AuthUser>(`/admin/admins/${id}`, { method: 'DELETE' }),
  
  // Logs
  getLogs: (params?: { page?: number; limit?: number; adminId?: number; action?: string }) => {
    const query = new URLSearchParams(
      Object.entries(params ?? {}).flatMap(([key, value]) =>
        value === undefined ? [] : [[key, String(value)]],
      ),
    ).toString();
    return fetchAPI<AdminLogPage>(`/admin/logs${query ? `?${query}` : ''}`);
  },
};
