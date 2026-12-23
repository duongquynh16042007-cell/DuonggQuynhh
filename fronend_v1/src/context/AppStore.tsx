import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  AlgoVersion,
  AppPage,
  BodyMeasurements,
  Gender,
  ResearchEvent,
  ResearchEventType,
  ResearchPhase,
  SelectionRecord,
  StyleTag,
  UserAccount,
  WardrobeItem,
} from '../types/smartOutfit';
import {
  createSampleWardrobe,
  DEMO_PILOT_RECORDS,
  DEMO_USER,
} from '../data/mockData';

interface PendingRegistration {
  username: string;
  email: string;
}

interface WeatherState {
  temperature_c: number;
  rain_probability: number; // 0..1
  city: string;
  source: 'api' | 'manual';
}

interface AppStoreValue {
  page: AppPage;
  setPage: (p: AppPage) => void;
  user: UserAccount | null;
  pendingReg: PendingRegistration | null;
  wardrobe: WardrobeItem[];
  records: SelectionRecord[];
  events: ResearchEvent[];
  weather: WeatherState;
  setWeather: React.Dispatch<React.SetStateAction<WeatherState>>;
  algoVersion: AlgoVersion;
  setAlgoVersion: (v: AlgoVersion) => void;
  blindMode: boolean;
  setBlindMode: (b: boolean) => void;

  // Auth & Onboarding
  loginDemo: () => void;
  loginWithCredentials: (username: string, password: string) => { ok: boolean; error?: string };
  startRegistration: (username: string, email: string, password: string) => void;
  completeOnboarding: (payload: {
    display_name: string;
    participant_id: string;
    gender: Gender;
    measurements: BodyMeasurements;
    favorite_styles: StyleTag[];
    preloadSampleWardrobe: boolean;
  }) => void;
  updateProfile: (patch: Partial<UserAccount>) => void;
  logout: () => void;

  // Wardrobe CRUD
  addWardrobeItem: (item: Omit<WardrobeItem, 'item_id' | 'user_id' | 'created_at'>) => WardrobeItem;
  updateWardrobeItem: (itemId: string, patch: Partial<WardrobeItem>) => void;
  deleteWardrobeItem: (itemId: string) => void;
  toggleItemAvailable: (itemId: string) => void;
  confirmItemsWorn: (itemIds: string[], sessionId?: string) => void;
  resetDemoData: () => void;

  // Research Logging
  logEvent: (
    sessionId: string,
    eventType: ResearchEventType,
    elapsedMs: number,
    payload: Record<string, unknown>,
    phase?: ResearchPhase
  ) => void;
  addSelectionRecord: (record: SelectionRecord) => void;
  updateSelectionFeedback: (
    sessionId: string,
    suitability: number,
    satisfaction: number,
    wearConfirmed: boolean
  ) => void;
}

const STORAGE_KEY = 'smart_outfit_v7_uiux_fixes';

const AppStoreContext = createContext<AppStoreValue | null>(null);

interface StoredState {
  user: UserAccount | null;
  wardrobe: WardrobeItem[];
  records: SelectionRecord[];
  events: ResearchEvent[];
  credentials: Record<string, { email: string; password: string; account?: UserAccount }>;
}

function loadStored(): StoredState | null {
  try {
    // Clean up legacy caches that stored SVG fallback items or human-model previews
    [
      'smart_outfit_v3_runway',
      'smart_outfit_v4_pastel_kaggle',
      'smart_outfit_v5_pastel_kaggle_final',
      'smart_outfit_v6_isolated_real',
    ].forEach((oldKey) => localStorage.removeItem(oldKey));
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredState;
    if (parsed.wardrobe && parsed.wardrobe.length > 0) {
      const defaults = createSampleWardrobe(parsed.user?.participant_id || DEMO_USER.participant_id);
      const defaultMap = new Map(defaults.map((d) => [d.item_id, d]));
      parsed.wardrobe = parsed.wardrobe.map((item) => {
        const fresh = defaultMap.get(item.item_id);
        if (fresh && !item.image_url) {
          return {
            ...fresh,
            available: item.available,
            last_worn_at: item.last_worn_at,
          };
        }
        return item;
      });
    }
    return parsed;
  } catch {
    return null;
  }
}

