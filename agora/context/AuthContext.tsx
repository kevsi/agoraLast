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
  // Le premier rendu client doit être identique au HTML du serveur (pas de session), sinon
  // React jette le HTML rendu et signale une erreur d'hydratation (#418) à chaque rechargement
  // d'un utilisateur connecté : la session est donc relue depuis localStorage dans un effet.
  const [user, setUser] = useState<AuthUser | null>(null);
  // Start with loading = true to avoid flash during SSR/hydration
  const [loading, setLoading] = useState<boolean>(true);

  // Relecture de la session après hydratation. La microtâche évite un rendu synchrone dans
  // le corps de l'effet (règle react-hooks/set-state-in-effect) ; le rendu reste dans la
  // même frame, la session est disponible avant toute interaction.
  useEffect(() => {
    void Promise.resolve().then(() => {
      setUser(getInitialUser());
      setLoading(false);
    });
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
