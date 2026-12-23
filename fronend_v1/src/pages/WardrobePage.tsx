import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Camera,
  Check,
  CheckCircle2,
  Database,
  Edit3,
  Plus,
  ScanLine,
  Search,
  Sparkles,
  Trash2,
  Upload,
  UserSquare2,
  WashingMachine,
  X,
} from 'lucide-react';
import { useAppStore } from '../context/AppStore';
import {
  Category,
  ColorGroup,
  Formality,
  GarmentVisualType,
  RainSuitability,
  StyleTag,
  WardrobeItem,
  Warmth,
} from '../types/smartOutfit';
import { GarmentVisual } from '../components/GarmentVisual';
import {
  COLOR_LABEL,
  FORMALITY_LABEL,
  RAIN_LABEL,
  WARMTH_LABEL,
} from '../engine/recommender';
import { WardrobeRailStage } from '../components/WardrobeRailStage';
import { buildWardrobeRailItems } from '../data/runwayMedia';
import { KAGGLE_FASHION_CATALOG, KaggleCatalogItem } from '../data/mockData';

const VISUAL_BY_CATEGORY: Record<
  Category,
  Array<{ id: GarmentVisualType; label: string; style: string }>
> = {
  top: [
    { id: 'oxford_shirt', label: 'Sơ mi Oxford', style: 'Sơ mi' },
    { id: 'polo', label: 'Áo Polo', style: 'Polo' },
    { id: 'blazer', label: 'Áo Khoác / Blazer', style: 'Jacket / Blazer' },
    { id: 'sweater', label: 'Áo Len / Sweater', style: 'Sweater' },
    { id: 'tshirt', label: 'Áo Thun / Polo Kẻ', style: 'Thun Boxy' },
    { id: 'linen_shirt', label: 'Sơ mi Linen / Hoodie', style: 'Hoodie / Linen' },
    { id: 'cardigan', label: 'Áo Cardigan / Khoác', style: 'Cardigan' },
  ],
  bottom: [
    { id: 'trousers', label: 'Quần Tây Âu', style: 'Quần Tây' },
    { id: 'jeans', label: 'Quần Jean', style: 'Jean Straight' },
    { id: 'chinos', label: 'Quần Chino Kaki', style: 'Chino' },
    { id: 'wide_pants', label: 'Quần Ống Suông', style: 'Wide-Leg' },
  ],
  footwear: [
    { id: 'sneakers', label: 'Giày Sneaker / Sandal', style: 'Sneaker' },
    { id: 'loafers', label: 'Giày Loafer / Tây', style: 'Penny Loafer' },
    { id: 'derby_boots', label: 'Giày Derby / Boot', style: 'Derby chống nước' },
  ],
};

const SWATCH_PRESETS: Array<{ hex: string; accent: string; group: ColorGroup; label: string }> = [
  { hex: '#F6F5F0', accent: '#D5D2C7', group: 'white', label: 'Trắng kem' },
  { hex: '#F4A9C4', accent: '#D45D8A', group: 'other', label: 'Hồng Pastel' },
  { hex: '#222526', accent: '#121415', group: 'black', label: 'Đen tuyền' },
  { hex: '#696F72', accent: '#4A5053', group: 'gray', label: 'Xám tro' },
  { hex: '#1F3B5C', accent: '#12243B', group: 'blue', label: 'Xanh Navy' },
  { hex: '#C6B397', accent: '#A08C6E', group: 'other', label: 'Be / Kaki' },
  { hex: '#9B5B32', accent: '#693B1D', group: 'other', label: 'Nâu Bò' },
];

function formatLastWorn(iso: string | null): string {
  if (!iso) return 'Chưa mặc gần đây';
  const diffHours = Math.max(0, (Date.now() - new Date(iso).getTime()) / 3600000);
  if (diffHours < 1) return 'Vừa mặc hôm nay';
  if (diffHours < 24) return `Mặc ${Math.round(diffHours)} giờ trước`;
  const days = Math.floor(diffHours / 24);
  return `Mặc ${days} ngày trước`;
}

