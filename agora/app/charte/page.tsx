import React from 'react';
import { RichTextRenderer } from '@/components/editor/RichTextRenderer';

const charterContent = `
<h2>Bienvenue sur AGORA</h2>
<p>AGORA est une place publique numérique ouverte à tous.
Pour que cet espace reste sain, respectueux et enrichissant,
chaque membre s'engage à respecter cette charte.</p>

<h2>1. Règles de publication</h2>
<ul>
<li>Tout contenu doit être honnête et sourcé si possible</li>
<li>Les titres ne doivent pas être trompeurs ou racoleurs</li>
<li>Le contenu à caractère haineux, violent ou illégal est interdit</li>
<li>La publicité non déclarée est interdite</li>
</ul>

<h2>2. Comportement communautaire</h2>
<ul>
<li>Respecte les autres membres même en cas de désaccord</li>
<li>Les attaques personnelles sont interdites</li>
<li>Contribue de façon constructive aux débats</li>
<li>Signale tout contenu qui ne respecte pas cette charte</li>
</ul>

<h2>3. Système de modération</h2>
<p>AGORA fonctionne avec une modération communautaire.
Chaque signalement est examiné. Les contenus validés
comme problématiques sont supprimés sous 24h.</p>

<h2>4. Sanctions</h2>
<ul>
<li>Avertissement : 1er manquement mineur</li>
<li>Suspension temporaire (7 jours) : récidive ou manquement grave</li>
<li>Bannissement définitif : manquements répétés ou contenu illégal</li>
</ul>

<h2>5. Contact</h2>
<p>Pour toute question : contact@agora.com</p>
`;

export default function ChartePage() {
  return (
    <div className="max-w-4xl mx-auto py-12 px-4">
      <div className="text-center mb-12">
        <h1 className="text-5xl font-black text-white mb-4">📜 Charte AGORA</h1>
        <p className="text-xl text-gray-400">Les règles de notre communauté</p>
      </div>

      <div className="bg-gray-900/50 rounded-2xl p-8 border border-gray-800">
        <RichTextRenderer content={charterContent} />
      </div>

      <div className="mt-12 text-center">
        <p className="text-gray-400">
          En rejoignant AGORA, vous acceptez de respecter cette charte.
        </p>
      </div>
    </div>
  );
}
