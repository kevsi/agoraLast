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
            className={`flex items-center gap-2.5 ${padding} rounded-full bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] hover:border-white/[0.15] focus-within:ring-2 focus-within:ring-yellow-400/50 transition-all duration-200`}
          >
            <div className={`rounded-full bg-gradient-to-br from-yellow-400 to-yellow-500 flex items-center justify-center text-gray-900 font-bold shadow-md ${size === "sm" ? "w-6 h-6" : "w-7 h-7"}`} aria-hidden="true">
              {user?.username?.charAt(0).toUpperCase()}
            </div>
            <span className={`font-medium text-white/90 ${textSize}`}>{user?.username}</span>
          </Link>
          <button 
            onClick={logout}
            aria-label={`Déconnexion ${user?.username}`}
            className={`${textSize} font-medium text-gray-500 hover:text-white focus:outline-none focus:ring-2 focus:ring-yellow-400/50 rounded px-2 py-1.5 transition-all duration-200`}
          >
            Déconnexion
          </button>
        </div>
      ) : (
        <>
          <Link 
            href="/auth/login" 
            className={`${textSize} font-medium text-gray-400 hover:text-white focus:outline-none focus:ring-2 focus:ring-yellow-400/50 rounded px-3 py-2 transition-all duration-200`}
          >
            Connexion
          </Link>
          <Link 
            href="/auth/register" 
            className="bg-gradient-to-r from-yellow-400 to-yellow-500 hover:from-yellow-300 hover:to-yellow-400 focus:outline-none focus:ring-2 focus:ring-yellow-500/50 text-gray-950 font-bold tracking-wide px-5 py-2 rounded-full transition-all duration-200 shadow-lg shadow-yellow-400/20 hover:shadow-yellow-400/40"
          >
            Rejoindre ✦
          </Link>
        </>
      )}
    </div>
  );
});

export default AuthButtons;
