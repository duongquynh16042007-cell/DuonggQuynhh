import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createServer } from 'vite';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const vite = await createServer({
  configFile: false, server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
});
after(() => vite.close());
const { looks } = await vite.ssrLoadModule('/src/pages/shopping/looks.ts');
const { productLink, verifiedFor, completeLooks, reviewedListings, cleanWardrobe } =
  await vite.ssrLoadModule('/src/pages/shopping/catalog.ts');
const { createSampleWardrobe } = await vite.ssrLoadModule('/src/data/mockData.ts');

test('each model uses its own three real crop regions and pin positions', () => {
  const ids = new Set();
  const descriptions = [
    [/thun trắng/, /jeans xanh bạc/, /đen mũi kem/],
    [/len nâu đỏ/, /jeans xám/, /đen mũi tròn/],
    [/thun đen/, /jeans xanh nhạt/, /trắng/],
    [/len xám/, /jeans xanh/, /xám phối trắng/],
    [/sweatshirt xám/, /jeans xanh bạc sáng/, /trắng viền đen/],
    [/len xanh rêu/, /nâu ống rộng/, /nâu phối đế đen/],
  ];
  assert.deepEqual(looks.map(l => l.id), [2, 5, 4, 1, 6, 3].map(n => 'look-' + n));
  looks.forEach((look, i) => {
    assert.equal(look.image, './runway/models/' + look.id + '.png');
    const image = readFileSync('public/' + look.image);
    assert.equal(image.readUInt32BE(16), 1080);
    assert.equal(image.readUInt32BE(20), 1920);
    assert.deepEqual(look.pieces.map(p => p.slot), ['top', 'bottom', 'footwear']);
    look.pieces.forEach((p, j) => {
      assert.match(p.name, descriptions[i][j]);
      const [x,y,w] = p.crop;
      assert.ok(w > 0 && x >= 0 && y >= 0 && x+w <= 1080 && y+w <= 1920);
      assert.ok(p.pin[0]*10.8 >= x && p.pin[0]*10.8 <= x+w);
      assert.ok(p.pin[1]*19.2 >= y && p.pin[1]*19.2 <= y+w);
      assert.ok(!ids.has(p.id));
      ids.add(p.id);
    });
  });
  assert.equal(ids.size, 18);
});

test('only allow direct HTTPS item URLs on the right marketplaces', () => {
  assert.equal(productLink('https://shopee.vn/product/80/91')?.productId, '91');
  assert.equal(productLink('https://shopee.vn/ao-i.80.91?variation=1')?.platform, 'Shopee');
  assert.equal(productLink('https://shop.tiktok.com/vn/pdp/ao/1234567890123456789')?.platform, 'TikTok Shop');
  assert.equal(productLink('https://www.tiktok.com/view/product/1234567890123456789')?.productId, '1234567890123456789');
  for (const invalid of ['https://shopee.vn/', 'https://shopee.vn/search?keyword=ao',
    'https://www.tiktok.com/shop', 'https://s.shopee.vn/example', 'https://shopee.vn.example.org/product/2/3',
    'http://shopee.vn/product/2/3', 'https://other@shopee.vn/product/2/3', 'https://example.org', '']) {
    assert.equal(productLink(invalid), null);
  }
});

// Synthetic destinations exist only in this in-memory test, never in the storefront.
function fixtures(look, start) {
  return look.pieces.map((p, j) => ({
    pieceId: p.id, url: 'https://shopee.vn/product/99/' + (start + j), platform: 'Shopee',
    productId: String(start + j), variant: p.name, evidence: 'fixture', checkedOn: '2026-12-27',
  }));
}
test('zero, one and several outfits, with no mixing of sellers or IDs during navigation', () => {
  const first = fixtures(looks[0], 100);
  const second = fixtures(looks[1], 200);
  assert.equal(completeLooks(looks, []).length, 0);
  assert.deepEqual(completeLooks(looks, first), [looks[0]]);
  assert.deepEqual(completeLooks(looks, [...second, ...first]), looks.slice(0, 2));
  for (const p of looks[0].pieces) assert.equal(verifiedFor(p, second).length, 0);
  assert.equal(completeLooks(looks, [...first.slice(0, 2), second[2]]).length, 0);
  for (const edit of [{ productId: '111' }, { platform: 'TikTok Shop' }, { evidence: '' }, { variant: '' },
    { url: first[1].url, productId: first[1].productId }]) {
    assert.equal(completeLooks(looks, [{ ...first[0], ...edit }, ...first.slice(1)]).length, 0);
  }
  assert.deepEqual(completeLooks([{ ...looks[0], image: looks[1].image }], first), []);
  assert.ok(reviewedListings.every(l => looks.some(look => look.pieces.some(p => verifiedFor(p, [l]).length))));
});

