import React from 'react';
import Link from 'next/link';

export const HeroBanner: React.FC = () => {
  return (
    <section className="relative bg-gradient-to-b from-gray-900 to-gray-950 text-center py-24">
      <h1 className="text-4xl md:text-6xl font-extrabold text-white mb-4">
        Bienvenue sur AGORA
      </h1>
      <p className="text-gray-300 max-w-2xl mx-auto mb-6">
        L'endroit où la communauté débat, partage, apprend et exprime son avis. Rejoins-nous !
      </p>
      <Link href="/forum" className="inline-block bg-yellow-400 text-gray-900 font-bold px-6 py-3 rounded hover:bg-yellow-300 transition-colors">
        Commencer
      </Link>
    </section>
  );
};

export default HeroBanner;
