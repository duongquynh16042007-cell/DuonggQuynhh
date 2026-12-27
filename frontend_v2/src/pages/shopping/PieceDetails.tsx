import { useState } from 'react';
import { Check, ExternalLink, Link2, Plus } from 'lucide-react';
import { useAppStore } from '../../context/AppStore';
import { cleanWardrobe, productLink, type Listing } from './catalog';
import { type Look, type Piece } from './looks';

import { ProductImage } from '../../components/ProductImage';
import { piecePhoto } from '../../data/productPhotos';

export function PiecePhoto({ look, piece }: { look: Look; piece: Piece }) {
  return <ProductImage src={piecePhoto(look.id, piece.slot)} visualType={piece.visual}
    alt={piece.name} className="block size-full bg-white p-1.5" />;
}

export function ShopLinks({ piece, links }: { piece: Piece; links: Listing[] }) {
  return <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
    {links.map(link => (
      <div key={link.url} className="min-w-0 text-xs">
        <div className="break-words text-muted">{link.variant}
          {link.priceVnd != null && ' · ' + link.priceVnd.toLocaleString('vi-VN') + 'đ'}
        </div>
        <a href={link.url} target="_blank" rel={link.affiliate ? 'noopener noreferrer sponsored' : 'noopener noreferrer'}
          aria-label={'Xem ' + piece.name + ' trên ' + link.platform}
          className="inline-flex min-h-8 items-center gap-1 font-semibold text-brand-deep underline underline-offset-4">
          Xem trên {link.platform} <ExternalLink size={13} />
        </a>
        {link.affiliate && <span className="block text-muted">Liên kết tiếp thị</span>}
      </div>
    ))}
  </div>;
}

// Preview links stay in this tab, scoped to one user and one exact garment.
// Validating the URL shape alone does not qualify a listing for the public shop.
export function LinkDraft({ piece }: { piece: Piece }) {
  const { user } = useAppStore();
  const key = 'shopping-review:' + user?.participant_id + ':' + piece.id;
  const [draft, setDraft] = useState(() => {
    try { return productLink(sessionStorage.getItem(key) || ''); } catch { return null; }
  });
  const [value, setValue] = useState(draft?.url || '');
  const [error, setError] = useState('');
  return <form noValidate className="mt-2 space-y-2" onSubmit={e => {
    e.preventDefault();
    const link = productLink(value);
    if (!link) {
      setError('Dùng link HTTPS đến trang sản phẩm Shopee hoặc TikTok Shop, không dùng link tìm kiếm hay rút gọn.');
      return;
    }
    try {
      sessionStorage.setItem(key, link.url);
      setDraft(link);
      setValue(link.url);
      setError('');
    } catch { setError('Trình duyệt không thể lưu bản nháp trong thẻ này.'); }
  }}>
    <label className="block text-xs font-semibold text-ink" htmlFor={'url-' + piece.id}>Link Shopee hoặc TikTok Shop</label>
    <div className="flex gap-2">
      <input id={'url-' + piece.id} type="url" placeholder="https://…" value={value}
        autoComplete="off" aria-invalid={!!error}
        onChange={e => { setValue(e.target.value); setError(''); }}
        className="min-w-0 flex-1 rounded-xl border border-line bg-white px-2.5 py-2 text-sm" />
      <button type="submit" className="cursor-pointer rounded-xl bg-brand-deep px-3 text-xs font-semibold text-white">Lưu nháp</button>
    </div>
    {error && <p role="alert" className="text-xs text-brand-deep">{error}</p>}
    {draft && draft.url === value && <div role="status" className="flex flex-wrap items-center justify-between gap-2 text-xs">
      <a className="inline-flex items-center gap-1 font-semibold text-brand-deep underline underline-offset-4"
        href={draft.url} target="_blank" rel="noopener noreferrer" aria-label={'Đối chiếu ' + piece.name + ' trên ' + draft.platform}>
        Đối chiếu trên {draft.platform} <ExternalLink size={12} />
      </a>
      <button type="button" className="min-h-7 cursor-pointer text-muted" onClick={() => {
        try { sessionStorage.removeItem(key); setDraft(null); setValue(''); }
        catch { setError('Không thể gỡ link trong thẻ này.'); }
      }}>Gỡ link</button>
    </div>}
    <p className="flex items-start gap-1.5 text-[11px] leading-4 text-muted">
      <Link2 size={14} className="mt-px shrink-0" />Bản nháp chỉ lưu trong thẻ này để đối chiếu sản phẩm.
    </p>
  </form>;
}

export function AddPiece({ look, piece, links }: { look: Look; piece: Piece; links: Listing[] }) {
  const { addWardrobeItem, wardrobe } = useAppStore();
  const sizes = [...new Set(links.flatMap(l => l.sizes || []))];
  const [size, setSize] = useState('');
  const [error, setError] = useState(false);
  const added = cleanWardrobe(wardrobe).some(i => i.name === piece.name && (i.size || '') === size);

  function add() {
    if (added || (sizes.length && !size)) return;
    setError(false);
    try {
      addWardrobeItem({
        name: piece.name, category: piece.slot, style_name: piece.description, visual_type: piece.visual,
        image_url: piecePhoto(look.id, piece.slot), swatch_hex: piece.swatch, color_group: piece.color,
        formality: 'unknown', warmth: 'unknown', rain_suitability: 'unknown', size: size || undefined,
        style_tags: look.styles, available: true, last_worn_at: null,
      });
    } catch { setError(true); }
  }
  return <div className="mt-3">
    {!!sizes.length && <select aria-label={'Chọn cỡ ' + piece.name} value={size}
      onChange={e => setSize(e.target.value)} className="mb-2 w-full rounded-lg border border-line bg-white p-2 text-sm">
      <option value="">Chọn cỡ</option>
      {sizes.map(s => <option key={s}>{s}</option>)}
    </select>}
    <button type="button" disabled={added || (!!sizes.length && !size)} onClick={add}
      aria-label={(added ? 'Đã thêm ' : 'Thêm thử ') + piece.name + (size ? ', cỡ ' + size : '') + ' vào tủ đồ'}
      className="flex min-h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#502137] px-3 py-2 text-xs font-semibold text-white">
      {added ? <Check size={15} /> : <Plus size={15} />}
      {added ? 'Đã thêm vào tủ đồ' : 'Thêm thử vào tủ đồ'}
    </button>
    {error && <p role="alert" className="mt-2 text-xs text-brand-deep">Chưa thêm được ảnh. Hãy thử lại.</p>}
  </div>;
}
