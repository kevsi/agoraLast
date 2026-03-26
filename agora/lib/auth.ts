import { User } from '@/types/user';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export async function login(email: string, password: string): Promise<User> {
  try {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      throw new Error('Login failed');
    }

    const data = await response.json();
    
    // Store token in localStorage
    if (typeof window !== 'undefined') {
      localStorage.setItem('agora_token', data.token);
      localStorage.setItem('agora_user', JSON.stringify(data.user));
    }

    return data.user;
  } catch (error) {
    throw new Error('Authentication failed');
  }
}

export async function logout() {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('agora_token');
    localStorage.removeItem('agora_user');
  }
}

export async function getCurrentUser(): Promise<User | null> {
  if (typeof window === 'undefined') return null;
  
  try {
    const token = localStorage.getItem('agora_token');
    if (!token) return null;

    const response = await fetch(`${API_URL}/auth/me`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      logout();
      return null;
    }

    return await response.json();
  } catch (error) {
    logout();
    return null;
  }
}
