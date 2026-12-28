import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { existsSync, mkdtempSync, writeFileSync, unlinkSync, rmdirSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';

const vite = await createServer({
  configFile: false, server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
});
after(() => vite.close());
const load = name => vite.ssrLoadModule('/src/' + name + '.ts');
const { recommendedRunwayLooks, LANDING_RUNWAY_LOOKS, closestWardrobeItems } = await load('data/runwayMedia');
const { RunwayLookbookStage } = await vite.ssrLoadModule('/src/components/RunwayLookbookStage.tsx');
const { piecePhoto } = await load('data/productPhotos');
const { looks } = await load('pages/shopping/looks');
const { createSampleWardrobe } = await load('data/mockData');
const { filterItems, recommendOutfits } = await load('engine/recommender');
const { forecastUrl, readForecast } = await load('engine/forecast');
const { recognizeProduct, slotForType } = await load('engine/productRecognition');
const { advance } = await load('components/stageMotion');

const wardrobe = createSampleWardrobe('qa');
const now = new Date().toISOString();
const context = {
  user_id: 'qa', occasion: 'any', gender: 'male', style_preference: 'toi_gian',
  temperature_c: null, rain_probability: null, weather_source: 'unavailable',
  reference_time: now, observed_at: now,
};
const recommend = () => recommendOutfits(wardrobe, context, [], 'v3.0', new Set(), 6);

test('home and Studio keep pins, photographs and dialog details together in different runway orders', () => {
  const before = JSON.stringify(wardrobe);
  const { outfits } = recommend();
  assert.equal(outfits.length, 6);
  for (const runway of [
    recommendedRunwayLooks(outfits, null), recommendedRunwayLooks([...outfits].reverse(), null),
    recommendedRunwayLooks(outfits.slice(0, 3), null), recommendedRunwayLooks(outfits.slice(0, 1), null),
    LANDING_RUNWAY_LOOKS,
  ]) {
    assert.equal(runway.length, 6);
    assert.equal(new Set(runway.map(actor => actor.id)).size, 6);
    for (const actor of runway) {
      const look = looks.find(l => l.image === actor.modelImage);
      assert.ok(look && existsSync(join('public', actor.modelImage)));
      assert.equal(actor.id, look.id);
      assert.equal(actor.title, look.title);
      assert.equal(actor.weatherTag, '');
      assert.equal(actor.pieces.length, 3);
      assert.doesNotMatch(JSON.stringify(actor), /Kaggle|Polyvore|S[123] =/i);
      look.pieces.forEach((piece, i) => {
        const pin = actor.pieces[i];
        assert.equal(pin.id, piece.id);
        assert.equal(pin.name, piece.name);
        assert.equal(pin.subtitle, piece.description);
        assert.deepEqual([pin.pinX, pin.pinY], piece.pin);
        assert.equal(pin.image, piecePhoto(look.id, piece.slot));
        assert.equal(pin.visualType, piece.visual);
      });
    }
    const white = runway.find(actor => actor.id === 'look-2');
    assert.deepEqual(white.pieces.map(p => p.name), ['Áo thun trắng', 'Quần jeans xanh bạc', 'Sneaker đen mũi kem']);
  }
  assert.equal(recommendedRunwayLooks(outfits, 0)[0].weatherTag, '0°C');
  assert.deepEqual(recommendedRunwayLooks([], 20), []);
  assert.equal(JSON.stringify(wardrobe), before);
});

test('studio recommendations work without an event or location and keep the user’s own items', () => {
  const { outfits, lowOccasionWarning } = recommend();
  assert.ok(outfits.length && !lowOccasionWarning);
  const before = JSON.stringify({ wardrobe, outfits });
  const available = filterItems(wardrobe, context.user_id);
  for (const outfit of outfits) {
    assert.ok(Number.isFinite(outfit.score));
    assert.doesNotMatch(outfit.reasons.join(' '), /°C|sự kiện|Đi học|Đi chơi|Thuyết trình/i);
    assert.deepEqual(outfit.item_ids, ['top', 'bottom', 'footwear'].map(k => outfit.items[k].item_id));
  }
  for (const look of recommendedRunwayLooks(outfits, null)) {
    assert.equal(look.weatherTag, '');
    const draft = closestWardrobeItems(look.id, available);
    for (const [slot, item] of Object.entries(draft)) {
      assert.equal(item.category, slot);
      assert.ok(wardrobe.includes(item) && item.available && item.user_id === context.user_id);
      assert.ok(look.pieces.every(p => p.id !== item.item_id));
    }
  }
  assert.equal(closestWardrobeItems('look-1', filterItems([], context.user_id)), undefined);
  assert.equal(closestWardrobeItems('missing', available), undefined);
  assert.equal(JSON.stringify({ wardrobe, outfits }), before);
});

test('the same six photos, pins and detail rows render in both full and small stages', () => {
  const shopOrder = looks.map(look => look.id);
  assert.deepEqual(LANDING_RUNWAY_LOOKS.map(l => l.id), [1, 2, 3, 4, 5, 6].map(i => 'look-' + i));
  assert.deepEqual(LANDING_RUNWAY_LOOKS[0].pieces.map(p => p.name),
    ['Áo len xám đậm', 'Quần jeans xanh', 'Sneaker xám phối trắng']);
  for (const [i, front] of LANDING_RUNWAY_LOOKS.entries()) {
    const sequence = LANDING_RUNWAY_LOOKS.slice(i).concat(LANDING_RUNWAY_LOOKS.slice(0, i));
    for (const compact of [true, false]) {
      const html = renderToStaticMarkup(createElement(RunwayLookbookStage, { looks: sequence, compact }));
      assert.equal((html.match(/role="group"/g) || []).length, 6);
      assert.equal((html.match(/data-pin-btn="true"/g) || []).length, 3);
      assert.ok(html.includes('Try the Look.') && html.includes('Vòng 3D') && html.includes('Trong bộ này'));
      assert.doesNotMatch(html, /chỉ minh họa|Chọn trọn bộ này/);
      for (const piece of front.pieces) {
        assert.ok(html.includes('title="' + piece.name + '"'));
        assert.ok(html.includes('aria-label="Xem ' + piece.name + '"'));
        if (!compact) assert.ok(html.includes(piece.subtitle));
      }
    }
  }
  assert.deepEqual(shopOrder, [2, 5, 4, 1, 6, 3].map(i => 'look-' + i));
  assert.deepEqual(looks.map(look => look.id), shopOrder);
});

test('Studio prefers matching items from all available clothes, never laundry or another user', () => {
  const { outfits } = recommend();
  const available = filterItems(wardrobe, context.user_id);
  const draft = closestWardrobeItems('look-2', available);
  assert.equal(draft.top.visual_type, 'tshirt');
  assert.equal(draft.bottom.visual_type, 'jeans');
  assert.equal(draft.footwear.visual_type, 'sneakers');
  for (const model of LANDING_RUNWAY_LOOKS) {
    const source = looks.find(photo => photo.id === model.id);
    const matches = source.pieces.map(piece => ({
      ...outfits[0].items[piece.slot], item_id: 'saved-' + piece.id, name: piece.name, swatch_hex: piece.swatch,
      visual_type: piece.visual, color_group: piece.color, image_url: piecePhoto(model.id, piece.slot),
    }));
    const candidates = matches.flatMap(item => [
      { ...item, available: false }, { ...item, user_id: 'other' }, item,
    ]);
    const filtered = filterItems([...wardrobe, ...candidates], context.user_id);
    const items = closestWardrobeItems(model.id, filtered);
    matches.forEach(item => assert.equal(items[item.category], item));
    assert.equal(recommendedRunwayLooks([{ ...outfits[0], items }], null)[0].id, model.id);
  }
});

test('forecast only shares coarse coordinates and never requests an invalid position', () => {
  const url = new URL(forecastUrl(21.02851, 105.85439));
  assert.equal(url.origin, 'https://api.open-meteo.com');
  assert.equal(url.searchParams.get('latitude'), '21.0');
  assert.equal(url.searchParams.get('longitude'), '105.9');
  assert.equal(url.searchParams.get('forecast_days'), '2');
  assert.throws(() => forecastUrl(NaN, 40));
  assert.throws(() => forecastUrl(0, -181));
});

test('rain forecast uses the next three hourly records across midnight and rejects stale or missing values', () => {
  const hour = Date.UTC(2026, 11, 27, 23) / 1000;
  const at = (hour + 30 * 60) * 1000;
  const payload = {
    current: { time: hour + 15 * 60, temperature_2m: 20.7 },
    hourly: { time: [0,1,2,3,4].map(i => hour + i * 3600), precipitation_probability: [99, 0, 30, 76, 100] },
  };
  assert.deepEqual(readForecast(payload, at), { temperature_c: 21, rain_probability: .76 });
  assert.throws(() => readForecast(payload, at + 3600000));
  assert.throws(() => readForecast({}, at));
  assert.throws(() => readForecast({ ...payload, current: { time: hour, temperature_2m: null } }, at));
  for (const value of [null, -1, 120, undefined]) {
    payload.hourly.precipitation_probability[2] = value;
    assert.throws(() => readForecast(payload, at));
  }
});

test('damped motion settles at 30, 60 and 120 Hz and caps long frames', () => {
  for (const hz of [30, 60, 120]) {
    let frame = { position: 0, velocity: 0 };
    for (let i = 0; i < 2 * hz; i++) {
      const next = advance(frame.position, frame.velocity, 3, 1 / hz, 205);
      assert.ok(next.position >= frame.position && next.position <= 3);
      frame = next;
    }
    assert.deepEqual(frame, { position: 3, velocity: 0 });
  }
  assert.deepEqual(advance(1, 3, -2, 4, 760), advance(1, 3, -2, .034, 760));
});

test('local recognition accepts compatible title hints and never overrides contradictory shape', () => {
  const shape = { top: true, bottom: false, footwear: false, aspect: .9, sleeveFraction: .14 };
  assert.equal(recognizeProduct(shape, 'Áo_thun-trắng.jpg').visual, 'tshirt');
  assert.equal(recognizeProduct(shape, 'jeans.png').category, 'top');
  assert.equal(recognizeProduct({ ...shape, top: false, bottom: true }, 'Quần bò').visual, 'jeans');
  assert.equal(recognizeProduct({ ...shape, top: false, footwear: true }, 'giày thể thao').visual, 'sneakers');
  assert.equal(recognizeProduct({ ...shape, top: false }, 'blazer'), undefined);
  assert.equal(slotForType('Outerwear'), 'top');
  assert.equal(slotForType('accessories'), undefined);
  assert.equal(slotForType('constructor'), undefined);
});

test('offline evaluation on synthetic inputs emits counts only and abstains on unknown products', () => {
  const dir = mkdtempSync(join(tmpdir(), 'smart-outfit-'));
  const path = join(dir, 'synthetic.jsonl');
  try {
    writeFileSync(path, [
      { name: 'Private brand polo', semantic_category: 'tops' },
      { name: 'denim', semantic_category: 'bottoms' },
      { name: 'Private item', semantic_category: 'shoes' },
      { name: 'Handbag', semantic_category: 'bags' },
    ].map(item => JSON.stringify(item)).join('\n'));
    const output = execFileSync(process.execPath, ['scripts/evaluate-items.mjs', path], { encoding: 'utf8' });
    assert.doesNotMatch(output, /private|polo|denim|handbag/i);
    const report = JSON.parse(output);
    assert.equal(report.evaluated, 3);
    assert.equal(report.skipped, 1);
    assert.equal(report.byCategory.top.top, 1);
    assert.equal(report.byCategory.bottom.bottom, 1);
    assert.equal(report.byCategory.footwear.unknown, 1);
  } finally {
    if (existsSync(path)) unlinkSync(path);
    rmdirSync(dir);
  }
});
