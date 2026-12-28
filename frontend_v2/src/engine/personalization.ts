import type { ResearchEvent, SelectionRecord, StyleTag, WardrobeItem } from '../types/smartOutfit';
import { STYLE_LABEL } from './recommender';

type Frequency = { count: number; latest: number };
type OutfitRank = Frequency & { key: string; pieces: WardrobeItem[] };
type StyleRank = Frequency & { style: StyleTag };
const byFrequency = (a: Frequency, b: Frequency) => b.count - a.count || b.latest - a.latest;
function isStyle(value: unknown): value is StyleTag {
  return typeof value === 'string' && Object.hasOwn(STYLE_LABEL, value);
}

export function rankPersonalization(
  userId: string, wardrobe: WardrobeItem[], records: SelectionRecord[], events: ResearchEvent[]
) {
  // The store supplies records for the active account only. Look up older
  // style selections in that account's own session context when available.
  const items = new Map(wardrobe.filter(i => i.user_id === userId).map(i => [i.item_id, i]));
  const legacy = new Map<string, StyleTag>();
  for (const event of events) {
    if (event.participant_id !== userId || event.event_type !== 'session_started') continue;
    const context = event.payload?.context as { style_preference?: unknown } | undefined;
    if (isStyle(context?.style_preference)) legacy.set(event.session_id, context.style_preference);
  }
  const worn = new Map<string, OutfitRank>();
  const selected = new Map<StyleTag, StyleRank>();
  const fromTags = new Map<StyleTag, StyleRank>();
  const seen = new Set<string>();
  function addStyle(map: Map<StyleTag, StyleRank>, style: StyleTag, time: number) {
    const row = map.get(style) ?? { style, count: 0, latest: time };
    row.count++;
    row.latest = Math.max(row.latest, time);
    map.set(style, row);
  }
  for (const record of records) {
    if (!record.completed || !record.session_id || seen.has(record.session_id)) continue;
    if (record.item_ids.length !== 3 || !record.item_ids.every(Boolean)) continue;
    seen.add(record.session_id);
    const time = Date.parse(record.created_at) || 0;
    const preference = record.style_preference ?? legacy.get(record.session_id);
    if (isStyle(preference)) addStyle(selected, preference, time);

    const pieces = record.item_ids.map(id => items.get(id)).filter((item): item is WardrobeItem => !!item);
    if (pieces.length !== 3 || new Set(pieces.map(p => p.category)).size !== 3) continue;
    // Pilot records predate explicit style preferences. Count each shared tag
    // once per outfit, only when no recorded preferences exist for the account.
    for (const tag of new Set(pieces.flatMap(p => p.style_tags))) {
      if (isStyle(tag) && pieces.filter(p => p.style_tags.includes(tag)).length >= 2) addStyle(fromTags, tag, time);
    }
    if (!record.wear_confirmed) continue;
    const key = JSON.stringify(record.item_ids);
    const row = worn.get(key) ?? { key, pieces, count: 0, latest: time };
    row.count++;
    row.latest = Math.max(row.latest, time);
    worn.set(key, row);
  }
  return {
    outfits: [...worn.values()].sort(byFrequency),
    styles: [...(selected.size ? selected : fromTags).values()].sort(byFrequency),
    inferred: !selected.size && fromTags.size > 0,
  };
}
