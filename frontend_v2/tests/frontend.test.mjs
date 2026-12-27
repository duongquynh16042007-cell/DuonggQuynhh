// From fronend_v1, run node --test tests/frontend.test.mjs
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

const vite = await createServer({
  configFile: false, server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
});
after(() => vite.close());
const { validImageFile } = await vite.ssrLoadModule('/src/components/validImageFile.ts');
const { readProfiles, makeVerifier } = await vite.ssrLoadModule('/src/context/localProfiles.ts');
const { createSampleWardrobe, DEMO_USER } = await vite.ssrLoadModule('/src/data/mockData.ts');
const { recommendOutfits } = await vite.ssrLoadModule('/src/engine/recommender.ts');

test('allow supported images up to 8 MiB and reject invalid input', () => {
  for (const type of ['image/jpeg', 'image/png', 'image/webp']) {
    assert.equal(validImageFile({ type, size: 8 * 1024 ** 2 }), true);
    assert.equal(validImageFile({ type, size: 8 * 1024 ** 2 + 1 }), false);
    assert.equal(validImageFile({ type, size: 0 }), false);
  }
  assert.equal(validImageFile({ type: 'text/markdown', size: 12 }), false);
  assert.equal(validImageFile({ type: 'image/svg+xml', size: 12 }), false);
});

const alpha = { ...DEMO_USER, username: 'qa_a', email: 'a@example.test', participant_id: 'alpha' };
const beta = { ...alpha, username: 'qa_b', email: 'b@example.test', participant_id: 'beta' };
const now = new Date().toISOString();
const sample = createSampleWardrobe('alpha');
const active = sample.filter(i => i.available);
const trio = ['top', 'bottom', 'footwear'].map(c => active.find(i => i.category === c));
function suggest(items, excluded = new Set()) {
  return recommendOutfits(items, {
    user_id: 'alpha', occasion: 'study', style_preference: 'toi_gian', gender: 'male',
    temperature_c: 24, rain_probability: 0.35, weather_source: 'manual', observed_at: now, reference_time: now,
  }, [], 'v3.0', excluded, 3);
}

test('empty wardrobe, laundry and foreign items never yield a complete outfit', () => {
  for (const items of [[], sample.map(i => ({ ...i, available: false })), createSampleWardrobe('beta')]) {
    assert.equal(suggest(items).outfits.length, 0);
  }
});

test('exactly one possible outfit is not repeated on refresh', () => {
  const page = suggest(trio);
  assert.equal(page.outfits.length, 1);
  assert.equal(page.remainingCount, 0);
  assert.equal(suggest(trio, new Set([page.outfits[0].outfit_id])).outfits.length, 0);
});

test('multiple recommendations are capped at three and refresh excludes seen outfits', () => {
  const first = suggest(sample);
  const seen = new Set(first.outfits.map(i => i.outfit_id));
  assert.equal(seen.size, 3);
  const next = suggest(sample, seen);
  assert.equal(next.outfits.length, 3);
  assert.ok(next.outfits.every(i => !seen.has(i.outfit_id)));
});

test('migration preserves isolated items, histories and account checks without raw passwords', async () => {
  const password = 'synthetic-qa-123';
  const state = await readProfiles(JSON.stringify({
    credentials: { qa_a: { account: alpha, password }, qa_b: { account: beta, password } },
    wardrobe: [...trio, ...createSampleWardrobe('beta')], user: alpha,
    events: [{ session_id: 'a', participant_id: 'alpha' }],
    records: [{ session_id: 'a' }, { session_id: 'unknown' }],
  }));
  assert.ok(!JSON.stringify(state).includes(password));
  assert.equal(state.active, 'qa_a');
  const { qa_a: a, qa_b: b } = state.profiles;
  assert.equal(a.collection.wardrobe.length, 3);
  assert.ok(b.collection.wardrobe.every(item => item.user_id === 'beta'));
  assert.equal(a.collection.records.length, 1);
  assert.equal(b.collection.records.length, 0);
  assert.equal(state.legacy.records.length, 1);
  assert.notEqual(a.verifier.salt, b.verifier.salt);
  assert.equal((await makeVerifier(password, a.verifier.salt)).digest, a.verifier.digest);
  assert.deepEqual(await readProfiles(JSON.stringify(state)), state);
});

test('an old unregistered session sharing the demo ID never exposes private items in the demo', async () => {
  const user = { ...alpha, participant_id: DEMO_USER.participant_id };
  const item = { ...trio[0], user_id: user.participant_id, item_id: 'private-upload' };
  const state = await readProfiles(JSON.stringify({
    user, credentials: {}, wardrobe: [item],
    events: [{ session_id: 'q', participant_id: user.participant_id }],
    records: [{ session_id: 'q' }],
  }));
  assert.equal(state.active, null);
  const demo = state.profiles[DEMO_USER.username].collection;
  assert.equal(demo.wardrobe.some(i => i.item_id === item.item_id), false);
  assert.equal(demo.events.length, 0);
  assert.equal(state.legacy.wardrobe[0].item_id, item.item_id);
  assert.equal(state.legacy.records.length, 1);
  assert.equal(state.legacy.events.length, 1);
  assert.deepEqual(state.legacyUser, user);
});

test('duplicate old participant IDs are isolated without losing the shared history', async () => {
  const state = await readProfiles(JSON.stringify({
    credentials: {
      qa_a: { account: alpha, password: 'synthetic-1' },
      qa_b: { account: { ...beta, participant_id: 'alpha' }, password: 'synthetic-2' },
    },
    user: null, wardrobe: trio, events: [{ session_id: 'c', participant_id: 'alpha' }],
    records: [{ session_id: 'c' }],
  }));
  assert.equal(state.profiles.qa_a.collection.wardrobe.length, 0);
  assert.equal(state.profiles.qa_b.collection.wardrobe.length, 0);
  assert.deepEqual(state.legacy.wardrobe, JSON.parse(JSON.stringify(trio)));
  assert.equal(state.legacy.records.length, 1);
  assert.equal(state.legacy.events.length, 1);
});
