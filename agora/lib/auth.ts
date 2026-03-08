import { User } from '@/types/user';

export async function login(username: string, password: string): Promise<User> {
  // fake login
  return { id: '1', username, name: 'Demo User' };
}

export async function logout() {
  // stub
}
