import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { AppStoreProvider, useAppStore } from './context/AppStore';
import { Navbar } from './components/Navbar';
import { LandingPage } from './pages/LandingPage';
import { LoginPage, RegisterPage } from './pages/AuthPages';
import { OnboardingPage } from './pages/OnboardingPage';
import { HomePage } from './pages/HomePage';
import { WardrobePage } from './pages/WardrobePage';
import { StudioPage } from './pages/StudioPage';
import { ShoppingPage } from './pages/ShoppingPage';
import { ResearchPage } from './pages/ResearchPage';
import { ProfilePage } from './pages/ProfilePage';

const AppShell: React.FC = () => {
  const { page } = useAppStore();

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
      <main className="flex-1">
        <motion.div
          key={page}
          initial={{ opacity: 0.35, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
        >
          {renderPage()}
        </motion.div>
      </main>
      <footer className="border-t border-[#f3d5e1] bg-[#fff9fb]/85 pt-6 pb-24 md:pb-6 text-center text-xs text-[#7a5b68]">
        <div className="mx-auto max-w-7xl px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>
            <strong className="text-[#c94f80]">Smart Outfit Recommender</strong> · Nhóm 2 · Đề tài NCKH Năm 2 HK1 · Kho ảnh Kaggle Fashion Product Images
          </span>
          <span className="font-mono-num">
            v1.0 Quy tắc → v2.0 Ngữ cảnh mềm → v3.0 Cá nhân hóa & Luân phiên
          </span>
        </div>
      </footer>
    </div>
  );
};

export default function App() {
  return (
    <AppStoreProvider>
      <AppShell />
    </AppStoreProvider>
  );
}
