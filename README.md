# Smart Outfit Recommender — Frontend v1 (`SmartOufits`)

Giao diện web **Smart Outfit Recommender — Nhóm 2** (tủ quần áo số & gợi ý phối đồ cá nhân theo ngữ cảnh, thời tiết và kho ảnh Kaggle **Fashion Product Images Dataset**).

## 🔗 Xem trực tiếp giao diện (dành cho người xem bên ngoài)

Bản build tĩnh (`fronend_v1/dist/index.html`) đã được cấu hình đường dẫn tương đối (`base: './'`) để hiển thị đầy đủ giao diện, CSS, animation và hình ảnh trực tiếp qua trình duyệt mà không cần cài đặt:

- **GitHack (Khuyên dùng — tải đầy đủ ES Module, CSS & hình ảnh):**
  https://raw.githack.com/duongquynh16042007-cell/DuonggQuynhh/SmartOufits/fronend_v1/dist/index.html

- **HTML Preview (`htmlpreview.github.io`):**
  https://htmlpreview.github.io/?https://github.com/duongquynh16042007-cell/DuonggQuynhh/blob/SmartOufits/fronend_v1/dist/index.html

> **Lưu ý:** Nếu `htmlpreview.github.io` gặp hạn chế với ES Module (`<script type="module">`) trên một số trình duyệt, hãy ưu tiên mở bằng link **GitHack** phía trên để xem đầy đủ 100% tính năng.

## 📁 Cấu trúc thư mục

- `fronend_v1/src/` — Toàn bộ mã nguồn React + TypeScript + Tailwind CSS v4 + Framer Motion
- `fronend_v1/public/` — Bộ ảnh sản phẩm tách nền Kaggle Fashion Dataset & ảnh sàn diễn / sào treo / quỹ đạo giày 3D
- `fronend_v1/dist/` — Bản build tĩnh sẵn sàng xem trước trực tiếp qua GitHack / HTML Preview
- `fronend_v1/package.json`, `vite.config.ts`, `tsconfig.json`, `index.html` — Cấu hình dự án Vite

## 💻 Chạy trên máy cá nhân (Local)

```bash
cd fronend_v1
npm install
npm run dev
```

Mở trình duyệt tại `http://localhost:5173/`.

## ✨ Các trang & tính năng chính

- **Landing Page & Sàn diễn 3D (`Try the Look.`):** Sàn diễn chéo & Vòng 3D Ring kèm ghim số từng món đồ và bộ sưu tập Kaggle.
- **Đăng nhập / Đăng ký / Tạo hồ sơ số đo:** Tương tác dáng người động theo số đo, tính BMI và lưu phong cách yêu thích.
- **Trang chủ (`HomePage`):** Dự báo thời tiết 4 ngưỡng + nhắc nhở thông minh, gợi ý phối đồ trực tiếp từ tủ đồ hiện tại.
- **Phối đồ AI (`StudioPage`):** Đối chứng thực nghiệm `v1.0 → v2.0 → v3.0`, đồng hồ đo thời gian chốt, Chat phối lại (TH2), chỉnh sửa từng món (TH3), chế độ mù A/B/C.
- **Tủ đồ số (`WardrobePage`):** Sào treo tủ đồ 3D xoay móc, lọc/tìm kiếm theo mã `#ID`, thêm đồ bằng tải ảnh / Camera 5s / chọn nhanh từ kho Kaggle, đánh dấu đang giặt.
- **Gợi ý mua (`ShoppingPage`):** Vòng quỹ đạo giày 3D tương tác, phân tích khoảng trống tủ đồ và lọc theo giới tính / sàn TMĐT.
- **Đo lường NCKH (`ResearchPage`):** Biểu đồ trung vị thời gian chọn đồ, bảng chỉ số 3 phiên bản, Event Log JSON trực tiếp & xuất file JSON.
