import Link from 'next/link';
import { Medal, Trophy, Users } from 'lucide-react';
import { hallOfFameAPI } from '@/lib/api';
import { decodeEntities, zoneLabel } from '@/lib/utils';

const chip = 'rounded-xs bg-surface-2 px-2 py-0.5 text-xs text-ink-subtle';
const podium = 'group flex flex-col gap-3 rounded-md border border-line bg-surface-1 p-5 transition-colors duration-200 hover:border-line-strong';

export default async function HallOfFamePage() {
  let data: Awaited<ReturnType<typeof hallOfFameAPI.getAll>> | null = null;
  try {
    data = await hallOfFameAPI.getAll();
  } catch (error) {
    console.error('hall-of-fame : classement indisponible', error);
  }

  const articles = data?.topArticles ?? [];
  const users = data?.topUsers ?? [];
  const podiumArticles = articles.slice(0, 3);
  const others = articles.slice(3);

  return (
    <div className="min-h-screen bg-bg">
      <section className="border-b border-line bg-surface-1 py-12">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mb-3 flex items-center gap-2.5">
            <span aria-hidden="true" className="h-px w-6 bg-accent" />
            <span className="text-[0.6875rem] font-semibold uppercase tracking-[0.18em] text-accent">
              Communauté
            </span>
          </div>
          <h1 className="flex items-center gap-3 text-h1 font-semibold leading-[1.1] text-ink">
            <Trophy aria-hidden="true" className="size-8 text-accent" />
            Hall of Fame
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-muted">
            Les publications les mieux classées de la semaine, telles que renvoyées par l&apos;API.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-ink-subtle">
            <span className="inline-flex items-center gap-2">
              <Trophy aria-hidden="true" className="size-3.5 text-accent" />
              <strong className="font-semibold tabular-nums text-ink">{articles.length}</strong>
              {articles.length > 1 ? 'publications classées' : 'publication classée'}
            </span>
            <span className="inline-flex items-center gap-2">
              <Users aria-hidden="true" className="size-3.5 text-accent" />
              <strong className="font-semibold tabular-nums text-ink">{users.length}</strong>
              {users.length > 1 ? 'membres distingués' : 'membre distingué'}
            </span>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-12 px-5 py-10 sm:px-8">
        {articles.length === 0 && users.length === 0 ? (
          <div className="rounded-md border border-line bg-surface-1 py-16 text-center">
            <Trophy aria-hidden="true" className="mx-auto size-10 text-ink-subtle" />
            <h2 className="mt-4 text-h3 font-semibold text-ink">Aucun classement disponible</h2>
            <p className="mt-2 text-sm text-ink-muted">
              Le classement sera actualisé à la fin de la période en cours.
            </p>
          </div>
        ) : null}

        {podiumArticles.length > 0 ? (
          <section>
            <h2 className="mb-5 flex items-center gap-2.5 text-h3 font-semibold text-ink">
              <Trophy aria-hidden="true" className="size-5 text-accent" />
              Podium de la semaine
            </h2>
            <div className="grid gap-4 md:grid-cols-3">
              {podiumArticles.map((article) => (
                <Link
                  key={article.id}
                  href={`/${article.zone}/${article.slug}`}
                  className={podium}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex size-9 items-center justify-center rounded-full border border-accent/30 bg-accent/10 text-accent">
                      <Medal aria-hidden="true" className="size-4" />
                    </span>
                    <span className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-subtle">
                      {article.rank === 1 ? 'Champion' : `${article.rank}e place`}
                    </span>
                  </div>
                  <h3 className="line-clamp-3 font-semibold leading-snug text-ink transition-colors duration-150 group-hover:text-accent">
                    {decodeEntities(article.title)}
                  </h3>
                  <div className="mt-auto flex items-center gap-2">
                    <span className={chip}>{zoneLabel(article.zone)}</span>
                    <span className="text-xs tabular-nums text-ink-subtle">
                      score {article.score}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ) : null}

        {others.length > 0 ? (
          <section>
            <h2 className="mb-5 text-h3 font-semibold text-ink">Autres publications classées</h2>
            <div className="grid gap-3 md:grid-cols-2">
              {others.map((article) => (
                <Link
                  key={article.id}
                  href={`/${article.zone}/${article.slug}`}
                  className="group flex items-start gap-3 rounded-md border border-line bg-surface-1 p-4 transition-colors duration-200 hover:border-line-strong"
                >
                  <span className="text-xs font-semibold tabular-nums text-accent">
                    {String(article.rank).padStart(2, '0')}
                  </span>
                  <span className="line-clamp-2 flex-1 text-sm font-medium text-ink transition-colors duration-150 group-hover:text-accent">
                    {decodeEntities(article.title)}
                  </span>
                  <span className={chip}>{zoneLabel(article.zone)}</span>
                </Link>
              ))}
            </div>
          </section>
        ) : null}

        {users.length > 0 ? (
          <section>
            <h2 className="mb-5 flex items-center gap-2.5 text-h3 font-semibold text-ink">
              <Users aria-hidden="true" className="size-5 text-accent" />
              Membres distingués
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {users.map((user) => (
                <Link
                  key={user.id}
                  href={`/profil/${user.username}`}
                  className="group flex items-center gap-3 rounded-md border border-line bg-surface-1 p-4 transition-colors duration-200 hover:border-line-strong"
                >
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-surface-3 text-sm font-semibold text-accent">
                    {user.username.slice(0, 2).toUpperCase()}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-sm font-semibold text-ink transition-colors duration-150 group-hover:text-accent">
                    @{user.username}
                  </span>
                  <span className="text-xs tabular-nums text-ink-subtle">
                    {user.score} points
                  </span>
                </Link>
              ))}
            </div>
          </section>
        ) : null}

        {data ? (
          <p className="text-center text-xs text-ink-subtle">
            Classement de la période « {data.period} » généré le{' '}
            {new Date(data.generatedAt).toLocaleDateString('fr-FR')}.
          </p>
        ) : null}
      </div>
    </div>
  );
}
