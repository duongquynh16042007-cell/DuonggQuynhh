import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { STORAGE_KEY, freshProfiles, readProfiles, makeVerifier, type LocalProfiles, type Profile } from './localProfiles';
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
  storageError: boolean;
  loginWithCredentials: (username: string, password: string, remember: boolean) => Promise<string | undefined>;
  startRegistration: (username: string, email: string, password: string) => Promise<string | undefined>;
  completeOnboarding: (payload: {
    display_name: string;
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

const AppStoreContext = createContext<AppStoreValue | null>(null);

export const AppStoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const data = useRef<LocalProfiles | null>(null);
  const lastSaved = useRef<string | null>(null);
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const [user, setUser] = useState<UserAccount | null>(null);
  const [page, showPage] = useState<AppPage>('landing');
  // A slow credential check must not navigate after the user leaves the form.
  const navigation = useRef(0);
  const setPage = React.useCallback((next: AppPage) => {
    navigation.current++;
    showPage(next);
  }, []);
  const [pendingReg, setPendingReg] = useState<(PendingRegistration & { verifier: Profile['verifier'] }) | null>(null);
  const [wardrobe, setWardrobe] = useState<WardrobeItem[]>([]);
  const [records, setRecords] = useState<SelectionRecord[]>([]);
  const [events, setEvents] = useState<ResearchEvent[]>([]);

  const [weather, setWeather] = useState<WeatherState>({
    temperature_c: 24,
    rain_probability: 0.35,
    city: 'Hà Nội',
    source: 'api',
  });
  const [algoVersion, setAlgoVersion] = useState<AlgoVersion>('v3.0');
  const [blindMode, setBlindMode] = useState<boolean>(false);

  function openProfile(profile: Profile, remember: boolean) {
    data.current!.active = remember ? profile.account.username : null;
    setUser(profile.account);
    setWardrobe(profile.collection.wardrobe);
    setRecords(profile.collection.records);
    setEvents(profile.collection.events);
    setPendingReg(null);
    setPage('home');
  }

  useEffect(() => {
    let stopped = false;
    async function restore() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        const saved = await readProfiles(raw);
        if (stopped) return;
        lastSaved.current = raw;
        data.current = saved;
        if (saved.active) openProfile(saved.profiles[saved.active], true);
      } catch {
        if (stopped) return;
        data.current = freshProfiles();
        setStorageError(true);
      }
      setReady(true);
    }
    void restore();
    return () => { stopped = true; };
  }, []);

  useEffect(() => {
    const saved = data.current;
    if (!ready || !saved) return;
    if (user) {
      const profile = saved.profiles[user.username];
      profile.account = user;
      profile.collection = { wardrobe, records, events };
    }
    try {
      // Do not overwrite a newer tab's changes or an unreadable legacy store.
      if (localStorage.getItem(STORAGE_KEY) !== lastSaved.current) {
        setStorageError(true);
        return;
      }
      const encoded = JSON.stringify(saved);
      localStorage.setItem(STORAGE_KEY, encoded);
      lastSaved.current = encoded;
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }, [ready, user, wardrobe, records, events]);

  const loginDemo = () => openProfile(data.current!.profiles[DEMO_USER.username], false);

  const loginWithCredentials = async (username: string, password: string, remember: boolean) => {
    const name = username.trim().toLowerCase();
    const profiles = data.current!.profiles;
    const profile = Object.hasOwn(profiles, name) ? profiles[name] : undefined;
    const invalid = 'Tên đăng nhập hoặc mật khẩu chưa đúng.';
    if (!profile?.verifier) return invalid;
    const { salt, digest } = profile.verifier;
    const request = navigation.current;
    if ((await makeVerifier(password, salt)).digest !== digest) return invalid;
    if (request !== navigation.current) return;
    openProfile(profile, remember);
  };

  const startRegistration = async (username: string, email: string, password: string) => {
    const clean = username.trim().toLowerCase();
    const profiles = data.current!.profiles;
    if (clean in profiles) return 'Tên đăng nhập đã được sử dụng.';
    if (Object.values(profiles).some(p => p.account.email.toLowerCase() === email.trim().toLowerCase())) {
      return 'Email đã được đăng ký trên trình duyệt này.';
    }
    const request = navigation.current;
    const verifier = await makeVerifier(password);
    if (request !== navigation.current) return;
    setPendingReg({ username: clean, email: email.trim(), verifier });
    setPage('onboarding');
  };

  const completeOnboarding = (payload: {
    display_name: string;
    gender: Gender;
    measurements: BodyMeasurements;
    favorite_styles: StyleTag[];
    preloadSampleWardrobe: boolean;
  }) => {
    if (!pendingReg) return;
    const { username, email, verifier } = pendingReg;
    const newAccount: UserAccount = {
      username,
      email,
      display_name: payload.display_name.trim() || username,
      participant_id: crypto.randomUUID(),
      gender: payload.gender,
      measurements: payload.measurements,
      favorite_styles: payload.favorite_styles,
      onboarded: true,
      created_at: new Date().toISOString(),
    };
    const profile: Profile = {
      account: newAccount, verifier,
      collection: {
        wardrobe: payload.preloadSampleWardrobe ? createSampleWardrobe(newAccount.participant_id) : [],
        records: [], events: [],
      },
    };
    data.current!.profiles[username] = profile;
    openProfile(profile, true);
  };

  const updateProfile = (patch: Partial<UserAccount>) => {
    setUser((prev) => (prev ? { ...prev, ...patch } : prev));
  };

  const logout = () => {
    data.current!.active = null;
    setWardrobe([]);
    setRecords([]);
    setEvents([]);
    setWeather({ temperature_c: 24, rain_probability: 0.35, city: 'Hà Nội', source: 'api' });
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
      item_id: `${prefix}_${crypto.randomUUID()}`,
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

  if (!ready) return <p role="status" className="p-6 text-center">Đang mở tủ đồ…</p>;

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
        storageError,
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
