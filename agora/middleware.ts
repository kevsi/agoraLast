import { NextRequest, NextResponse } from 'next/server';

// Pages protégées (redirection vers login)
const protectedRoutes = [
  '/admin',
  '/publier',
  '/profil/modifier',
  '/chat',
  '/notifications',
];

export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  
  // Vérifier si la route est protégée
  const isProtectedRoute = protectedRoutes.some(route => pathname.startsWith(route));
  
  if (isProtectedRoute) {
    // Vérifier la présence du token JWT
    const token = request.cookies.get('agora_token')?.value;
    
    if (!token) {
      // Rediriger vers login avec l'URL actuelle
      const loginUrl = new URL('/auth/login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }
  }
  
  return NextResponse.next();
}

// Configuration du matcher
export const config = {
  matcher: [
    '/admin/:path*',
    '/publier/:path*',
    '/profil/modifier/:path*',
    '/chat/:path*',
    '/notifications/:path*',
  ],
};
