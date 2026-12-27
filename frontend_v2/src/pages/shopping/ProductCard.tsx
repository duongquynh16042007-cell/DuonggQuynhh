import { useState } from 'react';
import { Check, ExternalLink, Plus, Star, Tag } from 'lucide-react';
import { useAppStore } from '../../context/AppStore';
import { wardrobeEntry, type Product } from './products';
import { ProductImage } from '../../components/ProductImage';

const money = (amount: number) => amount.toLocaleString('vi-VN') + 'đ';

export function ProductCard({ product, added }: { product: Product; added: boolean }) {
  const { addWardrobeItem } = useAppStore();
  const photo = 'studio:shop:' + product.tile;
  const [error, setError] = useState(false);

  function add() {
    if (added) return;
    try {
      addWardrobeItem(wardrobeEntry(product, photo));
      setError(false);
    } catch {
      setError(true);
    }
  }

  return (
    <article className="group relative flex min-w-0 flex-col overflow-hidden rounded-[26px] border border-line bg-white shadow-xs transition-colors hover:border-[#e5a2bd]">
      <div className="relative bg-[#fff5f9] p-4">
        <div className="flex h-48 items-center justify-center overflow-hidden rounded-2xl border border-[#f8dce7] bg-white">
          <ProductImage src={photo} alt={'Minh họa ' + product.name} visualType={product.visual}
            className="pointer-events-none size-44 max-w-full select-none" />
        </div>
        <span className="absolute left-3 top-3 rounded-full border border-line bg-white px-2.5 py-1 text-[11px] font-bold text-brand-deep">
          {product.badge}
        </span>
        <span className="absolute right-3 top-3 rounded-full bg-[#ba3f6d] px-2.5 py-1 text-[11px] font-bold text-white">
          {product.platform}
        </span>
        <span className="absolute bottom-2.5 left-3 rounded-full border border-line bg-white px-2 py-1 text-[10px] text-muted">Ảnh minh họa</span>
        <span aria-hidden="true" className="absolute bottom-2.5 right-3 inline-flex items-center gap-1 rounded-full bg-white px-2 py-1 text-xs font-semibold text-brand-deep shadow-xs transition-opacity sm:opacity-0 sm:group-hover:opacity-100">
          Mở trang mua <ExternalLink size={12} />
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-xs font-semibold">
          <span className="text-muted">{product.brand}</span>
          <span className="inline-flex shrink-0 items-center gap-1 text-brand-deep" aria-label={'Đánh giá shop ' + product.shopRating + ' trên 5'}>
            <Star size={13} fill="currentColor" aria-hidden /> Shop {product.shopRating.toLocaleString('vi-VN')}
          </span>
        </div>
        <h3 className="mt-1.5 text-base font-bold leading-snug text-ink">{product.name}</h3>
        <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <span className="font-mono-num text-lg font-bold text-[#b53969]">
            {product.from && 'Từ '}{money(product.price)}
          </span>
          {product.originalPrice && <del className="text-xs text-muted">{money(product.originalPrice)}</del>}
        </div>
        <p className="mb-4 mt-1.5 text-sm leading-relaxed text-muted">{product.description}</p>
        <div className="mt-auto flex items-start gap-1.5 border-t border-line pt-3 text-xs font-semibold leading-5 text-brand-deep">
          <Tag className="mt-0.5 shrink-0" size={15} aria-hidden /> Phối cùng {product.pair.toLocaleLowerCase('vi-VN')}
        </div>
        <div className="mt-2.5 flex gap-2">
          <a href={product.url} target="_blank" rel="noopener noreferrer"
            aria-label={'Mua trên ' + product.platform + ' – ' + product.name}
            className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-linear-to-r from-[#c34173] to-[#ae335f] px-2 py-2 text-sm font-bold text-white transition-colors hover:to-[#95294f] after:absolute after:inset-0 after:rounded-[26px]">
            Mua trên {product.platform} <ExternalLink size={14} aria-hidden />
          </a>
          <button type="button" disabled={added} onClick={add}
            aria-label={(added ? 'Đã thêm ' : 'Thêm thử ') + product.name + ' vào tủ đồ'}
            title={added ? 'Đã thêm vào tủ đồ' : 'Thêm thử vào tủ đồ'}
            className="relative z-10 inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-line bg-[#fff7fa] text-ink hover:border-brand disabled:text-brand-deep">
            {added ? <Check size={18} /> : <Plus size={18} />}
          </button>
        </div>
        {error && <p role="alert" className="mt-2 text-sm text-brand-deep">Chưa thêm được ảnh. Hãy thử lại.</p>}
      </div>
    </article>
  );
}
