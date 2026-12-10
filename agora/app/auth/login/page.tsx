'use client';

import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { AlertTriangle, Loader2, Zap } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { buttonStyles } from '@/components/ui/button-styles';

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    try {
      await login(email, password);
      router.push('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur de connexion');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-bg">
      {/* Fond du thème (dégradé maillé défini dans globals.css) */}
      <div aria-hidden="true" className="gradient-mesh pointer-events-none absolute inset-0 opacity-30" />

      <div className="relative z-10 w-full max-w-md p-6 sm:p-8">
        {/* Logo */}
        <div className="mb-8 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <Zap aria-hidden="true" className="size-7 text-accent" />
            <span className="font-wordmark text-h1 tracking-[0.14em] leading-none text-ink">
              AGORA
            </span>
          </Link>
          <p className="mt-2 text-sm text-ink-muted">La plateforme où chaque voix compte</p>
        </div>

        {/* Carte */}
        <div className="rounded-lg border border-line bg-surface-1 p-6 shadow-md sm:p-8">
          <h1 className="mb-6 text-center text-h3 font-semibold text-ink">Bon retour parmi nous !</h1>

          {error && (
            <div
              role="alert"
              className="mb-6 flex items-start gap-2 rounded-sm border border-zone-pulse/30 bg-zone-pulse/10 p-4 text-sm text-zone-pulse"
            >
              <AlertTriangle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <Input
              id="email"
              type="email"
              label="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ton@email.com"
              required
            />
            
            <Input
              id="password"
              type="password"
              label="Mot de passe"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />

            <div className="flex items-center justify-between gap-3 text-sm">
              <label className="flex items-center gap-2 text-ink-muted">
                <input 
                  type="checkbox" 
                  className="size-4 rounded-xs border border-line bg-surface-2 accent-accent" 
                  aria-label="Se souvenir de moi"
                />
                Se souvenir de moi
              </label>
              <a
                href="#"
                className="rounded-xs px-1 py-0.5 text-accent transition-colors duration-150 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                Mot de passe oublié ?
              </a>
            </div>
            
            <button 
              type="submit" 
              disabled={loading}
              className={buttonStyles('primary', 'lg', 'w-full')}
            >
              {loading ? (
                <>
                  <Loader2 aria-hidden="true" className="size-4 animate-spin" />
                  Connexion en cours...
                </>
              ) : (
                'Se connecter'
              )}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-ink-muted">
            Pas encore de compte ?{' '}
            <Link
              href="/auth/register"
              className="rounded-xs px-1 font-medium text-accent transition-colors duration-150 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Créer un compte
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
