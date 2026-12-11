import Link from 'next/link';
import { ArrowLeft, FileText } from 'lucide-react';
import { buttonStyles } from '@/components/ui/button-styles';

export interface InfoPageProps {
  eyebrow: string;
  title: string;
  intro: string;
  sections: Array<{ title: string; body: string }>;
  note?: string;
}

/**
 * Page d'information sobre pour les liens de pied de page : les textes fournis sont volontairement
 * factuels et ne inventent aucune mention légale ni coordonnée.
 */
export function InfoPage({ eyebrow, title, intro, sections, note }: InfoPageProps) {
  return (
    <div className="min-h-screen bg-bg">
      <section className="border-b border-line bg-surface-1 py-12">
        <div className="mx-auto max-w-3xl px-5 sm:px-8">
          <div className="mb-3 flex items-center gap-2.5">
            <span aria-hidden="true" className="h-px w-6 bg-accent" />
            <span className="text-[0.6875rem] font-semibold uppercase tracking-[0.18em] text-accent">
              {eyebrow}
            </span>
          </div>
          <h1 className="flex items-center gap-3 text-h1 font-semibold leading-[1.1] text-ink">
            <FileText aria-hidden="true" className="size-8 text-accent" />
            {title}
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink-muted">{intro}</p>
        </div>
      </section>

      <div className="mx-auto max-w-3xl space-y-8 px-5 py-10 sm:px-8">
        {sections.map((section) => (
          <section key={section.title}>
            <h2 className="mb-2 text-h3 font-semibold text-ink">{section.title}</h2>
            <p className="text-sm leading-relaxed text-ink-muted">{section.body}</p>
          </section>
        ))}
        {note ? (
          <p className="rounded-md border border-line bg-surface-1 p-4 text-sm text-ink-subtle">
            {note}
          </p>
        ) : null}
        <Link href="/" className={buttonStyles('ghost', 'sm')}>
          <ArrowLeft aria-hidden="true" className="size-4" />
          Retour à l&apos;accueil
        </Link>
      </div>
    </div>
  );
}
