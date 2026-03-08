import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
    ],
  },
};

export default nextConfig;
