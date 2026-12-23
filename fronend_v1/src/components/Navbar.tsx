import React from 'react';
import { motion } from 'framer-motion';
import {
  BarChart3,
  Home,
  LogOut,
  Shirt,
  ShoppingBag,
  Sparkles,
  User,
} from 'lucide-react';
import { useAppStore } from '../context/AppStore';
import { AppPage } from '../types/smartOutfit';
import { BrandLogo } from './BrandLogo';

const NAV_ITEMS: Array<{ id: AppPage; label: string; icon: React.FC<{ className?: string }> }> = [
  { id: 'home', label: 'Trang chủ', icon: Home },
  { id: 'studio', label: 'Phối đồ AI', icon: Sparkles },
  { id: 'wardrobe', label: 'Tủ đồ số', icon: Shirt },
  { id: 'shopping', label: 'Gợi ý mua', icon: ShoppingBag },
  { id: 'research', label: 'Đo lường NCKH', icon: BarChart3 },
];

export const Navbar: React.FC = () => {
  const { page, setPage, user, logout, wardrobe } = useAppStore();

  const availableCount = wardrobe.filter((i) => i.available).length;

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-[#f3d5e1]/90 glass-panel">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <BrandLogo
            onClick={() => setPage(user ? 'home' : 'landing')}
            subtitle={
              user
                ? `Mã NCKH: ${user.participant_id} · ${availableCount}/${wardrobe.length} món sẵn sàng`
                : 'Tủ đồ thông minh · Nhóm 2'
            }
          />

          {user ? (
            <>
              {/* Desktop Pill Navigation */}
              <nav className="hidden md:flex items-center gap-0.5 lg:gap-1 rounded-full bg-[#fce8f0]/90 p-1 lg:p-1.5 border border-[#f3d5e1] min-w-0">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = page === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setPage(item.id)}
                      aria-current={active ? 'page' : undefined}
                      className={`relative flex items-center gap-1 lg:gap-1.5 rounded-full px-2.5 lg:px-4 py-2 text-[11px] lg:text-[13px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                        active ? 'text-white' : 'text-[#7a5b68] hover:text-[#c94f80]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="nav-active-pill"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-full bg-gradient-to-r from-[#df709b] to-[#c94f80] shadow-sm shadow-[#d45d8a]/25"
                        />
                      )}
                      <Icon className="relative z-10 h-3.5 w-3.5 lg:h-4 lg:w-4 shrink-0" />
                      <span className="relative z-10">{item.label}</span>
                    </button>
                  );
                })}
              </nav>

              {/* Right user actions */}
              <div className="flex items-center gap-1.5 lg:gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setPage('profile')}
                  aria-label={`Hồ sơ tài khoản ${user.display_name}`}
                  aria-current={page === 'profile' ? 'page' : undefined}
                  className={`flex items-center gap-2 rounded-full border px-2 lg:px-3 py-1.5 text-sm transition-all cursor-pointer ${
                    page === 'profile'
                      ? 'border-[#d45d8a] bg-[#d45d8a] text-white'
                      : 'border-[#f3d5e1] bg-white hover:border-[#d45d8a]/60 text-[#2e1a22]'
                  }`}
                >
                  <div
                    className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold shrink-0 ${
                      page === 'profile'
                        ? 'bg-[#ffd6e6] text-[#9e3b63]'
                        : 'bg-[#fce8f0] text-[#c94f80]'
                    }`}
                  >
                    <User className="h-3.5 w-3.5" />
                  </div>
                  <span className="hidden lg:inline font-medium max-w-[96px] truncate">
                    {user.display_name}
                  </span>
                  <span
                    className={`hidden xl:inline text-[11px] font-mono-num px-1.5 py-0.5 rounded-md ${
                      page === 'profile'
                        ? 'bg-white/20 text-white'
                        : 'bg-[#fde2ec] text-[#b84572]'
                    }`}
                  >
                    {user.gender === 'male' ? 'Nam' : 'Nữ'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={logout}
                  title="Đăng xuất"
                  aria-label="Đăng xuất"
                  className="flex h-9 w-9 lg:h-10 lg:w-10 shrink-0 items-center justify-center rounded-full border border-[#f3d5e1] bg-white text-[#7a5b68] hover:border-[#d45d8a] hover:text-[#d45d8a] transition-colors cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setPage('login')}
                className="rounded-full px-4 py-2 text-sm font-medium text-[#2e1a22] hover:bg-[#fce8f0] transition-colors cursor-pointer"
              >
                Đăng nhập
              </button>
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                type="button"
                onClick={() => setPage('register')}
                className="rounded-full bg-gradient-to-r from-[#df709b] to-[#c94f80] px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-[#d45d8a]/25 hover:opacity-95 transition-opacity cursor-pointer"
              >
                Tạo tài khoản
              </motion.button>
            </div>
          )}
        </div>
      </header>

      {/* Mobile Bottom Navigation */}
      {user && (
        <nav className="fixed bottom-3 left-3 right-3 z-50 flex md:hidden items-center justify-around rounded-2xl border border-[#f3d5e1] glass-panel px-2 py-2 shadow-lg shadow-[#d45d8a]/10">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = page === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setPage(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`relative flex flex-col items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-medium cursor-pointer ${
                  active ? 'text-[#c94f80]' : 'text-[#7a5b68]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="mobile-nav-pill"
                    className="absolute inset-0 rounded-xl bg-[#fce8f0]"
                  />
                )}
                <Icon className="relative z-10 h-4 w-4" />
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </nav>
      )}
    </>
  );
};
