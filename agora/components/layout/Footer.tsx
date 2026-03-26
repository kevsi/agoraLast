'use client';
import React, { useState } from 'react';
import Link from 'next/link';

export const Footer: React.FC = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    setSubscribed(true);
    setEmail('');
    setTimeout(() => setSubscribed(false), 3000);
  };

  return (
    <footer className="bg-gray-950 border-t border-white/10 mt-20">
      {/* Newsletter Section */}
      <div className="bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10 border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 py-12">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div>
              <h3 className="text-2xl font-black text-white mb-2 flex items-center gap-2">
                <span className="text-3xl">📧</span>
                Restez informé
              </h3>
              <p className="text-gray-400">Recevez les meilleures actualités, débats et tutoriels directement dans votre boîte mail chaque semaine.</p>
            </div>
            <form onSubmit={handleNewsletter} className="flex gap-2">
              <input
                id="newsletter-email"
                type="email"
                placeholder="Votre email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="flex-1 px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400/50 transition-all"
                aria-label="Email pour la newsletter"
              />
              <button
                type="submit"
                className="px-6 py-3 bg-blue-500 hover:bg-blue-400 text-white font-bold rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2 focus:ring-offset-gray-950 transition-all"
              >
                {subscribed ? '✓ Inscrit' : 'S\'inscrire'}
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="grid md:grid-cols-5 gap-8 mb-12">
          {/* Brand */}
          <div>
            <h4 className="font-black text-white text-lg mb-4">AGORA</h4>
            <p className="text-sm text-gray-400">La place publique numérique où chaque voix compte.</p>
          </div>

          {/* Zones */}
          <div>
            <h5 className="text-sm font-black text-gray-300 mb-4 uppercase tracking-wide">Zones</h5>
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
                  <Link href={href} className="text-gray-400 hover:text-white transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Popular */}
          <div>
            <h5 className="text-sm font-black text-gray-300 mb-4 uppercase tracking-wide">Populaire</h5>
            <ul className="space-y-2 text-sm">
              {[
                { label: 'Trending', href: '/pulse?sort=trending' },
                { label: 'Mieux notés', href: '/savoir/top' },
                { label: 'Hall of Fame', href: '/forum/hall-of-fame' },
                { label: 'Top vendeurs', href: '/place?sort=reputation' },
                { label: 'Débats chauds', href: '/avis/confrontations' },
              ].map(({ label, href }) => (
                <li key={href}>
                  <Link href={href} className="text-gray-400 hover:text-white transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Community */}
          <div>
            <h5 className="text-sm font-black text-gray-300 mb-4 uppercase tracking-wide">Communauté</h5>
            <ul className="space-y-2 text-sm">
              {[
                { label: 'Charte', href: '/charte' },
                { label: 'Profils', href: '/profil' },
                { label: 'Signalements', href: '/admin/signalements' },
                { label: 'Dossiers', href: '/dossiers' },
              ].map(({ label, href }) => (
                <li key={href}>
                  <Link href={href} className="text-gray-400 hover:text-white transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h5 className="text-sm font-black text-gray-300 mb-4 uppercase tracking-wide">Légal</h5>
            <ul className="space-y-2 text-sm">
              {[
                { label: 'À propos', href: '/' },
                { label: 'Mentions légales', href: '/mentions' },
                { label: 'Confidentialité', href: '/privacy' },
                { label: 'Cookies', href: '/cookies' },
                { label: 'Contact', href: '/contact' },
              ].map(({ label, href }) => (
                <li key={href}>
                  <Link href={href} className="text-gray-400 hover:text-white transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-white/10 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-gray-500">
            <p>© 2026 AGORA - Plateforme communautaire. Tous droits réservés.</p>
            <div className="flex gap-4">
              <a href="#" className="hover:text-white transition-colors">Twitter</a>
              <a href="#" className="hover:text-white transition-colors">Discord</a>
              <a href="#" className="hover:text-white transition-colors">GitHub</a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
