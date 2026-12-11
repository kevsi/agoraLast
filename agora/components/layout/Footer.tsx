'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import { Mail } from 'lucide-react';
import { buttonStyles } from '@/components/ui/button-styles';
import { newsletterAPI } from '@/lib/api';

type NewsletterState = 'idle' | 'loading' | 'success' | 'already' | 'error';

export const Footer: React.FC = () => {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<NewsletterState>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (state === 'loading') return;
    setState('loading');
    setErrorMessage('');
    try {
      const result = await newsletterAPI.subscribe(email);
      if (result.status === 'already') {
        setState('already');
      } else {
        setState('success');
      }
      setEmail('');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Inscription impossible, réessaie.');
      setState('error');
    }
  };

  return (
    <footer className="border-t border-line bg-bg">
      {/* Newsletter Section */}
      <div className="border-b border-line bg-surface-1">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <div className="grid items-center gap-8 md:grid-cols-2">
            <div>
              <h3 className="flex items-center gap-2.5 text-h3 font-semibold text-ink">
                <Mail aria-hidden="true" className="size-5 text-accent" />
                Restez informé
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                Recevez les meilleures actualités, débats et tutoriels directement dans votre
                boîte mail chaque semaine.
              </p>
            </div>
            <form onSubmit={handleNewsletter} noValidate={false} className="flex flex-col gap-2">
              <div className="flex gap-2">
                <label htmlFor="footer-newsletter-email" className="sr-only">
                  Email pour la newsletter
                </label>
              <input
                id="footer-newsletter-email"
                type="email"
                placeholder="Votre email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                className="h-11 flex-1 rounded-sm border border-line bg-surface-2 px-3.5 text-sm text-ink placeholder:text-ink-subtle focus:border-accent focus:outline-none"
              />
              <button
                type="submit"
                disabled={state === 'loading'}
                className={buttonStyles('primary', 'md')}
              >
                {state === 'loading'
                  ? 'Inscription…'
                  : state === 'success' || state === 'already'
                    ? 'Inscrit ✓'
                    : "S'inscrire"}
              </button>
              </div>
              <p aria-live="polite" className="min-h-5 text-sm">
                {state === 'success' && (
                  <span className="text-ink-muted">Inscription enregistrée — vérifie ta boîte mail.</span>
                )}
                {state === 'already' && (
                  <span className="text-ink-muted">Cet email était déjà inscrit à la newsletter.</span>
                )}
                {state === 'error' && (
                  <span role="alert" className="text-zone-pulse">
                    {errorMessage}
                  </span>
                )}
              </p>
            </form>
          </div>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="mx-auto max-w-6xl px-4 py-14">
        <div className="mb-12 grid gap-8 md:grid-cols-5">
          {/* Brand */}
          <div>
            <h4 className="font-wordmark text-lg tracking-[0.12em] text-ink">AGORA</h4>
            <p className="mt-3 text-sm leading-relaxed text-ink-muted">
              La place publique numérique où chaque voix compte.
            </p>
          </div>

          {/* Zones */}
          <div>
            <h5 className="mb-4 text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
              Zones
            </h5>
            <ul className="space-y-2 text-sm">
              {[
                { label: 'Explorer', href: '/articles' },
                { label: 'Actualités', href: '/pulse' },
                { label: 'Tutoriels', href: '/savoir' },
                { label: 'Avis', href: '/avis' },
                { label: 'Annonces', href: '/place' },
                { label: 'Forum', href: '/forum' },
              ].map(({ label, href }) => (
                <li key={href}>
                  <Link href={href} className="text-ink-muted transition-colors hover:text-ink">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Popular */}
          <div>
            <h5 className="mb-4 text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
              Populaire
            </h5>
            <ul className="space-y-2 text-sm">
              {[
                { label: 'Trending', href: '/pulse?sort=trending' },
                { label: 'Mieux notés', href: '/savoir/top' },
                { label: 'Hall of Fame', href: '/forum/hall-of-fame' },
                { label: 'Top vendeurs', href: '/place?sort=reputation' },
                { label: 'Débats chauds', href: '/avis/confrontations' },
              ].map(({ label, href }) => (
                <li key={href}>
                  <Link href={href} className="text-ink-muted transition-colors hover:text-ink">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Community */}
          <div>
            <h5 className="mb-4 text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
              Communauté
            </h5>
            <ul className="space-y-2 text-sm">
              {[
                { label: 'Charte', href: '/charte' },
                { label: 'Profils', href: '/profil' },
                { label: 'Signalements', href: '/admin/signalements' },
                { label: 'Dossiers', href: '/dossiers' },
              ].map(({ label, href }) => (
                <li key={href}>
                  <Link href={href} className="text-ink-muted transition-colors hover:text-ink">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h5 className="mb-4 text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
              Légal
            </h5>
            <ul className="space-y-2 text-sm">
              {[
                { label: 'À propos', href: '/' },
                { label: 'Mentions légales', href: '/mentions' },
                { label: 'Confidentialité', href: '/privacy' },
                { label: 'Cookies', href: '/cookies' },
                { label: 'Contact', href: '/contact' },
              ].map(({ label, href }) => (
                <li key={href}>
                  <Link href={href} className="text-ink-muted transition-colors hover:text-ink">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-line pt-8">
          <div className="flex flex-col items-center justify-between gap-4 text-sm text-ink-subtle md:flex-row">
            <p>© 2026 AGORA — Plateforme communautaire. Tous droits réservés.</p>
            <div className="flex gap-5">
              <a href="#" className="transition-colors hover:text-ink">Twitter</a>
              <a href="#" className="transition-colors hover:text-ink">Discord</a>
              <a href="#" className="transition-colors hover:text-ink">GitHub</a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