test('mixed and unknown wardrobe sources do not contaminate shopping data', () => {
  const all = createSampleWardrobe('qa');
  const before = JSON.stringify(all);
  const clean = cleanWardrobe(all);
  assert.equal(clean.length, 5);
  assert.ok(clean.every(item => item.image_url.startsWith('./runway/rail/')));
  assert.equal(JSON.stringify(all), before);
  for (const change of [{ dataset_id: '1' }, { name: 'Kaggle' }, { style_name: 'Kaggle' },
    { image_url: './fashion-dataset/isolated/item.jpg' }, { image_url: './unverified/image.png' }]) {
    assert.equal(cleanWardrobe([{...clean[0], ...change}]).length, 0);
  }
  for (const name of ['ShoppingPage.tsx', 'shopping/looks.ts', 'shopping/ShoppingRunway.tsx', 'shopping/PieceDetails.tsx']) {
    const text = readFileSync('src/pages/' + name, 'utf8');
    assert.doesNotMatch(text, /mockData|AFFILIATE_PRODUCTS|ORBIT_SHOES|OrbitShowcase|LANDING_RUNWAY_LOOKS|fashion-dataset|outfitsToRunwayLooks/i);
  }
});

test('render three distinct purchases in a single verified look, no unverified purchases in review', async () => {
  const { ShoppingRunway } = await vite.ssrLoadModule('/src/pages/shopping/ShoppingRunway.tsx');
  const links = fixtures(looks[0], 300);
  function render(collection, review, listings) {
    return renderToStaticMarkup(createElement(ShoppingRunway, {
      looks: collection, listings, review, onBroken: () => {},
    }));
  }
  const html = render([looks[0]], false, links);
  assert.equal(html.match(/target="_blank"/g)?.length, 3);
  assert.equal(html.match(/rel="noopener noreferrer"/g)?.length, 3);
  for (const entry of links) assert.ok(html.includes('href="' + entry.url + '"'));
  assert.doesNotMatch(html, /Bộ tiếp theo|Bộ trước|Lưu nháp|Gắn link|Vòng 3D/);
  const preview = render(looks, true, []);
  assert.doesNotMatch(preview, /<a |fashion-dataset|kaggle|Oxford|Giày Da Nâu/i);
  assert.match(preview, /Vòng 3D/);
  assert.equal(preview.match(/Gắn link Shopee hoặc TikTok Shop cho/g)?.length, 3);
});

test('shopping ring displays five looks with matching steps and no diagonal view switch', async () => {
  const { ShoppingRunway } = await vite.ssrLoadModule('/src/pages/shopping/ShoppingRunway.tsx');
  for (const review of [true, false]) {
    const html = renderToStaticMarkup(createElement(ShoppingRunway, {
      looks, review, listings: [], onBroken() {},
    }));
    assert.equal((html.match(/aria-label="Bộ 0\d · /g) ?? []).length, 5);
    assert.equal((html.match(/aria-label="Ghim /g) ?? []).length, 3);
    assert.deepEqual([...html.matchAll(/data-side="(-?\d+)"/g)].map(m => Number(m[1])), [0,1,2,-2,-1]);
    assert.doesNotMatch(html, />Sàn diễn<|Bộ 06 ·|<a /);
    assert.match(html, />Vòng 3D</);
    if (!review) assert.doesNotMatch(html, /Gắn link/);
    for (const item of looks.slice(0, 5)) assert.ok(html.includes(item.image));
    assert.ok(!html.includes(looks[5].image));
  }
  assert.equal(looks.length, 6);
});
