import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: '/register',
        destination: '/auth/register',
        permanent: false,
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
      },
      {
        protocol: 'https',
        hostname: '*.newsapi.org',
      },
      {
        protocol: 'https',
        hostname: 'newsapi.org',
      },
      {
        protocol: 'https',
        hostname: 'img.lemonde.fr',
      },
      {
        protocol: 'https',
        hostname: '**.lemonde.fr',
      },
      {
        protocol: 'https',
        hostname: 'sf2.lefigaro.fr',
      },
      {
        protocol: 'https',
        hostname: '**.lefigaro.fr',
      },
      {
        protocol: 'https',
        hostname: 'ichef.bbci.co.uk',
      },
      {
        protocol: 'https',
        hostname: '**.bbc.co.uk',
      },
      {
        protocol: 'https',
        hostname: '**.techcrunch.com',
      },
      {
        protocol: 'https',
        hostname: 'images.france24.com',
      },
      {
        protocol: 'https',
        hostname: '**.france24.com',
      },
      {
        protocol: 'https',
        hostname: '**',
      },
      {
        protocol: 'https',
        hostname: 'img.youtube.com',
      },
      {
        protocol: 'https',
        hostname: '**.youtube.com',
      },
      {
        protocol: 'https',
        hostname: 'www.dailymotion.com',
      },
      {
        protocol: 'https',
        hostname: '**.dailymotion.com',
      },
    ],
  },
  // Ajouter le support pour les iframes vidéo
  async headers() {
    const isDev = process.env.NODE_ENV === 'development';
    const apiDomain = isDev ? 'http://localhost:3001' : 'https://votre-api-domaine.com';
    
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: `default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.youtube.com https://www.dailymotion.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:; connect-src 'self' https: ${apiDomain}; media-src 'self' https:; frame-src 'self' https://www.youtube.com https://www.dailymotion.com https://player.vimeo.com;`,
          },
        ],
      },
    ];
  },
};

export default nextConfig;
