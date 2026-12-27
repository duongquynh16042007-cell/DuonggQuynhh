import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  BarChart3,
  ChevronDown,
  ChevronUp,
  Download,
  FileJson,
  Info,
  RotateCcw,
  Sparkles,
  Timer,
} from 'lucide-react';
import { useAppStore } from '../context/AppStore';
import { AlgoVersion } from '../types/smartOutfit';

function median(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

export const ResearchPage: React.FC = () => {
  const { records, events, user, resetDemoData, setPage } = useAppStore();
  const [includeDemoSeed, setIncludeDemoSeed] = useState(true);
  const [expandedEventIds, setExpandedEventIds] = useState<string[]>([]);

  const toggleEventExpand = (eventId: string) => {
    setExpandedEventIds((prev) =>
      prev.includes(eventId) ? prev.filter((id) => id !== eventId) : [...prev, eventId]
    );
  };

  const activeRecords = useMemo(
    () => (includeDemoSeed ? records : records.filter((r) => !r.is_demo_seed)),
    [records, includeDemoSeed]
  );

  const statsByVersion = useMemo(() => {
    const versions: AlgoVersion[] = ['v1.0', 'v2.0', 'v3.0'];
    return versions.map((ver) => {
      const subset = activeRecords.filter((r) => r.version === ver);
      const completed = subset.filter((r) => r.completed);
      const medTimeMs = median(completed.map((r) => r.decision_time_ms));
      const avgRefresh =
        subset.length > 0
          ? subset.reduce((s, r) => s + r.refresh_count, 0) / subset.length
          : 0;
      const ratedSuit = completed.filter((r) => r.suitability !== undefined);
      const avgSuit =
        ratedSuit.length > 0
          ? ratedSuit.reduce((s, r) => s + (r.suitability || 0), 0) / ratedSuit.length
          : 0;
      const ratedSat = completed.filter((r) => r.satisfaction !== undefined);
      const avgSat =
        ratedSat.length > 0
          ? ratedSat.reduce((s, r) => s + (r.satisfaction || 0), 0) / ratedSat.length
          : 0;
      const completionRate = subset.length > 0 ? (completed.length / subset.length) * 100 : 0;

      return {
        version: ver,
        total: subset.length,
        completedCount: completed.length,
        medTimeMs,
        avgRefresh,
        avgSuit,
        avgSat,
        completionRate,
      };
    });
  }, [activeRecords]);

  const v1Base = statsByVersion[0].medTimeMs;
  const v3Time = statsByVersion[2].medTimeMs;
  const reductionPct =
    v1Base > 0 && v3Time > 0 ? ((v1Base - v3Time) / v1Base) * 100 : null;

  const maxTimeMs = Math.max(1000, ...statsByVersion.map((s) => s.medTimeMs));

  const handleExportJson = () => {
    const blob = new Blob(
      [
        JSON.stringify(
          {
            exported_at: new Date().toISOString(),
            participant_id: user?.participant_id || 'P01',
            includes_demo_seed: includeDemoSeed,
            summary_by_version: statsByVersion,
            sessions: activeRecords,
            events,
          },
          null,
          2
        ),
      ],
      { type: 'application/json' }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `smart_outfit_nckh_${user?.participant_id || 'P01'}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 pb-24 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-mono-num font-semibold uppercase tracking-widest text-[#c94f80]">
            <BarChart3 className="h-3.5 w-3.5" />
            Phòng Thí Nghiệm NCKH · Mục 10 & 11
          </span>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-[#2e1a22]">
            Đo lường & So sánh đối chứng{' '}
            <span className="font-editorial italic text-[#c94f80] whitespace-nowrap">
              v1.0 → v2.0 → v3.0
            </span>
          </h1>
          <p className="mt-1 text-sm text-[#7a5b68]">
            Tổng hợp trung vị <code className="font-mono-num">decision_time_ms</code>, số lần đổi bộ, mức phù hợp & nhật ký sự kiện thực tế.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#df709b] to-[#c94f80] px-5 py-2.5 text-xs font-bold text-white hover:opacity-95 shadow-sm cursor-pointer"
          >
            <Download className="h-4 w-4" />
            Xuất JSON Log NCKH
          </button>
          <button
            type="button"
            onClick={resetDemoData}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#f3d5e1] bg-white px-4 py-2.5 text-xs font-semibold text-[#7a5b68] hover:text-[#2e1a22] hover:border-[#d45d8a] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Khôi phục dữ liệu mẫu
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#f3c6d7] bg-[#fce8f0]/80 px-4 py-3 text-xs text-[#8f3258]">
        <div className="flex items-start gap-2.5 max-w-3xl">
          <Info className="h-4 w-4 shrink-0 mt-0.5 text-[#c94f80]" />
          <span>
            <strong>Nguyên tắc trung thực dữ liệu:</strong> Bạn có thể tách riêng{' '}
            <em>phiên thực nghiệm thật vừa chạy trong Studio</em> với{' '}
            <em>6 phiên Pilot minh họa</em> để không nhầm số liệu ví dụ với kết quả nghiên cứu thật.
          </span>
        </div>
        <label className="inline-flex items-center gap-2 font-semibold cursor-pointer">
          <input
            type="checkbox"
            checked={includeDemoSeed}
            onChange={(e) => setIncludeDemoSeed(e.target.checked)}
            className="h-4 w-4 accent-[#c94f80]"
          />
          Gộp 6 phiên Pilot minh họa
        </label>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-[30px] border border-[#f3d5e1] bg-white p-6 space-y-5 shadow-xs">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-bold text-[#2e1a22]">
                Trung vị thời gian chốt bộ (<code className="font-mono-num text-xs">decision_time_ms</code>)
              </h2>
              <p className="text-xs text-[#7a5b68]">
                Thấp hơn là chọn nhanh hơn · Đo bằng performance.now()
              </p>
            </div>
            {reductionPct !== null && (
              <span className="rounded-full bg-[#fde2ec] px-3 py-1 font-mono-num text-xs font-bold text-[#c94f80]">
                v3 vs v1: {reductionPct >= 0 ? `−${reductionPct.toFixed(1)}%` : `+${Math.abs(reductionPct).toFixed(1)}%`}
              </span>
            )}
          </div>

          <div className="space-y-5 pt-2">
            {statsByVersion.map((row, idx) => {
              const widthPct = row.medTimeMs > 0 ? Math.max(6, (row.medTimeMs / maxTimeMs) * 100) : 0;
              const barStyle =
                idx === 0
                  ? 'bg-[#f2cad9] text-[#2e1a22]'
                  : idx === 1
                    ? 'bg-[#e592b2] text-[#2e1a22]'
                    : 'bg-[#a93666] text-white';
              const showInside = widthPct >= 34;
              return (
                <div key={row.version} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="shrink-0 font-mono-num font-bold text-[#2e1a22]">{row.version}</span>
                      <span className="text-[#7a5b68] truncate">
                        {idx === 0
                          ? 'Baseline quy tắc màu/kiểu'
                          : idx === 1
                            ? 'Bổ sung ngữ cảnh mềm'
                            : 'Cá nhân hóa + Phạt lặp'}
                      </span>
                    </div>
                    <span className="shrink-0 font-mono-num font-bold text-[#c94f80]">
                      {row.medTimeMs > 0 ? `${(row.medTimeMs / 1000).toFixed(2)}s` : 'Chưa đo'}
                    </span>
                  </div>

                  <div className="h-9 rounded-2xl bg-[#fff7fa] border border-[#f3d5e1] p-1 flex items-center gap-2 overflow-hidden">
                    {row.medTimeMs > 0 && (
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${widthPct}%` }}
                        transition={{ duration: 0.7, delay: idx * 0.12, ease: [0.22, 1, 0.36, 1] }}
                        className={`h-full rounded-xl ${barStyle} flex items-center justify-end pr-3 text-[11px] font-mono-num font-bold whitespace-nowrap overflow-hidden`}
                      >
                        {showInside && `${Math.round(row.medTimeMs)} ms`}
                      </motion.div>
                    )}
                    {row.medTimeMs > 0 && !showInside && (
                      <span className="shrink-0 text-[11px] font-mono-num font-bold text-[#5e3d4b] whitespace-nowrap">
                        {Math.round(row.medTimeMs)} ms
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-[30px] border border-[#f3d5e1] bg-white p-6 flex flex-col justify-between shadow-xs">
          <div>
            <h2 className="font-bold text-[#2e1a22] mb-4">Bảng chỉ số 3 phiên bản</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#f3d5e1] text-[11px] text-[#7a5b68]">
                    <th className="py-2 pr-2 font-semibold whitespace-nowrap" title="Phiên bản thuật toán">
                      Bản
                    </th>
                    <th className="py-2 px-1.5 font-semibold whitespace-nowrap" title="Tổng số phiên thực nghiệm">
                      Phiên
                    </th>
                    <th
                      className="py-2 px-1.5 font-semibold whitespace-nowrap"
                      title="Số lần bấm đổi bộ trung bình mỗi phiên"
                    >
                      Đổi bộ TB
                    </th>
                    <th
                      className="py-2 px-1.5 font-semibold whitespace-nowrap"
                      title="Điểm mức độ phù hợp trung bình (thang 1–5)"
                    >
                      Phù hợp
                    </th>
                    <th
                      className="py-2 px-1.5 font-semibold whitespace-nowrap"
                      title="Điểm mức độ hài lòng trung bình (thang 1–5)"
                    >
                      Hài lòng
                    </th>
                    <th
                      className="py-2 pl-1.5 font-semibold whitespace-nowrap"
                      title="Tỷ lệ phiên hoàn thành chọn bộ (%)"
                    >
                      Hoàn thành
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f3d5e1]/60 font-mono-num">
                  {statsByVersion.map((r) => (
                    <tr key={r.version}>
                      <td className="py-3 font-bold text-[#c94f80]">{r.version}</td>
                      <td className="py-3">{r.total}</td>
                      <td className="py-3">{r.total ? r.avgRefresh.toFixed(1) : '—'}</td>
                      <td className="py-3">{r.avgSuit ? `${r.avgSuit.toFixed(1)}/5` : '—'}</td>
                      <td className="py-3">{r.avgSat ? `${r.avgSat.toFixed(1)}/5` : '—'}</td>
                      <td className="py-3 text-[#b84572] font-bold">
                        {r.total ? `${Math.round(r.completionRate)}%` : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setPage('studio')}
            className="mt-5 w-full flex items-center justify-center gap-2 rounded-2xl bg-[#fce8f0] py-3 text-xs font-bold text-[#c94f80] hover:bg-[#d45d8a] hover:text-white transition-colors cursor-pointer"
          >
            <Sparkles className="h-4 w-4" />
            Chạy thêm phiên đo thực tế trong Studio
          </button>
        </div>
      </div>

      <div className="rounded-[30px] border border-[#f3d5e1] bg-[#3f1a2b] p-4 sm:p-6 text-[#fce8f0] shadow-md space-y-4 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <FileJson className="h-5 w-5 text-[#f9b5cf]" />
            <div>
              <h2 className="font-bold text-sm text-white">
                Nhật ký Sự kiện Trực tiếp (Event Log · 9 loại sự kiện chuẩn NCKH)
              </h2>
              <p className="text-[11px] text-[#e3b5c7]">
                Tự động ghi khi bạn thao tác trong Studio Phối đồ ({events.length} sự kiện gần nhất)
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 font-mono-num text-[11px] text-[#ffbed6]">
            <Activity className="h-3.5 w-3.5" />
            LIVE LOGGER
          </span>
        </div>

        {events.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-black/20 p-6 text-center text-xs text-[#e3b5c7]">
            Chưa có sự kiện nào trong phiên hiện tại. Hãy vào <strong>Phối đồ AI</strong> và bấm{' '}
            <em>“Xác nhận ngữ cảnh & Bắt đầu chọn”</em> để thấy JSON Log tự động đổ về tại đây!
          </div>
        ) : (
          <div className="max-h-72 overflow-y-auto overflow-x-hidden space-y-2 pr-1 font-mono-num text-[11px] [scrollbar-color:rgba(249,181,207,0.45)_transparent] [scrollbar-width:thin]">
            {events.slice(0, 20).map((ev) => {
              const isExpanded = expandedEventIds.includes(ev.event_id);
              const compactPayload = JSON.stringify(ev.payload);
              return (
                <div
                  key={ev.event_id}
                  className="rounded-xl bg-black/25 border border-white/10 overflow-hidden transition-colors hover:border-[#f4a9c4]/40"
                >
                  <button
                    type="button"
                    onClick={() => toggleEventExpand(ev.event_id)}
                    aria-expanded={isExpanded}
                    className="w-full text-left px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 cursor-pointer"
                  >
                    <div className="flex flex-wrap items-center gap-2 min-w-0 flex-1">
                      <span className="shrink-0 rounded-md bg-[#d45d8a]/35 border border-[#f4a9c4]/40 px-2 py-0.5 text-[#ffd6e6] font-bold">
                        {ev.event_type}
                      </span>
                      <span className="text-[#e3b5c7] break-all min-w-0">{ev.session_id}</span>
                      {!isExpanded && (
                        <span className="text-[#fff0f6] break-all min-w-0">
                          {compactPayload.slice(0, 95)}
                          {compactPayload.length > 95 ? '...' : ''}
                        </span>
                      )}
                    </div>
                    <span className="shrink-0 inline-flex items-center gap-1.5 text-[#ffbed6]">
                      <Timer className="h-3 w-3 shrink-0" />
                      {ev.elapsed_ms} ms
                      {isExpanded ? (
                        <ChevronUp className="h-3.5 w-3.5 text-[#f9b5cf]" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5 text-[#f9b5cf]" />
                      )}
                    </span>
                  </button>
                  {isExpanded && (
                    <div className="px-3.5 pb-3 pt-0.5">
                      <pre className="rounded-lg bg-black/35 border border-white/10 p-3 text-[11px] leading-relaxed text-[#fff0f6] whitespace-pre-wrap break-all overflow-x-hidden">
                        {JSON.stringify(ev.payload, null, 2)}
                      </pre>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
