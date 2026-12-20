import { StrictMode, useCallback, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import type { UserRole } from './types';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { Button, Skeleton } from './components/ui/CommonUI';
import { HomePage } from './pages/public/HomePage';
import { ServicesAndPricingPage } from './pages/public/ServicesAndPricingPage';
import { InfoPages } from './pages/public/InfoPages';
import { AuthPages } from './pages/public/AuthPages';
import { BrandDashboardPage } from './pages/brand/BrandDashboardPage';
import { CreatorDashboardPage } from './pages/creator/CreatorDashboardPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AccountSettingsPage } from './pages/shared/AccountSettingsPage';

function getPathFromHash(): string {
  if (typeof window === 'undefined') return '/';
  const rawHash = window.location.hash || '';
  if (!rawHash || rawHash === '#') return '/';
  const withoutHash = rawHash.startsWith('#') ? rawHash.slice(1) : rawHash;
  const qIndex = withoutHash.indexOf('?');
  const cleanPath = qIndex >= 0 ? withoutHash.slice(0, qIndex) : withoutHash;
  return cleanPath.startsWith('/') ? cleanPath : `/${cleanPath}`;
}

function getDefaultPortalForRole(role: UserRole): string {
  if (role === 'Admin') return '/admin';
  if (role === 'Creator') return '/creator';
  return '/brand';
}

function AppRouter() {
  const { user, isAuthenticated, isInitializing } = useAuth();
  const [currentPath, setCurrentPath] = useState<string>(getPathFromHash);

  useEffect(() => {
    const handleHashChange = () => {
      setCurrentPath(getPathFromHash());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigate = useCallback((path: string) => {
    const normalized = path.startsWith('/') ? path : `/${path}`;
    if (typeof window !== 'undefined') {
      window.location.hash = `#${normalized}`;
    }
    setCurrentPath(normalized);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Protected Dashboard Routes (UX guard; backend strictly enforces RBAC per session)
  const isDashboardRoute =
    currentPath === '/brand' ||
    currentPath === '/creator' ||
    currentPath === '/admin' ||
    currentPath === '/settings';

  if (isDashboardRoute) {
    if (isInitializing) {
      return (
        <div className="mx-auto max-w-5xl space-y-4 px-4 py-16">
          <Skeleton className="h-10 w-64" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Skeleton className="h-32 w-full rounded-2xl" />
            <Skeleton className="h-32 w-full rounded-2xl" />
            <Skeleton className="h-32 w-full rounded-2xl" />
          </div>
          <Skeleton className="h-72 w-full rounded-2xl" />
        </div>
      );
    }

    if (!isAuthenticated || !user) {
      return (
        <div className="flex min-h-dvh flex-col">
          <Navbar currentPath="/login" onNavigate={navigate} />
          <main className="flex-1">
            <AuthPages mode="login" onNavigate={navigate} />
          </main>
          <Footer onNavigate={navigate} />
        </div>
      );
    }

    if (currentPath === '/settings') {
      return <AccountSettingsPage onNavigate={navigate} />;
    }

    const expectedPath = getDefaultPortalForRole(user.role);
    if (currentPath !== expectedPath) {
      return (
        <div className="flex min-h-dvh items-center justify-center bg-[#F9F9F9] px-4 dark:bg-[#0F0F0F]">
          <div className="yt-surface max-w-md rounded-2xl border p-8 text-center shadow-lg">
            <h1 className="text-xl font-extrabold text-neutral-900 dark:text-white">
              Access Restricted to {user.role} Workspace
            </h1>
            <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
              Your signed-in account has the <strong>{user.role}</strong> role. Continue to your authorized Studio dashboard.
            </p>
            <div className="mt-5 flex justify-center gap-2">
              <Button onClick={() => navigate(expectedPath)}>Go to {user.role} Studio</Button>
              <Button variant="outline" onClick={() => navigate('/')}>
                Home
              </Button>
            </div>
          </div>
        </div>
      );
    }

    if (user.role === 'Admin') return <AdminDashboardPage onNavigate={navigate} />;
    if (user.role === 'Creator') return <CreatorDashboardPage onNavigate={navigate} />;
    return <BrandDashboardPage onNavigate={navigate} />;
  }

  // Public Pages Layout
  const renderPublicPage = () => {
    if (currentPath === '/') return <HomePage onNavigate={navigate} />;
    if (currentPath === '/pricing') return <ServicesAndPricingPage onNavigate={navigate} />;
    if (currentPath.startsWith('/services/')) {
      const slug = currentPath.replace('/services/', '').trim();
      return <ServicesAndPricingPage selectedSlug={slug} onNavigate={navigate} />;
    }
    if (currentPath === '/how-it-works') {
      return <InfoPages page="how-it-works" onNavigate={navigate} />;
    }
    if (currentPath === '/about') return <InfoPages page="about" onNavigate={navigate} />;
    if (currentPath === '/contact') return <InfoPages page="contact" onNavigate={navigate} />;
    if (currentPath === '/faqs') return <InfoPages page="faqs" onNavigate={navigate} />;
    if (currentPath === '/privacy') return <InfoPages page="privacy" onNavigate={navigate} />;
    if (currentPath === '/terms') return <InfoPages page="terms" onNavigate={navigate} />;
    if (currentPath === '/cookie-policy') {
      return <InfoPages page="cookie-policy" onNavigate={navigate} />;
    }
    if (currentPath === '/login') return <AuthPages mode="login" onNavigate={navigate} />;
    if (currentPath === '/register/brand') {
      return <AuthPages mode="register-brand" onNavigate={navigate} />;
    }
    if (currentPath === '/register/creator') {
      return <AuthPages mode="register-creator" onNavigate={navigate} />;
    }

    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <p className="font-mono-nums text-sm font-extrabold text-[#FF0000]">404</p>
        <h1 className="mt-2 text-2xl font-extrabold text-neutral-900 dark:text-white">
          Page Not Found
        </h1>
        <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
          The page you requested does not exist on PinReach.
        </p>
        <div className="mt-6">
          <Button onClick={() => navigate('/')}>Return to Home</Button>
        </div>
      </div>
    );
  };

  return (
    <div className="flex min-h-dvh flex-col">
      <Navbar currentPath={currentPath} onNavigate={navigate} />
      <main className="flex-1">{renderPublicPage()}</main>
      <Footer onNavigate={navigate} />
    </div>
  );
}

export function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <AppRouter />
      </ToastProvider>
    </AuthProvider>
  );
}

export default App;

// Direct Vite browser mount (no separate main.tsx needed per approved 33-file manifest)
if (typeof document !== 'undefined') {
  const rootEl = document.getElementById('root');
  if (rootEl) {
    createRoot(rootEl).render(
      <StrictMode>
        <App />
      </StrictMode>
    );
  }
}
