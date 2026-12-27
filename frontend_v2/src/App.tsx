import React, { useEffect } from 'react';
import { motion, MotionConfig } from 'framer-motion';
import { AppStoreProvider, useAppStore } from './context/AppStore';
import { Navbar } from './components/Navbar';
import { LandingPage } from './pages/LandingPage';

// Keep the landing page immediately available and defer tools until they are opened.
const LoginPage = React.lazy(() => import('./pages/AuthPages').then(m => ({ default: m.LoginPage })));
const RegisterPage = React.lazy(() => import('./pages/AuthPages').then(m => ({ default: m.RegisterPage })));
const OnboardingPage = React.lazy(() => import('./pages/OnboardingPage').then(m => ({ default: m.OnboardingPage })));
const HomePage = React.lazy(() => import('./pages/HomePage').then(m => ({ default: m.HomePage })));
const WardrobePage = React.lazy(() => import('./pages/WardrobePage').then(m => ({ default: m.WardrobePage })));
const StudioPage = React.lazy(() => import('./pages/StudioPage').then(m => ({ default: m.StudioPage })));
const ShoppingPage = React.lazy(() => import('./pages/ShoppingPage').then(m => ({ default: m.ShoppingPage })));
const ResearchPage = React.lazy(() => import('./pages/ResearchPage').then(m => ({ default: m.ResearchPage })));
const ProfilePage = React.lazy(() => import('./pages/ProfilePage').then(m => ({ default: m.ProfilePage })));

const AppShell: React.FC = () => {
  const { page, user, storageError } = useAppStore();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [page]);

  const renderPage = () => {
    switch (page) {
      case 'landing':
        return <LandingPage />;
      case 'login':
        return <LoginPage />;
      case 'register':
        return <RegisterPage />;
      case 'onboarding':
        return <OnboardingPage />;
      case 'home':
        return <HomePage />;
      case 'wardrobe':
        return <WardrobePage />;
      case 'studio':
        return <StudioPage />;
      case 'shopping':
        return <ShoppingPage />;
      case 'research':
        return <ResearchPage />;
      case 'profile':
        return <ProfilePage />;
      default:
        return <LandingPage />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      {storageError && <p role="alert" className="p-3 bg-white text-center text-brand-deep">Bộ nhớ trình duyệt không khả dụng hoặc đã đầy. Thay đổi mới có thể mất khi tải lại.</p>}
      <main className="flex-1">
        <motion.div
          key={page}
          initial={{ opacity: 0.35, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
        >
          <React.Suspense fallback={<p className="p-8 text-center text-muted" role="status">Đang tải…</p>}>
            {renderPage()}
          </React.Suspense>
        </motion.div>
      </main>
      {user && <div aria-hidden="true" className="h-[env(safe-area-inset-bottom)] md:hidden" />}
    </div>
  );
};

export default function App() {
  return (
    <AppStoreProvider>
      <MotionConfig reducedMotion="user"><AppShell /></MotionConfig>
    </AppStoreProvider>
  );
}
