# MathHelp — Nền tảng học Đại số tuyến tính trực quan & tương tác

Ứng dụng web tĩnh (HTML/CSS/JS thuần, không cần backend hay bước build) hỗ trợ sinh viên ôn tập môn **Đại số tuyến tính** với 13 bài giảng có cấu trúc, 3 công cụ tính toán – trực quan hóa thật và ngân hàng 16 bài tập tự kiểm tra.

## Liên kết trực tuyến (GitHub Pages)
- Trang giới thiệu: https://duongquynh16042007-cell.github.io/DuonggQuynhh/
- Không gian học tập: https://duongquynh16042007-cell.github.io/DuonggQuynhh/app.html#/overview

## Nội dung chính
- **13 bài giảng Đại số tuyến tính** (Bài 1–13), tập trung chuyên sâu vào 4 bài trọng tâm:
  - **Bài 9**: Phép chiếu vuông góc & Bài toán bình phương tối thiểu
  - **Bài 10**: Ma trận đối xứng, xác định dương, Cholesky & Chuẩn vector/ma trận
  - **Bài 11**: Ma trận đồng dạng, dạng chuẩn Jordan & Phân tích giá trị kỳ dị (SVD)
  - **Bài 13**: Chéo hóa tổng quát (SVD) & Ma trận giả nghịch đảo Moore–Penrose ($A^+$)
- **3 công cụ tương tác chạy trực tiếp trên trình duyệt**:
  1. Phép chiếu vuông góc & Bình phương tối thiểu (tự tách cột trụ $D$ khi thiếu hạng cột, khớp đường thẳng / parabol bậc 2 với đồ thị Canvas 2D)
  2. Phân tích SVD & Giả nghịch đảo Moore–Penrose $A^+$ (4 không gian cơ bản, kiểm chứng 4 tiên đề, trực quan elip đơn vị $2\times 2$)
  3. Ma trận đối xứng, phân loại xác định dấu, phân tích Cholesky ($LL^T, L_1DL_1^T$) & 5 chuẩn ma trận ($\|A\|_1, \|A\|_\infty, \|A\|_2, \|A\|_{2,1}, \|A\|_F$)
- **16 bài tập luyện tập** kèm gợi ý, lời giải từng bước, xáo trộn câu hỏi/đáp án và lưu tiến độ cục bộ qua `localStorage`.

## Cấu trúc thư mục
- `index.html`: Trang giới thiệu công khai & khung mô phỏng tương tác nhanh
- `app.html`: Không gian học tập SPA (hash-routed)
- `css/`: `tokens.css`, `landing.css`, `app.css`
- `js/`: `math-render.js`, `math-engine.js`, `storage.js`, `data-lessons.js`, `data-quizzes.js`, `landing.js`, `app.js`
- `.nojekyll`: Tắt xử lý Jekyll khi triển khai trên GitHub Pages
