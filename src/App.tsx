import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './hooks/useAuth';
import { ThemeProvider } from './contexts/ThemeContext';
import { Navbar } from './components/Navbar';
import { LoginPage } from './pages/LoginPage';
import { SignupPage } from './pages/SignupPage';
import { HomePage } from './pages/HomePage';
import { AddExpensePage } from './pages/AddExpensePage';
import { DashboardPage } from './pages/DashboardPage';
import { RecurringPage } from './pages/RecurringPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { RecurringService } from './services/recurringService';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function AuthRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  if (user) return <Navigate to="/" replace />;
  return <>{children}</>;
}

// Runs auto-insert once per app session when user is logged in
function RecurringAutoInsert() {
  const { user } = useAuth();
  useEffect(() => {
    if (!user) return;
    RecurringService.runAutoInsert().catch(() => {
      // silently ignore – recurring table may not exist yet
    });
  }, [user?.id]);
  return null;
}

function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Navbar />
      <main style={{ flex: 1 }}>{children}</main>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
    <BrowserRouter>
      <style>{globalAnimations}</style>
      <RecurringAutoInsert />
      <Routes>
        <Route path="/login"  element={<AuthRoute><LoginPage /></AuthRoute>} />
        <Route path="/signup" element={<AuthRoute><SignupPage /></AuthRoute>} />
        <Route path="/" element={
          <ProtectedRoute><AppLayout><HomePage /></AppLayout></ProtectedRoute>
        } />
        <Route path="/add" element={
          <ProtectedRoute><AppLayout><AddExpensePage /></AppLayout></ProtectedRoute>
        } />
        <Route path="/dashboard" element={
          <ProtectedRoute><AppLayout><DashboardPage /></AppLayout></ProtectedRoute>
        } />
        <Route path="/recurring" element={
          <ProtectedRoute><AppLayout><RecurringPage /></AppLayout></ProtectedRoute>
        } />
        <Route path="/categories" element={
          <ProtectedRoute><AppLayout><CategoriesPage /></AppLayout></ProtectedRoute>
        } />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
    </ThemeProvider>
  );
}

function LoadingScreen() {
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'column',
      gap: 16,
      background: 'var(--color-bg)',
    }}>
      <span style={{ fontSize: 36 }}>💸</span>
      <div style={{
        width: 32, height: 32, border: '3px solid var(--color-border)',
        borderTopColor: 'var(--color-primary)', borderRadius: '50%',
        animation: 'spin 0.7s linear infinite',
      }} />
    </div>
  );
}

const globalAnimations = `
  @keyframes spin {
    to { transform: rotate(360deg); }
  }
`;
