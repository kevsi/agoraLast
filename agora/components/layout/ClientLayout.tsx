"use client";

import React, { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { AuthProvider } from "../../context/AuthContext";
import { ToastProvider } from "../../context/ToastContext";
import Header from "./Header";
import Footer from "./Footer";
import { ToastContainer } from "../ui/ToastContainer";
import PulseSidebar from "../sidebar/PulseSidebar";
import SavoirSidebar from "../sidebar/SavoirSidebar";
import AvisSidebar from "../sidebar/AvisSidebar";
import PlaceSidebar from "../sidebar/PlaceSidebar";
import ForumSidebar from "../sidebar/ForumSidebar";
// `DefaultSidebar` existe et est tokenisé, mais le repli de `getSidebar()` est `null` :
// décision produit à prendre (le brancher partout ou le supprimer) — voir PLAN.md, F4.

interface ClientLayoutProps {
  children: React.ReactNode;
}

export default function ClientLayout({ children }: ClientLayoutProps) {
  const [scrollProgress, setScrollProgress] = useState(0);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = (window.scrollY / totalHeight) * 100;
      setScrollProgress(progress);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Déterminer le sidebar en fonction de la page
  const getSidebar = () => {
    // Sidebar uniquement pour les sections principales
    if (pathname.startsWith('/pulse')) return <PulseSidebar />;
    if (pathname.startsWith('/savoir')) return <SavoirSidebar />;
    if (pathname.startsWith('/avis')) return <AvisSidebar />;
    if (pathname.startsWith('/place')) return <PlaceSidebar />;
    if (pathname.startsWith('/forum')) return <ForumSidebar />;
    
    // Toutes les autres pages sans sidebar
    return null;
  };

  const sidebar = getSidebar();
  const isHomePage = pathname === '/';

  return (
    <>
      {/* Scroll Progress Bar */}
      <div className="fixed left-0 top-0 z-40 h-px w-full bg-line">
        <div
          className="h-full bg-accent transition-all duration-300 ease-out"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      <AuthProvider>
        <ToastProvider>
          <Header />
          {isHomePage ? (
            <>{children}</>
          ) : (
            <div className="mx-auto flex max-w-7xl px-4 pb-12">
              {/* `pb-12` : respiration avant le pied de page — sans lui, la colonne la plus haute
                  (souvent l'aside) collait au bloc « Restez informé » du footer.
                  `min-w-0` : sans lui, la colonne ne peut pas descendre sous sa largeur de
                  contenu minimale (un `input` a une largeur intrinsèque), et toute page qui en
                  contient un débordait horizontalement sur mobile. */}
              <div className="flex-1 min-w-0 pt-6">{children}</div>
              {sidebar}
            </div>
          )}
          <Footer />
          <ToastContainer />
        </ToastProvider>
      </AuthProvider>
    </>
  );
}