'use client';
import React from 'react';
import Link from 'next/link';
import { Loader2, Lock } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { buttonStyles } from '@/components/ui/button-styles';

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
      <div className="flex justify-center py-20">
        <Loader2 aria-hidden="true" className="size-8 animate-spin text-accent" />
        <span className="sr-only">Chargement du profil</span>
      </div>
    );
  }

  return (
    <div className="py-20 text-center">
      <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-surface-3 text-ink-muted">
        <Lock aria-hidden="true" className="size-6" />
      </span>
      <h1 className="mx-auto mt-4 max-w-md text-h4 font-semibold text-ink">
        Vous devez être connecté pour accéder à votre profil
      </h1>
      <div className="mt-6 flex justify-center">
        <Link href="/auth/login" className={buttonStyles('primary', 'md')}>
          Se connecter
        </Link>
      </div>
    </div>
  );
}
