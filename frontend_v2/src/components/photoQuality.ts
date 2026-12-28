import type { Silhouette } from '../engine/productRecognition';
import type { Category } from '../types/smartOutfit';

const framing = 'Chụp trọn một món, chừa nền trống quanh cả bốn cạnh.';
const background = 'Dùng nền trơn tương phản với món đồ và ánh sáng đều.';
const shapeError = {
  top: 'Trải phẳng áo, để lộ cả hai tay áo, cổ và gấu áo.',
  bottom: 'Đặt quần thẳng, tách nhẹ hai ống và chụp đủ từ cạp đến gấu.',
  footwear: 'Chụp một chiếc giày từ bên cạnh để thấy cả gót, đế và mũi.',
};

// Conservative local screen for isolated product photos, not a fabric classifier.
// Work on a small uniform scale, keeping the original aspect ratio.
export function checkPhoto(source: HTMLCanvasElement | HTMLImageElement, category?: Category, onShape?: (shape: Silhouette) => void) {
  const w = source instanceof HTMLImageElement ? source.naturalWidth : source.width;
  const h = source instanceof HTMLImageElement ? source.naturalHeight : source.height;
  if (Math.min(w, h) < 96 || Math.max(w, h) / Math.min(w, h) > 4) return framing;
  const sample = document.createElement('canvas');
  const scale = Math.min(1, 192 / Math.max(w, h));
  sample.width = Math.round(w * scale);
  sample.height = Math.round(h * scale);
  const ctx = sample.getContext('2d');
  if (!ctx) return 'Không kiểm tra được ảnh. Vui lòng thử lại.';
  ctx.fillStyle = 'white';
  ctx.fillRect(0, 0, sample.width, sample.height);
  ctx.drawImage(source, 0, 0, sample.width, sample.height);
  return qualityError(ctx.getImageData(0, 0, sample.width, sample.height), category, onShape);
}

