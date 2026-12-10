'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {
  Calendar,
  Camera,
  ClipboardList,
  Home,
  Info,
  Lightbulb,
  MapPin,
  MessageSquare,
  Newspaper,
  PenLine,
  SearchX,
  Sparkles,
  Star,
  User,
  Users,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { usersAPI, articlesAPI, annoncesAPI, forumAPI } from '@/lib/api';
import { buttonStyles } from '@/components/ui/button-styles';
import { Skeleton } from '@/components/ui/Skeleton';
import { cn } from '@/lib/utils';

type ContentItem = {
  id: number | string;
  title: string;
  createdAt?: string;
  slug?: string;
  price?: string | number;
  imageUrl?: string;
};

interface Content {
  articles: ContentItem[];
  annonces: ContentItem[];
  debates: ContentItem[];
}

type TabType = 'timeline' | 'a-propos' | 'amis' | 'photos' | 'articles' | 'annonces';

interface User {
  id: string;
  username: string;
  name: string;
  email?: string;
  avatarUrl?: string;
  coverUrl?: string;
  reputation?: number;
  role?: string;
  location?: string;
  bio?: string;
  createdAt?: string;
  followers?: number;
  following?: number;
}

// Animated Background
function AnimatedBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div className="absolute left-1/4 top-0 size-96 rounded-full bg-accent/5 blur-3xl" />
      <div className="absolute right-1/4 top-1/3 size-80 rounded-full bg-zone-avis/5 blur-3xl" />
      <div className="absolute bottom-0 left-1/3 size-80 rounded-full bg-zone-savoir/5 blur-3xl" />
    </div>
  );
}

// Skeleton Loader
function ProfileSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-40 rounded-md sm:h-56" />
      <div className="flex items-end gap-5 px-6">
        <Skeleton className="size-28 rounded-full sm:size-32" />
        <div className="space-y-2 pb-2">
          <Skeleton className="h-8 w-40 rounded-sm" />
          <Skeleton className="h-4 w-28 rounded-sm" />
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Skeleton className="h-40 rounded-md lg:col-span-2" />
        <Skeleton className="h-40 rounded-md" />
      </div>
    </div>
  );
}

