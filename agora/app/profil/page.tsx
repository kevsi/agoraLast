'use client';
import React from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function ProfilPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      // Redirect to user's profile page
      router.push(`/profil/${user.username}`);
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin text-4xl">⏳</div>
      </div>
    );
  }

  return (
    <div className="text-center py-20">
      <p className="text-4xl mb-4">🔐</p>
      <p className="text-gray-300 mb-4">Vous devez être connecté pour accéder à votre profil</p>
      <a href="/auth/login" className="bg-yellow-400 hover:bg-yellow-300 text-gray-950 px-6 py-2 rounded-full font-semibold">
        Se connecter
      </a>
    </div>
  );
}
