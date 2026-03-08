"use client";

import React, { useState, useEffect } from 'react';

interface LastUpdatedBadgeProps {
  lastUpdated: Date | null;
  isRefreshing: boolean;
}

function formatTimeAgo(date: Date): string {
  const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
  
  if (seconds < 60) {
    return `Mis à jour il y a ${seconds}s`;
  }
  
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) {
    return `Mis à jour il y a ${minutes}min`;
  }
  
  const hours = Math.floor(minutes / 60);
  return `Mis à jour il y a ${hours}h`;
}

export function LastUpdatedBadge({ lastUpdated, isRefreshing }: LastUpdatedBadgeProps) {
  const [timeAgo, setTimeAgo] = useState<string>('');

  useEffect(() => {
    if (!lastUpdated) return;

    setTimeAgo(formatTimeAgo(lastUpdated));

    const interval = setInterval(() => {
      setTimeAgo(formatTimeAgo(lastUpdated));
    }, 1000);

    return () => clearInterval(interval);
  }, [lastUpdated]);

  return (
    <div className="flex items-center gap-2 text-xs text-[#555]">
      {/* Spinner */}
      <div 
        className={`w-3 h-3 border border-[#333] border-t-yellow-400 rounded-full transition-opacity ${isRefreshing ? 'opacity-100 animate-spin' : 'opacity-0'}`}
        style={{ animationDuration: '1s' }}
      />
      
      {/* Time text */}
      <span className={`transition-opacity duration-300 ${isRefreshing ? 'opacity-60' : 'opacity-100'}`}>
        {timeAgo || 'Chargement...'}
      </span>
    </div>
  );
}
