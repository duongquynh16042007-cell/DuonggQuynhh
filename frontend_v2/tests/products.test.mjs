import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createServer } from 'vite';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const vite = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
  plugins: [{
    name: 'shopping-fixture',
    enforce: 'pre',
    resolveId(id) {
      if (id.endsWith('/context/AppStore')) return 'virtual:shopping-store';
    },
    load(id) {
      if (id === 'virtual:shopping-store') {
        return "export const store = { user: { gender: 'male' }, wardrobe: [] }; export const useAppStore = () => store;";
      }
    },
  }],
});
after(() => vite.close());
const { productLink, cleanWardrobe } = await vite.ssrLoadModule('/src/pages/shopping/catalog.ts');
const { products, filterProducts, inWardrobe, wardrobeEntry } = await vite.ssrLoadModule('/src/pages/shopping/products.ts');
const { ShoppingPage } = await vite.ssrLoadModule('/src/pages/ShoppingPage.tsx');
const { store } = await vite.ssrLoadModule('virtual:shopping-store');
const { createSampleWardrobe } = await vite.ssrLoadModule('/src/data/mockData.ts');

test('distinct direct product links, prices and matching illustration tiles', () => {
  const sheet = readFileSync('src/pages/shopping/products.png');
  assert.equal(sheet.readUInt32BE(16), sheet.readUInt32BE(20));
  assert.ok(sheet.readUInt32BE(16) >= 1024);
  assert.ok(products.length >= 10);
  for (const field of ['name', 'productId', 'tile']) {
    assert.equal(new Set(products.map(p => p[field])).size, products.length);
  }
  for (const p of products) {
    const link = productLink(p.url);
    assert.equal(link?.platform, p.platform);
    assert.equal(link?.productId, p.productId);
    assert.match(p.url, /^https:\/\/shopee\.vn\/product\/\d+\/\d+$/);
    assert.ok(p.tile >= 0 && p.tile < 16 && Number.isInteger(p.tile));
    assert.ok(p.price > 0 && p.shopRating > 0 && p.shopRating <= 5);
    if (p.originalPrice) assert.ok(p.originalPrice > p.price);
    assert.doesNotMatch(JSON.stringify(p), /kaggle|fashion-dataset/i);
  }
});

test('default filters have ten or more options, combined filters preserve tile and URL, reset returns all', () => {
  for (const gender of ['male', 'female', 'all']) {
    const visible = filterProducts('all', gender, 'all');
    assert.ok(visible.length >= 10);
    assert.ok(visible.every(p => gender === 'all' || p.gender === gender || p.gender === 'unisex'));
  }
  const smart = filterProducts('Shopee', 'male', 'cong_so');
  assert.ok(smart.length && smart.length < products.length);
  assert.ok(smart.every(p => p.platform === 'Shopee' && p.gender !== 'female' && p.styles.includes('cong_so') && products.includes(p)));
  assert.deepEqual(filterProducts('TikTok Shop', 'female', 'the_thao'), []);
  assert.deepEqual(filterProducts('all', 'all', 'all'), products);
});

test('shopping page renders one safe buy link per card even without approved runway outfits', () => {
  store.wardrobe = createSampleWardrobe('qa');
  const html = renderToStaticMarkup(createElement(ShoppingPage));
  const visible = filterProducts('all', 'male', 'all');
  assert.equal(html.match(/<article /g)?.length, visible.length);
  assert.equal(html.match(/target="_blank" rel="noopener noreferrer"/g)?.length, visible.length);
  assert.equal(html.match(/Ảnh minh họa/g)?.length, visible.length);
  assert.doesNotMatch(html, /kaggle|fashion-dataset/i);
  for (const p of visible) assert.ok(html.includes('href="' + p.url + '"'));
});

test('each add operation supplies one wardrobe image and the matching plus button becomes disabled', () => {
  const photo = 'data:image/jpeg;base64,Zm9v';
  const wardrobe = [];
  for (const p of products) {
    assert.equal(inWardrobe(p, wardrobe), false);
    const entry = wardrobeEntry(p, photo);
    assert.equal(entry.name, p.name);
    assert.equal(entry.image_url, photo);
    assert.equal(entry.category, p.category);
    wardrobe.push(entry);
    assert.equal(inWardrobe(p, cleanWardrobe(wardrobe)), true);
  }
  store.wardrobe = wardrobe;
  store.user.gender = 'female';
  const html = renderToStaticMarkup(createElement(ShoppingPage));
  for (const p of filterProducts('all', 'female', 'all')) {
    assert.ok(html.includes('disabled="" aria-label="Đã thêm ' + p.name + ' vào tủ đồ"'));
  }
});
