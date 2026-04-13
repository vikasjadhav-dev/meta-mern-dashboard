import { Routes, Route, Navigate } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import { AuthProvider, useAuth }  from './context/AuthContext';
import { AppLayout }              from './components/layout/AppLayout';
import { LandingPage }            from './pages/LandingPage';
import { DashboardPage }          from './pages/DashboardPage';

const PagesPage          = lazy(() => import('./pages/PagesPage').then(m => ({ default: m.PagesPage })));
const MarketingPage      = lazy(() => import('./pages/MarketingPage').then(m => ({ default: m.MarketingPage })));
const InstagramPage      = lazy(() => import('./pages/InstagramPage').then(m => ({ default: m.InstagramPage })));
const WebhooksPage       = lazy(() => import('./pages/WebhooksPage').then(m => ({ default: m.WebhooksPage })));
const DeveloperToolsPage = lazy(() => import('./pages/DeveloperToolsPage').then(m => ({ default: m.DeveloperToolsPage })));

function Guard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) return (
    <div className="min-h-screen bg-[#0A0A0F] flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-[#0866FF]/30 border-t-[#0866FF] rounded-full animate-spin" />
    </div>
  );
  return isAuthenticated ? <>{children}</> : <Navigate to="/" replace />;
}

const Spinner = () => (
  <div className="flex-1 flex items-center justify-center py-20">
    <div className="w-6 h-6 border-2 border-[#0866FF]/30 border-t-[#0866FF] rounded-full animate-spin" />
  </div>
);

export default function App() {
  return (
    <AuthProvider>
      <Suspense fallback={<Spinner />}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/dashboard" element={<Guard><AppLayout /></Guard>}>
            <Route index             element={<DashboardPage />} />
            <Route path="pages"      element={<PagesPage />} />
            <Route path="marketing"  element={<MarketingPage />} />
            <Route path="instagram"  element={<InstagramPage />} />
            <Route path="webhooks"   element={<WebhooksPage />} />
            <Route path="developer"  element={<DeveloperToolsPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </AuthProvider>
  );
}
