import * as React from 'react';

/**
 * Rail latéral droit des sections : même largeur, même collage, même rythme
 * pour les six déclinaisons (Pulse, Savoir, Avis, Place, Forum, défaut).
 */
export function SidebarRail({ children }: { children: React.ReactNode }) {
  return (
    <aside className="hidden w-full max-w-xs shrink-0 lg:block">
      <div className="sticky top-20 space-y-6">{children}</div>
    </aside>
  );
}

export default SidebarRail;
