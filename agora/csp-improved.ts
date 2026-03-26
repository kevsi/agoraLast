// Configuration CSP améliorée pour Agora
async headers() {
  const isDev = process.env.NODE_ENV === 'development';
  
  return [
    {
      source: '/(.*)',
      headers: [
        {
          key: 'Content-Security-Policy',
          value: [
            // Base restrictive
            "default-src 'self'",
            
            // Scripts - plus sécurisé
            "script-src 'self' 'unsafe-inline' https://www.youtube.com https://www.dailymotion.com",
            
            // Styles - permet Tailwind et styles inline
            "style-src 'self' 'unsafe-inline'",
            
            // Images - autorise data: et images externes
            "img-src 'self' data: https: blob:",
            
            // Fonts - polices locales et externes
            "font-src 'self' data:",
            
            // Connect - API et domaines nécessaires
            isDev 
              ? "connect-src 'self' https: http://localhost:3001 ws://localhost:3001"
              : "connect-src 'self' https://votre-api-domaine.com wss://votre-api-domaine.com",
            
            // Media - vidéos et audio
            "media-src 'self' https: blob:",
            
            // Frames - uniquement les domaines vidéo nécessaires
            "frame-src 'self' https://www.youtube-nocookie.com https://www.dailymotion.com https://player.vimeo.com",
            
            // Objects - bloque les objects potentiels dangereux
            "object-src 'none'",
            
            // Base - bloque les balises base
            "base-uri 'self'",
            
            // Form actions
            "form-action 'self'",
            
            // Frame ancestors - anti-clickjacking
            "frame-ancestors 'none'",
            
            // Upgrade insecure requests
            "upgrade-insecure-requests"
          ].join('; '),
        },
        {
          key: 'X-Content-Type-Options',
          value: 'nosniff'
        },
        {
          key: 'X-Frame-Options',
          value: 'DENY'
        },
        {
          key: 'X-XSS-Protection',
          value: '1; mode=block'
        },
        {
          key: 'Referrer-Policy',
          value: 'strict-origin-when-cross-origin'
        }
      ],
    },
  ];
}
