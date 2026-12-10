'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { AlertTriangle, Loader2, MessageSquare, Newspaper, Target, Zap } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { buttonStyles } from '@/components/ui/button-styles';

/** Les trois promesses affichées sous le formulaire : une icône du thème, un libellé. */
const BENEFITS = [
  { Icon: Newspaper, label: 'Actualités' },
  { Icon: MessageSquare, label: 'Débats' },
  { Icon: Target, label: 'Communauté' },
];

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const inviteToken = searchParams.get('invite');
  
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [inviteMessage, setInviteMessage] = useState('');

  useEffect(() => {
    if (inviteToken) {
      setInviteMessage('Tu as été invité à rejoindre AGORA ! Crée ton compte pour commencer.');
    }
  }, [inviteToken]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (password.length < 6) {
      setError('Le mot de passe doit contenir au moins 6 caractères');
      return;
    }
    
    setLoading(true);
    
    try {
      await register(username, email, password);
      router.push('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur d\'inscription');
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
          <h1 className="mb-2 text-center text-h3 font-semibold text-ink">Créer ton compte</h1>
          
          {inviteMessage && (
            <div
              role="status"
              className="mb-6 rounded-sm border border-line bg-surface-2 p-4 text-sm text-ink-muted"
            >
              {inviteMessage}
            </div>
          )}
          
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
            <div>
              <Input
                id="username"
                label="Nom d'utilisateur"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="pseudo_unique"
                required
              />
              <p className="mt-2 text-xs text-ink-subtle">Ce nom sera visible par tous les membres</p>
            </div>
            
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
              error={password && password.length < 6 ? 'Minimum 6 caractères' : undefined}
            />

            <div className="flex items-start gap-2 text-sm text-ink-muted">
              <input 
                id="accept-terms"
                type="checkbox" 
                className="mt-0.5 size-4 rounded-xs border border-line bg-surface-2 accent-accent" 
                required 
              />
              <label htmlFor="accept-terms">
                {"J'accepte les"}{' '}
                <a
                  href="#"
                  className="rounded-xs px-0.5 text-accent transition-colors duration-150 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  {"Conditions d'utilisation"}
                </a>
                {' '}et la{' '}
                <a
                  href="#"
                  className="rounded-xs px-0.5 text-accent transition-colors duration-150 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  Politique de confidentialité
                </a>
              </label>
            </div>
            
            <button 
              type="submit" 
              disabled={loading}
              className={buttonStyles('primary', 'lg', 'w-full')}
            >
              {loading ? (
                <>
                  <Loader2 aria-hidden="true" className="size-4 animate-spin" />
                  Inscription en cours...
                </>
              ) : (
                'Créer mon compte'
              )}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-ink-muted">
            Déjà un compte ?{' '}
            <Link
              href="/auth/login"
              className="rounded-xs px-1 font-medium text-accent transition-colors duration-150 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Se connecter
            </Link>
          </div>
        </div>

        {/* Bénéfices */}
        <div className="mt-8 grid grid-cols-3 gap-4 text-center">
          {BENEFITS.map(({ Icon, label }) => (
            <div key={label} className="p-2">
              <Icon aria-hidden="true" className="mx-auto mb-2 size-6 text-accent" />
              <div className="text-xs text-ink-muted">{label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