// Section encadrée de la colonne latérale
function Section({
  title,
  icon: Icon,
  children,
  action,
}: {
  title: string;
  icon: LucideIcon;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <section className="rounded-md border border-line bg-surface-1 p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-h3 font-semibold text-ink">
          <Icon aria-hidden="true" className="size-4 text-accent" />
          {title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  );
}

// Ligne de contenu (article / annonce / débat)
function ContentRow({ item, type }: { item: ContentItem; type: 'article' | 'annonce' | 'debate' }) {
  const config: Record<
    'article' | 'annonce' | 'debate',
    { Icon: LucideIcon; href: string }
  > = {
    article: { Icon: Newspaper, href: `/pulse/${item.slug}` },
    annonce: { Icon: ClipboardList, href: `/place/${item.id}` },
    debate: { Icon: MessageSquare, href: `/forum/${item.id}` },
  };
  const { Icon, href } = config[type];

  return (
    <Link
      href={href}
      className="group flex items-center gap-4 rounded-md border border-line bg-surface-1 p-4 transition-colors duration-150 hover:border-line-strong"
    >
      <span
        aria-hidden="true"
        className="flex size-10 shrink-0 items-center justify-center rounded-sm bg-surface-3 text-ink-muted"
      >
        <Icon className="size-4" />
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="truncate text-h4 font-semibold text-ink transition-colors duration-150 group-hover:text-accent">
          {item.title}
        </h3>
        {item.createdAt ? (
          <p className="text-xs text-ink-subtle">
            {new Date(item.createdAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
          </p>
        ) : null}
      </div>
      {item.price ? (
        <span className="shrink-0 text-sm font-semibold tabular-nums text-accent">{item.price}€</span>
      ) : null}
    </Link>
  );
}

/** Une teinte d'accent par profil (déterministe sur l'initiale), sans couleur hors tokens. */
const COVER_TINTS = [
  'bg-zone-forum/40',
  'bg-zone-savoir/40',
  'bg-zone-avis/40',
  'bg-zone-place/40',
  'bg-zone-pulse/40',
];

export default function UserProfile() {
  const params = useParams();
  const username = params?.username as string;

  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>('timeline');
  const [loading, setLoading] = useState(true);
  const [isOwnProfile, setIsOwnProfile] = useState(false);
  const [content, setContent] = useState<Content>({ articles: [], annonces: [], debates: [] });

  useEffect(() => {
    async function fetchData() {
      try {
        // L'API renvoie un utilisateur partiel : la page complète les champs d'affichage manquants.
        const usersRes = (await usersAPI.getAll()) as unknown as { data: User[] };
        const users = usersRes.data || [];
        const foundUser = users.find(u => u.username === decodeURIComponent(username));

        if (foundUser) {
          setUser(foundUser);

          const currentUserJson = localStorage.getItem('agora_user');
          if (currentUserJson) {
            const currentUser = JSON.parse(currentUserJson);
            setIsOwnProfile(currentUser.username === foundUser.username);
          }

          const userId = typeof foundUser.id === 'string' ? parseInt(foundUser.id) : foundUser.id;

          if (userId && !isNaN(userId)) {
            const [articlesRes, annoncesRes, debatesRes] = await Promise.all([
              articlesAPI.getByUser(userId).catch(() => ({ data: [] })),
              annoncesAPI.getByUser(userId).catch(() => ({ data: [] })),
              forumAPI.getByUser(userId).catch(() => ({ data: [] })),
            ]);

            setContent({
              articles: (articlesRes.data ?? []) as ContentItem[],
              annonces: (annoncesRes.data ?? []) as ContentItem[],
              debates: (debatesRes.data ?? []) as ContentItem[],
            });
          }
        }
      } catch (error) {
        console.error('Error fetching profile:', error);
      } finally {
        setLoading(false);
      }
    }

    if (username) fetchData();
  }, [username]);

  if (loading) return <ProfileSkeleton />;

  if (!user) {
    return (
      <div className="relative">
        <AnimatedBackground />
        <div className="relative z-10 py-20 text-center">
          <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-surface-3 text-ink-muted">
            <SearchX aria-hidden="true" className="size-6" />
          </span>
          <h1 className="mt-4 text-h3 font-semibold text-ink">Utilisateur non trouvé</h1>
          <Link
            href="/"
            className="mt-3 inline-block text-sm text-accent transition-colors duration-150 hover:underline"
          >
            {"Retour à l'accueil"}
          </Link>
        </div>
      </div>
    );
  }

  const memberSince = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })
    : 'Inconnu';

  const coverTint = COVER_TINTS[(user.username?.charCodeAt(0) || 0) % COVER_TINTS.length];

  const tabs: { id: TabType; label: string; icon: LucideIcon }[] = [
    { id: 'timeline', label: 'Timeline', icon: Home },
    { id: 'a-propos', label: 'À propos', icon: Info },
    { id: 'articles', label: 'Articles', icon: Newspaper },
    { id: 'annonces', label: 'Annonces', icon: ClipboardList },
    { id: 'amis', label: 'Amis', icon: Users },
    { id: 'photos', label: 'Photos', icon: Camera },
  ];

  const allContent = [...content.articles, ...content.annonces, ...content.debates]
    .filter(item => item?.createdAt)
    .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());

  const stats: { label: string; value: number; icon: LucideIcon }[] = [
    { label: 'Articles', value: content.articles.length, icon: Newspaper },
    { label: 'Annonces', value: content.annonces.length, icon: ClipboardList },
    { label: 'Débats', value: content.debates.length, icon: MessageSquare },
    { label: 'Total', value: allContent.length, icon: Sparkles },
  ];

  const createLinks: { label: string; icon: LucideIcon; href: string }[] = [
    { label: 'Écrire un article', icon: Newspaper, href: '/pulse/nouveau' },
    { label: 'Poster une annonce', icon: ClipboardList, href: '/place/nouvelle' },
    { label: 'Ouvrir un débat', icon: MessageSquare, href: '/forum/nouveau' },
    { label: 'Publier un guide', icon: Lightbulb, href: '/savoir/nouveau' },
  ];

  return (
    <div className="relative">
      <AnimatedBackground />

      <div className="relative z-10 space-y-8">
        {/* Carte de profil */}
        <div className="overflow-hidden rounded-md border border-line bg-surface-1">
          {/* Couverture */}
          <div className="relative h-40 bg-surface-2 sm:h-56">
            {user.coverUrl ? (
              <Image src={user.coverUrl} alt="Couverture" fill className="object-cover" />
            ) : (
              <div aria-hidden="true" className={cn('absolute inset-0', coverTint)} />
            )}
          </div>

          {/* Identité */}
          <div className="px-6 pb-6">
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <div className="flex items-end gap-5">
                <div className="relative -mt-16 size-28 shrink-0 overflow-hidden rounded-full border-4 border-surface-1 bg-surface-2 sm:size-32">
                  {user.avatarUrl ? (
                    <Image src={user.avatarUrl} alt={user.username} fill className="object-cover" />
                  ) : (
                    <span className="flex size-full items-center justify-center bg-accent text-h2 font-semibold text-accent-ink">
                      {user.username?.charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>

                <div className="pb-1">
                  <h1 className="text-h1 font-semibold leading-[1.1] text-ink">{user.username}</h1>
                  <p className="text-sm text-ink-muted">{user.name || '@' + user.username}</p>
                  <div className="mt-2 flex gap-4 text-xs text-ink-subtle">
                    <span>
                      <span className="font-semibold tabular-nums text-ink">{user.followers || 0}</span>{' '}
                      abonnés
                    </span>
                    <span>
                      <span className="font-semibold tabular-nums text-ink">{user.following || 0}</span>{' '}
                      abonnements
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pb-1">
                {isOwnProfile ? (
                  <button type="button" className={buttonStyles('secondary', 'md')}>
                    <PenLine aria-hidden="true" className="size-4" />
                    Modifier le profil
                  </button>
                ) : (
                  <>
                    <button type="button" className={buttonStyles('primary', 'md')}>
                      Suivre
                    </button>
                    <button type="button" className={buttonStyles('secondary', 'md')}>
                      Message
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Onglets */}
        <div className="border-b border-line">
          <nav aria-label="Sections du profil" className="flex gap-6 overflow-x-auto">
            {tabs.map(tab => {
              const TabIcon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'relative flex items-center gap-2 whitespace-nowrap py-4 text-sm font-medium transition-colors duration-150',
                    active ? 'text-ink' : 'text-ink-muted hover:text-ink',
                  )}
                >
                  <TabIcon
                    aria-hidden="true"
                    className={cn('size-4', active ? 'text-accent' : 'text-ink-subtle')}
                  />
                  {tab.label}
                  {active ? (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-accent"
                    />
                  ) : null}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Contenu */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Colonne principale */}
          <div className="lg:col-span-2">
            {activeTab === 'timeline' ? (
              allContent.length === 0 ? (
                <p className="py-12 text-center text-sm text-ink-muted">Aucune publication</p>
              ) : (
                <div className="space-y-2">
                  {allContent.map((item, idx) => {
                    const type = content.articles.find(a => a.id === item.id)
                      ? 'article'
                      : content.annonces.find(a => a.id === item.id)
                        ? 'annonce'
                        : 'debate';
                    return <ContentRow key={idx} item={item} type={type} />;
                  })}
                </div>
              )
            ) : null}

            {activeTab === 'articles' ? (
              content.articles.length === 0 ? (
                <p className="py-12 text-center text-sm text-ink-muted">Aucun article</p>
              ) : (
                <div className="space-y-2">
                  {content.articles.map((item, idx) => (
                    <ContentRow key={idx} item={item} type="article" />
                  ))}
                </div>
              )
            ) : null}

            {activeTab === 'annonces' ? (
              content.annonces.length === 0 ? (
                <p className="py-12 text-center text-sm text-ink-muted">Aucune annonce</p>
              ) : (
                <div className="space-y-2">
                  {content.annonces.map((item, idx) => (
                    <ContentRow key={idx} item={item} type="annonce" />
                  ))}
                </div>
              )
            ) : null}

            {activeTab === 'a-propos' ? (
              <div className="rounded-md border border-line bg-surface-1 p-6">
                <p className="text-sm leading-relaxed text-ink-muted">
                  {user.bio || `Profil de ${user.username}. Membre depuis ${memberSince}.`}
                </p>
              </div>
            ) : null}

            {activeTab === 'amis' ? (
              <p className="py-12 text-center text-sm text-ink-muted">Aucun ami</p>
            ) : null}

            {activeTab === 'photos' ? (
              <div className="grid grid-cols-3 gap-2">
                {allContent.slice(0, 12).map((item, idx) => (
                  <div key={idx} className="relative aspect-square overflow-hidden rounded-sm bg-surface-2">
                    {item.imageUrl ? (
                      <Image src={item.imageUrl} alt="" fill className="object-cover" />
                    ) : (
                      <span className="flex size-full items-center justify-center text-h4 text-ink-subtle">
                        {item.title?.charAt(0)}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            ) : null}
          </div>

          {/* Colonne latérale */}
          <aside className="space-y-6">
            <Section title="Intro" icon={Info}>
              <div className="space-y-3 text-sm text-ink-muted">
                {user.role ? (
                  <div className="flex items-center gap-2">
                    <User aria-hidden="true" className="size-4 text-ink-subtle" />
                    {user.role}
                  </div>
                ) : null}
                {user.location ? (
                  <div className="flex items-center gap-2">
                    <MapPin aria-hidden="true" className="size-4 text-ink-subtle" />
                    {user.location}
                  </div>
                ) : null}
                <div className="flex items-center gap-2">
                  <Star aria-hidden="true" className="size-4 text-ink-subtle" />
                  Réputation:{' '}
                  <span className="font-semibold tabular-nums text-accent">
                    {user.reputation || 0}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar aria-hidden="true" className="size-4 text-ink-subtle" />
                  Membre depuis {memberSince}
                </div>
              </div>
            </Section>

            <Section title="Stats" icon={Sparkles}>
              <div className="grid grid-cols-4 gap-2">
                {stats.map(stat => {
                  const StatIcon = stat.icon;
                  return (
                    <div key={stat.label} className="rounded-sm bg-surface-2 py-3 text-center">
                      <StatIcon aria-hidden="true" className="mx-auto size-4 text-accent" />
                      <div className="mt-1 text-h4 font-semibold tabular-nums text-ink">
                        {stat.value}
                      </div>
                      <div className="text-xs text-ink-subtle">{stat.label}</div>
                    </div>
                  );
                })}
              </div>
            </Section>

            {isOwnProfile ? (
              <Section title="Créer" icon={Lightbulb}>
                <div className="space-y-2">
                  {createLinks.map(item => {
                    const ItemIcon = item.icon;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className="flex items-center gap-3 rounded-sm bg-surface-2 p-3 text-sm text-ink transition-colors duration-150 hover:bg-surface-3"
                      >
                        <ItemIcon aria-hidden="true" className="size-4 text-accent" />
                        {item.label}
                      </Link>
                    );
                  })}
                </div>
              </Section>
            ) : null}

            <Section title="Photos" icon={Camera}>
              <div className="grid grid-cols-3 gap-2">
                {allContent.slice(0, 9).map((item, idx) => (
                  <div key={idx} className="relative aspect-square overflow-hidden rounded-sm bg-surface-2">
                    {item.imageUrl ? (
                      <Image src={item.imageUrl} alt="" fill className="object-cover" />
                    ) : (
                      <span className="flex size-full items-center justify-center text-sm text-ink-subtle">
                        {item.title?.charAt(0)}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </Section>
          </aside>
        </div>
      </div>
    </div>
  );
}
