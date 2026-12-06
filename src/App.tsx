import React, { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './lib/auth-context';
import { BrandMark } from './components/brand-mark';
import { ErrorBoundary } from './components/error-boundary';
import { BroadcastBanner } from './components/broadcast-banner';

const HomePage = lazy(() => import('./pages/HomePage').then(({ HomePage }) => ({ default: HomePage })));
const DashboardPage = lazy(() => import('./pages/DashboardPage').then(({ DashboardPage }) => ({ default: DashboardPage })));
const AssistantPage = lazy(() => import('./pages/AssistantPage').then(({ AssistantPage }) => ({ default: AssistantPage })));
const SharedConversationPage = lazy(() => import('./pages/SharedConversationPage').then(({ SharedConversationPage }) => ({ default: SharedConversationPage })));
const VoicePage = lazy(() => import('./pages/VoicePage'));
const PricingPage = lazy(() => import('./pages/PricingPage').then(({ PricingPage }) => ({ default: PricingPage })));
const LoginPage = lazy(() => import('./pages/LoginPage').then(({ LoginPage }) => ({ default: LoginPage })));
const SignupPage = lazy(() => import('./pages/LoginPage').then(({ SignupPage }) => ({ default: SignupPage })));
const OwnerPage = lazy(() => import('./pages/OwnerPage').then(({ OwnerPage }) => ({ default: OwnerPage })));
const OwnerActivityPage = lazy(() => import('./pages/OwnerActivityPage'));
const OwnerSecurityPage = lazy(() => import('./pages/OwnerSecurityPage'));
const OwnerUsagePage = lazy(() => import('./pages/OwnerUsagePage'));
const OwnerMemoryPage = lazy(() => import('./pages/OwnerMemoryPage'));
const OwnerBroadcastsPage = lazy(() => import('./pages/OwnerBroadcastsPage'));
const OwnerRateLimitsPage = lazy(() => import('./pages/OwnerRateLimitsPage'));
const OwnerFlagsPage = lazy(() => import('./pages/OwnerFlagsPage'));
const OwnerAuditPage = lazy(() => import('./pages/OwnerAuditPage'));
const OwnerSystemPage = lazy(() => import('./pages/OwnerSystemPage'));
const StatusPage = lazy(() => import('./pages/StatusPage'));
const SocialPage = lazy(() => import('./pages/SocialPage').then(({ SocialPage }) => ({ default: SocialPage })));
const DiscoverPage = lazy(() => import('./pages/DiscoverPage').then(({ DiscoverPage }) => ({ default: DiscoverPage })));
const NotificationsPage = lazy(() => import('./pages/NotificationsPage').then(({ NotificationsPage }) => ({ default: NotificationsPage })));
const SocialProfilePage = lazy(() => import('./pages/SocialPage').then(({ SocialProfilePage }) => ({ default: SocialProfilePage })));
const VideosPage = lazy(() => import('./pages/SocialPage').then(({ VideosPage }) => ({ default: VideosPage })));

function PageLoading() {
  return (
    <div className="min-h-screen bg-[#050506] text-zinc-400 grid place-items-center" role="status" aria-live="polite">
      <div className="flex flex-col items-center gap-4">
        <BrandMark size={48} className="logo-mark opacity-90" />
        <div className="h-6 w-6 rounded-full border-2 border-white/10 border-t-white/75 animate-spin" />
        <p className="text-xs text-zinc-500 font-light tracking-wide">Loading Zexilla…</p>
      </div>
    </div>
  );
}

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <PageLoading />;

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }

  return (
    <>
      <BroadcastBanner />
      {children}
    </>
  );
}

export function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <BrowserRouter>
          <Suspense fallback={<PageLoading />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/pricing" element={<PricingPage />} />
            <Route path="/status" element={<StatusPage />} />
            <Route path="/social" element={<SocialPage />} />
            <Route path="/discover" element={<DiscoverPage />} />
            <Route path="/notifications" element={<ProtectedRoute><NotificationsPage /></ProtectedRoute>} />
            <Route path="/videos" element={<VideosPage />} />
            <Route path="/u/:username" element={<SocialProfilePage />} />
            <Route path="/share/:token" element={<SharedConversationPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
            <Route path="/assistant" element={<ProtectedRoute><AssistantPage /></ProtectedRoute>} />
            <Route path="/assistant/voice" element={<ProtectedRoute><VoicePage /></ProtectedRoute>} />
            <Route path="/owner" element={<ProtectedRoute><OwnerPage /></ProtectedRoute>} />
            <Route path="/owner/system" element={<ProtectedRoute><OwnerSystemPage /></ProtectedRoute>} />
            <Route path="/owner/activity" element={<ProtectedRoute><OwnerActivityPage /></ProtectedRoute>} />
            <Route path="/owner/usage" element={<ProtectedRoute><OwnerUsagePage /></ProtectedRoute>} />
            <Route path="/owner/memory" element={<ProtectedRoute><OwnerMemoryPage /></ProtectedRoute>} />
            <Route path="/owner/broadcasts" element={<ProtectedRoute><OwnerBroadcastsPage /></ProtectedRoute>} />
            <Route path="/owner/security" element={<ProtectedRoute><OwnerSecurityPage /></ProtectedRoute>} />
            <Route path="/owner/rate-limits" element={<ProtectedRoute><OwnerRateLimitsPage /></ProtectedRoute>} />
            <Route path="/owner/flags" element={<ProtectedRoute><OwnerFlagsPage /></ProtectedRoute>} />
            <Route path="/owner/audit" element={<ProtectedRoute><OwnerAuditPage /></ProtectedRoute>} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          </Suspense>
        </BrowserRouter>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
