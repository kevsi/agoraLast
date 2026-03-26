import type { Metadata } from "next";
import "./globals.css";
import ClientLayout from "../components/layout/ClientLayout";
import SearchShortcut from "@/components/search/SearchShortcut";
import { quadrillion } from "@/lib/fonts";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
  ),
  title: {
    default: "AGORA — La place publique numérique",
    template: "%s · AGORA",
  },
  description:
    "Actus, tutoriels, avis, annonces et débats — rejoins la communauté AGORA",
  keywords: ["actualités", "tutoriels", "avis", "débats", "communauté"],
  authors: [{ name: "AGORA" }],
  openGraph: {
    siteName: "AGORA",
    locale: "fr_FR",
    type: "website",
    images: [
      {
        url: "/og/og-default.svg",
        width: 1200,
        height: 630,
        alt: "AGORA — La place publique numérique",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@agora_platform",
    creator: "@agora_platform",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className={quadrillion.variable}>
      <body className="antialiased bg-gray-950 text-white font-quadrillion">
        <SearchShortcut />
        <ClientLayout>{children}</ClientLayout>
      </body>
    </html>
  );
}