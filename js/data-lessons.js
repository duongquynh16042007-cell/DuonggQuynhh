/* ==========================================================================
   MathHelp — Complete Course Lesson Library (Bài 1–13)
   Grounded directly in the uploaded lecture materials (Bài 1–13).
   Deep interactive coverage for Bài 9, 10, 11, 13 with verified math notes.
   ========================================================================== */
(function (global) {
  'use strict';

  const MR = global.MathRender;
  const M = (rows, opts) => MR.matrixHTML(rows, opts);
  const V = (arr, opts) => MR.vecHTML(arr, opts);
  const F = (num, den) => MR.fracHTML(num, den);
  const EQ = (html) => MR.eqBlockHTML(html);
  const SYS = (lines) => MR.systemHTML(lines);

  const LESSONS = [
    /* ============================ BÀI 1 ============================ */
    {
      id: 1,
      code: 'Bài 1',
      title: 'Véc tơ và Ma trận',
      shortTitle: 'Véc tơ – Ma trận',
      isCore: false,
      group: 'Nền tảng (Bài 1–8, 12)',
      sourceNote: 'Tài liệu Bài 1 (29 slide)',
      summary: 'Biểu diễn tọa độ véc tơ, phép toán véc tơ, phân loại ma trận đặc biệt, phép nhân ma trận, tích Hadamard, chuyển vị/liên hợp và ma trận bậc thang.',
      keywords: ['véc tơ', 'ma trận', 'tích vô hướng', 'hadamard', 'chuyển vị', 'bậc thang', 'trụ'],
      objectives: [
        'Thực hiện thành thạo phép cộng, trừ, nhân vô hướng, tích vô hướng và tính độ dài véc tơ trong ℝⁿ.',
        'Nhận diện ma trận vuông, tam giác trên/dưới, đường chéo, đơn vị I, không O, đối xứng và hoán vị.',
        'Thực hiện phép nhân ma trận thông thường, phép nhân Hadamard (A ⊙ B), chuyển vị Aᵀ và chuyển vị liên hợp Aᴴ.',
        'Nhận biết ma trận bậc thang và xác định đúng các phần tử trụ.'
      ],
      sections: [
        {
          id: 'b1-vec',
          title: 'I. Véc tơ và các phép toán cơ bản',
          html:
            '<p>Mỗi véc tơ <em>v</em> trong ℝⁿ được viết dạng hàng (x₁, x₂, …, xₙ) hoặc dạng cột. Với u = (x₁,…,xₙ), v = (y₁,…,yₙ) và số thực λ:</p>' +
            EQ('u · v = x₁y₁ + … + xₙyₙ &nbsp;&nbsp;|&nbsp;&nbsp; |u| = √(x₁² + … + xₙ²)') +
            '<p>Phép cộng u + v, trừ u − v và nhân số thực λu được thực hiện theo từng thành phần tương ứng.</p>'
        },
        {
          id: 'b1-mat',
          title: 'II. Ma trận, phép nhân và chuyển vị',
          html:
            '<p>Ma trận cỡ m × n gồm m hàng và n cột. Với A<sub>m×n</sub> và B<sub>n×p</sub>, tích C = AB có cỡ m × p với phần tử c<sub>ij</sub> = (hàng i của A) · (cột j của B). <strong>Chú ý:</strong> phép nhân ma trận không giao hoán (nói chung AB ≠ BA) và AB = O không suy ra A = O hoặc B = O.</p>' +
            '<p><strong>Phép nhân Hadamard (A ⊙ B):</strong> định nghĩa cho hai ma trận cùng cỡ m × n với c<sub>ij</sub> = a<sub>ij</sub>b<sub>ij</sub>; khả nghịch theo Hadamard khi và chỉ khi mọi a<sub>ij</sub> ≠ 0.</p>' +
            '<p><strong>Chuyển vị (Aᵀ) và chuyển vị liên hợp (Aᴴ):</strong> đổi hàng thành cột (và lấy số phức liên hợp với Aᴴ). Tính chất quan trọng: (AB)ᵀ = BᵀAᵀ và (Aᵀ)ᵀ = A.</p>'
        },
        {
          id: 'b1-echelon',
          title: 'III. Ma trận bậc thang và phần tử trụ',
          html:
            '<p>Ma trận được gọi là <strong>ma trận bậc thang</strong> khi thỏa đồng thời hai điều kiện:</p>' +
            '<ul><li>Phía dưới phần tử khác 0 đầu tiên ở mỗi hàng (nếu có) đều là các số 0.</li><li>Những hàng chỉ chứa toàn số 0 (nếu có) nằm dưới tất cả các hàng khác 0.</li></ul>' +
            '<p>Phần tử khác 0 đầu tiên trong mỗi hàng khác 0 được gọi là <strong>trụ (pivot)</strong>.</p>'
        }
      ],
      examples: [
        {
          title: 'Ví dụ từ Bài 1: So sánh AB và BA',
          statementHTML:
            'Cho A = ' + M([[1, 0], [2, 4], [2, 1]]) + ' (cỡ 3×2) và B = ' + M([[3, 3, 0], [1, 2, 1]]) + ' (cỡ 2×3). Tính AB và BA.',
          stepsHTML: [
            'AB có cỡ 3×3: ' + M([[3, 3, 0], [10, 14, 4], [7, 8, 1]]) + '.',
            'BA có cỡ 2×2: ' + M([[9, 12], [7, 9]]) + '. Rõ ràng kích thước và kết quả khác nhau.'
          ]
        }
      ],
      mistakes: [
        'Nhầm phép nhân ma trận thông thường AB với nhân từng phần tử cùng vị trí (Hadamard A ⊙ B).',
        'Quên đảo thứ tự khi lấy chuyển vị của tích: (AB)ᵀ = BᵀAᵀ, không phải AᵀBᵀ.'
      ],
      quickCheck: {
        questionHTML: 'Cho ma trận A cỡ 3×2 và B cỡ 2×4. Kích thước của tích AB là bao nhiêu?',
        options: [
          { id: 'a', text: '3 × 4', correct: true },
          { id: 'b', text: '2 × 2', correct: false },
          { id: 'c', text: '4 × 3', correct: false },
          { id: 'd', text: 'Không nhân được', correct: false }
        ],
        hint: 'Số cột của ma trận đứng trước (A) phải bằng số hàng của ma trận đứng sau (B).',
        explanation: 'Vì A cỡ 3×2 và B cỡ 2×4 có chiều trong trùng nhau (= 2), tích AB xác định và có cỡ 3×4.'
      },
      relatedTools: [{ route: '#/tools/symmetric', label: 'Khám phá tính chất & chuẩn ma trận' }]
    },

    /* ============================ BÀI 2 ============================ */
    {
      id: 2,
      code: 'Bài 2',
      title: 'Hệ phương trình tuyến tính và Ma trận nghịch đảo',
      shortTitle: 'Hệ PTTT & Nghịch đảo',
      isCore: false,
      group: 'Nền tảng (Bài 1–8, 12)',
      sourceNote: 'Tài liệu Bài 2 (20 slide)',
      summary: 'Ba cách biểu diễn hệ Ax = b, biến trụ và biến tự do, phương pháp khử Gauss và thuật toán Gauss–Jordan tìm A⁻¹.',
      keywords: ['hệ phương trình', 'khử gauss', 'biến trụ', 'biến tự do', 'nghịch đảo', 'gauss-jordan'],
      objectives: [
        'Biểu diễn hệ tuyến tính theo dạng hàng, dạng cột và phương trình ma trận Ax = b cùng ma trận mở rộng [A|b].',
        'Phân biệt biến trụ, biến tự do và giải hệ bằng phương pháp khử Gauss.',
        'Tính ma trận nghịch đảo cấp 2 bằng công thức và cấp n bằng phương pháp Gauss–Jordan [A|I] → [I|A⁻¹].'
      ],
      sections: [
        {
          id: 'b2-gauss',
          title: 'I. Phương pháp khử Gauss',
          html:
            '<p>Dùng 3 phép biến đổi sơ cấp trên hàng (đổi chỗ hai hàng, nhân hàng với số khác 0, cộng/trừ bội của hàng khác) đưa ma trận mở rộng [A|b] về dạng bậc thang. Nếu xuất hiện phương trình 0 = b (b ≠ 0) thì hệ vô nghiệm.</p>' +
            '<p>Với hệ dạng bậc thang có nghiệm: chuyển các <strong>biến tự do</strong> sang vế phải như tham số, rồi giải ngược từ dưới lên để tìm các <strong>biến trụ</strong>.</p>'
        },
        {
          id: 'b2-inv',
          title: 'II. Ma trận nghịch đảo & Gauss–Jordan',
          html:
            '<p>Ma trận vuông A khả nghịch nếu tồn tại B sao cho AB = BA = I (ký hiệu B = A⁻¹). Với cấp 2:</p>' +
            EQ('A = ' + M([['a', 'b'], ['c', 'd']]) + ' khả nghịch ⇔ ad − bc ≠ 0, khi đó A⁻¹ = ' + F('1', 'ad − bc') + M([['d', '−b'], ['−c', 'a']])) +
            '<p>Tính chất: (AB)⁻¹ = B⁻¹A⁻¹, (A⁻¹)ᵀ = (Aᵀ)⁻¹. Phương pháp Gauss–Jordan biến đổi sơ cấp theo hàng [A|I] → [I|A⁻¹].</p>'
        }
      ],
      examples: [
        {
          title: 'Ví dụ từ Bài 2: Tìm nghịch đảo cấp 3 bằng Gauss–Jordan',
          statementHTML: 'Cho A = ' + M([[1, 1, 2], [1, 0, 1], [2, 1, 4]]) + '. Tìm A⁻¹.',
          stepsHTML: [
            'Lập [A|I], thực hiện H₂ → H₂ − H₁, H₃ → H₃ − 2H₁ rồi H₃ → H₃ − H₂ để tạo dạng tam giác trên.',
            'Khử ngược lên trên và đổi dấu hàng 2 (H₂ → −H₂) thu được A⁻¹ = ' + M([[1, 2, -1], [2, 0, -1], [-1, -1, 1]]) + '.'
          ]
        }
      ],
      mistakes: [
        'Nhầm thứ tự nhân khi giải phương trình ma trận XA = B (phải nhân phải với A⁻¹ thành X = BA⁻¹, không phải A⁻¹B).',
        'Áp dụng biến đổi cột lẫn lộn với biến đổi hàng trong Gauss–Jordan.'
      ],
      quickCheck: {
        questionHTML: 'Nếu A và B đều khả nghịch cùng cấp, nghiệm của phương trình AXB = C là gì?',
        options: [
          { id: 'a', text: 'X = A⁻¹CB⁻¹', correct: true },
          { id: 'b', text: 'X = B⁻¹CA⁻¹', correct: false },
          { id: 'c', text: 'X = CA⁻¹B⁻¹', correct: false },
          { id: 'd', text: 'X = A⁻¹B⁻¹C', correct: false }
        ],
        hint: 'Nhân bên trái hai vế với A⁻¹ và nhân bên phải hai vế với B⁻¹.',
        explanation: 'A⁻¹(AXB)B⁻¹ = A⁻¹CB⁻¹ ⇔ IXI = A⁻¹CB⁻¹ ⇔ X = A⁻¹CB⁻¹.'
      },
      relatedTools: [{ route: '#/tools/projection', label: 'Giải hệ & Phép chiếu trong Công cụ' }]
    },

    /* ============================ BÀI 3 ============================ */
    {
      id: 3,
      code: 'Bài 3',
      title: 'Định thức và Ứng dụng',
      shortTitle: 'Định thức',
      isCore: false,
      group: 'Nền tảng (Bài 1–8, 12)',
      sourceNote: 'Tài liệu Bài 3 (16 slide)',
      summary: 'Định thức cấp 2, cấp 3, khai triển Laplace, các tính chất theo hàng/cột, quy tắc Cramer và công thức nghịch đảo qua phần phụ đại số.',
      keywords: ['định thức', 'laplace', 'phần phụ đại số', 'cramer', 'khả nghịch'],
      objectives: [
        'Tính định thức bằng khai triển Laplace và biến đổi sơ cấp đưa về dạng tam giác.',
        'Vận dụng det(tA) = tⁿ det(A), det(AB) = det(A)·det(B), det(Aᵀ) = det(A), det(A⁻¹) = 1/det(A).',
        'Áp dụng quy tắc Cramer và công thức A⁻¹ = (1/det A)·Cᵀ khi det(A) ≠ 0.'
      ],
      sections: [
        {
          id: 'b3-def',
          title: 'I. Khai triển Laplace và tính chất',
          html:
            '<p>Với phần phụ đại số c<sub>ij</sub> = (−1)<sup>i+j</sup>|M<sub>ij</sub>|, ta khai triển theo hàng i: det A = a<sub>i1</sub>c<sub>i1</sub> + … + a<sub>in</sub>c<sub>in</sub> (nên chọn hàng/cột có nhiều số 0 nhất).</p>' +
            '<p>Các tính chất cốt lõi: đổi chỗ 2 hàng làm đổi dấu định thức; cộng bội một hàng vào hàng khác không đổi định thức; định thức ma trận tam giác bằng tích đường chéo chính; A khả nghịch ⇔ det(A) ≠ 0.</p>'
        },
        {
          id: 'b3-app',
          title: 'II. Quy tắc Cramer và công thức A⁻¹',
          html:
            '<p>Với hệ vuông Ax = b có det(A) ≠ 0: nghiệm duy nhất là x<sub>j</sub> = det(B<sub>j</sub>)/det(A), trong đó B<sub>j</sub> thay cột j của A bằng b.</p>' +
            EQ('A⁻¹ = ' + F('1', 'det A') + ' · Cᵀ &nbsp;&nbsp;(C là ma trận phần phụ đại số)')
        }
      ],
      examples: [
        {
          title: 'Ví dụ từ Bài 3: Tính định thức cấp 4 bằng đưa về tam giác',
          statementHTML: 'Tính det(A) với A = ' + M([[1, 2, 3, 4], [-1, 0, 1, 2], [2, 1, 3, 4], [5, 2, 1, 7]]) + '.',
          stepsHTML: [
            'Dùng hàng 1 khử cột 1: H₂ → H₂ + H₁, H₃ → H₃ − 2H₁, H₄ → H₄ − 5H₁.',
            'Tiếp tục khử cột 2 và cột 3 thu được đường chéo chính (1, 2, 3, 23/3).',
            'Vậy det(A) = 1 · 2 · 3 · (23/3) = 46.'
          ]
        }
      ],
      mistakes: [
        'Quên lũy thừa cấp n trong công thức det(tA) = tⁿ det(A) (thường nhầm thành t·det A).',
        'Quên chuyển vị ma trận phần phụ đại số C thành Cᵀ trong A⁻¹ = (1/det A)Cᵀ.'
      ],
      quickCheck: {
        questionHTML: 'Cho ma trận vuông A cấp 3 có det(A) = 5. Giá trị của det(2A) bằng bao nhiêu?',
        options: [
          { id: 'a', text: '40', correct: true },
          { id: 'b', text: '10', correct: false },
          { id: 'c', text: '20', correct: false },
          { id: 'd', text: '125', correct: false }
        ],
        hint: 'Dùng tính chất det(tA) = tⁿ det(A) với n = 3.',
        explanation: 'det(2A) = 2³ · det(A) = 8 × 5 = 40.'
      },
      relatedTools: [{ route: '#/tools/symmetric', label: 'Kiểm tra định thức con chính trong Công cụ Bài 10' }]
    },

    /* ============================ BÀI 4 ============================ */
    {
      id: 4,
      code: 'Bài 4',
      title: 'Không gian véc tơ và Bốn không gian con của ma trận',
      shortTitle: 'Không gian véc tơ & 4 KGC',
      isCore: false,
      group: 'Nền tảng (Bài 1–8, 12)',
      sourceNote: 'Tài liệu Bài 4 (18 slide)',
      summary: '8 tiên đề không gian véc tơ, điều kiện không gian con, tập span và bốn không gian con cơ bản C(A), N(A), C(Aᵀ), N(Aᵀ).',
      keywords: ['không gian véc tơ', 'không gian con', 'span', 'không gian cột', 'không gian nghiệm', 'C(A)', 'N(A)'],
      objectives: [
        'Kiểm tra một tập con W ⊂ V có phải là không gian con (chứa 0, đóng với phép cộng và nhân vô hướng).',
        'Hiểu khái niệm không gian sinh span(v₁,…,vₙ).',
        'Phân biệt và mô tả bốn không gian con của Aₘₓₙ: C(A) ⊂ ℝᵐ, N(A) ⊂ ℝⁿ, C(Aᵀ) ⊂ ℝⁿ và N(Aᵀ) ⊂ ℝᵐ.'
      ],
      sections: [
        {
          id: 'b4-subspace',
          title: 'I. Không gian con và tập sinh span',
          html:
            '<p>Tập W ⊂ V là không gian con của V khi thỏa 3 điều kiện: (1) 0 ∈ W; (2) ∀u, v ∈ W ⇒ u + v ∈ W; (3) ∀u ∈ W, ∀λ ∈ ℝ ⇒ λu ∈ W.</p>' +
            '<p>Định lý: Với mọi v₁,…,vₙ ∈ ℝᵐ, tập mọi tổ hợp tuyến tính span(v₁,…,vₙ) luôn là một không gian con của ℝᵐ.</p>'
        },
        {
          id: 'b4-four',
          title: 'II. Bốn không gian con của ma trận Aₘₓₙ',
          html:
            '<ul>' +
            '<li><strong>Không gian cột C(A) ⊂ ℝᵐ:</strong> tập mọi tổ hợp tuyến tính các cột của A, tức {Ax | x ∈ ℝⁿ}.</li>' +
            '<li><strong>Không gian nghiệm N(A) ⊂ ℝⁿ:</strong> tập nghiệm của hệ thuần nhất {x ∈ ℝⁿ | Ax = 0}.</li>' +
            '<li><strong>Không gian hàng C(Aᵀ) ⊂ ℝⁿ:</strong> không gian sinh bởi các hàng của A.</li>' +
            '<li><strong>Không gian nghiệm trái N(Aᵀ) ⊂ ℝᵐ:</strong> {y ∈ ℝᵐ | Aᵀy = 0}.</li>' +
            '</ul>'
        }
      ],
      examples: [
        {
          title: 'Ví dụ từ Bài 4: Mô tả N(B) và C(A)',
          statementHTML: 'Với A = ' + M([[1, 2], [3, 6]]) + ' và B = ' + M([[1, -2], [-2, 4]]) + ', mô tả C(A) và N(B).',
          stepsHTML: [
            'C(A) = {x₁(1,3)ᵀ + x₂(2,6)ᵀ} = {(x₁ + 2x₂)(1,3)ᵀ}: là đường thẳng qua gốc tọa độ trong ℝ² có vtcp (1, 3).',
            'Bx = 0 ⇔ x₁ − 2x₂ = 0 ⇒ N(B) = {x₂(2, 1)ᵀ | x₂ ∈ ℝ}: là đường thẳng có vtcp (2, 1).'
          ]
        }
      ],
      cautions: [
        {
          title: 'Lưu ý chuẩn hóa lỗi in ấn ở Slide 16 Bài 4',
          body: 'Trong ví dụ tìm N(C) với C cỡ 3×2, dòng phương trình thứ 3 trên slide ghi 3x₁ + 3x₃ = 0; vì x = (x₁, x₂)ᵀ ∈ ℝ², phương trình đúng là 3x₁ + 3x₂ = 0 (kết quả N(C) = span((1, −1)ᵀ) vẫn giữ nguyên).'
        }
      ],
      mistakes: [
        'Nhầm không gian chứa C(A) (nằm trong ℝᵐ, số thành phần bằng số hàng) với N(A) (nằm trong ℝⁿ, số thành phần bằng số cột).'
      ],
      quickCheck: {
        questionHTML: 'Cho ma trận A cỡ 3 × 5. Không gian nghiệm N(A) là không gian con của không gian nào?',
        options: [
          { id: 'a', text: 'ℝ⁵', correct: true },
          { id: 'b', text: 'ℝ³', correct: false },
          { id: 'c', text: 'ℝ⁸', correct: false },
          { id: 'd', text: 'ℝ²', correct: false }
        ],
        hint: 'Để tích Ax xác định với A cỡ 3×5, véc tơ x phải có bao nhiêu thành phần?',
        explanation: 'A cỡ 3×5 nhân với x ∈ ℝ⁵ cho kết quả trong ℝ³. Do đó N(A) ⊂ ℝ⁵ và C(A) ⊂ ℝ³.'
      },
      relatedTools: [{ route: '#/tools/svd', label: 'Xem 4 không gian con trực chuẩn qua SVD' }]
    },

    /* ============================ BÀI 5 ============================ */
    {
      id: 5,
      code: 'Bài 5',
      title: 'Hạng của ma trận và Nghiệm đầy đủ của hệ Ax = b',
      shortTitle: 'Hạng & Nghiệm đầy đủ',
      isCore: false,
      group: 'Nền tảng (Bài 1–8, 12)',
      sourceNote: 'Tài liệu Bài 5 (20 slide)',
      summary: 'Định nghĩa hạng r(A), định lý Kronecker–Capelli về số nghiệm, nghiệm đặc biệt của Ax = O và cấu trúc nghiệm đầy đủ x = xₚ + xₙ.',
      keywords: ['hạng ma trận', 'r(A)', 'nghiệm đặc biệt', 'nghiệm riêng', 'nghiệm đầy đủ', 'Ax=b'],
      objectives: [
        'Tính hạng r(A) qua số trụ của ma trận bậc thang U và vận dụng r(A) = r(Aᵀ) ≤ min{m, n}.',
        'Biện luận số nghiệm hệ Ax = b bằng so sánh r(A) và r(A|b).',
        'Tìm nghiệm riêng xₚ, các nghiệm đặc biệt s₁,…,sₖ và viết nghiệm đầy đủ x = xₚ + c₁s₁ + … + cₖsₖ.'
      ],
      sections: [
        {
          id: 'b5-rank',
          title: 'I. Hạng ma trận và điều kiện có nghiệm',
          html:
            '<p>Hạng r(A) là số trụ của ma trận bậc thang U thu được từ khử hàng A. Với hệ Ax = b (A cỡ m × n):</p>' +
            '<ul><li>Hệ vô nghiệm ⇔ r(A) &lt; r(A|b).</li><li>Hệ có nghiệm ⇔ r(A) = r(A|b) = r: duy nhất nghiệm nếu r = n; vô số nghiệm nếu r &lt; n.</li></ul>'
        },
        {
          id: 'b5-sol',
          title: 'II. Nghiệm đặc biệt và cấu trúc nghiệm x = xₚ + xₙ',
          html:
            '<p>Mỗi nghiệm đặc biệt sᵢ của hệ thuần nhất Ax = O tìm bằng cách gán 1 biến tự do bằng 1 và các biến tự do còn lại bằng 0. Nghiệm đầy đủ của Ax = O là xₙ = c₁s₁ + … + cₖsₖ (với k = n − r).</p>' +
            '<p>Để tìm nghiệm riêng xₚ của Ax = b, thường gán mọi biến tự do bằng 0 rồi giải các biến trụ. Nghiệm tổng quát của Ax = b là <strong>x = xₚ + xₙ</strong>.</p>'
        }
      ],
      examples: [
        {
          title: 'Ví dụ từ Bài 5: Cấu trúc nghiệm tổng quát',
          statementHTML: 'Giải hệ ' + SYS(['x₁ + x₂ − 2x₃ + x₄ = 4', 'x₁ + 2x₂ + x₃ − 3x₄ = −3', '2x₁ + 3x₂ − x₃ − 2x₄ = 1']) + '.',
          stepsHTML: [
            'Khử Gauss thu được biến trụ x₁, x₂ và biến tự do x₃, x₄ (r(A) = r(A|b) = 2).',
            'Cho x₃ = x₄ = 0 ⇒ nghiệm riêng xₚ = (11, −7, 0, 0).',
            'Giải hệ thuần nhất Ax = O cho hai nghiệm đặc biệt s₁ = (5, −3, 1, 0) và s₂ = (−5, 4, 0, 1).',
            'Nghiệm tổng quát: x = xₚ + c₁s₁ + c₂s₂ (c₁, c₂ ∈ ℝ).'
          ]
        }
      ],
      mistakes: [
        'Quên rằng nghiệm đặc biệt s₁,…,sₖ phải giải từ hệ thuần nhất Ax = O (vế phải bằng 0), không phải Ax = b.'
      ],
      quickCheck: {
        questionHTML: 'Cho A cỡ 3 × 5 có r(A) = r(A|b) = 2. Hệ thuần nhất Ax = O có bao nhiêu nghiệm đặc biệt?',
        options: [
          { id: 'a', text: '3', correct: true },
          { id: 'b', text: '2', correct: false },
          { id: 'c', text: '1', correct: false },
          { id: 'd', text: '5', correct: false }
        ],
        hint: 'Số nghiệm đặc biệt bằng số biến tự do = n − r(A).',
        explanation: 'Số ẩn n = 5, số trụ r = 2 nên số biến tự do là 5 − 2 = 3, ứng với 3 nghiệm đặc biệt.'
      },
      relatedTools: [{ route: '#/tools/projection', label: 'Kiểm tra hạng & cột trụ trong Công cụ Bài 9' }]
    },

    /* ============================ BÀI 6 ============================ */
    {
      id: 6,
      code: 'Bài 6',
      title: 'Cơ sở và Số chiều của không gian véc tơ',
      shortTitle: 'Cơ sở – Số chiều',
      isCore: false,
      group: 'Nền tảng (Bài 1–8, 12)',
      sourceNote: 'Tài liệu Bài 6 (21 slide)',
      summary: 'Độc lập/phụ thuộc tuyến tính, tập sinh, định nghĩa cơ sở và số chiều, cùng cơ sở và số chiều của 4 không gian con cơ bản.',
      keywords: ['độc lập tuyến tính', 'phụ thuộc tuyến tính', 'cơ sở', 'số chiều', 'dim', 'bốn không gian con'],
      objectives: [
        'Kiểm tra hệ véc tơ độc lập hay phụ thuộc tuyến tính qua r(A) hoặc det(A).',
        'Tìm một cơ sở và số chiều dim W của không gian con cho dưới dạng span hoặc hệ phương trình thuần nhất.',
        'Xác định cơ sở và số chiều của cả 4 không gian con C(A), C(Aᵀ), N(A), N(Aᵀ).'
      ],
      sections: [
        {
          id: 'b6-li',
          title: 'I. Độc lập tuyến tính, cơ sở và số chiều',
          html:
            '<p>Tập {v₁,…,vₙ} trong ℝᵐ độc lập tuyến tính ⇔ hệ Ax = O chỉ có nghiệm tầm thường x = O ⇔ r(A) = n (với A = [v₁ … vₙ]). Nếu n &gt; m thì chắc chắn phụ thuộc tuyến tính.</p>' +
            '<p>Một <strong>cơ sở</strong> của V là tập vừa sinh ra V vừa độc lập tuyến tính. Số véc tơ trong một cơ sở là <strong>số chiều</strong> dim V.</p>'
        },
        {
          id: 'b6-fourdim',
          title: 'II. Cơ sở & số chiều 4 không gian con của Aₘₓₙ (hạng r)',
          html:
            '<ul>' +
            '<li><strong>dim C(A) = r</strong> — cơ sở: các <em>cột trụ của ma trận A ban đầu</em>.</li>' +
            '<li><strong>dim C(Aᵀ) = r</strong> — cơ sở: các <em>hàng khác 0 của dạng bậc thang</em> (hoặc các hàng trụ của A).</li>' +
            '<li><strong>dim N(A) = n − r</strong> — cơ sở: các nghiệm đặc biệt của Ax = O.</li>' +
            '<li><strong>dim N(Aᵀ) = m − r</strong> — cơ sở: các nghiệm đặc biệt của Aᵀy = O.</li>' +
            '</ul>'
        }
      ],
      examples: [
        {
          title: 'Ví dụ từ Bài 6: Bốn không gian con của A cỡ 3 × 4',
          statementHTML: 'Cho A = ' + M([[1, 2, 1, 0], [3, 1, -2, 5], [5, 5, 0, 5]]) + '. Tìm cơ sở và số chiều 4 không gian con.',
          stepsHTML: [
            'Khử Gauss đưa A về bậc thang có 2 trụ ở cột 1, cột 2 ⇒ r(A) = 2.',
            'Cơ sở C(A): {(1,3,5)ᵀ, (2,1,5)ᵀ}, dim C(A) = 2; Cơ sở C(Aᵀ): {(1,2,1,0), (3,1,−2,5)}, dim C(Aᵀ) = 2.',
            'Cơ sở N(A): {(1,−1,1,0)ᵀ, (−2,1,0,1)ᵀ}, dim N(A) = 2; Cơ sở N(Aᵀ): {(−2,−1,1)ᵀ}, dim N(Aᵀ) = 1.'
          ]
        }
      ],
      mistakes: [
        'Lấy các cột của ma trận bậc thang U làm cơ sở cho C(A) (sai! Biến đổi hàng làm thay đổi không gian cột; phải lấy các cột tương ứng từ ma trận A ban đầu).'
      ],
      quickCheck: {
        questionHTML: 'Cho A cỡ 4 × 6 có hạng r(A) = 3. Số chiều của N(A) và N(Aᵀ) lần lượt là bao nhiêu?',
        options: [
          { id: 'a', text: 'dim N(A) = 3 và dim N(Aᵀ) = 1', correct: true },
          { id: 'b', text: 'dim N(A) = 1 và dim N(Aᵀ) = 3', correct: false },
          { id: 'c', text: 'dim N(A) = 3 và dim N(Aᵀ) = 3', correct: false },
          { id: 'd', text: 'dim N(A) = 2 và dim N(Aᵀ) = 2', correct: false }
        ],
        hint: 'Áp dụng dim N(A) = n − r và dim N(Aᵀ) = m − r.',
        explanation: 'Với m = 4, n = 6, r = 3: dim N(A) = 6 − 3 = 3 và dim N(Aᵀ) = 4 − 3 = 1.'
      },
      relatedTools: [{ route: '#/tools/svd', label: 'Tìm cơ sở trực chuẩn 4 không gian con bằng SVD' }]
    },

    /* ============================ BÀI 7 ============================ */
    {
      id: 7,
      code: 'Bài 7',
      title: 'Giá trị riêng – Véc tơ riêng và Chéo hóa vuông',
      shortTitle: 'GTR – VTR & Chéo hóa',
      isCore: false,
      group: 'Nền tảng (Bài 1–8, 12)',
      sourceNote: 'Tài liệu Bài 7 (13 slide)',
      summary: 'Phương trình đặc trưng det(A − λI) = 0, liên hệ vết và định thức, điều kiện chéo hóa S⁻¹AS = Λ và tính lũy thừa Aᵏ.',
      keywords: ['giá trị riêng', 'véc tơ riêng', 'đa thức đặc trưng', 'chéo hóa', 'vết', 'trace'],
      objectives: [
        'Giải phương trình đặc trưng |A − λI| = 0 và tìm véc tơ riêng ứng với mỗi giá trị riêng.',
        'Sử dụng liên hệ tr(A) = ∑λᵢ và det(A) = ∏λᵢ để kiểm tra kết quả.',
        'Kiểm tra điều kiện chéo hóa S⁻¹AS = Λ và áp dụng tính lũy thừa Aᵏ = SΛᵏS⁻¹.'
      ],
      sections: [
        {
          id: 'b7-eig',
          title: 'I. Giá trị riêng, véc tơ riêng và tính chất',
          html:
            '<p>Số λ là giá trị riêng của ma trận vuông A khi tồn tại véc tơ x ≠ 0 sao cho Ax = λx ⇔ (A − λI)x = 0 ⇔ det(A − λI) = 0.</p>' +
            '<p>Liên hệ bất biến quan trọng: <strong>tr(A) = λ₁ + … + λₙ</strong> và <strong>det(A) = λ₁·λ₂…λₙ</strong>. Ngoài ra, nếu (λ, x) là cặp riêng của A thì Aᵏ có cặp riêng (λᵏ, x), aA + bI có cặp riêng (aλ + b, x).</p>'
        },
        {
          id: 'b7-diag',
          title: 'II. Chéo hóa S⁻¹AS = Λ và ứng dụng tính Aᵏ',
          html:
            '<p>Ma trận vuông A cấp n chéo hóa được khi và chỉ khi A có đủ n véc tơ riêng độc lập tuyến tính v₁,…,vₙ. Đặt S = [v₁ … vₙ] và Λ = diag(λ₁,…,λₙ), ta có:</p>' +
            EQ('S⁻¹ A S = Λ &nbsp;⇔&nbsp; A = S Λ S⁻¹ &nbsp;⇒&nbsp; Aᵏ = S Λᵏ S⁻¹')
        }
      ],
      examples: [
        {
          title: 'Ví dụ từ Bài 7: Chéo hóa và tính Aⁿ',
          statementHTML: 'Cho A = ' + M([[1, -2], [1, 4]]) + '. Chéo hóa A và tính Aⁿ.',
          stepsHTML: [
            '|A − λI| = (1 − λ)(4 − λ) + 2 = λ² − 5λ + 6 = 0 ⇒ λ₁ = 2, λ₂ = 3.',
            'Véc tơ riêng: v₁ = (−2, 1)ᵀ ứng với λ₁ = 2; v₂ = (−1, 1)ᵀ ứng với λ₂ = 3.',
            'Lập S = ' + M([[-2, -1], [1, 1]]) + ', S⁻¹ = ' + M([[-1, -1], [1, 2]]) + ', Λ = ' + M([[2, 0], [0, 3]]) + ' ⇒ Aⁿ = SΛⁿS⁻¹.'
          ]
        }
      ],
      mistakes: [
        'Tưởng mọi ma trận vuông đều chéo hóa được (ví dụ A = [[1, 1], [0, 1]] có nghiệm kép λ = 1 nhưng chỉ có 1 véc tơ riêng đltt nên không chéo hóa được!).',
        'Xếp sai thứ tự cột trong S so với thứ tự giá trị riêng trên đường chéo Λ.'
      ],
      quickCheck: {
        questionHTML: 'Biết ma trận vuông A cấp 2 có hai giá trị riêng là λ₁ = 2 và λ₂ = −3. Khi đó tr(A) và det(A) bằng bao nhiêu?',
        options: [
          { id: 'a', text: 'tr(A) = −1 và det(A) = −6', correct: true },
          { id: 'b', text: 'tr(A) = 5 và det(A) = 6', correct: false },
          { id: 'c', text: 'tr(A) = −6 và det(A) = −1', correct: false },
          { id: 'd', text: 'Không đủ dữ kiện xác định', correct: false }
        ],
        hint: 'Tổng các giá trị riêng bằng vết tr(A), tích các giá trị riêng bằng định thức det(A).',
        explanation: 'tr(A) = 2 + (−3) = −1; det(A) = 2 × (−3) = −6.'
      },
      relatedTools: [{ route: '#/tools/symmetric', label: 'Tính giá trị riêng ma trận đối xứng' }]
    },

    /* ============================ BÀI 8 ============================ */
    {
      id: 8,
      code: 'Bài 8',
      title: 'Tính trực giao, Gram–Schmidt và Ma trận trực giao',
      shortTitle: 'Tính trực giao & Gram–Schmidt',
      isCore: false,
      group: 'Nền tảng (Bài 1–8, 12)',
      sourceNote: 'Tài liệu Bài 8 (11 slide)',
      summary: 'Không gian con trực giao, phần bù trực giao N(A) = C(Aᵀ)⊥, trực giao hóa Gram–Schmidt và tính chất ma trận trực giao QᵀQ = I.',
      keywords: ['trực giao', 'phần bù trực giao', 'gram-schmidt', 'trực chuẩn', 'ma trận trực giao'],
      objectives: [
        'Nắm định lý trực giao của 4 không gian con: N(A) = C(Aᵀ)⊥ và N(Aᵀ) = C(A)⊥.',
        'Thực hiện thuật toán trực giao hóa Gram–Schmidt để dựng cơ sở trực giao / trực chuẩn.',
        'Kiểm tra và áp dụng các tính chất của ma trận trực giao Q (Qᵀ = Q⁻¹, |Q| = ±1, bảo toàn tích vô hướng).'
      ],
      sections: [
        {
          id: 'b8-orth',
          title: 'I. Phần bù trực giao của 4 không gian con',
          html:
            '<p>Hai véc tơ u, v trực giao nếu u·v = 0. Phần bù trực giao của W ⊂ ℝⁿ là W⊥ = {u ∈ ℝⁿ | u·v = 0, ∀v ∈ W}.</p>' +
            EQ('N(A) = C(Aᵀ)⊥ &nbsp;&nbsp;và&nbsp;&nbsp; N(Aᵀ) = C(A)⊥')
        },
        {
          id: 'b8-gs',
          title: 'II. Gram–Schmidt và Ma trận trực giao Q',
          html:
            '<p>Từ hệ độc lập {v₁,…,vₙ}, đặt u₁ = v₁ và lần lượt trừ đi các thành phần chiếu lên các uᵢ trước đó để uₖ ⊥ uᵢ (i &lt; k). Chia mỗi uₖ cho độ dài |uₖ| để được hệ trực chuẩn.</p>' +
            '<p>Ma trận vuông Q là <strong>ma trận trực giao</strong> nếu QᵀQ = QQᵀ = I (tức Qᵀ = Q⁻¹). Khi đó |Q| = ±1 và (Qu)·(Qv) = u·v.</p>'
        }
      ],
      examples: [
        {
          title: 'Ví dụ từ Bài 8: Trực giao hóa Gram–Schmidt',
          statementHTML: 'Trực giao hóa v₁ = (1, −1, 0, 0), v₂ = (0, 1, −1, 0), v₃ = (0, 0, 1, −1).',
          stepsHTML: [
            'Đặt u₁ = v₁ = (1, −1, 0, 0) có u₁·u₁ = 2.',
            'u₂ = a u₁ + v₂ với a = −(u₁·v₂)/(u₁·u₁) = −(−1)/2 = 1/2 ⇒ u₂ = (1/2, 1/2, −1, 0).',
            'Tương tự tính b = −(u₁·v₃)/|u₁|² = 0, c = −(u₂·v₃)/|u₂|² = 2/3 ⇒ u₃ = (1/3, 1/3, 1/3, −1).'
          ]
        }
      ],
      mistakes: [
        'Quên bước chuẩn hóa (chia cho độ dài |uᵢ|) khi đề yêu cầu hệ trực chuẩn thay vì chỉ trực giao.'
      ],
      quickCheck: {
        questionHTML: 'Cho Q là ma trận trực giao cấp n (QᵀQ = I). Định thức det(Q) có thể nhận những giá trị nào?',
        options: [
          { id: 'a', text: 'Chỉ có thể là 1 hoặc −1', correct: true },
          { id: 'b', text: 'Chỉ có thể là 1', correct: false },
          { id: 'c', text: 'Mọi số thực khác 0', correct: false },
          { id: 'd', text: 'Bằng 0', correct: false }
        ],
        hint: 'Lấy định thức hai vế đẳng thức QᵀQ = I và dùng det(Qᵀ) = det(Q).',
        explanation: 'det(QᵀQ) = det(Qᵀ)·det(Q) = (det Q)² = det(I) = 1 ⇒ det(Q) = ±1.'
      },
      relatedTools: [{ route: '#/tools/svd', label: 'Kiểm chứng trực giao UᵀU = I, VᵀV = I trong Công cụ SVD' }]
    },

    /* ============================ BÀI 9 (CORE) ============================ */
    {
      id: 9,
      code: 'Bài 9',
      title: 'Phép chiếu và Phương pháp bình phương tối thiểu',
      shortTitle: 'Phép chiếu & Bình phương tối thiểu',
      isCore: true,
      group: 'Trọng tâm chuyên sâu (Bài 9, 10, 11, 13)',
      sourceNote: 'Tài liệu 9.pdf (26 trang, biên soạn Vũ Nam Phong)',
      summary: 'Hình chiếu vuông góc p lên không gian cột C(A), vector sai số e = b − p, phương trình chuẩn tắc AᵀAx̂ = Aᵀb, xử lý trường hợp thiếu hạng bằng ma trận cột trụ D và xấp xỉ dữ liệu bằng đa thức/parabol.',
      keywords: ['phép chiếu', 'hình chiếu vuông góc', 'vector sai số', 'phương trình chuẩn tắc', 'bình phương tối thiểu', 'ma trận chiếu', 'parabol', 'cột trụ', 'khớp đường cong'],
      objectives: [
        'Hiểu định nghĩa hình chiếu vuông góc p ∈ C(A) sao cho vector sai số e = b − p trực giao với toàn bộ C(A).',
        'Thiết lập và giải phương trình chuẩn tắc AᵀAx̂ = Aᵀb; phân biệt rõ trường hợp đủ hạng cột r(A) = n và thiếu hạng cột r(A) < n.',
        'Nắm vững các tính chất của ma trận chiếu P (P² = P, Pᵀ = P, I − P chiếu lên N(Aᵀ)).',
        'Vận dụng phương pháp bình phương tối thiểu để tìm nghiệm gần đúng cho hệ Ax = b vô nghiệm và tìm đường thẳng / parabol gần nhất tập điểm dữ liệu.'
      ],
      sections: [
        {
          id: 'b9-proj',
          title: '1. Hình chiếu vuông góc và Phương trình chuẩn tắc',
          html:
            '<p>Cho ma trận A cỡ m × n và vector <strong>b</strong> ∈ ℝᵐ. <strong>Hình chiếu</strong> của <strong>b</strong> lên không gian cột C(A) là vector <strong>p</strong> ∈ C(A) sao cho <strong>vector sai số e = b − p</strong> trực giao với mọi vector thuộc C(A).</p>' +
            '<p>Vì C(A) sinh bởi các cột c₁, …, cₙ của A nên điều kiện trực giao tương đương:</p>' +
            EQ('cⱼᵀ(<strong>b</strong> − <strong>p</strong>) = 0 (∀j = 1,…,n) &nbsp;⇔&nbsp; Aᵀ(<strong>b</strong> − <strong>p</strong>) = 0') +
            '<p>Do <strong>p</strong> ∈ C(A), đặt <strong>p</strong> = A<strong>x̂</strong> và thay vào phương trình trên, ta thu được <strong>phương trình chuẩn tắc (Normal Equation)</strong>:</p>' +
            EQ('Aᵀ A <strong>x̂</strong> = Aᵀ <strong>b</strong> &nbsp;&nbsp;(*)')
        },
        {
          id: 'b9-cases',
          title: '2. Hai trường hợp giải phương trình chuẩn tắc & Ma trận chiếu P',
          html:
            '<p>Do A cỡ m × n nên AᵀA vuông cỡ n × n và r(AᵀA) = r(A). Do đó ta kiểm tra khả nghịch của AᵀA bằng hạng r(A):</p>' +
            '<ul>' +
            '<li><strong>Trường hợp 1 — Đủ hạng cột r(A) = n:</strong> tồn tại (AᵀA)⁻¹. Nghiệm <strong>x̂</strong> duy nhất và hình chiếu là:' +
            EQ('<strong>x̂</strong> = (AᵀA)⁻¹ Aᵀ<strong>b</strong> &nbsp;&nbsp;⇒&nbsp;&nbsp; <strong>p</strong> = A(AᵀA)⁻¹Aᵀ<strong>b</strong> = P<strong>b</strong>') +
            'Trong đó <strong>P = A(AᵀA)⁻¹Aᵀ</strong> gọi là <strong>ma trận chiếu</strong> lên C(A).</li>' +
            '<li><strong>Trường hợp 2 — Thiếu hạng cột r(A) &lt; n:</strong> <strong>KHÔNG tồn tại (AᵀA)⁻¹</strong> (tuyệt đối không áp dụng công thức nghịch đảo lên AᵀA!). Khi đó thay A bởi ma trận <strong>D</strong> gồm các <em>cột trụ</em> của A (khi đó C(D) = C(A) và D đủ hạng cột):' +
            EQ('<strong>x̂</strong><sub>D</sub> = (DᵀD)⁻¹ Dᵀ<strong>b</strong> &nbsp;&nbsp;⇒&nbsp;&nbsp; <strong>p</strong> = D(DᵀD)⁻¹Dᵀ<strong>b</strong>') +
            '</li>' +
            '<li><strong>Trường hợp đặc biệt A cỡ m × 1 (vector cột a ≠ 0):</strong> AᵀA là số thực dương ||a||², nên:' +
            EQ('P = ' + F('A Aᵀ', 'Aᵀ A') + ' = (AᵀA)⁻¹ A Aᵀ') +
            '</li>' +
            '</ul>'
        },
        {
          id: 'b9-props',
          title: '3. Các tính chất quan trọng của phép chiếu',
          html:
            '<ol>' +
            '<li><strong>Tồn tại duy nhất và tối ưu khoảng cách:</strong> Với mọi <strong>b</strong> ∈ ℝᵐ luôn tồn tại duy nhất hình chiếu <strong>p</strong> ∈ C(A), và ||<strong>b</strong> − <strong>p</strong>|| ≤ ||<strong>b</strong> − <strong>y</strong>|| với mọi <strong>y</strong> ∈ C(A). (Lưu ý: <strong>p</strong> luôn duy nhất, nhưng <strong>x̂</strong> chỉ duy nhất khi r(A) = n.)</li>' +
            '<li><strong>Tính chất ma trận chiếu P:</strong> P² = P (chiếu hai lần không đổi) và Pᵀ = P (đối xứng).</li>' +
            '<li><strong>Chiếu lên phần bù trực giao:</strong> Nếu P chiếu lên C(A) thì <strong>I − P</strong> là ma trận chiếu lên N(Aᵀ) (vì <strong>e</strong> = <strong>b</strong> − P<strong>b</strong> = (I − P)<strong>b</strong> ∈ N(Aᵀ)).</li>' +
            '<li><strong>Ánh xạ tuyến tính:</strong> P là ma trận chính tắc của phép chiếu vuông góc từ ℝᵐ → ℝᵐ biến <strong>b</strong> ↦ P<strong>b</strong>.</li>' +
            '<li><strong>Trường hợp cột trực chuẩn:</strong> Nếu A có các cột trực chuẩn (AᵀA = Iₙ; đặc biệt khi A là ma trận vuông trực giao) thì ma trận chiếu rút gọn thành <strong>P = AAᵀ</strong>.</li>' +
            '</ol>'
        },
        {
          id: 'b9-ls',
          title: '4. Phương pháp bình phương tối thiểu & Khớp đường cong dữ liệu',
          html:
            '<p>Khi hệ A<strong>x</strong> = <strong>b</strong> vô nghiệm (tức <strong>b</strong> ∉ C(A)), <strong>nghiệm bình phương tối thiểu</strong> <strong>x̂</strong> là nghiệm cực tiểu hóa độ dài sai số:</p>' +
            EQ('||<strong>b</strong> − A<strong>x̂</strong>|| = min<sub>x ∈ ℝⁿ</sub> ||<strong>b</strong> − A<strong>x</strong>||') +
            '<p>Nhận xét: nếu hệ A<strong>x</strong> = <strong>b</strong> có nghiệm thì nghiệm bình phương tối thiểu trùng với nghiệm đúng. Trong mọi trường hợp, tập các nghiệm bình phương tối thiểu chính là tập nghiệm của phương trình chuẩn tắc AᵀA<strong>x</strong> = Aᵀ<strong>b</strong>.</p>' +
            '<p><strong>Bài toán tìm đường cong đa thức gần nhất m điểm (t₁, y₁), …, (tₘ, yₘ):</strong> Muốn tìm y = f(t) = C₀ + C₁t + … + Cₙtⁿ sao cho ∑[f(tᵢ) − yᵢ]² nhỏ nhất, ta lập ma trận thiết kế A với hàng i là [1, tᵢ, …, tᵢⁿ], <strong>x</strong> = [C₀, …, Cₙ]ᵀ, <strong>b</strong> = [y₁, …, yₘ]ᵀ rồi giải phương trình chuẩn tắc AᵀA<strong>x</strong> = Aᵀ<strong>b</strong>.</p>'
        }
      ],
      examples: [
        {
          title: 'Ví dụ 1 (9.pdf, trang 10): Chiếu khi A đủ hạng cột (r(A) = n = 2)',
          statementHTML:
            'Cho A = ' + M([[1, 0], [1, 1], [1, 2]]) + ', <strong>b</strong> = ' + V([6, 0, 0]) + '. Tìm hình chiếu <strong>p</strong> của <strong>b</strong> lên C(A).',
          stepsHTML: [
            'Kiểm tra nhanh: hai cột của A không tỉ lệ ⇒ r(A) = 2 = n ⇒ tồn tại (AᵀA)⁻¹.',
            'Tính AᵀA = ' + M([[3, 3], [3, 5]]) + ' và Aᵀ<strong>b</strong> = ' + V([6, 0]) + '.',
            'Giải AᵀA<strong>x̂</strong> = Aᵀ<strong>b</strong>: ' + SYS(['3x₁ + 3x₂ = 6', '3x₁ + 5x₂ = 0']) + ' ⇒ <strong>x̂</strong> = ' + V([5, -3]) + '.',
            'Suy ra hình chiếu <strong>p</strong> = A<strong>x̂</strong> = ' + V([5, 2, -1]) + '. Kiểm tra sai số <strong>e</strong> = <strong>b</strong> − <strong>p</strong> = (1, −2, 1)ᵀ thỏa Aᵀ<strong>e</strong> = (0, 0)ᵀ.'
          ],
          toolLink: { route: '#/tools/projection', preset: 'ch9_ex1', label: 'Nạp Ví dụ 1 vào Công cụ Phép chiếu →' }
        },
        {
          title: 'Ví dụ 2 (9.pdf, trang 12): Chiếu khi A thiếu hạng cột (r(A) = 2 < 3)',
          statementHTML:
            'Cho A = ' + M([[1, 2, 1], [0, 1, 1], [-1, 0, 1]]) + ', <strong>b</strong> = ' + V([1, 11, -3]) + '. Tìm hình chiếu <strong>p</strong> của <strong>b</strong> lên C(A).',
          stepsHTML: [
            'Khử Gauss trên A: H₃ → H₃ + H₁ rồi H₃ → H₃ − 2H₂ cho bậc thang ' + M([[1, 2, 1], [0, 1, 1], [0, 0, 0]]) + '. Chỉ có 2 cột trụ là cột 1 và cột 2 ⇒ r(A) = 2 &lt; 3, không tồn tại (AᵀA)⁻¹.',
            'Thay A bởi ma trận cột trụ D = ' + M([[1, 2], [0, 1], [-1, 0]]) + '. Tính DᵀD = ' + M([[2, 2], [2, 5]]) + ' và Dᵀ<strong>b</strong> = ' + V([4, 13]) + '.',
            'Giải DᵀD<strong>x̂</strong><sub>D</sub> = Dᵀ<strong>b</strong> được <strong>x̂</strong><sub>D</sub> = ' + V([-1, 3]) + '.',
            'Hình chiếu duy nhất: <strong>p</strong> = D<strong>x̂</strong><sub>D</sub> = ' + V([5, 3, 1]) + '. (Kiểm tra: <strong>e</strong> = (−4, 8, −4)ᵀ trực giao với cả 3 cột của A!)'
          ],
          toolLink: { route: '#/tools/projection', preset: 'ch9_ex2', label: 'Nạp Ví dụ 2 vào Công cụ Phép chiếu →' }
        },
        {
          title: 'Ví dụ 3 (9.pdf, trang 26): Tìm parabol gần nhất 4 điểm dữ liệu',
          statementHTML: 'Tìm parabol y = C₀ + C₁t + C₂t² gần nhất 4 điểm: (0, 12), (1, 8), (2, 16), (3, 16).',
          stepsHTML: [
            'Lập hệ Ax = b với A = ' + M([[1, 0, 0], [1, 1, 1], [1, 2, 4], [1, 3, 9]]) + ', <strong>b</strong> = ' + V([12, 8, 16, 16]) + '.',
            'Tính AᵀA = ' + M([[4, 6, 14], [6, 14, 36], [14, 36, 98]]) + ' và Aᵀ<strong>b</strong> = ' + V([52, 88, 216]) + '.',
            'Giải AᵀA<strong>x</strong> = Aᵀ<strong>b</strong> thu được <strong>x</strong> = ' + V([11, -1, 1]) + ' ⇒ Parabol cần tìm là <strong>y = 11 − t + t²</strong> (tổng bình phương sai số ∑eᵢ² = 20).'
          ],
          toolLink: { route: '#/tools/projection', preset: 'ch9_parabola', label: 'Mở đồ thị Parabol trong Công cụ →' }
        }
      ],
      cautions: [
        {
          title: 'Điểm cần đối chiếu tài liệu (Slide 8, 9.pdf — Cần giảng viên kiểm tra)',
          body: 'Tại mục Chú ý cuối trang 8 của 9.pdf có in P = AAᵀ / (AᵀA)⁻¹. Về mặt toán học, vì AᵀA là một số thực dương với A cỡ m × 1 (A ≠ 0), ma trận chiếu đúng phải là P = AAᵀ / (AᵀA) = (AᵀA)⁻¹AAᵀ (không đặt số mũ −1 ở mẫu số).'
        },
        {
          title: 'Lưu ý kích thước nghiệm ở TH2 (Slide 21, 9.pdf)',
          body: 'Khi r(A) < n, việc thay A bằng ma trận cột trụ D (cỡ m × r) cho nghiệm x̂_D ∈ ℝʳ (tương ứng một nghiệm riêng của hệ chuẩn tắc trong ℝⁿ khi gán các biến tự do bằng 0) và luôn cho đúng hình chiếu duy nhất p = Dx̂_D. Trong khi đó, hệ AᵀAx = Aᵀb thực chất có vô số nghiệm bình phương tối thiểu trong ℝⁿ (xem thêm nghiệm chuẩn nhỏ nhất x⁺ = A⁺b ở Bài 13).'
        }
      ],
      mistakes: [
        'Tự động bấm tính (AᵀA)⁻¹ mà không kiểm tra r(A) = n trước; khi cột phụ thuộc tuyến tính thì det(AᵀA) = 0.',
        'Nhầm vector nghiệm x̂ ∈ ℝⁿ (hệ số tổ hợp các cột) với hình chiếu p = Ax̂ ∈ ℝᵐ.',
        'Trong bài toán khớp đường cong, quên cột đầu tiên gồm toàn số 1 ứng với hệ số tự do C₀.'
      ],
      quickCheck: {
        questionHTML: 'Khi chiếu b = (6, 0, 0)ᵀ lên C(A) trong Ví dụ 1 và tìm được p = (5, 2, −1)ᵀ, vector sai số e = b − p là gì?',
        options: [
          { id: 'a', text: '(1, −2, 1)ᵀ', correct: true },
          { id: 'b', text: '(−1, 2, −1)ᵀ', correct: false },
          { id: 'c', text: '(5, −3)ᵀ', correct: false },
          { id: 'd', text: '(11, 2, −1)ᵀ', correct: false }
        ],
        hint: 'Tính từng thành phần của e = b − p = (6−5, 0−2, 0−(−1))ᵀ.',
        explanation: 'e = b − p = (6 − 5, 0 − 2, 0 − (−1))ᵀ = (1, −2, 1)ᵀ. Dễ kiểm tra Aᵀe = (0, 0)ᵀ.'
      },
      relatedTools: [
        { route: '#/tools/projection', label: 'Công cụ Phép chiếu & Bình phương tối thiểu' },
        { route: '#/tools/svd', label: 'Liên hệ nghiệm chuẩn nhỏ nhất x⁺ = A⁺b (Bài 13)' }
      ]
    },

    /* ============================ BÀI 10 (CORE) ============================ */
    {
      id: 10,
      code: 'Bài 10',
      title: 'Ma trận đối xứng, Ma trận xác định dương và Chuẩn',
      shortTitle: 'Đối xứng, Xác định dương & Chuẩn',
      isCore: true,
      group: 'Trọng tâm chuyên sâu (Bài 9, 10, 11, 13)',
      sourceNote: 'Tài liệu 10.pdf (66 trang, biên soạn Vũ Nam Phong)',
      summary: 'Tính chất ma trận đối xứng (QΛQᵀ), định nghĩa và 4 tiêu chuẩn tương đương của ma trận xác định dương, phân tích Cholesky A = LLᵀ, dạng toàn phương, ứng dụng cực trị/elip, chuẩn vector và chuẩn ma trận.',
      keywords: ['ma trận đối xứng', 'xác định dương', 'bán xác định dương', 'dạng toàn phương', 'cholesky', 'định thức con chính', 'chuẩn vector', 'chuẩn ma trận', 'frobenius', 'euclid', 'manhattan'],
      objectives: [
        'Nắm các tính chất đặc trưng của ma trận thực đối xứng, đặc biệt là định lý phổ A = QΛQᵀ với Q trực giao và giá trị riêng thực.',
        'Phân biệt xác định dương, bán xác định dương, xác định âm, bán xác định âm qua dạng toàn phương xᵀAx.',
        'Kiểm tra tính xác định dương của ma trận đối xứng bằng giá trị riêng, trụ khử Gauss, định thức con chính và lập phân tích Cholesky A = LLᵀ.',
        'Tính thành thạo các chuẩn vector (||x||₁, ||x||₂, ||x||∞, p-norm) và chuẩn ma trận (||A||₁, ||A||∞, ||A||₂, ||A||₂,₁, ||A||_F) cùng tính tương đương chuẩn.'
      ],
      sections: [
        {
          id: 'b10-sym',
          title: '1. Ma trận đối xứng và phân tích trực giao A = QΛQᵀ',
          html:
            '<p>Ma trận vuông A cỡ n × n là <strong>đối xứng</strong> nếu A = Aᵀ (a<sub>ij</sub> = a<sub>ji</sub> ∀i, j). Với mọi ma trận thực A bất kỳ, các tích AᵀA và AAᵀ luôn là ma trận đối xứng; ma trận kề của đa đồ thị vô hướng cũng đối xứng.</p>' +
            '<p><strong>Tính chất cốt lõi (với A, B thực đối xứng cùng cấp):</strong></p>' +
            '<ul>' +
            '<li>A ± B, Aⁿ và A⁻¹ (nếu tồn tại) đều đối xứng; tích AB đối xứng ⇔ AB = BA.</li>' +
            '<li>Mọi giá trị riêng của A đều là <strong>số thực</strong> và chọn được hệ vector riêng lập thành hệ <strong>trực chuẩn</strong>.</li>' +
            '<li>Phân tích phổ trực giao: <strong>A = QΛQ⁻¹ = QΛQᵀ</strong> với Q trực giao (Q⁻¹ = Qᵀ) và Λ = diag(λ₁,…,λₙ).</li>' +
            '</ul>'
        },
        {
          id: 'b10-pd',
          title: '2. Ma trận xác định dương, Dạng toàn phương và 4 tiêu chuẩn tương đương',
          html:
            '<p>Với ma trận vuông A cấp n bất kỳ và mọi <strong>x</strong> ∈ ℝⁿ, <strong>x</strong> ≠ <strong>0</strong>:</p>' +
            '<ul>' +
            '<li><strong>Xác định dương:</strong> xᵀAx &gt; 0 &nbsp;|&nbsp; <strong>Bán xác định dương:</strong> xᵀAx ≥ 0</li>' +
            '<li><strong>Xác định âm:</strong> xᵀAx &lt; 0 &nbsp;|&nbsp; <strong>Bán xác định âm:</strong> xᵀAx ≤ 0</li>' +
            '</ul>' +
            '<p><strong>Định lý (4 mệnh đề tương đương — áp dụng khi A là ma trận ĐỐI XỨNG cấp n):</strong></p>' +
            '<ol><li>A xác định dương (xᵀAx &gt; 0 ∀x ≠ 0);</li><li>Mọi giá trị riêng của A đều dương (λᵢ &gt; 0);</li><li>Mọi trụ ở ma trận bậc thang thu được từ khử Gauss A (không đổi hàng) đều dương;</li><li>Các định thức con chính từ cấp 1 đến cấp n đều dương (tiêu chuẩn Sylvester).</li></ol>' +
            '<p><strong>Dạng toàn phương:</strong> f(x₁,…,xₙ) = ∑∑ c<sub>ij</sub>xᵢxⱼ = <strong>x</strong>ᵀA<strong>x</strong> với ma trận đối xứng chuẩn hóa a<sub>ij</sub> = (c<sub>ij</sub> + c<sub>ji</sub>)/2 (nếu viết gom j ≥ i thì a<sub>ii</sub> = b<sub>ii</sub> và a<sub>ij</sub> = b<sub>ij</sub>/2 khi i ≠ j). Việc xét dấu A vuông bất kỳ quy về xét dấu ma trận đối xứng tương ứng A<sub>s</sub> = (A + Aᵀ)/2.</p>'
        },
        {
          id: 'b10-chol',
          title: '3. Phân tích Cholesky và Ứng dụng',
          html:
            '<p><strong>Phân tích Cholesky:</strong> Nếu A <strong>đối xứng xác định dương</strong> thì tồn tại ma trận tam giác dưới L sao cho:</p>' +
            EQ('A = L₁ D L₁ᵀ = L Lᵀ &nbsp;&nbsp;với&nbsp;&nbsp; L = L₁ D<sup>1/2</sup>') +
            '<p>trong đó D = diag(a₁,…,aₙ) chứa các trụ dương của ma trận bậc thang U = DL₁ᵀ. Cholesky được dùng rất rộng rãi trong giải số và mô phỏng Monte Carlo.</p>' +
            '<p><strong>Ứng dụng 1 (Cực tiểu hàm hai biến):</strong> Tại điểm dừng M(x₀, y₀) có f′<sub>x</sub>(M) = f′<sub>y</sub>(M) = 0, nếu ma trận Hessian A = [[f″<sub>xx</sub>, f″<sub>xy</sub>], [f″<sub>yx</sub>, f″<sub>yy</sub>]] xác định dương thì f đạt cực tiểu tại M.</p>' +
            '<p><strong>Ứng dụng 2 (Đưa elip về dạng chính tắc):</strong> Với ax² + 2bxy + cy² = 1 (a &gt; 0, ac &gt; b²), viết vᵀAv = 1 với A = [[a, b], [b, c]] đối xứng xác định dương. Thay A = QΛQᵀ và đặt [X, Y] = vᵀQ cho dạng chính tắc λ₁X² + λ₂Y² = 1; các cột của Q chính là vector chỉ phương hai trục elip.</p>'
        },
        {
          id: 'b10-norms',
          title: '4. Chuẩn của vector và Chuẩn của ma trận',
          html:
            '<p>Một <strong>chuẩn</strong> thỏa 3 tiên đề: bất đẳng thức tam giác p(u+v) ≤ p(u) + p(v), thuần nhất dương p(au) = |a|p(u), và xác định dương p(u) = 0 ⇔ u = 0.</p>' +
            '<p><strong>Chuẩn vector thường gặp trên ℝⁿ (trường hợp riêng của p-norm):</strong></p>' +
            '<ul>' +
            '<li>Chuẩn Euclid (p = 2): ||x||₂ = (x₁² + … + xₙ²)<sup>1/2</sup></li>' +
            '<li>Chuẩn Manhattan / taxicab (p = 1): ||x||₁ = ∑|xᵢ|</li>' +
            '<li>Chuẩn maximum (p → ∞): ||x||<sub>∞</sub> = max{|x₁|, …, |xₙ|}</li>' +
            '</ul>' +
            EQ('||x||<sub>∞</sub> ≤ ||x||₂ ≤ ||x||₁ ≤ √n ||x||₂ ≤ n ||x||<sub>∞</sub> &nbsp;&nbsp;(3 chuẩn tương đương)') +
            '<p><strong>Chuẩn ma trận thường dùng cho A<sub>m×n</sub> (cột c₁…cₙ, hàng h₁…hₘ):</strong></p>' +
            '<ul>' +
            '<li><strong>Chuẩn 1 (cột):</strong> ||A||₁ = max<sub>1≤j≤n</sub> ||cⱼ||₁ = max<sub>j</sub> ∑ᵢ|a<sub>ij</sub>|</li>' +
            '<li><strong>Chuẩn ∞ (hàng):</strong> ||A||<sub>∞</sub> = max<sub>1≤i≤m</sub> ||hᵢ||₁ = max<sub>i</sub> ∑ⱼ|a<sub>ij</sub>|</li>' +
            '<li><strong>Chuẩn phổ (chuẩn 2):</strong> ||A||₂ = σ<sub>max</sub>(A) = max √λᵢ(AᵀA)</li>' +
            '<li><strong>Chuẩn (2,1):</strong> ||A||<sub>2,1</sub> = ∑<sub>j=1..n</sub> ||cⱼ||₂ (thường dùng trong thống kê)</li>' +
            '<li><strong>Chuẩn Frobenius:</strong> ||A||<sub>F</sub> = (∑ᵢ∑ⱼ a<sub>ij</sub>²)<sup>1/2</sup>, luôn có ||A||₂ ≤ ||A||<sub>F</sub>.</li>' +
            '</ul>'
        }
      ],
      examples: [
        {
          title: 'Ví dụ 1 & 2 (10.pdf, trang 20–25): Xét dấu ma trận không đối xứng qua dạng toàn phương',
          statementHTML: 'Xét tính xác định dấu của A = ' + M([[1, 2], [4, 10]]) + ' và B = ' + M([[1, 2], [4, 9]]) + '.',
          stepsHTML: [
            'Với A: xᵀAx = x₁² + (2 + 4)x₁x₂ + 10x₂² = x₁² + 6x₁x₂ + 10x₂² = (x₁ + 3x₂)² + x₂² &gt; 0 ∀(x₁, x₂) ≠ (0, 0) ⇒ A <strong>xác định dương</strong>.',
            'Với B: xᵀBx = x₁² + 6x₁x₂ + 9x₂² = (x₁ + 3x₂)² ≥ 0 (bằng 0 khi x₁ = −3x₂ ≠ 0) ⇒ B <strong>bán xác định dương</strong>.',
            'Tương tự, C = −A là xác định âm và D = −B là bán xác định âm.'
          ],
          toolLink: { route: '#/tools/symmetric', preset: 'ch10_ex1', label: 'Kiểm chứng Ví dụ 1 trong Công cụ Bài 10 →' }
        },
        {
          title: 'Ví dụ 3 (10.pdf, trang 32): Kiểm tra XĐD bằng cả 3 tiêu chuẩn & Cholesky',
          statementHTML: 'Cho ma trận đối xứng A = ' + M([[1, 2], [2, 6]]) + '. Kiểm tra xác định dương và tìm phân tích Cholesky.',
          stepsHTML: [
            'Tiêu chuẩn (3) — Khử Gauss: H₂ → H₂ − 2H₁ cho U = ' + M([[1, 2], [0, 2]]) + ', hai trụ 1 &gt; 0, 2 &gt; 0 ⇒ XĐD.',
            'Tiêu chuẩn (4) — Định thức con chính: Δ₁ = 1 &gt; 0, Δ₂ = |A| = 1·6 − 2·2 = 2 &gt; 0 ⇒ XĐD.',
            'Tiêu chuẩn (2) — Giá trị riêng: (1−λ)(6−λ) − 4 = 0 ⇒ λ = (7 ± √41)/2 ≈ 6.702 và 0.298 (đều dương).',
            'Phân tích Cholesky: L₁ = ' + M([[1, 0], [2, 1]]) + ', D = diag(1, 2) ⇒ L = L₁D<sup>1/2</sup> = ' + M([[1, 0], [2, '√2']]) + ', kiểm tra LLᵀ = A.'
          ],
          toolLink: { route: '#/tools/symmetric', preset: 'ch10_spd', label: 'Chạy phân tích Cholesky trên Công cụ →' }
        }
      ],
      cautions: [
        {
          title: 'Điều kiện đối xứng khi áp dụng 4 tiêu chuẩn (Slide 27, 10.pdf)',
          body: 'Các tiêu chuẩn (2) giá trị riêng dương, (3) trụ Gauss dương và (4) định thức con chính dương chỉ tương đương với tính xác định dương khi A ĐỐI XỨNG (A = Aᵀ). Với ma trận không đối xứng như A = [[1, 2], [4, 10]], cần đưa về phần đối xứng A_s = (A + Aᵀ)/2 = [[1, 3], [3, 10]] trước khi áp dụng các tiêu chuẩn trên.'
        },
        {
          title: 'Chuẩn hóa ký hiệu ở Ứng dụng 2 (Slide 43, 10.pdf)',
          body: 'Trong dòng biến đổi phương trình elip trên slide 43 có viết vᵀQΛQᵀv = AX² + BY² trong khi đề bài và dòng giải thích dùng hệ số α = λ₁, β = λ₂ (αX² + βY² = 1). Trang web đã chuẩn hóa thống nhất theo αX² + βY² = 1.'
        }
      ],
      mistakes: [
        'Nhầm chuẩn cột ||A||₁ (tổng trị tuyệt đối theo từng CỘT rồi lấy max) với chuẩn hàng ||A||∞ (tổng trị tuyệt đối theo từng HÀNG rồi lấy max).',
        'Áp dụng phân tích Cholesky cho ma trận không đối xứng hoặc chỉ bán xác định dương (có trụ bằng 0).'
      ],
      quickCheck: {
        questionHTML: 'Cho ma trận đối xứng A = [[1, 2], [2, 6]]. Khẳng định nào sau đây ĐÚNG?',
        options: [
          { id: 'a', text: 'A xác định dương vì Δ₁ = 1 > 0 và Δ₂ = det(A) = 2 > 0', correct: true },
          { id: 'b', text: 'A bán xác định dương vì có định thức bằng 0', correct: false },
          { id: 'c', text: 'A không xác định dấu vì có giá trị riêng âm', correct: false },
          { id: 'd', text: 'Không thể áp dụng phân tích Cholesky cho A', correct: false }
        ],
        hint: 'Tính Δ₁ = a₁₁ và Δ₂ = a₁₁a₂₂ − a₁₂².',
        explanation: 'A đối xứng có Δ₁ = 1 > 0 và Δ₂ = 6 − 4 = 2 > 0 nên A xác định dương và có phân tích Cholesky duy nhất A = LLᵀ.'
      },
      relatedTools: [{ route: '#/tools/symmetric', label: 'Công cụ Ma trận đối xứng, XĐD, Cholesky & Chuẩn' }]
    },

    /* ============================ BÀI 11 (CORE) ============================ */
    {
      id: 11,
      code: 'Bài 11',
      title: 'Ma trận đồng dạng và Phân tích giá trị suy biến (SVD)',
      shortTitle: 'Ma trận đồng dạng & SVD',
      isCore: true,
      group: 'Trọng tâm chuyên sâu (Bài 9, 10, 11, 13)',
      sourceNote: 'Tài liệu 11.pdf (34 trang, biên soạn Vũ Nam Phong)',
      summary: 'Định nghĩa ma trận đồng dạng B = M⁻¹AM và 6 bất biến, khối Jordan và cách xác định số khối Jordan, định nghĩa và quy trình tìm phân tích SVD (A = UΣVᵀ) cùng 4 cơ sở trực chuẩn.',
      keywords: ['ma trận đồng dạng', 'bất biến', 'dạng jordan', 'khối jordan', 'svd', 'giá trị suy biến', 'singular value decomposition', 'trực giao'],
      objectives: [
        'Hiểu quan hệ đồng dạng B = M⁻¹AM và ghi nhớ 6 đại lượng bất biến giữa hai ma trận đồng dạng.',
        'Nhận diện khối Jordan, ma trận Jordan và biết cách lập hệ đếm số khối Jordan từ bội đại số kᵢ và dim N(A − λᵢI).',
        'Hiểu cấu trúc phân tích SVD A = UΣVᵀ cho mọi ma trận chữ nhật Aₘₓₙ (không cần vuông hay chéo hóa được!).',
        'Thực hiện được quy trình tính U, Σ, V từ AᵀA và đọc ngay 4 cơ sở trực chuẩn của C(A), N(Aᵀ), C(Aᵀ), N(A).'
      ],
      sections: [
        {
          id: 'b11-sim',
          title: '1. Ma trận đồng dạng và các bất biến',
          html:
            '<p>Hai ma trận vuông cùng cấp A, B được gọi là <strong>đồng dạng</strong> nếu tồn tại ma trận khả nghịch M sao cho:</p>' +
            EQ('B = M⁻¹ A M') +
            '<p><strong>Tính chất bảo toàn:</strong> Hai ma trận đồng dạng A và B luôn giống nhau ở cả 6 đặc trưng: <strong>(1) giá trị riêng, (2) vết tr(A) = tr(B), (3) định thức det(A) = det(B), (4) hạng r(A) = r(B), (5) số vector riêng độc lập tuyến tính, và (6) dạng Jordan</strong>.</p>' +
            '<p>Chú ý về vector riêng: nếu v là vector riêng ứng với λ của A thì <strong>M⁻¹v</strong> (không nhất thiết là v) là vector riêng ứng với λ của B. Để kiểm tra đồng dạng có 4 cách (Slide 26): dùng định nghĩa, so sánh dạng Jordan, tìm M khả nghịch thỏa MB = AM, hoặc kiểm tra cả hai cùng có n giá trị riêng phân biệt giống nhau.</p>'
        },
        {
          id: 'b11-jordan',
          title: '2. Dạng chuẩn Jordan (mức độ theo tài liệu)',
          html:
            '<p><strong>Khối Jordan</strong> cỡ k ứng với λ là ma trận có λ trên đường chéo chính, số 1 trên đường chéo sát trên (j<sub>i,i+1</sub> = 1) và 0 ở các vị trí còn lại. Ma trận đường chéo là trường hợp riêng gồm n khối Jordan cỡ 1 × 1.</p>' +
            '<p>Nếu A có s vector riêng độc lập tuyến tính thì A đồng dạng với ma trận Jordan J gồm đúng s khối Jordan, và Aᵐ = M⁻¹JᵐM (trong đó Jᵐ tính lũy thừa riêng từng khối).</p>' +
            '<p><strong>Quy trình xác định kích cỡ khối Jordan cho mỗi GTR λᵢ (bội đại số kᵢ):</strong> Tìm dᵢ = dim N(A − λᵢI) (số khối Jordan của λᵢ). Gọi xₗ là số khối cỡ l (l = 1,…,kᵢ), ta có hệ nguyên không âm:</p>' +
            EQ(SYS(['x₁ + x₂ + … + x<sub>kᵢ</sub> = dim N(A − λᵢI)', 'x₁ + 2x₂ + … + kᵢx<sub>kᵢ</sub> = kᵢ'])) +
            '<p>Nếu hệ có nghiệm nguyên không âm duy nhất thì xác định xong dạng Jordan; nếu không duy nhất thì cần thêm đa thức cực tiểu (tài liệu tham khảo thêm Lê Tuấn Hoa, tr. 140).</p>'
        },
        {
          id: 'b11-svd',
          title: '3. Phân tích giá trị suy biến (SVD: A = UΣVᵀ)',
          html:
            '<p><strong>Định lý tồn tại SVD:</strong> Với <strong>mọi</strong> ma trận thực A cỡ m × n, luôn tồn tại hai ma trận trực giao U (cỡ m × m), V (cỡ n × n) và ma trận Σ (cỡ m × n, có σ<sub>ij</sub> = 0 khi i ≠ j và σ<sub>ii</sub> ≥ 0) sao cho:</p>' +
            EQ('A = U Σ Vᵀ') +
            '<p>Các phần tử σ<sub>ii</sub> trên đường chéo chính của Σ được gọi là các <strong>giá trị suy biến (singular values)</strong> của A.</p>' +
            '<p><strong>Liên hệ với 4 không gian con cơ bản (Slide 30, với r = r(A) là số giá trị suy biến dương):</strong></p>' +
            '<ul>' +
            '<li>r cột đầu tiên của V là cơ sở trực chuẩn của <strong>C(Aᵀ)</strong>.</li>' +
            '<li>n − r cột cuối của V là cơ sở trực chuẩn của <strong>N(A)</strong>.</li>' +
            '<li>r cột đầu tiên của U là cơ sở trực chuẩn của <strong>C(A)</strong>.</li>' +
            '<li>m − r cột cuối của U là cơ sở trực chuẩn của <strong>N(Aᵀ)</strong>.</li>' +
            '</ul>'
        },
        {
          id: 'b11-algo',
          title: '4. Quy trình tính SVD từng bước',
          html:
            '<ol>' +
            '<li>Tính ma trận đối xứng AᵀA (cỡ n × n), tìm các giá trị riêng λ₁ ≥ λ₂ ≥ … ≥ λₙ ≥ 0 và hệ vector riêng <strong>trực chuẩn</strong> tương ứng v₁, …, vₙ để lập các cột của V. <em>(Chú ý: nếu có λ bội, cần trực giao hóa Gram–Schmidt các vector riêng cùng không gian riêng để đảm bảo V trực giao!)</em></li>' +
            '<li>Các giá trị suy biến là σᵢ = √λᵢ (sắp xếp cùng thứ tự giảm dần trong ma trận Σ cỡ m × n).</li>' +
            '<li>Với mỗi σᵢ &gt; 0, tính cột uᵢ = (1/σᵢ) Avᵢ. Nếu r &lt; m, bổ sung thêm m − r vector đơn vị trực giao với nhau và trực giao với u₁,…,uᵣ để hoàn thiện ma trận trực giao U cỡ m × m.</li>' +
            '</ol>'
        }
      ],
      examples: [
        {
          title: 'Ví dụ mở đầu (11.pdf, trang 5): Kiểm tra hai ma trận đồng dạng',
          statementHTML:
            'Chứng minh A = ' + M([[1, 2], [3, 4]]) + ' và B = ' + M([[-2, -4], [3, 7]]) + ' đồng dạng với M = ' + M([[1, 1], [0, 1]]) + '.',
          stepsHTML: [
            'M khả nghịch với M⁻¹ = ' + M([[1, -1], [0, 1]]) + '.',
            'Tính AM = ' + M([[1, 3], [3, 7]]) + ', rồi M⁻¹AM = ' + M([[1, -1], [0, 1]]) + M([[1, 3], [3, 7]]) + ' = ' + M([[-2, -4], [3, 7]]) + ' = B.',
            'Kiểm chứng bất biến: tr(A) = tr(B) = 5 và det(A) = det(B) = −2.'
          ]
        },
        {
          title: 'Ví dụ 1 SVD (11.pdf, trang 28 & 33): Ma trận cỡ 2 × 3 hạng 2',
          statementHTML: 'Tìm phân tích SVD của A = ' + M([[14, 10, 19], [-2, 20, 8]]) + '.',
          stepsHTML: [
            'Lập AᵀA = ' + M([[200, 100, 250], [100, 500, 350], [250, 350, 425]]) + ', tìm được GTR λ₁ = 900, λ₂ = 225, λ₃ = 0 ⇒ σ₁ = 30, σ₂ = 15.',
            'Các vector riêng đơn vị tương ứng: v₁ = (1/3)(1, 2, 2)ᵀ, v₂ = (1/3)(−2, 2, −1)ᵀ, v₃ = (1/3)(2, 1, −2)ᵀ (đôi một trực giao).',
            'Tính u₁ = Av₁/30 = (1/5)(4, 3)ᵀ và u₂ = Av₂/15 = (1/5)(−3, 4)ᵀ.',
            'Kết quả: U = ' + F('1', '5') + M([[4, -3], [3, 4]]) + ', Σ = ' + M([[30, 0, 0], [0, 15, 0]]) + ', V = ' + F('1', '3') + M([[1, -2, 2], [2, 2, 1], [2, -1, -2]]) + '.'
          ],
          toolLink: { route: '#/tools/svd', preset: 'ch11_ex1', label: 'Chạy Ví dụ 1 trong Công cụ SVD →' }
        },
        {
          title: 'Ví dụ 2 SVD (11.pdf, trang 34): Ma trận cỡ 2 × 3 hạng 1',
          statementHTML: 'Tìm phân tích SVD của A = ' + M([[4, 8, 8], [3, 6, 6]]) + '.',
          stepsHTML: [
            'Tính AᵀA = ' + M([[25, 50, 50], [50, 100, 100], [50, 100, 100]]) + ' có λ₁ = 225, λ₂ = λ₃ = 0 ⇒ σ₁ = 15, r(A) = 1.',
            'Ứng với λ₁ = 225: v₁ = (1/3)(1, 2, 2)ᵀ, tính Av₁ = (12, 9)ᵀ ⇒ u₁ = (1/5)(4, 3)ᵀ. Bổ sung u₂ ⊥ u₁, ||u₂|| = 1 chọn u₂ = (1/5)(−3, 4)ᵀ.',
            'Với không gian riêng λ = 0 (hai chiều), chọn v₂ = (1/√5)(−2, 0, 1)ᵀ và trực giao hóa vector thứ ba thành v₃⊥ = (1/(3√5))(−2, 5, −4)ᵀ để V thực sự trực giao (xem lưu ý đối chiếu bên dưới).'
          ],
          toolLink: { route: '#/tools/svd', preset: 'ch11_ex2', label: 'Kiểm chứng Ví dụ 2 trong Công cụ SVD →' }
        }
      ],
      cautions: [
        {
          title: 'Lưu ý quan trọng về tính trực giao của V ở Ví dụ 2 (Slide 34, 11.pdf — Cần giảng viên kiểm tra)',
          body: 'Trên slide 34 của 11.pdf, hai vector riêng ứng với nghiệm kép λ₂ = λ₃ = 0 được chọn là v₂ = (1/√5)(−2, 0, 1)ᵀ và v₃ = (1/√5)(−2, 1, 0)ᵀ. Tuy tích UΣVᵀ vẫn bằng A (vì σ₂ = σ₃ = 0 triệt tiêu đóng góp của v₂, v₃), nhưng v₂ · v₃ = 4/5 ≠ 0 nên ma trận V trên slide chưa trực giao (VᵀV ≠ I₃). Để thỏa đúng định nghĩa SVD (V trực giao), cần trực giao hóa Gram–Schmidt v₃ theo v₂ để được v₃⊥ = (1/(3√5))(−2, 5, −4)ᵀ.'
        }
      ],
      mistakes: [
        'Quên trực giao hóa Gram–Schmidt các vector riêng của cùng một giá trị riêng bội của AᵀA.',
        'Lập sai kích thước ma trận Σ (Σ phải cùng cỡ m × n với A, không phải lúc nào cũng vuông!).',
        'Tính uᵢ và vᵢ độc lập từ AAᵀ và AᵀA rồi ghép sai dấu (±): luôn nên tính uᵢ = (1/σᵢ)Avᵢ để khớp dấu chính xác.'
      ],
      quickCheck: {
        questionHTML: 'Cho A cỡ 2 × 3 có phân tích SVD A = UΣVᵀ. Kích thước của U, Σ, V lần lượt là bao nhiêu?',
        options: [
          { id: 'a', text: 'U cỡ 2×2, Σ cỡ 2×3, V cỡ 3×3', correct: true },
          { id: 'b', text: 'U cỡ 3×3, Σ cỡ 2×3, V cỡ 2×2', correct: false },
          { id: 'c', text: 'U cỡ 2×3, Σ cỡ 3×3, V cỡ 3×2', correct: false },
          { id: 'd', text: 'Cả ba ma trận đều cỡ 2×3', correct: false }
        ],
        hint: 'U vuông cỡ m×m, Σ cỡ m×n, V vuông cỡ n×n để tích U·Σ·Vᵀ có cỡ m×n.',
        explanation: 'Với m = 2, n = 3: U (2×2) · Σ (2×3) · Vᵀ (3×3) tạo ra ma trận cỡ 2×3.'
      },
      relatedTools: [{ route: '#/tools/svd', label: 'Công cụ Khám phá SVD & Giả nghịch đảo' }]
    },

    /* ============================ BÀI 12 ============================ */
    {
      id: 12,
      code: 'Bài 12',
      title: 'Phép biến đổi tuyến tính và Chuyển cơ sở',
      shortTitle: 'Ánh xạ tuyến tính & Cơ sở',
      isCore: false,
      group: 'Nền tảng (Bài 1–8, 12)',
      sourceNote: 'Tài liệu Bài 12 (21 slide)',
      summary: 'Định nghĩa ánh xạ tuyến tính, các phép biến hình 2D (quay, đối xứng trục, chiếu vuông góc), ma trận chính tắc và ma trận chuyển cơ sở.',
      keywords: ['phép biến đổi tuyến tính', 'ánh xạ tuyến tính', 'ma trận chính tắc', 'chuyển cơ sở', 'tọa độ', 'phép quay'],
      objectives: [
        'Kiểm tra một ánh xạ T: V → W có phải tuyến tính: T(u+v) = T(u)+T(v) và T(λu) = λT(u).',
        'Tìm ma trận chính tắc A = [T(e₁) … T(eₙ)] của ánh xạ tuyến tính và viết được ma trận quay, phản xạ, chiếu 2D.',
        'Lập ma trận chuyển cơ sở từ E sang F và đổi tọa độ véc tơ theo công thức [v]_E = A[v]_F.'
      ],
      sections: [
        {
          id: 'b12-lt',
          title: 'I. Ánh xạ tuyến tính và ma trận chính tắc',
          html:
            '<p>Ánh xạ T: ℝⁿ → ℝᵐ là tuyến tính khi bảo toàn phép cộng và nhân vô hướng (hệ quả: T(0) = 0). Ma trận chính tắc của T có các cột là ảnh của cơ sở chính tắc: A = [T(e₁) T(e₂) … T(eₙ)] sao cho T(v) = Av.</p>' +
            '<p>Các ma trận hình học 2D chuẩn (Slide 12): phép quay góc α là [[cos α, −sin α], [sin α, cos α]]; phản xạ qua đường tạo góc θ với Ox⁺ là [[cos 2θ, sin 2θ], [sin 2θ, −cos 2θ]]; chiếu vuông góc lên đường tạo góc θ là [[cos²θ, (sin 2θ)/2], [(sin 2θ)/2, sin²θ]].</p>'
        },
        {
          id: 'b12-basis',
          title: 'II. Ma trận chuyển cơ sở',
          html:
            '<p>Cho hai cơ sở E = {u₁,…,uₙ} và F = {v₁,…,vₙ}. Ma trận chuyển cơ sở từ E sang F là:</p>' +
            EQ('A = [u₁ … uₙ]⁻¹ [v₁ … vₙ] &nbsp;&nbsp;⇒&nbsp;&nbsp; [v]<sub>E</sub> = A[v]<sub>F</sub> &nbsp;và&nbsp; [v]<sub>F</sub> = A⁻¹[v]<sub>E</sub>')
        }
      ],
      examples: [
        {
          title: 'Ví dụ từ Bài 12: Tìm tọa độ trong cơ sở mới F',
          statementHTML: 'Cho E = {(1,2), (2,3)}, F = {(1,1), (2,1)} và [v]_E = (1, −1)ᵀ. Tìm [v]_F.',
          stepsHTML: [
            'Ma trận chuyển từ F sang E là B = ' + M([[1, 2], [1, 1]]) + '⁻¹ ' + M([[1, 2], [2, 3]]) + ' = ' + M([[3, 4], [-1, -1]]) + '.',
            'Suy ra [v]_F = B[v]_E = ' + M([[3, 4], [-1, -1]]) + V([1, -1]) + ' = ' + V([-1, 0]) + '.'
          ]
        }
      ],
      mistakes: [
        'Nhầm chiều công thức đổi tọa độ: nếu A chuyển từ E sang F thì [v]_E = A[v]_F (tọa độ cũ theo tọa độ mới), không phải ngược lại!'
      ],
      quickCheck: {
        questionHTML: 'Cho T: ℝ³ → ℝ² xác định bởi T(x₁, x₂, x₃) = (x₁ + x₂, x₂ − x₃). Cột thứ 3 của ma trận chính tắc A là gì?',
        options: [
          { id: 'a', text: '(0, −1)ᵀ', correct: true },
          { id: 'b', text: '(1, 0)ᵀ', correct: false },
          { id: 'c', text: '(1, 1)ᵀ', correct: false },
          { id: 'd', text: '(0, 1)ᵀ', correct: false }
        ],
        hint: 'Cột thứ 3 là ảnh T(e₃) = T(0, 0, 1).',
        explanation: 'T(0, 0, 1) = (0 + 0, 0 − 1) = (0, −1), nên cột 3 là (0, −1)ᵀ.'
      },
      relatedTools: [{ route: '#/tools/svd', label: 'Xem biến đổi hình học 2D của ma trận' }]
    },

    /* ============================ BÀI 13 (CORE) ============================ */
    {
      id: 13,
      code: 'Bài 13',
      title: 'Chéo hóa theo SVD và Ma trận giả nghịch đảo Moore–Penrose',
      shortTitle: 'Chéo hóa & Giả nghịch đảo A⁺',
      isCore: true,
      group: 'Trọng tâm chuyên sâu (Bài 9, 10, 11, 13)',
      sourceNote: 'Tài liệu 13.pdf (38 trang, biên soạn Vũ Nam Phong)',
      summary: 'Chéo hóa ma trận chữ nhật bất kỳ qua SVD (U⁻¹AV = Σ), định nghĩa ma trận giả nghịch đảo Moore–Penrose A⁺ = VΣ⁺Uᵀ, 4 tiên đề tương đương, các trường hợp đặc biệt và nghiệm bình phương tối thiểu x⁺ = A⁺b.',
      keywords: ['chéo hóa', 'svd', 'giả nghịch đảo', 'moore-penrose', 'A+', 'nghịch đảo trái', 'nghịch đảo phải', 'bình phương tối thiểu'],
      objectives: [
        'Hiểu cách mở rộng khái niệm chéo hóa từ ma trận vuông sang mọi ma trận chữ nhật Aₘₓₙ qua SVD: U⁻¹AV = Σ.',
        'Xây dựng ma trận giả nghịch đảo Moore–Penrose A⁺ = VΣ⁺Uᵀ và kiểm tra 4 điều kiện Moore–Penrose.',
        'Nhận diện nhanh các trường hợp đặc biệt (khả nghịch, hạng 1, nghịch đảo trái khi r(A)=n, nghịch đảo phải khi r(A)=m, phép chiếu trực giao).',
        'Liên kết A⁺ với nghiệm bình phương tối thiểu x⁺ = A⁺b và hai ma trận chiếu AA⁺, A⁺A.'
      ],
      sections: [
        {
          id: 'b13-diag',
          title: '1. Chéo hóa ma trận bất kỳ qua phân tích SVD',
          html:
            '<p>Khác với chéo hóa vuông S⁻¹AS = Λ (Bài 7) vốn chỉ áp dụng được cho một số ma trận vuông có đủ n vector riêng đltt, phân tích SVD A = UΣVᵀ cho phép <strong>chéo hóa mọi ma trận chữ nhật Aₘₓₙ</strong> bằng hai ma trận trực giao U (m×m) và V (n×n):</p>' +
            EQ('U⁻¹ A V = Uᵀ A V = Σ') +
            '<p><strong>Ý nghĩa ánh xạ tuyến tính (Slide 7):</strong> Nếu T: ℝⁿ → ℝᵐ có ma trận A trong cơ sở tự nhiên thì Σ chính là ma trận biểu diễn của T khi dùng cơ sở trực chuẩn F (các cột của V trong ℝⁿ) ở miền nguồn và cơ sở trực chuẩn E (các cột của U trong ℝᵐ) ở miền đích.</p>'
        },
        {
          id: 'b13-def',
          title: '2. Định nghĩa Ma trận giả nghịch đảo Moore–Penrose (A⁺)',
          html:
            '<p>Từ phân tích SVD A = UΣVᵀ (Σ cỡ m × n), lập ma trận <strong>Σ⁺</strong> cỡ <strong>n × m</strong> bằng cách lấy nghịch đảo 1/σ<sub>ii</sub> ở những vị trí đường chéo có σ<sub>ii</sub> &gt; 0 và giữ 0 ở mọi vị trí còn lại. Khi đó <strong>ma trận giả nghịch đảo Moore–Penrose</strong> (cỡ n × m) được xác định bởi:</p>' +
            EQ('A⁺ = V Σ⁺ Uᵀ') +
            '<p><strong>Định nghĩa tương đương (4 điều kiện Moore–Penrose):</strong> A⁺ là ma trận duy nhất thỏa đồng thời:</p>' +
            EQ('(1) A A⁺ A = A &nbsp;|&nbsp; (2) A⁺ A A⁺ = A⁺ &nbsp;|&nbsp; (3) (A A⁺)ᴴ = A A⁺ &nbsp;|&nbsp; (4) (A⁺ A)ᴴ = A⁺ A') +
            '<p>Nhận xét tác động lên cột của U: A⁺uᵢ = σᵢ⁻¹vᵢ nếu σᵢ &gt; 0 và A⁺uᵢ = 0 nếu σᵢ = 0.</p>'
        },
        {
          id: 'b13-props',
          title: '3. Tính chất & Các trường hợp đặc biệt tính nhanh A⁺',
          html:
            '<ul>' +
            '<li><strong>Tồn tại duy nhất:</strong> Mọi ma trận A<sub>m×n</sub> đều có duy nhất một giả nghịch đảo A⁺<sub>n×m</sub>.</li>' +
            '<li><strong>Tính chất đại số:</strong> (A⁺)⁺ = A; (kA)⁺ = k⁻¹A⁺ (k ≠ 0); (Aᵀ)⁺ = (A⁺)ᵀ; (Aᴴ)⁺ = (A⁺)ᴴ; (O<sub>m×n</sub>)⁺ = O<sub>n×m</sub>.</li>' +
            '<li><strong>Liên hệ phép chiếu &amp; Bình phương tối thiểu:</strong> <strong>AA⁺</strong> là ma trận chiếu trực giao xuống C(A); <strong>A⁺A</strong> là ma trận chiếu trực giao xuống C(Aᵀ); và <strong>x⁺ = A⁺b</strong> là nghiệm bình phương tối thiểu của hệ Ax = b (cụ thể là nghiệm có chuẩn ||x||₂ nhỏ nhất trong mọi nghiệm bình phương tối thiểu!).</li>' +
            '</ul>' +
            '<p><strong>Các công thức tính nhanh theo trường hợp đặc biệt (Slide 26):</strong></p>' +
            '<ul>' +
            '<li>A vuông khả nghịch ⇒ <strong>A⁺ = A⁻¹</strong>.</li>' +
            '<li>r(A) = 1 (A = σ u vᵀ với ||u|| = ||v|| = 1) ⇒ <strong>A⁺ = (1/σ) v uᵀ</strong>.</li>' +
            '<li>r(A) = n (đủ hạng cột, có <em>nghịch đảo trái</em> CA = Iₙ) ⇒ <strong>A⁺ = (AᵀA)⁻¹Aᵀ</strong>.</li>' +
            '<li>r(A) = m (đủ hạng hàng, có <em>nghịch đảo phải</em> AB = Iₘ) ⇒ <strong>A⁺ = Aᵀ(AAᵀ)⁻¹</strong>.</li>' +
            '<li>Đặc biệt nếu AAᵀ = Iₘ hoặc AᵀA = Iₙ ⇒ <strong>A⁺ = Aᵀ</strong>; nếu A là ma trận chiếu trực giao (A² = A, A = Aᵀ) ⇒ <strong>A⁺ = A</strong>.</li>' +
            '</ul>'
        }
      ],
      examples: [
        {
          title: 'Ví dụ 1 & 2 (13.pdf, trang 34): Ma trận khả nghịch và ma trận suy biến hạng 1',
          statementHTML: 'Tìm A⁺ cho (1) A₁ = ' + M([[1, 2], [3, 8]]) + ' và (2) A₂ = ' + M([[1, 2], [4, 8]]) + '.',
          stepsHTML: [
            'Với A₁: det(A₁) = 8 − 6 = 2 ≠ 0 ⇒ khả nghịch ⇒ A₁⁺ = A₁⁻¹ = ' + F('1', '2') + M([[8, -2], [-3, 1]]) + '.',
            'Với A₂: det(A₂) = 0 (r(A₂) = 1). Phân tích SVD cho σ₁ = √85, u₁ = (1/√17)(1, 4)ᵀ, v₁ = (1/√5)(1, 2)ᵀ.',
            'Suy ra A₂⁺ = VΣ⁺Uᵀ = (1/√85) v₁ u₁ᵀ = ' + F('1', '85') + M([[1, 4], [2, 8]]) + '.'
          ],
          toolLink: { route: '#/tools/svd', preset: 'ch13_ex2', label: 'Kiểm chứng Ví dụ 2 trên Công cụ SVD/A⁺ →' }
        },
        {
          title: 'Ví dụ 3 (13.pdf, trang 38): Đối chiếu 2 cách tính A⁺ cho ma trận 2 × 3',
          statementHTML: 'Tìm A⁺ của A = ' + M([[14, 10, 19], [-2, 20, 8]]) + ' bằng cả SVD và công thức nghịch đảo phải.',
          stepsHTML: [
            'Cách 1 (từ SVD ở Bài 11): Σ⁺ = ' + M([['1/30', 0], [0, '1/15'], [0, 0]]) + ' (cỡ 3×2). Tính A⁺ = VΣ⁺Uᵀ = ' + F('1', '450') + M([[16, -13], [-4, 22], [14, -2]]) + '.',
            'Cách 2 (nghịch đảo phải vì r(A) = 2 = m): AAᵀ = ' + M([[657, 324], [324, 468]]) + ', det(AAᵀ) = 450² = 202500. Suy ra A⁺ = Aᵀ(AAᵀ)⁻¹ = ' + F('1', '450') + M([[16, -13], [-4, 22], [14, -2]]) + ' (khớp hoàn toàn!).'
          ],
          toolLink: { route: '#/tools/svd', preset: 'ch11_ex1', label: 'Chạy Ví dụ 3 trên Công cụ SVD/A⁺ →' }
        }
      ],
      cautions: [
        {
          title: 'Cẩn trọng với kích thước và điều kiện của (AB)⁺',
          body: 'Khác với ma trận nghịch đảo thông thường (AB)⁻¹ = B⁻¹A⁻¹, đẳng thức (AB)⁺ = B⁺A⁺ nói chung KHÔNG đúng với mọi ma trận chữ nhật; và phải luôn nhớ Σ⁺ có cỡ n × m (chuyển vị kích thước so với Σ cỡ m × n).'
        }
      ],
      mistakes: [
        'Viết sai thứ tự thành UΣ⁺Vᵀ thay vì đúng là A⁺ = VΣ⁺Uᵀ.',
        'Lấy nghịch đảo các phần tử 0 trên đường chéo Σ (quy tắc đúng: giữ nguyên 0, chỉ nghịch đảo σᵢ > 0).',
        'Dùng nhầm công thức nghịch đảo trái (AᵀA)⁻¹Aᵀ cho ma trận nằm ngang (m < n, thiếu hạng cột).'
      ],
      quickCheck: {
        questionHTML: 'Cho ma trận A cỡ 2 × 3 có hạng r(A) = 2. Kích thước của ma trận giả nghịch đảo A⁺ là bao nhiêu và công thức nhanh nào áp dụng được?',
        options: [
          { id: 'a', text: 'Cỡ 3 × 2 và A⁺ = Aᵀ(AAᵀ)⁻¹', correct: true },
          { id: 'b', text: 'Cỡ 3 × 2 và A⁺ = (AᵀA)⁻¹Aᵀ', correct: false },
          { id: 'c', text: 'Cỡ 2 × 3 và A⁺ = Aᵀ(AAᵀ)⁻¹', correct: false },
          { id: 'd', text: 'Không tồn tại A⁺ vì A không vuông', correct: false }
        ],
        hint: 'A⁺ luôn có cỡ n × m; khi r(A) = m thì AAᵀ cỡ m × m khả nghịch.',
        explanation: 'A cỡ 2×3 ⇒ A⁺ cỡ 3×2. Vì r(A) = 2 = m (đủ hạng hàng), A có nghịch đảo phải A⁺ = Aᵀ(AAᵀ)⁻¹.'
      },
      relatedTools: [
        { route: '#/tools/svd', label: 'Công cụ SVD & Ma trận giả nghịch đảo A⁺' },
        { route: '#/tools/projection', label: 'Xem ứng dụng x⁺ = A⁺b trong Công cụ Bình phương tối thiểu' }
      ]
    }
  ];

  global.MATHHELP_LESSONS = LESSONS;
})(window);
