// For an authorized local research copy only. Read the official metadata
// directly from outside the website. --preview makes an isolated local build.
import { readFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { createServer, build } from 'vite';

const input = process.argv[2];
if (!input) throw new Error('Expected a local polyvore_item_metadata.json file or its directory.');
const path = resolve(input.endsWith('.json') ? input : join(input, 'polyvore_item_metadata.json'));
const rows = JSON.parse((await readFile(path, 'utf8')).replace(/^\uFEFF/, ''));
if (!rows || typeof rows !== 'object') throw new Error('Invalid metadata format.');
const vite = await createServer({
  configFile: false, server: { middlewareMode: true, watch: null, hmr: false }, optimizeDeps: { noDiscovery: true },
});
let model;
try {
  const { slotForType, categories, emptyEvidence, featureIds, recognizeTitle } =
    await vite.ssrLoadModule('/src/engine/productRecognition.ts');
  const train = emptyEvidence();
  const report = { training: 0, holdout: 0, skipped: 0, recognized: 0, correct: 0, usefulFeatures: 0 };
  function scan(visit) {
    let sample = 0;
    for (const id in rows) {
      if (!Object.hasOwn(rows, id)) continue;
      const item = rows[id];
      const slot = slotForType(String(item?.semantic_category ?? ''));
      const title = [item?.title, item?.name, item?.url_name, item?.description]
        .find(v => typeof v === 'string' && v.trim());
      if (!slot || !title) { if (!model) report.skipped++; continue; }
      visit(slot, title, sample++ % 5 === 4);
    }
  }
  function collect(values, slot, title) {
    const col = categories.indexOf(slot);
    for (const feature of featureIds(title)) values[feature][col]++;
  }
  scan((slot, title, holdout) => {
    if (!holdout) { collect(train, slot, title); report.training++; }
  });
  if (!report.training) throw new Error('No supported garment metadata found.');
  model = train.map(row => [...row]);
  scan((slot, title, holdout) => {
    if (!holdout) return;
    const prediction = recognizeTitle(title, undefined, train);
    report.holdout++;
    if (prediction) report.recognized++;
    if (prediction?.category === slot) report.correct++;
    collect(model, slot, title);
  });
  // Exclude rare words, and retain only predefined numeric feature counts.
  model = model.map(row => row[0] + row[1] + row[2] >= 5 ? row : [0, 0, 0]);
  report.usefulFeatures = model.filter(row => row.some(Boolean)).length;
  console.log(JSON.stringify(report));
} finally {
  await vite.close();
}

if (process.argv.includes('--preview')) {
  if (!model.some(row => row.some(Boolean))) throw new Error('Not enough data for recognition.');
  await build({
    mode: 'shopping-preview', logLevel: 'warn',
    define: { __GARMENT_EVIDENCE__: JSON.stringify(model) },
    build: { outDir: 'node_modules/.smart-polyvore-review' },
  });
}
