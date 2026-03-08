'use client';
import React from 'react';

interface CredibilityScoreProps {
  score: number;
  size?: 'sm' | 'md' | 'lg';
}

const getSizeClasses = (size: string) => {
  switch (size) {
    case 'sm':
      return { circle: 'w-14 h-14', text: 'text-xs' };
    case 'lg':
      return { circle: 'w-20 h-20', text: 'text-lg' };
    default:
      return { circle: 'w-16 h-16', text: 'text-sm' };
  }
};

const getCredibilityInfo = (score: number) => {
  if (score >= 80) return { label: 'Très fiable', color: 'from-emerald-500 to-green-600', emoji: '✅' };
  if (score >= 60) return { label: 'Fiable', color: 'from-blue-500 to-cyan-600', emoji: '👍' };
  return { label: 'À vérifier', color: 'from-orange-500 to-red-600', emoji: '⚠️' };
};

export const CredibilityScore: React.FC<CredibilityScoreProps> = ({ score, size = 'md' }) => {
  const sizeClasses = getSizeClasses(size);
  const info = getCredibilityInfo(score);

  return (
    <div className="flex flex-col items-center gap-2">
      {/* Credibility Circle */}
      <div className={`relative ${sizeClasses.circle} bg-gradient-to-br ${info.color} rounded-full flex items-center justify-center shadow-lg`}>
        <div className="text-center">
          <div className={`${sizeClasses.text} font-bold text-white`}>
            {score}
          </div>
          <div className="text-xs text-gray-100">/ 100</div>
        </div>
      </div>

      {/* Label */}
      <div className={`${sizeClasses.text} font-semibold text-gray-300 flex items-center gap-1`}>
        <span>{info.emoji}</span>
        <span>{info.label}</span>
      </div>
    </div>
  );
};
