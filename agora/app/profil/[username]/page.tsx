'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { usersAPI, articlesAPI, annoncesAPI, forumAPI } from '@/lib/api';

type ContentItem = {
  id: number | string;
  title: string;
  createdAt?: string;
  [key: string]: any;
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
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-yellow-500/5 rounded-full blur-[150px]"></div>
      <div className="absolute top-1/3 right-1/4 w-[500px] h-[500px] bg-purple-500/5 rounded-full blur-[150px]"></div>
      <div className="absolute bottom-0 left-1/3 w-[550px] h-[550px] bg-blue-500/5 rounded-full blur-[150px]"></div>
    </div>
  );
}

// Skeleton Loader
function ProfileSkeleton() {
  return (
    <div className="min-h-screen bg-gray-950 relative">
      <AnimatedBackground />
      <div className="relative z-10 animate-pulse">
        <div className="h-[350px] bg-gray-800"></div>
        <div className="max-w-6xl mx-auto px-6 -mt-24">
          <div className="flex gap-6">
            <div className="w-[150px] h-[150px] rounded-full bg-gray-700"></div>
            <div className="pb-4 space-y-2 mt-16">
              <div className="h-8 w-40 bg-gray-700 rounded"></div>
              <div className="h-4 w-28 bg-gray-700 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Simple Section without card
function Section({ title, icon, children, action }: { title: string; icon: string; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <span className="text-xl">{icon}</span>
          {title}
        </h3>
        {action}
      </div>
      {children}
    </div>
  );
}

// Content Item
function ContentItem({ item, type }: { item: any; type: 'article' | 'annonce' | 'debate' }) {
  const config = {
    article: { icon: '📰', href: `/pulse/${item.slug}` },
    annonce: { icon: '📋', href: `/place/${item.id}` },
    debate: { icon: '💬', href: `/forum/${item.id}` },
  };
  const c = config[type as keyof typeof config] || config.article;
  
  return (
    <Link href={c.href} className="block py-4 border-b border-gray-800 hover:bg-gray-900/50 -mx-4 px-4 rounded-lg transition-colors group">
      <div className="flex gap-4">
        <div className="w-12 h-12 rounded-lg bg-gray-800 flex items-center justify-center flex-shrink-0 text-xl">
          {c.icon}
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="font-semibold text-white group-hover:text-yellow-400 truncate">{item.title}</h4>
          <p className="text-gray-500 text-sm">{new Date(item.createdAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}</p>
        </div>
        {item.price && <span className="text-green-400 font-bold">{item.price}€</span>}
      </div>
    </Link>
  );
}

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
              articles: (articlesRes as any).data || [],
              annonces: (annoncesRes as any).data || [],
              debates: (debatesRes as any).data || [],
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
      <div className="min-h-screen bg-gray-950 relative">
        <AnimatedBackground />
        <div className="relative z-10 flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gray-800 flex items-center justify-center text-4xl">🔍</div>
            <h1 className="text-2xl font-bold text-white mb-2">Utilisateur non trouvé</h1>
            <Link href="/" className="text-yellow-400 hover:underline">Retour à l'accueil</Link>
          </div>
        </div>
      </div>
    );
  }

  const memberSince = user.createdAt 
    ? new Date(user.createdAt).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })
    : 'Inconnu';

  const coverGradients = [
    'from-violet-600 via-purple-600 to-fuchsia-600',
    'from-sky-600 via-blue-600 to-cyan-600',
    'from-emerald-600 via-teal-600 to-cyan-600',
    'from-amber-600 via-orange-600 to-red-600',
    'from-rose-600 via-pink-600 to-fuchsia-600',
  ];
  const coverGradient = coverGradients[(user.username?.charCodeAt(0) || 0) % coverGradients.length];

  const tabs: { id: TabType; label: string; icon: string }[] = [
    { id: 'timeline', label: 'Timeline', icon: '🏠' },
    { id: 'a-propos', label: 'À propos', icon: 'ℹ️' },
    { id: 'articles', label: 'Articles', icon: '📰' },
    { id: 'annonces', label: 'Annonces', icon: '📋' },
    { id: 'amis', label: 'Amis', icon: '👥' },
    { id: 'photos', label: 'Photos', icon: '📷' },
  ];

  const allContent = [...content.articles, ...content.annonces, ...content.debates]
    .filter(item => item?.createdAt)
    .sort(
      (a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime()
    );

  return (
    <div className="min-h-screen bg-gray-950 relative">
      <AnimatedBackground />

      {/* Cover */}
      <div className="relative z-10">
        <div className="h-[350px] relative overflow-hidden">
          {user.coverUrl ? (
            <Image src={user.coverUrl} alt="Couverture" fill className="object-cover" />
          ) : (
            <div className={`absolute inset-0 bg-gradient-to-r ${coverGradient}`}>
              <div className="absolute inset-0 opacity-25">
                <div className="absolute top-20 left-20 w-64 h-64 bg-white/20 rounded-full blur-3xl"></div>
                <div className="absolute bottom-20 right-20 w-80 h-80 bg-white/20 rounded-full blur-3xl"></div>
              </div>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-gray-950/60 to-transparent"></div>
        </div>

        {/* Profile Info */}
        <div className="max-w-6xl mx-auto px-6 relative -mt-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="flex gap-6 items-end">
              <div className="w-[150px] h-[150px] rounded-full overflow-hidden bg-gray-900 ring-4 ring-gray-950 shadow-2xl">
                {user.avatarUrl ? (
                  <Image src={user.avatarUrl} alt={user.username} fill className="object-cover" />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center text-6xl font-bold text-white">
                    {user.username?.charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
              
              <div className="pb-4">
                <h1 className="text-4xl font-bold text-white mb-1">{user.username}</h1>
                <p className="text-gray-400">{user.name || '@' + user.username}</p>
                <div className="flex gap-4 mt-2 text-gray-500">
                  <span><span className="text-white font-semibold">{user.followers || 0}</span> abonnés</span>
                  <span><span className="text-white font-semibold">{user.following || 0}</span> abonnements</span>
                </div>
              </div>
            </div>

            <div className="flex gap-3 pb-4">
              {isOwnProfile ? (
                <button className="px-6 py-2.5 bg-gray-800 hover:bg-gray-700 text-white rounded-lg font-medium transition-colors">
                  Modifier le profil
                </button>
              ) : (
                <>
                  <button className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-medium transition-colors">
                    Suivre
                  </button>
                  <button className="px-6 py-2.5 bg-gray-800 hover:bg-gray-700 text-white rounded-lg font-medium transition-colors">
                    Message
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="relative z-10 border-b border-gray-800 mt-6">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex gap-6 overflow-x-auto">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 px-2 font-medium transition-colors relative whitespace-nowrap ${activeTab === tab.id ? 'text-white' : 'text-gray-400 hover:text-white'}`}
              >
                <span className="mr-2">{tab.icon}</span>
                {tab.label}
                {activeTab === tab.id && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-yellow-400 rounded-full"></span>}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-6xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main */}
          <div className="lg:col-span-2">
            {activeTab === 'timeline' && (
              <div>
                {allContent.length === 0 ? (
                  <div className="text-center py-12 text-gray-400">Aucune publication</div>
                ) : (
                  allContent.map((item: any, idx: number) => {
                    const type = content.articles.find(a => a.id === item.id) ? 'article' 
                      : content.annonces.find(a => a.id === item.id) ? 'annonce' : 'debate';
                    return <ContentItem key={idx} item={item} type={type as any} />;
                  })
                )}
              </div>
            )}

            {activeTab === 'articles' && (
              <div>
                {content.articles.length === 0 ? (
                  <div className="text-center py-12 text-gray-400">Aucun article</div>
                ) : (
                  content.articles.map((item: any, idx: number) => <ContentItem key={idx} item={item} type="article" />)
                )}
              </div>
            )}

            {activeTab === 'annonces' && (
              <div>
                {content.annonces.length === 0 ? (
                  <div className="text-center py-12 text-gray-400">Aucune annonce</div>
                ) : (
                  content.annonces.map((item: any, idx: number) => <ContentItem key={idx} item={item} type="annonce" />)
                )}
              </div>
            )}

            {activeTab === 'a-propos' && (
              <div className="py-4">
                <p className="text-gray-300 leading-relaxed">
                  {user.bio || `Profil de ${user.username}. Membre depuis ${memberSince}.`}
                </p>
              </div>
            )}

            {activeTab === 'amis' && (
              <div className="text-center py-12 text-gray-400">Aucun ami</div>
            )}

            {activeTab === 'photos' && (
              <div className="grid grid-cols-3 gap-2">
                {allContent.slice(0, 12).map((item: any, idx: number) => (
                  <div key={idx} className="aspect-square bg-gray-800 rounded-lg overflow-hidden">
                    {item.imageUrl ? <Image src={item.imageUrl} alt="" fill className="object-cover" /> : <div className="w-full h-full flex items-center justify-center text-2xl">{item.title?.charAt(0)}</div>}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Section title="Intro" icon="ℹ️">
              <div className="space-y-3 text-gray-300">
                {user.role && <div className="flex items-center gap-2"><span className="text-gray-500">👤</span> {user.role}</div>}
                {user.location && <div className="flex items-center gap-2"><span className="text-gray-500">📍</span> {user.location}</div>}
                <div className="flex items-center gap-2"><span className="text-gray-500">⭐</span> Réputation: <span className="text-yellow-400 font-bold">{user.reputation || 0}</span></div>
                <div className="flex items-center gap-2"><span className="text-gray-500">📅</span> Membre depuis {memberSince}</div>
              </div>
            </Section>

            <Section title="Stats" icon="📊">
              <div className="grid grid-cols-4 gap-2">
                {[
                  { label: 'Articles', value: content.articles.length, icon: '📰' },
                  { label: 'Annonces', value: content.annonces.length, icon: '📋' },
                  { label: 'Débats', value: content.debates.length, icon: '💬' },
                  { label: 'Total', value: allContent.length, icon: '✨' },
                ].map(stat => (
                  <div key={stat.label} className="text-center py-3 bg-gray-900 rounded-lg">
                    <div className="text-xl mb-1">{stat.icon}</div>
                    <div className="text-xl font-bold text-white">{stat.value}</div>
                    <div className="text-xs text-gray-500">{stat.label}</div>
                  </div>
                ))}
              </div>
            </Section>

            {isOwnProfile && (
              <Section title="Créer" icon="➕">
                <div className="space-y-2">
                  {[
                    { label: 'Écrire un article', icon: '📰', href: '/pulse/nouveau' },
                    { label: 'Poster une annonce', icon: '📋', href: '/place/nouvelle' },
                    { label: 'Ouvrir un débat', icon: '💬', href: '/forum/nouveau' },
                    { label: 'Publier un guide', icon: '💡', href: '/savoir/nouveau' },
                  ].map(item => (
                    <Link key={item.href} href={item.href} className="flex items-center gap-3 p-3 bg-gray-900 rounded-lg hover:bg-gray-800 transition-colors">
                      <span className="text-xl">{item.icon}</span>
                      <span className="text-white font-medium">{item.label}</span>
                    </Link>
                  ))}
                </div>
              </Section>
            )}

            <Section title="Photos" icon="📷">
              <div className="grid grid-cols-3 gap-2">
                {allContent.slice(0, 9).map((item: any, idx: number) => (
                  <div key={idx} className="aspect-square bg-gray-900 rounded-lg overflow-hidden">
                    {item.imageUrl ? <Image src={item.imageUrl} alt="" fill className="object-cover" /> : <div className="w-full h-full flex items-center justify-center text-xl">{item.title?.charAt(0)}</div>}
                  </div>
                ))}
              </div>
            </Section>
          </div>
        </div>
      </div>
    </div>
  );
}
