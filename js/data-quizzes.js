/* ==========================================================================
   MathHelp — Verified Practice Quiz Bank (Ch. 9, 10, 11, 13)
   Mix of MCQ and Numeric Input with Step-by-Step Hints & Explanations
   ========================================================================== */
(function (global) {
  'use strict';

  const MR = global.MathRender;
  const M = (rows) => MR.matrixHTML(rows);
  const V = (arr) => MR.vecHTML(arr);

  const QUIZZES = [
    /* ===================== BÀI 9 (4 câu) ===================== */
    {
      id: 'q9-1',
      lessonId: 9,
      type: 'mcq',
      title: 'Phương trình chuẩn tắc của phép chiếu',
      questionHTML:
        'Để tìm hình chiếu vuông góc <strong>p</strong> = A<strong>x̂</strong> của vector <strong>b</strong> lên không gian cột C(A), hệ phương trình chuẩn tắc cần lập là gì?',
      options: [
        { id: 'a', text: 'AᵀA x̂ = Aᵀb', correct: true },
        { id: 'b', text: 'AAᵀ x̂ = Ab', correct: false },
        { id: 'c', text: 'A x̂ = Aᵀb', correct: false },
        { id: 'd', text: 'Aᵀ x̂ = b', correct: false }
      ],
      hint: 'Vector sai số e = b − Ax̂ phải trực giao với mọi cột của A, nghĩa là Aᵀ(b − Ax̂) = 0.',
      solutionHTML:
        'Điều kiện trực giao e ⊥ C(A) ⇔ Aᵀ(b − p) = 0. Thay p = Ax̂ thu được Aᵀ(b − Ax̂) = 0 ⇔ <strong>AᵀAx̂ = Aᵀb</strong>.'
    },
    {
      id: 'q9-2',
      lessonId: 9,
      type: 'numeric',
      title: 'Tính bình phương sai số phép chiếu (Ví dụ 1, Bài 9)',
      questionHTML:
        'Cho A = ' + M([[1, 0], [1, 1], [1, 2]]) + ' và b = ' + V([6, 0, 0]) + '. Biết hình chiếu của b lên C(A) là p = (5, 2, −1)ᵀ. Hãy tính bình phương độ dài vector sai số <strong>||e||₂² = ||b − p||₂²</strong>:',
      answer: 6,
      tolerance: 1e-3,
      unitHint: 'Nhập một số nguyên',
      hint: 'Bước 1: tính e = b − p = (6−5, 0−2, 0−(−1))ᵀ. Bước 2: tính tổng bình phương các thành phần của e.',
      solutionHTML:
        'Ta có e = b − p = (1, −2, 1)ᵀ. Suy ra ||e||₂² = 1² + (−2)² + 1² = 1 + 4 + 1 = <strong>6</strong>. (Kiểm tra: Aᵀe = (1−2+1, 0−2+2)ᵀ = (0, 0)ᵀ.)'
    },
    {
      id: 'q9-3',
      lessonId: 9,
      type: 'mcq',
      title: 'Xử lý trường hợp ma trận thiếu hạng cột',
      questionHTML:
        'Cho ma trận A cỡ 3 × 3 có hạng r(A) = 2 &lt; 3 và vector b ∈ ℝ³. Kết luận nào sau đây là <strong>chính xác</strong>?',
      options: [
        { id: 'a', text: 'Hình chiếu p ∈ C(A) vẫn duy nhất, nhưng (AᵀA)⁻¹ không tồn tại và nghiệm x̂ không duy nhất; cần lọc ma trận cột trụ D để tính p = D(DᵀD)⁻¹Dᵀb.', correct: true },
        { id: 'b', text: 'Không tồn tại hình chiếu p của b lên C(A) vì det(AᵀA) = 0.', correct: false },
        { id: 'c', text: 'Vẫn tính x̂ = (AᵀA)⁻¹Aᵀb như bình thường.', correct: false },
        { id: 'd', text: 'Có vô số hình chiếu p khác nhau thuộc C(A) có cùng khoảng cách nhỏ nhất tới b.', correct: false }
      ],
      hint: 'Xem Định lý T/c 1 và TH2 trong Bài 9: phân biệt tính duy nhất của hình chiếu p với tính duy nhất của hệ số x̂.',
      solutionHTML:
        'Theo Định lý Bài 9, hình chiếu vuông góc <strong>p</strong> lên không gian con C(A) luôn tồn tại <strong>duy nhất</strong>. Tuy nhiên vì r(A) = 2 &lt; 3 nên AᵀA suy biến, không tồn tại (AᵀA)⁻¹ và hệ chuẩn tắc có vô số nghiệm x̂. Ta lọc 2 cột trụ tạo ma trận D (đủ hạng cột) rồi tính p = D(DᵀD)⁻¹Dᵀb.'
    },
    {
      id: 'q9-4',
      lessonId: 9,
      type: 'mcq',
      title: 'Tính chất của ma trận chiếu P',
      questionHTML:
        'Nếu P = A(AᵀA)⁻¹Aᵀ là ma trận chiếu vuông góc lên C(A) (với r(A) = n), khẳng định nào sau đây <strong>ĐÚNG</strong>?',
      options: [
        { id: 'a', text: 'P² = P, Pᵀ = P và I − P là ma trận chiếu lên N(Aᵀ)', correct: true },
        { id: 'b', text: 'P⁻¹ = Pᵀ với mọi ma trận A chữ nhật', correct: false },
        { id: 'c', text: 'P² = I và det(P) = 1 với mọi A', correct: false },
        { id: 'd', text: 'I − P là ma trận chiếu lên N(A)', correct: false }
      ],
      hint: 'Kiểm tra P² = A(AᵀA)⁻¹(AᵀA)(AᵀA)⁻¹Aᵀ và nhớ (I − P)b = b − p = e ∈ C(A)⊥ = N(Aᵀ).',
      solutionHTML:
        'Ma trận chiếu trực giao luôn thỏa <strong>P² = P</strong> (lũy đẳng) và <strong>Pᵀ = P</strong> (đối xứng). Vì e = (I − P)b trực giao với C(A) nên e ∈ C(A)⊥ = N(Aᵀ), suy ra I − P là ma trận chiếu lên N(Aᵀ).'
    },

    /* ===================== BÀI 10 (4 câu) ===================== */
    {
      id: 'q10-1',
      lessonId: 10,
      type: 'mcq',
      title: 'Nhận diện tính xác định dấu qua dạng toàn phương (Ví dụ 1, Bài 10)',
      questionHTML:
        'Xét ma trận A = ' + M([[1, 2], [4, 10]]) + ' với dạng toàn phương xᵀAx = x₁² + 6x₁x₂ + 10x₂². Ma trận A thuộc loại nào?',
      options: [
        { id: 'a', text: 'Xác định dương', correct: true },
        { id: 'b', text: 'Bán xác định dương (nhưng không xác định dương)', correct: false },
        { id: 'c', text: 'Không xác định dấu vì A không đối xứng', correct: false },
        { id: 'd', text: 'Xác định âm', correct: false }
      ],
      hint: 'Tách bình phương: x₁² + 6x₁x₂ + 10x₂² = (x₁ + 3x₂)² + x₂².',
      solutionHTML:
        'Ta có xᵀAx = (x₁ + 3x₂)² + x₂² &gt; 0 với mọi (x₁, x₂) ≠ (0, 0). Do đó theo đúng định nghĩa ở Bài 10, A là ma trận <strong>xác định dương</strong> (lưu ý định nghĩa xᵀAx &gt; 0 không yêu cầu A phải đối xứng; phần đối xứng tương ứng là [[1, 3], [3, 10]]).'
    },
    {
      id: 'q10-2',
      lessonId: 10,
      type: 'numeric',
      title: 'Kiểm tra tiêu chuẩn định thức con chính',
      questionHTML:
        'Cho ma trận đối xứng A = ' + M([[2, 1], [1, 3]]) + '. Tính định thức con chính cấp 2 (tức <strong>Δ₂ = det(A)</strong>):',
      answer: 5,
      tolerance: 1e-3,
      unitHint: 'Nhập một số nguyên',
      hint: 'Với ma trận 2×2 [[a, b], [c, d]], định thức là ad − bc.',
      solutionHTML:
        'Định thức con chính cấp 1 là Δ₁ = 2 &gt; 0; định thức con chính cấp 2 là Δ₂ = 2·3 − 1·1 = <strong>5</strong> &gt; 0. Vì cả hai đều dương nên A đối xứng xác định dương.'
    },
    {
      id: 'q10-3',
      lessonId: 10,
      type: 'numeric',
      title: 'Tính 3 chuẩn vector cơ bản',
      questionHTML:
        'Cho vector <strong>x = (3, −4, 0) ∈ ℝ³</strong>. Tính tổng của ba chuẩn <strong>||x||₁ + ||x||₂ + ||x||∞</strong>:',
      answer: 16,
      tolerance: 1e-3,
      unitHint: 'Nhập một số nguyên',
      hint: '||x||₁ = |3| + |−4| + |0|; ||x||₂ = √(3² + (−4)² + 0²); ||x||∞ = max{|3|, |−4|, |0|}.',
      solutionHTML:
        '||x||₁ = 3 + 4 + 0 = 7; ||x||₂ = √(9 + 16) = 5; ||x||∞ = max{3, 4, 0} = 4. Tổng ba chuẩn bằng 7 + 5 + 4 = <strong>16</strong>. (Kiểm tra dây bất đẳng thức: 4 ≤ 5 ≤ 7.)'
    },
    {
      id: 'q10-4',
      lessonId: 10,
      type: 'numeric',
      title: 'Tính chuẩn hàng ||A||∞ của ma trận',
      questionHTML:
        'Cho ma trận A = ' + M([[1, -2], [3, 4]]) + '. Tính chuẩn hàng <strong>||A||∞ = maxᵢ ∑ⱼ |aᵢⱼ|</strong>:',
      answer: 7,
      tolerance: 1e-3,
      unitHint: 'Nhập một số nguyên',
      hint: 'Tính tổng trị tuyệt đối từng HÀNG rồi lấy giá trị lớn nhất (đừng nhầm sang tổng từng cột của ||A||₁).',
      solutionHTML:
        'Tổng trị tuyệt đối hàng 1: |1| + |−2| = 3. Tổng trị tuyệt đối hàng 2: |3| + |4| = 7. Do đó ||A||∞ = max{3, 7} = <strong>7</strong>. (Còn chuẩn cột ||A||₁ = max{1+3, 2+4} = 6.)'
    },

    /* ===================== BÀI 11 (4 câu) ===================== */
    {
      id: 'q11-1',
      lessonId: 11,
      type: 'mcq',
      title: 'Bất biến của hai ma trận đồng dạng',
      questionHTML:
        'Cho hai ma trận vuông A và B đồng dạng (B = M⁻¹AM). Đại lượng nào sau đây <strong>KHÔNG nhất thiết</strong> giống nhau giữa A và B?',
      options: [
        { id: 'a', text: 'Các vector riêng của A và B', correct: true },
        { id: 'b', text: 'Các giá trị riêng và dạng Jordan', correct: false },
        { id: 'c', text: 'Định thức det(A) và vết tr(A)', correct: false },
        { id: 'd', text: 'Hạng r(A) và số vector riêng độc lập tuyến tính', correct: false }
      ],
      hint: 'Xem Slide 17 của Bài 11: nếu v là vector riêng của A thì vector riêng tương ứng của B là gì?',
      solutionHTML:
        'Hai ma trận đồng dạng có cùng giá trị riêng, vết, định thức, hạng, số vector riêng đltt và dạng Jordan. Tuy nhiên <strong>vector riêng thay đổi theo M⁻¹</strong>: nếu v là vector riêng của A thì M⁻¹v mới là vector riêng của B.'
    },
    {
      id: 'q11-2',
      lessonId: 11,
      type: 'numeric',
      title: 'Xác định số khối Jordan (Slide 25, Bài 11)',
      questionHTML:
        'Ma trận vuông A cấp 4 có duy nhất một giá trị riêng λ = 2 (bội đại số k = 4) và tính được <strong>dim N(A − 2I) = 3</strong>. Hỏi dạng Jordan của A có bao nhiêu khối Jordan?',
      answer: 3,
      tolerance: 1e-3,
      unitHint: 'Nhập một số nguyên dương',
      hint: 'Số khối Jordan ứng với giá trị riêng λᵢ bằng đúng số chiều không gian riêng dim N(A − λᵢI).',
      solutionHTML:
        'Theo Slide 25 Bài 11, số khối Jordan ứng với λ = 2 đúng bằng dim N(A − 2I) = <strong>3</strong>. Giải hệ x₁ + x₂ = 3 và x₁ + 2x₂ = 4 suy ra x₂ = 1, x₁ = 2 (gồm hai khối 1×1 và một khối 2×2).'
    },
    {
      id: 'q11-3',
      lessonId: 11,
      type: 'numeric',
      title: 'Tính giá trị suy biến từ AᵀA (Ví dụ 1, Bài 11)',
      questionHTML:
        'Cho ma trận A cỡ 2 × 3 biết rằng AᵀA có các giá trị riêng là <strong>λ₁ = 900, λ₂ = 225, λ₃ = 0</strong>. Tính tổng hai giá trị suy biến dương <strong>σ₁ + σ₂</strong>:',
      answer: 45,
      tolerance: 1e-3,
      unitHint: 'Nhập một số nguyên dương',
      hint: 'Mỗi giá trị suy biến là căn bậc hai không âm của giá trị riêng của AᵀA: σᵢ = √λᵢ.',
      solutionHTML:
        'Ta có σ₁ = √900 = 30 và σ₂ = √225 = 15 (còn λ₃ = 0 ứng với chiều thừa vì cỡ Σ là 2×3). Vậy σ₁ + σ₂ = 30 + 15 = <strong>45</strong>.'
    },
    {
      id: 'q11-4',
      lessonId: 11,
      type: 'mcq',
      title: 'Cơ sở trực chuẩn của 4 không gian con từ SVD',
      questionHTML:
        'Cho A cỡ m × n có hạng r và phân tích SVD A = UΣVᵀ. Khẳng định nào sau đây <strong>ĐÚNG</strong>?',
      options: [
        { id: 'a', text: 'r cột đầu của U là cơ sở trực chuẩn của C(A), còn n − r cột cuối của V là cơ sở trực chuẩn của N(A)', correct: true },
        { id: 'b', text: 'r cột đầu của V là cơ sở trực chuẩn của C(A), còn m − r cột cuối của U là cơ sở trực chuẩn của N(A)', correct: false },
        { id: 'c', text: 'n − r cột cuối của U là cơ sở trực chuẩn của C(Aᵀ)', correct: false },
        { id: 'd', text: 'SVD chỉ tồn tại khi A là ma trận vuông đối xứng', correct: false }
      ],
      hint: 'U có các cột nằm trong ℝᵐ (chứa C(A) và N(Aᵀ)), còn V có các cột nằm trong ℝⁿ (chứa C(Aᵀ) và N(A)).',
      solutionHTML:
        'Theo Slide 30 Bài 11: r cột đầu của U sinh trực chuẩn C(A) ⊂ ℝᵐ, m − r cột cuối của U sinh N(Aᵀ); r cột đầu của V sinh trực chuẩn C(Aᵀ) ⊂ ℝⁿ, và n − r cột cuối của V sinh N(A).'
    },

    /* ===================== BÀI 13 (4 câu) ===================== */
    {
      id: 'q13-1',
      lessonId: 13,
      type: 'mcq',
      title: 'Chéo hóa ma trận chữ nhật từ SVD',
      questionHTML:
        'Từ phân tích SVD A = UΣVᵀ (với U, V là hai ma trận trực giao), đẳng thức chéo hóa ma trận A được viết đúng là gì?',
      options: [
        { id: 'a', text: 'U⁻¹ A V = Σ (tương đương Uᵀ A V = Σ)', correct: true },
        { id: 'b', text: 'V⁻¹ A U = Σ', correct: false },
        { id: 'c', text: 'U A V⁻¹ = Σ', correct: false },
        { id: 'd', text: 'U⁻¹ A U = Σ', correct: false }
      ],
      hint: 'Nhân trái A = UΣVᵀ với U⁻¹ = Uᵀ và nhân phải với V.',
      solutionHTML:
        'Từ A = UΣVᵀ, nhân trái với U⁻¹ và nhân phải với V (nhớ VᵀV = I) ta được <strong>U⁻¹AV = Σ</strong> (hay UᵀAV = Σ).'
    },
    {
      id: 'q13-2',
      lessonId: 13,
      type: 'mcq',
      title: '4 điều kiện Moore–Penrose của A⁺',
      questionHTML:
        'Khẳng định nào sau đây <strong>KHÔNG</strong> phải là một trong 4 điều kiện định nghĩa ma trận giả nghịch đảo Moore–Penrose A⁺ cho mọi ma trận A<sub>m×n</sub>?',
      options: [
        { id: 'a', text: 'AA⁺ = Iₘ và A⁺A = Iₙ', correct: true },
        { id: 'b', text: 'AA⁺A = A và A⁺AA⁺ = A⁺', correct: false },
        { id: 'c', text: '(AA⁺)ᴴ = AA⁺', correct: false },
        { id: 'd', text: '(A⁺A)ᴴ = A⁺A', correct: false }
      ],
      hint: 'Nếu A không vuông hoặc suy biến, liệu AA⁺ có luôn bằng ma trận đơn vị không?',
      solutionHTML:
        '4 tiên đề Moore–Penrose gồm AA⁺A = A, A⁺AA⁺ = A⁺, (AA⁺)ᴴ = AA⁺ và (A⁺A)ᴴ = A⁺A. Đẳng thức AA⁺ = Iₘ và A⁺A = Iₙ chỉ đúng khi A vuông khả nghịch (nói chung AA⁺ chỉ là ma trận chiếu lên C(A)).'
    },
    {
      id: 'q13-3',
      lessonId: 13,
      type: 'numeric',
      title: 'Tính giả nghịch đảo của ma trận hạng 1 (Ví dụ 2, Bài 13)',
      questionHTML:
        'Cho A = ' + M([[1, 2], [4, 8]]) + ' (hạng 1). Biết ma trận giả nghịch đảo có dạng A⁺ = (1/k) ' + M([[1, 4], [2, 8]]) + '. Tìm hằng số nguyên dương <strong>k</strong>:',
      answer: 85,
      tolerance: 1e-3,
      unitHint: 'Nhập một số nguyên dương',
      hint: 'Với ma trận hạng 1 dạng A = ũ ṽᵀ, giá trị suy biến thỏa σ₁² = ||A||_F² = 1² + 2² + 4² + 8².',
      solutionHTML:
        'Ta viết A = (1, 4)ᵀ(1, 2) với ||(1, 4)||² = 17 và ||(1, 2)||² = 5, nên σ₁ = √(17·5) = √85. Công thức hạng 1 cho A⁺ = (1/85) Aᵀ = (1/85) [[1, 4], [2, 8]], vậy <strong>k = 85</strong>.'
    },
    {
      id: 'q13-4',
      lessonId: 13,
      type: 'mcq',
      title: 'Công thức đặc biệt & Nghiệm bình phương tối thiểu bằng A⁺',
      questionHTML:
        'Cho A cỡ 2 × 3 có hạng r(A) = 2 (đủ hạng hàng). Công thức nào tính đúng A⁺ và nghiệm bình phương tối thiểu chuẩn nhỏ nhất của Ax = b?',
      options: [
        { id: 'a', text: 'A⁺ = Aᵀ(AAᵀ)⁻¹ và x⁺ = A⁺b', correct: true },
        { id: 'b', text: 'A⁺ = (AᵀA)⁻¹Aᵀ và x⁺ = A⁺b', correct: false },
        { id: 'c', text: 'A⁺ = A⁻¹ và x⁺ = A⁻¹b', correct: false },
        { id: 'd', text: 'A⁺ = Aᵀ với mọi ma trận 2 × 3 hạng 2', correct: false }
      ],
      hint: 'Khi m = 2 < n = 3 và r(A) = m, ma trận vuông cỡ 2×2 khả nghịch là AAᵀ hay AᵀA?',
      solutionHTML:
        'Vì r(A) = m = 2, ma trận AAᵀ cỡ 2×2 khả nghịch nên A có nghịch đảo phải <strong>A⁺ = Aᵀ(AAᵀ)⁻¹</strong> (cỡ 3×2), và nghiệm bình phương tối thiểu có chuẩn nhỏ nhất là <strong>x⁺ = A⁺b</strong>.'
    }
  ];

  global.MATHHELP_QUIZZES = QUIZZES;
})(window);
