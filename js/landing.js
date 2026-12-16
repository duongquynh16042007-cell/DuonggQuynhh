/* ==========================================================================
   MathHelp — Public Landing Page Logic (index.html)
   Hero Interactive Canvas (Projection, 2x2 SVD & Live 3D Orbit),
   Dedicated 3D Interactive Studio, Roadmap Filter, Role Modal & Feedback Form
   ========================================================================== */
(function () {
  'use strict';

  const ME = window.MathEngine;
  const MR = window.MathRender;
  const Store = window.MathHelpStorage;
  const FX = window.MathHelpFX;
  const M3D = window.MathHelp3D;
  const LESSONS = window.MATHHELP_LESSONS || [];
  const QUIZZES = window.MATHHELP_QUIZZES || [];

  /* -------------------- 1. Mobile Navigation -------------------- */
  const navToggle = document.getElementById('nav-toggle');
  const navLinks = document.getElementById('nav-links');
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const open = navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(open));
    });
    navLinks.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => {
        navLinks.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* -------------------- 2. Hero Interactive Canvas + 3D Tab -------------------- */
  const heroCanvas = document.getElementById('hero-canvas');
  const hero3dCanvas = document.getElementById('hero-3d-canvas');
  const ctx = heroCanvas ? heroCanvas.getContext('2d') : null;
  const readoutEl = document.getElementById('hero-readout');
  const legendEl = document.getElementById('hero-legend');
  const toolLinkEl = document.getElementById('hero-tool-link');
  const hintEl = document.getElementById('hero-preview-hint');
  const controlsProj = document.getElementById('controls-proj');
  const controlsSvd = document.getElementById('controls-svd');
  const controls3d = document.getElementById('controls-3d');

  const bxSlider = document.getElementById('hp-bx');
  const bySlider = document.getElementById('hp-by');
  const angleSlider = document.getElementById('hp-angle');
  const bxVal = document.getElementById('hp-bx-val');
  const byVal = document.getElementById('hp-by-val');
  const angleVal = document.getElementById('hp-angle-val');

  const SVD_PRESETS = {
    shear: { A: [[1.4, 0.8], [0, 1]], name: 'Trượt + giãn' },
    spd: { A: [[2.0, 0.8], [0.8, 1.2]], name: 'Đối xứng xác định dương' },
    rank1: { A: [[1.2, 0.9], [1.6, 1.2]], name: 'Hạng 1 (suy biến)' },
    rot: { A: [[1.414, -0.707], [1.414, 0.707]], name: 'Quay 45° + giãn không đều' }
  };

  let previewMode = 'projection';
  let projState = { bx: 2.5, by: 3.0, angleDeg: 25 };
  let svdPresetKey = 'shear';
  let hero3dScene = 'projection3d';
  let hero3dInstance = null;
  let isDraggingB = false;

  function drawArrow(c, x0, y0, x1, y1, color, width, label) {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const len = Math.hypot(dx, dy);
    c.save();
    c.strokeStyle = color;
    c.fillStyle = color;
    c.lineWidth = width;
    if (len < 3) {
      c.beginPath();
      c.arc(x0, y0, 4, 0, Math.PI * 2);
      c.fill();
      c.restore();
      return;
    }
    const ang = Math.atan2(dy, dx);
    const head = 10;
    c.beginPath();
    c.moveTo(x0, y0);
    c.lineTo(x1 - Math.cos(ang) * 7, y1 - Math.sin(ang) * 7);
    c.stroke();

    c.beginPath();
    c.moveTo(x1, y1);
    c.lineTo(x1 - head * Math.cos(ang - Math.PI / 6), y1 - head * Math.sin(ang - Math.PI / 6));
    c.lineTo(x1 - head * Math.cos(ang + Math.PI / 6), y1 - head * Math.sin(ang + Math.PI / 6));
    c.closePath();
    c.fill();

    if (label) {
      c.font = '700 12px "Segoe UI", system-ui, sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(label, x1 + Math.cos(ang) * 14, y1 + Math.sin(ang) * 14);
    }
    c.restore();
  }

  function getCanvasMetrics() {
    const rect = heroCanvas.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;
    const scale = Math.min(w, h) / 8.2;
    return { w, h, cx: w / 2, cy: h / 2, scale };
  }

  function syncHero3DMeta() {
    if (hero3dScene === 'svd3d') {
      legendEl.innerHTML =
        '<span><i class="legend-dot" style="background:#22d3ee;"></i>Trục σ₁u₁</span>' +
        '<span><i class="legend-dot" style="background:#fbbf24;"></i>Trục σ₂u₂</span>' +
        '<span><i class="legend-dot" style="background:#c084fc;"></i>Trục σ₃u₃</span>';
      toolLinkEl.href = 'app.html#/tools/svd';
      toolLinkEl.textContent = 'Mở công cụ SVD & A⁺ →';
    } else if (hero3dScene === 'quadratic3d') {
      legendEl.innerHTML =
        '<span><i class="legend-dot" style="background:#34d399;"></i>Mặt toàn phương z = xᵀAx</span>' +
        '<span><i class="legend-dot" style="background:#fbbf24;"></i>Điểm dừng O(0,0)</span>';
      toolLinkEl.href = 'app.html#/tools/symmetric';
      toolLinkEl.textContent = 'Mở công cụ Đối xứng →';
    } else {
      legendEl.innerHTML =
        '<span><i class="legend-dot" style="background:#fbbf24;"></i>Vector b ∈ ℝ³</span>' +
        '<span><i class="legend-dot" style="background:#22d3ee;"></i>Hình chiếu p ∈ C(A)</span>' +
        '<span><i class="legend-dot" style="background:#fb7185;"></i>Sai số e ⊥ C(A)</span>';
      toolLinkEl.href = 'app.html#/tools/projection';
      toolLinkEl.textContent = 'Mở công cụ Phép chiếu →';
    }
  }

  function renderHeroCanvas() {
    if (previewMode === 'model3d') {
      if (heroCanvas) heroCanvas.hidden = true;
      if (hero3dCanvas) hero3dCanvas.hidden = false;
      if (hintEl) hintEl.textContent = 'Kéo xoay 360° trên mô hình 3D';
      if (!hero3dInstance && M3D && hero3dCanvas) {
        hero3dInstance = M3D.mount(hero3dCanvas, {
          scene: hero3dScene,
          autoRotate: true,
          interactive: true,
          onStats: (html) => {
            if (previewMode === 'model3d' && readoutEl) readoutEl.innerHTML = html;
          }
        });
      } else if (hero3dInstance) {
        hero3dInstance.setScene(hero3dScene);
      }
      syncHero3DMeta();
      return;
    }

    if (heroCanvas) heroCanvas.hidden = false;
    if (hero3dCanvas) hero3dCanvas.hidden = true;
    if (hintEl) {
      hintEl.textContent = previewMode === 'projection' ? 'Kéo điểm b hoặc thanh trượt' : 'Chọn ma trận mẫu 2×2';
    }

    if (!heroCanvas || !ctx) return;
    const rect = heroCanvas.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;

    const dpr = window.devicePixelRatio || 1;
    const tw = Math.round(rect.width * dpr);
    const th = Math.round(rect.height * dpr);
    if (heroCanvas.width !== tw || heroCanvas.height !== th) {
      heroCanvas.width = tw;
      heroCanvas.height = th;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const { w, h, cx, cy, scale } = getCanvasMetrics();
    const toX = (x) => cx + x * scale;
    const toY = (y) => cy - y * scale;
    const isDark = document.documentElement.dataset.theme === 'dark';

    ctx.fillStyle = isDark ? '#0f1012' : '#f9f7f2';
    ctx.fillRect(0, 0, w, h);

    // Subtle warm drafting grid
    ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(180, 170, 155, 0.34)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = -8; i <= 8; i++) {
      ctx.moveTo(toX(i), 0);
      ctx.lineTo(toX(i), h);
      ctx.moveTo(0, toY(i));
      ctx.lineTo(w, toY(i));
    }
    ctx.stroke();

    // Axes
    ctx.strokeStyle = isDark ? '#5a5c64' : '#a5a19a';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(0, cy);
    ctx.lineTo(w, cy);
    ctx.moveTo(cx, 0);
    ctx.lineTo(cx, h);
    ctx.stroke();

    if (previewMode === 'projection') {
      const rad = (projState.angleDeg * Math.PI) / 180;
      const ax = Math.cos(rad);
      const ay = Math.sin(rad);
      const bx = projState.bx;
      const by = projState.by;
      const xHat = ax * bx + ay * by;
      const px = xHat * ax;
      const py = xHat * ay;
      const ex = bx - px;
      const ey = by - py;
      const eNorm = Math.hypot(ex, ey);

      ctx.save();
      ctx.strokeStyle = isDark ? 'rgba(52, 211, 153, 0.45)' : 'rgba(4, 120, 87, 0.35)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(toX(-ax * 8), toY(-ay * 8));
      ctx.lineTo(toX(ax * 8), toY(ay * 8));
      ctx.stroke();
      ctx.restore();

      if (eNorm > 0.25) {
        const s = 0.28;
        const ux = ax * (xHat >= 0 ? -1 : 1);
        const uy = ay * (xHat >= 0 ? -1 : 1);
        const vx = ex / eNorm;
        const vy = ey / eNorm;
        ctx.save();
        ctx.strokeStyle = isDark ? '#94a3b8' : '#64748b';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(toX(px + ux * s), toY(py + uy * s));
        ctx.lineTo(toX(px + (ux + vx) * s), toY(py + (uy + vy) * s));
        ctx.lineTo(toX(px + vx * s), toY(py + vy * s));
        ctx.stroke();
        ctx.restore();
      }

      const errColor = isDark ? '#e8694e' : '#e2705a';
      const pColor = isDark ? '#5eead4' : '#0f766e';
      const bColor = isDark ? '#f2f0eb' : '#2a2b2f';

      ctx.save();
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = errColor;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(toX(px), toY(py));
      ctx.lineTo(toX(bx), toY(by));
      ctx.stroke();
      ctx.setLineDash([]);
      if (eNorm > 0.3) {
        ctx.fillStyle = errColor;
        ctx.font = '700 12px "Segoe UI", system-ui, sans-serif';
        ctx.fillText('e = b − p', toX((px + bx) / 2) + 8, toY((py + by) / 2));
      }
      ctx.restore();

      drawArrow(ctx, toX(0), toY(0), toX(px), toY(py), pColor, 3, 'p');
      drawArrow(ctx, toX(0), toY(0), toX(bx), toY(by), bColor, 2.8, 'b');

      ctx.save();
      ctx.fillStyle = isDark ? '#0f1d38' : '#ffffff';
      ctx.strokeStyle = bColor;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(toX(bx), toY(by), 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      legendEl.innerHTML =
        '<span><i class="legend-dot" style="background:' + bColor + ';"></i>Vector b</span>' +
        '<span><i class="legend-dot" style="background:' + pColor + ';"></i>Hình chiếu p ∈ C(a)</span>' +
        '<span><i class="legend-dot" style="background:' + errColor + ';"></i>Sai số e ⊥ C(a)</span>';

      const dotCheck = Math.abs(ax * ex + ay * ey);
      readoutEl.innerHTML =
        '<strong>p</strong> = (' + MR.fmt(px, 2) + ', ' + MR.fmt(py, 2) + ') · ' +
        '<strong>||e||₂</strong> = ' + MR.fmt(eNorm, 2) + ' · ' +
        '<strong>aᵀe</strong> = ' + MR.fmt(dotCheck, 3);
      toolLinkEl.href = 'app.html#/tools/projection';
      toolLinkEl.textContent = 'Mở công cụ Phép chiếu →';
    } else {
      const preset = SVD_PRESETS[svdPresetKey] || SVD_PRESETS.shear;
      const A = preset.A;
      const svdRes = ME.svd(A);
      const detVal = ME.det(A);
      const ellStroke = isDark ? '#e8694e' : '#e2705a';
      const ax1Color = isDark ? '#5eead4' : '#0f766e';
      const ax2Color = isDark ? '#f2f0eb' : '#2a2b2f';

      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = 'rgba(148, 144, 136, 0.55)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(toX(0), toY(0), scale, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = isDark ? 'rgba(232, 105, 78, 0.16)' : 'rgba(226, 112, 90, 0.14)';
      ctx.strokeStyle = ellStroke;
      ctx.lineWidth = 2.3;
      ctx.beginPath();
      const steps = 96;
      for (let i = 0; i <= steps; i++) {
        const t = (i / steps) * Math.PI * 2;
        const ux = Math.cos(t);
        const uy = Math.sin(t);
        const tx = A[0][0] * ux + A[0][1] * uy;
        const ty = A[1][0] * ux + A[1][1] * uy;
        if (i === 0) ctx.moveTo(toX(tx), toY(ty));
        else ctx.lineTo(toX(tx), toY(ty));
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      const s1 = svdRes.sigmas[0] || 0;
      const s2 = svdRes.sigmas[1] || 0;
      const u1x = svdRes.U[0][0] * s1;
      const u1y = svdRes.U[1][0] * s1;
      const u2x = svdRes.U[0][1] * s2;
      const u2y = svdRes.U[1][1] * s2;

      drawArrow(ctx, toX(0), toY(0), toX(u1x), toY(u1y), ax1Color, 3, 'σ₁u₁');
      if (s2 > 1e-4) {
        drawArrow(ctx, toX(0), toY(0), toX(u2x), toY(u2y), ax2Color, 2.8, 'σ₂u₂');
      }

      legendEl.innerHTML =
        '<span><i class="legend-dot" style="background:#94a3b8;"></i>Đường tròn đơn vị</span>' +
        '<span><i class="legend-dot" style="background:' + ellStroke + ';"></i>Ảnh elip A(S¹)</span>' +
        '<span><i class="legend-dot" style="background:' + ax1Color + ';"></i>Bán trục σ₁u₁</span>' +
        '<span><i class="legend-dot" style="background:' + ax2Color + ';"></i>Bán trục σ₂u₂</span>';

      readoutEl.innerHTML =
        '<strong>σ₁</strong> = ' + MR.fmt(s1, 2) + ', <strong>σ₂</strong> = ' + MR.fmt(s2, 2) +
        ' · <strong>r(A)</strong> = ' + svdRes.rank +
        ' · <strong>det(A)</strong> = ' + MR.fmt(detVal, 2);
      toolLinkEl.href = 'app.html#/tools/svd';
      toolLinkEl.textContent = 'Mở công cụ SVD & A⁺ →';
    }

    ctx.fillStyle = isDark ? '#f1f5f9' : '#0f172a';
    ctx.beginPath();
    ctx.arc(toX(0), toY(0), 3, 0, Math.PI * 2);
    ctx.fill();
  }

  function updateBFromPointer(clientX, clientY) {
    const rect = heroCanvas.getBoundingClientRect();
    const { cx, cy, scale } = getCanvasMetrics();
    const mx = (clientX - rect.left - cx) / scale;
    const my = -(clientY - rect.top - cy) / scale;
    projState.bx = Math.max(-3.5, Math.min(3.5, Math.round(mx * 10) / 10));
    projState.by = Math.max(-3.5, Math.min(3.5, Math.round(my * 10) / 10));
    bxSlider.value = String(projState.bx);
    bySlider.value = String(projState.by);
    bxVal.textContent = MR.fmt(projState.bx, 1);
    byVal.textContent = MR.fmt(projState.by, 1);
    renderHeroCanvas();
  }

  if (heroCanvas) {
    heroCanvas.addEventListener('pointerdown', (e) => {
      if (previewMode !== 'projection') return;
      isDraggingB = true;
      heroCanvas.setPointerCapture(e.pointerId);
      updateBFromPointer(e.clientX, e.clientY);
    });
    heroCanvas.addEventListener('pointermove', (e) => {
      if (!isDraggingB || previewMode !== 'projection') return;
      updateBFromPointer(e.clientX, e.clientY);
    });
    heroCanvas.addEventListener('pointerup', () => {
      isDraggingB = false;
    });
  }

  [bxSlider, bySlider, angleSlider].forEach((sl) => {
    if (!sl) return;
    sl.addEventListener('input', () => {
      projState.bx = Number(bxSlider.value);
      projState.by = Number(bySlider.value);
      projState.angleDeg = Number(angleSlider.value);
      bxVal.textContent = MR.fmt(projState.bx, 1);
      byVal.textContent = MR.fmt(projState.by, 1);
      angleVal.textContent = projState.angleDeg + '°';
      renderHeroCanvas();
    });
  });

  document.querySelectorAll('.preview-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      previewMode = tab.dataset.previewMode;
      document.querySelectorAll('.preview-tab').forEach((t) => {
        const active = t === tab;
        t.classList.toggle('active', active);
        t.setAttribute('aria-selected', String(active));
      });
      if (controlsProj) controlsProj.hidden = previewMode !== 'projection';
      if (controlsSvd) controlsSvd.hidden = previewMode !== 'svd';
      if (controls3d) controls3d.hidden = previewMode !== 'model3d';
      renderHeroCanvas();
    });
  });

  document.querySelectorAll('[data-svd-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      svdPresetKey = btn.dataset.svdPreset;
      document.querySelectorAll('[data-svd-preset]').forEach((b) => {
        b.classList.toggle('active', b === btn);
      });
      renderHeroCanvas();
    });
  });

  document.querySelectorAll('[data-hero3d-scene]').forEach((btn) => {
    btn.addEventListener('click', () => {
      hero3dScene = btn.dataset.hero3dScene;
      document.querySelectorAll('[data-hero3d-scene]').forEach((b) => {
        b.classList.toggle('active', b === btn);
      });
      renderHeroCanvas();
    });
  });

  if (typeof ResizeObserver !== 'undefined' && heroCanvas) {
    new ResizeObserver(renderHeroCanvas).observe(heroCanvas.parentElement);
  } else {
    window.addEventListener('resize', renderHeroCanvas);
  }

  /* -------------------- 2B. Dedicated 3D Interactive Studio -------------------- */
  const studioCanvas = document.getElementById('studio-3d-canvas');
  const studioStats = document.getElementById('studio-3d-stats');
  const studioOpenTool = document.getElementById('studio-open-tool');
  const studioPresetBox = document.getElementById('studio-preset-buttons');
  let studioZoom = 1.0;

  if (studioCanvas && M3D) {
    const studio3d = M3D.mount(studioCanvas, {
      scene: 'projection3d',
      preset: 'default',
      autoRotate: true,
      interactive: true,
      onStats: (html) => {
        if (studioStats) studioStats.innerHTML = html;
      }
    });

    function renderStudioSubcontrols(scene) {
      if (!studioPresetBox) return;
      if (scene === 'svd3d') {
        studioOpenTool.href = 'app.html#/tools/svd';
        studioOpenTool.textContent = 'Mở công cụ SVD & A⁺ →';
        studioPresetBox.innerHTML =
          '<button type="button" class="mini-pill-btn active" data-st-preset="ellipsoid">Hạng 3 đầy đủ</button>' +
          '<button type="button" class="mini-pill-btn" data-st-preset="pancake">Gần thiếu hạng (σ₃ ≈ 0.14)</button>' +
          '<button type="button" class="mini-pill-btn" data-st-preset="needle">Trội bậc 1 (σ₁ ≫ σ₂, σ₃)</button>';
      } else if (scene === 'quadratic3d') {
        studioOpenTool.href = 'app.html#/tools/symmetric';
        studioOpenTool.textContent = 'Mở công cụ Đối xứng & Chuẩn →';
        studioPresetBox.innerHTML =
          '<button type="button" class="mini-pill-btn active" data-st-preset="spd">Xác định dương (Paraboloid)</button>' +
          '<button type="button" class="mini-pill-btn" data-st-preset="saddle">Không XĐ dấu (Yên ngựa)</button>' +
          '<button type="button" class="mini-pill-btn" data-st-preset="semidef">Nửa XĐ dương (Máng phẳng)</button>';
      } else {
        studioOpenTool.href = 'app.html#/tools/projection';
        studioOpenTool.textContent = 'Mở công cụ Phép chiếu →';
        studioPresetBox.innerHTML =
          '<span style="font-size:0.82rem; color:#94a3b8;">Vector b đang chuyển động mượt quanh mặt phẳng C(A) — kéo trực tiếp trên khung 3D để quan sát góc vuông e ⊥ p từ mọi phía.</span>';
      }

      studioPresetBox.querySelectorAll('[data-st-preset]').forEach((btn) => {
        btn.addEventListener('click', () => {
          studioPresetBox.querySelectorAll('[data-st-preset]').forEach((b) => b.classList.toggle('active', b === btn));
          studio3d.setPreset(btn.dataset.stPreset);
        });
      });
    }

    document.querySelectorAll('[data-studio-scene]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sc = btn.dataset.studioScene;
        document.querySelectorAll('[data-studio-scene]').forEach((b) => b.classList.toggle('active', b === btn));
        studio3d.setScene(sc, sc === 'quadratic3d' ? 'spd' : 'default');
        renderStudioSubcontrols(sc);
      });
    });

    document.getElementById('studio-zoom-in')?.addEventListener('click', () => {
      studioZoom = Math.min(1.5, studioZoom + 0.14);
      studio3d.setZoom(studioZoom);
    });
    document.getElementById('studio-zoom-out')?.addEventListener('click', () => {
      studioZoom = Math.max(0.7, studioZoom - 0.14);
      studio3d.setZoom(studioZoom);
    });
    document.getElementById('studio-reset-cam')?.addEventListener('click', () => {
      studioZoom = 1.0;
      studio3d.resetView();
    });
  }

  /* -------------------- 3. Curriculum Roadmap Cards -------------------- */
  let currentFilter = 'core';
  const gridEl = document.getElementById('curriculum-grid');

  function statusBadgeHTML(st) {
    if (st === 'completed') return '<span class="pill pill-emerald">Đã hoàn thành</span>';
    if (st === 'in_progress') return '<span class="pill pill-amber">Đang học</span>';
    return '<span class="pill pill-muted">Chưa học</span>';
  }

  function renderRoadmap() {
    if (!gridEl) return;
    const filtered = LESSONS.filter((les) => {
      if (currentFilter === 'core') return les.isCore;
      if (currentFilter === 'foundation') return !les.isCore;
      return true;
    });

    gridEl.innerHTML = filtered
      .map((les) => {
        const st = Store.getLessonStatus(les.id);
        const primaryTool = les.relatedTools && les.relatedTools[0];
        const tagsHTML = les.keywords
          .slice(0, 4)
          .map((kw) => '<span class="topic-tag">' + MR.escapeHTML(kw) + '</span>')
          .join('');
        return (
          '<article class="card chapter-card tilt-3d' + (les.isCore ? ' is-core' : '') + '">' +
          '<div class="chapter-meta">' +
          '<div style="display:flex; gap:0.4rem; align-items:center; flex-wrap:wrap;">' +
          '<span class="pill ' + (les.isCore ? 'pill-primary' : 'pill-cyan') + '">' + MR.escapeHTML(les.code) + '</span>' +
          (les.isCore ? '<span class="pill pill-violet">Trọng tâm</span>' : '') +
          '</div>' +
          statusBadgeHTML(st) +
          '</div>' +
          '<h3>' + MR.escapeHTML(les.title) + '</h3>' +
          '<p class="chapter-summary">' + MR.escapeHTML(les.summary) + '</p>' +
          '<div class="topic-tags">' + tagsHTML + '</div>' +
          '<div class="chapter-actions">' +
          '<a class="btn btn-primary btn-sm" href="app.html#/lesson/' + les.id + '">Vào học ' + MR.escapeHTML(les.code) + '</a>' +
          (primaryTool
            ? '<a class="btn btn-secondary btn-sm" href="app.html' + primaryTool.route + '">Mở công cụ</a>'
            : '') +
          '</div>' +
          '</article>'
        );
      })
      .join('');

    if (FX) FX.initTilt(gridEl);
  }

  document.querySelectorAll('.filter-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      currentFilter = btn.dataset.filter;
      document.querySelectorAll('.filter-pill').forEach((b) => {
        b.classList.toggle('active', b === btn);
      });
      renderRoadmap();
    });
  });

  /* -------------------- 4. Role Modal & Synced Progress -------------------- */
  const roleModal = document.getElementById('role-modal');
  const roleChip = document.getElementById('btn-open-role-modal');
  const progressPill = document.getElementById('landing-progress-pill');
  const continueBtn = document.getElementById('btn-landing-continue');

  function syncRoleAndProgressUI() {
    const sum = Store.getSummary(LESSONS.length, [9, 10, 11, 13], QUIZZES.length);
    if (roleChip) roleChip.textContent = sum.roleLabel;
    if (progressPill) {
      progressPill.textContent =
        'Tiến độ: ' + sum.completed + ' / ' + sum.totalLessons + ' bài hoàn thành (' + sum.pct + '%)';
    }
    if (continueBtn) {
      continueBtn.href = 'app.html#/lesson/' + sum.lastLessonId;
      continueBtn.textContent = 'Tiếp tục học Bài ' + sum.lastLessonId + ' →';
    }
    document.querySelectorAll('[data-modal-role]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.modalRole === sum.role);
    });
  }

  function openRoleModal() {
    if (!roleModal) return;
    syncRoleAndProgressUI();
    roleModal.hidden = false;
  }

  function closeRoleModal() {
    if (roleModal) roleModal.hidden = true;
  }

  if (roleChip) roleChip.addEventListener('click', openRoleModal);
  document.getElementById('btn-close-role-modal')?.addEventListener('click', closeRoleModal);
  document.getElementById('btn-close-role-modal-2')?.addEventListener('click', closeRoleModal);
  if (roleModal) {
    roleModal.addEventListener('click', (e) => {
      if (e.target === roleModal) closeRoleModal();
    });
  }

  document.querySelectorAll('[data-modal-role]').forEach((btn) => {
    btn.addEventListener('click', () => {
      Store.setRole(btn.dataset.modalRole);
      syncRoleAndProgressUI();
      renderRoadmap();
      if (FX) FX.toast('Đã chuyển sang ' + Store.getRoleLabel(btn.dataset.modalRole), 'info');
    });
  });

  document.querySelectorAll('[data-select-role]').forEach((btn) => {
    btn.addEventListener('click', () => {
      Store.setRole(btn.dataset.selectRole);
      syncRoleAndProgressUI();
      window.location.href = 'app.html#/overview';
    });
  });

  /* -------------------- 5. Local Demo Feedback Form -------------------- */
  const fbForm = document.getElementById('feedback-form');
  const fbName = document.getElementById('fb-name');
  const fbTopic = document.getElementById('fb-topic');
  const fbMsg = document.getElementById('fb-message');
  const fbStatus = document.getElementById('fb-status');
  const notesList = document.getElementById('saved-notes-list');

  function renderSavedNotes() {
    if (!notesList) return;
    const notes = Store.getState().feedbackNotes;
    if (!notes.length) {
      notesList.innerHTML =
        '<div class="saved-note-item" style="color:var(--text-muted);">Chưa có ghi chú nào được lưu trên trình duyệt này.</div>';
      return;
    }
    notesList.innerHTML = notes
      .slice(0, 4)
      .map(
        (n) =>
          '<div class="saved-note-item">' +
          '<div style="display:flex; justify-content:space-between; gap:0.5rem; margin-bottom:0.25rem;">' +
          '<strong>' + MR.escapeHTML(n.name) + '</strong>' +
          '<span style="font-size:0.76rem; color:var(--text-muted);">' + MR.escapeHTML(n.createdAt) + '</span>' +
          '</div>' +
          '<span class="pill pill-primary" style="margin-bottom:0.35rem;">' + MR.escapeHTML(n.topic) + '</span>' +
          '<p style="margin:0.2rem 0 0; color:var(--text-secondary);">' + MR.escapeHTML(n.message) + '</p>' +
          '</div>'
      )
      .join('');
  }

  if (fbForm) {
    fbForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = fbName.value.trim();
      const msg = fbMsg.value.trim();
      fbName.classList.remove('is-invalid');
      fbMsg.classList.remove('is-invalid');

      if (!name || msg.length < 6) {
        if (!name) fbName.classList.add('is-invalid');
        if (msg.length < 6) fbMsg.classList.add('is-invalid');
        fbStatus.innerHTML =
          '<div class="callout callout-err" style="margin:0;">Vui lòng nhập tên/biệt danh và nội dung tối thiểu 6 ký tự.</div>';
        return;
      }

      Store.addFeedback({
        name,
        topic: fbTopic.value,
        message: msg
      });
      fbName.value = '';
      fbMsg.value = '';
      fbStatus.innerHTML =
        '<div class="callout callout-ok" style="margin:0;">Đã lưu góp ý vào bộ nhớ cục bộ (localStorage) của trình duyệt này.</div>';
      renderSavedNotes();
      if (FX) FX.toast('Đã lưu góp ý của bạn trên trình duyệt!', 'success');
    });
  }

  window.addEventListener('mathhelp:statechange', () => {
    syncRoleAndProgressUI();
    renderHeroCanvas();
  });

  /* -------------------- Init -------------------- */
  syncRoleAndProgressUI();
  renderRoadmap();
  renderSavedNotes();
  renderHeroCanvas();
})();
