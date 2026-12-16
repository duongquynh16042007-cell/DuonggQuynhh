/* ==========================================================================
   MathHelp — Interactive Real-Time 3D Isometric Mathematical Model Engine
   Styled after Algo Lab's Tactile Architectural Paper + Swiss Isometric Diagrams:
   - Radial-vignetted isometric diamond grid on warm paper (#f9f7f2 / #0f1012)
   - High-contrast charcoal ink strokes, cream/blush planes, coral accents
   - Rounded pill callout labels (dark ink & coral badges)
   - Full drag-to-orbit 3D perspective camera + 4 math scenes:
     1. 'projection3d' — Orthogonal Projection onto Subspace Plane C(A)
     2. 'svd3d'        — Unit Sphere morphing into SVD Ellipsoid A(S²)
     3. 'quadratic3d'  — Quadratic Form Surface z = xᵀAx (SPD / Saddle / Semi)
     4. 'crystal3d'    — Isometric Vector-Space Basis & Polyhedron Lattice
   ========================================================================== */
(function (global) {
  'use strict';

  function rotY(p, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c];
  }

  function rotX(p, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [p[0], p[1] * c - p[2] * s, p[1] * s + p[2] * c];
  }

  function dot3(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function add3(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function sub3(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function mul3(a, s) { return [a[0] * s, a[1] * s, a[2] * s]; }
  function norm3(a) { return Math.hypot(a[0], a[1], a[2]) || 1e-9; }
  function unit3(a) { const n = norm3(a); return [a[0] / n, a[1] / n, a[2] / n]; }
  function cross3(a, b) {
    return [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0]
    ];
  }

  function mount(canvas, options) {
    if (!canvas) return null;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const opts = Object.assign(
      {
        scene: 'projection3d',
        preset: 'default',
        autoRotate: true,
        interactive: true,
        morph: null,
        onStats: null
      },
      options || {}
    );

    const state = {
      scene: opts.scene,
      preset: opts.preset,
      yaw: 0.72,
      pitch: 0.46,
      zoom: 1.0,
      time: 0,
      morph: opts.morph,
      dragging: false,
      lastX: 0,
      lastY: 0,
      destroyed: false,
      rafId: 0
    };

    function getSettings() {
      if (global.MathHelpStorage && global.MathHelpStorage.getSettings) {
        return global.MathHelpStorage.getSettings();
      }
      return { motion3d: true, animations: true, rotationSpeed: 1.0, theme: 'light', accent: 'coral' };
    }

    function getPalette() {
      const isDark = document.documentElement.dataset.theme === 'dark';
      const s = getSettings();
      const accentHex = {
        coral: isDark ? '#e8694e' : '#e2705a',
        blue: isDark ? '#60a5fa' : '#2563eb',
        cyan: isDark ? '#22d3ee' : '#0e7490',
        violet: isDark ? '#a78bfa' : '#6d28d9',
        emerald: isDark ? '#34d399' : '#059669'
      }[s.accent || 'coral'] || (isDark ? '#e8694e' : '#e2705a');

      if (isDark) {
        return {
          isDark: true,
          stage: '#0f1012',
          grid: 'rgba(255, 255, 255, 0.075)',
          axis: 'rgba(200, 197, 191, 0.32)',
          axisText: '#908d87',
          ink: '#f2f0eb',
          inkSoft: '#c8c5bf',
          accent: accentHex,
          accentFill: 'rgba(232, 105, 78, 0.24)',
          accentSoft: 'rgba(234, 200, 187, 0.16)',
          teal: '#5eead4',
          amber: '#fbbf24',
          pillBg: '#24262b',
          pillFg: '#f2f0eb',
          pillAccentBg: accentHex,
          pillAccentFg: '#ffffff'
        };
      }
      return {
        isDark: false,
        stage: '#f9f7f2',
        grid: 'rgba(180, 170, 155, 0.36)',
        axis: 'rgba(42, 43, 47, 0.26)',
        axisText: '#77746f',
        ink: '#2a2b2f',
        inkSoft: '#434247',
        accent: accentHex,
        accentFill: 'rgba(226, 112, 90, 0.18)',
        accentSoft: 'rgba(247, 206, 192, 0.52)',
        teal: '#0f766e',
        amber: '#b45309',
        pillBg: '#2a2b2f',
        pillFg: '#f9f7f2',
        pillAccentBg: accentHex,
        pillAccentFg: '#ffffff'
      };
    }

    function project(pt, w, h) {
      const r1 = rotY(pt, state.yaw);
      const r2 = rotX(r1, state.pitch);
      const camDist = 6.7 / state.zoom;
      const fov = Math.min(w, h) * 0.94;
      const z = r2[2] + camDist;
      const scale = fov / Math.max(1.2, z);
      return {
        x: w * 0.5 + r2[0] * scale,
        y: h * 0.52 - r2[1] * scale,
        z: r2[2],
        scale
      };
    }

    function drawPillBadge(x, y, text, bg, fg) {
      ctx.save();
      ctx.font = '700 11.5px "Inter", "Segoe UI", system-ui, sans-serif';
      const tw = ctx.measureText(text).width;
      const pw = tw + 16;
      const ph = 22;
      ctx.fillStyle = bg;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x - pw / 2, y - ph / 2, pw, ph, 11);
      else ctx.rect(x - pw / 2, y - ph / 2, pw, ph);
      ctx.fill();
      ctx.fillStyle = fg;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, x, y + 0.5);
      ctx.restore();
    }

    function drawLine3D(a, b, w, h, color, width, dash) {
      const pa = project(a, w, h);
      const pb = project(b, w, h);
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = width || 1.5;
      ctx.lineCap = 'round';
      if (dash) ctx.setLineDash(dash);
      ctx.beginPath();
      ctx.moveTo(pa.x, pa.y);
      ctx.lineTo(pb.x, pb.y);
      ctx.stroke();
      ctx.restore();
      return { pa, pb };
    }

    function drawArrow3D(from, to, w, h, color, width, label, pillStyle) {
      const pa = project(from, w, h);
      const pb = project(to, w, h);
      const dx = pb.x - pa.x;
      const dy = pb.y - pa.y;
      const len = Math.hypot(dx, dy);

      ctx.save();
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = width || 2.4;
      ctx.lineCap = 'round';

      if (len < 3) {
        ctx.beginPath();
        ctx.arc(pa.x, pa.y, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        return;
      }

      const ang = Math.atan2(dy, dx);
      const head = 9.5;
      ctx.beginPath();
      ctx.moveTo(pa.x, pa.y);
      ctx.lineTo(pb.x - Math.cos(ang) * 6.5, pb.y - Math.sin(ang) * 6.5);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(pb.x, pb.y);
      ctx.lineTo(pb.x - head * Math.cos(ang - 0.44), pb.y - head * Math.sin(ang - 0.44));
      ctx.lineTo(pb.x - head * Math.cos(ang + 0.44), pb.y - head * Math.sin(ang + 0.44));
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      if (label) {
        const pal = getPalette();
        const lx = pb.x + Math.cos(ang) * 20;
        const ly = pb.y + Math.sin(ang) * 16;
        if (pillStyle === 'accent') {
          drawPillBadge(lx, ly, label, pal.pillAccentBg, pal.pillAccentFg);
        } else if (pillStyle === 'dark') {
          drawPillBadge(lx, ly, label, pal.pillBg, pal.pillFg);
        } else {
          ctx.save();
          ctx.font = '700 11.5px "Inter", "Segoe UI", system-ui, sans-serif';
          ctx.fillStyle = color;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(label, pb.x + Math.cos(ang) * 14, pb.y + Math.sin(ang) * 14);
          ctx.restore();
        }
      }
    }

    function drawIsometricBackdrop(w, h, pal) {
      ctx.fillStyle = pal.stage;
      ctx.fillRect(0, 0, w, h);

      // Crisp 30-degree isometric diamond grid (Algo Lab signature stage)
      const step = 30;
      const slope = Math.tan(Math.PI / 6); // 0.577
      ctx.save();
      ctx.strokeStyle = pal.grid;
      ctx.lineWidth = 1;
      ctx.beginPath();
      const span = w + h * 2;
      for (let x = -span; x <= span; x += step) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x + h / slope, h);
        ctx.moveTo(x, 0);
        ctx.lineTo(x - h / slope, h);
      }
      ctx.stroke();

      // Soft radial vignette fading grid smoothly into paper edges
      const vig = ctx.createRadialGradient(
        w * 0.5, h * 0.5, Math.min(w, h) * 0.16,
        w * 0.5, h * 0.5, Math.max(w, h) * 0.58
      );
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(0.75, pal.isDark ? 'rgba(15,16,18,0.45)' : 'rgba(249,247,242,0.52)');
      vig.addColorStop(1, pal.stage);
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }

    function drawAxes(w, h, range, pal) {
      const r = range || 2.15;
      drawLine3D([-r, 0, 0], [r, 0, 0], w, h, pal.axis, 1.15);
      drawLine3D([0, -r * 0.75, 0], [0, r, 0], w, h, pal.axis, 1.15);
      drawLine3D([0, 0, -r], [0, 0, r], w, h, pal.axis, 1.15);

      const labels = [
        { p: [r + 0.2, 0, 0], t: 'x' },
        { p: [0, r + 0.2, 0], t: 'z' },
        { p: [0, 0, r + 0.2], t: 'y' }
      ];
      ctx.save();
      ctx.font = '600 11px "JetBrains Mono", Consolas, monospace';
      ctx.fillStyle = pal.axisText;
      ctx.textAlign = 'center';
      labels.forEach((item) => {
        const pt = project(item.p, w, h);
        ctx.fillText(item.t, pt.x, pt.y);
      });
      ctx.restore();
    }

    /* ---------------- Scene 1: 3D Isometric Orthogonal Projection ---------------- */
    function renderProjection3D(w, h, pal) {
      drawAxes(w, h, 2.25, pal);

      const q1 = unit3([1, 0.24, 0.14]);
      const raw2 = [0.08, -0.2, 1];
      const q2 = unit3(sub3(raw2, mul3(q1, dot3(raw2, q1))));
      const nPlane = unit3(cross3(q1, q2));

      // Architectural isometric subspace slab C(A) with subtle thickness edge
      const ext = 1.85;
      const thick = -0.1;
      const topPts = [
        add3(mul3(q1, -ext), mul3(q2, -ext)),
        add3(mul3(q1, ext), mul3(q2, -ext)),
        add3(mul3(q1, ext), mul3(q2, ext)),
        add3(mul3(q1, -ext), mul3(q2, ext))
      ];
      const botPts = topPts.map((pt) => add3(pt, mul3(nPlane, thick)));
      const tP = topPts.map((pt) => project(pt, w, h));
      const bP = botPts.map((pt) => project(pt, w, h));

      // Subtle side thickness face
      ctx.save();
      ctx.fillStyle = pal.isDark ? 'rgba(232,105,78,0.28)' : 'rgba(226,112,90,0.22)';
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 1.25;
      for (let i = 0; i < 4; i++) {
        const j = (i + 1) % 4;
        ctx.beginPath();
        ctx.moveTo(tP[i].x, tP[i].y);
        ctx.lineTo(tP[j].x, tP[j].y);
        ctx.lineTo(bP[j].x, bP[j].y);
        ctx.lineTo(bP[i].x, bP[i].y);
        ctx.closePath();
        ctx.fill();
      }

      // Top face of subspace C(A)
      ctx.fillStyle = pal.isDark ? 'rgba(234, 200, 187, 0.15)' : 'rgba(250, 224, 214, 0.62)';
      ctx.beginPath();
      ctx.moveTo(tP[0].x, tP[0].y);
      tP.slice(1).forEach((c) => ctx.lineTo(c.x, c.y));
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.restore();

      // Grid lines on plane C(A)
      for (let t = -1.4; t <= 1.41; t += 0.7) {
        drawLine3D(
          add3(mul3(q1, t), mul3(q2, -ext)),
          add3(mul3(q1, t), mul3(q2, ext)),
          w, h, pal.isDark ? 'rgba(234,200,187,0.18)' : 'rgba(124,39,23,0.16)', 1
        );
        drawLine3D(
          add3(mul3(q1, -ext), mul3(q2, t)),
          add3(mul3(q1, ext), mul3(q2, t)),
          w, h, pal.isDark ? 'rgba(234,200,187,0.18)' : 'rgba(124,39,23,0.16)', 1
        );
      }

      const s = getSettings();
      const phase = s.motion3d && s.animations ? state.time * 0.85 : 0.75;
      const b = [
        1.1 * Math.cos(phase * 0.52) + 0.35,
        1.52 + 0.2 * Math.sin(phase * 0.85),
        0.9 * Math.sin(phase * 0.52) + 0.2
      ];
      const p = add3(mul3(q1, dot3(b, q1)), mul3(q2, dot3(b, q2)));
      const e = sub3(b, p);
      const eNorm = norm3(e);

      // Basis vectors on plane
      drawArrow3D([0, 0, 0], mul3(q1, 1.3), w, h, pal.axisText, 1.5, 'a₁');
      drawArrow3D([0, 0, 0], mul3(q2, 1.3), w, h, pal.axisText, 1.5, 'a₂');

      // Right angle indicator
      if (eNorm > 0.2) {
        const pDir = unit3(p);
        const eDir = unit3(e);
        const sq = 0.24;
        const r1 = add3(p, mul3(pDir, -sq));
        const r2 = add3(r1, mul3(eDir, sq));
        const r3 = add3(p, mul3(eDir, sq));
        drawLine3D(r1, r2, w, h, pal.accent, 1.8);
        drawLine3D(r2, r3, w, h, pal.accent, 1.8);
      }

      // Dashed error e = b - p
      drawLine3D(p, b, w, h, pal.accent, 2.2, [5, 4]);
      const midE = project(mul3(add3(p, b), 0.5), w, h);
      drawPillBadge(midE.x + 36, midE.y, 'e ⊥ C(A)', pal.pillAccentBg, pal.pillAccentFg);

      // Main vectors p and b
      drawArrow3D([0, 0, 0], p, w, h, pal.teal, 2.8, 'p = Ax̂', 'dark');
      drawArrow3D([0, 0, 0], b, w, h, pal.ink, 2.8, 'b', 'dark');

      // Origin marker
      const org = project([0, 0, 0], w, h);
      ctx.fillStyle = pal.accent;
      ctx.beginPath();
      ctx.arc(org.x, org.y, 4, 0, Math.PI * 2);
      ctx.fill();

      const pTag = project(add3(mul3(q1, -1.3), mul3(q2, 1.35)), w, h);
      drawPillBadge(pTag.x, pTag.y, 'C(A)', pal.pillBg, pal.pillFg);

      if (opts.onStats) {
        opts.onStats(
          '<strong>||p||₂</strong> = ' + norm3(p).toFixed(2) +
          ' · <strong>||e||₂</strong> = ' + eNorm.toFixed(2) +
          ' · <strong>eᵀp</strong> = 0'
        );
      }
    }

    /* ---------------- Scene 2: 3D Isometric SVD Ellipsoid ---------------- */
    function renderSvd3D(w, h, pal) {
      drawAxes(w, h, 2.25, pal);
      const s = getSettings();

      const presets = {
        default: { sig: [2.05, 1.28, 0.68] },
        ellipsoid: { sig: [2.05, 1.28, 0.68] },
        pancake: { sig: [2.1, 1.65, 0.14] },
        needle: { sig: [2.35, 0.46, 0.35] }
      };
      const cfg = presets[state.preset] || presets.default;
      const t =
        state.morph !== null
          ? state.morph
          : s.motion3d && s.animations
          ? 0.5 - 0.5 * Math.cos(state.time * 0.85)
          : 0.92;

      const sx = 1 + (cfg.sig[0] - 1) * t;
      const sy = 1 + (cfg.sig[1] - 1) * t;
      const sz = 1 + (cfg.sig[2] - 1) * t;

      function applyU(v) {
        return rotX(rotY(v, 0.34), -0.22);
      }

      // Unit sphere wireframe reference
      for (let i = 1; i < 6; i++) {
        const phi = -Math.PI / 2 + (i / 6) * Math.PI;
        ctx.save();
        ctx.strokeStyle = pal.axis;
        ctx.setLineDash([3, 3]);
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let j = 0; j <= 32; j++) {
          const th = (j / 32) * Math.PI * 2;
          const pr = project([Math.cos(phi) * Math.cos(th), Math.sin(phi), Math.cos(phi) * Math.sin(th)], w, h);
          if (j === 0) ctx.moveTo(pr.x, pr.y);
          else ctx.lineTo(pr.x, pr.y);
        }
        ctx.stroke();
        ctx.restore();
      }

      // Depth-sorted warm blush & coral-tinted ellipsoid facets
      const quads = [];
      const uSteps = 12;
      const vSteps = 20;
      function ellPt(phi, th) {
        return applyU([
          sx * Math.cos(phi) * Math.cos(th),
          sy * Math.sin(phi),
          sz * Math.cos(phi) * Math.sin(th)
        ]);
      }

      for (let i = 0; i < uSteps; i++) {
        const p0 = -Math.PI / 2 + (i / uSteps) * Math.PI;
        const p1 = -Math.PI / 2 + ((i + 1) / uSteps) * Math.PI;
        for (let j = 0; j < vSteps; j++) {
          const t0 = (j / vSteps) * Math.PI * 2;
          const t1 = ((j + 1) / vSteps) * Math.PI * 2;
          const pr = [ellPt(p0, t0), ellPt(p0, t1), ellPt(p1, t1), ellPt(p1, t0)].map((p) => project(p, w, h));
          const avgZ = (pr[0].z + pr[1].z + pr[2].z + pr[3].z) * 0.25;
          quads.push({ pr, avgZ, stripe: (i + j) % 2 === 0 });
        }
      }
      quads.sort((a, b) => b.avgZ - a.avgZ);

      quads.forEach((q) => {
        const shade = Math.max(0.12, Math.min(0.45, 0.34 - q.avgZ * 0.06));
        ctx.fillStyle = q.stripe
          ? (pal.isDark ? 'rgba(232,105,78,' + shade.toFixed(2) + ')' : 'rgba(226,112,90,' + shade.toFixed(2) + ')')
          : (pal.isDark ? 'rgba(230,227,220,' + (shade * 0.45).toFixed(2) + ')' : 'rgba(251,249,245,' + (shade + 0.16).toFixed(2) + ')');
        ctx.strokeStyle = pal.isDark ? 'rgba(242,240,235,0.22)' : 'rgba(42,43,47,0.26)';
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.moveTo(q.pr[0].x, q.pr[0].y);
        ctx.lineTo(q.pr[1].x, q.pr[1].y);
        ctx.lineTo(q.pr[2].x, q.pr[2].y);
        ctx.lineTo(q.pr[3].x, q.pr[3].y);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });

      drawArrow3D([0, 0, 0], applyU([sx, 0, 0]), w, h, pal.accent, 2.8, 'σ₁u₁', 'accent');
      drawArrow3D([0, 0, 0], applyU([0, sy, 0]), w, h, pal.ink, 2.5, 'σ₂u₂', 'dark');
      drawArrow3D([0, 0, 0], applyU([0, 0, sz]), w, h, pal.teal, 2.4, 'σ₃u₃', 'dark');

      if (opts.onStats) {
        opts.onStats(
          '<strong>σ₁</strong> = ' + sx.toFixed(2) +
          ' · <strong>σ₂</strong> = ' + sy.toFixed(2) +
          ' · <strong>σ₃</strong> = ' + sz.toFixed(2) +
          ' · <strong>Biến dạng</strong> = ' + Math.round(t * 100) + '%'
        );
      }
    }

    /* ---------------- Scene 3: 3D Isometric Quadratic Form z = xᵀAx ---------------- */
    function renderQuadratic3D(w, h, pal) {
      drawAxes(w, h, 2.2, pal);
      const mode = state.preset === 'saddle' || state.preset === 'semidef' ? state.preset : 'spd';

      function evalZ(x, y) {
        if (mode === 'saddle') return 0.56 * (x * x - y * y);
        if (mode === 'semidef') return 0.62 * x * x - 0.52;
        return 0.54 * (x * x + 0.72 * y * y) - 0.72;
      }

      if (mode === 'spd') {
        [0.45, 0.85, 1.25].forEach((rad) => {
          ctx.save();
          ctx.strokeStyle = pal.isDark ? 'rgba(232,105,78,0.4)' : 'rgba(226,112,90,0.45)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          for (let j = 0; j <= 44; j++) {
            const a = (j / 44) * Math.PI * 2;
            const pr = project([rad * Math.cos(a), -0.92, (rad / Math.sqrt(0.72)) * Math.sin(a) * 0.85], w, h);
            if (j === 0) ctx.moveTo(pr.x, pr.y);
            else ctx.lineTo(pr.x, pr.y);
          }
          ctx.stroke();
          ctx.restore();
        });
      }

      const N = 14;
      const lim = 1.42;
      const step = (lim * 2) / N;
      const cells = [];

      for (let i = 0; i < N; i++) {
        for (let j = 0; j < N; j++) {
          const x0 = -lim + i * step, x1 = x0 + step;
          const y0 = -lim + j * step, y1 = y0 + step;
          const pts = [
            [x0, evalZ(x0, y0), y0],
            [x1, evalZ(x1, y0), y0],
            [x1, evalZ(x1, y1), y1],
            [x0, evalZ(x0, y1), y1]
          ];
          const pr = pts.map((p) => project(p, w, h));
          const avgZ = (pr[0].z + pr[1].z + pr[2].z + pr[3].z) * 0.25;
          const avgH = (pts[0][1] + pts[1][1] + pts[2][1] + pts[3][1]) * 0.25;
          cells.push({ pr, avgZ, avgH });
        }
      }

      cells.sort((a, b) => b.avgZ - a.avgZ);

      cells.forEach((c) => {
        const normH = Math.max(0, Math.min(1, (c.avgH + 0.95) / 2.1));
        if (mode === 'saddle') {
          ctx.fillStyle = c.avgH >= 0
            ? (pal.isDark ? 'rgba(232,105,78,0.34)' : 'rgba(226,112,90,0.34)')
            : (pal.isDark ? 'rgba(94,234,212,0.22)' : 'rgba(15,118,110,0.20)');
        } else {
          const a = 0.16 + normH * 0.34;
          ctx.fillStyle = pal.isDark
            ? 'rgba(232, 105, 78, ' + a.toFixed(2) + ')'
            : 'rgba(226, 112, 90, ' + a.toFixed(2) + ')';
        }
        ctx.strokeStyle = pal.isDark ? 'rgba(242,240,235,0.28)' : 'rgba(42,43,47,0.34)';
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.moveTo(c.pr[0].x, c.pr[0].y);
        ctx.lineTo(c.pr[1].x, c.pr[1].y);
        ctx.lineTo(c.pr[2].x, c.pr[2].y);
        ctx.lineTo(c.pr[3].x, c.pr[3].y);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });

      const org = project([0, evalZ(0, 0), 0], w, h);
      ctx.fillStyle = pal.accent;
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(org.x, org.y, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawPillBadge(org.x, org.y - 22, mode === 'saddle' ? 'Điểm yên ngựa' : 'Cực tiểu O(0,0)', pal.pillBg, pal.pillFg);

      if (opts.onStats) {
        if (mode === 'saddle') {
          opts.onStats('<strong>λ₁ = +1.12, λ₂ = −1.12</strong> · Không xác định dấu (Yên ngựa)');
        } else if (mode === 'semidef') {
          opts.onStats('<strong>λ₁ = +1.24, λ₂ = 0</strong> · Nửa xác định dương (Thung lũng phẳng)');
        } else {
          opts.onStats('<strong>λ₁ = +1.08, λ₂ = +0.78</strong> · Xác định dương (Cực tiểu duy nhất)');
        }
      }
    }

    /* ---------------- Scene 4: Isometric Polyhedron + Orthogonal Basis ---------------- */
    function renderCrystal3D(w, h, pal) {
      const phi = (1 + Math.sqrt(5)) / 2;
      const verts = [
        [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
        [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
        [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1]
      ].map((v) => mul3(unit3(v), 1.52));

      const edges = [
        [0,11],[0,5],[0,1],[0,7],[0,10],[1,5],[5,11],[11,10],[10,7],[7,1],
        [3,9],[3,4],[3,2],[3,6],[3,8],[4,9],[2,4],[6,2],[8,6],[9,8],
        [4,5],[2,11],[6,10],[8,7],[9,1],[5,9],[11,4],[10,2],[7,6],[1,8]
      ];

      // Subtle dashed orbital ring
      ctx.save();
      ctx.strokeStyle = pal.axis;
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      for (let i = 0; i <= 60; i++) {
        const a = (i / 60) * Math.PI * 2;
        const pr = project(rotX([2.1 * Math.cos(a), 0, 2.1 * Math.sin(a)], 0.5), w, h);
        if (i === 0) ctx.moveTo(pr.x, pr.y);
        else ctx.lineTo(pr.x, pr.y);
      }
      ctx.stroke();
      ctx.restore();

      edges.forEach(([i, j]) => {
        drawLine3D(verts[i], verts[j], w, h, pal.isDark ? 'rgba(242,240,235,0.34)' : 'rgba(42,43,47,0.34)', 1.25);
      });

      verts.forEach((v) => {
        const pr = project(v, w, h);
        ctx.fillStyle = pal.accent;
        ctx.strokeStyle = pal.ink;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(pr.x, pr.y, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });

      drawArrow3D([0, 0, 0], [1.22, 0, 0], w, h, pal.accent, 2.6, 'e₁', 'accent');
      drawArrow3D([0, 0, 0], [0, 1.22, 0], w, h, pal.ink, 2.5, 'e₂', 'dark');
      drawArrow3D([0, 0, 0], [0, 0, 1.22], w, h, pal.teal, 2.5, 'e₃', 'dark');
    }

    function drawFrame() {
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const tw = Math.round(rect.width * dpr);
      const th = Math.round(rect.height * dpr);
      if (canvas.width !== tw || canvas.height !== th) {
        canvas.width = tw;
        canvas.height = th;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const w = rect.width;
      const h = rect.height;
      const pal = getPalette();
      drawIsometricBackdrop(w, h, pal);

      if (state.scene === 'svd3d') renderSvd3D(w, h, pal);
      else if (state.scene === 'quadratic3d') renderQuadratic3D(w, h, pal);
      else if (state.scene === 'crystal3d') renderCrystal3D(w, h, pal);
      else renderProjection3D(w, h, pal);
    }

    let lastTs = 0;
    function tick(ts) {
      if (state.destroyed) return;
      const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
      lastTs = ts;

      const s = getSettings();
      const canSpin = opts.autoRotate && s.motion3d && s.animations && !state.dragging && !document.hidden;
      if (canSpin) {
        state.yaw += dt * 0.42 * (s.rotationSpeed || 1);
        state.time += dt * (s.rotationSpeed || 1);
      }
      drawFrame();
      state.rafId = global.requestAnimationFrame(tick);
    }

    if (opts.interactive) {
      canvas.style.cursor = 'grab';
      canvas.addEventListener('pointerdown', (e) => {
        state.dragging = true;
        state.lastX = e.clientX;
        state.lastY = e.clientY;
        canvas.style.cursor = 'grabbing';
        try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
      });
      canvas.addEventListener('pointermove', (e) => {
        if (!state.dragging) return;
        const dx = e.clientX - state.lastX;
        const dy = e.clientY - state.lastY;
        state.lastX = e.clientX;
        state.lastY = e.clientY;
        state.yaw += dx * 0.01;
        state.pitch = Math.max(-1.15, Math.min(1.15, state.pitch + dy * 0.0085));
        drawFrame();
      });
      const stopDrag = () => {
        state.dragging = false;
        canvas.style.cursor = 'grab';
      };
      canvas.addEventListener('pointerup', stopDrag);
      canvas.addEventListener('pointercancel', stopDrag);
    }

    state.rafId = global.requestAnimationFrame(tick);

    return {
      setScene(name, preset) {
        state.scene = name;
        if (preset) state.preset = preset;
        drawFrame();
      },
      setPreset(preset) {
        state.preset = preset;
        drawFrame();
      },
      setMorph(val) {
        state.morph = val;
        drawFrame();
      },
      setZoom(z) {
        state.zoom = Math.max(0.65, Math.min(1.55, z));
        drawFrame();
      },
      resetView() {
        state.yaw = 0.72;
        state.pitch = 0.46;
        state.zoom = 1.0;
        drawFrame();
      },
      redraw: drawFrame,
      destroy() {
        state.destroyed = true;
        global.cancelAnimationFrame(state.rafId);
      }
    };
  }

  global.MathHelp3D = { mount };
})(window);
