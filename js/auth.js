/* ==========================================================================
   MathHelp — Auth Controller (login.html, register.html, create-account.html)
   Local Account Registration, Sign-In, 3-Step Onboarding Wizard & 3D Preview
   ========================================================================== */
(function () {
  'use strict';

  const Store = window.MathHelpStorage;
  const FX = window.MathHelpFX;
  const M3D = window.MathHelp3D;
  const pageType = document.body.dataset.authPage || 'login';

  function esc(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* -------------------- 1. Mount 3D Visual Model on Left Pane -------------------- */
  const authCanvas = document.getElementById('auth-3d-canvas');
  if (authCanvas && M3D) {
    const sceneMap = {
      login: 'crystal3d',
      register: 'svd3d',
      create: 'quadratic3d'
    };
    M3D.mount(authCanvas, {
      scene: sceneMap[pageType] || 'crystal3d',
      preset: pageType === 'create' ? 'spd' : 'default',
      autoRotate: true,
      interactive: true
    });
  }

  /* -------------------- 2. Show/Hide Password Toggles -------------------- */
  document.querySelectorAll('[data-toggle-pw]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const inp = document.getElementById(btn.dataset.togglePw);
      if (!inp) return;
      const isPw = inp.type === 'password';
      inp.type = isPw ? 'text' : 'password';
      btn.textContent = isPw ? 'Ẩn' : 'Hiện';
    });
  });

  /* -------------------- 3. Password Strength Helper -------------------- */
  function bindPasswordMeter(inputId, fillId, textId) {
    const inp = document.getElementById(inputId);
    const fill = document.getElementById(fillId);
    const label = document.getElementById(textId);
    if (!inp || !fill || !label) return;

    inp.addEventListener('input', () => {
      const v = inp.value;
      let score = 0;
      if (v.length >= 6) score++;
      if (v.length >= 10) score++;
      if (/[A-Z]/.test(v) && /[a-z]/.test(v)) score++;
      if (/[0-9]/.test(v) || /[^A-Za-z0-9]/.test(v)) score++;

      const levels = [
        { pct: '0%', color: '#94a3b8', msg: 'Nhập mật khẩu để kiểm tra độ mạnh' },
        { pct: '28%', color: '#ef4444', msg: 'Yếu — nên dùng ít nhất 6–8 ký tự kèm số' },
        { pct: '55%', color: '#f59e0b', msg: 'Trung bình — thêm chữ hoa hoặc ký tự đặc biệt' },
        { pct: '80%', color: '#06b6d4', msg: 'Khá mạnh — đủ tốt cho hồ sơ học tập' },
        { pct: '100%', color: '#10b981', msg: 'Rất mạnh — độ an toàn cao' }
      ];
      const lv = v.length === 0 ? levels[0] : levels[Math.max(1, Math.min(4, score))];
      fill.style.width = lv.pct;
      fill.style.backgroundColor = lv.color;
      label.textContent = lv.msg;
    });
  }

  /* -------------------- 4. LOGIN PAGE -------------------- */
  if (pageType === 'login') {
    const curUser = Store.getCurrentUser();
    const signedBox = document.getElementById('already-signed-in-box');
    if (curUser && signedBox) {
      const av = Store.getAvatarPreset(curUser.avatar);
      signedBox.hidden = false;
      signedBox.innerHTML =
        '<div class="callout callout-ok" style="margin:0; display:flex; align-items:center; justify-content:space-between; gap:0.75rem; flex-wrap:wrap;">' +
        '<div style="display:flex; align-items:center; gap:0.6rem;">' +
        '<span class="mini-avatar" style="background:' + av.bg + ';">' + av.icon + '</span>' +
        '<div><strong>Đang đăng nhập: ' + esc(curUser.fullName) + '</strong><div style="font-size:0.8rem; color:var(--text-muted);">' + esc(curUser.email) + '</div></div>' +
        '</div>' +
        '<div style="display:flex; gap:0.4rem;">' +
        '<a class="btn btn-primary btn-sm" href="app.html#/overview">Vào học</a>' +
        '<button type="button" id="btn-login-logout" class="btn btn-secondary btn-sm">Đăng xuất</button>' +
        '</div>' +
        '</div>';
      document.getElementById('btn-login-logout')?.addEventListener('click', () => {
        Store.logoutAccount();
        signedBox.hidden = true;
        if (FX) FX.toast('Đã đăng xuất khỏi tài khoản cục bộ.', 'info');
      });
    }

    const form = document.getElementById('login-form');
    const fb = document.getElementById('login-feedback');
    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      const idEl = document.getElementById('login-id');
      const pwEl = document.getElementById('login-pw');
      idEl.classList.remove('is-invalid');
      pwEl.classList.remove('is-invalid');

      const res = Store.loginAccount({ identifier: idEl.value, password: pwEl.value });
      if (!res.ok) {
        if (!idEl.value.trim()) idEl.classList.add('is-invalid');
        if (!pwEl.value) pwEl.classList.add('is-invalid');
        fb.innerHTML = '<div class="callout callout-err" style="margin:0;">' + esc(res.error) + '</div>';
        return;
      }

      fb.innerHTML =
        '<div class="callout callout-ok" style="margin:0;">Đăng nhập thành công! Chào mừng <strong>' +
        esc(res.user.fullName) + '</strong> — đang chuyển vào không gian học...</div>';
      if (FX) {
        FX.burst();
        FX.toast('Đăng nhập thành công!', 'success');
      }
      setTimeout(() => {
        window.location.href = 'app.html#/overview';
      }, 650);
    });

    document.querySelectorAll('[data-quick-demo]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const res = Store.loginQuickDemo(btn.dataset.quickDemo);
        if (res.ok) {
          if (FX) {
            FX.burst();
            FX.toast('Đã đăng nhập nhanh: ' + res.user.fullName, 'success');
          }
          setTimeout(() => {
            window.location.href = 'app.html#/overview';
          }, 520);
        }
      });
    });
  }

  /* -------------------- 5. QUICK REGISTER PAGE -------------------- */
  if (pageType === 'register') {
    bindPasswordMeter('reg-pw', 'reg-pw-fill', 'reg-pw-text');
    const form = document.getElementById('register-form');
    const fb = document.getElementById('register-feedback');

    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      const nameEl = document.getElementById('reg-name');
      const emailEl = document.getElementById('reg-email');
      const roleEl = document.getElementById('reg-role');
      const pwEl = document.getElementById('reg-pw');
      const pw2El = document.getElementById('reg-pw2');
      const agreeEl = document.getElementById('reg-agree');

      [nameEl, emailEl, pwEl, pw2El].forEach((el) => el.classList.remove('is-invalid'));

      if (pwEl.value !== pw2El.value) {
        pw2El.classList.add('is-invalid');
        fb.innerHTML = '<div class="callout callout-err" style="margin:0;">Mật khẩu xác nhận không khớp.</div>';
        return;
      }
      if (!agreeEl.checked) {
        fb.innerHTML = '<div class="callout callout-warn" style="margin:0;">Hãy xác nhận hiểu cơ chế lưu cục bộ trước khi đăng ký.</div>';
        return;
      }

      const res = Store.registerAccount({
        fullName: nameEl.value,
        email: emailEl.value,
        password: pwEl.value,
        role: roleEl.value
      });

      if (!res.ok) {
        fb.innerHTML = '<div class="callout callout-err" style="margin:0;">' + esc(res.error) + '</div>';
        return;
      }

      fb.innerHTML =
        '<div class="callout callout-ok" style="margin:0;">Đăng ký thành công! Chào mừng <strong>' +
        esc(res.user.fullName) + '</strong> — đang chuyển đến không gian học...</div>';
      if (FX) {
        FX.burst();
        FX.toast('Tạo tài khoản MathHelp thành công!', 'success');
      }
      setTimeout(() => {
        window.location.href = 'app.html#/overview';
      }, 750);
    });
  }

  /* -------------------- 6. 3-STEP CREATE ACCOUNT WIZARD -------------------- */
  if (pageType === 'create') {
    bindPasswordMeter('wiz-pw', 'wiz-pw-fill', 'wiz-pw-text');

    let currentStep = 1;
    let selectedAvatar = Store.AVATAR_PRESETS[0].id;
    let selectedTheme = Store.getSettings().theme || 'light';
    let selectedAccent = Store.getSettings().accent || 'coral';

    const nameEl = document.getElementById('wiz-name');
    const emailEl = document.getElementById('wiz-email');
    const pwEl = document.getElementById('wiz-pw');
    const roleEl = document.getElementById('wiz-role');
    const goalEl = document.getElementById('wiz-goal');
    const fbEl = document.getElementById('wizard-feedback');
    const btnPrev = document.getElementById('btn-wiz-prev');
    const btnNext = document.getElementById('btn-wiz-next');
    const btnFinish = document.getElementById('btn-wiz-finish');

    // Render avatar picker buttons
    const avatarGrid = document.getElementById('wiz-avatar-grid');
    if (avatarGrid) {
      avatarGrid.innerHTML = Store.AVATAR_PRESETS.map(
        (av, idx) =>
          '<button type="button" class="avatar-pick-btn' + (idx === 0 ? ' active' : '') + '" ' +
          'data-pick-avatar="' + av.id + '" title="' + esc(av.label) + '" style="background:' + av.bg + ';">' +
          av.icon + '</button>'
      ).join('');

      avatarGrid.querySelectorAll('[data-pick-avatar]').forEach((btn) => {
        btn.addEventListener('click', () => {
          selectedAvatar = btn.dataset.pickAvatar;
          avatarGrid.querySelectorAll('[data-pick-avatar]').forEach((b) => b.classList.toggle('active', b === btn));
          updateCardPreview();
        });
      });
    }

    function updateCardPreview() {
      const av = Store.getAvatarPreset(selectedAvatar);
      const avEl = document.getElementById('card-preview-avatar');
      if (avEl) {
        avEl.style.background = av.bg;
        avEl.textContent = av.icon;
      }
      const nEl = document.getElementById('card-preview-name');
      const eEl = document.getElementById('card-preview-email');
      const gEl = document.getElementById('card-preview-goal');
      const rEl = document.getElementById('card-preview-role');
      if (nEl) nEl.textContent = nameEl.value.trim() || 'Tên học viên của bạn';
      if (eEl) eEl.textContent = emailEl.value.trim() || 'email@example.edu.vn';
      if (gEl) gEl.textContent = 'Mục tiêu: ' + (goalEl.value.trim() || 'Ôn tập chuyên sâu Bài 9, 10, 11, 13');
      if (rEl) rEl.textContent = roleEl.value === 'instructor' ? 'Giảng viên / Trợ giảng' : 'Sinh viên tự học';
    }

    [nameEl, emailEl, goalEl, roleEl].forEach((el) => {
      el?.addEventListener('input', updateCardPreview);
      el?.addEventListener('change', updateCardPreview);
    });

    // Live theme & accent preview inside Step 3
    document.querySelectorAll('[data-wiz-theme]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.wizTheme === selectedTheme);
      btn.addEventListener('click', () => {
        selectedTheme = btn.dataset.wizTheme;
        document.querySelectorAll('[data-wiz-theme]').forEach((b) => b.classList.toggle('active', b === btn));
        Store.updateSettings({ theme: selectedTheme });
      });
    });

    document.querySelectorAll('[data-wiz-accent]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.wizAccent === selectedAccent);
      btn.addEventListener('click', () => {
        selectedAccent = btn.dataset.wizAccent;
        document.querySelectorAll('[data-wiz-accent]').forEach((b) => b.classList.toggle('active', b === btn));
        Store.updateSettings({ accent: selectedAccent });
      });
    });

    function showStep(step) {
      currentStep = step;
      fbEl.innerHTML = '';
      document.querySelectorAll('[data-wizard-step]').forEach((pane) => {
        pane.hidden = Number(pane.dataset.wizardStep) !== step;
      });
      document.querySelectorAll('[data-step-ind]').forEach((ind) => {
        const n = Number(ind.dataset.stepInd);
        ind.classList.toggle('active', n === step);
        ind.classList.toggle('done', n < step);
      });
      btnPrev.hidden = step === 1;
      btnNext.hidden = step === 3;
      btnFinish.hidden = step !== 3;
      updateCardPreview();
    }

    btnNext?.addEventListener('click', () => {
      fbEl.innerHTML = '';
      if (currentStep === 1) {
        const name = nameEl.value.trim();
        const email = emailEl.value.trim();
        const pw = pwEl.value;
        if (name.length < 2) {
          fbEl.innerHTML = '<div class="callout callout-err" style="margin:0;">Vui lòng nhập họ và tên tối thiểu 2 ký tự.</div>';
          return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          fbEl.innerHTML = '<div class="callout callout-err" style="margin:0;">Vui lòng nhập địa chỉ email hợp lệ.</div>';
          return;
        }
        if (pw.length < 6) {
          fbEl.innerHTML = '<div class="callout callout-err" style="margin:0;">Mật khẩu cần tối thiểu 6 ký tự.</div>';
          return;
        }
      }
      showStep(Math.min(3, currentStep + 1));
    });

    btnPrev?.addEventListener('click', () => {
      showStep(Math.max(1, currentStep - 1));
    });

    document.getElementById('wizard-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const checkedChapters = Array.from(document.querySelectorAll('input[name="wiz-ch"]:checked')).map((i) => Number(i.value));
      const res = Store.registerAccount({
        fullName: nameEl.value,
        email: emailEl.value,
        password: pwEl.value,
        role: roleEl.value,
        avatar: selectedAvatar,
        goal: goalEl.value,
        focusChapters: checkedChapters.length ? checkedChapters : [9, 10, 11, 13],
        preferredTheme: selectedTheme,
        preferredAccent: selectedAccent
      });

      if (!res.ok) {
        fbEl.innerHTML = '<div class="callout callout-err" style="margin:0;">' + esc(res.error) + '</div>';
        if (res.error.includes('Email')) showStep(1);
        return;
      }

      fbEl.innerHTML =
        '<div class="callout callout-ok" style="margin:0;">Tạo tài khoản hoàn tất! Đang mở không gian học cho <strong>' +
        esc(res.user.fullName) + '</strong>...</div>';
      if (FX) {
        FX.burst();
        FX.toast('Chào mừng ' + res.user.fullName + ' đến với MathHelp!', 'success');
      }
      setTimeout(() => {
        window.location.href = 'app.html#/overview';
      }, 800);
    });

    showStep(1);
  }
})();
