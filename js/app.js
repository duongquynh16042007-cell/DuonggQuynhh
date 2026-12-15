/* ==========================================================================
   MathHelp — Study Workspace SPA Controller (app.html)
   Hash Router, Lesson Reader, 3 Interactive Linear Algebra Calculators,
   Practice Engine (with Shuffling & Hints), and Local Progress Dashboard
   ========================================================================== */
(function () {
  'use strict';

  const ME = window.MathEngine;
  const MR = window.MathRender;
  const Store = window.MathHelpStorage;
  const LESSONS = window.MATHHELP_LESSONS || [];
  const QUIZZES = window.MATHHELP_QUIZZES || [];
  const CORE_IDS = [9, 10, 11, 13];

  const appContent = document.getElementById('app-content');
  const breadcrumbEl = document.getElementById('app-breadcrumb');
  const sidebarEl = document.getElementById('app-sidebar');
  const overlayEl = document.getElementById('sidebar-overlay');
  const menuBtn = document.getElementById('btn-menu-open');
  const searchInput = document.getElementById('global-search');
  const syncPill = document.getElementById('sync-status-pill');
  const sideRoleName = document.getElementById('side-role-name');
  const sideProgressMini = document.getElementById('side-progress-mini');

  let overviewFilter = 'all';
  let currentSearchQuery = '';

  /* =====================================================================
     HELPERS
     ===================================================================== */
  function normalizeVN(str) {
    return String(str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd');
  }

  function parseRoute() {
    const raw = (window.location.hash || '#/overview').slice(1); // remove '#'
    const [pathPart, queryPart] = raw.split('?');
    const params = new URLSearchParams(queryPart || '');
    const segments = pathPart.split('/').filter(Boolean);
    return { path: '/' + segments.join('/'), segments, params };
  }

  function statusLabel(st) {
    if (st === 'completed') return { text: 'Đã hoàn thành', cls: 'pill-emerald', dot: 'done' };
    if (st === 'in_progress') return { text: 'Đang học', cls: 'pill-amber', dot: 'in-progress' };
    return { text: 'Chưa học', cls: 'pill-muted', dot: '' };
  }

  function closeMobileSidebar() {
    sidebarEl.classList.remove('open');
    overlayEl.classList.remove('show');
    menuBtn.setAttribute('aria-expanded', 'false');
  }

  function openMobileSidebar() {
    sidebarEl.classList.add('open');
    overlayEl.classList.add('show');
    menuBtn.setAttribute('aria-expanded', 'true');
  }

  function parseNumberCell(raw) {
    const t = String(raw).trim().replace(',', '.');
    if (!t) return { ok: false, reason: 'empty' };
    const n = Number(t);
    if (!Number.isFinite(n)) return { ok: false, reason: 'nan' };
    if (Math.abs(n) > 1e6) return { ok: false, reason: 'range' };
    return { ok: true, value: n };
  }

  function shuffleArray(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
    }
    return a;
  }

  /* =====================================================================
     SIDEBAR & GLOBAL CHROME
     ===================================================================== */
  function renderSidebar() {
    const coreUl = document.getElementById('side-core-lessons');
    const foundUl = document.getElementById('side-foundation-lessons');
    const route = parseRoute();

    const makeItem = (les) => {
      const st = Store.getLessonStatus(les.id);
      const info = statusLabel(st);
      const href = '#/lesson/' + les.id;
      const isActive = route.path === '/lesson/' + les.id;
      return (
        '<li>' +
        '<a class="side-link' + (isActive ? ' active' : '') + '" href="' + href + '">' +
        '<span class="side-lesson-row">' +
        '<span class="status-dot ' + info.dot + '" aria-hidden="true"></span>' +
        '<span class="side-lesson-title">' + MR.escapeHTML(les.code + ': ' + les.shortTitle) + '</span>' +
        '</span>' +
        (les.isCore ? '<span class="core-star">★</span>' : '') +
        '</a>' +
        '</li>'
      );
    };

    coreUl.innerHTML = LESSONS.filter((l) => l.isCore).map(makeItem).join('');
    foundUl.innerHTML = LESSONS.filter((l) => !l.isCore).map(makeItem).join('');

    // Highlight static sidebar links
    document.querySelectorAll('.side-link[data-route]').forEach((a) => {
      const target = a.getAttribute('data-route').slice(1);
      a.classList.toggle('active', route.path === target);
    });

    const sum = Store.getSummary(LESSONS.length, CORE_IDS, QUIZZES.length);
    sideRoleName.textContent = sum.roleLabel;
    sideProgressMini.textContent = sum.completed + ' / ' + sum.totalLessons + ' bài hoàn thành';
    if (sum.role === 'guest') {
      syncPill.className = 'pill pill-amber';
      syncPill.textContent = 'Chế độ Khách (không lưu)';
    } else {
      syncPill.className = 'pill pill-emerald';
      syncPill.textContent = 'Lưu cục bộ (localStorage)';
    }
  }

  /* =====================================================================
     VIEW 1: OVERVIEW & PROGRESS DASHBOARD (#/overview)
     ===================================================================== */
  function renderOverview() {
    const sum = Store.getSummary(LESSONS.length, CORE_IDS, QUIZZES.length);
    const lastLesson = LESSONS.find((l) => l.id === sum.lastLessonId) || LESSONS.find((l) => l.id === 9);

    breadcrumbEl.innerHTML = 'MathHelp / <strong>Tổng quan &amp; Tiến độ</strong>';

    const circumference = 2 * Math.PI * 28;
    const offset = circumference * (1 - sum.pct / 100);

    const qNorm = normalizeVN(currentSearchQuery.trim());
    const filtered = LESSONS.filter((les) => {
      const st = Store.getLessonStatus(les.id);
      if (overviewFilter === 'core' && !les.isCore) return false;
      if (overviewFilter === 'completed' && st !== 'completed') return false;
      if (overviewFilter === 'in_progress' && st !== 'in_progress') return false;
      if (overviewFilter === 'not_started' && st !== 'not_started') return false;
      if (qNorm) {
        const hay = normalizeVN(
          les.code + ' ' + les.title + ' ' + les.summary + ' ' + les.keywords.join(' ')
        );
        return hay.includes(qNorm);
      }
      return true;
    });

    const lessonCardsHTML = filtered.length
      ? filtered
          .map((les) => {
            const st = statusLabel(Store.getLessonStatus(les.id));
            const tool = les.relatedTools && les.relatedTools[0];
            return (
              '<article class="card lesson-card-item' + (les.isCore ? ' core-border' : '') + '">' +
              '<div style="display:flex; justify-content:space-between; gap:0.5rem; align-items:center; flex-wrap:wrap;">' +
              '<div style="display:flex; gap:0.35rem; align-items:center;">' +
              '<span class="pill ' + (les.isCore ? 'pill-primary' : 'pill-cyan') + '">' + MR.escapeHTML(les.code) + '</span>' +
              (les.isCore ? '<span class="pill pill-violet">Trọng tâm</span>' : '') +
              '</div>' +
              '<span class="pill ' + st.cls + '">' + st.text + '</span>' +
              '</div>' +
              '<h3 style="margin:0.15rem 0 0;">' + MR.escapeHTML(les.title) + '</h3>' +
              '<p style="font-size:0.9rem; color:var(--text-muted); margin:0;">' + MR.escapeHTML(les.summary) + '</p>' +
              '<div style="display:flex; flex-wrap:wrap; gap:0.45rem; margin-top:auto; padding-top:0.35rem;">' +
              '<a class="btn btn-primary btn-sm" href="#/lesson/' + les.id + '">Mở bài học</a>' +
              (tool ? '<a class="btn btn-secondary btn-sm" href="' + tool.route + '">Mở công cụ</a>' : '') +
              '</div>' +
              '</article>'
            );
          })
          .join('')
      : '<div class="empty-state" style="grid-column:1/-1;">' +
        '<strong>Không tìm thấy bài học phù hợp</strong>' +
        '<p style="margin:0.4rem 0 0.85rem;">Thử xóa bộ lọc hoặc tìm từ khóa khác như “phép chiếu”, “SVD”, “Cholesky”, “giả nghịch đảo”.</p>' +
        '<button type="button" id="btn-clear-search" class="btn btn-secondary btn-sm">Xem tất cả 13 bài</button>' +
        '</div>';

    appContent.innerHTML =
      '<section class="continue-banner">' +
      '<div>' +
      '<span class="pill" style="background:rgba(34,211,238,0.16); color:#67e8f9; border:1px solid rgba(34,211,238,0.3); margin-bottom:0.5rem;">' +
      MR.escapeHTML(sum.roleLabel) +
      '</span>' +
      '<h1>Tiếp tục học: ' + MR.escapeHTML(lastLesson.code + ' — ' + lastLesson.title) + '</h1>' +
      '<p>' + MR.escapeHTML(lastLesson.summary) + '</p>' +
      '</div>' +
      '<div style="display:flex; flex-wrap:wrap; gap:0.6rem;">' +
      '<a class="btn btn-accent" href="#/lesson/' + lastLesson.id + '">Tiếp tục học →</a>' +
      '<a class="btn btn-ghost-dark" href="#/practice">Làm bài tập ngay</a>' +
      '</div>' +
      '</section>' +

      '<div class="stats-row">' +
      '<div class="card stat-card">' +
      '<div class="ring-wrap">' +
      '<svg width="68" height="68" viewBox="0 0 68 68" aria-label="Tiến độ ' + sum.pct + '%">' +
      '<circle cx="34" cy="34" r="28" fill="none" stroke="#e2e8f0" stroke-width="7"/>' +
      '<circle cx="34" cy="34" r="28" fill="none" stroke="#1d4ed8" stroke-width="7" stroke-linecap="round" ' +
      'stroke-dasharray="' + circumference.toFixed(1) + '" stroke-dashoffset="' + offset.toFixed(1) + '" transform="rotate(-90 34 34)"/>' +
      '<text x="34" y="38" text-anchor="middle" font-size="14" font-weight="800" fill="#0f172a">' + sum.pct + '%</text>' +
      '</svg>' +
      '</div>' +
      '<div>' +
      '<h3>Tiến độ toàn khóa</h3>' +
      '<div class="stat-big">' + sum.completed + ' / ' + sum.totalLessons + ' bài</div>' +
      '<span style="font-size:0.82rem; color:var(--text-muted);">Đang học: ' + sum.inProgress + ' bài</span>' +
      '</div>' +
      '</div>' +

      '<div class="card stat-card">' +
      '<div>' +
      '<h3>4 Chương trọng tâm (9, 10, 11, 13)</h3>' +
      '<div class="stat-big">' + sum.coreCompleted + ' / ' + sum.coreTotal + ' chương</div>' +
      '<span style="font-size:0.82rem; color:var(--text-muted);">Phép chiếu, XĐD &amp; Chuẩn, SVD, Giả nghịch đảo</span>' +
      '</div>' +
      '</div>' +

      '<div class="card stat-card">' +
      '<div>' +
      '<h3>Luyện tập đã đạt</h3>' +
      '<div class="stat-big">' + sum.quizSolved + ' / ' + sum.totalQuizzes + ' câu</div>' +
      '<span style="font-size:0.82rem; color:var(--text-muted);">Lưu tự động trong trình duyệt</span>' +
      '</div>' +
      '</div>' +
      '</div>' +

      '<div class="callout callout-info" style="margin-bottom:1.2rem;">' +
      '<div class="callout-title">Minh bạch lưu trữ tiến độ</div>' +
      'Tiến độ bài học và kết quả làm bài được lưu cục bộ trên trình duyệt này bằng <span class="math-mono">localStorage</span> (không cần tài khoản, không có máy chủ). ' +
      (sum.role === 'guest'
        ? 'Bạn đang ở <strong>Chế độ Khách</strong> nên tiến độ tạm thời không được ghi lại.'
        : '<button type="button" id="btn-reset-progress" class="btn btn-danger-outline btn-sm" style="margin-left:0.5rem;">Đặt lại tiến độ demo</button>') +
      '</div>' +

      '<div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:0.75rem; margin-bottom:1rem;">' +
      '<h2 style="margin:0; font-size:1.25rem;">Danh sách bài giảng (' + filtered.length + '/' + LESSONS.length + ')</h2>' +
      '<div style="display:flex; flex-wrap:wrap; gap:0.4rem;" role="group" aria-label="Lọc theo trạng thái học">' +
      [
        { k: 'all', label: 'Tất cả' },
        { k: 'core', label: 'Trọng tâm 9–13' },
        { k: 'not_started', label: 'Chưa học' },
        { k: 'in_progress', label: 'Đang học' },
        { k: 'completed', label: 'Hoàn thành' }
      ]
        .map(
          (f) =>
            '<button type="button" class="btn btn-sm ' +
            (overviewFilter === f.k ? 'btn-primary' : 'btn-secondary') +
            '" data-ov-filter="' + f.k + '">' + f.label + '</button>'
        )
        .join('') +
      '</div>' +
      '</div>' +

      '<div class="lesson-list-grid">' + lessonCardsHTML + '</div>';

    appContent.querySelectorAll('[data-ov-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        overviewFilter = btn.dataset.ovFilter;
        renderOverview();
      });
    });

    const clearBtn = document.getElementById('btn-clear-search');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        overviewFilter = 'all';
        currentSearchQuery = '';
        searchInput.value = '';
        renderOverview();
      });
    }

    const resetBtn = document.getElementById('btn-reset-progress');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        if (window.confirm('Đặt lại toàn bộ trạng thái bài học và kết quả bài tập đã lưu trên trình duyệt này?')) {
          Store.resetProgress();
          renderSidebar();
          renderOverview();
        }
      });
    }
  }

  /* =====================================================================
     VIEW 2: LESSON DETAIL READER (#/lesson/:id)
     ===================================================================== */
  function renderLessonDetail(lessonId) {
    const lesson = LESSONS.find((l) => l.id === Number(lessonId));
    if (!lesson) {
      appContent.innerHTML =
        '<div class="empty-state"><h2>Không tìm thấy bài học</h2><p>Bài học bạn chọn không tồn tại trong bộ tài liệu.</p><a class="btn btn-primary" href="#/overview">Về Tổng quan</a></div>';
      return;
    }

    Store.touchLesson(lesson.id);
    renderSidebar();

    const state = Store.getState();
    const curStatus = Store.getLessonStatus(lesson.id);
    const stInfo = statusLabel(curStatus);
    const idx = LESSONS.findIndex((l) => l.id === lesson.id);
    const prevLes = idx > 0 ? LESSONS[idx - 1] : null;
    const nextLes = idx < LESSONS.length - 1 ? LESSONS[idx + 1] : null;

    breadcrumbEl.innerHTML =
      'MathHelp / Bài học / <strong>' + MR.escapeHTML(lesson.code + ': ' + lesson.shortTitle) + '</strong>';

    // Build Table of Contents
    const tocItems = [{ id: 'sec-objectives', title: 'Mục tiêu học tập' }]
      .concat(lesson.sections.map((s) => ({ id: s.id, title: s.title })))
      .concat([{ id: 'sec-examples', title: 'Ví dụ từng bước' }]);
    if (lesson.cautions && lesson.cautions.length) {
      tocItems.push({ id: 'sec-cautions', title: 'Lưu ý đối chiếu tài liệu' });
    }
    tocItems.push({ id: 'sec-mistakes', title: 'Lỗi thường gặp' });
    tocItems.push({ id: 'sec-quickcheck', title: 'Tự kiểm tra nhanh' });

    const cautionsHTML =
      lesson.cautions && lesson.cautions.length
        ? '<section id="sec-cautions" class="lesson-section">' +
          '<h2>Lưu ý đối chiếu tài liệu &amp; Điểm cần giảng viên kiểm tra</h2>' +
          lesson.cautions
            .map(
              (c) =>
                '<div class="callout callout-warn">' +
                '<div class="callout-title">⚠ ' + MR.escapeHTML(c.title) + '</div>' +
                '<div>' + MR.escapeHTML(c.body) + '</div>' +
                '</div>'
            )
            .join('') +
          '</section>'
        : '';

    const instructorBanner =
      state.role === 'instructor' && lesson.cautions && lesson.cautions.length
        ? '<div class="callout callout-warn" style="margin-bottom:1.1rem;">' +
          '<div class="callout-title">Chế độ Giảng viên: Bài này có ' + lesson.cautions.length + ' lưu ý đối chiếu tài liệu</div>' +
          '<a href="#sec-cautions" style="font-weight:700; color:#78350f; text-decoration:underline;">Xem ngay mục Lưu ý đối chiếu ↓</a>' +
          '</div>'
        : '';

    const examplesHTML = lesson.examples
      .map((ex, i) => {
        const linkHref = ex.toolLink
          ? ex.toolLink.route + (ex.toolLink.preset ? '?preset=' + encodeURIComponent(ex.toolLink.preset) : '')
          : '';
        return (
          '<div class="example-card">' +
          '<div class="example-head">' +
          '<h3 style="margin:0; font-size:1.02rem;">' + MR.escapeHTML(ex.title) + '</h3>' +
          (ex.toolLink
            ? '<a class="btn btn-primary btn-sm" href="' + linkHref + '">' + MR.escapeHTML(ex.toolLink.label) + '</a>'
            : '') +
          '</div>' +
          '<div class="math-scroll" style="font-weight:600; margin-bottom:0.4rem;">' + ex.statementHTML + '</div>' +
          '<ol class="step-list">' +
          ex.stepsHTML.map((st) => '<li class="math-scroll">' + st + '</li>').join('') +
          '</ol>' +
          '</div>'
        );
      })
      .join('');

    const qc = lesson.quickCheck;
    const quickCheckHTML = qc
      ? '<section id="sec-quickcheck" class="lesson-section">' +
        '<h2>Tự kiểm tra nhanh cuối bài</h2>' +
        '<div class="mini-check-box">' +
        '<p style="font-weight:600; margin-bottom:0.75rem;">' + qc.questionHTML + '</p>' +
        '<div class="quiz-options" role="radiogroup" aria-label="Phương án tự kiểm tra">' +
        qc.options
          .map(
            (opt) =>
              '<label class="quiz-opt">' +
              '<input type="radio" name="lesson-qc" value="' + opt.id + '">' +
              '<span>' + MR.escapeHTML(opt.text) + '</span>' +
              '</label>'
          )
          .join('') +
        '</div>' +
        '<div class="quiz-actions-row">' +
        '<button type="button" id="btn-qc-check" class="btn btn-primary btn-sm">Kiểm tra</button>' +
        '<button type="button" id="btn-qc-hint" class="btn btn-secondary btn-sm">Xem gợi ý</button>' +
        '</div>' +
        '<div id="qc-hint-box" class="hint-box" hidden><strong>Gợi ý:</strong> ' + MR.escapeHTML(qc.hint) + '</div>' +
        '<div id="qc-feedback" role="status" aria-live="polite" style="margin-top:0.75rem;"></div>' +
        '</div>' +
        '</section>'
      : '';

    const relatedHTML =
      '<div class="card" style="margin-bottom:1.15rem; display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:0.75rem;">' +
      '<div><strong>Thực hành tiếp theo cho ' + MR.escapeHTML(lesson.code) + '</strong>' +
      '<p style="margin:0.15rem 0 0; font-size:0.88rem; color:var(--text-muted);">Mở công cụ tương tác liên quan hoặc làm bộ bài tập của chương.</p></div>' +
      '<div style="display:flex; flex-wrap:wrap; gap:0.5rem;">' +
      (lesson.relatedTools || [])
        .map((t) => '<a class="btn btn-primary btn-sm" href="' + t.route + '">' + MR.escapeHTML(t.label) + '</a>')
        .join('') +
      (lesson.isCore
        ? '<a class="btn btn-secondary btn-sm" href="#/practice?lesson=' + lesson.id + '">Bài tập ' + MR.escapeHTML(lesson.code) + '</a>'
        : '<a class="btn btn-secondary btn-sm" href="#/practice">Ngân hàng bài tập</a>') +
      '</div>' +
      '</div>';

    appContent.innerHTML =
      '<div class="lesson-layout">' +
      '<article class="lesson-article">' +
      '<div class="card lesson-header-card">' +
      '<div style="display:flex; flex-wrap:wrap; gap:0.45rem; align-items:center;">' +
      '<span class="pill ' + (lesson.isCore ? 'pill-primary' : 'pill-cyan') + '">' + MR.escapeHTML(lesson.code) + '</span>' +
      (lesson.isCore ? '<span class="pill pill-violet">Chương trọng tâm</span>' : '') +
      '<span class="pill ' + stInfo.cls + '" id="lesson-status-badge">' + stInfo.text + '</span>' +
      '<span style="font-size:0.8rem; color:var(--text-muted); margin-left:auto;">Nguồn: ' + MR.escapeHTML(lesson.sourceNote) + '</span>' +
      '</div>' +
      '<h1>' + MR.escapeHTML(lesson.title) + '</h1>' +
      '<p style="color:var(--text-muted); margin:0;">' + MR.escapeHTML(lesson.summary) + '</p>' +
      '<div class="status-bar">' +
      '<span style="font-size:0.84rem; font-weight:700; color:var(--text-secondary);">Trạng thái học của bạn:</span>' +
      '<button type="button" class="btn btn-sm ' + (curStatus === 'not_started' ? 'btn-primary' : 'btn-secondary') + '" data-set-status="not_started">Chưa học</button>' +
      '<button type="button" class="btn btn-sm ' + (curStatus === 'in_progress' ? 'btn-primary' : 'btn-secondary') + '" data-set-status="in_progress">Đang học</button>' +
      '<button type="button" class="btn btn-sm ' + (curStatus === 'completed' ? 'btn-success' : 'btn-secondary') + '" data-set-status="completed">✓ Hoàn thành</button>' +
      '</div>' +
      '</div>' +

      instructorBanner +

      '<section id="sec-objectives" class="lesson-section">' +
      '<h2>Mục tiêu học tập</h2>' +
      '<ul class="step-list">' +
      lesson.objectives.map((o) => '<li>' + MR.escapeHTML(o) + '</li>').join('') +
      '</ul>' +
      '</section>' +

      lesson.sections
        .map(
          (sec) =>
            '<section id="' + sec.id + '" class="lesson-section">' +
            '<h2>' + MR.escapeHTML(sec.title) + '</h2>' +
            sec.html +
            '</section>'
        )
        .join('') +

      '<section id="sec-examples" class="lesson-section">' +
      '<h2>Ví dụ từng bước từ tài liệu</h2>' +
      examplesHTML +
      '</section>' +

      cautionsHTML +

      '<section id="sec-mistakes" class="lesson-section">' +
      '<h2>Lỗi thường gặp cần tránh</h2>' +
      '<ul class="step-list">' +
      lesson.mistakes.map((m) => '<li>' + MR.escapeHTML(m) + '</li>').join('') +
      '</ul>' +
      '</section>' +

      quickCheckHTML +
      relatedHTML +

      '<nav class="lesson-pager" aria-label="Chuyển bài trước và bài tiếp theo">' +
      (prevLes
        ? '<a class="btn btn-secondary" href="#/lesson/' + prevLes.id + '">← ' + MR.escapeHTML(prevLes.code + ': ' + prevLes.shortTitle) + '</a>'
        : '<span></span>') +
      (nextLes
        ? '<a class="btn btn-primary" href="#/lesson/' + nextLes.id + '">' + MR.escapeHTML(nextLes.code + ': ' + nextLes.shortTitle) + ' →</a>'
        : '<a class="btn btn-primary" href="#/practice">Chuyển sang Luyện tập →</a>') +
      '</nav>' +
      '</article>' +

      '<aside class="card toc-card" aria-label="Mục lục bài học">' +
      '<h2>Mục lục bài này</h2>' +
      '<ul class="toc-list">' +
      tocItems
        .map(
          (t) =>
            '<li><a href="javascript:void(0)" data-scroll-to="' + t.id + '">' + MR.escapeHTML(t.title) + '</a></li>'
        )
        .join('') +
      '</ul>' +
      '</aside>' +
      '</div>';

    // Bind TOC smooth jump (avoid clobbering hash route!)
    appContent.querySelectorAll('[data-scroll-to]').forEach((a) => {
      a.addEventListener('click', (e) => {
        e.preventDefault();
        const target = document.getElementById(a.dataset.scrollTo);
        if (target) target.scrollIntoView({ behavior: 'smooth' });
      });
    });

    // Bind status buttons
    appContent.querySelectorAll('[data-set-status]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (Store.getState().role === 'guest') {
          window.alert('Bạn đang ở Chế độ Khách nên trạng thái không được lưu. Hãy đổi sang chế độ Sinh viên ở góc dưới thanh bên.');
          return;
        }
        Store.setLessonStatus(lesson.id, btn.dataset.setStatus);
        renderLessonDetail(lesson.id);
      });
    });

    // Bind quick check
    if (qc) {
      const btnHint = document.getElementById('btn-qc-hint');
      const hintBox = document.getElementById('qc-hint-box');
      const btnCheck = document.getElementById('btn-qc-check');
      const fbBox = document.getElementById('qc-feedback');

      btnHint.addEventListener('click', () => {
        hintBox.hidden = !hintBox.hidden;
        btnHint.textContent = hintBox.hidden ? 'Xem gợi ý' : 'Ẩn gợi ý';
      });

      btnCheck.addEventListener('click', () => {
        const picked = appContent.querySelector('input[name="lesson-qc"]:checked');
        if (!picked) {
          fbBox.innerHTML = '<div class="callout callout-warn" style="margin:0;">Hãy chọn một phương án trước khi kiểm tra.</div>';
          return;
        }
        const opt = qc.options.find((o) => o.id === picked.value);
        if (opt && opt.correct) {
          fbBox.innerHTML =
            '<div class="callout callout-ok" style="margin:0;"><strong>Chính xác!</strong> ' + MR.escapeHTML(qc.explanation) + '</div>';
        } else {
          fbBox.innerHTML =
            '<div class="callout callout-err" style="margin:0;"><strong>Chưa đúng.</strong> ' + MR.escapeHTML(qc.explanation) + '</div>';
        }
      });
    }
  }

  /* =====================================================================
     COMMON TOOL HEADER
     ===================================================================== */
  function toolTabsHTML(activeTool) {
    return (
      '<div class="tool-tabs" role="navigation" aria-label="Chuyển đổi công cụ tương tác">' +
      '<a class="tool-tab-link' + (activeTool === 'projection' ? ' active' : '') + '" href="#/tools/projection">1. Phép chiếu &amp; Bình phương tối thiểu (Bài 9)</a>' +
      '<a class="tool-tab-link' + (activeTool === 'svd' ? ' active' : '') + '" href="#/tools/svd">2. SVD &amp; Giả nghịch đảo A⁺ (Bài 11 &amp; 13)</a>' +
      '<a class="tool-tab-link' + (activeTool === 'symmetric' ? ' active' : '') + '" href="#/tools/symmetric">3. Đối xứng, Cholesky &amp; Chuẩn (Bài 10)</a>' +
      '</div>'
    );
  }

  /* =====================================================================
     VIEW 3A: TOOL 1 — PROJECTION & LEAST SQUARES (#/tools/projection)
     ===================================================================== */
  function renderProjectionTool(presetParam) {
    breadcrumbEl.innerHTML = 'MathHelp / Công cụ / <strong>Phép chiếu &amp; Bình phương tối thiểu</strong>';

    let mode = presetParam === 'ch9_parabola' ? 'poly' : 'matrix';
    let rows = 3;
    let cols = 2;
    let matA = [[1, 0], [1, 1], [1, 2]];
    let vecB = [6, 0, 0];

    let polyDegree = 2;
    let polyPoints = [
      { t: 0, y: 12 },
      { t: 1, y: 8 },
      { t: 2, y: 16 },
      { t: 3, y: 16 }
    ];

    if (presetParam === 'ch9_ex2') {
      rows = 3;
      cols = 3;
      matA = [[1, 2, 1], [0, 1, 1], [-1, 0, 1]];
      vecB = [1, 11, -3];
    }

    function paintShell() {
      appContent.innerHTML =
        toolTabsHTML('projection') +
        '<div class="card" style="margin-bottom:1.1rem;">' +
        '<div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:0.75rem;">' +
        '<div>' +
        '<h1 style="font-size:1.45rem; margin:0 0 0.25rem;">Công cụ Phép chiếu &amp; Phương pháp bình phương tối thiểu</h1>' +
        '<p style="margin:0; font-size:0.9rem; color:var(--text-muted);">Hỗ trợ ma trận thực cỡ m × n (m ∈ {2,3,4}, n ∈ {1,2,3}) và khớp đa thức bậc 1–2 (3–8 điểm). Tự kiểm tra điều kiện hạng cột r(A) = n trước khi dùng (AᵀA)⁻¹.</p>' +
        '</div>' +
        '<div style="display:flex; gap:0.45rem; flex-wrap:wrap;">' +
        '<button type="button" id="proj-mode-mat" class="btn btn-sm ' + (mode === 'matrix' ? 'btn-primary' : 'btn-secondary') + '">Chiếu b lên C(A)</button>' +
        '<button type="button" id="proj-mode-poly" class="btn btn-sm ' + (mode === 'poly' ? 'btn-primary' : 'btn-secondary') + '">Khớp đường thẳng / Parabol</button>' +
        '</div>' +
        '</div>' +
        '</div>' +
        '<div id="proj-workspace"></div>';

      document.getElementById('proj-mode-mat').addEventListener('click', () => {
        mode = 'matrix';
        paintShell();
      });
      document.getElementById('proj-mode-poly').addEventListener('click', () => {
        mode = 'poly';
        paintShell();
      });

      if (mode === 'matrix') renderMatrixProjMode();
      else renderPolyFitMode();
    }

    function renderMatrixProjMode() {
      const ws = document.getElementById('proj-workspace');
      ws.innerHTML =
        '<div class="tool-grid">' +
        '<div class="card">' +
        '<h2 style="font-size:1.05rem; margin-bottom:0.65rem;">1. Nhập ma trận A và vector b</h2>' +
        '<div style="display:flex; flex-wrap:wrap; gap:0.6rem; margin-bottom:0.85rem; align-items:center;">' +
        '<label style="font-size:0.86rem; font-weight:700;">Hàng m: <select id="pm-rows" class="select" style="padding:0.3rem 0.5rem;">' +
        [2, 3, 4].map((v) => '<option value="' + v + '"' + (v === rows ? ' selected' : '') + '>' + v + '</option>').join('') +
        '</select></label>' +
        '<label style="font-size:0.86rem; font-weight:700;">Cột n: <select id="pm-cols" class="select" style="padding:0.3rem 0.5rem;">' +
        [1, 2, 3].map((v) => '<option value="' + v + '"' + (v === cols ? ' selected' : '') + '>' + v + '</option>').join('') +
        '</select></label>' +
        '</div>' +

        '<div style="display:flex; flex-wrap:wrap; gap:0.4rem; margin-bottom:0.9rem;">' +
        '<button type="button" class="btn btn-secondary btn-sm" data-pm-preset="ex1">VD 1 Bài 9 (3×2)</button>' +
        '<button type="button" class="btn btn-secondary btn-sm" data-pm-preset="ex2">VD 2 Bài 9 (3×3 thiếu hạng)</button>' +
        '<button type="button" class="btn btn-secondary btn-sm" data-pm-preset="line2d">Chiếu 2D (2×1)</button>' +
        '<button type="button" class="btn btn-secondary btn-sm" data-pm-preset="zero">Ma trận 0</button>' +
        '</div>' +

        '<div style="display:flex; flex-wrap:wrap; gap:1rem; align-items:flex-start; margin-bottom:0.9rem;">' +
        '<div>' +
        '<div style="font-size:0.83rem; font-weight:700; margin-bottom:0.35rem; color:var(--text-secondary);">Ma trận A (' + rows + '×' + cols + ')</div>' +
        '<div id="pm-grid-a" class="matrix-input-grid" style="grid-template-columns:repeat(' + cols + ', 68px);"></div>' +
        '</div>' +
        '<div>' +
        '<div style="font-size:0.83rem; font-weight:700; margin-bottom:0.35rem; color:var(--primary);">Vector b (' + rows + '×1)</div>' +
        '<div id="pm-grid-b" class="matrix-input-grid" style="grid-template-columns:68px;"></div>' +
        '</div>' +
        '</div>' +

        '<div id="pm-error" role="alert"></div>' +
        '<button type="button" id="btn-run-proj" class="btn btn-primary" style="width:100%;">Tính hình chiếu &amp; Giải chuẩn tắc</button>' +
        '</div>' +

        '<div class="card">' +
        '<h2 style="font-size:1.05rem; margin-bottom:0.7rem;">2. Minh họa trực quan &amp; Các bước giải</h2>' +
        '<div class="tool-canvas-box"><canvas id="proj-canvas" role="img" aria-label="Đồ thị minh họa vector b, hình chiếu p và sai số e"></canvas></div>' +
        '<div id="pm-output" aria-live="polite"></div>' +
        '</div>' +
        '</div>';

      const gridA = document.getElementById('pm-grid-a');
      const gridB = document.getElementById('pm-grid-b');
      gridA.innerHTML = '';
      for (let i = 0; i < rows; i++) {
        for (let j = 0; j < cols; j++) {
          const val = matA[i] && matA[i][j] !== undefined ? matA[i][j] : (i === j ? 1 : 0);
          gridA.innerHTML +=
            '<input class="mat-cell-input" type="text" inputmode="decimal" data-a-cell="' + i + ',' + j + '" aria-label="A hàng ' + (i + 1) + ' cột ' + (j + 1) + '" value="' + val + '">';
        }
      }
      gridB.innerHTML = '';
      for (let i = 0; i < rows; i++) {
        const val = vecB[i] !== undefined ? vecB[i] : 0;
        gridB.innerHTML +=
          '<input class="mat-cell-input" type="text" inputmode="decimal" data-b-cell="' + i + '" aria-label="b phần tử ' + (i + 1) + '" value="' + val + '">';
      }

      document.getElementById('pm-rows').addEventListener('change', (e) => {
        rows = Number(e.target.value);
        matA = Array.from({ length: rows }, (_, i) =>
          Array.from({ length: cols }, (_, j) => (matA[i] && matA[i][j] !== undefined ? matA[i][j] : i === j ? 1 : 0))
        );
        vecB = Array.from({ length: rows }, (_, i) => (vecB[i] !== undefined ? vecB[i] : 1));
        renderMatrixProjMode();
      });

      document.getElementById('pm-cols').addEventListener('change', (e) => {
        cols = Number(e.target.value);
        matA = Array.from({ length: rows }, (_, i) =>
          Array.from({ length: cols }, (_, j) => (matA[i] && matA[i][j] !== undefined ? matA[i][j] : i === j ? 1 : 0))
        );
        renderMatrixProjMode();
      });

      ws.querySelectorAll('[data-pm-preset]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const k = btn.dataset.pmPreset;
          if (k === 'ex1') {
            rows = 3; cols = 2; matA = [[1, 0], [1, 1], [1, 2]]; vecB = [6, 0, 0];
          } else if (k === 'ex2') {
            rows = 3; cols = 3; matA = [[1, 2, 1], [0, 1, 1], [-1, 0, 1]]; vecB = [1, 11, -3];
          } else if (k === 'line2d') {
            rows = 2; cols = 1; matA = [[2], [1]]; vecB = [1, 3];
          } else if (k === 'zero') {
            rows = 2; cols = 2; matA = [[0, 0], [0, 0]]; vecB = [3, 2];
          }
          renderMatrixProjMode();
        });
      });

      function computeAndDisplay() {
        const errBox = document.getElementById('pm-error');
        const outBox = document.getElementById('pm-output');
        errBox.innerHTML = '';

        const A = ME.zeros(rows, cols);
        const b = Array(rows).fill(0);
        let hasError = false;

        ws.querySelectorAll('[data-a-cell]').forEach((inp) => {
          inp.classList.remove('is-invalid');
          const [r, c] = inp.dataset.aCell.split(',').map(Number);
          const parsed = parseNumberCell(inp.value);
          if (!parsed.ok) {
            inp.classList.add('is-invalid');
            hasError = true;
          } else {
            A[r][c] = parsed.value;
          }
        });

        ws.querySelectorAll('[data-b-cell]').forEach((inp) => {
          inp.classList.remove('is-invalid');
          const r = Number(inp.dataset.bCell);
          const parsed = parseNumberCell(inp.value);
          if (!parsed.ok) {
            inp.classList.add('is-invalid');
            hasError = true;
          } else {
            b[r] = parsed.value;
          }
        });

        if (hasError) {
          errBox.innerHTML =
            '<div class="callout callout-err" style="margin-bottom:0.75rem;">Một hoặc nhiều ô nhập trống, không phải số hoặc vượt quá phạm vi ±10⁶. Vui lòng kiểm tra các ô viền đỏ.</div>';
          return;
        }

        matA = A;
        vecB = b;
        const res = ME.analyzeProjection(A, b);
        drawProjectionCanvas(document.getElementById('proj-canvas'), A, b, res);

        let html = '';
        if (res.caseType === 'zero') {
          html +=
            '<div class="callout callout-warn">' +
            '<div class="callout-title">Trường hợp suy biến đặc biệt: A = O (r(A) = 0)</div>' +
            'Không gian cột C(A) = {0}. Hình chiếu duy nhất là <strong>p = 0</strong> và vector sai số là <strong>e = b</strong>. Không thể áp dụng nghịch đảo (AᵀA)⁻¹.' +
            '</div>';
        } else if (res.caseType === 'full_column_rank') {
          html +=
            '<div class="callout callout-ok">' +
            '<div class="callout-title">TH1 — Đủ hạng cột: r(A) = ' + res.rank + ' = n (' + cols + ') ⇒ Tồn tại (AᵀA)⁻¹</div>' +
            'Phương trình chuẩn tắc AᵀAx̂ = Aᵀb có <strong>nghiệm bình phương tối thiểu duy nhất</strong>.' +
            '</div>' +
            '<div class="result-block"><h3>Bước 1: Lập hệ phương trình chuẩn tắc AᵀAx̂ = Aᵀb</h3>' +
            '<div class="math-scroll"><div class="math-eq">AᵀA = ' + MR.matrixHTML(res.AtA) + ' &nbsp;,&nbsp; Aᵀb = ' + MR.vecHTML(res.Atb) + '</div></div>' +
            '</div>' +
            '<div class="result-block"><h3>Bước 2: Giải tìm x̂, hình chiếu p = Ax̂ và sai số e = b − p</h3>' +
            '<div class="math-scroll"><div class="math-eq">x̂ = ' + MR.vecHTML(res.xHatUnique) + ' &nbsp;⇒&nbsp; p = ' + MR.vecHTML(res.p) + ' &nbsp;,&nbsp; e = ' + MR.vecHTML(res.e) + '</div></div>' +
            '</div>' +
            (res.P
              ? '<div class="result-block"><h3>Ma trận chiếu trực giao P = A(AᵀA)⁻¹Aᵀ</h3><div class="math-scroll"><div class="math-eq">P = ' + MR.matrixHTML(res.P) + '</div></div></div>'
              : '');
        } else {
          const pivLabels = res.pivotCols.map((c) => 'cột ' + (c + 1)).join(', ');
          html +=
            '<div class="callout callout-warn">' +
            '<div class="callout-title">TH2 — Ma trận thiếu hạng cột: r(A) = ' + res.rank + ' &lt; n = ' + cols + ' ⇒ KHÔNG tồn tại (AᵀA)⁻¹</div>' +
            'Không được áp dụng (AᵀA)⁻¹! Hệ chuẩn tắc AᵀAx = Aᵀb có <strong>vô số nghiệm bình phương tối thiểu</strong>, nhưng <strong>hình chiếu p vẫn duy nhất</strong>. Theo Bài 9, ta lọc các cột trụ (' + pivLabels + ') tạo ma trận D đủ hạng cột.' +
            '</div>' +
            '<div class="result-block"><h3>Bước 1: Ma trận cột trụ D và hệ chuẩn tắc thu gọn DᵀDx̂_D = Dᵀb</h3>' +
            '<div class="math-scroll"><div class="math-eq">D = ' + MR.matrixHTML(res.D) + ' &nbsp;,&nbsp; DᵀD = ' + MR.matrixHTML(res.DtD) + ' &nbsp;,&nbsp; Dᵀb = ' + MR.vecHTML(res.Dtb) + '</div></div>' +
            '</div>' +
            '<div class="result-block"><h3>Bước 2: Hình chiếu duy nhất p = Dx̂_D và hai nghiệm tiêu biểu trong ℝⁿ</h3>' +
            '<div class="math-scroll"><div class="math-eq">x̂<sub>D</sub> = ' + MR.vecHTML(res.xD) + ' &nbsp;⇒&nbsp; p = ' + MR.vecHTML(res.p) + ' &nbsp;,&nbsp; e = ' + MR.vecHTML(res.e) + '</div></div>' +
            '<div class="math-scroll" style="margin-top:0.5rem;"><div class="math-eq">Nghiệm riêng (biến tự do = 0): x̂<sub>0</sub> = ' + MR.vecHTML(res.xPivotParticular) + ' &nbsp;|&nbsp; Nghiệm chuẩn nhỏ nhất (Bài 13): x⁺ = A⁺b = ' + MR.vecHTML(res.xMinNorm) + '</div></div>' +
            '</div>' +
            (res.P
              ? '<div class="result-block"><h3>Ma trận chiếu trực giao P = D(DᵀD)⁻¹Dᵀ</h3><div class="math-scroll"><div class="math-eq">P = ' + MR.matrixHTML(res.P) + '</div></div></div>'
              : '');
        }

        html +=
          '<div class="kv-grid">' +
          '<div class="kv-item"><span>Độ dài sai số ||e||₂</span><strong>' + MR.fmt(res.errNorm, 4) + '</strong></div>' +
          '<div class="kv-item"><span>Tổng bình phương sai số ||e||₂²</span><strong>' + MR.fmt(res.errSq, 4) + '</strong></div>' +
          '<div class="kv-item"><span>Kiểm chứng trực giao ||Aᵀe||₂</span><strong>' + MR.fmt(res.orthResidual, 6) + ' (≈ 0)</strong></div>' +
          '<div class="kv-item"><span>Hạng r(A)</span><strong>' + res.rank + ' / ' + cols + ' cột</strong></div>' +
          '</div>';

        outBox.innerHTML = html;
      }

      document.getElementById('btn-run-proj').addEventListener('click', computeAndDisplay);
      computeAndDisplay();
    }

    function drawProjectionCanvas(canvas, A, b, res) {
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 10) return;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const w = rect.width;
      const h = rect.height;

      ctx.fillStyle = '#fbfdff';
      ctx.fillRect(0, 0, w, h);

      if (b.length === 2) {
        // 2D Geometric view of b, p, e, and C(A)
        const maxCoord = Math.max(
          3,
          Math.abs(b[0]),
          Math.abs(b[1]),
          Math.abs(res.p[0]),
          Math.abs(res.p[1])
        ) * 1.35;
        const cx = w / 2;
        const cy = h / 2;
        const scale = Math.min(w, h) / (2 * maxCoord);
        const toX = (x) => cx + x * scale;
        const toY = (y) => cy - y * scale;

        // Axes
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(0, cy); ctx.lineTo(w, cy);
        ctx.moveTo(cx, 0); ctx.lineTo(cx, h);
        ctx.stroke();

        // Column space line if rank == 1
        if (res.rank === 1) {
          const cIdx = res.pivotCols[0];
          const dx = A[0][cIdx];
          const dy = A[1][cIdx];
          const L = Math.hypot(dx, dy) || 1;
          ctx.strokeStyle = 'rgba(4, 120, 87, 0.32)';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(toX((-dx / L) * maxCoord * 2), toY((-dy / L) * maxCoord * 2));
          ctx.lineTo(toX((dx / L) * maxCoord * 2), toY((dy / L) * maxCoord * 2));
          ctx.stroke();
        } else if (res.rank === 2) {
          ctx.fillStyle = 'rgba(4, 120, 87, 0.05)';
          ctx.fillRect(0, 0, w, h);
        }

        // Error line e
        ctx.save();
        ctx.setLineDash([5, 4]);
        ctx.strokeStyle = '#be123c';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(toX(res.p[0]), toY(res.p[1]));
        ctx.lineTo(toX(b[0]), toY(b[1]));
        ctx.stroke();
        ctx.restore();

        drawVec2D(ctx, cx, cy, toX(res.p[0]), toY(res.p[1]), '#047857', 'p');
        drawVec2D(ctx, cx, cy, toX(b[0]), toY(b[1]), '#1d4ed8', 'b');

        ctx.fillStyle = '#475569';
        ctx.font = '600 11px "Segoe UI", sans-serif';
        ctx.fillText('Hình học ℝ²: b (xanh dương), p ∈ C(A) (xanh lá), e = b−p (đỏ đứt nét)', 12, 18);
      } else {
        // Bar chart comparison of components b_i, p_i, e_i for R^3 / R^4
        const m = b.length;
        const padL = 44;
        const padR = 18;
        const padT = 34;
        const padB = 34;
        const plotW = w - padL - padR;
        const plotH = h - padT - padB;
        const maxVal = Math.max(1, ...b.map(Math.abs), ...res.p.map(Math.abs), ...res.e.map(Math.abs)) * 1.15;
        const zeroY = padT + plotH / 2;

        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(padL, zeroY);
        ctx.lineTo(w - padR, zeroY);
        ctx.stroke();

        const groupW = plotW / m;
        const barW = Math.min(24, groupW / 4.2);
        const series = [
          { arr: b, color: '#1d4ed8', label: 'b' },
          { arr: res.p, color: '#047857', label: 'p' },
          { arr: res.e, color: '#be123c', label: 'e' }
        ];

        for (let i = 0; i < m; i++) {
          const gx = padL + i * groupW + groupW / 2;
          series.forEach((s, si) => {
            const val = s.arr[i];
            const bh = (val / maxVal) * (plotH / 2 - 6);
            const bx = gx + (si - 1.5) * (barW + 3);
            ctx.fillStyle = s.color;
            if (bh >= 0) ctx.fillRect(bx, zeroY - bh, barW, bh);
            else ctx.fillRect(bx, zeroY, barW, -bh);
          });
          ctx.fillStyle = '#334155';
          ctx.font = '700 12px "Segoe UI", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('Thành phần ' + (i + 1), gx, h - 12);
        }

        // Legend
        ctx.textAlign = 'left';
        ctx.font = '700 11px "Segoe UI", sans-serif';
        let lx = padL;
        series.forEach((s) => {
          ctx.fillStyle = s.color;
          ctx.fillRect(lx, 10, 10, 10);
          ctx.fillStyle = '#334155';
          ctx.fillText(s.label, lx + 14, 19);
          lx += 48;
        });
      }
    }

    function renderPolyFitMode() {
      const ws = document.getElementById('proj-workspace');
      ws.innerHTML =
        '<div class="tool-grid">' +
        '<div class="card">' +
        '<h2 style="font-size:1.05rem; margin-bottom:0.65rem;">1. Nhập điểm dữ liệu (tᵢ, yᵢ) &amp; Bậc đa thức</h2>' +
        '<div style="display:flex; flex-wrap:wrap; gap:0.55rem; margin-bottom:0.85rem; align-items:center;">' +
        '<label style="font-size:0.86rem; font-weight:700;">Bậc đa thức: <select id="poly-deg" class="select" style="padding:0.32rem 0.55rem;">' +
        '<option value="1"' + (polyDegree === 1 ? ' selected' : '') + '>Bậc 1: y = C₀ + C₁t (Đường thẳng)</option>' +
        '<option value="2"' + (polyDegree === 2 ? ' selected' : '') + '>Bậc 2: y = C₀ + C₁t + C₂t² (Parabol)</option>' +
        '</select></label>' +
        '</div>' +

        '<div style="display:flex; flex-wrap:wrap; gap:0.4rem; margin-bottom:0.85rem;">' +
        '<button type="button" class="btn btn-secondary btn-sm" id="btn-poly-ex">Ví dụ Parabol Bài 9 (4 điểm)</button>' +
        '<button type="button" class="btn btn-secondary btn-sm" id="btn-poly-line">Ví dụ Đường thẳng mẫu</button>' +
        '<button type="button" class="btn btn-secondary btn-sm" id="btn-poly-add">+ Thêm điểm</button>' +
        '</div>' +

        '<table class="points-table">' +
        '<thead><tr><th>Điểm</th><th>tᵢ</th><th>yᵢ</th><th></th></tr></thead>' +
        '<tbody id="poly-rows"></tbody>' +
        '</table>' +

        '<div id="poly-error" role="alert"></div>' +
        '<button type="button" id="btn-run-poly" class="btn btn-primary" style="width:100%; margin-top:0.5rem;">Tìm đường khớp gần nhất</button>' +
        '</div>' +

        '<div class="card">' +
        '<h2 style="font-size:1.05rem; margin-bottom:0.7rem;">2. Đồ thị khớp dữ liệu &amp; Hệ chuẩn tắc</h2>' +
        '<div class="tool-canvas-box"><canvas id="poly-canvas" role="img" aria-label="Đồ thị các điểm dữ liệu và đường cong bình phương tối thiểu"></canvas></div>' +
        '<div id="poly-output" aria-live="polite"></div>' +
        '</div>' +
        '</div>';

      const tbody = document.getElementById('poly-rows');
      tbody.innerHTML = polyPoints
        .map(
          (pt, idx) =>
            '<tr>' +
            '<td>P' + (idx + 1) + '</td>' +
            '<td><input class="mat-cell-input" style="width:76px;" type="text" inputmode="decimal" data-pt-t="' + idx + '" aria-label="t' + (idx + 1) + '" value="' + pt.t + '"></td>' +
            '<td><input class="mat-cell-input" style="width:76px;" type="text" inputmode="decimal" data-pt-y="' + idx + '" aria-label="y' + (idx + 1) + '" value="' + pt.y + '"></td>' +
            '<td>' +
            (polyPoints.length > 3
              ? '<button type="button" class="btn btn-danger-outline btn-sm" data-pt-del="' + idx + '" aria-label="Xóa điểm ' + (idx + 1) + '">×</button>'
              : '') +
            '</td>' +
            '</tr>'
        )
        .join('');

      document.getElementById('poly-deg').addEventListener('change', (e) => {
        polyDegree = Number(e.target.value);
        computePoly();
      });

      document.getElementById('btn-poly-ex').addEventListener('click', () => {
        polyDegree = 2;
        polyPoints = [
          { t: 0, y: 12 },
          { t: 1, y: 8 },
          { t: 2, y: 16 },
          { t: 3, y: 16 }
        ];
        renderPolyFitMode();
      });

      document.getElementById('btn-poly-line').addEventListener('click', () => {
        polyDegree = 1;
        polyPoints = [
          { t: 0, y: 1 },
          { t: 1, y: 3 },
          { t: 2, y: 4 },
          { t: 3, y: 7 }
        ];
        renderPolyFitMode();
      });

      document.getElementById('btn-poly-add').addEventListener('click', () => {
        if (polyPoints.length >= 8) return;
        const lastT = polyPoints.length ? polyPoints[polyPoints.length - 1].t : 0;
        polyPoints.push({ t: lastT + 1, y: 10 });
        renderPolyFitMode();
      });

      tbody.querySelectorAll('[data-pt-del]').forEach((btn) => {
        btn.addEventListener('click', () => {
          polyPoints.splice(Number(btn.dataset.ptDel), 1);
          renderPolyFitMode();
        });
      });

      function computePoly() {
        const errBox = document.getElementById('poly-error');
        const outBox = document.getElementById('poly-output');
        errBox.innerHTML = '';

        const pts = [];
        let bad = false;
        for (let i = 0; i < polyPoints.length; i++) {
          const inpT = tbody.querySelector('[data-pt-t="' + i + '"]');
          const inpY = tbody.querySelector('[data-pt-y="' + i + '"]');
          inpT.classList.remove('is-invalid');
          inpY.classList.remove('is-invalid');
          const pt = parseNumberCell(inpT.value);
          const py = parseNumberCell(inpY.value);
          if (!pt.ok) { inpT.classList.add('is-invalid'); bad = true; }
          if (!py.ok) { inpY.classList.add('is-invalid'); bad = true; }
          if (pt.ok && py.ok) pts.push({ t: pt.value, y: py.value });
        }

        if (bad) {
          errBox.innerHTML = '<div class="callout callout-err">Có ô tọa độ trống hoặc không phải là số hợp lệ.</div>';
          return;
        }

        polyPoints = pts;
        const res = ME.fitPolynomial(pts, polyDegree);
        if (!res.ok) {
          errBox.innerHTML = '<div class="callout callout-warn">' + MR.escapeHTML(res.error) + '</div>';
          outBox.innerHTML = '';
          return;
        }

        drawPolyCanvas(document.getElementById('poly-canvas'), pts, res);

        const c = res.coeffs;
        const eqStr =
          polyDegree === 1
            ? 'y = ' + MR.fmt(c[0], 3) + (c[1] >= 0 ? ' + ' : ' − ') + MR.fmt(Math.abs(c[1]), 3) + 't'
            : 'y = ' +
              MR.fmt(c[0], 3) +
              (c[1] >= 0 ? ' + ' : ' − ') + MR.fmt(Math.abs(c[1]), 3) + 't' +
              (c[2] >= 0 ? ' + ' : ' − ') + MR.fmt(Math.abs(c[2]), 3) + 't²';

        outBox.innerHTML =
          '<div class="callout callout-ok">' +
          '<div class="callout-title">Đường gần nhất theo bình phương tối thiểu</div>' +
          '<div class="math-eq" style="font-size:1.12rem; font-weight:700;">' + eqStr + '</div>' +
          '</div>' +
          '<div class="result-block"><h3>Ma trận thiết kế A &amp; Hệ chuẩn tắc AᵀAx = Aᵀb</h3>' +
          '<div class="math-scroll"><div class="math-eq">A = ' + MR.matrixHTML(res.A, { decimals: 2 }) + ' &nbsp;,&nbsp; AᵀA = ' + MR.matrixHTML(res.AtA, { decimals: 2 }) + ' &nbsp;,&nbsp; Aᵀb = ' + MR.vecHTML(res.Atb, { decimals: 2 }) + '</div></div>' +
          '</div>' +
          '<div class="kv-grid">' +
          '<div class="kv-item"><span>Tổng bình phương sai số ∑eᵢ²</span><strong>' + MR.fmt(res.sse, 4) + '</strong></div>' +
          '<div class="kv-item"><span>Sai số trung bình căn (RMSE)</span><strong>' + MR.fmt(res.rmse, 4) + '</strong></div>' +
          '</div>';
      }

      document.getElementById('btn-run-poly').addEventListener('click', computePoly);
      computePoly();
    }

    function drawPolyCanvas(canvas, pts, res) {
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 10) return;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const w = rect.width;
      const h = rect.height;

      ctx.fillStyle = '#fbfdff';
      ctx.fillRect(0, 0, w, h);

      const pad = 38;
      const ts = pts.map((p) => p.t);
      const ys = pts.map((p) => p.y).concat(res.fittedY);
      const minT = Math.min(...ts) - 0.6;
      const maxT = Math.max(...ts) + 0.6;
      const minY = Math.min(...ys, 0) - 1.5;
      const maxY = Math.max(...ys) + 1.5;

      const toX = (t) => pad + ((t - minT) / (maxT - minT || 1)) * (w - 2 * pad);
      const toY = (y) => h - pad - ((y - minY) / (maxY - minY || 1)) * (h - 2 * pad);

      // Grid box
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1;
      ctx.strokeRect(pad, pad, w - 2 * pad, h - 2 * pad);

      // Fitted curve
      const evalF = (t) => res.coeffs.reduce((acc, ck, k) => acc + ck * Math.pow(t, k), 0);
      ctx.strokeStyle = '#047857';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      for (let i = 0; i <= 100; i++) {
        const t = minT + (i / 100) * (maxT - minT);
        const y = evalF(t);
        const px = toX(t);
        const py = toY(y);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // Vertical residual segments + data points
      pts.forEach((pt, idx) => {
        const px = toX(pt.t);
        const py = toY(pt.y);
        const fy = toY(res.fittedY[idx]);

        ctx.save();
        ctx.setLineDash([4, 3]);
        ctx.strokeStyle = '#be123c';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px, fy);
        ctx.stroke();
        ctx.restore();

        ctx.fillStyle = '#1d4ed8';
        ctx.beginPath();
        ctx.arc(px, py, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.font = '600 11px "Segoe UI", sans-serif';
        ctx.fillText('(' + MR.fmt(pt.t, 1) + ',' + MR.fmt(pt.y, 1) + ')', px + 7, py - 5);
      });

      ctx.fillStyle = '#475569';
      ctx.font = '600 11px "Segoe UI", sans-serif';
      ctx.fillText('Điểm dữ liệu (xanh), đường khớp (lục), đoạn sai số dọc eᵢ (đỏ đứt nét)', pad, 20);
    }

    paintShell();
  }

  /* =====================================================================
     VIEW 3B: TOOL 2 — SVD & MOORE-PENROSE PSEUDOINVERSE (#/tools/svd)
     ===================================================================== */
  function renderSvdTool(presetParam) {
    breadcrumbEl.innerHTML = 'MathHelp / Công cụ / <strong>SVD &amp; Giả nghịch đảo A⁺</strong>';

    let rows = 2;
    let cols = 3;
    let matA = [[14, 10, 19], [-2, 20, 8]];

    if (presetParam === 'ch11_ex2') {
      rows = 2; cols = 3; matA = [[4, 8, 8], [3, 6, 6]];
    } else if (presetParam === 'ch13_ex2') {
      rows = 2; cols = 2; matA = [[1, 2], [4, 8]];
    }

    function paint() {
      appContent.innerHTML =
        toolTabsHTML('svd') +
        '<div class="card" style="margin-bottom:1.1rem;">' +
        '<h1 style="font-size:1.45rem; margin:0 0 0.25rem;">Công cụ Phân tích SVD (A = UΣVᵀ) &amp; Giả nghịch đảo Moore–Penrose (A⁺)</h1>' +
        '<p style="margin:0; font-size:0.9rem; color:var(--text-muted);">Phạm vi hỗ trợ: ma trận thực cỡ 2×2, 2×3, 3×2 và 3×3. Tính bằng thuật toán Jacobi trực giao (bảo đảm UᵀU = Iₘ và VᵀV = Iₙ kể cả khi giá trị riêng lặp).</p>' +
        '</div>' +

        '<div class="tool-grid">' +
        '<div class="card">' +
        '<h2 style="font-size:1.05rem; margin-bottom:0.65rem;">1. Nhập ma trận A</h2>' +
        '<div style="display:flex; flex-wrap:wrap; gap:0.6rem; margin-bottom:0.85rem;">' +
        '<label style="font-size:0.86rem; font-weight:700;">Hàng m: <select id="svd-m" class="select" style="padding:0.3rem 0.5rem;">' +
        [2, 3].map((v) => '<option value="' + v + '"' + (v === rows ? ' selected' : '') + '>' + v + '</option>').join('') +
        '</select></label>' +
        '<label style="font-size:0.86rem; font-weight:700;">Cột n: <select id="svd-n" class="select" style="padding:0.3rem 0.5rem;">' +
        [2, 3].map((v) => '<option value="' + v + '"' + (v === cols ? ' selected' : '') + '>' + v + '</option>').join('') +
        '</select></label>' +
        '</div>' +

        '<div style="display:flex; flex-wrap:wrap; gap:0.4rem; margin-bottom:0.85rem;">' +
        '<button type="button" class="btn btn-secondary btn-sm" data-svdp="ex1">Bài 11/13 — VD 1/3 (2×3)</button>' +
        '<button type="button" class="btn btn-secondary btn-sm" data-svdp="ex2">Bài 11 — VD 2 (hạng 1)</button>' +
        '<button type="button" class="btn btn-secondary btn-sm" data-svdp="ch13_2">Bài 13 — VD 2 (2×2 hạng 1)</button>' +
        '<button type="button" class="btn btn-secondary btn-sm" data-svdp="ch13_1">Bài 13 — VD 1 (khả nghịch)</button>' +
        '</div>' +

        '<div style="margin-bottom:0.9rem;">' +
        '<div id="svd-grid-a" class="matrix-input-grid" style="grid-template-columns:repeat(' + cols + ', 72px);"></div>' +
        '</div>' +

        '<div id="svd-error" role="alert"></div>' +
        '<button type="button" id="btn-run-svd" class="btn btn-primary" style="width:100%;">Phân tích SVD &amp; Tính A⁺</button>' +
        '</div>' +

        '<div class="card">' +
        '<h2 style="font-size:1.05rem; margin-bottom:0.7rem;">2. Minh họa trực quan &amp; Kết quả SVD / A⁺</h2>' +
        '<div class="tool-canvas-box"><canvas id="svd-canvas" role="img" aria-label="Biểu đồ hình học hoặc phổ giá trị suy biến của ma trận A"></canvas></div>' +
        '<div id="svd-output" aria-live="polite"></div>' +
        '</div>' +
        '</div>';

      const gridA = document.getElementById('svd-grid-a');
      gridA.innerHTML = '';
      for (let i = 0; i < rows; i++) {
        for (let j = 0; j < cols; j++) {
          const val = matA[i] && matA[i][j] !== undefined ? matA[i][j] : (i === j ? 1 : 0);
          gridA.innerHTML +=
            '<input class="mat-cell-input" style="width:72px;" type="text" inputmode="decimal" data-svd-cell="' + i + ',' + j + '" aria-label="A hàng ' + (i + 1) + ' cột ' + (j + 1) + '" value="' + val + '">';
        }
      }

      document.getElementById('svd-m').addEventListener('change', (e) => {
        rows = Number(e.target.value);
        matA = Array.from({ length: rows }, (_, i) =>
          Array.from({ length: cols }, (_, j) => (matA[i] && matA[i][j] !== undefined ? matA[i][j] : i === j ? 1 : 0))
        );
        paint();
      });
      document.getElementById('svd-n').addEventListener('change', (e) => {
        cols = Number(e.target.value);
        matA = Array.from({ length: rows }, (_, i) =>
          Array.from({ length: cols }, (_, j) => (matA[i] && matA[i][j] !== undefined ? matA[i][j] : i === j ? 1 : 0))
        );
        paint();
      });

      appContent.querySelectorAll('[data-svdp]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const k = btn.dataset.svdp;
          if (k === 'ex1') { rows = 2; cols = 3; matA = [[14, 10, 19], [-2, 20, 8]]; }
          else if (k === 'ex2') { rows = 2; cols = 3; matA = [[4, 8, 8], [3, 6, 6]]; }
          else if (k === 'ch13_2') { rows = 2; cols = 2; matA = [[1, 2], [4, 8]]; }
          else if (k === 'ch13_1') { rows = 2; cols = 2; matA = [[1, 2], [3, 8]]; }
          paint();
        });
      });

      function computeSvd() {
        const errBox = document.getElementById('svd-error');
        const outBox = document.getElementById('svd-output');
        errBox.innerHTML = '';

        const A = ME.zeros(rows, cols);
        let bad = false;
        appContent.querySelectorAll('[data-svd-cell]').forEach((inp) => {
          inp.classList.remove('is-invalid');
          const [r, c] = inp.dataset.svdCell.split(',').map(Number);
          const parsed = parseNumberCell(inp.value);
          if (!parsed.ok) { inp.classList.add('is-invalid'); bad = true; }
          else A[r][c] = parsed.value;
        });

        if (bad) {
          errBox.innerHTML = '<div class="callout callout-err" style="margin-bottom:0.75rem;">Có phần tử trống, không phải số hoặc vượt quá ±10⁶.</div>';
          return;
        }

        matA = A;
        const res = ME.svd(A);
        drawSvdCanvas(document.getElementById('svd-canvas'), A, res);

        const sigText = res.sigmas.map((s, i) => 'σ' + (i + 1) + ' = ' + MR.fmt(s, 4)).join(' , ');
        const fmtBasis = (vecs) =>
          vecs.length
            ? vecs.map((v) => '(' + v.map((x) => MR.fmt(x, 3)).join(', ') + ')ᵀ').join(' ; ')
            : '{0} (không gian tầm thường)';

        outBox.innerHTML =
          '<div class="kv-grid" style="margin-bottom:0.85rem;">' +
          '<div class="kv-item"><span>Giá trị suy biến σᵢ</span><strong>' + sigText + '</strong></div>' +
          '<div class="kv-item"><span>Hạng r(A)</span><strong>' + res.rank + '</strong></div>' +
          '<div class="kv-item"><span>Sai số tái tạo ||A − UΣVᵀ||_F</span><strong>' + res.reconErr.toExponential(2) + '</strong></div>' +
          '<div class="kv-item"><span>Sai số trực giao U, V</span><strong>' + Math.max(res.uOrthErr, res.vOrthErr).toExponential(2) + '</strong></div>' +
          '</div>' +

          '<div class="result-block"><h3>Phân tích A = U · Σ · Vᵀ (chéo hóa UᵀAV = Σ)</h3>' +
          '<div class="math-scroll"><div class="math-eq">U = ' + MR.matrixHTML(res.U) + ' &nbsp;,&nbsp; Σ = ' + MR.matrixHTML(res.Sigma) + ' &nbsp;,&nbsp; V = ' + MR.matrixHTML(res.V) + '</div></div>' +
          '</div>' +

          '<div class="result-block"><h3>Ma trận giả nghịch đảo Moore–Penrose A⁺ = VΣ⁺Uᵀ (cỡ ' + cols + '×' + rows + ')</h3>' +
          '<p style="font-size:0.86rem; color:var(--text-muted); margin:0 0 0.5rem;">' + MR.escapeHTML(res.specialCase) + '</p>' +
          '<div class="math-scroll"><div class="math-eq">Σ⁺ = ' + MR.matrixHTML(res.SigmaPlus) + ' &nbsp;⇒&nbsp; A⁺ = ' + MR.matrixHTML(res.APlus, { decimals: 4 }) + '</div></div>' +
          '<p style="font-size:0.82rem; color:var(--emerald); margin:0.5rem 0 0;">Kiểm chứng 4 tiên đề Moore–Penrose: ' +
          '||AA⁺A−A||=' + res.mpChecks.cond1.toExponential(1) + ', ' +
          '||A⁺AA⁺−A⁺||=' + res.mpChecks.cond2.toExponential(1) + ', ' +
          '||(AA⁺)ᵀ−AA⁺||=' + res.mpChecks.cond3.toExponential(1) + ', ' +
          '||(A⁺A)ᵀ−A⁺A||=' + res.mpChecks.cond4.toExponential(1) + '.</p>' +
          '</div>' +

          '<div class="result-block"><h3>Cơ sở trực chuẩn 4 không gian con (Slide 30, Bài 11)</h3>' +
          '<ul class="step-list" style="font-size:0.87rem;">' +
          '<li><strong>C(A)</strong> (r = ' + res.rank + ' cột đầu U): <span class="math-mono">' + fmtBasis(res.subspaces.colSpace) + '</span></li>' +
          '<li><strong>N(Aᵀ)</strong> (m − r = ' + (rows - res.rank) + ' cột cuối U): <span class="math-mono">' + fmtBasis(res.subspaces.leftNull) + '</span></li>' +
          '<li><strong>C(Aᵀ)</strong> (r = ' + res.rank + ' cột đầu V): <span class="math-mono">' + fmtBasis(res.subspaces.rowSpace) + '</span></li>' +
          '<li><strong>N(A)</strong> (n − r = ' + (cols - res.rank) + ' cột cuối V): <span class="math-mono">' + fmtBasis(res.subspaces.nullSpace) + '</span></li>' +
          '</ul>' +
          '</div>';
      }

      document.getElementById('btn-run-svd').addEventListener('click', computeSvd);
      computeSvd();
    }

    function drawSvdCanvas(canvas, A, res) {
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 10) return;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const w = rect.width;
      const h = rect.height;

      ctx.fillStyle = '#fbfdff';
      ctx.fillRect(0, 0, w, h);

      if (res.m === 2 && res.n === 2) {
        // 2D Ellipse visualization
        const maxR = Math.max(1.8, res.sigmas[0] || 1) * 1.28;
        const cx = w / 2;
        const cy = h / 2;
        const scale = Math.min(w, h) / (2 * maxR);
        const toX = (x) => cx + x * scale;
        const toY = (y) => cy - y * scale;

        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(0, cy); ctx.lineTo(w, cy);
        ctx.moveTo(cx, 0); ctx.lineTo(cx, h);
        ctx.stroke();

        // Unit circle
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(cx, cy, scale, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // Transformed ellipse
        ctx.fillStyle = 'rgba(29, 78, 216, 0.1)';
        ctx.strokeStyle = '#1d4ed8';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        for (let i = 0; i <= 96; i++) {
          const t = (i / 96) * Math.PI * 2;
          const x = A[0][0] * Math.cos(t) + A[0][1] * Math.sin(t);
          const y = A[1][0] * Math.cos(t) + A[1][1] * Math.sin(t);
          if (i === 0) ctx.moveTo(toX(x), toY(y));
          else ctx.lineTo(toX(x), toY(y));
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        const s1 = res.sigmas[0] || 0;
        const s2 = res.sigmas[1] || 0;
        if (s1 > 1e-5) drawVec2D(ctx, cx, cy, toX(res.U[0][0] * s1), toY(res.U[1][0] * s1), '#047857', 'σ₁u₁');
        if (s2 > 1e-5) drawVec2D(ctx, cx, cy, toX(res.U[0][1] * s2), toY(res.U[1][1] * s2), '#be123c', 'σ₂u₂');

        ctx.fillStyle = '#475569';
        ctx.font = '600 11px "Segoe UI", sans-serif';
        ctx.fillText('Ảnh 2D của đường tròn đơn vị: bán trục chính dài σ₁ và σ₂ theo hướng u₁, u₂', 12, 18);
      } else {
        // Singular value spectrum & energy bar chart
        const padL = 48;
        const padR = 24;
        const padT = 36;
        const padB = 36;
        const plotW = w - padL - padR;
        const plotH = h - padT - padB;
        const sigs = res.sigmas;
        const maxS = Math.max(1, ...sigs) * 1.18;
        const totalEnergy = sigs.reduce((acc, s) => acc + s * s, 0) || 1;

        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(padL, padT);
        ctx.lineTo(padL, h - padB);
        ctx.lineTo(w - padR, h - padB);
        ctx.stroke();

        const colors = ['#1d4ed8', '#0891b2', '#6d28d9'];
        const slot = plotW / sigs.length;
        const bw = Math.min(64, slot * 0.45);
        sigs.forEach((s, i) => {
          const bh = (s / maxS) * plotH;
          const x = padL + i * slot + (slot - bw) / 2;
          const y = h - padB - bh;
          ctx.fillStyle = colors[i % colors.length];
          ctx.fillRect(x, y, bw, bh);

          const pct = Math.round(((s * s) / totalEnergy) * 100);
          ctx.fillStyle = '#0f172a';
          ctx.font = '700 12px "Segoe UI", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('σ' + (i + 1) + ' = ' + MR.fmt(s, 2) + ' (' + pct + '%)', x + bw / 2, Math.max(padT + 10, y - 8));
          ctx.fillStyle = '#475569';
          ctx.fillText('Trục suy biến ' + (i + 1), x + bw / 2, h - 14);
        });

        ctx.textAlign = 'left';
        ctx.fillStyle = '#475569';
        ctx.font = '600 11px "Segoe UI", sans-serif';
        ctx.fillText('Phổ giá trị suy biến σᵢ và tỷ lệ năng lượng σᵢ² / ∑σₖ²', padL, 20);
      }
    }

    paint();
  }

  /* =====================================================================
     VIEW 3C: TOOL 3 — SYMMETRIC, PD, CHOLESKY & NORMS (#/tools/symmetric)
     ===================================================================== */
  function renderSymmetricTool(presetParam) {
    breadcrumbEl.innerHTML = 'MathHelp / Công cụ / <strong>Đối xứng, Cholesky &amp; Chuẩn</strong>';

    let n = 2;
    let matA = [[1, 2], [2, 6]];

    if (presetParam === 'ch10_ex1') {
      n = 2; matA = [[1, 2], [4, 10]];
    } else if (presetParam === 'ch10_spd') {
      n = 2; matA = [[1, 2], [2, 6]];
    }

    function paint() {
      appContent.innerHTML =
        toolTabsHTML('symmetric') +
        '<div class="card" style="margin-bottom:1.1rem;">' +
        '<h1 style="font-size:1.45rem; margin:0 0 0.25rem;">Công cụ Ma trận đối xứng, Xác định dương, Cholesky &amp; Chuẩn</h1>' +
        '<p style="margin:0; font-size:0.9rem; color:var(--text-muted);">Phạm vi hỗ trợ: ma trận vuông thực cỡ 2×2 và 3×3. Kiểm tra 3 tiêu chuẩn xác định dương (Bài 10), phân tích Cholesky A = LLᵀ và tính 5 chuẩn ma trận thường dùng.</p>' +
        '</div>' +

        '<div class="tool-grid">' +
        '<div class="card">' +
        '<h2 style="font-size:1.05rem; margin-bottom:0.65rem;">1. Nhập ma trận vuông A</h2>' +
        '<div style="display:flex; flex-wrap:wrap; gap:0.6rem; margin-bottom:0.85rem; align-items:center;">' +
        '<label style="font-size:0.86rem; font-weight:700;">Cấp n: <select id="sym-n" class="select" style="padding:0.3rem 0.5rem;">' +
        [2, 3].map((v) => '<option value="' + v + '"' + (v === n ? ' selected' : '') + '>' + v + ' × ' + v + '</option>').join('') +
        '</select></label>' +
        '<button type="button" id="btn-symmetrize" class="btn btn-secondary btn-sm">Đối xứng hóa (A+Aᵀ)/2</button>' +
        '</div>' +

        '<div style="display:flex; flex-wrap:wrap; gap:0.4rem; margin-bottom:0.85rem;">' +
        '<button type="button" class="btn btn-secondary btn-sm" data-symp="spd2">Bài 10: [[1,2],[2,6]]</button>' +
        '<button type="button" class="btn btn-secondary btn-sm" data-symp="ex1">VD 1: [[1,2],[4,10]]</button>' +
        '<button type="button" class="btn btn-secondary btn-sm" data-symp="ex2">VD 2: [[1,2],[4,9]] (Bán XĐD)</button>' +
        '<button type="button" class="btn btn-secondary btn-sm" data-symp="indef">Không XĐ dấu [[2,3],[3,1]]</button>' +
        '<button type="button" class="btn btn-secondary btn-sm" data-symp="spd3">3×3 XĐD (Cholesky)</button>' +
        '</div>' +

        '<div style="margin-bottom:0.9rem;">' +
        '<div id="sym-grid-a" class="matrix-input-grid" style="grid-template-columns:repeat(' + n + ', 72px);"></div>' +
        '</div>' +

        '<div id="sym-error" role="alert"></div>' +
        '<button type="button" id="btn-run-sym" class="btn btn-primary" style="width:100%;">Kiểm tra XĐD, Cholesky &amp; Tính chuẩn</button>' +
        '</div>' +

        '<div class="card">' +
        '<h2 style="font-size:1.05rem; margin-bottom:0.7rem;">2. Đường đồng mức xᵀAx = 1 &amp; Kết quả phân tích</h2>' +
        '<div class="tool-canvas-box"><canvas id="sym-canvas" role="img" aria-label="Đồ thị đường đồng mức dạng toàn phương hoặc biểu đồ chuẩn ma trận"></canvas></div>' +
        '<div id="sym-output" aria-live="polite"></div>' +
        '</div>' +
        '</div>';

      const gridA = document.getElementById('sym-grid-a');
      gridA.innerHTML = '';
      for (let i = 0; i < n; i++) {
        for (let j = 0; j < n; j++) {
          const val = matA[i] && matA[i][j] !== undefined ? matA[i][j] : (i === j ? 2 : 0);
          gridA.innerHTML +=
            '<input class="mat-cell-input" style="width:72px;" type="text" inputmode="decimal" data-sym-cell="' + i + ',' + j + '" aria-label="A hàng ' + (i + 1) + ' cột ' + (j + 1) + '" value="' + val + '">';
        }
      }

      document.getElementById('sym-n').addEventListener('change', (e) => {
        n = Number(e.target.value);
        matA = Array.from({ length: n }, (_, i) =>
          Array.from({ length: n }, (_, j) => (matA[i] && matA[i][j] !== undefined ? matA[i][j] : i === j ? 3 : i + j === 1 ? 1 : 0))
        );
        paint();
      });

      appContent.querySelectorAll('[data-symp]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const k = btn.dataset.symp;
          if (k === 'spd2') { n = 2; matA = [[1, 2], [2, 6]]; }
          else if (k === 'ex1') { n = 2; matA = [[1, 2], [4, 10]]; }
          else if (k === 'ex2') { n = 2; matA = [[1, 2], [4, 9]]; }
          else if (k === 'indef') { n = 2; matA = [[2, 3], [3, 1]]; }
          else if (k === 'spd3') { n = 3; matA = [[4, 2, 2], [2, 5, 3], [2, 3, 6]]; }
          paint();
        });
      });

      document.getElementById('btn-symmetrize').addEventListener('click', () => {
        const A = ME.zeros(n, n);
        let ok = true;
        appContent.querySelectorAll('[data-sym-cell]').forEach((inp) => {
          const [r, c] = inp.dataset.symCell.split(',').map(Number);
          const p = parseNumberCell(inp.value);
          if (!p.ok) ok = false;
          else A[r][c] = p.value;
        });
        if (!ok) return;
        matA = Array.from({ length: n }, (_, i) =>
          Array.from({ length: n }, (_, j) => Number((0.5 * (A[i][j] + A[j][i])).toFixed(4)))
        );
        paint();
      });

      function computeSym() {
        const errBox = document.getElementById('sym-error');
        const outBox = document.getElementById('sym-output');
        errBox.innerHTML = '';

        const A = ME.zeros(n, n);
        let bad = false;
        appContent.querySelectorAll('[data-sym-cell]').forEach((inp) => {
          inp.classList.remove('is-invalid');
          const [r, c] = inp.dataset.symCell.split(',').map(Number);
          const p = parseNumberCell(inp.value);
          if (!p.ok) { inp.classList.add('is-invalid'); bad = true; }
          else A[r][c] = p.value;
        });

        if (bad) {
          errBox.innerHTML = '<div class="callout callout-err" style="margin-bottom:0.75rem;">Có phần tử trống, không phải số hoặc vượt quá ±10⁶.</div>';
          return;
        }

        matA = A;
        const res = ME.analyzeSymmetricAndDefinite(A);
        drawSymCanvas(document.getElementById('sym-canvas'), res);

        const qfTerms = [];
        for (let i = 0; i < n; i++) {
          const c = res.As[i][i];
          if (Math.abs(c) > 1e-9) qfTerms.push((c >= 0 && qfTerms.length ? '+ ' : c < 0 ? '− ' : '') + MR.fmt(Math.abs(c), 3) + 'x' + (i + 1) + '²');
        }
        for (let i = 0; i < n; i++) {
          for (let j = i + 1; j < n; j++) {
            const c = 2 * res.As[i][j];
            if (Math.abs(c) > 1e-9) qfTerms.push((c >= 0 && qfTerms.length ? '+ ' : c < 0 ? '− ' : '') + MR.fmt(Math.abs(c), 3) + 'x' + (i + 1) + 'x' + (j + 1));
          }
        }
        const qfStr = qfTerms.length ? qfTerms.join(' ') : '0';

        const calloutCls =
          res.classCode === 'PD' ? 'callout-ok' : res.classCode === 'PSD' ? 'callout-info' : 'callout-warn';

        const symWarning = !res.isSymmetric
          ? '<div class="callout callout-warn">' +
            '<div class="callout-title">Ma trận A KHÔNG đối xứng (max|aᵢⱼ − aⱼᵢ| = ' + MR.fmt(res.maxAsym, 3) + ')</div>' +
            'Dạng toàn phương xᵀAx = xᵀA_sx dùng phần đối xứng A_s = (A + Aᵀ)/2. Các tiêu chuẩn GTR/định thức con chính bên dưới được đánh giá trên A_s; Cholesky A = LLᵀ chỉ áp dụng khi A đối xứng.' +
            '</div>'
          : '';

        const cholHTML = res.cholesky
          ? '<div class="result-block"><h3>Phân tích Cholesky A = LLᵀ &amp; A = L₁DL₁ᵀ (Slide 36, Bài 10)</h3>' +
            '<div class="math-scroll"><div class="math-eq">L = ' + MR.matrixHTML(res.cholesky.L) + ' &nbsp;,&nbsp; L₁ = ' + MR.matrixHTML(res.cholesky.L1) + ' &nbsp;,&nbsp; D = ' + MR.matrixHTML(res.cholesky.D) + '</div></div>' +
            '<p style="font-size:0.82rem; color:var(--emerald); margin:0.45rem 0 0;">Sai số kiểm chứng ||A − LLᵀ||_F = ' + res.cholesky.checkErr.toExponential(2) + '.</p>' +
            '</div>'
          : '<div class="result-block"><h3>Phân tích Cholesky A = LLᵀ</h3><p style="margin:0; font-size:0.88rem; color:var(--text-muted);">Không áp dụng Cholesky vì ma trận hiện tại ' +
            (!res.isSymmetric ? 'chưa đối xứng (hãy thử bấm nút “Đối xứng hóa”).' : 'không xác định dương.') +
            '</p></div>';

        outBox.innerHTML =
          '<div class="callout ' + calloutCls + '">' +
          '<div class="callout-title">Kết luận: ' + MR.escapeHTML(res.classification) + '</div>' +
          '<div>Dạng toàn phương: <span class="math-mono">xᵀAx = ' + qfStr + '</span></div>' +
          '</div>' +
          symWarning +
          '<div class="result-block"><h3>Ba tiêu chuẩn tương đương trên ma trận đối xứng ' + (res.isSymmetric ? 'A' : 'A_s') + '</h3>' +
          '<ul class="step-list" style="font-size:0.88rem;">' +
          '<li><strong>Giá trị riêng thực:</strong> <span class="math-mono">' + res.eigenvalues.map((v, i) => 'λ' + (i + 1) + ' = ' + MR.fmt(v, 4)).join(', ') + '</span></li>' +
          '<li><strong>Định thức con chính:</strong> <span class="math-mono">' + res.minors.map((v, i) => 'Δ' + (i + 1) + ' = ' + MR.fmt(v, 4)).join(', ') + '</span></li>' +
          '<li><strong>Trụ khử Gauss (không hoán vị):</strong> <span class="math-mono">' +
          res.gaussPivots.map((v) => MR.fmt(v, 4)).join(', ') +
          (res.noSwapFailed ? ' (dừng do gặp trụ 0)' : '') +
          '</span></li>' +
          '</ul>' +
          '</div>' +
          cholHTML +
          '<div class="result-block"><h3>5 Chuẩn ma trận của A (Slide 61–66, Bài 10)</h3>' +
          '<div class="kv-grid">' +
          '<div class="kv-item"><span>Chuẩn cột ||A||₁</span><strong>' + MR.fmt(res.norms.norm1, 4) + '</strong></div>' +
          '<div class="kv-item"><span>Chuẩn hàng ||A||∞</span><strong>' + MR.fmt(res.norms.normInf, 4) + '</strong></div>' +
          '<div class="kv-item"><span>Chuẩn phổ ||A||₂ = σ_max</span><strong>' + MR.fmt(res.norms.norm2, 4) + '</strong></div>' +
          '<div class="kv-item"><span>Chuẩn Frobenius ||A||_F</span><strong>' + MR.fmt(res.norms.normF, 4) + '</strong></div>' +
          '<div class="kv-item" style="grid-column:1/-1;"><span>Chuẩn (2,1) ||A||₂,₁ = ∑||cⱼ||₂</span><strong>' + MR.fmt(res.norms.norm21, 4) + ' · Kiểm chứng ||A||₂ ≤ ||A||_F: ' + (res.norms.norm2 <= res.norms.normF + 1e-8 ? 'Đúng ✓' : '—') + '</strong></div>' +
          '</div>' +
          '</div>';
      }

      document.getElementById('btn-run-sym').addEventListener('click', computeSym);
      computeSym();
    }

    function drawSymCanvas(canvas, res) {
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 10) return;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const w = rect.width;
      const h = rect.height;

      ctx.fillStyle = '#fbfdff';
      ctx.fillRect(0, 0, w, h);

      if (res.n === 2 && res.classCode === 'PD') {
        // Draw exact ellipse x^T A_s x = 1 via spectral decomposition Q Lambda Q^T
        const l1 = res.eigenvalues[0];
        const l2 = res.eigenvalues[1];
        const r1 = 1 / Math.sqrt(l1);
        const r2 = 1 / Math.sqrt(l2);
        const maxR = Math.max(r1, r2, 1) * 1.4;
        const cx = w / 2;
        const cy = h / 2;
        const scale = Math.min(w, h) / (2 * maxR);
        const toX = (x) => cx + x * scale;
        const toY = (y) => cy - y * scale;

        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(0, cy); ctx.lineTo(w, cy);
        ctx.moveTo(cx, 0); ctx.lineTo(cx, h);
        ctx.stroke();

        const q1 = res.eigenvectors[0];
        const q2 = res.eigenvectors[1];

        ctx.fillStyle = 'rgba(4, 120, 87, 0.1)';
        ctx.strokeStyle = '#047857';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        for (let i = 0; i <= 120; i++) {
          const t = (i / 120) * Math.PI * 2;
          const vx = r1 * Math.cos(t) * q1[0] + r2 * Math.sin(t) * q2[0];
          const vy = r1 * Math.cos(t) * q1[1] + r2 * Math.sin(t) * q2[1];
          if (i === 0) ctx.moveTo(toX(vx), toY(vy));
          else ctx.lineTo(toX(vx), toY(vy));
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        drawVec2D(ctx, cx, cy, toX(q1[0] * r1), toY(q1[1] * r1), '#1d4ed8', 'q₁');
        drawVec2D(ctx, cx, cy, toX(q2[0] * r2), toY(q2[1] * r2), '#be123c', 'q₂');

        ctx.fillStyle = '#475569';
        ctx.font = '600 11px "Segoe UI", sans-serif';
        ctx.fillText('Elip xᵀAx = 1 (Ứng dụng 2, Bài 10): bán trục 1/√λ₁, 1/√λ₂ dọc vector riêng q₁, q₂', 12, 18);
      } else {
        // Bar chart comparing the 5 matrix norms
        const items = [
          { label: '||A||₁', val: res.norms.norm1, color: '#1d4ed8' },
          { label: '||A||∞', val: res.norms.normInf, color: '#0891b2' },
          { label: '||A||₂', val: res.norms.norm2, color: '#047857' },
          { label: '||A||_F', val: res.norms.normF, color: '#6d28d9' },
          { label: '||A||₂,₁', val: res.norms.norm21, color: '#b45309' }
        ];
        const padL = 34;
        const padR = 20;
        const padT = 36;
        const padB = 34;
        const plotW = w - padL - padR;
        const plotH = h - padT - padB;
        const maxV = Math.max(1, ...items.map((x) => x.val)) * 1.18;
        const slot = plotW / items.length;
        const bw = Math.min(48, slot * 0.55);

        ctx.strokeStyle = '#94a3b8';
        ctx.beginPath();
        ctx.moveTo(padL, h - padB);
        ctx.lineTo(w - padR, h - padB);
        ctx.stroke();

        items.forEach((it, idx) => {
          const bh = (it.val / maxV) * plotH;
          const x = padL + idx * slot + (slot - bw) / 2;
          const y = h - padB - bh;
          ctx.fillStyle = it.color;
          ctx.fillRect(x, y, bw, bh);
          ctx.fillStyle = '#0f172a';
          ctx.font = '700 11px "Segoe UI", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(MR.fmt(it.val, 2), x + bw / 2, Math.max(padT + 8, y - 6));
          ctx.fillStyle = '#475569';
          ctx.fillText(it.label, x + bw / 2, h - 12);
        });

        ctx.textAlign = 'left';
        ctx.fillStyle = '#475569';
        ctx.font = '600 11px "Segoe UI", sans-serif';
        ctx.fillText('So sánh 5 chuẩn ma trận của A (' + res.classification + ')', padL, 20);
      }
    }

    paint();
  }

  function drawVec2D(ctx, x0, y0, x1, y1, color, label) {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const len = Math.hypot(dx, dy);
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 2.6;
    if (len < 3) {
      ctx.beginPath();
      ctx.arc(x0, y0, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }
    const ang = Math.atan2(dy, dx);
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1 - Math.cos(ang) * 7, y1 - Math.sin(ang) * 7);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x1 - 9 * Math.cos(ang - Math.PI / 6), y1 - 9 * Math.sin(ang - Math.PI / 6));
    ctx.lineTo(x1 - 9 * Math.cos(ang + Math.PI / 6), y1 - 9 * Math.sin(ang + Math.PI / 6));
    ctx.closePath();
    ctx.fill();

    if (label) {
      ctx.font = '700 12px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, x1 + Math.cos(ang) * 14, y1 + Math.sin(ang) * 14);
    }
    ctx.restore();
  }

  /* =====================================================================
     VIEW 4: PRACTICE & QUIZ ENGINE (#/practice)
     ===================================================================== */
  let quizFilterLesson = 'all';
  let quizRenderList = QUIZZES.slice();
  let quizShuffledOptions = {};

  function prepareQuizList(shouldShuffle) {
    const base = QUIZZES.filter((q) => quizFilterLesson === 'all' || String(q.lessonId) === String(quizFilterLesson));
    quizRenderList = shouldShuffle ? shuffleArray(base) : base.slice();
    quizShuffledOptions = {};
    quizRenderList.forEach((q) => {
      if (q.type === 'mcq') {
        quizShuffledOptions[q.id] = shouldShuffle ? shuffleArray(q.options) : q.options.slice();
      }
    });
  }

  function renderPractice(lessonParam) {
    if (lessonParam && ['9', '10', '11', '13'].includes(String(lessonParam))) {
      quizFilterLesson = String(lessonParam);
    }
    prepareQuizList(false);
    paintPracticeView();
  }

  function paintPracticeView() {
    breadcrumbEl.innerHTML = 'MathHelp / <strong>Bài tập &amp; Tự kiểm tra</strong>';
    const sum = Store.getSummary(LESSONS.length, CORE_IDS, QUIZZES.length);
    const savedResults = Store.getState().quizResults;

    const cardsHTML = quizRenderList
      .map((q, idx) => {
        const solvedBefore = savedResults[q.id] && savedResults[q.id].correct;
        const bodyHTML =
          q.type === 'mcq'
            ? '<div class="quiz-options" role="radiogroup" aria-label="Phương án câu ' + (idx + 1) + '">' +
              (quizShuffledOptions[q.id] || q.options)
                .map(
                  (opt, oi) =>
                    '<label class="quiz-opt">' +
                    '<input type="radio" name="qz-' + q.id + '" value="' + opt.id + '">' +
                    '<span><strong>' + String.fromCharCode(65 + oi) + '.</strong> ' + MR.escapeHTML(opt.text) + '</span>' +
                    '</label>'
                )
                .join('') +
              '</div>'
            : '<div style="display:flex; flex-wrap:wrap; align-items:center; gap:0.65rem; margin:0.85rem 0;">' +
              '<label for="qzin-' + q.id + '" style="font-weight:700;">Kết quả:</label>' +
              '<input id="qzin-' + q.id + '" class="input" style="width:160px; font-family:var(--font-mono); font-weight:700;" type="text" inputmode="decimal" placeholder="' + MR.escapeHTML(q.unitHint || 'Nhập số') + '">' +
              '</div>';

        return (
          '<article class="card quiz-item-card" data-qcard="' + q.id + '">' +
          '<div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:0.5rem; margin-bottom:0.6rem;">' +
          '<div style="display:flex; gap:0.4rem; align-items:center;">' +
          '<span class="pill pill-primary">Bài ' + q.lessonId + '</span>' +
          '<span class="pill pill-muted">' + (q.type === 'mcq' ? 'Trắc nghiệm' : 'Nhập số') + '</span>' +
          '</div>' +
          (solvedBefore ? '<span class="pill pill-emerald">✓ Đã làm đúng</span>' : '') +
          '</div>' +
          '<h3 style="margin-bottom:0.45rem;">Câu ' + (idx + 1) + ': ' + MR.escapeHTML(q.title) + '</h3>' +
          '<div class="math-scroll" style="font-size:0.97rem;">' + q.questionHTML + '</div>' +
          bodyHTML +
          '<div class="quiz-actions-row">' +
          '<button type="button" class="btn btn-primary btn-sm" data-qz-check="' + q.id + '">Kiểm tra đáp án</button>' +
          '<button type="button" class="btn btn-secondary btn-sm" data-qz-hint="' + q.id + '">Xem gợi ý</button>' +
          '<button type="button" class="btn btn-secondary btn-sm" data-qz-retry="' + q.id + '">Thử lại</button>' +
          '<a class="btn btn-secondary btn-sm" style="margin-left:auto;" href="#/lesson/' + q.lessonId + '">Ôn lại Bài ' + q.lessonId + '</a>' +
          '</div>' +
          '<div id="qzhint-' + q.id + '" class="hint-box" hidden><strong>Gợi ý từng bước:</strong> ' + MR.escapeHTML(q.hint) + '</div>' +
          '<div id="qzfb-' + q.id + '" role="status" aria-live="polite" style="margin-top:0.75rem;"></div>' +
          '</article>'
        );
      })
      .join('');

    appContent.innerHTML =
      '<div class="card" style="margin-bottom:1.15rem;">' +
      '<div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:0.75rem;">' +
      '<div>' +
      '<h1 style="font-size:1.5rem; margin:0 0 0.25rem;">Bài tập luyện tập theo chủ đề</h1>' +
      '<p style="margin:0; font-size:0.9rem; color:var(--text-muted);">Gồm câu hỏi trắc nghiệm và nhập số cho Bài 9, 10, 11, 13. Kết quả được lưu cục bộ bằng localStorage trên trình duyệt này.</p>' +
      '</div>' +
      '<span class="pill pill-emerald" style="font-size:0.88rem; padding:0.4rem 0.85rem;">Đã làm đúng: ' + sum.quizSolved + ' / ' + sum.totalQuizzes + ' câu</span>' +
      '</div>' +
      '</div>' +

      '<div class="quiz-controls">' +
      '<div style="display:flex; flex-wrap:wrap; gap:0.4rem;" role="group" aria-label="Lọc câu hỏi theo bài">' +
      [
        { k: 'all', label: 'Tất cả (16)' },
        { k: '9', label: 'Bài 9 (4)' },
        { k: '10', label: 'Bài 10 (4)' },
        { k: '11', label: 'Bài 11 (4)' },
        { k: '13', label: 'Bài 13 (4)' }
      ]
        .map(
          (f) =>
            '<button type="button" class="btn btn-sm ' +
            (quizFilterLesson === f.k ? 'btn-primary' : 'btn-secondary') +
            '" data-qz-filter="' + f.k + '">' + f.label + '</button>'
        )
        .join('') +
      '</div>' +
      '<button type="button" id="btn-shuffle-quiz" class="btn btn-secondary btn-sm">🔀 Trộn câu hỏi &amp; phương án</button>' +
      '</div>' +

      cardsHTML;

    // Bind filter buttons
    appContent.querySelectorAll('[data-qz-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        quizFilterLesson = btn.dataset.qzFilter;
        prepareQuizList(false);
        paintPracticeView();
      });
    });

    document.getElementById('btn-shuffle-quiz').addEventListener('click', () => {
      prepareQuizList(true);
      paintPracticeView();
    });

    // Bind per-question actions
    quizRenderList.forEach((q) => {
      const checkBtn = appContent.querySelector('[data-qz-check="' + q.id + '"]');
      const hintBtn = appContent.querySelector('[data-qz-hint="' + q.id + '"]');
      const retryBtn = appContent.querySelector('[data-qz-retry="' + q.id + '"]');
      const hintBox = document.getElementById('qzhint-' + q.id);
      const fbBox = document.getElementById('qzfb-' + q.id);

      hintBtn.addEventListener('click', () => {
        hintBox.hidden = !hintBox.hidden;
        hintBtn.textContent = hintBox.hidden ? 'Xem gợi ý' : 'Ẩn gợi ý';
      });

      retryBtn.addEventListener('click', () => {
        fbBox.innerHTML = '';
        if (q.type === 'mcq') {
          appContent.querySelectorAll('input[name="qz-' + q.id + '"]').forEach((r) => {
            r.checked = false;
          });
        } else {
          const inp = document.getElementById('qzin-' + q.id);
          if (inp) {
            inp.value = '';
            inp.classList.remove('is-invalid');
            inp.focus();
          }
        }
      });

      checkBtn.addEventListener('click', () => {
        let isCorrect = false;
        if (q.type === 'mcq') {
          const picked = appContent.querySelector('input[name="qz-' + q.id + '"]:checked');
          if (!picked) {
            fbBox.innerHTML = '<div class="callout callout-warn" style="margin:0;">Hãy chọn một phương án trước khi kiểm tra.</div>';
            return;
          }
          const matchedOpt = q.options.find((o) => o.id === picked.value);
          isCorrect = Boolean(matchedOpt && matchedOpt.correct);
        } else {
          const inp = document.getElementById('qzin-' + q.id);
          inp.classList.remove('is-invalid');
          const parsed = parseNumberCell(inp.value);
          if (!parsed.ok) {
            inp.classList.add('is-invalid');
            fbBox.innerHTML = '<div class="callout callout-warn" style="margin:0;">Vui lòng nhập một giá trị số hợp lệ trước khi kiểm tra.</div>';
            return;
          }
          isCorrect = Math.abs(parsed.value - q.answer) <= (q.tolerance || 1e-3);
        }

        Store.recordQuizResult(q.id, isCorrect);
        renderSidebar();

        if (isCorrect) {
          fbBox.innerHTML =
            '<div class="callout callout-ok" style="margin:0;"><strong>Chính xác!</strong> ' + q.solutionHTML + '</div>';
        } else {
          fbBox.innerHTML =
            '<div class="callout callout-err" style="margin:0;"><strong>Chưa chính xác.</strong> Hướng dẫn từng bước: ' + q.solutionHTML + '</div>';
        }
      });
    });
  }

  /* =====================================================================
     ROUTER & EVENTS
     ===================================================================== */
  function routeApp() {
    closeMobileSidebar();
    const { path, segments, params } = parseRoute();

    if (segments[0] === 'lesson' && segments[1]) {
      renderLessonDetail(Number(segments[1]));
    } else if (segments[0] === 'tools') {
      const tool = segments[1] || 'projection';
      if (tool === 'svd') renderSvdTool(params.get('preset'));
      else if (tool === 'symmetric') renderSymmetricTool(params.get('preset'));
      else renderProjectionTool(params.get('preset'));
    } else if (segments[0] === 'practice') {
      renderPractice(params.get('lesson'));
    } else {
      renderOverview();
    }

    renderSidebar();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  // Mobile sidebar toggles
  menuBtn.addEventListener('click', () => {
    if (sidebarEl.classList.contains('open')) closeMobileSidebar();
    else openMobileSidebar();
  });
  document.getElementById('btn-sidebar-close').addEventListener('click', closeMobileSidebar);
  overlayEl.addEventListener('click', closeMobileSidebar);
  window.addEventListener('resize', () => {
    if (window.innerWidth > 900) closeMobileSidebar();
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeMobileSidebar();
      closeRoleModal();
    }
  });

  // Global search box filters overview live
  searchInput.addEventListener('input', () => {
    currentSearchQuery = searchInput.value;
    if (parseRoute().path !== '/overview') {
      window.location.hash = '#/overview';
    } else {
      renderOverview();
    }
  });

  // Role modal
  const roleModal = document.getElementById('app-role-modal');
  function closeRoleModal() { roleModal.hidden = true; }
  document.getElementById('btn-app-role-modal').addEventListener('click', () => {
    roleModal.hidden = false;
  });
  document.getElementById('btn-app-role-close').addEventListener('click', closeRoleModal);
  document.getElementById('btn-app-role-close-2').addEventListener('click', closeRoleModal);
  roleModal.addEventListener('click', (e) => {
    if (e.target === roleModal) closeRoleModal();
  });

  document.querySelectorAll('[data-app-role]').forEach((btn) => {
    btn.addEventListener('click', () => {
      Store.setRole(btn.dataset.appRole);
      closeRoleModal();
      routeApp();
    });
  });

  window.addEventListener('hashchange', routeApp);
  routeApp();
})();
