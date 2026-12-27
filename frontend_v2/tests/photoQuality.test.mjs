import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const vite = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
});
after(() => vite.close());
const { qualityError } = await vite.ssrLoadModule('/src/components/photoQuality.ts');
const { catalogPhoto, defaultPhoto, isStudioPhoto, piecePhoto } = await vite.ssrLoadModule('/src/data/productPhotos.ts');
const { ProductImage } = await vite.ssrLoadModule('/src/components/ProductImage.tsx');
const { AFFILIATE_PRODUCTS, createSampleWardrobe, KAGGLE_FASHION_CATALOG } = await vite.ssrLoadModule('/src/data/mockData.ts');
const { LANDING_RUNWAY_LOOKS, ORBIT_SHOES, buildWardrobeRailItems } = await vite.ssrLoadModule('/src/data/runwayMedia.ts');
const { looks } = await vite.ssrLoadModule('/src/pages/shopping/looks.ts');
const { products, wardrobeEntry } = await vite.ssrLoadModule('/src/pages/shopping/products.ts');
const { cleanWardrobe } = await vite.ssrLoadModule('/src/pages/shopping/catalog.ts');

// Synthetic silhouettes, including the rectangular folded-shirt counterexample.
function frame(inside, tone = () => 72) {
  const width = 144, height = 144;
  const data = new Uint8ClampedArray(width * height * 4).fill(255);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    if (inside(x, y)) data.fill(tone(x, y), (y * width + x) * 4, (y * width + x) * 4 + 3);
  }
  return { width, height, data };
}
const shirt = (x, y) => y >= 18 && y < 126 && Math.abs(x - 72) < (y < 56 ? 60 : 35);
const pants = (x, y) => y > 7 && y < 136 && Math.abs(x - 72) < 32 && (y < 45 || Math.abs(x - 72) > 4);
const shoe = (x, y) => x > 10 && x < 132 && y < 102 && y > 48 + (x - 10) * .25;
test('unfolded shirt, separated trouser legs and entire shoe pass for their own category', () => {
  for (const [shape, category] of [[shirt, 'top'], [pants, 'bottom'], [shoe, 'footwear']]) {
    assert.equal(qualityError(frame(shape), category), null);
    assert.equal(qualityError(frame(shape)), null);
  }
  const offsetLegs = (x, y) => y > 7 && y < 136 && Math.abs(x - 72) < 32 && (y < 45 || Math.abs(x - 78) > 2);
  assert.equal(qualityError(frame(offsetLegs), 'bottom'), null);
  assert.ok(qualityError(frame(pants), 'top'));
  assert.ok(qualityError(frame(shirt), 'bottom'));
});

test('folded, cropped, multi-item and blank images are rejected even for legacy uploads', () => {
  const folded = frame((x, y) => Math.abs(x - 72) < 35 && y > 18 && y < 126);
  assert.match(qualityError(folded, 'top'), /gấp/);
  assert.ok(qualityError(folded));
  for (const [dx, dy] of [[12, 0], [-13, 0], [0, 18], [0, -18]]) {
    assert.ok(qualityError(frame((x, y) => shirt(x + dx, y + dy))));
  }
  assert.ok(qualityError(frame((x, y) => y > 20 && y < 128 && (x > 4 && x < 62 || x > 76 && x < 138))));
  assert.ok(qualityError(frame(() => false)));
});

test('many contrasting ridges trigger the wrinkle warning, unlike a plain fabric', () => {
  const ridges = frame(shirt, (x, y) => ((x + y) % 6 < 3 ? 52 : 142));
  assert.match(qualityError(ridges, 'top'), /nếp/);
});

const render = (src, visualType) => renderToStaticMarkup(createElement(ProductImage, { src, visualType, alt: 'Mẫu' }));
test('all presets, rail items and landing page items resolve to an approved photo', () => {
  const wardrobe = createSampleWardrobe('sample');
  const sources = [
    ...[...wardrobe, ...KAGGLE_FASHION_CATALOG, ...AFFILIATE_PRODUCTS].map(i => i.image_url),
    ...LANDING_RUNWAY_LOOKS.flatMap(l => l.pieces.map(p => p.image)),
    ...buildWardrobeRailItems(wardrobe).map(i => i.frontImage),
    ...ORBIT_SHOES.map(i => i.image),
  ];
  for (const src of sources.filter(Boolean)) {
    assert.ok(catalogPhoto(src), src);
    assert.doesNotMatch(render(src), /Thiếu ảnh|isolated\/|runway\/rail\//);
  }
  for (const [visual, id] of Object.entries(defaultPhoto)) {
    assert.ok(isStudioPhoto(id));
    assert.match(render(undefined, visual), /<image /);
  }
  for (const bad of ['studio:shop:16', 'studio:evil:1', 'https://example.org/item.png', './fashion-dataset/garment.jpg']) {
    assert.ok(!catalogPhoto(bad));
    assert.doesNotMatch(render(bad, 'polo'), /evil|example.org|garment.jpg/);
  }
  assert.match(render('data:image/jpeg;base64,AA==', 'polo'), /visibility:hidden/);
});

test('shop and lookbook use stable whole-garment illustrations, also when added to the wardrobe', () => {
  const ids = looks.flatMap(l => l.pieces.map(p => piecePhoto(l.id, p.slot)));
  assert.equal(new Set(ids).size, 18);
  for (const id of ids) {
    assert.ok(isStudioPhoto(id));
    assert.doesNotMatch(render(id), /models\/|Thiếu ảnh/);
  }
  assert.equal(products.length, 16);
  const wardrobe = products.map(p => wardrobeEntry(p, 'studio:shop:' + p.tile));
  assert.equal(cleanWardrobe(wardrobe).length, products.length);
  for (const p of wardrobe) assert.match(render(p.image_url, p.visual_type), /<image /);
  assert.equal(catalogPhoto('./fashion-dataset/isolated/shirt_striped_arrow.jpg'), 'studio:shop:0');
  assert.equal(catalogPhoto('./fashion-dataset/isolated/shirt_plum_formal.jpg'), 'studio:shop:2');
});
