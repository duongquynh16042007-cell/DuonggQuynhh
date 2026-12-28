// Optional offline research check on an authorized JSONL export.
// Each line is a single item with name/title, semantic_category and an optional local
// silhouette from the same photo analysis. Never copy the export into public/.
import { createInterface } from 'node:readline';
import { createReadStream } from 'node:fs';
import { createServer } from 'vite';

if (!process.argv[2]) throw new Error('Supply an authorized, local item JSONL file.');
const vite = await createServer({
  configFile: false, server: { middlewareMode: true, watch: null, hmr: false }, optimizeDeps: { noDiscovery: true },
});
try {
  const { recognizeProduct, recognizeTitle, slotForType } = await vite.ssrLoadModule('/src/engine/productRecognition.ts');
  const report = { skipped: 0, evaluated: 0, byCategory: {} };
  for await (const line of createInterface({ input: createReadStream(process.argv[2]), crlfDelay: Infinity })) {
    if (!line.trim()) continue;
    const item = JSON.parse(line);
    const expected = slotForType(String(item.semantic_category ?? ''));
    const title = String(item.title ?? item.name ?? '');
    if (!expected || (!title && !item.silhouette)) { report.skipped++; continue; }
    // With no user-provided silhouette, evaluate title-only recognition and
    // abstain if no supported word matches. Never use the true label as input.
    const guess = item.silhouette ? recognizeProduct(item.silhouette, title) : recognizeTitle(title);
    const actual = guess?.category ?? 'unknown';
    const group = report.byCategory[expected] ??= { top: 0, bottom: 0, footwear: 0, unknown: 0 };
    group[actual]++;
    report.evaluated++;
  }
  console.log(JSON.stringify(report));
} finally {
  await vite.close();
}
