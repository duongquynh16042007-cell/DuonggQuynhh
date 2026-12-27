import type { Category, ColorGroup, GarmentVisualType, Gender, StyleTag, WardrobeItem } from '../../types/smartOutfit';
import { productLink, type Platform } from './catalog';

type Suggestion = {
  url: string;
  tile: number;
  name: string;
  brand: string;
  price: number;
  originalPrice?: number;
  shopRating: number;
  from?: boolean;
  gender: Gender | 'unisex';
  category: Category;
  visual: GarmentVisualType;
  color: ColorGroup;
  swatch: string;
  styles: StyleTag[];
  badge: string;
  description: string;
  pair: string;
};

// Independent recommendations, never evidence of an exact match for a runway look.
// Price and seller score are snapshots from the linked shop pages. Tile IDs are
// stable positions in products.png, independent of listing order and filters.
const listings: Suggestion[] = [
  {
    url: 'https://shopee.vn/product/720326430/43184358389', tile: 0,
    name: 'Sơ mi trắng sọc xanh 1T6898', brand: 'Việt Tiến', shopRating: 4.9,
    price: 635000, gender: 'male', category: 'top', visual: 'oxford_shirt',
    color: 'blue', swatch: '#d3e1ee', styles: ['cong_so', 'trang_trong'],
    badge: 'Thuyết trình', description: 'Sọc mảnh tạo điểm nhấn vừa đủ khi mặc dưới blazer trơn.',
    pair: 'Quần tây đen và loafer nâu',
  },
  {
    url: 'https://shopee.vn/product/1470386209/45559441837', tile: 1,
    name: 'Loafer da nâu AV20-2-NS', brand: 'LUX-M', shopRating: 4.7,
    price: 1900000, gender: 'male', category: 'footwear', visual: 'loafers',
    color: 'other', swatch: '#8c4a28', styles: ['trang_trong', 'cong_so'],
    badge: 'Lịch sự', description: 'Chọn thắt lưng cùng tông với giày để bộ đồ công sở hài hòa hơn.',
    pair: 'Sơ mi trắng và quần tây xám',
  },
  {
    url: 'https://shopee.vn/product/28692628/661417380', tile: 2,
    name: 'Sơ mi đỏ đô dài tay', brand: 'BIGSOP', shopRating: 4.7,
    price: 99900, originalPrice: 150000, gender: 'male', category: 'top', visual: 'oxford_shirt',
    color: 'other', swatch: '#6c2436', styles: ['cong_so', 'toi_gian'],
    badge: 'Smart Casual', description: 'Giữ phụ kiện đơn giản để sắc đỏ đô làm điểm nhấn cho buổi hẹn.',
    pair: 'Quần màu kem và giày da',
  },
  {
    url: 'https://shopee.vn/product/609084935/18557478206', tile: 3,
    name: 'Quần tây đen ống đứng', brand: 'Amazing', shopRating: 4.9,
    price: 319000, from: true, gender: 'male', category: 'bottom', visual: 'trousers',
    color: 'black', swatch: '#242325', styles: ['cong_so', 'trang_trong'],
    badge: 'Công sở', description: 'Sơ vin gọn và chọn gấu quần vừa chạm mặt giày khi đi phỏng vấn.',
    pair: 'Sơ mi sọc và giày da nâu',
  },
  {
    url: 'https://shopee.vn/product/1129848145/51519650735', tile: 4,
    name: 'Jeans xanh ống suông rộng', brand: 'JEANISTA.STU', shopRating: 4.8,
    price: 179500, originalPrice: 359000, gender: 'unisex', category: 'bottom', visual: 'jeans',
    color: 'blue', swatch: '#577791', styles: ['duong_pho', 'hoc_duong'],
    badge: 'Đường phố', description: 'Xắn nhẹ gấu quần để lộ cổ giày và tạo nét thoải mái cho ngày đi chơi.',
    pair: 'Áo thun trắng và giày vải đen',
  },
  {
    url: 'https://shopee.vn/product/1601051302/41422408092', tile: 5,
    name: 'Hoodie nỉ bông xám tiêu', brand: 'Zencool', shopRating: 4.8,
    price: 584000, gender: 'unisex', category: 'top', visual: 'sweater',
    color: 'gray', swatch: '#acaba9', styles: ['hoc_duong', 'duong_pho'],
    badge: 'Đi học', description: 'Mặc thêm áo thun trắng bên trong, để lộ một chút gấu áo dưới lớp nỉ.',
    pair: 'Jeans xanh và sneaker trắng',
  },
  {
    url: 'https://shopee.vn/product/1828878806/50568726365', tile: 6,
    name: 'Sneaker trắng đế cao WS005', brand: 'SOLE', shopRating: 4.7,
    price: 179000, originalPrice: 300000, gender: 'unisex', category: 'footwear', visual: 'sneakers',
    color: 'white', swatch: '#eeeee9', styles: ['the_thao', 'hoc_duong'],
    badge: 'Năng động', description: 'Đế trắng dày cân đối với quần ống rộng cho ngày dạo phố.',
    pair: 'Áo polo và quần kaki kem',
  },
  {
    url: 'https://shopee.vn/product/81075907/1727969713', tile: 7,
    name: 'Áo thun đen tay lỡ dáng rộng', brand: '2N Unisex', shopRating: 4.9,
    price: 89000, gender: 'unisex', category: 'top', visual: 'tshirt',
    color: 'black', swatch: '#202022', styles: ['toi_gian', 'duong_pho'],
    badge: 'Tối giản', description: 'Đổi sang quần sáng màu để tạo tương phản với áo thun đen trơn.',
    pair: 'Kaki màu kem và giày trắng',
  },
  {
    url: 'https://shopee.vn/product/391238970/7982722766', tile: 8,
    name: 'Quần kaki kem lưng thun', brand: 'GIDI', shopRating: 4.9,
    price: 139000, originalPrice: 220000, gender: 'unisex', category: 'bottom', visual: 'chinos',
    color: 'other', swatch: '#e5d3b5', styles: ['toi_gian', 'hoc_duong'],
    badge: 'Hằng ngày', description: 'Ống suông rộng hợp với áo có độ dài vừa chạm hông.',
    pair: 'Polo xanh navy và giày vải',
  },
  {
    url: 'https://shopee.vn/product/151338284/50608046215', tile: 9,
    name: 'Giày vải cổ thấp E12 Black Line', brand: 'DINCOX', shopRating: 4.9,
    price: 489000, originalPrice: 530000, gender: 'unisex', category: 'footwear', visual: 'sneakers',
    color: 'black', swatch: '#252525', styles: ['hoc_duong', 'duong_pho'],
    badge: 'Học đường', description: 'Chọn tất trắng cổ ngắn để tạo điểm nối với đường viền đế giày.',
    pair: 'Hoodie xám và jeans xanh',
  },
  {
    url: 'https://shopee.vn/product/533973946/54868701607', tile: 10,
    name: 'Bomber đen khóa kéo bạc', brand: 'Thời trang UNlSEX1', shopRating: 4.2,
    price: 120995, originalPrice: 219990, gender: 'unisex', category: 'top', visual: 'sweater',
    color: 'black', swatch: '#242428', styles: ['duong_pho', 'the_thao'],
    badge: 'Đường phố', description: 'Mở khóa áo khoác để lộ lớp áo sáng màu trong những hôm se lạnh.',
    pair: 'Áo thun trắng và jeans rộng',
  },
  {
    url: 'https://shopee.vn/product/303718483/4850285228', tile: 11,
    name: 'Polo xanh navy cổ bẻ', brand: 'Polo Việt Nam', shopRating: 4.9,
    price: 200000, gender: 'male', category: 'top', visual: 'polo',
    color: 'blue', swatch: '#192137', styles: ['cong_so', 'toi_gian'],
    badge: 'Smart Casual', description: 'Dáng áo vừa người hợp cho một ngày đi làm rồi gặp bạn bè.',
    pair: 'Quần kaki be và loafer nâu',
  },
  {
    url: 'https://shopee.vn/product/699801324/20055269645', tile: 12,
    name: 'Cardigan cổ chữ V màu kem', brand: 'Ruby Design', shopRating: 4.8,
    price: 155000, from: true, gender: 'female', category: 'top', visual: 'cardigan',
    color: 'white', swatch: '#f1e6d1', styles: ['hoc_duong', 'toi_gian'],
    badge: 'Nhẹ nhàng', description: 'Cài vài nút giữa và để hở cổ áo để khoe lớp áo thun bên trong.',
    pair: 'Jeans xanh đậm và giày đen',
  },
  {
    url: 'https://shopee.vn/product/945025826/22556761441', tile: 13,
    name: 'Jeans xanh đậm lưng cao MC01', brand: '2TOGIRL', shopRating: 4.9,
    price: 299000, originalPrice: 350000, gender: 'female', category: 'bottom', visual: 'jeans',
    color: 'blue', swatch: '#23314a', styles: ['duong_pho', 'toi_gian'],
    badge: 'Dạo phố', description: 'Sơ vin áo dáng gọn để làm nổi bật phần eo cao và ống loe nhẹ.',
    pair: 'Cardigan kem và giày gót vuông',
  },
  {
    url: 'https://shopee.vn/product/796091596/40136489859', tile: 14,
    name: 'Loafer đen đính nơ LF011', brand: 'BEESHOES', shopRating: 4.9,
    price: 830200, gender: 'female', category: 'footwear', visual: 'loafers',
    color: 'black', swatch: '#191719', styles: ['trang_trong', 'cong_so'],
    badge: 'Thanh lịch', description: 'Gấu quần trên mắt cá giúp phần nơ ở mũi giày hiện rõ khi bước đi.',
    pair: 'Blazer nâu và quần âu đen',
  },
  {
    url: 'https://shopee.vn/product/1038210159/45052030753', tile: 15,
    name: 'Blazer nâu hai cúc V24', brand: 'Ella Dora', shopRating: 4.8,
    price: 1449000, originalPrice: 1899000, gender: 'female', category: 'top', visual: 'blazer',
    color: 'other', swatch: '#604336', styles: ['cong_so', 'trang_trong'],
    badge: 'Công sở', description: 'Phối các sắc nâu và kem để tạo một bộ đồ nhẹ nhàng cho buổi họp.',
    pair: 'Áo trắng và quần tây be',
  },
];

export const products = listings.flatMap(item => {
  const link = productLink(item.url);
  return link ? [{ ...item, ...link }] : [];
});
export type Product = typeof products[number];
export const platforms = [...new Set(products.map(item => item.platform))];

export function filterProducts(platform: Platform | 'all', gender: Gender | 'all', style: StyleTag | 'all') {
  return products.filter(p =>
    (platform === 'all' || p.platform === platform) &&
    (gender === 'all' || p.gender === 'unisex' || p.gender === gender) &&
    (style === 'all' || p.styles.includes(style))
  );
}

export function inWardrobe(item: Product, wardrobe: WardrobeItem[]) {
  return wardrobe.some(w => w.category === item.category && w.name === item.name);
}

export function wardrobeEntry(item: Product, photo: string): Omit<WardrobeItem, 'item_id' | 'user_id' | 'created_at'> {
  return {
    name: item.name, category: item.category, style_name: item.brand, visual_type: item.visual,
    image_url: photo, swatch_hex: item.swatch, color_group: item.color, style_tags: item.styles,
    formality: 'unknown', warmth: 'unknown', rain_suitability: 'unknown', available: true, last_worn_at: null,
  };
}
