/* ==========================================================================
   MathHelp — Website Settings Page Controller (settings.html)
   Live Theme/Accent/3D/Typography Controls, Profile Management & JSON Backup
   ========================================================================== */
(function () {
  'use strict';

  const Store = window.MathHelpStorage;
  const FX = window.MathHelpFX;
  const M3D = window.MathHelp3D;
  const MR = window.MathRender;
  const LESSONS = window.MATHHELP_LESSONS || [];
  const QUIZZES = window.MATHHELP_QUIZZES || [];

  function esc(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* -------------------- 1. Sidebar Section Jump -------------------- */
  document.querySelectorAll('[data-sec-jump]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-sec-jump]').forEach((b) => b.classList.toggle('active', b === btn));
      const target = document.getElementById(btn.dataset.secJump);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  /* -------------------- 2. Mount Live 3D Speed Preview -------------------- */
  const preview3dCanvas = document.getElementById('settings-3d-canvas');
  if (preview3dCanvas && M3D) {
    M3D.mount(preview3dCanvas, {
      scene: 'crystal3d',
      autoRotate: true,
      interactive: true
    });
  }

  /* -------------------- 3. Render Sample Math Formula Preview -------------------- */
  const mathPreviewEl = document.getElementById('settings-math-preview');
  if (mathPreviewEl && MR) {
    mathPreviewEl.innerHTML =
      MR.eqBlockHTML(
        'A⁺ = V Σ⁺ Uᵀ,&nbsp;&nbsp; ' +
        '<span class="math-vec">p</span> = A(AᵀA)⁻¹Aᵀ<span class="math-vec">b</span>,&nbsp;&nbsp; ' +
        'A = ' + MR.matrixHTML([[2, 1], [1, 2]]) + ',&nbsp;&nbsp; ' +
        '<span class="math-vec">b</span> = ' + MR.vecHTML([3, 1])
      );
  }

  /* -------------------- 4. Sync All Settings Controls -------------------- */
  const optAnim = document.getElementById('opt-animations');
  const optMotion3d = document.getElementById('opt-motion3d');
  const optTilt = document.getElementById('opt-tilt');
  const optParticles = document.getElementById('opt-particles');
  const optRotSpeed = document.getElementById('opt-rot-speed');
  const optRotSpeedVal = document.getElementById('opt-rot-speed-val');
  const optSlideNotes = document.getElementById('opt-slide-notes');

  function syncSettingsControls() {
    const s = Store.getSettings();

    document.querySelectorAll('[data-set-theme]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.setTheme === s.theme);
    });
    document.querySelectorAll('[data-set-accent]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.setAccent === s.accent);
    });
    document.querySelectorAll('[data-set-font]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.setFont === s.fontScale);
    });
    document.querySelectorAll('[data-set-width]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.setWidth === s.readingWidth);
    });

    if (optAnim) optAnim.checked = s.animations;
    if (optMotion3d) optMotion3d.checked = s.motion3d;
    if (optTilt) optTilt.checked = s.tiltHover;
    if (optParticles) optParticles.checked = s.particles;
    if (optSlideNotes) optSlideNotes.checked = s.showSlideNotes;
    if (optRotSpeed) optRotSpeed.value = String(s.rotationSpeed);
    if (optRotSpeedVal) optRotSpeedVal.textContent = Number(s.rotationSpeed).toFixed(1) + '×';
  }

  document.querySelectorAll('[data-set-theme]').forEach((btn) => {
    btn.addEventListener('click', () => {
      Store.updateSettings({ theme: btn.dataset.setTheme });
      syncSettingsControls();
      if (FX) FX.toast('Đã cập nhật chủ đề hiển thị.', 'info');
    });
  });

  document.querySelectorAll('[data-set-accent]').forEach((btn) => {
    btn.addEventListener('click', () => {
      Store.updateSettings({ accent: btn.dataset.setAccent });
      syncSettingsControls();
      if (FX) FX.toast('Đã đổi bảng màu nhấn toàn trang.', 'info');
    });
  });

  document.querySelectorAll('[data-set-font]').forEach((btn) => {
    btn.addEventListener('click', () => {
      Store.updateSettings({ fontScale: btn.dataset.setFont });
      syncSettingsControls();
    });
  });

  document.querySelectorAll('[data-set-width]').forEach((btn) => {
    btn.addEventListener('click', () => {
      Store.updateSettings({ readingWidth: btn.dataset.setWidth });
      syncSettingsControls();
    });
  });

  optAnim?.addEventListener('change', () => Store.updateSettings({ animations: optAnim.checked }));
  optMotion3d?.addEventListener('change', () => Store.updateSettings({ motion3d: optMotion3d.checked }));
  optTilt?.addEventListener('change', () => Store.updateSettings({ tiltHover: optTilt.checked }));
  optParticles?.addEventListener('change', () => Store.updateSettings({ particles: optParticles.checked }));
  optSlideNotes?.addEventListener('change', () => Store.updateSettings({ showSlideNotes: optSlideNotes.checked }));
  optRotSpeed?.addEventListener('input', () => {
    const val = Number(optRotSpeed.value);
    if (optRotSpeedVal) optRotSpeedVal.textContent = val.toFixed(1) + '×';
    Store.updateSettings({ rotationSpeed: val });
  });

  /* -------------------- 5. Account & Profile Panel -------------------- */
  const accBody = document.getElementById('settings-account-body');
  const accBadge = document.getElementById('account-status-badge');

  function renderAccountPanel() {
    if (!accBody) return;
    const user = Store.getCurrentUser();
    if (!user) {
      if (accBadge) {
        accBadge.className = 'pill pill-amber';
        accBadge.textContent = 'Chưa đăng nhập';
      }
      accBody.innerHTML =
        '<div class="callout callout-info" style="margin-top:0;">' +
        '<div class="callout-title">Bạn đang học ở chế độ nhanh không cần tài khoản</div>' +
        'Tạo hồ sơ cục bộ để cá nhân hóa tên hiển thị, avatar 3D và mục tiêu học tập trên mọi trang.' +
        '</div>' +
        '<div style="display:flex; flex-wrap:wrap; gap:0.6rem; margin-top:0.85rem;">' +
        '<a class="btn btn-primary btn-sm" href="login.html">Đăng nhập</a>' +
        '<a class="btn btn-secondary btn-sm" href="register.html">Đăng ký nhanh</a>' +
        '<a class="btn btn-secondary btn-sm" href="create-account.html">Tạo tài khoản hồ sơ 3 bước</a>' +
        '</div>';
      return;
    }

    const av = Store.getAvatarPreset(user.avatar);
    if (accBadge) {
      accBadge.className = 'pill pill-emerald';
      accBadge.textContent = 'Đang đăng nhập (Cục bộ)';
    }

    accBody.innerHTML =
      '<div class="id-card-3d" style="margin-bottom:1.15rem;">' +
      '<div class="id-card-user">' +
      '<div class="id-card-avatar-lg" style="background:' + av.bg + ';">' + av.icon + '</div>' +
      '<div>' +
      '<strong style="display:block; font-size:1.1rem; color:#fff;">' + esc(user.fullName) + '</strong>' +
      '<span style="display:block; font-size:0.84rem; color:#cbd5e1;">' + esc(user.email) + ' · ' + esc(Store.getRoleLabel(user.role)) + '</span>' +
      '<span style="display:block; font-size:0.78rem; color:#7dd3fc;">Mục tiêu: ' + esc(user.goal) + '</span>' +
      '</div>' +
      '</div>' +
      '</div>' +

      '<form id="profile-edit-form" style="display:grid; gap:0.85rem;">' +
      '<div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:0.85rem;">' +
      '<div class="field-group" style="margin:0;">' +
      '<label for="prof-name">Tên hiển thị</label>' +
      '<input id="prof-name" class="input" type="text" value="' + esc(user.fullName) + '" required>' +
      '</div>' +
      '<div class="field-group" style="margin:0;">' +
      '<label for="prof-role">Vai trò</label>' +
      '<select id="prof-role" class="select">' +
      '<option value="student"' + (user.role === 'student' ? ' selected' : '') + '>Sinh viên tự học</option>' +
      '<option value="instructor"' + (user.role === 'instructor' ? ' selected' : '') + '>Giảng viên (Xem trước)</option>' +
      '</select>' +
      '</div>' +
      '</div>' +

      '<div class="field-group" style="margin:0;">' +
      '<label for="prof-goal">Mục tiêu học tập</label>' +
      '<input id="prof-goal" class="input" type="text" value="' + esc(user.goal) + '">' +
      '</div>' +

      '<div class="field-group" style="margin:0;">' +
      '<label>Đổi Avatar 3D</label>' +
      '<div class="avatar-picker-grid" id="prof-avatar-grid">' +
      Store.AVATAR_PRESETS.map(
        (p) =>
          '<button type="button" class="avatar-pick-btn' + (p.id === user.avatar ? ' active' : '') + '" ' +
          'data-prof-av="' + p.id + '" title="' + esc(p.label) + '" style="background:' + p.bg + ';">' + p.icon + '</button>'
      ).join('') +
      '</div>' +
      '</div>' +

      '<div id="prof-feedback" role="status" aria-live="polite"></div>' +

      '<div style="display:flex; flex-wrap:wrap; justify-content:space-between; gap:0.6rem;">' +
      '<button type="submit" class="btn btn-primary btn-sm">Lưu thay đổi hồ sơ</button>' +
      '<button type="button" id="btn-settings-logout" class="btn btn-danger-outline btn-sm">Đăng xuất tài khoản</button>' +
      '</div>' +
      '</form>';

    let chosenAvatar = user.avatar;
    accBody.querySelectorAll('[data-prof-av]').forEach((btn) => {
      btn.addEventListener('click', () => {
        chosenAvatar = btn.dataset.profAv;
        accBody.querySelectorAll('[data-prof-av]').forEach((b) => b.classList.toggle('active', b === btn));
      });
    });

    document.getElementById('profile-edit-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const res = Store.updateProfile({
        fullName: document.getElementById('prof-name').value,
        role: document.getElementById('prof-role').value,
        goal: document.getElementById('prof-goal').value,
        avatar: chosenAvatar
      });
      const fb = document.getElementById('prof-feedback');
      if (!res.ok) {
        fb.innerHTML = '<div class="callout callout-err" style="margin:0;">' + esc(res.error) + '</div>';
        return;
      }
      renderAccountPanel();
      if (FX) FX.toast('Đã lưu cập nhật hồ sơ học tập!', 'success');
    });

    document.getElementById('btn-settings-logout')?.addEventListener('click', () => {
      Store.logoutAccount();
      renderAccountPanel();
      if (FX) FX.toast('Đã đăng xuất khỏi tài khoản cục bộ.', 'info');
    });
  }

  /* -------------------- 6. Local Data & Backup Panel -------------------- */
  const dataSummaryEl = document.getElementById('settings-data-summary');
  const dataFbEl = document.getElementById('settings-data-feedback');

  function renderDataSummary() {
    if (!dataSummaryEl) return;
    const sum = Store.getSummary(LESSONS.length || 13, [9, 10, 11, 13], QUIZZES.length || 16);
    const notesLen = Store.getState().feedbackNotes.length;
    dataSummaryEl.innerHTML =
      '<div class="callout-title">Tình trạng lưu trữ cục bộ (localStorage)</div>' +
      'Tiến độ: <strong>' + sum.completed + '/' + sum.totalLessons + ' bài hoàn thành</strong> (' + sum.pct + '%), ' +
      'Bài tập đúng: <strong>' + sum.quizSolved + '/' + sum.totalQuizzes + ' câu</strong>, ' +
      'Ghi chú góp ý: <strong>' + notesLen + '</strong>, ' +
      'Tài khoản cục bộ trên trình duyệt: <strong>' + Store.getAccountsCount() + '</strong>.';
  }

  document.getElementById('btn-export-json')?.addEventListener('click', () => {
    const json = Store.exportAllData();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'mathhelp-backup.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    if (FX) FX.toast('Đã tải xuống tệp sao lưu mathhelp-backup.json', 'success');
  });

  document.getElementById('input-import-json')?.addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = Store.importProgressAndSettings(reader.result);
      if (!res.ok) {
        dataFbEl.innerHTML = '<div class="callout callout-err" style="margin:0;">' + esc(res.error) + '</div>';
      } else {
        dataFbEl.innerHTML = '<div class="callout callout-ok" style="margin:0;">Đã nhập thành công dữ liệu tiến độ và cài đặt!</div>';
        syncSettingsControls();
        renderDataSummary();
        if (FX) FX.toast('Khôi phục dữ liệu thành công!', 'success');
      }
      e.target.value = '';
    };
    reader.readAsText(file);
  });

  document.getElementById('btn-reset-settings')?.addEventListener('click', () => {
    Store.resetSettings();
    syncSettingsControls();
    if (FX) FX.toast('Đã khôi phục cài đặt giao diện mặc định.', 'info');
  });

  document.getElementById('btn-reset-progress-all')?.addEventListener('click', () => {
    if (window.confirm('Xóa toàn bộ trạng thái bài học và kết quả luyện tập đã lưu trên trình duyệt này?')) {
      Store.resetProgress();
      renderDataSummary();
      if (FX) FX.toast('Đã đặt lại tiến độ học tập.', 'info');
    }
  });

  window.addEventListener('mathhelp:statechange', () => {
    syncSettingsControls();
    renderDataSummary();
  });

  // Init
  syncSettingsControls();
  renderAccountPanel();
  renderDataSummary();

  if (window.location.hash === '#account') {
    document.getElementById('sec-account')?.scrollIntoView({ behavior: 'smooth' });
  }
})();
