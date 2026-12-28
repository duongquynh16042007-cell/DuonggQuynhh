# Smart Outfit · frontend_v2

**[Xem trực tiếp Smart Outfit trên GitHack](https://raw.githack.com/duongquynh16042007-cell/DuonggQuynhh/300c2b5f483824713817f6f3240878a368caf2a4/frontend_v2/dist/index.html)**

Chọn **Thử với tủ đồ mẫu** để trải nghiệm ngay trên trình duyệt.

Thư mục này chứa mã nguồn, hình ảnh, kiểm thử và bản dựng tĩnh của giao diện Smart Outfit trên nhánh `SmartOufits`.

## Chạy trên máy

Từ thư mục gốc của kho mã, chạy các lệnh sau rồi mở địa chỉ mà Vite hiển thị.

```bash
cd frontend_v2
npm ci
npm run dev
```

Chọn **Thử với tủ đồ mẫu** để xem giao diện. Trong **Gợi ý mua**, chọn **Mọi giới tính** và **Mọi phong cách** để xem đủ 16 sản phẩm.

## Xem bản dựng có sẵn

Chạy `npm run preview` từ thư mục `frontend_v2` sau khi cài các gói phụ thuộc. Bản dựng trong `dist/` dùng chế độ `shopping-preview` để có thể xem sáu bộ đồ mẫu trên `localhost` hoặc `127.0.0.1`. Khi truy cập từ tên miền khác, sàn diễn mua sắm chỉ hiển thị các bộ có đủ liên kết đã đối chiếu cho từng món. Danh sách sản phẩm bên dưới dùng các liên kết Shopee riêng.

## Kiểm thử và dựng lại

```bash
node --test --test-concurrency=1 tests/frontend.test.mjs tests/photoQuality.test.mjs tests/products.test.mjs tests/shopping.test.mjs
npm run build -- --mode shopping-preview
```

Dùng `npm run build` để tạo bản phát hành thông thường. Cả hai lệnh dựng đều ghi kết quả vào `dist/`.
