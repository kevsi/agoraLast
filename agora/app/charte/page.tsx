import React from 'react';
import { ScrollText } from 'lucide-react';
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
    <div className="mx-auto max-w-4xl py-12">
      <header className="mb-10 text-center">
        <h1 className="flex items-center justify-center gap-3 text-h1 font-semibold leading-[1.1] text-ink">
          <ScrollText aria-hidden="true" className="size-8 shrink-0 text-accent" />
          Charte AGORA
        </h1>
        <p className="mt-3 text-h4 text-ink-muted">Les règles de notre communauté</p>
      </header>

      <div className="rounded-lg border border-line bg-surface-1 p-6 sm:p-8">
        <RichTextRenderer content={charterContent} />
      </div>

      <p className="mt-12 text-center text-sm text-ink-muted">
        En rejoignant AGORA, vous acceptez de respecter cette charte.
      </p>
    </div>
  );
}
