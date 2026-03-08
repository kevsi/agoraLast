import { User } from './user';

export interface Annonce {
  id: string;
  title: string;
  description: string;
  price?: number;
  date: string;
  author: User;
  category?: string;
  slug?: string;
}
