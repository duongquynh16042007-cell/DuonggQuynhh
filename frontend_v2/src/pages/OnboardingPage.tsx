import { ProductImage } from '../components/ProductImage';
import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  Ruler,
  Shirt,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { useAppStore } from '../context/AppStore';
import { BodyMeasurements, Gender, StyleTag } from '../types/smartOutfit';
import { AnimatedBodySilhouette } from '../components/AnimatedBodySilhouette';
import { STYLE_LABEL } from '../engine/recommender';

const ALL_STYLES: Array<{ id: StyleTag; desc: string; palette: string[]; sampleImage: string }> = [
  {
    id: 'trang_trong',
    desc: 'Blazer, sơ mi, quần âu chỉn chu',
    palette: ['#1F2C3D', '#FFF7FA', '#D45D8A'],
    sampleImage: './runway/rail/blazer-front.webp',
  },
  {
    id: 'cong_so',
    desc: 'Smart casual gọn gàng, lịch sự',
    palette: ['#D45D8A', '#F6D3E1', '#2E1A22'],
    sampleImage: './fashion-dataset/isolated/shirt_striped_arrow.jpg',
  },
  {
    id: 'hoc_duong',
    desc: 'Năng động, thoải mái lên giảng đường',
    palette: ['#E99CB9', '#FFFFFF', '#5A789A'],
    sampleImage: './fashion-dataset/isolated/polo_women_pastel.jpg',
  },
  {
    id: 'toi_gian',
    desc: 'Trung tính, sạch mắt, dễ phối mọi lúc',
    palette: ['#FAD4E3', '#FFF7FA', '#7A5B68'],
    sampleImage: './fashion-dataset/isolated/shirt_white_oxford.jpg',
  },
  {
    id: 'duong_pho',
    desc: 'Boxy, ống suông cá tính',
    palette: ['#2E1A22', '#DF709B', '#4B6584'],
    sampleImage: './runway/rail/tshirt-front.webp',
  },
  {
    id: 'the_thao',
    desc: 'Thoáng khí, sneaker linh hoạt',
    palette: ['#F4A9C4', '#FFFFFF', '#3B2830'],
    sampleImage: './fashion-dataset/shoe_white_sneaker.jpg',
  },
];