export function qualityError({ data, width: w, height: h }: Pick<ImageData, 'data' | 'width' | 'height'>, category?: Category, onShape?: (shape: Silhouette) => void) {
  const rim: number[] = [];
  for (let x = 0; x < w; x++) rim.push(x, (h - 1) * w + x);
  for (let y = 1; y < h - 1; y++) rim.push(y * w, y * w + w - 1);
  const bg = [0, 1, 2].map(c => rim.map(i => data[4 * i + c]).sort((a, b) => a - b)[rim.length >> 1]);
  const mask = new Uint8Array(w * h);
  const light = new Float32Array(w * h);
  for (let i = 0; i < mask.length; i++) {
    const r = data[4 * i], g = data[4 * i + 1], b = data[4 * i + 2];
    light[i] = .3 * r + .59 * g + .11 * b;
    mask[i] = Number(Math.max(Math.abs(r - bg[0]), Math.abs(g - bg[1]), Math.abs(b - bg[2])) > 14);
  }
  if (rim.filter(i => mask[i]).length > rim.length * .2) return background;
  if (rim.some(i => mask[i] && (mask[i + w] || mask[i - w] ||
    (i % w !== w - 1 && mask[i + 1]) || (i % w !== 0 && mask[i - 1])))) return framing;

  // Ignore isolated compression specks. Multiple large disconnected regions
  // usually mean a collage, more than one item or a busy backdrop.
  const seen = new Uint8Array(mask.length);
  let largest: number[] = [];
  let total = 0;
  for (let i = 0; i < mask.length; i++) {
    if (!mask[i] || seen[i]) continue;
    const group = [i];
    seen[i] = 1;
    for (let j = 0; j < group.length; j++) {
      const p = group[j];
      for (const next of [p - 1, p + 1, p - w, p + w]) {
        if ((p % w === 0 && next === p - 1) || (p % w === w - 1 && next === p + 1)) continue;
        if (mask[next] && !seen[next]) {
          seen[next] = 1;
          group.push(next);
        }
      }
    }
    total += group.length;
    if (group.length > largest.length) largest = group;
  }
  if (largest.length < w * h * .075) return 'Đưa món đồ gần hơn và chọn nền có màu tương phản.';
  if (largest.length < total * .91) return 'Chỉ chụp một món đồ trên nền trơn, không để vật khác trong khung.';

  let x0 = w, y0 = h, x1 = 0, y1 = 0;
  const counts = new Uint16Array(h);
  for (const p of largest) {
    const x = p % w, y = Math.floor(p / w);
    x0 = Math.min(x0, x); x1 = Math.max(x1, x);
    y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    counts[y]++;
  }
  if (Math.min(x0, y0, w - x1 - 1, h - y1 - 1) < 2) return framing;
  const width = x1 - x0 + 1, height = y1 - y0 + 1;
  const ratio = width / height;
  const fill = largest.length / (width * height);

  // A pair of trousers has a persistent gap between the two legs. A shirt
  // needs a sleeve outline, rather than the rectangular shape of a folded shirt.
  let split = 0, sleeves = 0;
  for (let y = y0; y <= y1; y++) {
    let left = 0, right = 0, gap = 0, maxGap = 0;
    for (let x = 0; x < width; x++) {
      if (mask[y * w + x0 + x]) {
        if (x < width * .45) left++;
        if (x > width * .55) right++;
        gap = 0;
      } else if (x > width * .3 && x < width * .7) {
        // Look for the gap anywhere between the legs. It may be off-centre,
        // especially with wide trousers photographed at a slight angle.
        maxGap = Math.max(maxGap, ++gap);
      }
    }
    if (y > y0 + height * .55 && Math.min(left, right) > width * .09 && maxGap >= Math.max(2, width * .025)) split++;
    if (counts[y] > width * .79 && y < y0 + height * .55) sleeves++;
  }
  const bottom = ratio < .93 && split >= height * .075;
  if (!bottom && fill > .81) return 'Ảnh giống đồ đang gấp. Hãy trải phẳng và chụp lại toàn bộ món đồ.';
  const shoe = ratio > 1.22 && fill < .81 && counts[y0 + Math.floor(height * .75)] > width * .54;
  const top = ratio >= .72 && ratio <= 1.55 && !bottom && fill < .81 &&
    (sleeves > height * .06 || (ratio > .84 && fill > .39));
  const shape = { top, bottom, footwear: shoe };
  if (category && !shape[category]) return shapeError[category] + ' Kiểm tra lại loại trang phục đã chọn.';
  if (!category && !top && !bottom && !shoe) return framing;

  // A very soft outline has almost no sharp transitions even after resampling.
  let edges = 0;
  for (const p of largest) {
    if (Math.abs(light[p] - light[p - 1]) > 20 || Math.abs(light[p] - light[p - w]) > 20 ||
        Math.abs(light[p] - light[p + 1]) > 20 || Math.abs(light[p] - light[p + w]) > 20) edges++;
  }
  if (edges < (width + height) * .2) return 'Ảnh thiếu nét. Hãy lấy nét vào món đồ và giữ máy ổn định.';

  // Look for repeated light/dark ridges inside the fabric, excluding hems
  // and the silhouette. A single seam is not sufficient to reject a photo.
  if (category !== 'footwear' && !shoe) {
    let creases = 0, samples = 0;
    for (const p of largest) {
      const x = p % w, y = Math.floor(p / w);
      if (x < x0 + 4 || x > x1 - 4 || y < y0 + height * .22 || y > y1 - 4) continue;
      if (!mask[p - 3] || !mask[p + 3] || !mask[p - 3 * w] || !mask[p + 3 * w]) continue;
      samples++;
      const ridge = (d: number) => Math.abs(light[p - d] + light[p + d] - 2 * light[p]);
      if (ridge(3) > 36 && ridge(3 * w) > 36) creases++;
    }
    if (creases > samples * .085) return 'Bề mặt có nhiều nếp hoặc vùng tối. Hãy làm phẳng đồ và chụp lại dưới ánh sáng đều.';
  }
  onShape?.({ ...shape, aspect: ratio, sleeveFraction: sleeves / height });
  return null;
}
