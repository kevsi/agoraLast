// Types for the admin dashboard

export interface NavItem {
  label: string;
  icon: string;
  path: string;
  badge?: number;
}

export interface StatCard {
  label: string;
  value: string;
  icon: string;
  trend: 'up' | 'down';
  trendValue: string;
  trendLabel: string;
  color: string;
}

export interface User {
  id: number;
  username: string;
  email: string;
  role: 'user' | 'moderator' | 'admin';
  reputation: number;
  isActive: boolean;
  createdAt: string;
}

export interface Article {
  id: number;
  title: string;
  zone: string;
  author: string;
  likes: number;
  reports: number;
  createdAt: string;
  status: 'published' | 'hidden' | 'pending';
}

export interface Annonce {
  id: number;
  title: string;
  author: string;
  price: number;
  createdAt: string;
  status: 'active' | 'hidden' | 'pending';
}

export interface Signalement {
  id: number;
  user: string;
  content: string;
  reason: string;
  date: string;
  status: 'pending' | 'resolved';
}

export interface AdminLog {
  id: number;
  admin: string;
  action: string;
  target: string;
  details: string;
  createdAt: string;
}

export interface ActivityData {
  date: string;
  value: number;
}

export interface ZoneData {
  label: string;
  percentage: number;
  color: string;
}
