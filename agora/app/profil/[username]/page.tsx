import React from 'react';
import { usersAPI } from '@/lib/api';
import { User } from '@/types/user';
import { notFound } from 'next/navigation';
import { ScoreBadge } from '@/components/reputation/ScoreBadge';
import { UserBadges } from '@/components/reputation/UserBadges';
import { CredibilityScore } from '@/components/reputation/CredibilityScore';

interface Props {
  params: Promise<{ username: string }>;
}

export default async function UserProfile({ params }: Props) {
  const { username } = await params;
  let user: User | null = null;
  
  try {
    // In a real scenario, we'd search users by username
    // For now, we'll fetch and filter
    const res = await usersAPI.getAll() as { data: User[]; meta: unknown };
    const users = res.data || [];
    user = users.find(u => u.username === decodeURIComponent(username)) || null;
  } catch (error) {
    console.error('Error fetching user profile:', error);
  }

  if (!user) return notFound();

  // Get score and badges from user object
  const score = (user as any).score || 0;
  const badges = (user as any).badges || [];
  const credibilityScore = (user as any).credibilityScore || 0;
  
  // Get member since date
  const memberSince = (user as any).createdAt 
    ? new Date((user as any).createdAt).toLocaleDateString('fr-FR', { year: 'numeric', month: 'long' })
    : 'Date inconnue';

  return (
    <div className="space-y-6 max-w-4xl mx-auto py-8 px-4">
      {/* En-tête avec ScoreBadge */}
      <div className="bg-gray-800 rounded-xl p-8 border border-gray-700">
        <div className="flex items-start gap-6 mb-6">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-yellow-400 to-yellow-600 flex items-center justify-center text-gray-900 text-4xl font-bold shadow-lg">
            {user.username?.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1">
            <h1 className="text-4xl font-bold text-white mb-2">{user.username}</h1>
            <p className="text-gray-400 mb-4">{user.name || 'Utilisateur AGORA'}</p>
            
            {/* Score Badge - Grand format */}
            <ScoreBadge score={score} badges={badges} size="lg" />
          </div>
          
          {/* Credibilité */}
          <div className="hidden lg:block">
            <CredibilityScore score={credibilityScore} size="lg" />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-gray-700">
          <div className="bg-gray-700/50 p-4 rounded-lg text-center">
            <p className="text-gray-400 text-sm">Score</p>
            <p className="text-3xl font-bold text-yellow-400">{score}</p>
          </div>
          <div className="bg-gray-700/50 p-4 rounded-lg text-center">
            <p className="text-gray-400 text-sm">Membre depuis</p>
            <p className="text-white font-semibold">{memberSince}</p>
          </div>
          <div className="bg-gray-700/50 p-4 rounded-lg text-center">
            <p className="text-gray-400 text-sm">Badges</p>
            <p className="text-3xl font-bold text-purple-400">{badges.length}</p>
          </div>
        </div>
      </div>

      {/* Section Badges */}
      <div className="bg-gray-800 rounded-xl p-8 border border-gray-700">
        <h2 className="text-2xl font-bold text-white mb-6">🏅 Badges</h2>
        <UserBadges badges={badges} score={score} />
      </div>

      {/* Section Crédibilité */}
      <div className="bg-gray-800 rounded-xl p-8 border border-gray-700">
        <h2 className="text-2xl font-bold text-white mb-4">✅ Score de crédibilité</h2>
        <div className="flex items-center gap-4">
          <CredibilityScore score={credibilityScore} size="lg" />
          <div>
            <p className="text-gray-300">
              Le score de crédibilité est basé sur la fiabilité des informations publiées 
              et les votes de la communauté.
            </p>
          </div>
        </div>
      </div>

      {/* Section À propos */}
      <div className="bg-gray-800 rounded-xl p-8 border border-gray-700">
        <h2 className="text-2xl font-bold text-white mb-4">À propos</h2>
        <p className="text-gray-300">
          {(user as any).bio || `Profil utilisateur de ${user.username}.Découvrez ses contributions et sa réputation au sein de la communauté AGORA.`}
        </p>
      </div>

      {/* Section Préférences Newsletter - Optionnel */}
      <div className="bg-gray-800 rounded-xl p-8 border border-gray-700">
        <h2 className="text-2xl font-bold text-white mb-4">📧 Newsletter</h2>
        <p className="text-gray-400 mb-4">Gérez vos préférences de newsletter</p>
        {/* Note: This would require user authentication to be functional */}
        <div className="p-4 bg-gray-700/30 rounded-lg">
          <p className="text-gray-400 text-sm">
            Connectez-vous pour gérer vos préférences de newsletter.
          </p>
        </div>
      </div>
    </div>
  );
}
