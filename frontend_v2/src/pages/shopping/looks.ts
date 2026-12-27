import type { Category, ColorGroup, GarmentVisualType, Gender, StyleTag } from '../../types/smartOutfit';

export const slotNames = { top: 'Áo', bottom: 'Quần', footwear: 'Giày' };
export type Piece = {
  id: string;
  slot: Category;
  name: string;
  description: string;
  color: ColorGroup;
  swatch: string;
  visual: GarmentVisualType;
  pin: [number, number];
  // Square detail from the same 1080 × 1920 runway photo, in source pixels.
  crop: [number, number, number];
};
export type Look = {
  id: string;
  title: string;
  image: string;
  gender: Gender | 'unisex';
  styles: StyleTag[];
  pieces: [Piece, Piece, Piece];
};

type Item = [name: string, description: string, color: ColorGroup, swatch: string,
  visual: GarmentVisualType, pin: Piece['pin'], crop: Piece['crop']];

function look(photo: number, title: string, styles: StyleTag[], top: Item, bottom: Item, shoes: Item): Look {
  const id = 'look-' + photo;
  function piece(slot: Category, [name, description, color, swatch, visual, pin, crop]: Item): Piece {
    return { id: id + '-' + slot, slot, name, description, color, swatch, visual, pin, crop };
  }
  return {
    id, title, styles, gender: 'male', image: './runway/models/' + id + '.png',
    pieces: [piece('top', top), piece('bottom', bottom), piece('footwear', shoes)],
  };
}

// Only visible traits of the locally supplied runway photos. No inferred brand or SKU.
export const looks: Look[] = [
  look(2, 'Trắng & denim', ['toi_gian', 'duong_pho'],
    ['Áo thun trắng', 'Cổ tròn · Tay lỡ, vai rơi', 'white', '#F5F6F8', 'tshirt', [50, 33], [195, 325, 665]],
    ['Quần jeans xanh bạc', 'Ống rộng · Hai bên đùi bạc màu', 'blue', '#7E8989', 'jeans', [51, 65], [180, 942, 814]],
    ['Sneaker đen mũi kem', 'Thân đen · Mũi và đế màu kem', 'black', '#252422', 'sneakers', [59, 91], [528, 1691, 222]]),
  look(5, 'Nâu đỏ & xám', ['hoc_duong', 'duong_pho'],
    ['Áo len nâu đỏ', 'Gân dọc · Cổ tròn, gấu bo', 'other', '#834938', 'sweater', [51, 33], [210, 326, 626]],
    ['Quần jeans xám khói', 'Ống suông rộng · Thân bạc nhẹ', 'gray', '#686667', 'jeans', [53, 67], [148, 936, 856]],
    ['Giày đen mũi tròn', 'Mũi trơn · Đế dày có rãnh', 'black', '#262326', 'derby_boots', [60, 91], [553, 1696, 222]]),
  look(4, 'Đen & xanh nhạt', ['duong_pho', 'toi_gian'],
    ['Áo thun đen', 'Cổ tròn · Phom rộng, tay lỡ', 'black', '#141318', 'tshirt', [52, 33], [207, 305, 654]],
    ['Quần jeans xanh nhạt', 'Ống rộng · Gấu phủ giày', 'blue', '#A4B8CB', 'jeans', [49, 65], [121, 939, 827]],
    ['Sneaker trắng', 'Dây trắng · Đế bằng cùng màu', 'white', '#F6F4F5', 'sneakers', [38, 91], [249, 1613, 293]]),
  look(1, 'Xám & denim', ['hoc_duong', 'toi_gian'],
    ['Áo len xám đậm', 'Cổ tròn · Bo tay và gấu', 'gray', '#54545F', 'sweater', [50, 32], [250, 301, 562]],
    ['Quần jeans xanh', 'Ống suông rộng · Cạp có đỉa', 'blue', '#456079', 'jeans', [50, 66], [135, 932, 856]],
    ['Sneaker xám phối trắng', 'Thân nhiều lớp · Dây sáng màu', 'gray', '#939297', 'sneakers', [65, 91], [569, 1617, 299]]),
  look(6, 'Xám sáng & xanh', ['toi_gian', 'hoc_duong'],
    ['Áo sweatshirt xám sáng', 'Cổ tròn · Vai rơi, tay bo', 'gray', '#C8CACE', 'sweater', [52, 34], [204, 341, 667]],
    ['Quần jeans xanh bạc sáng', 'Ống rộng · Màu xanh nhạt dần', 'blue', '#879AA4', 'jeans', [54, 66], [201, 1007, 764]],
    ['Sneaker trắng viền đen', 'Dây trắng · Đế ngoài tối màu', 'white', '#E2DEDD', 'sneakers', [67, 91], [607, 1694, 222]]),
  look(3, 'Xanh rêu & nâu', ['hoc_duong'],
    ['Áo len xanh rêu', 'Gân lớn · Cổ tròn, tay raglan', 'other', '#56563B', 'sweater', [51, 32], [214, 321, 620]],
    ['Quần nâu ống rộng', 'Bề mặt gân dọc · Dáng suông', 'other', '#674B3C', 'wide_pants', [51, 65], [127, 934, 839]],
    ['Giày nâu phối đế đen', 'Dây buộc · Móc xỏ dây sáng màu', 'other', '#945C32', 'derby_boots', [61, 91], [553, 1691, 222]]),
];
