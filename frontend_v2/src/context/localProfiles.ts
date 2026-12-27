import { DEMO_PILOT_RECORDS, DEMO_USER, createSampleWardrobe } from '../data/mockData';
import type { UserAccount, SelectionRecord, WardrobeItem, ResearchEvent } from '../types/smartOutfit';

export const STORAGE_KEY = 'smart_outfit_v7_uiux_fixes';
export interface Collection {
  wardrobe: WardrobeItem[];
  records: SelectionRecord[];
  events: ResearchEvent[];
}
export interface Profile {
  account: UserAccount;
  collection: Collection;
  verifier?: { salt: string; digest: string };
}
export interface LocalProfiles {
  profiles: Record<string, Profile>;
  active: string | null;
  // Older data with ambiguous ownership stays out of every user's view.
  legacy?: Collection;
  legacyUser?: UserAccount;
}

// This offline demo cannot enforce a server-side authentication boundary.
export async function makeVerifier(password: string, salt = crypto.randomUUID() as string) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({
    name: 'PBKDF2', hash: 'SHA-256', salt: encoder.encode(salt), iterations: 600000,
  }, key, 256);
  return { salt, digest: btoa(String.fromCharCode(...new Uint8Array(bits))) };
}

export function freshProfiles(): LocalProfiles {
  return {
    active: null,
    profiles: {
      [DEMO_USER.username]: {
        account: DEMO_USER,
        collection: { wardrobe: createSampleWardrobe(DEMO_USER.participant_id), records: DEMO_PILOT_RECORDS, events: [] },
      },
    },
  };
}

interface OldStore extends Collection {
  user: UserAccount | null;
  credentials: Record<string, { password: string; account?: UserAccount }>;
}

export async function readProfiles(raw: string | null): Promise<LocalProfiles> {
  const result = freshProfiles();
  if (!raw) return result;
  const saved = JSON.parse(raw) as LocalProfiles | OldStore;
  if ('profiles' in saved) {
    if (!saved.profiles[DEMO_USER.username] || (saved.active && !Object.hasOwn(saved.profiles, saved.active))) {
      throw new Error('Invalid local profiles');
    }
    return saved;
  }
  const { user, wardrobe, records, events } = saved;
  for (const [name, entry] of Object.entries(saved.credentials)) {
    if (!entry.account) continue;
    const account = user?.username === name ? user : entry.account;
    if (name === DEMO_USER.username) result.profiles[name].account = account;
    else result.profiles[name] = {
      account, verifier: await makeVerifier(entry.password),
      collection: { wardrobe: [], records: [], events: [] },
    };
    if (name === user?.username) result.active = name;
  }
  const legacy: Collection = { wardrobe: [], records: [], events: [] };
  // Old quick logins copied the demo ID without creating an account. Preserve
  // those details separately, including when no login can be restored.
  if (user && !Object.hasOwn(result.profiles, user.username)) result.legacyUser = user;
  const demoId = DEMO_USER.participant_id;
  const sharedDemoId = user?.username !== DEMO_USER.username;
  const owners = (id: string) => Object.values(result.profiles).filter(p => p.account.participant_id === id);
  const target = (id: string) => {
    if ((id === demoId && sharedDemoId) || result.legacyUser?.participant_id === id) return legacy;
    const matches = owners(id);
    return matches.length === 1 ? matches[0].collection : legacy;
  };
  const demo = result.profiles[DEMO_USER.username].collection;
  if (!sharedDemoId) demo.wardrobe = [];
  demo.records = [];
  for (const item of wardrobe) target(item.user_id).wardrobe.push(item);
  for (const event of events) target(event.participant_id).events.push(event);
  for (const record of records) {
    const id = events.find(e => e.session_id === record.session_id)?.participant_id;
    const collection = record.is_demo_seed ? demo : id ? target(id) : legacy;
    collection.records.push(record);
  }
  if (legacy.records.length || legacy.wardrobe.length || legacy.events.length) result.legacy = legacy;
  return result;
}
