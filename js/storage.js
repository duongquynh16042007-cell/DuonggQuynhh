/* ==========================================================================
   MathHelp — Local Browser Persistence (Progress, Local Accounts & Settings)
   ========================================================================== */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'mathhelp_demo_state_v1';

  const DEFAULT_SETTINGS = {
    theme: 'light',            // 'light' | 'dark' | 'system'
    accent: 'coral',           // 'coral' | 'blue' | 'cyan' | 'violet' | 'emerald'
    animations: true,          // UI scroll/micro animations
    motion3d: true,            // Auto-rotate 3D mathematical models
    tiltHover: true,           // 3D pointer tilt effect on cards
    particles: true,           // Ambient geometric lattice in hero/auth
    rotationSpeed: 1.0,        // 0.4 .. 2.0
    fontScale: 'md',           // 'sm' | 'md' | 'lg'
    readingWidth: 'standard',  // 'compact' | 'standard' | 'wide'
    showSlideNotes: true       // Display slide verification callouts
  };

  const AVATAR_PRESETS = [
    { id: 'coral-stack', label: 'San hô Algo', bg: 'linear-gradient(135deg, #e2705a, #c9523c)', icon: '◈' },
    { id: 'cyan-prism', label: 'Lăng kính Cyan', bg: 'linear-gradient(135deg, #0e7490, #2563eb)', icon: '✦' },
    { id: 'ink-matrix', label: 'Mực than', bg: 'linear-gradient(135deg, #2a2b2f, #4b4d55)', icon: '⊞' },
    { id: 'emerald-vec', label: 'Vector Lục bảo', bg: 'linear-gradient(135deg, #059669, #0d9488)', icon: '↗' },
    { id: 'amber-sigma', label: 'Kỳ dị Hổ phách', bg: 'linear-gradient(135deg, #d97706, #b45309)', icon: 'Σ' },
    { id: 'violet-lambda', label: 'Trị riêng Tím', bg: 'linear-gradient(135deg, #6d28d9, #9333ea)', icon: 'λ' }
  ];

  function hashLocalSecret(input) {
    // Deterministic local-only digest for demo browser storage (not for server security)
    const str = 'mh_local_v2::' + String(input || '');
    let h1 = 0x811c9dc5;
    let h2 = 0x9e3779b9;
    for (let i = 0; i < str.length; i++) {
      const c = str.charCodeAt(i);
      h1 ^= c;
      h1 = Math.imul(h1, 0x01000193);
      h2 = Math.imul(h2 ^ (c + i), 0x85ebca6b);
    }
    return ((h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0'));
  }

  function cloneDefault() {
    return {
      role: 'student',
      lastLessonId: 9,
      lessonStatus: {},
      quizResults: {},
      feedbackNotes: [],
      settings: Object.assign({}, DEFAULT_SETTINGS),
      accounts: [],
      currentUserId: null
    };
  }

  function normalizeSettings(raw) {
    const s = Object.assign({}, DEFAULT_SETTINGS, raw && typeof raw === 'object' ? raw : {});
    if (!['light', 'dark', 'system'].includes(s.theme)) s.theme = 'light';
    if (!['coral', 'blue', 'cyan', 'violet', 'emerald'].includes(s.accent)) s.accent = 'coral';
    if (!['sm', 'md', 'lg'].includes(s.fontScale)) s.fontScale = 'md';
    if (!['compact', 'standard', 'wide'].includes(s.readingWidth)) s.readingWidth = 'standard';
    s.animations = Boolean(s.animations);
    s.motion3d = Boolean(s.motion3d);
    s.tiltHover = Boolean(s.tiltHover);
    s.particles = Boolean(s.particles);
    s.showSlideNotes = Boolean(s.showSlideNotes);
    const spd = Number(s.rotationSpeed);
    s.rotationSpeed = Number.isFinite(spd) ? Math.max(0.2, Math.min(2.4, spd)) : 1.0;
    return s;
  }

  function safeRead() {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return cloneDefault();
      const parsed = JSON.parse(raw);
      return {
        role: ['guest', 'student', 'instructor'].includes(parsed.role) ? parsed.role : 'student',
        lastLessonId: Number(parsed.lastLessonId) || 9,
        lessonStatus: parsed.lessonStatus && typeof parsed.lessonStatus === 'object' ? parsed.lessonStatus : {},
        quizResults: parsed.quizResults && typeof parsed.quizResults === 'object' ? parsed.quizResults : {},
        feedbackNotes: Array.isArray(parsed.feedbackNotes) ? parsed.feedbackNotes : [],
        settings: normalizeSettings(parsed.settings),
        accounts: Array.isArray(parsed.accounts) ? parsed.accounts : [],
        currentUserId: parsed.currentUserId || null
      };
    } catch (e) {
      return cloneDefault();
    }
  }

  function emitChange(kind, data) {
    try {
      global.dispatchEvent(new CustomEvent('mathhelp:statechange', { detail: { kind, data } }));
    } catch (e) {
      // Ignore in restricted environments
    }
  }

  function safeWrite(data, kind) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      emitChange(kind || 'update', data);
      return true;
    } catch (e) {
      return false;
    }
  }

  function getState() {
    return safeRead();
  }

  /* -------------------- Role & Lesson Progress -------------------- */
  function setRole(role) {
    const allowed = ['guest', 'student', 'instructor'];
    const data = safeRead();
    data.role = allowed.includes(role) ? role : 'student';
    const user = data.accounts.find((a) => a.id === data.currentUserId);
    if (user && data.role !== 'guest') {
      user.role = data.role;
    }
    safeWrite(data, 'role');
    return data;
  }

  function getRoleLabel(role) {
    if (role === 'guest') return 'Chế độ Khách';
    if (role === 'instructor') return 'Giảng viên (Xem trước)';
    return 'Sinh viên (Demo cục bộ)';
  }

  function getLessonStatus(lessonId) {
    const data = safeRead();
    return data.lessonStatus[String(lessonId)] || 'not_started';
  }

  function setLessonStatus(lessonId, status) {
    const data = safeRead();
    if (data.role !== 'guest') {
      data.lessonStatus[String(lessonId)] = status;
      data.lastLessonId = Number(lessonId);
      safeWrite(data, 'progress');
    }
    return data;
  }

  function touchLesson(lessonId) {
    const data = safeRead();
    data.lastLessonId = Number(lessonId);
    if (data.role !== 'guest' && !data.lessonStatus[String(lessonId)]) {
      data.lessonStatus[String(lessonId)] = 'in_progress';
    }
    safeWrite(data, 'progress');
    return data;
  }

  function recordQuizResult(qid, isCorrect) {
    const data = safeRead();
    if (data.role === 'guest') return data;
    const prev = data.quizResults[qid] || { correct: false, attempts: 0 };
    data.quizResults[qid] = {
      correct: prev.correct || Boolean(isCorrect),
      attempts: prev.attempts + 1
    };
    safeWrite(data, 'quiz');
    return data;
  }

  function addFeedback(entry) {
    const data = safeRead();
    data.feedbackNotes.unshift({
      name: entry.name,
      topic: entry.topic,
      message: entry.message,
      createdAt: new Date().toLocaleString('vi-VN')
    });
    if (data.feedbackNotes.length > 15) {
      data.feedbackNotes = data.feedbackNotes.slice(0, 15);
    }
    safeWrite(data, 'feedback');
    return data;
  }

  function clearFeedback() {
    const data = safeRead();
    data.feedbackNotes = [];
    safeWrite(data, 'feedback');
    return data;
  }

  function resetProgress() {
    const data = safeRead();
    data.lessonStatus = {};
    data.quizResults = {};
    data.lastLessonId = 9;
    safeWrite(data, 'progress');
    return data;
  }

  /* -------------------- Website Settings -------------------- */
  function getSettings() {
    return safeRead().settings;
  }

  function updateSettings(patch) {
    const data = safeRead();
    data.settings = normalizeSettings(Object.assign({}, data.settings, patch));
    safeWrite(data, 'settings');
    return data.settings;
  }

  function resetSettings() {
    const data = safeRead();
    data.settings = Object.assign({}, DEFAULT_SETTINGS);
    safeWrite(data, 'settings');
    return data.settings;
  }

  /* -------------------- Local Account Management -------------------- */
  function getAvatarPreset(avatarId) {
    return AVATAR_PRESETS.find((p) => p.id === avatarId) || AVATAR_PRESETS[0];
  }

  function sanitizeUser(acc) {
    if (!acc) return null;
    return {
      id: acc.id,
      fullName: acc.fullName,
      email: acc.email,
      username: acc.username || acc.email.split('@')[0],
      role: acc.role || 'student',
      avatar: acc.avatar || 'cyan-prism',
      goal: acc.goal || 'Ôn tập chuyên sâu Bài 9, 10, 11, 13',
      focusChapters: Array.isArray(acc.focusChapters) ? acc.focusChapters : [9, 10, 11, 13],
      createdAt: acc.createdAt || ''
    };
  }

  function getCurrentUser() {
    const data = safeRead();
    if (!data.currentUserId) return null;
    const found = data.accounts.find((a) => a.id === data.currentUserId);
    return sanitizeUser(found);
  }

  function getAccountsCount() {
    return safeRead().accounts.length;
  }

  function registerAccount(payload) {
    const fullName = String(payload.fullName || '').trim();
    const email = String(payload.email || '').trim().toLowerCase();
    const password = String(payload.password || '');
    const role = ['student', 'instructor'].includes(payload.role) ? payload.role : 'student';

    if (fullName.length < 2) {
      return { ok: false, error: 'Họ và tên cần tối thiểu 2 ký tự.' };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { ok: false, error: 'Email chưa đúng định dạng hợp lệ.' };
    }
    if (password.length < 6) {
      return { ok: false, error: 'Mật khẩu cần tối thiểu 6 ký tự.' };
    }

    const data = safeRead();
    const exists = data.accounts.some((a) => a.email === email);
    if (exists) {
      return { ok: false, error: 'Email này đã được đăng ký trên trình duyệt. Hãy chuyển sang trang Đăng nhập.' };
    }

    const newAcc = {
      id: 'usr_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6),
      fullName,
      email,
      username: String(payload.username || email.split('@')[0]).trim(),
      passwordHash: hashLocalSecret(password),
      role,
      avatar: payload.avatar || AVATAR_PRESETS[data.accounts.length % AVATAR_PRESETS.length].id,
      goal: String(payload.goal || 'Nắm vững trọng tâm Bài 9, 10, 11, 13').trim(),
      focusChapters: Array.isArray(payload.focusChapters) && payload.focusChapters.length
        ? payload.focusChapters
        : [9, 10, 11, 13],
      createdAt: new Date().toLocaleString('vi-VN')
    };

    data.accounts.push(newAcc);
    data.currentUserId = newAcc.id;
    data.role = role;
    if (payload.preferredTheme) {
      data.settings = normalizeSettings(Object.assign({}, data.settings, { theme: payload.preferredTheme }));
    }
    if (payload.preferredAccent) {
      data.settings = normalizeSettings(Object.assign({}, data.settings, { accent: payload.preferredAccent }));
    }
    safeWrite(data, 'account');
    return { ok: true, user: sanitizeUser(newAcc) };
  }

  function loginAccount(payload) {
    const identifier = String(payload.identifier || payload.email || '').trim().toLowerCase();
    const password = String(payload.password || '');
    if (!identifier || !password) {
      return { ok: false, error: 'Vui lòng nhập đầy đủ email/tên đăng nhập và mật khẩu.' };
    }

    const data = safeRead();
    const found = data.accounts.find(
      (a) => a.email === identifier || String(a.username || '').toLowerCase() === identifier
    );
    if (!found) {
      return {
        ok: false,
        error: 'Không tìm thấy tài khoản trên trình duyệt này. Bạn có thể tạo tài khoản mới hoặc dùng nút Đăng nhập Demo nhanh.'
      };
    }
    if (found.passwordHash !== hashLocalSecret(password)) {
      return { ok: false, error: 'Mật khẩu chưa chính xác. Vui lòng thử lại.' };
    }

    data.currentUserId = found.id;
    data.role = found.role || 'student';
    safeWrite(data, 'account');
    return { ok: true, user: sanitizeUser(found) };
  }

  function loginQuickDemo(role) {
    const targetRole = role === 'instructor' ? 'instructor' : 'student';
    const email = targetRole === 'instructor' ? 'giangvien.demo@mathhelp.local' : 'sinhvien.demo@mathhelp.local';
    const fullName = targetRole === 'instructor' ? 'TS. Nguyễn Minh (Demo)' : 'Minh Anh — K65 CNTT';
    const data = safeRead();
    let acc = data.accounts.find((a) => a.email === email);
    if (!acc) {
      acc = {
        id: 'demo_' + targetRole,
        fullName,
        email,
        username: targetRole === 'instructor' ? 'giangvien_demo' : 'sinhvien_demo',
        passwordHash: hashLocalSecret('mathhelp123'),
        role: targetRole,
        avatar: targetRole === 'instructor' ? 'violet-orb' : 'cyan-prism',
        goal: targetRole === 'instructor'
          ? 'Trình chiếu ví dụ & đối chiếu slide Đại số tuyến tính'
          : 'Ôn thi đạt điểm cao 4 chương trọng tâm (Bài 9, 10, 11, 13)',
        focusChapters: [9, 10, 11, 13],
        createdAt: new Date().toLocaleString('vi-VN')
      };
      data.accounts.push(acc);
    }
    data.currentUserId = acc.id;
    data.role = targetRole;
    safeWrite(data, 'account');
    return { ok: true, user: sanitizeUser(acc) };
  }

  function logoutAccount() {
    const data = safeRead();
    data.currentUserId = null;
    safeWrite(data, 'account');
    return true;
  }

  function updateProfile(patch) {
    const data = safeRead();
    const acc = data.accounts.find((a) => a.id === data.currentUserId);
    if (!acc) return { ok: false, error: 'Chưa có tài khoản đang đăng nhập.' };

    if (patch.fullName !== undefined) {
      const name = String(patch.fullName).trim();
      if (name.length < 2) return { ok: false, error: 'Họ và tên cần tối thiểu 2 ký tự.' };
      acc.fullName = name;
    }
    if (patch.role && ['student', 'instructor'].includes(patch.role)) {
      acc.role = patch.role;
      data.role = patch.role;
    }
    if (patch.avatar) acc.avatar = patch.avatar;
    if (patch.goal !== undefined) acc.goal = String(patch.goal).trim();
    if (Array.isArray(patch.focusChapters) && patch.focusChapters.length) {
      acc.focusChapters = patch.focusChapters;
    }

    safeWrite(data, 'account');
    return { ok: true, user: sanitizeUser(acc) };
  }

  function changePassword(currentPassword, newPassword) {
    const data = safeRead();
    const acc = data.accounts.find((a) => a.id === data.currentUserId);
    if (!acc) return { ok: false, error: 'Chưa có tài khoản đang đăng nhập.' };
    if (acc.passwordHash !== hashLocalSecret(currentPassword)) {
      return { ok: false, error: 'Mật khẩu hiện tại không đúng.' };
    }
    if (String(newPassword || '').length < 6) {
      return { ok: false, error: 'Mật khẩu mới cần tối thiểu 6 ký tự.' };
    }
    acc.passwordHash = hashLocalSecret(newPassword);
    safeWrite(data, 'account');
    return { ok: true };
  }

  function exportAllData() {
    const data = safeRead();
    // Omit password hashes in exported backup for cleanliness
    const safeExport = Object.assign({}, data, {
      exportedAt: new Date().toISOString(),
      app: 'MathHelp',
      accounts: data.accounts.map(sanitizeUser)
    });
    return JSON.stringify(safeExport, null, 2);
  }

  function importProgressAndSettings(jsonStr) {
    try {
      const parsed = JSON.parse(String(jsonStr || ''));
      if (!parsed || typeof parsed !== 'object') {
        return { ok: false, error: 'Tệp JSON không hợp lệ.' };
      }
      const data = safeRead();
      if (parsed.lessonStatus && typeof parsed.lessonStatus === 'object') {
        data.lessonStatus = parsed.lessonStatus;
      }
      if (parsed.quizResults && typeof parsed.quizResults === 'object') {
        data.quizResults = parsed.quizResults;
      }
      if (parsed.lastLessonId) {
        data.lastLessonId = Number(parsed.lastLessonId) || 9;
      }
      if (parsed.settings && typeof parsed.settings === 'object') {
        data.settings = normalizeSettings(parsed.settings);
      }
      safeWrite(data, 'import');
      return { ok: true };
    } catch (e) {
      return { ok: false, error: 'Không thể đọc dữ liệu JSON. Vui lòng kiểm tra định dạng tệp.' };
    }
  }

  function getSummary(totalLessons, coreIds, totalQuizzes) {
    const data = safeRead();
    let completed = 0;
    let inProgress = 0;
    let coreCompleted = 0;
    const coreSet = new Set(coreIds || [9, 10, 11, 13]);

    Object.keys(data.lessonStatus).forEach((idStr) => {
      const st = data.lessonStatus[idStr];
      if (st === 'completed') {
        completed++;
        if (coreSet.has(Number(idStr))) coreCompleted++;
      } else if (st === 'in_progress') {
        inProgress++;
      }
    });

    let quizSolved = 0;
    Object.keys(data.quizResults).forEach((qid) => {
      if (data.quizResults[qid] && data.quizResults[qid].correct) quizSolved++;
    });

    const pct = totalLessons > 0 ? Math.round((completed / totalLessons) * 100) : 0;
    const user = getCurrentUser();
    return {
      role: data.role,
      roleLabel: user ? user.fullName : getRoleLabel(data.role),
      user,
      lastLessonId: data.lastLessonId || 9,
      completed,
      inProgress,
      totalLessons,
      pct,
      coreCompleted,
      coreTotal: coreSet.size,
      quizSolved,
      totalQuizzes: totalQuizzes || 0
    };
  }

  global.MathHelpStorage = {
    AVATAR_PRESETS,
    DEFAULT_SETTINGS,
    getState,
    setRole,
    getRoleLabel,
    getLessonStatus,
    setLessonStatus,
    touchLesson,
    recordQuizResult,
    addFeedback,
    clearFeedback,
    resetProgress,
    getSummary,
    getSettings,
    updateSettings,
    resetSettings,
    getAvatarPreset,
    getCurrentUser,
    getAccountsCount,
    registerAccount,
    loginAccount,
    loginQuickDemo,
    logoutAccount,
    updateProfile,
    changePassword,
    exportAllData,
    importProgressAndSettings
  };
})(window);
