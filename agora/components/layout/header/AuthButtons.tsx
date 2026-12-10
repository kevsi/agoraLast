"use client";

import React, { memo } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

interface AuthButtonsProps {
  size?: "sm" | "md";
}

// Icône de recherche
const SearchIcon = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
  </svg>
);

// Composant optimisé avec React.memo
const AuthButtons = memo(function AuthButtons({ size = "md" }: AuthButtonsProps) {
  const { user, logout, isAuthenticated } = useAuth();

  const buttonSize = size === "sm" ? "w-8 h-8 text-xs" : "w-9 h-9 text-xs";
  const padding = size === "sm" ? "px-2 py-1" : "px-3 py-1.5";
  const textSize = size === "sm" ? "text-xs" : "text-sm";

  return (
    <div className="hidden lg:flex items-center gap-2">
      {isAuthenticated ? (
        <div className="flex items-center gap-3 pl-1">
          <Link 
            href="/profil" 
            className={`flex items-center gap-2.5 ${padding} rounded-sm border border-line bg-surface-1 hover:border-line-strong hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent transition-colors duration-200`}
          >
            <div className={`flex items-center justify-center rounded-full bg-accent font-semibold text-accent-ink ${size === "sm" ? "size-6" : "size-7"}`} aria-hidden="true">
              {user?.username?.charAt(0).toUpperCase()}
            </div>
            <span className={`font-medium text-ink ${textSize}`}>{user?.username}</span>
          </Link>
          <button 
            onClick={logout}
            aria-label={`Déconnexion ${user?.username}`}
            className={`${textSize} rounded-xs px-2 py-1.5 font-medium text-ink-subtle transition-colors duration-200 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent`}
          >
            Déconnexion
          </button>
        </div>
      ) : (
        <>
          <Link 
            href="/auth/login" 
            className={`${textSize} rounded-xs px-3 py-2 font-medium text-ink-muted transition-colors duration-200 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent`}
          >
            Connexion
          </Link>
          <Link 
            href="/auth/register" 
            className="rounded-sm bg-accent px-5 py-2 text-sm font-semibold tracking-wide text-accent-ink transition-colors duration-200 hover:bg-accent/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Rejoindre
          </Link>
        </>
      )}
    </div>
  );
});

export default AuthButtons;
