'use client';

import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';
import { authAPI } from '@/lib/api';
import { AuthUser, AuthResponse } from '@/types/index';

// Lazy initializer for user from localStorage
const getInitialUser = (): AuthUser | null => {
  if (typeof window === 'undefined') return null;
  const token = localStorage.getItem('agora_token');
  const savedUser = localStorage.getItem('agora_user');
  if (token && savedUser) {
    try {
      return JSON.parse(savedUser);
    } catch {
      localStorage.removeItem('agora_token');
      localStorage.removeItem('agora_user');
    }
  }
  return null;
};

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (username: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
  updateUser: (user: AuthUser | null) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(getInitialUser);
  // Start with loading = true to avoid flash during SSR/hydration
  const [loading, setLoading] = useState<boolean>(true);

  // Set loading to false after hydration is complete
  useEffect(() => {
    setLoading(false);
  }, []);

  // Listen for token expiration events from api.ts
  useEffect(() => {
    const handleTokenExpired = () => {
      setUser(null);
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('agora:tokenExpired', handleTokenExpired);
    }

    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('agora:tokenExpired', handleTokenExpired);
      }
    };
  }, []);

  const login = async (email: string, password: string) => {
    const res = await authAPI.login({ email, password }) as AuthResponse;
    localStorage.setItem('agora_token', res.accessToken);
    localStorage.setItem('agora_user', JSON.stringify(res.user));
    setUser(res.user);
  };

  const register = async (username: string, email: string, password: string) => {
    const res = await authAPI.register({ username, email, password }) as AuthResponse;
    localStorage.setItem('agora_token', res.accessToken);
    localStorage.setItem('agora_user', JSON.stringify(res.user));
    setUser(res.user);
  };

  const logout = () => {
    localStorage.removeItem('agora_token');
    localStorage.removeItem('agora_user');
    setUser(null);
  };

  // Expose setUser for external updates (e.g., when token expires)
  const updateUser = (newUser: AuthUser | null) => {
    setUser(newUser);
  };

  return (
    <AuthContext.Provider 
      value={{
        user,
        loading,
        login,
        register,
        logout,
        isAuthenticated: !!user,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