export const OnboardingPage: React.FC = () => {
  const { pendingReg, completeOnboarding, setPage } = useAppStore();
  const [step, setStep] = useState<1 | 2 | 3>(1);

  const [displayName, setDisplayName] = useState(pendingReg?.username || 'Minh Khôi');
  const [gender, setGender] = useState<Gender>('male');

  const [measurements, setMeasurements] = useState<BodyMeasurements>({
    height_cm: 170,
    weight_kg: 62,
    bust_cm: 90,
    waist_cm: 74,
    hip_cm: 93,
    bicep_cm: 30,
    calf_cm: 35,
    body_ratio: 'Cân đối (47% / 53%)',
  });
  const [showOptional, setShowOptional] = useState(false);
  const [activeField, setActiveField] = useState<string | null>(null);

  const [favoriteStyles, setFavoriteStyles] = useState<StyleTag[]>(['toi_gian', 'hoc_duong']);
  const [preloadSample, setPreloadSample] = useState(true);

  const toggleStyle = (tag: StyleTag) => {
    setFavoriteStyles((prev) =>
      prev.includes(tag) ? prev.filter((s) => s !== tag) : [...prev, tag]
    );
  };

  const inRange = (n: number, min: number, max: number) => Number.isInteger(n) && n >= min && n <= max;
  const validMeasurements = inRange(measurements.bust_cm, 70, 120) &&
    inRange(measurements.waist_cm, 55, 110) && inRange(measurements.hip_cm, 75, 125) &&
    [measurements.bicep_cm, measurements.calf_cm].every(n => n == null || inRange(n, 1, 150));
  const canContinue = step === 1 ? !!displayName.trim() : step === 2 ? validMeasurements : favoriteStyles.length > 0;

  const handleFinish = () => {
    completeOnboarding({
      display_name: displayName,
      gender,
      measurements,
      favorite_styles: favoriteStyles.length ? favoriteStyles : ['toi_gian'],
      preloadSampleWardrobe: preloadSample,
    });
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 text-center">
        <span className="inline-flex items-center gap-2 rounded-full bg-[#fce8f0] border border-[#f3d5e1] px-4 py-1.5 text-xs font-mono-num font-semibold text-[#c94f80]">
          <Sparkles className="h-3.5 w-3.5 text-[#d45d8a]" />
          THIẾT LẬP HỒ SƠ CÁ NHÂN · BƯỚC {step} / 3
        </span>
        <h1 className="mt-3 text-3xl sm:text-4xl font-bold text-[#2e1a22]">
          Tạo tài khoản{' '}
          <span className="font-editorial italic text-[#c94f80]">Smart Outfit</span> của riêng bạn
        </h1>

        <div className="mt-6 flex items-center justify-center gap-3">
          {[
            { id: 1 as const, label: 'Danh tính & Giới tính', icon: UserCheck },
            { id: 2 as const, label: 'Số đo cơ thể', icon: Ruler },
            { id: 3 as const, label: 'Phong cách & Tủ đồ', icon: Shirt },
          ].map((s) => {
            const Icon = s.icon;
            const done = step > s.id;
            const current = step === s.id;
            return (
              <button
                key={s.id}
                type="button"
                  onClick={() => setStep(s.id)} disabled={s.id > step && !canContinue}
                className={`flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-all cursor-pointer ${
                  current
                    ? 'bg-gradient-to-r from-[#df709b] to-[#c94f80] text-white shadow-sm'
                    : done
                      ? 'bg-[#fce8f0] text-[#c94f80]'
                      : 'bg-white border border-[#f3d5e1] text-[#7a5b68]'
                }`}
              >
                {done ? <Check className="h-3.5 w-3.5 text-[#c94f80]" /> : <Icon className="h-3.5 w-3.5" />}
                <span className="hidden sm:inline">{s.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="rounded-[32px] border border-[#f3d5e1] bg-white p-6 sm:p-10 shadow-sm shadow-[#d45d8a]/5 overflow-hidden">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.35 }}
              className="max-w-xl mx-auto space-y-6"
            >
              <div>
                <h2 className="text-xl font-bold text-[#2e1a22]">Thông tin cơ bản & Giới tính</h2>
              </div>

              <div>
                <div>
                  <label className="block text-xs font-semibold text-[#2e1a22] mb-1.5">
                    Tên hiển thị
                  </label>
                  <input
                    type="text" aria-label="Tên hiển thị" maxLength={48}
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="w-full rounded-2xl border border-[#f3d5e1] bg-[#fff7fa] px-4 py-3 text-sm focus:border-[#d45d8a] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#2e1a22] mb-2">
                  Giới tính trang phục
                </label>
                <div className="relative grid grid-cols-2 rounded-2xl bg-[#fce8f0] p-1.5 border border-[#f3d5e1]">
                  {(['male', 'female'] as Gender[]).map((g) => {
                    const active = gender === g;
                    return (
                      <button
                        key={g}
                        type="button"
                        onClick={() => setGender(g)}
                        className={`relative z-10 py-3.5 text-sm font-bold rounded-xl transition-colors cursor-pointer ${
                          active ? 'text-white' : 'text-[#7a5b68] hover:text-[#c94f80]'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="onboarding-gender-pill"
                            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                            className="absolute inset-0 -z-10 rounded-xl bg-gradient-to-r from-[#df709b] to-[#c94f80] shadow-sm"
                          />
                        )}
                        {g === 'male' ? '♂ Phong cách Nam' : '♀ Phong cách Nữ'}
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.35 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
            >
              <div className="lg:col-span-7 space-y-5">
                <div>
                  <h2 className="text-xl font-bold text-[#2e1a22]">Nhập số đo cơ thể</h2>
                  <p className="text-sm text-[#7a5b68] mt-1">
                    Chiều cao, cân nặng, số đo 3 vòng giúp hệ thống gợi ý form dáng & size phù hợp khi phối đồ và mua sắm.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div
                    onMouseEnter={() => setActiveField('height_cm')}
                    onMouseLeave={() => setActiveField(null)}
                    className="rounded-2xl border border-[#f3d5e1] bg-[#fff7fa] p-4"
                  >
                    <div className="flex justify-between text-xs font-semibold mb-2">
                      <span>Chiều cao</span>
                      <span className="font-mono-num text-[#c94f80]">{measurements.height_cm} cm</span>
                    </div>
                    <input
                        type="range" aria-label="Chiều cao (cm)"
                      min={145}
                      max={198}
                      value={measurements.height_cm}
                      onChange={(e) =>
                        setMeasurements({ ...measurements, height_cm: Number(e.target.value) })
                      }
                      className="w-full accent-[#d45d8a]"
                    />
                  </div>

                  <div className="rounded-2xl border border-[#f3d5e1] bg-[#fff7fa] p-4">
                    <div className="flex justify-between text-xs font-semibold mb-2">
                      <span>Cân nặng</span>
                      <span className="font-mono-num text-[#c94f80]">{measurements.weight_kg} kg</span>
                    </div>
                    <input
                        type="range" aria-label="Cân nặng (kg)"
                      min={40}
                      max={110}
                      value={measurements.weight_kg}
                      onChange={(e) =>
                        setMeasurements({ ...measurements, weight_kg: Number(e.target.value) })
                      }
                      className="w-full accent-[#d45d8a]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  {[
                    { key: 'bust_cm' as const, label: 'Vòng 1 (Ngực)', min: 70, max: 120 },
                    { key: 'waist_cm' as const, label: 'Vòng 2 (Eo)', min: 55, max: 110 },
                    { key: 'hip_cm' as const, label: 'Vòng 3 (Hông)', min: 75, max: 125 },
                  ].map((field) => (
                    <div
                      key={field.key}
                      onFocus={() => setActiveField(field.key)}
                      onBlur={() => setActiveField(null)}
                      onMouseEnter={() => setActiveField(field.key)}
                      onMouseLeave={() => setActiveField(null)}
                      className="rounded-2xl border border-[#f3d5e1] bg-[#fff7fa] p-3.5 focus-within:border-[#d45d8a] transition-colors"
                    >
                      <label className="block text-[11px] font-semibold text-[#7a5b68] mb-1">
                        {field.label}
                      </label>
                      <div className="flex items-baseline gap-1">
                        <input
                          type="number" aria-label={field.label} required
                          min={field.min}
                          max={field.max}
                          value={measurements[field.key]}
                          onChange={(e) =>
                            setMeasurements({
                              ...measurements,
                              [field.key]: Number(e.target.value),
                            })
                          }
                          className="w-full bg-transparent text-lg font-mono-num font-bold text-[#2e1a22] focus:outline-none"
                        />
                        <span className="text-xs text-[#7a5b68]">cm</span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="rounded-2xl border border-[#f3d5e1] overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setShowOptional((v) => !v)}
                    className="w-full flex items-center justify-between bg-[#fce8f0]/75 px-4 py-3 text-xs font-semibold text-[#b84572] cursor-pointer"
                  >
                    <span>Số đo nâng cao (Không bắt buộc: bắp tay, bắp chân, tỉ lệ cơ thể)</span>
                    {showOptional ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  </button>
                  <AnimatePresence>
                    {showOptional && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white"
                      >
                        <div>
                          <label className="block text-[11px] font-semibold text-[#7a5b68] mb-1">
                            Chu vi bắp tay (cm)
                          </label>
                          <input
                            type="number" aria-label="Chu vi bắp tay (cm)" min={1} max={150}
                            value={measurements.bicep_cm ?? ''}
                            onChange={(e) =>
                              setMeasurements({
                                ...measurements,
                                bicep_cm: e.target.value ? Number(e.target.value) : undefined,
                              })
                            }
                            className="w-full rounded-xl border border-[#f3d5e1] bg-[#fff7fa] px-3 py-2 text-sm font-mono-num"
                          />
                        </div>
                        <div
                          onMouseEnter={() => setActiveField('calf_cm')}
                          onMouseLeave={() => setActiveField(null)}
                        >
                          <label className="block text-[11px] font-semibold text-[#7a5b68] mb-1">
                            Chu vi bắp chân (cm)
                          </label>
                          <input
                            type="number" aria-label="Chu vi bắp chân (cm)" min={1} max={150}
                            value={measurements.calf_cm ?? ''}
                            onChange={(e) =>
                              setMeasurements({
                                ...measurements,
                                calf_cm: e.target.value ? Number(e.target.value) : undefined,
                              })
                            }
                            className="w-full rounded-xl border border-[#f3d5e1] bg-[#fff7fa] px-3 py-2 text-sm font-mono-num"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-[#7a5b68] mb-1">
                            Tỉ lệ cơ thể
                          </label>
                          <select aria-label="Tỉ lệ cơ thể"
                            value={measurements.body_ratio || 'Cân đối (47% / 53%)'}
                            onChange={(e) =>
                              setMeasurements({ ...measurements, body_ratio: e.target.value })
                            }
                            className="w-full rounded-xl border border-[#f3d5e1] bg-[#fff7fa] px-2.5 py-2 text-xs"
                          >
                            <option>Cân đối (47% / 53%)</option>
                            <option>Lưng dài · Chân ngắn</option>
                            <option>Lưng ngắn · Chân dài</option>
                          </select>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              <div className="lg:col-span-5">
                <AnimatedBodySilhouette
                  gender={gender}
                  measurements={measurements}
                  activeField={activeField}
                />
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.35 }}
              className="space-y-6"
            >
              <div>
                <h2 className="text-xl font-bold text-[#2e1a22]">
                  Chọn phong cách yêu thích & Khởi tạo tủ đồ
                </h2>
                <p className="text-sm text-[#7a5b68] mt-1">
                Chọn ít nhất một phong cách bạn thường mặc.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {ALL_STYLES.map((st) => {
                  const selected = favoriteStyles.includes(st.id);
                  return (
                    <motion.button
                      key={st.id}
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.98 }}
                      type="button"
                      onClick={() => toggleStyle(st.id)}
                      className={`flex items-center gap-3.5 rounded-2xl border p-3.5 text-left transition-all cursor-pointer ${
                        selected
                          ? 'border-[#d45d8a] bg-[#fce8f0]/80 shadow-xs'
                          : 'border-[#f3d5e1] bg-[#fff7fa] hover:bg-white'
                      }`}
                    >
                      <div className="h-16 w-14 shrink-0 rounded-xl bg-white border border-[#f3d5e1] p-1 overflow-hidden">
                        <ProductImage
                          src={st.sampleImage}
                          alt={STYLE_LABEL[st.id]}
                          className="h-full w-full object-contain"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex w-full items-center justify-between mb-1">
                          <span className="font-bold text-sm text-[#2e1a22]">
                            {STYLE_LABEL[st.id]}
                          </span>
                          <div
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                              selected ? 'bg-[#d45d8a] text-white' : 'border border-[#e6b8ca]'
                            }`}
                          >
                            {selected && <Check className="h-3 w-3" />}
                          </div>
                        </div>
                        <p className="text-[11px] text-[#7a5b68] mb-2 line-clamp-2">{st.desc}</p>
                        <div className="flex items-center gap-1.5">
                          {st.palette.map((hex) => (
                            <span
                              key={hex}
                              className="h-3.5 w-3.5 rounded-full border border-black/15"
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </div>
                      </div>
                    </motion.button>
                  );
                })}
              </div>

              <label className="flex items-start gap-3 rounded-2xl border border-[#f0bdd1] bg-[#fce8f0]/60 p-4 cursor-pointer">
                <input
                  type="checkbox"
                  checked={preloadSample}
                  onChange={(e) => setPreloadSample(e.target.checked)}
                  className="mt-1 h-4 w-4 accent-[#c94f80]"
                />
                <div>
                  <div className="text-sm font-bold text-[#9e3b63]">
                      Bắt đầu với tủ đồ mẫu (6 áo, 4 quần, 3 đôi giày)
                  </div>
                  <div className="text-xs text-[#7a5b68] mt-0.5">
                      Bạn có thể thêm, sửa hoặc xóa từng món sau khi tạo tủ đồ.
                  </div>
                </div>
              </label>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-8 pt-6 border-t border-[#f3d5e1] flex items-center justify-between">
          <button
            type="button"
            onClick={() => (step === 1 ? setPage('register') : setStep((s) => (s - 1) as 1 | 2))}
            className="inline-flex items-center gap-2 rounded-full border border-[#f3d5e1] px-5 py-2.5 text-sm font-semibold text-[#7a5b68] hover:text-[#2e1a22] hover:border-[#d45d8a]/50 transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            Quay lại
          </button>

          {!canContinue && (
              <p role="alert" className="text-xs text-brand-deep">
                {step === 1 ? 'Nhập tên hiển thị.' : step === 2
                  ? 'Nhập số nguyên theo cm. Ngực 70–120, eo 55–110, hông 75–125. Số đo tùy chọn từ 1 đến 150.'
                  : 'Chọn ít nhất một phong cách.'}
              </p>
            )}
            {step < 3 ? (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="button"
                disabled={!canContinue} onClick={() => setStep((s) => (s + 1) as 2 | 3)}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#df709b] to-[#c94f80] px-6 py-3 text-sm font-semibold text-white shadow-sm hover:opacity-95 cursor-pointer"
            >
              Tiếp tục
              <ArrowRight className="h-4 w-4" />
            </motion.button>
          ) : (
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              type="button"
                disabled={!canContinue} onClick={handleFinish}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#df709b] to-[#b83f71] px-7 py-3 text-sm font-bold text-white shadow-md shadow-[#d45d8a]/25 hover:opacity-95 cursor-pointer"
            >
              <Sparkles className="h-4 w-4" />
              Hoàn tất & Mở Trang chủ
            </motion.button>
          )}
        </div>
      </div>
    </div>
  );
};
