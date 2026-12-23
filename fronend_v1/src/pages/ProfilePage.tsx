import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, CheckCircle2, Ruler, Save, User } from 'lucide-react';
import { useAppStore } from '../context/AppStore';
import { BodyMeasurements, Gender, StyleTag } from '../types/smartOutfit';
import { AnimatedBodySilhouette } from '../components/AnimatedBodySilhouette';
import { OCCASION_LABEL, STYLE_LABEL } from '../engine/recommender';

export const ProfilePage: React.FC = () => {
  const { user, updateProfile, records } = useAppStore();
  const [displayName, setDisplayName] = useState(user?.display_name || '');
  const [participantId, setParticipantId] = useState(user?.participant_id || 'P01');
  const [gender, setGender] = useState<Gender>(user?.gender || 'male');
  const [measurements, setMeasurements] = useState<BodyMeasurements>(
    user?.measurements || {
      height_cm: 170,
      weight_kg: 62,
      bust_cm: 90,
      waist_cm: 74,
      hip_cm: 93,
    }
  );
  const [favStyles, setFavStyles] = useState<StyleTag[]>(user?.favorite_styles || ['toi_gian']);
  const [activeField, setActiveField] = useState<string | null>(null);
  const [savedToast, setSavedToast] = useState(false);

  const bmi =
    measurements.height_cm > 0
      ? measurements.weight_kg / Math.pow(measurements.height_cm / 100, 2)
      : 0;
  const bmiLabel =
    bmi === 0
      ? 'Chưa rõ'
      : bmi < 18.5
        ? 'Mảnh'
        : bmi < 23
          ? 'Cân đối'
          : bmi < 25
            ? 'Hơi đầy đặn'
            : 'Đầy đặn';
  const whr = measurements.hip_cm > 0 ? measurements.waist_cm / measurements.hip_cm : 0;

  const toggleStyle = (s: StyleTag) => {
    setFavStyles((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      display_name: displayName,
      participant_id: participantId,
      gender,
      measurements,
      favorite_styles: favStyles,
    });
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2600);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 pb-24 sm:px-6 lg:px-8 space-y-6">
      <div>
        <span className="text-xs font-mono-num font-semibold uppercase tracking-widest text-[#c94f80]">
          Hồ sơ cá nhân & Số đo cơ thể
        </span>
        <h1 className="mt-1 text-3xl font-bold text-[#2e1a22]">
          Tài khoản <span className="font-editorial italic text-[#c94f80]">{user?.display_name}</span>
        </h1>
      </div>

      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 rounded-[30px] border border-[#f3d5e1] bg-white p-6 space-y-5 shadow-xs">
          <div className="flex items-center gap-2 text-sm font-bold text-[#2e1a22]">
            <User className="h-4 w-4 text-[#c94f80]" />
            Thông tin định danh & Giới tính
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#7a5b68] mb-1">Tên hiển thị</label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full rounded-xl border border-[#f3d5e1] bg-[#fff7fa] px-3.5 py-2.5 text-sm focus:border-[#d45d8a] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#7a5b68] mb-1">
                Mã tham gia NCKH (Ẩn danh)
              </label>
              <input
                type="text"
                value={participantId}
                onChange={(e) => setParticipantId(e.target.value.toUpperCase())}
                className="w-full rounded-xl border border-[#f3d5e1] bg-[#fff7fa] px-3.5 py-2.5 text-sm font-mono-num focus:border-[#d45d8a] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#7a5b68] mb-1.5">
              Giới tính phối đồ
            </label>
            <div className="grid grid-cols-2 rounded-2xl bg-[#fce8f0] p-1 border border-[#f3d5e1] max-w-sm">
              {(['male', 'female'] as Gender[]).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGender(g)}
                  className={`rounded-xl py-2 text-xs font-bold transition-all cursor-pointer ${
                    gender === g ? 'bg-[#d45d8a] text-white shadow-2xs' : 'text-[#7a5b68]'
                  }`}
                >
                  {g === 'male' ? '♂ Nam' : '♀ Nữ'}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-[#f3d5e1] space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-[#2e1a22]">
              <Ruler className="h-4 w-4 text-[#d45d8a]" />
              Số đo cơ thể chi tiết
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                { key: 'height_cm' as const, label: 'Chiều cao (cm)' },
                { key: 'weight_kg' as const, label: 'Cân nặng (kg)' },
                { key: 'bust_cm' as const, label: 'Vòng 1 (cm)' },
                { key: 'waist_cm' as const, label: 'Vòng 2 (cm)' },
                { key: 'hip_cm' as const, label: 'Vòng 3 (cm)' },
                { key: 'bicep_cm' as const, label: 'Bắp tay (cm)' },
                { key: 'calf_cm' as const, label: 'Bắp chân (cm)' },
              ].map((f) => (
                <div
                  key={f.key}
                  onMouseEnter={() => setActiveField(f.key)}
                  onMouseLeave={() => setActiveField(null)}
                >
                  <label className="block text-[11px] font-semibold text-[#7a5b68] mb-1">
                    {f.label}
                  </label>
                  <input
                    type="number"
                    value={measurements[f.key] ?? ''}
                    onChange={(e) =>
                      setMeasurements({
                        ...measurements,
                        [f.key]: e.target.value ? Number(e.target.value) : undefined,
                      })
                    }
                    className="w-full rounded-xl border border-[#f3d5e1] bg-[#fff7fa] px-3 py-2 text-sm font-mono-num focus:border-[#d45d8a] focus:outline-none"
                  />
                </div>
              ))}
              <div className="col-span-1 sm:col-span-2 rounded-xl border border-[#f3d5e1] bg-[#fce8f0]/65 px-3 py-2 flex flex-col justify-center gap-0.5 min-w-0">
                <span className="text-[11px] font-semibold text-[#7a5b68] truncate">
                  Tỷ lệ cơ thể (BMI)
                </span>
                <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-mono-num text-sm font-extrabold text-[#c94f80]">
                      {bmi > 0 ? bmi.toFixed(1) : '—'}
                    </span>
                    <span className="text-[11px] font-semibold text-[#2e1a22]">{bmiLabel}</span>
                  </div>
                  {whr > 0 && (
                    <span className="hidden sm:inline-block font-mono-num text-[11px] text-[#7a5b68]">
                      Eo/Hông: <strong className="text-[#9e3b63]">{whr.toFixed(2)}</strong>
                      {' · '}
                      {bmi < 19 ? 'Relaxed' : bmi < 24.5 ? 'Regular Fit' : 'Straight / Boxy'}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-[#f3d5e1] space-y-2.5">
            <label className="block text-xs font-bold text-[#2e1a22]">Phong cách yêu thích</label>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(STYLE_LABEL) as StyleTag[]).map((s) => {
                const active = favStyles.includes(s);
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => toggleStyle(s)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
                      active
                        ? 'border-[#d45d8a] bg-[#d45d8a] text-white'
                        : 'border-[#f3d5e1] bg-[#fff7fa] text-[#7a5b68]'
                    }`}
                  >
                    {active && <Check className="h-3 w-3" />}
                    {STYLE_LABEL[s]}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-3 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3">
            {savedToast ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#c94f80] min-w-0">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#d45d8a]" /> Đã cập nhật hồ sơ thành công!
              </span>
            ) : (
              <span
                className="text-xs text-[#7a5b68] min-w-0 break-all sm:truncate"
                title={user?.email ? `Email: ${user.email}` : undefined}
              >
                Email: {user?.email}
              </span>
            )}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              className="inline-flex items-center justify-center gap-2 shrink-0 whitespace-nowrap self-stretch sm:self-auto rounded-full bg-gradient-to-r from-[#df709b] to-[#c94f80] px-6 py-2.5 text-xs font-bold text-white shadow-sm cursor-pointer"
            >
              <Save className="h-4 w-4 shrink-0" />
              Lưu hồ sơ
            </motion.button>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-5">
          <AnimatedBodySilhouette
            gender={gender}
            measurements={measurements}
            activeField={activeField}
          />

          <div className="rounded-3xl border border-[#f3d5e1] bg-white p-5 space-y-3">
            <h3 className="font-bold text-sm text-[#2e1a22]">
              Lịch sử chọn bộ gần đây ({records.length} phiên)
            </h3>
            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {records.slice(0, 6).map((rec) => (
                <div
                  key={rec.session_id}
                  className="flex items-center justify-between rounded-2xl bg-[#fff7fa] border border-[#f3d5e1] px-3.5 py-2.5 text-xs"
                >
                  <div>
                    <div className="font-bold text-[#2e1a22]">
                      {OCCASION_LABEL[rec.occasion]} ·{' '}
                      <span className="font-mono-num text-[#c94f80]">{rec.version}</span>
                    </div>
                    <div className="text-[11px] text-[#7a5b68]">
                      {rec.completed
                        ? `Chốt ${(rec.decision_time_ms / 1000).toFixed(1)}s · ${rec.wear_confirmed ? 'Đã mặc' : 'Đã chọn'}`
                        : 'Kết thúc không chọn'}
                    </div>
                  </div>
                  {rec.is_demo_seed && (
                    <span className="rounded-full bg-[#fce8f0] px-2 py-0.5 text-[10px] font-mono-num text-[#9e3b63]">
                      Pilot
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};
