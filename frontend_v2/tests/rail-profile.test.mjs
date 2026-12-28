import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, unlinkSync, rmdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const vite = await createServer({
  configFile: false, server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
});
after(() => vite.close());
const load = path => vite.ssrLoadModule('/src/' + path);
const { buildWardrobeRailItems } = await load('data/runwayMedia.ts');
const { createSampleWardrobe, DEMO_PILOT_RECORDS } = await load('data/mockData.ts');
const { WardrobeRailStage } = await load('components/WardrobeRailStage.tsx');
const { rankPersonalization } = await load('engine/personalization.ts');
const { watchDeviceWeather } = await load('context/useWeather.ts');
const wardrobe = createSampleWardrobe('a');
const [first, second] = DEMO_PILOT_RECORDS;

test('hanger order combines all shirts and pants, including items in laundry, with original IDs', () => {
  const rail = buildWardrobeRailItems(wardrobe);
  assert.equal(rail.length, 10);
  assert.deepEqual(rail.slice(0, 4).map(i => i.categoryLabel), ['Áo','Quần','Áo','Quần']);
  assert.equal(new Set(rail.map(i => i.id)).size, 10);
  for (const item of rail) {
    const original = wardrobe.find(i => i.item_id === item.id);
    assert.ok(original && !item.previewOnly);
    assert.equal(original.available, item.available);
    assert.equal(original.image_url, item.frontImage);
  }
});

test('sparse wardrobes show distinguishable non-editable examples and stay intact', () => {
  for (const source of [[], wardrobe.slice(0, 2), wardrobe.filter(i => i.category === 'bottom'), wardrobe.slice(0,6)]) {
    const before = JSON.stringify(source);
    const items = buildWardrobeRailItems(source);
    assert.equal(items.length, 7);
    assert.equal(new Set(items.map(i => i.id)).size, 7);
    assert.ok(items.some(i => i.categoryLabel === 'Quần') && items.some(i => i.categoryLabel === 'Áo'));
    assert.equal(items.filter(i => !i.previewOnly).length, source.length);
    assert.equal(JSON.stringify(source), before);
  }
  const markup = renderToStaticMarkup(createElement(WardrobeRailStage, {
    items: buildWardrobeRailItems([]), onSelectGarment() {}, onToggleAvailable() {}, onConfirmWorn() {},
  }));
  assert.match(markup, /Mẫu tham khảo/);
  assert.doesNotMatch(markup, /Đã mặc hôm nay|Chỉnh thuộc tính|Đang giặt/);
});

test('rank by actual wears, group repeated triples and count selected styles once per completed session', () => {
  const a = { ...first, style_preference: 'cong_so' };
  const b = { ...second, style_preference: 'toi_gian' };
  const c = { ...a, session_id: 'new', style_preference: 'toi_gian' };
  const d = { ...b, session_id: 'worn', wear_confirmed: true };
  const list = [b, a, c, d, c, { ...a, session_id: 'skip', completed: false }];
  const { outfits, styles, inferred } = rankPersonalization('a', wardrobe, list, []);
  assert.deepEqual(outfits.map(i => i.count), [2, 1]);
  assert.deepEqual(outfits[0].pieces.map(p => p.item_id), a.item_ids);
  assert.deepEqual(styles.map(i => [i.style, i.count]), [['toi_gian',3],['cong_so',1]]);
  assert.equal(inferred, false);
});

test('legacy demo, scoped session events, deleted items and empty profile have honest rankings', () => {
  const demo = rankPersonalization('a', wardrobe, DEMO_PILOT_RECORDS, []);
  assert.equal(demo.outfits.length, 4);
  assert.ok(demo.inferred && demo.styles.length);
  const old = { participant_id: 'a', event_type: 'session_started', session_id: first.session_id,
    payload: { context: { style_preference: 'the_thao' } } };
  const profile = rankPersonalization('a', wardrobe.slice(1), [first], [old]);
  assert.equal(profile.outfits.length, 0);
  assert.equal(profile.styles[0].style, 'the_thao');
  assert.equal(profile.inferred, false);
  assert.deepEqual(rankPersonalization('b', wardrobe, [first], [old]), { outfits: [], styles: [], inferred: false });
  assert.deepEqual(rankPersonalization('a', wardrobe, [], []), { outfits: [], styles: [], inferred: false });
});

