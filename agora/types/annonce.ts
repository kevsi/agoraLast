export interface Annonce {
  id: number;
  title: string;
  description: string;
  price?: string;
  category: string;
  status?: string;
  authorId: number;
  authorName?: string;
  contactEmail?: string;
  contactPhone?: string;
  contact?: string;
  location?: string;
  currency?: string;
  images?: string[];
  isActive?: boolean;
  expiresAt?: string;
  reputationScore?: number;
  createdAt: string;
  updatedAt: string;
  sharesCount?: number;
}
