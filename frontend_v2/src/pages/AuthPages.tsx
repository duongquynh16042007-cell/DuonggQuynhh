import { useStageVisible } from '../components/stageMotion';
import { dialogFocus } from '../components/dialogFocus';
import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { useAppStore } from '../context/AppStore';
import { LANDING_RUNWAY_LOOKS } from '../data/runwayMedia';

const AuthShowcasePanel: React.FC<{ mode: 'login' | 'register' }> = ({ mode }) => {
  const panel = React.useRef<HTMLDivElement>(null);
  const visible = useStageVisible(panel);
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    if (!playing || !visible) return;
    const id = setInterval(() => setIdx((i) => (i + 1) % LANDING_RUNWAY_LOOKS.length), 3600);
    return () => clearInterval(id);
  }, [playing, visible]);

  const look = LANDING_RUNWAY_LOOKS[idx];
  const nextLook = LANDING_RUNWAY_LOOKS[(idx + 1) % LANDING_RUNWAY_LOOKS.length];
  const farLook = LANDING_RUNWAY_LOOKS[(idx + 2) % LANDING_RUNWAY_LOOKS.length];

  return (
    <div ref={panel} className="relative hidden lg:flex flex-col justify-between rounded-[32px] border border-[#f3d5e1] bg-gradient-to-b from-[#fffafc] via-[#fff5f9] to-[#fce4ee] p-9 text-[#2e1a22] overflow-hidden shadow-sm">
      <div className="relative z-10">
        <span className="inline-flex items-center gap-2 rounded-full bg-[#fce8f0] border border-[#f3d5e1] px-3.5 py-1.5 text-[11px] font-mono-num font-bold uppercase tracking-wider text-[#c94f80]">
          <Sparkles className="h-3.5 w-3.5 text-[#d45d8a]" />
          Smart Outfit
        </span>
        <h2 className="mt-4 text-3xl font-extrabold tracking-tight leading-snug">
          {mode === 'login' ? (
            <>
              Chào mừng trở lại <br />
              <span className="font-editorial italic font-semibold text-[#c94f80]">
                sàn diễn tủ đồ của bạn.
              </span>
            </>
          ) : (
            <>
              Khởi tạo tủ đồ số <br />
              <span className="font-editorial italic font-semibold text-[#c94f80]">
                theo phong cách của bạn.
              </span>
            </>
          )}
        </h2>
      </div>

      {/* Live Mini 3D Depth-of-Field Runway Stage */}
      <div className="relative my-4 h-[330px] w-full overflow-hidden">
        <motion.img
          key={`far-${farLook.id}`}
          src={farLook.modelImage}
          alt=""
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 0.38, x: 0 }}
          transition={{ duration: 0.7 }}
          className="pointer-events-none absolute bottom-10 right-[6%] h-[200px] w-auto object-contain blur-[3px]"
        />
        <motion.img
          key={`mid-${nextLook.id}`}
          src={nextLook.modelImage}
          alt=""
          initial={{ opacity: 0, x: 35 }}
          animate={{ opacity: 0.65, x: 0 }}
          transition={{ duration: 0.65 }}
          className="pointer-events-none absolute bottom-5 right-[22%] h-[255px] w-auto object-contain blur-[1.4px]"
        />
        <AnimatePresence initial={false}>
          <motion.div
            key={look.id}
            initial={{ opacity: 0, x: 45, scale: 0.92 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -45, scale: 1.03 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="absolute bottom-2 left-[8%] h-[312px] inline-block"
          >
            <img
              src={look.modelImage}
              alt={look.title}
              className="h-full w-auto object-contain drop-shadow-[0_22px_22px_rgba(158,59,99,0.2)]"
            />
            {look.pieces.map((piece, pieceIdx) => (
              <span
                key={piece.id}
                style={{
                  left: `${piece.pinX}%`,
                  top: `${Math.min(piece.pinY, 90)}%`,
                }}
                className="absolute -translate-x-1/2 -translate-y-1/2 flex h-6 w-6 items-center justify-center rounded-full bg-white text-[10px] font-mono-num font-bold text-[#c94f80] shadow-md ring-2 ring-[#f4a9c4]"
              >
                {pieceIdx + 1}
              </span>
            ))}
          </motion.div>
        </AnimatePresence>

        <motion.div
          key={`chip-${look.id}`}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute bottom-3 right-3 rounded-2xl border border-[#f3d5e1] bg-white/95 px-4 py-2.5 shadow-lg shadow-[#d45d8a]/10 backdrop-blur-xs"
        >
          <div className="text-xs font-bold text-[#2e1a22]">{look.title}</div>
          <div className="text-[11px] text-[#7a5b68]">{look.weatherTag}</div>
        </motion.div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2" onFocusCapture={(event) => { if (event.target.matches(':focus-visible')) setPlaying(false); }}>
        <div className="flex items-center gap-1.5">
          {LANDING_RUNWAY_LOOKS.map((l, i) => (
            <button
              key={l.id}
              type="button"
              onClick={() => setIdx(i)}
              className={`h-6 min-w-6 rounded-full transition-all cursor-pointer ${
                i === idx ? 'w-7 bg-[#d45d8a]' : 'w-2 bg-[#ebb7cb]'
              }`}
              aria-label={l.title}
            />
          ))}
        </div>
        <button type="button" className="text-xs font-semibold text-brand-deep px-2 py-2" onClick={() => setPlaying(!playing)}>
          {playing ? 'Tạm dừng' : 'Trình chiếu'}
        </button>
      </div>
    </div>
  );
};

export const LoginPage: React.FC = () => {
  const { setPage, loginWithCredentials, loginDemo } = useAppStore();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [remember, setRemember] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [forgotOpen, setForgotOpen] = useState(false);

  useEffect(() => {
    if (!forgotOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Esc' || e.code === 'Escape' || e.keyCode === 27) {
        e.preventDefault();
        e.stopPropagation();
        setForgotOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown, true);
    return () => {
      window.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [forgotOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!username.trim() || !password.trim()) {
      setError('Vui lòng nhập đầy đủ Tên đăng nhập và Mật khẩu.');
      return;
    }
    if (busy) return;
    setBusy(true);
    try {
      setError(await loginWithCredentials(username, password, remember) || '');
    } catch {
      setError('Không thể đăng nhập trên trình duyệt này.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch min-h-[600px]">
        <AuthShowcasePanel mode="login" />

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex flex-col justify-center rounded-[32px] border border-[#f3d5e1] bg-white p-7 sm:p-10 shadow-sm shadow-[#d45d8a]/5"
        >
          <div className="mb-7">
            <span className="text-xs font-mono-num font-semibold uppercase tracking-widest text-[#c94f80]">
              Đăng nhập hệ thống
            </span>
            <h1 className="mt-1.5 text-3xl font-bold text-[#2e1a22]">Đăng nhập</h1>
            <p className="mt-2 text-sm text-[#7a5b68]">
              Dùng tài khoản đã tạo trên trình duyệt này hoặc trải nghiệm với tủ đồ mẫu.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="login-user" className="block text-xs font-semibold text-[#2e1a22] mb-1.5">
                Tên đăng nhập
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#7a5b68]" />
                <input
                type="text" autoComplete="username" id="login-user"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                placeholder="Tên đăng nhập của bạn"
                  className="w-full rounded-2xl border border-[#f3d5e1] bg-[#fff7fa] pl-10 pr-4 py-3 text-sm text-[#2e1a22] focus:border-[#d45d8a] focus:bg-white focus:outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label htmlFor="login-password" className="block text-xs font-semibold text-[#2e1a22] mb-1.5">
                Mật khẩu
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#7a5b68]" />
                <input id="login-password" autoComplete="current-password"
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-2xl border border-[#f3d5e1] bg-[#fff7fa] pl-10 pr-11 py-3 text-sm text-[#2e1a22] focus:border-[#d45d8a] focus:bg-white focus:outline-none transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  aria-label={showPass ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#7a5b68] hover:text-[#c94f80] cursor-pointer"
                >
                  {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs pt-1">
              <label className="inline-flex items-center gap-2 text-[#7a5b68] cursor-pointer">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="rounded accent-[#d45d8a]"
                />
                Ghi nhớ đăng nhập
              </label>
              <button
                type="button"
                onClick={() => {
                  setForgotOpen(true);
                }}
                className="font-semibold text-[#c94f80] hover:underline cursor-pointer"
              >
                Quên mật khẩu?
              </button>
            </div>

            {error && (
              <motion.div role="alert"
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-xl bg-[#fde2ec] border border-[#d45d8a]/35 px-3.5 py-2.5 text-xs text-[#9e3b63]"
              >
                {error}
              </motion.div>
            )}

            <motion.button
              whileHover={{ scale: 1.015 }}
              whileTap={{ scale: 0.985 }}
              type="submit" disabled={busy}
              className="w-full flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#df709b] to-[#c94f80] py-3.5 text-sm font-semibold text-white shadow-sm shadow-[#d45d8a]/25 hover:opacity-95 transition-all cursor-pointer"
            >
              <span>Đăng nhập vào Tủ đồ</span>
              <ArrowRight className="h-4 w-4" />
            </motion.button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-[#f3d5e1]" />
            <span className="text-[11px] uppercase tracking-wider text-[#7a5b68]">hoặc demo nhanh</span>
            <div className="h-px flex-1 bg-[#f3d5e1]" />
          </div>

          <button
            type="button"
            onClick={loginDemo}
            className="w-full flex items-center justify-center gap-2 rounded-2xl border border-[#f0bdd1] bg-[#fce8f0]/80 py-3 text-sm font-semibold text-[#b84572] hover:bg-[#fce8f0] transition-colors cursor-pointer"
          >
            <Sparkles className="h-4 w-4 text-[#d45d8a]" />
              Trải nghiệm bằng tài khoản mẫu
          </button>

          <p className="mt-6 text-center text-sm text-[#7a5b68]">
            Chưa có tài khoản?{' '}
            <button
              type="button"
              onClick={() => setPage('register')}
              className="font-semibold text-[#c94f80] underline decoration-[#f4a9c4] underline-offset-4 cursor-pointer"
            >
              Đăng ký ngay
            </button>
          </p>
        </motion.div>
      </div>

      {forgotOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.14 }}
          onClick={() => {
            setForgotOpen(false);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape' || e.key === 'Esc' || e.code === 'Escape') {
              e.preventDefault();
              e.stopPropagation();
              setForgotOpen(false);
            }
          }}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-[#2e1a22]/45 backdrop-blur-xs p-4"
        >
          <motion.div
            tabIndex={-1}
            ref={dialogFocus} role="dialog"
            aria-modal="true"
            aria-label="Khôi phục mật khẩu"
            initial={{ scale: 0.95, y: 12 }}
            animate={{ scale: 1, y: 0 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl border border-[#f3d5e1] focus:outline-none"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#fce8f0] text-[#c94f80]">
                  <KeyRound className="h-4 w-4" />
                </div>
                <h3 className="font-bold text-[#2e1a22]">Khôi phục mật khẩu</h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setForgotOpen(false);
                }}
                aria-label="Đóng"
                className="text-[#7a5b68] hover:text-[#2e1a22] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="text-sm leading-relaxed text-muted">
              Bản thử chỉ lưu tài khoản trên trình duyệt này và chưa hỗ trợ đặt lại mật khẩu qua email.
              Bạn có thể quay lại và dùng tài khoản mẫu để khám phá ứng dụng.
            </p>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
};

export const RegisterPage: React.FC = () => {
  const { setPage, startRegistration } = useAppStore();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState('');

  const checks = [
    { label: 'Ít nhất 6 ký tự', ok: password.length >= 6 },
    { label: 'Có chữ số', ok: /\d/.test(password) },
    { label: 'Khớp xác nhận mật khẩu', ok: password.length > 0 && password === confirm },
  ];
  const strength = checks.filter((c) => c.ok).length;

  const [busy, setBusy] = useState(false);
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!username.trim() || !email.trim() || !password) {
      setError('Vui lòng điền đầy đủ Tên đăng nhập, Email và Mật khẩu.');
      return;
    }
    if (password.length < 6) {
      setError('Mật khẩu cần tối thiểu 6 ký tự.');
      return;
    }
    if (password !== confirm) {
      setError('Xác nhận mật khẩu chưa khớp.');
      return;
    }
    if (!/\d/.test(password)) {
      setError('Mật khẩu cần ít nhất một chữ số.');
      return;
    }
    if (busy) return;
    setBusy(true);
    try {
      setError(await startRegistration(username, email, password) || '');
    } catch {
      setError('Không thể tạo tài khoản trên trình duyệt này.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch min-h-[620px]">
        <AuthShowcasePanel mode="register" />

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex flex-col justify-center rounded-[32px] border border-[#f3d5e1] bg-white p-7 sm:p-10 shadow-sm shadow-[#d45d8a]/5"
        >
          <div className="mb-6">
            <span className="text-xs font-mono-num font-semibold uppercase tracking-widest text-[#c94f80]">
              Tài khoản trên thiết bị này
            </span>
            <h1 className="mt-1.5 text-3xl font-bold text-[#2e1a22]">Đăng ký tài khoản</h1>
            <p className="mt-2 text-sm text-[#7a5b68]">
              Bản thử lưu dữ liệu trong trình duyệt này. Hãy dùng thông tin mẫu và mật khẩu riêng cho bản thử.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="reg-user" className="block text-xs font-semibold text-[#2e1a22] mb-1.5">
                Tên đăng nhập <span className="text-[#d45d8a]">*</span>
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#7a5b68]" />
                <input id="reg-user" maxLength={48} autoComplete="username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="vd: minhkhoi_it"
                  className="w-full rounded-2xl border border-[#f3d5e1] bg-[#fff7fa] pl-10 pr-4 py-3 text-sm focus:border-[#d45d8a] focus:bg-white focus:outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label htmlFor="reg-email" className="block text-xs font-semibold text-[#2e1a22] mb-1.5">
                Email <span className="text-[#d45d8a]">*</span>
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#7a5b68]" />
                <input id="reg-email" autoComplete="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="sinhvien@university.edu.vn"
                  className="w-full rounded-2xl border border-[#f3d5e1] bg-[#fff7fa] pl-10 pr-4 py-3 text-sm focus:border-[#d45d8a] focus:bg-white focus:outline-none transition-all"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label htmlFor="reg-password" className="block text-xs font-semibold text-[#2e1a22] mb-1.5">
                  Mật khẩu <span className="text-[#d45d8a]">*</span>
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#7a5b68]" />
                <input id="reg-password" autoComplete="new-password"
                    type={showPass ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Tối thiểu 6 ký tự"
                    className="w-full rounded-2xl border border-[#f3d5e1] bg-[#fff7fa] pl-10 pr-10 py-3 text-sm focus:border-[#d45d8a] focus:bg-white focus:outline-none transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    aria-label={showPass ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6e4e5b] hover:text-[#c94f80] cursor-pointer"
                  >
                    {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="reg-confirm" className="block text-xs font-semibold text-[#2e1a22] mb-1.5">
                  Xác nhận mật khẩu <span className="text-[#d45d8a]">*</span>
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#7a5b68]" />
                <input id="reg-confirm" autoComplete="new-password"
                    type={showConfirm ? 'text' : 'password'}
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    placeholder="Nhập lại mật khẩu"
                    className="w-full rounded-2xl border border-[#f3d5e1] bg-[#fff7fa] pl-10 pr-10 py-3 text-sm focus:border-[#d45d8a] focus:bg-white focus:outline-none transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((v) => !v)}
                    aria-label={showConfirm ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6e4e5b] hover:text-[#c94f80] cursor-pointer"
                  >
                    {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-[#fff7fa] border border-[#f3d5e1] p-3.5 space-y-2">
              <div className="flex gap-1.5">
                {[1, 2, 3].map((lvl) => (
                  <motion.div
                    key={lvl}
                    animate={{
                      backgroundColor:
                        strength >= lvl
                          ? strength === 3
                            ? '#c94f80'
                            : strength === 2
                              ? '#e47ba3'
                              : '#f2a4c2'
                          : '#f3d5e1',
                    }}
                    className="h-1.5 flex-1 rounded-full"
                  />
                ))}
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-1">
                {checks.map((c) => (
                  <span
                    key={c.label}
                    className={`inline-flex items-center gap-1 text-[11px] transition-colors ${
                      c.ok ? 'text-[#9e3b63] font-semibold' : 'text-[#6e4e5b]'
                    }`}
                  >
                    <Check className={`h-3 w-3 ${c.ok ? 'opacity-100' : 'opacity-50'}`} />
                    {c.label}
                  </span>
                ))}
              </div>
            </div>

            {error && (
              <div role="alert" className="rounded-xl bg-[#fde2ec] border border-[#d45d8a]/35 px-3.5 py-2.5 text-xs text-[#9e3b63]">
                {error}
              </div>
            )}

            <motion.button
              whileHover={{ scale: 1.015 }}
              whileTap={{ scale: 0.985 }}
              type="submit" disabled={busy}
              className="w-full flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#df709b] to-[#c94f80] py-3.5 text-sm font-semibold text-white shadow-sm shadow-[#d45d8a]/25 hover:opacity-95 transition-all cursor-pointer"
            >
              <span>Tiếp tục Tạo hồ sơ cá nhân</span>
              <ArrowRight className="h-4 w-4" />
            </motion.button>
          </form>

          <p className="mt-6 text-center text-sm text-[#7a5b68]">
            Đã có tài khoản?{' '}
            <button
              type="button"
              onClick={() => setPage('login')}
              className="font-semibold text-[#c94f80] underline decoration-[#f4a9c4] underline-offset-4 cursor-pointer"
            >
              Đăng nhập
            </button>
          </p>
        </motion.div>
      </div>
    </div>
  );
};