export const WardrobePage: React.FC = () => {
  const {
    wardrobe,
    addWardrobeItem,
    updateWardrobeItem,
    deleteWardrobeItem,
    toggleItemAvailable,
    confirmItemsWorn,
  } = useAppStore();

  const [catFilter, setCatFilter] = useState<'all' | Category>('all');
  const [availFilter, setAvailFilter] = useState<'all' | 'ready' | 'laundry'>('all');
  const [search, setSearch] = useState('');
  const [showRail3D, setShowRail3D] = useState(true);

  const railItems = React.useMemo(() => buildWardrobeRailItems(wardrobe), [wardrobe]);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<WardrobeItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<WardrobeItem | null>(null);

  const [inputTab, setInputTab] = useState<'upload' | 'camera' | 'kaggle'>('upload');
  const [uploadMode, setUploadMode] = useState<'garment_only' | 'with_person'>('with_person');
  const [uploadedPreview, setUploadedPreview] = useState<string | undefined>(undefined);
  const [datasetId, setDatasetId] = useState<string | undefined>(undefined);
  const [aiScanning, setAiScanning] = useState(false);
  const [aiScanStep, setAiScanStep] = useState('');
  const [aiFilledBanner, setAiFilledBanner] = useState(false);

  const [cameraCountdown, setCameraCountdown] = useState<number | null>(null);
  const [cameraFlash, setCameraFlash] = useState(false);
  const [faceDetected, setFaceDetected] = useState(true);
  const [usingRealWebcam, setUsingRealWebcam] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const aiTimerRef = useRef<number | null>(null);
  const countdownTimerRef = useRef<number | null>(null);

  const [name, setName] = useState('');
  const [category, setCategory] = useState<Category>('top');
  const [visualType, setVisualType] = useState<GarmentVisualType>('polo');
  const [styleName, setStyleName] = useState('Polo');
  const [swatchHex, setSwatchHex] = useState('#F4A9C4');
  const [accentHex, setAccentHex] = useState('#D45D8A');
  const [colorGroup, setColorGroup] = useState<ColorGroup>('other');
  const [formality, setFormality] = useState<Formality>('smart_casual');
  const [warmth, setWarmth] = useState<Warmth>('light');
  const [rainSuitability, setRainSuitability] = useState<RainSuitability>('medium');
  const [size, setSize] = useState('L');
  const [available, setAvailable] = useState(true);

  const stopWebcam = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setUsingRealWebcam(false);
  };

  const clearTimers = () => {
    if (aiTimerRef.current !== null) {
      window.clearInterval(aiTimerRef.current);
      aiTimerRef.current = null;
    }
    if (countdownTimerRef.current !== null) {
      window.clearInterval(countdownTimerRef.current);
      countdownTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      stopWebcam();
      clearTimers();
    };
  }, []);

  useEffect(() => {
    if (!modalOpen && !deleteTarget) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (deleteTarget) setDeleteTarget(null);
        else if (modalOpen) closeModal();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalOpen, deleteTarget]);

  const openAddModal = (tab: 'upload' | 'camera' | 'kaggle' = 'upload') => {
    clearTimers();
    setEditingItem(null);
    setInputTab(tab);
    setName('');
    setCategory('top');
    setVisualType('polo');
    setStyleName('Polo');
    setSwatchHex('#F4A9C4');
    setAccentHex('#D45D8A');
    setColorGroup('other');
    setFormality('smart_casual');
    setWarmth('light');
    setRainSuitability('medium');
    setSize('L');
    setAvailable(true);
    setUploadedPreview(undefined);
    setDatasetId(undefined);
    setAiScanning(false);
    setAiScanStep('');
    setAiFilledBanner(false);
    setCameraCountdown(null);
    setModalOpen(true);
  };

  const openEditModal = (item: WardrobeItem) => {
    setEditingItem(item);
    setInputTab('upload');
    setName(item.name);
    setCategory(item.category);
    setVisualType(item.visual_type);
    setStyleName(item.style_name);
    setSwatchHex(item.swatch_hex);
    setAccentHex(item.accent_hex || item.swatch_hex);
    setColorGroup(item.color_group);
    setFormality(item.formality);
    setWarmth(item.warmth);
    setRainSuitability(item.rain_suitability);
    setSize(item.size || '');
    setAvailable(item.available);
    setUploadedPreview(item.image_url);
    setDatasetId(item.dataset_id);
    setAiFilledBanner(false);
    setModalOpen(true);
  };

  const closeModal = () => {
    clearTimers();
    stopWebcam();
    setAiScanning(false);
    setAiScanStep('');
    setCameraCountdown(null);
    setModalOpen(false);
  };

  const applyKagglePreset = (item: KaggleCatalogItem) => {
    setName(item.name);
    setCategory(item.category);
    setVisualType(item.visual_type);
    setStyleName(item.style_name);
    setSwatchHex(item.swatch_hex);
    setAccentHex(item.accent_hex);
    setColorGroup(item.color_group);
    setFormality(item.formality);
    setWarmth(item.warmth);
    setRainSuitability(item.rain_suitability);
    setSize(item.size);
    setUploadedPreview(item.image_url);
    setDatasetId(item.dataset_id);
    setAvailable(true);
    setAiFilledBanner(true);
  };

  const runAiExtractionSimulation = (fromCamera = false) => {
    setAiScanning(true);
    setAiFilledBanner(false);
    const steps = fromCamera
      ? [
          '1/4 · Xử lý khung ảnh chụp camera & cân bằng sáng...',
          '2/4 · Tách người & giữ nguyên phần trang phục chính...',
          '3/4 · Phân tích màu sắc, kiểu dáng & chất liệu...',
          '4/4 · Hoàn tất bộ lọc dữ liệu ảnh! Đã điền sẵn thuộc tính.',
        ]
      : uploadMode === 'with_person'
        ? [
            '1/4 · Phát hiện ảnh có dính người — kích hoạt AI tách riêng áo...',
            '2/4 · Xóa nền & chuẩn hóa ánh sáng studio...',
            '3/4 · Trích xuất màu sắc, kiểu dáng & độ trang trọng...',
            '4/4 · Đã điền tự động! Vui lòng kiểm tra và xác nhận.',
          ]
        : [
            '1/3 · Lọc nhiễu ảnh trang phục riêng biệt...',
            '2/3 · Nhận diện loại trang phục, màu sắc & độ ấm...',
            '3/3 · Đã điền tự động! Vui lòng kiểm tra và xác nhận.',
          ];

    clearTimers();
    let idx = 0;
    setAiScanStep(steps[0]);
    aiTimerRef.current = window.setInterval(() => {
      idx += 1;
      if (idx < steps.length) {
        setAiScanStep(steps[idx]);
      } else {
        if (aiTimerRef.current !== null) {
          window.clearInterval(aiTimerRef.current);
          aiTimerRef.current = null;
        }
        setAiScanning(false);
        setAiFilledBanner(true);
        if (fromCamera) {
          setName('Áo Sơ Mi Đỏ Mận Kẻ Mảnh');
          setCategory('top');
          setVisualType('oxford_shirt');
          setStyleName('Sơ mi · Reid & Taylor');
          setSwatchHex('#593848');
          setAccentHex('#3A212E');
          setColorGroup('other');
          setFormality('formal');
          setWarmth('light');
          setRainSuitability('medium');
          setSize('L');
          setUploadedPreview('./fashion-dataset/isolated/shirt_plum_formal.jpg');
          setDatasetId('12369');
        } else {
          setName('Áo Sơ Mi Sọc Xanh Trắng Công Sở');
          setCategory('top');
          setVisualType('oxford_shirt');
          setStyleName('Sơ mi · Arrow');
          setSwatchHex('#DAE0EA');
          setAccentHex('#7A99C2');
          setColorGroup('white');
          setFormality('formal');
          setWarmth('light');
          setRainSuitability('medium');
          setSize('L');
          if (!uploadedPreview) {
            setUploadedPreview('./fashion-dataset/isolated/shirt_striped_arrow.jpg');
            setDatasetId('23029');
          }
        }
      }
    }, 580);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setUploadedPreview(reader.result as string);
      setDatasetId(undefined);
      runAiExtractionSimulation(false);
    };
    reader.readAsDataURL(file);
  };

  const tryEnableWebcam = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
      streamRef.current = stream;
      setUsingRealWebcam(true);
      setTimeout(() => {
        if (videoRef.current) videoRef.current.srcObject = stream;
      }, 100);
    } catch {
      setUsingRealWebcam(false);
    }
  };

  const startCameraCountdown = () => {
    if (cameraCountdown !== null) return;
    setFaceDetected(true);
    setCameraCountdown(5);
    let current = 5;
    countdownTimerRef.current = window.setInterval(() => {
      current -= 1;
      if (current > 0) {
        setCameraCountdown(current);
      } else {
        if (countdownTimerRef.current !== null) {
          window.clearInterval(countdownTimerRef.current);
          countdownTimerRef.current = null;
        }
        setCameraCountdown(null);
        setCameraFlash(true);
        setTimeout(() => setCameraFlash(false), 380);
        runAiExtractionSimulation(true);
      }
    }, 850);
  };

  const handleSaveItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const tags: StyleTag[] =
      formality === 'formal'
        ? ['trang_trong', 'cong_so']
        : formality === 'smart_casual'
          ? ['hoc_duong', 'toi_gian', 'cong_so']
          : ['duong_pho', 'the_thao', 'hoc_duong'];

    if (editingItem) {
      updateWardrobeItem(editingItem.item_id, {
        name: name.trim(),
        category,
        visual_type: visualType,
        style_name: styleName.trim() || 'Cơ bản',
        swatch_hex: swatchHex,
        accent_hex: accentHex,
        image_url: uploadedPreview,
        dataset_id: datasetId,
        color_group: colorGroup,
        formality,
        warmth,
        rain_suitability: rainSuitability,
        size: size.trim() || undefined,
        available,
        style_tags: tags,
      });
    } else {
      addWardrobeItem({
        name: name.trim(),
        category,
        visual_type: visualType,
        style_name: styleName.trim() || 'Cơ bản',
        swatch_hex: swatchHex,
        accent_hex: accentHex,
        image_url: uploadedPreview,
        dataset_id: datasetId,
        color_group: colorGroup,
        formality,
        warmth,
        rain_suitability: rainSuitability,
        size: size.trim() || undefined,
        available,
        last_worn_at: null,
        style_tags: tags,
      });
    }
    closeModal();
  };

  const normalizedSearch = search.trim().replace(/^#+/, '').toLowerCase();

  const filteredItems = wardrobe.filter((item) => {
    if (catFilter !== 'all' && item.category !== catFilter) return false;
    if (availFilter === 'ready' && !item.available) return false;
    if (availFilter === 'laundry' && item.available) return false;
    if (
      normalizedSearch &&
      !`${item.name} ${item.style_name} ${COLOR_LABEL[item.color_group]} ${item.dataset_id || ''} ${item.item_id}`
        .toLowerCase()
        .includes(normalizedSearch)
    ) {
      return false;
    }
    return true;
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 pb-24 sm:px-6 lg:px-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-mono-num font-semibold uppercase tracking-widest text-[#c94f80]">
            Quản lý Tủ đồ Số · Kho ảnh Kaggle Fashion Dataset
          </span>
          <h1 className="mt-1 text-3xl font-bold text-[#2e1a22]">
            Tủ đồ cá nhân{' '}
            <span className="font-editorial italic text-[#c94f80]">({wardrobe.length} món)</span>
          </h1>
          <p className="mt-1 text-sm text-[#7a5b68]">
            Thêm đồ bằng tải ảnh tách nền AI, quét Camera 5 giây hoặc chọn nhanh từ bộ dữ liệu Kaggle Fashion Product Images.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => setShowRail3D((v) => !v)}
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-xs font-bold transition-colors cursor-pointer ${
              showRail3D
                ? 'border-[#4a1f33] bg-[#4a1f33] text-white'
                : 'border-[#f3d5e1] bg-white text-[#7a5b68]'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5 text-[#ffbed6]" />
            {showRail3D ? 'Sào treo 3D: BẬT' : 'Hiện Sào treo 3D'}
          </button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="button"
            onClick={() => openAddModal('kaggle')}
            className="inline-flex items-center gap-2 rounded-full border border-[#f0bdd1] bg-[#fce8f0] px-4 py-2.5 text-xs font-bold text-[#b83f71] hover:bg-[#d45d8a] hover:text-white transition-colors cursor-pointer"
          >
            <Database className="h-4 w-4" />
            Chọn từ Kho Kaggle
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="button"
            onClick={() => openAddModal('camera')}
            className="inline-flex items-center gap-2 rounded-full border border-[#d45d8a] bg-white px-4 py-2.5 text-xs font-bold text-[#c94f80] hover:bg-[#fce8f0] transition-colors cursor-pointer"
          >
            <Camera className="h-4 w-4" />
            Camera 5s
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            type="button"
            onClick={() => openAddModal('upload')}
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#df709b] to-[#c94f80] px-5 py-2.5 text-xs font-semibold text-white shadow-sm shadow-[#d45d8a]/25 hover:opacity-95 transition-opacity cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Thêm món đồ mới
          </motion.button>
        </div>
      </div>

      {/* INTERACTIVE 3D HANGING WARDROBE RAIL */}
      {showRail3D && railItems.length > 0 && (
        <WardrobeRailStage
          items={railItems}
          onToggleAvailable={(id) => toggleItemAvailable(id)}
          onConfirmWorn={(id) => confirmItemsWorn([id])}
          onSelectGarment={(railItem) => {
            const found = wardrobe.find((w) => w.item_id === railItem.id);
            if (found) openEditModal(found);
          }}
        />
      )}

      {/* Filter & Search Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 rounded-3xl border border-[#f3d5e1] bg-white p-3.5">
        <div className="flex items-center gap-1 rounded-2xl bg-[#fff7fa] p-1 border border-[#f3d5e1] overflow-x-auto no-scrollbar max-w-full">
          {(
            [
              { id: 'all', label: `Tất cả (${wardrobe.length})` },
              { id: 'top', label: `Áo (${wardrobe.filter((i) => i.category === 'top').length})` },
              { id: 'bottom', label: `Quần (${wardrobe.filter((i) => i.category === 'bottom').length})` },
              { id: 'footwear', label: `Giày (${wardrobe.filter((i) => i.category === 'footwear').length})` },
            ] as const
          ).map((tab) => {
            const active = catFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCatFilter(tab.id)}
                className={`relative shrink-0 whitespace-nowrap rounded-xl px-3 sm:px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  active ? 'text-white' : 'text-[#5e3d4b] hover:text-[#c94f80]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="wardrobe-cat-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#df709b] to-[#c94f80]"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[180px] sm:w-56">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#7a5b68] pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm tên, hãng, màu, mã #ID..."
              className="w-full rounded-xl border border-[#f3d5e1] bg-[#fff7fa] pl-9 pr-8 py-2 text-xs focus:border-[#d45d8a] focus:bg-white focus:outline-none"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Xóa tìm kiếm"
                title="Xóa tìm kiếm"
                className="absolute right-2 top-1/2 -translate-y-1/2 flex h-5 w-5 items-center justify-center rounded-full text-[#7a5b68] hover:bg-[#fce8f0] hover:text-[#b83f71] transition-colors cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <select
            value={availFilter}
            onChange={(e) => setAvailFilter(e.target.value as 'all' | 'ready' | 'laundry')}
            className="rounded-xl border border-[#f3d5e1] bg-[#fff7fa] px-3 py-2 text-xs font-medium text-[#2e1a22] focus:border-[#d45d8a] focus:outline-none"
          >
            <option value="all">Mọi trạng thái</option>
            <option value="ready">Chỉ đồ sẵn sàng</option>
            <option value="laundry">Chỉ đồ đang giặt</option>
          </select>
        </div>
      </div>

      {/* Wardrobe Grid */}
      {filteredItems.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#eab5c9] bg-white p-12 text-center space-y-3">
          <p className="text-base font-bold text-[#2e1a22]">Không tìm thấy món đồ phù hợp</p>
          <p className="text-xs text-[#7a5b68]">
            Hãy thêm món đồ mới từ Kho Kaggle, tải ảnh AI hoặc bỏ bộ lọc hiện tại.
          </p>
          <div className="flex flex-wrap justify-center gap-2 pt-1">
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="rounded-full bg-[#d45d8a] px-4 py-2 text-xs font-semibold text-white hover:bg-[#c94f80] transition-colors cursor-pointer"
              >
                Xóa tìm kiếm
              </button>
            )}
            {(catFilter !== 'all' || availFilter !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setCatFilter('all');
                  setAvailFilter('all');
                  setSearch('');
                }}
                className="rounded-full border border-[#f3d5e1] bg-[#fff7fa] px-4 py-2 text-xs font-semibold text-[#5e3d4b] hover:border-[#d45d8a] hover:text-[#b83f71] transition-colors cursor-pointer"
              >
                Đặt lại tất cả bộ lọc
              </button>
            )}
          </div>
        </div>
      ) : (
        <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          <AnimatePresence>
            {filteredItems.map((item) => (
              <motion.div
                layout
                key={item.item_id}
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.28 }}
                className={`group relative flex flex-col rounded-[26px] border bg-white p-4 shadow-xs transition-all ${
                  item.available
                    ? 'border-[#f3d5e1] hover:border-[#d45d8a]/55 hover:shadow-md hover:shadow-[#d45d8a]/10'
                    : 'border-dashed border-[#d45d8a]/60 bg-[#fff5f8]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="rounded-full bg-[#fce8f0] px-2.5 py-1 text-[10px] font-mono-num font-bold uppercase text-[#c94f80]">
                    {item.category === 'top' ? 'Áo' : item.category === 'bottom' ? 'Quần' : 'Giày'}
                    {item.size ? ` · Size ${item.size}` : ''}
                  </span>

                  <button
                    type="button"
                    onClick={() => toggleItemAvailable(item.item_id)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                      item.available
                        ? 'bg-[#fdeef4] text-[#b83f71] hover:bg-[#fad4e3]'
                        : 'bg-[#f8c8dc] text-[#7c2348]'
                    }`}
                  >
                    <WashingMachine
                      className={`h-3.5 w-3.5 ${!item.available ? 'animate-spin-slow' : ''}`}
                    />
                    {item.available ? 'Sẵn sàng' : 'Đang giặt'}
                  </button>
                </div>

                {/* Tall crisp studio product frame for Kaggle Fashion Dataset photos */}
                <div
                  className={`relative flex items-center justify-center rounded-2xl bg-[#fff5f9] p-3 overflow-hidden ${
                    !item.available ? 'opacity-70 grayscale-[25%] mb-2' : 'mb-3.5'
                  }`}
                >
                  {item.image_url ? (
                    <div className="w-full h-48 rounded-xl bg-white border border-[#f3d5e1]/80 p-2 flex items-center justify-center overflow-hidden">
                      <img
                        src={item.image_url}
                        alt={item.name}
                        className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                  ) : (
                    <div className="py-4">
                      <GarmentVisual
                        visualType={item.visual_type}
                        swatchHex={item.swatch_hex}
                        accentHex={item.accent_hex}
                        name={item.name}
                        size="md"
                      />
                    </div>
                  )}

                  <span
                    className="absolute bottom-2.5 left-2.5 h-5 w-5 rounded-full border-2 border-white shadow-xs"
                    style={{ backgroundColor: item.swatch_hex }}
                    title={COLOR_LABEL[item.color_group]}
                  />
                  {item.dataset_id && (
                    <span className="absolute top-2.5 right-2.5 rounded-full bg-white/95 border border-[#f3d5e1] px-2 py-0.5 font-mono-num text-[9px] font-bold text-[#7a5b68]">
                      #{item.dataset_id}
                    </span>
                  )}
                </div>

                {!item.available && (
                  <div className="mb-2.5 rounded-xl bg-[#4a1f33] px-2.5 py-1.5 text-center text-[10px] font-semibold text-white">
                    Bị loại cứng khỏi gợi ý hôm nay
                  </div>
                )}

                <div className="flex-1 space-y-2">
                  <div>
                    <h3 className="font-bold text-sm text-[#2e1a22] leading-snug">{item.name}</h3>
                    <p className="text-xs text-[#7a5b68]">{item.style_name}</p>
                  </div>

                  <div className="flex flex-wrap gap-1.5 text-[10px] font-medium">
                    <span className="rounded-lg bg-[#fff7fa] border border-[#f3d5e1] px-2 py-0.5 text-[#2e1a22]">
                      {FORMALITY_LABEL[item.formality]}
                    </span>
                    <span className="rounded-lg bg-[#fff7fa] border border-[#f3d5e1] px-2 py-0.5 text-[#2e1a22]">
                      {WARMTH_LABEL[item.warmth]}
                    </span>
                    <span className="rounded-lg bg-[#fff7fa] border border-[#f3d5e1] px-2 py-0.5 text-[#7a5b68]">
                      {RAIN_LABEL[item.rain_suitability]}
                    </span>
                  </div>

                  <div className="text-[11px] text-[#7a5b68] pt-1">
                    Lần mặc gần nhất:{' '}
                    <strong className="text-[#c94f80]">{formatLastWorn(item.last_worn_at)}</strong>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-[#f3d5e1]/80 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => confirmItemsWorn([item.item_id])}
                    className="inline-flex items-center gap-1 rounded-xl bg-[#fce8f0] px-2.5 py-1.5 text-[11px] font-semibold text-[#c94f80] hover:bg-[#d45d8a] hover:text-white transition-colors cursor-pointer"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Đã mặc hôm nay
                  </button>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditModal(item)}
                      className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#f3d5e1] text-[#7a5b68] hover:border-[#d45d8a] hover:text-[#c94f80] transition-colors cursor-pointer"
                      title="Chỉnh sửa thuộc tính"
                      aria-label={`Chỉnh sửa ${item.name}`}
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#f3d5e1] text-[#7a5b68] hover:border-[#c94a6a] hover:text-[#c94a6a] hover:bg-[#fde2ec] transition-colors cursor-pointer"
                      title="Xoá hẳn khỏi tủ đồ"
                      aria-label={`Xóa ${item.name}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      {/* ADD / EDIT MODAL */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={(e) => {
              if (e.target === e.currentTarget) closeModal();
            }}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-[#2e1a22]/50 backdrop-blur-xs p-3 sm:p-6 overflow-y-auto"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={editingItem ? 'Chỉnh sửa thông tin trang phục' : 'Số hóa món đồ mới vào tủ'}
              initial={{ scale: 0.94, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.94, y: 20 }}
              className="relative my-auto w-full max-w-4xl rounded-[32px] border border-[#f3d5e1] bg-white shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
            >
              <div className="flex items-center justify-between border-b border-[#f3d5e1] px-6 py-4 bg-[#fff7fa]">
                <div>
                  <h2 className="text-lg font-bold text-[#2e1a22]">
                    {editingItem ? 'Chỉnh sửa thông tin trang phục' : 'Số hóa món đồ mới vào tủ'}
                  </h2>
                  <p className="text-xs text-[#7a5b68]">
                    Ảnh/Camera hoặc Kho Kaggle → AI điền sẵn thuộc tính → Bạn kiểm tra & xác nhận lưu
                  </p>
                </div>
                <button
                  type="button"
                  onClick={closeModal}
                  aria-label="Đóng"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[#f3d5e1] bg-white text-[#5e3d4b] hover:text-[#2e1a22] hover:border-[#d45d8a]/60 transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="overflow-y-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-5 space-y-4">
                  {!editingItem && (
                    <div
                      role="tablist"
                      aria-label="Nguồn thêm trang phục"
                      className="grid grid-cols-3 gap-1 rounded-2xl bg-[#fce8f0] p-1 border border-[#f3d5e1]"
                    >
                      <button
                        type="button"
                        role="tab"
                        aria-selected={inputTab === 'upload'}
                        onClick={() => {
                          clearTimers();
                          stopWebcam();
                          setAiScanning(false);
                          setCameraCountdown(null);
                          setInputTab('upload');
                        }}
                        className={`flex items-center justify-center gap-1 rounded-xl py-2 text-[11px] font-bold transition-all cursor-pointer ${
                          inputTab === 'upload'
                            ? 'bg-[#d45d8a] text-white shadow-xs'
                            : 'bg-transparent text-[#5e3d4b] hover:bg-white/65 hover:text-[#2e1a22]'
                        }`}
                      >
                        <Upload className="h-3.5 w-3.5" />
                        Tải ảnh
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={inputTab === 'camera'}
                        onClick={() => {
                          clearTimers();
                          setAiScanning(false);
                          setInputTab('camera');
                        }}
                        className={`flex items-center justify-center gap-1 rounded-xl py-2 text-[11px] font-bold transition-all cursor-pointer ${
                          inputTab === 'camera'
                            ? 'bg-[#d45d8a] text-white shadow-xs'
                            : 'bg-transparent text-[#5e3d4b] hover:bg-white/65 hover:text-[#2e1a22]'
                        }`}
                      >
                        <Camera className="h-3.5 w-3.5" />
                        Camera 5s
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={inputTab === 'kaggle'}
                        onClick={() => {
                          clearTimers();
                          stopWebcam();
                          setAiScanning(false);
                          setCameraCountdown(null);
                          setInputTab('kaggle');
                        }}
                        className={`flex items-center justify-center gap-1 rounded-xl py-2 text-[11px] font-bold transition-all cursor-pointer ${
                          inputTab === 'kaggle'
                            ? 'bg-[#d45d8a] text-white shadow-xs'
                            : 'bg-transparent text-[#5e3d4b] hover:bg-white/65 hover:text-[#2e1a22]'
                        }`}
                      >
                        <Database className="h-3.5 w-3.5" />
                        Kho Kaggle
                      </button>
                    </div>
                  )}

                  {inputTab === 'kaggle' ? (
                    <div className="space-y-2.5">
                      <div className="text-[11px] text-[#7a5b68]">
                        Chạm vào bất kỳ sản phẩm nào từ{' '}
                        <strong className="text-[#c94f80]">Fashion Product Images Dataset</strong> để
                        tự điền toàn bộ biểu mẫu:
                      </div>
                      <div className="grid grid-cols-2 gap-2.5 max-h-[340px] overflow-y-auto pr-1">
                        {KAGGLE_FASHION_CATALOG.map((kItem) => {
                          const picked = uploadedPreview === kItem.image_url;
                          return (
                            <button
                              key={kItem.dataset_id}
                              type="button"
                              onClick={() => applyKagglePreset(kItem)}
                              className={`flex flex-col items-center rounded-2xl border p-2 text-left transition-all cursor-pointer ${
                                picked
                                  ? 'border-[#d45d8a] bg-[#fce8f0]/80 shadow-xs'
                                  : 'border-[#f3d5e1] bg-[#fff9fb] hover:border-[#d45d8a]/60'
                              }`}
                            >
                              <div className="h-24 w-full rounded-xl bg-white border border-[#f5dfe8] p-1 flex items-center justify-center overflow-hidden">
                                <img
                                  src={kItem.image_url}
                                  alt={kItem.name}
                                  className="h-full w-full object-contain"
                                />
                              </div>
                              <div className="w-full mt-1.5">
                                <div className="font-mono-num text-[9px] text-[#c94f80] font-bold">
                                  #{kItem.dataset_id} · {kItem.genderLabel}
                                </div>
                                <div className="text-[11px] font-bold text-[#2e1a22] line-clamp-1">
                                  {kItem.name}
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ) : inputTab === 'upload' ? (
                    <div className="space-y-3">
                      <div className="grid grid-cols-2 gap-2 text-[11px]">
                        <button
                          type="button"
                          onClick={() => setUploadMode('garment_only')}
                          className={`rounded-xl border px-3 py-2 font-semibold text-left transition-colors cursor-pointer ${
                            uploadMode === 'garment_only'
                              ? 'border-[#d45d8a] bg-[#fce8f0] text-[#9e3b63]'
                              : 'border-[#f3d5e1] bg-white text-[#5e3d4b] hover:border-[#d45d8a]/40'
                          }`}
                        >
                          Chỉ riêng trang phục
                        </button>
                        <button
                          type="button"
                          onClick={() => setUploadMode('with_person')}
                          className={`rounded-xl border px-3 py-2 font-semibold text-left transition-colors cursor-pointer ${
                            uploadMode === 'with_person'
                              ? 'border-[#d45d8a] bg-[#fce8f0] text-[#9e3b63]'
                              : 'border-[#f3d5e1] bg-white text-[#5e3d4b] hover:border-[#d45d8a]/40'
                          }`}
                        >
                          Dính người (AI tách áo)
                        </button>
                      </div>

                      <div className="relative flex flex-col items-center justify-center rounded-3xl border-2 border-dashed border-[#eab5c9] bg-[#fff5f9] p-6 min-h-[245px] overflow-hidden">
                        {uploadedPreview ? (
                          <>
                            <GarmentVisual
                              visualType={visualType}
                              swatchHex={swatchHex}
                              accentHex={accentHex}
                              imageUrl={uploadedPreview}
                              size="lg"
                            />
                            {!aiScanning && (
                              <button
                                type="button"
                                onClick={() => {
                                  setUploadedPreview(undefined);
                                  setDatasetId(undefined);
                                }}
                                aria-label="Xóa ảnh xem trước"
                                className="absolute top-3 right-3 flex h-7 w-7 items-center justify-center rounded-full border border-[#f3d5e1] bg-white/95 text-[#5e3d4b] hover:text-[#b83f71] hover:border-[#d45d8a] transition-colors cursor-pointer"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </>
                        ) : (
                          <div className="flex flex-col items-center text-center gap-2.5 px-3 py-4">
                            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white border border-[#f3d5e1] text-[#d45d8a] shadow-2xs">
                              <Upload className="h-6 w-6" />
                            </div>
                            <div className="space-y-1">
                              <p className="text-xs font-bold text-[#2e1a22]">Chưa có ảnh xem trước</p>
                              <p className="text-[11px] text-[#5e3d4b] leading-relaxed">
                                Tải ảnh từ máy tính hoặc bấm nút mô phỏng AI bên dưới để điền mẫu thử
                              </p>
                            </div>
                          </div>
                        )}

                        {aiScanning && (
                          <div className="absolute inset-0 bg-[#4a1f33]/35 backdrop-blur-[1px] flex flex-col items-center justify-end p-4">
                            <div className="absolute inset-x-4 h-1 bg-gradient-to-r from-transparent via-[#ff9ec4] to-transparent shadow-[0_0_18px_#ff9ec4] animate-scan-laser" />
                            <div className="absolute inset-5 border-2 border-[#ffd6e6]/80 rounded-2xl pointer-events-none" />
                            <div className="relative z-10 rounded-xl bg-[#4a1f33]/95 px-3.5 py-2 text-xs font-medium text-[#ffe4ef] text-center shadow-lg">
                              {aiScanStep}
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-col gap-2">
                        <label className="flex items-center justify-center gap-2 rounded-2xl border border-[#d45d8a]/40 bg-white px-4 py-2.5 text-xs font-semibold text-[#c94f80] hover:bg-[#fce8f0] transition-colors cursor-pointer">
                          <Upload className="h-4 w-4" />
                          Chọn ảnh từ máy tính
                          <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                        </label>
                        <button
                          type="button"
                          onClick={() => runAiExtractionSimulation(false)}
                          disabled={aiScanning}
                          className="flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#df709b] to-[#c94f80] px-4 py-2.5 text-xs font-bold text-white hover:opacity-95 disabled:opacity-60 transition-opacity cursor-pointer"
                        >
                          <ScanLine className="h-4 w-4" />
                          {uploadMode === 'with_person'
                            ? 'Chạy mô phỏng AI tách áo & tự điền'
                            : 'Quét AI tự điền thông tin trang phục'}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="relative flex flex-col justify-between rounded-3xl bg-[#3f1a2b] text-[#fff7fa] min-h-[300px] p-4 overflow-hidden border border-[#6a304b]">
                        {usingRealWebcam && (
                          <video
                            ref={videoRef}
                            autoPlay
                            playsInline
                            muted
                            className="absolute inset-0 h-full w-full object-cover opacity-85"
                          />
                        )}

                        {/* Top status pill — clear of all guide lines */}
                        <div className="relative z-10 flex justify-start">
                          <div className="inline-flex items-center gap-1.5 rounded-full bg-black/60 px-2.5 py-1 text-[10px] font-mono-num text-[#fff7fa]">
                            <span className="h-2 w-2 rounded-full bg-[#ff9ec4] animate-pulse" />
                            {faceDetected ? 'Đã nhận diện khuôn mặt đối diện' : 'Đang tìm góc mặt...'}
                          </div>
                        </div>

                        {/* Middle viewfinder frame — lines stay strictly inside this zone */}
                        <div className="relative z-10 my-2.5 flex-1 min-h-[184px] flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#ffd6e6]/55 px-4 py-3 pointer-events-none">
                          <div className="relative flex flex-col items-center justify-center">
                            <div className="h-11 w-10 rounded-full border border-[#ff9ec4]/85 bg-[#ff9ec4]/10 mb-1.5" />
                            <div className="flex h-24 w-32 items-center justify-center rounded-xl border-2 border-[#ffd6e6]/85 bg-[#3f1a2b]/25">
                              {!usingRealWebcam && (
                                <UserSquare2 className="h-16 w-16 text-[#e8a9c2]/85 stroke-[1.15]" />
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Bottom instruction caption — completely unobstructed */}
                        <div className="relative z-10 flex justify-center">
                          <span className="rounded-full bg-black/55 px-3 py-1 text-[11px] font-medium text-[#f7d4e3]">
                            {usingRealWebcam
                              ? 'Đứng cách camera ~1.5m và giữ yên trong khung'
                              : 'Chế độ Camera Studio mô phỏng'}
                          </span>
                        </div>

                        <AnimatePresence>
                          {cameraCountdown !== null && (
                            <motion.div
                              key={cameraCountdown}
                              initial={{ scale: 1.6, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              exit={{ scale: 0.6, opacity: 0 }}
                              className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none"
                            >
                              <div className="flex h-24 w-24 items-center justify-center rounded-full bg-[#c94f80]/95 border-4 border-[#ffd6e6] font-mono-num text-5xl font-extrabold text-white shadow-2xl">
                                {cameraCountdown}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>

                        {cameraFlash && <div className="absolute inset-0 z-30 bg-white animate-pulse" />}

                        {aiScanning && (
                          <div className="absolute inset-0 z-20 bg-[#3f1a2b]/75 flex flex-col items-center justify-end p-4">
                            <div className="absolute inset-x-4 h-1 bg-[#ff9ec4] shadow-[0_0_16px_#ff9ec4] animate-scan-laser" />
                            <div className="rounded-xl bg-black/75 px-3 py-2 text-xs text-[#ffe4ef] text-center">
                              {aiScanStep}
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={tryEnableWebcam}
                          className="rounded-2xl border border-[#f3d5e1] px-3.5 py-2.5 text-xs font-semibold text-[#2e1a22] hover:bg-[#fce8f0] cursor-pointer"
                        >
                          {usingRealWebcam ? 'Webcam đang bật' : 'Bật Webcam thật'}
                        </button>
                        <button
                          type="button"
                          onClick={startCameraCountdown}
                          disabled={cameraCountdown !== null || aiScanning}
                          className="flex-1 flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#df709b] to-[#c94f80] px-4 py-2.5 text-xs font-bold text-white hover:opacity-95 disabled:opacity-60 cursor-pointer"
                        >
                          <Camera className="h-4 w-4" />
                          {cameraCountdown !== null
                            ? `Đang chụp sau ${cameraCountdown}s...`
                            : 'Chụp tự động đếm ngược 5s'}
                        </button>
                      </div>
                    </div>
                  )}

                  {aiFilledBanner && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="rounded-2xl bg-[#fce8f0] border border-[#f0bdd1] p-3 text-xs text-[#9e3b63] flex items-start gap-2"
                    >
                      <Sparkles className="h-4 w-4 text-[#d45d8a] shrink-0 mt-0.5" />
                      <span>
                        <strong>Đã tự điền thuộc tính!</strong> Vui lòng rà soát lại biểu mẫu bên
                        phải, chỉnh sửa nếu cần rồi bấm Xác nhận lưu.
                      </span>
                    </motion.div>
                  )}
                </div>

                <form onSubmit={handleSaveItem} className="lg:col-span-7 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-[#2e1a22] mb-1">
                        Tên trang phục gợi nhớ <span className="text-[#d45d8a]">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="vd: Áo Kiểu Nữ Vai Bèo Hồng Mận"
                        className="w-full rounded-xl border border-[#f3d5e1] bg-[#fff7fa] px-3.5 py-2.5 text-sm focus:border-[#d45d8a] focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#2e1a22] mb-1">
                        Loại trang phục <span className="text-[#d45d8a]">*</span>
                      </label>
                      <select
                        value={category}
                        onChange={(e) => {
                          const c = e.target.value as Category;
                          setCategory(c);
                          const first = VISUAL_BY_CATEGORY[c][0];
                          setVisualType(first.id);
                          setStyleName(first.style);
                        }}
                        className="w-full rounded-xl border border-[#f3d5e1] bg-[#fff7fa] px-3 py-2.5 text-sm focus:border-[#d45d8a] focus:outline-none"
                      >
                        <option value="top">Áo (Top)</option>
                        <option value="bottom">Quần (Bottom)</option>
                        <option value="footwear">Giày (Footwear)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#2e1a22] mb-1">
                        Kiểu dáng <span className="text-[#d45d8a]">*</span>
                      </label>
                      <select
                        value={visualType}
                        onChange={(e) => {
                          const v = e.target.value as GarmentVisualType;
                          setVisualType(v);
                          const found = VISUAL_BY_CATEGORY[category].find((x) => x.id === v);
                          if (found) setStyleName(found.style);
                        }}
                        className="w-full rounded-xl border border-[#f3d5e1] bg-[#fff7fa] px-3 py-2.5 text-sm focus:border-[#d45d8a] focus:outline-none"
                      >
                        {VISUAL_BY_CATEGORY[category].map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#2e1a22] mb-1.5">
                      Màu sắc <span className="text-[#d45d8a]">*</span>{' '}
                      <span className="font-normal text-[#7a5b68]">({COLOR_LABEL[colorGroup]})</span>
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {SWATCH_PRESETS.map((sw) => {
                        const active = swatchHex === sw.hex;
                        return (
                          <button
                            key={sw.hex}
                            type="button"
                            onClick={() => {
                              setSwatchHex(sw.hex);
                              setAccentHex(sw.accent);
                              setColorGroup(sw.group);
                            }}
                            className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition-all cursor-pointer ${
                              active
                                ? 'border-[#d45d8a] bg-[#fce8f0] font-bold text-[#c94f80]'
                                : 'border-[#f3d5e1] bg-white text-[#7a5b68]'
                            }`}
                          >
                            <span
                              className="h-3.5 w-3.5 rounded-full border border-black/20"
                              style={{ backgroundColor: sw.hex }}
                            />
                            {sw.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-[#7a5b68] mb-1">
                        Độ trang trọng
                      </label>
                      <select
                        value={formality}
                        onChange={(e) => setFormality(e.target.value as Formality)}
                        className="w-full rounded-xl border border-[#f3d5e1] bg-[#fff7fa] px-2.5 py-2 text-xs"
                      >
                        <option value="casual">Thoải mái</option>
                        <option value="smart_casual">Thanh lịch</option>
                        <option value="formal">Trang trọng</option>
                        <option value="unknown">Chưa rõ</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#7a5b68] mb-1">
                        Độ hợp nhiệt độ
                      </label>
                      <select
                        value={warmth}
                        onChange={(e) => setWarmth(e.target.value as Warmth)}
                        className="w-full rounded-xl border border-[#f3d5e1] bg-[#fff7fa] px-2.5 py-2 text-xs"
                      >
                        <option value="light">Mỏng mát</option>
                        <option value="medium">Vừa phải</option>
                        <option value="warm">Giữ ấm</option>
                        <option value="unknown">Chưa rõ</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#7a5b68] mb-1">
                        Độ hợp trời mưa
                      </label>
                      <select
                        value={rainSuitability}
                        onChange={(e) => setRainSuitability(e.target.value as RainSuitability)}
                        className="w-full rounded-xl border border-[#f3d5e1] bg-[#fff7fa] px-2.5 py-2 text-xs"
                      >
                        <option value="low">Tránh mưa</option>
                        <option value="medium">Trung bình</option>
                        <option value="high">Đi mưa tốt</option>
                        <option value="unknown">Chưa rõ</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#7a5b68] mb-1">
                        Size (Tùy chọn)
                      </label>
                      <input
                        type="text"
                        value={size}
                        onChange={(e) => setSize(e.target.value)}
                        placeholder="M, L, 42..."
                        className="w-full rounded-xl border border-[#f3d5e1] bg-[#fff7fa] px-2.5 py-2 text-xs"
                      />
                    </div>
                  </div>

                  <label className="flex items-center gap-2 text-xs font-medium text-[#2e1a22] cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={available}
                      onChange={(e) => setAvailable(e.target.checked)}
                      className="h-4 w-4 accent-[#c94f80]"
                    />
                    Món đồ đang sạch & sẵn sàng mặc ngay
                  </label>

                  <div className="pt-3 flex items-center justify-end gap-2.5 border-t border-[#f3d5e1]">
                    <button
                      type="button"
                      onClick={closeModal}
                      className="rounded-full border border-[#f3d5e1] px-5 py-2.5 text-xs font-semibold text-[#7a5b68] cursor-pointer"
                    >
                      Hủy
                    </button>
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      type="submit"
                      className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#df709b] to-[#c94f80] px-6 py-2.5 text-xs font-bold text-white shadow-sm hover:opacity-95 cursor-pointer"
                    >
                      <Check className="h-4 w-4" />
                      {editingItem ? 'Lưu thay đổi' : 'Xác nhận & Lưu vào tủ đồ'}
                    </motion.button>
                  </div>
                </form>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* DELETE MODAL */}
      <AnimatePresence>
        {deleteTarget && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={(e) => {
              if (e.target === e.currentTarget) setDeleteTarget(null);
            }}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-[#2e1a22]/50 backdrop-blur-xs p-4"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Xóa hẳn món đồ khỏi tủ"
              initial={{ scale: 0.92 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.92 }}
              className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl border border-[#f3d5e1]"
            >
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#fde2ec] text-[#b83f71]">
                    <Trash2 className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-[#2e1a22]">Xóa hẳn món đồ khỏi tủ?</h3>
                    <p className="text-xs text-[#7a5b68] truncate">{deleteTarget.name}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  aria-label="Đóng"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#f3d5e1] bg-white text-[#5e3d4b] hover:text-[#2e1a22] hover:border-[#d45d8a]/60 transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="text-xs text-[#7a5b68] leading-relaxed mb-5">
                Hành động này sẽ xóa vĩnh viễn món đồ khỏi tủ đồ số cá nhân của bạn. Nếu chỉ đang
                giặt, bạn có thể gạt nút <strong>Đang giặt</strong> thay vì xóa hẳn.
              </p>
              <div className="flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  className="rounded-full border border-[#f3d5e1] px-4 py-2 text-xs font-semibold text-[#7a5b68] cursor-pointer"
                >
                  Giữ lại
                </button>
                <button
                  type="button"
                  onClick={() => {
                    deleteWardrobeItem(deleteTarget.item_id);
                    setDeleteTarget(null);
                  }}
                  className="rounded-full bg-[#c94a6a] px-5 py-2 text-xs font-bold text-white hover:bg-[#a93654] cursor-pointer"
                >
                  Xóa hẳn khỏi tủ đồ
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