const tick = () => new Promise(resolve => setImmediate(resolve));
function simulated(initial, response) {
  const permission = Object.assign(new EventTarget(), { state: initial });
  const history = [], calls = [], positions = [];
  const geolocation = { getCurrentPosition(success, failure) { positions.push({success, failure}); } };
  const runtime = {
    window: Object.assign(new EventTarget(), { setTimeout, clearTimeout }),
    document: Object.assign(new EventTarget(), { hidden: false }),
    navigator: { geolocation, permissions: { query: async () => permission } },
    fetch: async (url, options) => {
      calls.push({ url, options });
      if (response) return response();
      const seconds = Math.floor(Date.now() / 1000);
      return { ok: true, json: async () => ({
        current: { time: seconds, temperature_2m: 27.6 },
        hourly: { time: [1, 2, 3].map(i => (Math.floor(seconds / 3600) + i) * 3600),
          precipitation_probability: [10, 45, 30] },
      }) };
    },
  };
  const service = watchDeviceWeather(v => history.push(v), runtime);
  function change(state) { permission.state = state; permission.dispatchEvent(new Event('change')); }
  const locate = () => positions.at(-1).success({coords:{latitude:21.02851,longitude:105.85439}});
  return { history, calls, positions, service, change, locate, runtime };
}

test('a location prompt only follows an explicit click, granted coordinates are rounded and revocation clears them', async t => {
  const s = simulated('prompt');
  t.after(s.service.stop);
  await tick();
  assert.equal(s.history.at(-1).status, 'permission');
  assert.equal(s.positions.length, 0);
  s.service.request();
  assert.equal(s.positions.length, 1);
  s.change('granted');
  assert.equal(s.positions.length, 1);
  await s.locate();
  assert.deepEqual(s.history.at(-1), { status:'ready', source:'api', temperature_c:28, rain_probability:.45 });
  assert.equal(s.calls.length, 1);
  assert.match(s.calls[0].url,/latitude=21\.0&longitude=105\.9/);
  assert.equal(s.calls[0].options.credentials, 'omit');
  s.change('denied');
  assert.equal(s.history.at(-1).temperature_c, null);
  assert.equal(s.history.at(-1).status, 'denied');
  assert.equal(s.history.at(-1).rain_probability, null);
});

test('permission change, unavailable sensor, network failure and stale location callbacks', async t => {
  const s = simulated('denied', () => { throw Error('offline'); });
  t.after(s.service.stop);
  await tick();
  assert.equal(s.positions.length, 0);
  s.change('granted');
  s.positions[0].failure({ code: 2 });
  assert.equal(s.history.at(-1).status, 'offline');
  s.service.request();
  await s.locate();
  assert.equal(s.history.at(-1).status, 'offline');
  assert.equal(s.history.at(-1).rain_probability, null);
  s.runtime.window.dispatchEvent(new Event('online'));
  assert.equal(s.positions.length, 3);
  s.change('prompt');
  await s.locate();
  assert.equal(s.calls.length, 1);
  assert.equal(s.history.at(-1).status, 'permission');
});

test('already granted devices refresh without a click and discard updates after logout', async t => {
  const s = simulated('granted');
  t.after(s.service.stop);
  await tick();
  assert.equal(s.positions.length, 1);
  await s.locate();
  assert.equal(s.history.at(-1).status, 'ready');
  s.runtime.document.dispatchEvent(new Event('visibilitychange'));
  s.service.stop();
  await s.locate();
  assert.equal(s.calls.length, 1);
  assert.equal(s.history.length, 1);
});

test('private research pipeline consumes the original metadata layout and returns only aggregate metrics', () => {
  const dir = mkdtempSync(join(tmpdir(), 'smart-item-facts-'));
  const file = join(dir, 'polyvore_item_metadata.json');
  const metadata = { '10000': { semantic_category: 'bags', title: 'ignore this' } };
  for (let i = 0; i < 10; i++) {
    metadata['private-' + i] = { semantic_category: 'shoes', url_name: 'private brand ballet flats' };
    metadata['second-' + i] = { semantic_category: 'tops', title: 'private brand floral blouse' };
    metadata['third-' + i] = { semantic_category: 'bottoms', description: 'private brand cargo joggers' };
  }
  writeFileSync(file, JSON.stringify(metadata));
  try {
    const stdout = execFileSync(process.execPath, ['scripts/analyze-polyvore.mjs', dir], { encoding: 'utf8' });
    assert.doesNotMatch(stdout, /private|ballet|brand|blouse|cargo|10000/i);
    const result = JSON.parse(stdout);
    assert.deepEqual([result.training, result.holdout, result.skipped, result.correct], [24,6,1,6]);
    assert.ok(result.usefulFeatures >= 3);
  } finally { unlinkSync(file); rmdirSync(dir); }
});

test('optional local title evidence abstains when weak and cannot contradict a garment silhouette', async () => {
  const { recognizeTitle, emptyEvidence, featureIds } = await load('engine/productRecognition.ts');
  const evidence = emptyEvidence();
  const [feature] = featureIds('flats');
  assert.equal(recognizeTitle('flats', undefined, evidence), undefined);
  evidence[feature] = [0,0,12];
  assert.equal(recognizeTitle('flats', undefined, evidence)?.category, 'footwear');
  assert.equal(recognizeTitle('flats', { top:true, bottom:false, footwear:false }, evidence), undefined);
  evidence[feature] = [4,0,5];
  assert.equal(recognizeTitle('flats', undefined, evidence), undefined);
});
