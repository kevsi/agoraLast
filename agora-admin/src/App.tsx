import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import Dashboard from './pages/Dashboard';
import Users from './pages/Users';
import Articles from './pages/Articles';
import Annonces from './pages/Annonces';
import Debats from './pages/Debats';
import Commentaires from './pages/Commentaires';
import Signalements from './pages/Signalements';
import HallOfFame from './pages/HallOfFame';
import Admins from './pages/Admins';
import Logs from './pages/Logs';
import Settings from './pages/Settings';
import Login from './pages/Login';

// Protected Route wrapper
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('admin_token');
    setIsAuthenticated(!!token);
  }, []);

  if (isAuthenticated === null) {
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100vh',
          background: '#f8f8fc',
        }}
      >
        <div style={{ fontSize: 24, color: '#6366f1' }}>⏳</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

// Admin Layout
function AdminLayout() {
  const [activePath, setActivePath] = useState('/admin');

  const renderPage = () => {
    switch (activePath) {
      case '/admin':
        return <Dashboard />;
      case '/admin/users':
        return <Users />;
      case '/admin/articles':
        return <Articles />;
      case '/admin/annonces':
        return <Annonces />;
      case '/admin/debats':
        return <Debats />;
      case '/admin/commentaires':
        return <Commentaires />;
      case '/admin/signalements':
        return <Signalements />;
      case '/admin/hall-of-fame':
        return <HallOfFame />;
      case '/admin/admins':
        return <Admins />;
      case '/admin/logs':
        return <Logs />;
      case '/admin/settings':
        return <Settings />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        minHeight: '100vh',
        background: '#f8f8fc',
        fontFamily: "'DM Sans', sans-serif",
      }}
    >
      {/* Google Fonts */}
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');
          * { box-sizing: border-box; }
          ::-webkit-scrollbar { width: 4px; }
          ::-webkit-scrollbar-track { background: transparent; }
          ::-webkit-scrollbar-thumb { background: #e0e0e8; border-radius: 99px; }
          button:hover { opacity: 0.85; }
        `}
      </style>

      {/* Sidebar */}
      <Sidebar active={activePath} setActive={setActivePath} />

      {/* Main Content */}
      <div style={{ flex: 1, marginLeft: 240 }}>
        <Topbar />
        <main style={{ padding: 28 }}>{renderPage()}</main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          path="/admin/*"
          element={
            <ProtectedRoute>
              <AdminLayout />
            </ProtectedRoute>
          }
        />
        <Route path="/" element={<Navigate to="/admin" replace />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
