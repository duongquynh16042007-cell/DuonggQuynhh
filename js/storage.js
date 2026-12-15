/* ==========================================================================
   MathHelp — Local Browser Persistence (Demo Progress via localStorage)
   ========================================================================== */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'mathhelp_demo_state_v1';

  const DEFAULT_DATA = {
    role: 'student', // 'guest' | 'student' | 'instructor'
    lastLessonId: 9,
    lessonStatus: {
      // 'not_started' | 'in_progress' | 'completed'
    },
    quizResults: {
      // [qid]: { correct: boolean, attempts: number }
    },
    feedbackNotes: []
  };

  function safeRead() {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return cloneDefault();
      const parsed = JSON.parse(raw);
      return {
        role: parsed.role || 'student',
        lastLessonId: parsed.lastLessonId || 9,
        lessonStatus: parsed.lessonStatus && typeof parsed.lessonStatus === 'object' ? parsed.lessonStatus : {},
        quizResults: parsed.quizResults && typeof parsed.quizResults === 'object' ? parsed.quizResults : {},
        feedbackNotes: Array.isArray(parsed.feedbackNotes) ? parsed.feedbackNotes : []
      };
    } catch (e) {
      return cloneDefault();
    }
  }

  function cloneDefault() {
    return {
      role: DEFAULT_DATA.role,
      lastLessonId: DEFAULT_DATA.lastLessonId,
      lessonStatus: {},
      quizResults: {},
      feedbackNotes: []
    };
  }

  function safeWrite(data) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      return true;
    } catch (e) {
      return false;
    }
  }

  function getState() {
    return safeRead();
  }

  function setRole(role) {
    const allowed = ['guest', 'student', 'instructor'];
    const data = safeRead();
    data.role = allowed.includes(role) ? role : 'student';
    safeWrite(data);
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
      safeWrite(data);
    }
    return data;
  }

  function touchLesson(lessonId) {
    const data = safeRead();
    data.lastLessonId = Number(lessonId);
    if (data.role !== 'guest' && !data.lessonStatus[String(lessonId)]) {
      data.lessonStatus[String(lessonId)] = 'in_progress';
    }
    safeWrite(data);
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
    safeWrite(data);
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
    safeWrite(data);
    return data;
  }

  function resetProgress() {
    const data = safeRead();
    data.lessonStatus = {};
    data.quizResults = {};
    data.lastLessonId = 9;
    safeWrite(data);
    return data;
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
    return {
      role: data.role,
      roleLabel: getRoleLabel(data.role),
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
    getState,
    setRole,
    getRoleLabel,
    getLessonStatus,
    setLessonStatus,
    touchLesson,
    recordQuizResult,
    addFeedback,
    resetProgress,
    getSummary
  };
})(window);
