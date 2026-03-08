import type { StatCard, Signalement, User, Article, Annonce, AdminLog } from '../types';

// Stats
export const STATS: StatCard[] = [
  {
    label: 'Utilisateurs',
    value: '12,847',
    icon: '👥',
    trend: 'up',
    trendValue: '8.5%',
    trendLabel: 'depuis hier',
    color: '#6366f1',
  },
  {
    label: 'Articles publiés',
    value: '3,294',
    icon: '📰',
    trend: 'up',
    trendValue: '1.3%',
    trendLabel: 'cette semaine',
    color: '#22c55e',
  },
  {
    label: 'Revenus ads',
    value: '$2,840',
    icon: '💰',
    trend: 'down',
    trendValue: '4.2%',
    trendLabel: 'depuis hier',
    color: '#f59e0b',
  },
  {
    label: 'Signalements',
    value: '47',
    icon: '⚠️',
    trend: 'up',
    trendValue: '1.8%',
    trendLabel: 'en attente',
    color: '#ef4444',
  },
];

// Recent Signalements
export const RECENT_SIGNALEMENTS: Signalement[] = [
  { id: 1, user: 'marc_dupont', content: "Article sur l'IA", reason: 'Désinformation', date: '12.03.2026 - 14:22', status: 'pending' },
  { id: 2, user: 'sarah_k', content: 'Annonce emploi #482', reason: 'Spam', date: '12.03.2026 - 11:05', status: 'resolved' },
  { id: 3, user: 'le_pierre', content: 'Débat télétravail', reason: 'Harcèlement', date: '11.03.2026 - 18:40', status: 'pending' },
  { id: 4, user: 'amira_b', content: 'Tuto React #12', reason: 'Plagiat', date: '11.03.2026 - 09:12', status: 'pending' },
  { id: 5, user: 'tom_web', content: 'Commentaire #7821', reason: 'Insultes', date: '10.03.2026 - 22:55', status: 'resolved' },
];

// Activity data
export const ACTIVITY_DATA = [45, 72, 58, 90, 63, 88, 76, 95, 70, 84, 61, 93, 78, 55];

// Zone breakdown
export const ZONE_DATA = [
  { label: 'PULSE', percentage: 34, color: '#ef4444' },
  { label: 'SAVOIR', percentage: 27, color: '#3b82f6' },
  { label: 'AVIS', percentage: 18, color: '#8b5cf6' },
  { label: 'PLACE', percentage: 12, color: '#22c55e' },
  { label: 'FORUM', percentage: 9, color: '#f59e0b' },
];

// Users
export const MOCK_USERS: User[] = [
  { id: 1, username: 'john_doe', email: 'john@example.com', role: 'user', reputation: 1250, isActive: true, createdAt: '2025-01-15' },
  { id: 2, username: 'jane_smith', email: 'jane@example.com', role: 'moderator', reputation: 3400, isActive: true, createdAt: '2024-06-20' },
  { id: 3, username: 'admin_agora', email: 'admin@agora.com', role: 'admin', reputation: 5000, isActive: true, createdAt: '2024-01-01' },
  { id: 4, username: 'banned_user', email: 'banned@example.com', role: 'user', reputation: 0, isActive: false, createdAt: '2025-03-01' },
  { id: 5, username: 'content_creator', email: 'creator@example.com', role: 'admin', reputation: 4200, isActive: true, createdAt: '2024-08-10' },
];

// Articles
export const MOCK_ARTICLES: Article[] = [
  { id: 1, title: "L'IA va-t-elle remplacer les développeurs ?", zone: 'PULSE', author: 'john_doe', likes: 234, reports: 0, createdAt: '2026-03-05', status: 'published' },
  { id: 2, title: 'Guide: Comment créer son premier site web', zone: 'SAVOIR', author: 'jane_smith', likes: 567, reports: 2, createdAt: '2026-03-04', status: 'published' },
  { id: 3, title: 'Avis: Le meilleur laptop pour le développement', zone: 'AVIS', author: 'tech_review', likes: 123, reports: 5, createdAt: '2026-03-03', status: 'pending' },
  { id: 4, title: 'Annonce: Recrutement développeur fullstack', zone: 'PLACE', author: 'hr_company', likes: 45, reports: 0, createdAt: '2026-03-02', status: 'published' },
  { id: 5, title: 'Débat: Le télétravail c\'est bien ?', zone: 'FORUM', author: 'discussion_starter', likes: 890, reports: 12, createdAt: '2026-03-01', status: 'hidden' },
];

// Annonces
export const MOCK_ANNONCES: Annonce[] = [
  { id: 1, title: 'MacBook Pro M3 à vendre', author: 'seller1', price: 1800, createdAt: '2026-03-06', status: 'active' },
  { id: 2, title: 'Appartement Paris 15e', author: 'immo_agent', price: 250000, createdAt: '2026-03-05', status: 'active' },
  { id: 3, title: 'Offre d\'emploi: Développeur React', author: 'tech_company', price: 0, createdAt: '2026-03-04', status: 'active' },
  { id: 4, title: 'Colocation Lyon', author: 'roommate_finder', price: 600, createdAt: '2026-03-03', status: 'pending' },
];

// Logs
export const MOCK_LOGS: AdminLog[] = [
  { id: 1, admin: 'admin_agora', action: 'Bannissement', target: 'banned_user', details: 'Spam répété', createdAt: '2026-03-07 14:30' },
  { id: 2, admin: 'content_creator', action: 'Publication', target: 'Article #123', details: 'Approuvé', createdAt: '2026-03-07 13:15' },
  { id: 3, admin: 'jane_smith', action: 'Modération', target: 'Commentaire #5678', details: 'Avertissement envoyé', createdAt: '2026-03-07 12:00' },
  { id: 4, admin: 'admin_agora', action: 'Promotion', target: 'john_doe', details: 'Devenu modérateur', createdAt: '2026-03-06 16:45' },
  { id: 5, admin: 'content_creator', action: 'Suppression', target: 'Article #99', details: 'Contenu inapproprié', createdAt: '2026-03-06 11:20' },
];
