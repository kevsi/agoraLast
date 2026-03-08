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
import DefaultSidebar from "../sidebar/DefaultSidebar";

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
    if (pathname.startsWith('/pulse')) return <PulseSidebar />;
    if (pathname.startsWith('/savoir')) return <SavoirSidebar />;
    if (pathname.startsWith('/avis')) return <AvisSidebar />;
    if (pathname.startsWith('/place')) return <PlaceSidebar />;
    if (pathname.startsWith('/forum')) return <ForumSidebar />;
    // Pages sans sidebar dédié: auth, home, etc
    if (pathname.startsWith('/auth') || pathname === '/') return null;
    // DefaultSidebar pour les autres pages
    return <DefaultSidebar />;
  };

  const sidebar = getSidebar();
  const isHomePage = pathname === '/';

  return (
    <>
      {/* Scroll Progress Bar */}
      <div className="fixed top-0 left-0 w-full h-1 bg-gray-800 z-40">
        <div
          className="h-full bg-yellow-400 transition-all duration-300 ease-out"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      <AuthProvider>
        <ToastProvider>
          <Header />
          {isHomePage ? (
            <>{children}</>
          ) : (
            <div className="flex max-w-7xl mx-auto px-4">
              <div className="flex-1 pt-6">{children}</div>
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