export const AppStoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initial = loadStored();

  const [user, setUser] = useState<UserAccount | null>(initial?.user ?? null);
  const [page, setPage] = useState<AppPage>(initial?.user ? 'home' : 'landing');
  const [pendingReg, setPendingReg] = useState<PendingRegistration | null>(null);
  const [credentials, setCredentials] = useState<
    Record<string, { email: string; password: string; account?: UserAccount }>
  >(
    initial?.credentials ?? {
      sv_nhom2: {
        email: DEMO_USER.email,
        password: '123456',
        account: DEMO_USER,
      },
    }
  );

  const [wardrobe, setWardrobe] = useState<WardrobeItem[]>(
    initial?.wardrobe ?? createSampleWardrobe(DEMO_USER.participant_id)
  );
  const [records, setRecords] = useState<SelectionRecord[]>(
    initial?.records ?? DEMO_PILOT_RECORDS
  );
  const [events, setEvents] = useState<ResearchEvent[]>(initial?.events ?? []);

  const [weather, setWeather] = useState<WeatherState>({
    temperature_c: 24,
    rain_probability: 0.35,
    city: 'Hà Nội',
    source: 'api',
  });
  const [algoVersion, setAlgoVersion] = useState<AlgoVersion>('v3.0');
  const [blindMode, setBlindMode] = useState<boolean>(false);

  useEffect(() => {
    try {
      const payload: StoredState = { user, wardrobe, records, events, credentials };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore quota errors
    }
  }, [user, wardrobe, records, events, credentials]);

  const loginDemo = () => {
    setUser(DEMO_USER);
    setWardrobe((prev) =>
      prev.some((i) => i.user_id === DEMO_USER.participant_id)
        ? prev
        : createSampleWardrobe(DEMO_USER.participant_id)
    );
    setPage('home');
  };

  const loginWithCredentials = (username: string, password: string) => {
    const clean = username.trim().toLowerCase();
    const found = credentials[clean];
    if (!found) {
      // Allow logging in cleanly with any newly entered username for student demo convenience if password >= 4
      if (clean && password.length >= 4) {
        const quickUser: UserAccount = {
          ...DEMO_USER,
          username: clean,
          display_name: username.trim(),
          email: `${clean}@student.edu.vn`,
        };
        setUser(quickUser);
        setWardrobe(createSampleWardrobe(quickUser.participant_id));
        setPage('home');
        return { ok: true };
      }
      return { ok: false, error: 'Tên đăng nhập chưa tồn tại. Bạn có thể đăng ký mới hoặc dùng tài khoản Demo!' };
    }
    if (found.password !== password) {
      return { ok: false, error: 'Mật khẩu chưa chính xác. (Demo: sv_nhom2 / 123456)' };
    }
    if (found.account) {
      setUser(found.account);
      setWardrobe((prev) =>
        prev.some((i) => i.user_id === found.account!.participant_id)
          ? prev
          : createSampleWardrobe(found.account!.participant_id)
      );
      setPage('home');
    } else {
      setPendingReg({ username: clean, email: found.email });
      setPage('onboarding');
    }
    return { ok: true };
  };

  const startRegistration = (username: string, email: string, password: string) => {
    const clean = username.trim().toLowerCase();
    setCredentials((prev) => ({
      ...prev,
      [clean]: { email: email.trim(), password },
    }));
    setPendingReg({ username: clean, email: email.trim() });
    setPage('onboarding');
  };

  const completeOnboarding = (payload: {
    display_name: string;
    participant_id: string;
    gender: Gender;
    measurements: BodyMeasurements;
    favorite_styles: StyleTag[];
    preloadSampleWardrobe: boolean;
  }) => {
    const username = pendingReg?.username || 'student_user';
    const email = pendingReg?.email || `${username}@student.edu.vn`;
    const newAccount: UserAccount = {
      username,
      email,
      display_name: payload.display_name.trim() || username,
      participant_id: payload.participant_id.trim() || 'P02',
      gender: payload.gender,
      measurements: payload.measurements,
      favorite_styles: payload.favorite_styles,
      onboarded: true,
      created_at: new Date().toISOString(),
    };
    setUser(newAccount);
    setCredentials((prev) => ({
      ...prev,
      [username]: {
        email,
        password: prev[username]?.password || '123456',
        account: newAccount,
      },
    }));
    setWardrobe(
      payload.preloadSampleWardrobe ? createSampleWardrobe(newAccount.participant_id) : []
    );
    setPendingReg(null);
    setPage('home');
  };

  const updateProfile = (patch: Partial<UserAccount>) => {
    setUser((prev) => (prev ? { ...prev, ...patch } : prev));
  };

  const logout = () => {
    setUser(null);
    setPage('landing');
  };

  const addWardrobeItem = (
    item: Omit<WardrobeItem, 'item_id' | 'user_id' | 'created_at'>
  ): WardrobeItem => {
    const prefix =
      item.category === 'top' ? 'top' : item.category === 'bottom' ? 'bot' : 'shoe';
    const created: WardrobeItem = {
      ...item,
      item_id: `${prefix}_${Date.now().toString().slice(-5)}`,
      user_id: user?.participant_id || DEMO_USER.participant_id,
      created_at: new Date().toISOString(),
    };
    setWardrobe((prev) => [created, ...prev]);
    return created;
  };

  const updateWardrobeItem = (itemId: string, patch: Partial<WardrobeItem>) => {
    setWardrobe((prev) =>
      prev.map((item) => (item.item_id === itemId ? { ...item, ...patch } : item))
    );
  };

  const deleteWardrobeItem = (itemId: string) => {
    setWardrobe((prev) => prev.filter((item) => item.item_id !== itemId));
  };

  const toggleItemAvailable = (itemId: string) => {
    setWardrobe((prev) =>
      prev.map((item) =>
        item.item_id === itemId ? { ...item, available: !item.available } : item
      )
    );
  };

  const confirmItemsWorn = (itemIds: string[], sessionId?: string) => {
    const now = new Date().toISOString();
    setWardrobe((prev) =>
      prev.map((item) =>
        itemIds.includes(item.item_id) ? { ...item, last_worn_at: now } : item
      )
    );
    if (sessionId) {
      logEvent(sessionId, 'wear_confirmed', 0, { item_ids: itemIds, worn_at: now });
      setRecords((prev) =>
        prev.map((r) => (r.session_id === sessionId ? { ...r, wear_confirmed: true } : r))
      );
    }
  };

  const logEvent = (
    sessionId: string,
    eventType: ResearchEventType,
    elapsedMs: number,
    payload: Record<string, unknown>,
    phase: ResearchPhase = 'main'
  ) => {
    setEvents((prev) => {
      const idx = prev.filter((e) => e.session_id === sessionId).length + 1;
      const evt: ResearchEvent = {
        event_id: `evt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        session_id: sessionId,
        participant_id: user?.participant_id || 'P01',
        event_type: eventType,
        event_index: idx,
        occurred_at: new Date().toISOString(),
        elapsed_ms: Math.round(elapsedMs),
        phase,
        payload,
      };
      return [evt, ...prev].slice(0, 200);
    });
  };

  const addSelectionRecord = (record: SelectionRecord) => {
    setRecords((prev) => [record, ...prev]);
  };

  const updateSelectionFeedback = (
    sessionId: string,
    suitability: number,
    satisfaction: number,
    wearConfirmed: boolean
  ) => {
    setRecords((prev) =>
      prev.map((r) =>
        r.session_id === sessionId
          ? { ...r, suitability, satisfaction, wear_confirmed: wearConfirmed }
          : r
      )
    );
  };

  const resetDemoData = () => {
    const uid = user?.participant_id || DEMO_USER.participant_id;
    setWardrobe(createSampleWardrobe(uid));
    setRecords(DEMO_PILOT_RECORDS);
    setEvents([]);
  };

  return (
    <AppStoreContext.Provider
      value={{
        page,
        setPage,
        user,
        pendingReg,
        wardrobe,
        records,
        events,
        weather,
        setWeather,
        algoVersion,
        setAlgoVersion,
        blindMode,
        setBlindMode,
        loginDemo,
        loginWithCredentials,
        startRegistration,
        completeOnboarding,
        updateProfile,
        logout,
        addWardrobeItem,
        updateWardrobeItem,
        deleteWardrobeItem,
        toggleItemAvailable,
        confirmItemsWorn,
        resetDemoData,
        logEvent,
        addSelectionRecord,
        updateSelectionFeedback,
      }}
    >
      {children}
    </AppStoreContext.Provider>
  );
};

export function useAppStore() {
  const ctx = useContext(AppStoreContext);
  if (!ctx) throw new Error('useAppStore must be used inside AppStoreProvider');
  return ctx;
}
