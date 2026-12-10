import React from 'react';
import Link from 'next/link';
import { buttonStyles } from '@/components/ui/button-styles';

export const HeroBanner: React.FC = () => {
  return (
    <section className="relative bg-bg py-24 text-center">
      <h1 className="text-h1 font-semibold text-ink">Bienvenue sur AGORA</h1>
      <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-ink-muted">
        L&apos;endroit où la communauté débat, partage, apprend et exprime son avis. Rejoins-nous !
      </p>
      <Link href="/forum" className={`${buttonStyles('primary', 'lg')} mt-6`}>
        Commencer
      </Link>
    </section>
  );
};

export default HeroBanner;
