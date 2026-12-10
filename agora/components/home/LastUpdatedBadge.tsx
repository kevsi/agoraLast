"use client";

import React from 'react';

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
  // Compute timeAgo from lastUpdated (formatTimeAgo uses Date.now() internally for dynamic updates)
  const timeAgo = lastUpdated ? formatTimeAgo(lastUpdated) : '';

  return (
    <div className="flex items-center gap-2 text-xs text-ink-subtle">
      {/* Spinner */}
      <div 
        className={`size-3 rounded-full border border-line-strong border-t-accent transition-opacity ${isRefreshing ? 'opacity-100 animate-spin' : 'opacity-0'}`}
        style={{ animationDuration: '1s' }}
      />
      
      {/* Time text */}
      <span className={`transition-opacity duration-300 ${isRefreshing ? 'opacity-60' : 'opacity-100'}`}>
        {timeAgo || 'Chargement...'}
      </span>
    </div>
  );
}
