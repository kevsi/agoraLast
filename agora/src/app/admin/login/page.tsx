'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Real API call for admin login
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      if (response.ok) {
        const data = await response.json();
        localStorage.setItem('admin_token', data.token);
        localStorage.setItem('admin_user', JSON.stringify(data.user));
        router.push('/admin');
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Email ou mot de passe incorrect');
      }
    } catch (err) {
      setError('Erreur lors de la connexion');
    } finally {
      setLoading(false);
    }
  };

  return (
    <html lang="fr">
      <head>
        <title>Admin - Connexion</title>
        <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
        <style>
          {`
            * {
              font-family: 'DM Sans', sans-serif;
            }
          `}
        </style>
      </head>
      <body style={{ margin: 0, padding: 0, background: '#0f0f0f', minHeight: '100vh' }}>
        <div
          style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              width: '90%',
              maxWidth: '400px',
              background: 'white',
              borderRadius: '24px',
              boxShadow: '0 24px 60px rgba(0,0,0,0.18)',
              padding: '40px 32px',
            }}
          >
            {/* Logo */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '32px',
                gap: '12px',
              }}
            >
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  background: '#1a1a2e',
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#facc15',
                  fontWeight: 800,
                  fontSize: '20px',
                }}
              >
                A
              </div>
              <div>
                <div style={{ fontSize: '16px', fontWeight: 800, color: '#1a1a2e' }}>AGORA</div>
                <div
                  style={{
                    fontSize: '10px',
                    fontWeight: 700,
                    background: '#fee2e2',
                    color: '#dc2626',
                    padding: '2px 8px',
                    borderRadius: '4px',
                    display: 'inline-block',
                  }}
                >
                  RESTRICTED
                </div>
              </div>
            </div>

            {/* Title */}
            <h1
              style={{
                fontSize: '24px',
                fontWeight: 800,
                color: '#1a1a2e',
                textAlign: 'center',
                margin: '0 0 8px',
              }}
            >
              Connexion admin
            </h1>
            <p
              style={{
                fontSize: '13px',
                color: '#9ca3af',
                textAlign: 'center',
                margin: '0 0 28px',
              }}
            >
              Accès réservé aux administrateurs
            </p>

            {/* Form */}
            <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {/* Email */}
              <div>
                <label
                  style={{
                    display: 'block',
                    fontSize: '12px',
                    fontWeight: 600,
                    color: '#1a1a2e',
                    marginBottom: '6px',
                  }}
                >
                  Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@example.com"
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    border: '1px solid #f0f0f5',
                    borderRadius: '10px',
                    fontSize: '13px',
                    background: '#f8f8fc',
                    color: '#1a1a2e',
                    boxSizing: 'border-box',
                    transition: 'all 150ms',
                    outline: 'none',
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = '#6366f1';
                    e.currentTarget.style.background = 'white';
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = '#f0f0f5';
                    e.currentTarget.style.background = '#f8f8fc';
                  }}
                />
              </div>

              {/* Password */}
              <div>
                <label
                  style={{
                    display: 'block',
                    fontSize: '12px',
                    fontWeight: 600,
                    color: '#1a1a2e',
                    marginBottom: '6px',
                  }}
                >
                  Mot de passe
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    border: '1px solid #f0f0f5',
                    borderRadius: '10px',
                    fontSize: '13px',
                    background: '#f8f8fc',
                    color: '#1a1a2e',
                    boxSizing: 'border-box',
                    transition: 'all 150ms',
                    outline: 'none',
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = '#6366f1';
                    e.currentTarget.style.background = 'white';
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = '#f0f0f5';
                    e.currentTarget.style.background = '#f8f8fc';
                  }}
                />
              </div>

              {/* Error message */}
              {error && (
                <div
                  style={{
                    background: '#fef2f2',
                    border: '1px solid #fecaca',
                    borderRadius: '10px',
                    padding: '10px 12px',
                    fontSize: '13px',
                    color: '#ef4444',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                  }}
                >
                  <span>⚠️</span>
                  {error}
                </div>
              )}

              {/* Submit button */}
              <button
                type="submit"
                disabled={loading}
                style={{
                  padding: '11px 16px',
                  borderRadius: '10px',
                  border: 'none',
                  background: '#1a1a2e',
                  color: 'white',
                  fontSize: '13px',
                  fontWeight: 700,
                  cursor: loading ? 'not-allowed' : 'pointer',
                  transition: 'all 150ms',
                  opacity: loading ? 0.7 : 1,
                }}
                onMouseEnter={(e) => {
                  if (!loading) {
                    e.currentTarget.style.background = '#2a2a3e';
                  }
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = '#1a1a2e';
                }}
              >
                {loading ? 'Connexion...' : 'Connexion'}
              </button>
            </form>

            {/* Help text */}
            <p
              style={{
                fontSize: '11px',
                color: '#d1d5db',
                textAlign: 'center',
                margin: '20px 0 0',
                paddingTop: '20px',
                borderTop: '1px solid #f0f0f5',
              }}
            >
              Contactez un administrateur pour accéder à cette interface
            </p>
          </div>
        </div>
      </body>
    </html>
  );
}
