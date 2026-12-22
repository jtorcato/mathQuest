import { SUBJECTS, TOPIC_NAMES } from './curriculum.js';
import {
  DIFFICULTY_META,
  getLevelProgress,
  getAccuracy,
  getEffectiveStreak,
  getTopicDifficulty,
  isDailyCompletedToday,
  getSubjectMastery,
  getAllBadges,
} from './gamification.js';
import {
  computeTopicDifficulties,
  getUnresolvedMistakes,
  formatDurationEs,
  formatDateTimeEs,
  formatModeNameEs,
} from './analytics.js';
import { renderQuestionVisual } from './visuals.js';
import {
  FICHA_REPASO_BLOCKS,
  getNextRecommendedBlock,
  getWorksheetStats,
} from './banks/ficha-repaso.js';

export function createUI() {
  const els = {
    screens: {
      home: document.getElementById('home'),
      ficha: document.getElementById('ficha'),
      game: document.getElementById('game'),
      progress: document.getElementById('progress'),
      profile: document.getElementById('profile'),
    },
    updateBanner: document.getElementById('updateBanner'),
    updateApplyBtn: document.getElementById('updateApplyBtn'),
    updateDismissBtn: document.getElementById('updateDismissBtn'),
    bottomNav: document.getElementById('bottomNav'),
    navButtons: [...document.querySelectorAll('#bottomNav button[data-screen]')],
    accountPill: document.getElementById('accountPill'),
    headerXP: document.getElementById('headerXP'),
    parentHomeBanner: document.getElementById('parentHomeBanner'),
    parentHomeDesc: document.getElementById('parentHomeDesc'),
    parentHomeActions: document.getElementById('parentHomeActions'),
    heroTitle: document.getElementById('heroTitle'),
    level: document.getElementById('level'),
    streak: document.getElementById('streak'),
    accuracy: document.getElementById('accuracy'),
    levelProgressText: document.getElementById('levelProgressText'),
    levelBar: document.getElementById('levelBar'),
    homeDifficultyChip: document.getElementById('homeDifficultyChip'),
    dailyStatus: document.getElementById('dailyStatus'),
    fichaHomeCount: document.getElementById('fichaHomeCount'),
    fichaHomeDesc: document.getElementById('fichaHomeDesc'),
    fichaProgressText: document.getElementById('fichaProgressText'),
    fichaProgressBar: document.getElementById('fichaProgressBar'),
    fichaDayBadge: document.getElementById('fichaDayBadge'),
    fichaPageMeta: document.getElementById('fichaPageMeta'),
    fichaSpotTitle: document.getElementById('fichaSpotTitle'),
    fichaTheoryHeading: document.getElementById('fichaTheoryHeading'),
    fichaTheorySummary: document.getElementById('fichaTheorySummary'),
    fichaTheorySteps: document.getElementById('fichaTheorySteps'),
    fichaTheoryExample: document.getElementById('fichaTheoryExample'),
    startFichaBlockBtn: document.getElementById('startFichaBlockBtn'),
    fichaList: document.getElementById('fichaList'),
    reviewCard: document.getElementById('reviewCard'),
    reviewCardDesc: document.getElementById('reviewCardDesc'),
    modules: document.getElementById('modules'),
    gameTitle: document.getElementById('gameTitle'),
    gameSub: document.getElementById('gameSub'),
    quizPlay: document.getElementById('quizPlay'),
    quizResult: document.getElementById('quizResult'),
    qcount: document.getElementById('qcount'),
    qdiff: document.getElementById('qdiff'),
    runXP: document.getElementById('runXP'),
    qbar: document.getElementById('qbar'),
    quizTheoryBox: document.getElementById('quizTheoryBox'),
    quizTheorySummary: document.getElementById('quizTheorySummary'),
    quizTheoryText: document.getElementById('quizTheoryText'),
    quizTheorySteps: document.getElementById('quizTheorySteps'),
    quizTheoryExample: document.getElementById('quizTheoryExample'),
    questionVisual: document.getElementById('questionVisual'),
    question: document.getElementById('question'),
    answers: document.getElementById('answers'),
    inputAnswerBox: document.getElementById('inputAnswerBox'),
    answerInput: document.getElementById('answerInput'),
    submitInputBtn: document.getElementById('submitInputBtn'),
    feedback: document.getElementById('feedback'),
    resolutionBox: document.getElementById('resolutionBox'),
    resolutionSteps: document.getElementById('resolutionSteps'),
    nextBtn: document.getElementById('nextBtn'),
    resultHomeBtn: document.getElementById('resultHomeBtn'),
    resultRetryBtn: document.getElementById('resultRetryBtn'),
    resultEmoji: document.getElementById('resultEmoji'),
    resultHeadline: document.getElementById('resultHeadline'),
    resultDetail: document.getElementById('resultDetail'),
    resultLevelUp: document.getElementById('resultLevelUp'),
    resultBonus: document.getElementById('resultBonus'),
    resultXP: document.getElementById('resultXP'),
    resultPct: document.getElementById('resultPct'),
    resultBadges: document.getElementById('resultBadges'),
    progressTitle: document.getElementById('progressTitle'),
    inspectBanner: document.getElementById('inspectBanner'),
    inspectBannerText: document.getElementById('inspectBannerText'),
    exitInspectBtn: document.getElementById('exitInspectBtn'),
    progressReviewBtn: document.getElementById('progressReviewBtn'),
    difficulties: document.getElementById('difficulties'),
    sessionHistory: document.getElementById('sessionHistory'),
    pXP: document.getElementById('pXP'),
    pAnswered: document.getElementById('pAnswered'),
    pCorrect: document.getElementById('pCorrect'),
    pAccuracy: document.getElementById('pAccuracy'),
    pStreak: document.getElementById('pStreak'),
    pBestStreak: document.getElementById('pBestStreak'),
    pPerfect: document.getElementById('pPerfect'),
    badgeCount: document.getElementById('badgeCount'),
    badges: document.getElementById('badges'),
    mastery: document.getElementById('mastery'),
    playerName: document.getElementById('playerName'),
    difficultyButtons: [...document.querySelectorAll('#difficultyGroup button[data-difficulty]')],
    difficultyDesc: document.getElementById('difficultyDesc'),
    syncBadge: document.getElementById('syncBadge'),
    authUnconfiguredNote: document.getElementById('authUnconfiguredNote'),
    authLoggedOutBox: document.getElementById('authLoggedOutBox'),
    authLoggedInBox: document.getElementById('authLoggedInBox'),
    authEmail: document.getElementById('authEmail'),
    authPassword: document.getElementById('authPassword'),
    signInBtn: document.getElementById('signInBtn'),
    signUpBtn: document.getElementById('signUpBtn'),
    signOutBtn: document.getElementById('signOutBtn'),
    authUserEmail: document.getElementById('authUserEmail'),
    parentEmailInput: document.getElementById('parentEmailInput'),
    saveParentBtn: document.getElementById('saveParentBtn'),
    removeParentBtn: document.getElementById('removeParentBtn'),
    parentLinkStatus: document.getElementById('parentLinkStatus'),
    linkedStudentsPanel: document.getElementById('linkedStudentsPanel'),
    linkedStudentsList: document.getElementById('linkedStudentsList'),
    toast: document.getElementById('toast'),
    modalBackdrop: document.getElementById('modalBackdrop'),
    modalTitle: document.getElementById('modalTitle'),
    modalBody: document.getElementById('modalBody'),
    modalConfirm: document.getElementById('modalConfirm'),
    modalCancel: document.getElementById('modalCancel'),
  };

  let toastTimer = null;
  let modalResolve = null;

  function showToast(message) {
    clearTimeout(toastTimer);
    els.toast.textContent = message;
    els.toast.classList.add('visible');
    toastTimer = setTimeout(() => {
      els.toast.classList.remove('visible');
    }, 3000);
  }

  function showUpdateBanner(onApply) {
    els.updateBanner.hidden = false;
    els.updateApplyBtn.onclick = () => {
      els.updateApplyBtn.disabled = true;
      els.updateApplyBtn.textContent = 'Actualizando…';
      onApply();
    };
    els.updateDismissBtn.onclick = () => {
      els.updateBanner.hidden = true;
    };
  }

  function closeModal(confirmed) {
    els.modalBackdrop.hidden = true;
    const resolve = modalResolve;
    modalResolve = null;
    if (resolve) resolve(confirmed);
  }

  els.modalConfirm.addEventListener('click', () => closeModal(true));
  els.modalCancel.addEventListener('click', () => closeModal(false));
  els.modalBackdrop.addEventListener('click', (event) => {
    if (event.target === els.modalBackdrop) closeModal(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !els.modalBackdrop.hidden) {
      closeModal(false);
    }
  });

  function showConfirm({ title, message, confirmLabel = 'Confirmar', cancelLabel = 'Cancelar' }) {
    els.modalTitle.textContent = title;
    els.modalBody.textContent = message;
    els.modalConfirm.textContent = confirmLabel;
    els.modalCancel.textContent = cancelLabel;
    els.modalBackdrop.hidden = false;
    els.modalCancel.focus();

    return new Promise((resolve) => {
      modalResolve = resolve;
    });
  }

  function showScreen(screenId) {
    for (const [id, section] of Object.entries(els.screens)) {
      section.classList.toggle('active', id === screenId);
    }

    const hideNav = screenId === 'game';
    els.bottomNav.hidden = hideNav;

    for (const btn of els.navButtons) {
      const isActive = btn.dataset.screen === screenId;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-current', isActive ? 'page' : 'false');
    }
  }

  function formatDays(n) {
    return n === 1 ? '1 día' : `${n} días`;
  }

  function renderAccountPill({ configured, user, name = '' }) {
    if (!configured) {
      els.accountPill.textContent = '📱 Local';
      els.accountPill.classList.remove('signed-in');
      els.accountPill.title = 'Modo local';
      return;
    }

    if (!user) {
      els.accountPill.textContent = '👤 Entrar';
      els.accountPill.classList.remove('signed-in');
      els.accountPill.title = 'Iniciar sesión o crear cuenta';
      return;
    }

    const shortLabel = name || (user.email ? user.email.split('@')[0] : 'Cuenta');
    els.accountPill.textContent = `☁️ ${shortLabel}`;
    els.accountPill.classList.add('signed-in');
    els.accountPill.title = `Conectado como ${user.email || shortLabel}`;
  }

  function renderStats(data) {
    const streak = getEffectiveStreak(data);
    const acc = getAccuracy(data.correct, data.answered);
    const lvl = getLevelProgress(data.xp);
    const diffMeta = DIFFICULTY_META[data.difficulty] || DIFFICULTY_META.auto;
    const dailyDone = isDailyCompletedToday(data);

    els.headerXP.textContent = String(data.xp);
    els.level.textContent = String(lvl.level);
    els.streak.textContent = `${streak} 🔥`;
    els.accuracy.textContent = acc === null ? '—' : `${acc}%`;

    els.levelProgressText.textContent = `${lvl.current} / ${lvl.target} XP para el nivel ${lvl.level + 1}`;
    els.levelBar.style.width = `${lvl.pct}%`;
    els.homeDifficultyChip.textContent = `${diffMeta.emoji} ${diffMeta.label}`;

    els.dailyStatus.textContent = dailyDone ? '✅ ¡Completada hoy!' : '+25 XP bono diario';
    els.dailyStatus.classList.toggle('completed', dailyDone);

    if (data.name) {
      els.heroTitle.textContent = `¡Hola, ${data.name}! Cada reto te hace más fuerte.`;
    } else {
      els.heroTitle.textContent = '¡Cada reto te hace más fuerte!';
    }

    const unresolved = getUnresolvedMistakes(data.mistakes);
    const difficulties = computeTopicDifficulties(data.byTopic, data.recentSessions, data.mistakes);
    const weakCount = difficulties.filter((d) => d.level === 'needs-work').length;

    const wsStats = getWorksheetStats(data.worksheetProgress);
    const nextBlock = getNextRecommendedBlock(data.worksheetProgress);
    els.fichaHomeCount.textContent = `${wsStats.completedCount}/${wsStats.totalBlocks}`;
    els.fichaHomeDesc.textContent = wsStats.allDone
      ? '🎉 ¡Ficha completa! Puedes repasar cualquier día cuando quieras.'
      : `Hoy toca: Día ${nextBlock.day} · ${nextBlock.title}`;

    if (unresolved.length > 0 || weakCount > 0) {
      els.reviewCard.hidden = false;
      if (unresolved.length > 0) {
        els.reviewCardDesc.textContent =
          unresolved.length === 1
            ? 'Tienes 1 fallo reciente listo para repasar y dominar.'
            : `Tienes ${unresolved.length} fallos recientes listos para repasar y dominar.`;
      } else {
        els.reviewCardDesc.textContent = `Refuerza ${weakCount === 1 ? 'el tema' : `los ${weakCount} temas`} donde más puedes mejorar.`;
      }
    } else {
      els.reviewCard.hidden = true;
    }
  }

  function renderDifficultyControl(data) {
    const activeKey = String(data.difficulty ?? 'auto');
    const meta = DIFFICULTY_META[data.difficulty] || DIFFICULTY_META.auto;

    for (const btn of els.difficultyButtons) {
      const isSelected = btn.dataset.difficulty === activeKey;
      btn.classList.toggle('active', isSelected);
      btn.setAttribute('aria-checked', isSelected ? 'true' : 'false');
    }

    els.difficultyDesc.textContent = `${meta.emoji} ${meta.label}: ${meta.desc}.`;
  }

  function renderFicha(data, selectedBlockId, onSelectBlock, onStartBlock) {
    const progress = data.worksheetProgress || {};
    const stats = getWorksheetStats(progress);
    const recommended = getNextRecommendedBlock(progress);
    const activeBlock =
      FICHA_REPASO_BLOCKS.find((b) => b.id === selectedBlockId) || recommended;

    els.fichaProgressText.textContent = `${stats.completedCount} de ${stats.totalBlocks} días completados`;
    els.fichaProgressBar.style.width = `${stats.pct}%`;

    const activeState = progress[activeBlock.id];
    if (activeState?.completedAt) {
      els.fichaDayBadge.className = 'status-badge mastered';
      els.fichaDayBadge.textContent = `✅ Día ${activeBlock.day} · Completado (${activeState.bestCorrect}/${activeState.total})`;
    } else if (activeBlock.id === recommended.id) {
      els.fichaDayBadge.className = 'status-badge in-progress';
      els.fichaDayBadge.textContent = `🎯 Toca hoy · Día ${activeBlock.day}`;
    } else {
      els.fichaDayBadge.className = 'status-badge in-progress';
      els.fichaDayBadge.textContent = `📅 Día ${activeBlock.day} de ${stats.totalBlocks}`;
    }

    els.fichaPageMeta.textContent = `Pág. ${activeBlock.page} · ${activeBlock.sectionTitle}`;
    els.fichaSpotTitle.textContent = `${activeBlock.emoji} ${activeBlock.title}`;
    els.fichaTheoryHeading.textContent = activeBlock.theory.heading;
    els.fichaTheorySummary.textContent = activeBlock.theory.summary;

    els.fichaTheorySteps.textContent = '';
    for (const stepText of activeBlock.theory.steps) {
      const li = document.createElement('li');
      li.textContent = stepText;
      els.fichaTheorySteps.appendChild(li);
    }
    els.fichaTheoryExample.textContent = activeBlock.theory.example;

    els.startFichaBlockBtn.textContent = activeState?.completedAt
      ? `Practicar de nuevo (${activeBlock.questions.length} preguntas)`
      : `Empezar Día ${activeBlock.day} (${activeBlock.questions.length} preguntas)`;
    els.startFichaBlockBtn.onclick = () => onStartBlock(activeBlock.id);

    els.fichaList.textContent = '';
    for (const block of FICHA_REPASO_BLOCKS) {
      const state = progress[block.id];
      const isDone = Boolean(state?.completedAt);
      const isToday = !stats.allDone && block.id === recommended.id;
      const isSelected = block.id === activeBlock.id;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `ficha-item${isSelected ? ' selected' : ''}${isDone ? ' done' : ''}`;
      btn.addEventListener('click', () => onSelectBlock(block.id));

      const main = document.createElement('div');
      main.className = 'ficha-item-main';

      const title = document.createElement('div');
      title.className = 'ficha-item-title';
      title.textContent = `Día ${block.day} · ${block.emoji} ${block.title}`;

      const sub = document.createElement('div');
      sub.className = 'ficha-item-sub';
      sub.textContent = `${block.sectionTitle} · ${block.questions.length} ejercicios`;

      main.append(title, sub);

      const badge = document.createElement('span');
      if (isDone) {
        badge.className = 'status-badge mastered';
        badge.textContent = `✅ ${state.bestCorrect}/${state.total}`;
      } else if (isToday) {
        badge.className = 'status-badge in-progress';
        badge.textContent = '🎯 Hoy';
      } else {
        badge.className = 'qchip';
        badge.textContent = 'Pendiente';
      }

      btn.append(main, badge);
      els.fichaList.appendChild(btn);
    }
  }

  function renderModules(data, onSelectSubject) {
    els.modules.textContent = '';

    for (const subject of SUBJECTS) {
      const mastery = getSubjectMastery(subject, data.byTopic);
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `module${subject.available ? '' : ' locked'}`;
      card.dataset.subjectId = subject.id;
      card.addEventListener('click', () => onSelectSubject(subject.id));

      const emoji = document.createElement('div');
      emoji.className = 'emoji';
      emoji.textContent = subject.emoji;

      const title = document.createElement('h3');
      title.textContent = subject.name;

      const desc = document.createElement('p');
      desc.textContent = subject.desc;

      const tag = document.createElement('p');
      tag.className = `module-tag ${subject.available ? 'ready' : 'pending'}`;
      tag.textContent = subject.tag;

      const bar = document.createElement('div');
      bar.className = 'bar';
      const fill = document.createElement('span');
      fill.style.width = `${mastery.pct}%`;
      bar.appendChild(fill);

      card.append(emoji, title, desc, tag, bar);
      els.modules.appendChild(card);
    }
  }

  function renderDifficulties(data, { readOnly = false } = {}) {
    const list = computeTopicDifficulties(data.byTopic, data.recentSessions, data.mistakes);
    const unresolved = getUnresolvedMistakes(data.mistakes);
    els.difficulties.textContent = '';

    if (list.length === 0) {
      els.progressReviewBtn.hidden = true;
      const empty = document.createElement('p');
      empty.className = 'empty-note';
      empty.textContent = 'Completa tu primer reto para ver aquí tus puntos fuertes y dificultades.';
      els.difficulties.appendChild(empty);
      return;
    }

    const hasTargets = unresolved.length > 0 || list.some((d) => d.level !== 'mastered');
    els.progressReviewBtn.hidden = readOnly || !hasTargets;

    for (const item of list.slice(0, 6)) {
      const row = document.createElement('div');
      row.className = 'diff-row';

      const head = document.createElement('div');
      head.className = 'diff-row-head';

      const title = document.createElement('b');
      title.textContent = item.topicName;

      const badge = document.createElement('span');
      badge.className = `status-badge ${item.level}`;
      badge.textContent = item.statusLabel;

      head.append(title, badge);

      const parts = [`Precisión: ${item.accuracyPct}% (${item.correct}/${item.answered})`];
      if (item.unresolvedMistakes > 0) {
        parts.push(
          item.unresolvedMistakes === 1
            ? '1 fallo sin repasar'
            : `${item.unresolvedMistakes} fallos sin repasar`
        );
      }
      if (item.avgTimeSec !== null) {
        parts.push(`${String(item.avgTimeSec).replace('.', ',')} s/preg.`);
      }

      const meta = document.createElement('div');
      meta.className = 'diff-row-meta';
      meta.textContent = parts.join(' · ');

      row.append(head, meta);
      els.difficulties.appendChild(row);
    }
  }

  function renderSessionHistory(sessions = []) {
    els.sessionHistory.textContent = '';
    if (!Array.isArray(sessions) || sessions.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'empty-note';
      empty.textContent =
        'Todavía no hay retos registrados en el historial. Al terminar un reto, aquí aparecerán todas las preguntas y respuestas.';
      els.sessionHistory.appendChild(empty);
      return;
    }

    const list = document.createElement('div');
    list.className = 'history-list';

    for (const session of sessions.slice(0, 20)) {
      const details = document.createElement('details');
      details.className = 'history-item';

      const summary = document.createElement('summary');
      const left = document.createElement('div');

      const title = document.createElement('div');
      title.className = 'history-title';
      title.textContent = formatModeNameEs(session.modeId);

      const total = session.totalQuestions || (session.items ? session.items.length : 10);
      const correct = session.correctCount || 0;
      const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
      const totalXp = (session.xpEarned || 0) + (session.bonusXP || 0);

      const sub = document.createElement('div');
      sub.className = 'history-sub';
      sub.textContent = `${formatDateTimeEs(session.finishedAt)} · ${formatDurationEs(session.durationSec)} · +${totalXp} XP`;

      left.append(title, sub);

      const score = document.createElement('span');
      score.className = `history-score ${pct >= 80 ? 'good' : pct >= 50 ? 'mid' : 'low'}`;
      score.textContent = `${correct}/${total} (${pct}%)`;

      summary.append(left, score);
      details.appendChild(summary);

      if (Array.isArray(session.items) && session.items.length > 0) {
        const qaList = document.createElement('div');
        qaList.className = 'qa-list';

        for (const item of session.items) {
          const card = document.createElement('div');
          card.className = `qa-item${item.isCorrect ? '' : ' wrong'}`;

          const prompt = document.createElement('div');
          prompt.className = 'qa-prompt';
          prompt.textContent = `${item.isCorrect ? '✅' : '❌'} ${item.prompt}`;

          const tierMeta = DIFFICULTY_META[item.difficulty] || DIFFICULTY_META[2];
          const sec =
            typeof item.responseTimeMs === 'number'
              ? `${String(Math.round((item.responseTimeMs / 1000) * 10) / 10).replace('.', ',')} s`
              : '';
          const meta = document.createElement('div');
          meta.className = 'qa-meta';
          meta.textContent = [
            TOPIC_NAMES[item.topic] || item.topic,
            `${tierMeta.emoji} ${tierMeta.label}`,
            sec,
          ]
            .filter(Boolean)
            .join(' · ');

          const ansLine = document.createElement('div');
          if (item.isCorrect) {
            const okSpan = document.createElement('span');
            okSpan.className = 'qa-ans-right';
            okSpan.textContent = `Respuesta: ${item.selectedAnswer}`;
            ansLine.appendChild(okSpan);
          } else {
            const wrongSpan = document.createElement('span');
            wrongSpan.className = 'qa-ans-wrong';
            wrongSpan.textContent = `Respondió: ${item.selectedAnswer}`;
            const sep = document.createTextNode(' · ');
            const rightSpan = document.createElement('span');
            rightSpan.className = 'qa-ans-right';
            rightSpan.textContent = `Correcta: ${item.correctAnswer}`;
            ansLine.append(wrongSpan, sep, rightSpan);
          }

          card.append(prompt, meta, ansLine);

          if (!item.isCorrect && item.explain) {
            const exp = document.createElement('div');
            exp.className = 'qa-explain';
            exp.textContent = `💡 ${item.explain}`;
            card.appendChild(exp);
          }

          qaList.appendChild(card);
        }

        details.appendChild(qaList);
      }

      list.appendChild(details);
    }

    els.sessionHistory.appendChild(list);
  }

  function renderProgress(data, { readOnly = false, studentLabel = '' } = {}) {
    if (readOnly && studentLabel) {
      els.progressTitle.textContent = `👀 Progreso de ${studentLabel}`;
      els.inspectBannerText.textContent = `👀 Viendo a ${studentLabel} (solo lectura)`;
      els.inspectBanner.hidden = false;
    } else {
      els.progressTitle.textContent = '🏆 Tu progreso';
      els.inspectBanner.hidden = true;
    }

    const streak = getEffectiveStreak(data);
    const bestStreak = Math.max(streak, data.bestStreak || 0);
    const acc = getAccuracy(data.correct, data.answered);

    els.pXP.textContent = `${data.xp} XP`;
    els.pAnswered.textContent = String(data.answered);
    els.pCorrect.textContent = String(data.correct);
    els.pAccuracy.textContent = acc === null ? '—' : `${acc}%`;
    els.pStreak.textContent = formatDays(streak);
    els.pBestStreak.textContent = formatDays(bestStreak);
    els.pPerfect.textContent = String(data.perfectQuizzes || 0);

    renderDifficulties(data, { readOnly });
    renderSessionHistory(data.recentSessions || []);

    const allBadges = getAllBadges(data);
    const unlockedCount = allBadges.filter((b) => b.unlocked).length;
    els.badgeCount.textContent = `${unlockedCount}/${allBadges.length}`;

    els.badges.textContent = '';
    for (const badge of allBadges) {
      const item = document.createElement('div');
      item.className = `badgeitem${badge.unlocked ? '' : ' locked'}`;

      const icon = document.createElement('span');
      icon.className = 'badge-icon';
      icon.textContent = badge.unlocked ? badge.icon : '🔒';

      const title = document.createElement('span');
      title.className = 'badge-title';
      title.textContent = badge.label;

      const hint = document.createElement('span');
      hint.className = 'badge-hint';
      hint.textContent = badge.unlocked ? '¡Desbloqueada!' : badge.hint;

      item.append(icon, title, hint);
      els.badges.appendChild(item);
    }

    els.mastery.textContent = '';
    for (const subject of SUBJECTS) {
      const mastery = getSubjectMastery(subject, data.byTopic);
      const row = document.createElement('div');
      row.className = 'rowline mastery-row';

      const header = document.createElement('div');
      header.className = 'mastery-head';

      const name = document.createElement('span');
      name.textContent = `${subject.emoji} ${subject.name}`;

      const value = document.createElement('b');
      value.textContent = mastery.total > 0 ? `${mastery.pct}%` : 'Sin datos';

      header.append(name, value);

      const bar = document.createElement('div');
      bar.className = 'bar';
      const fill = document.createElement('span');
      fill.style.width = `${mastery.pct}%`;
      bar.appendChild(fill);

      row.append(header, bar);

      if (subject.available && subject.topics.length > 0) {
        const topicList = document.createElement('div');
        topicList.className = 'topic-list';

        for (const topic of subject.topics) {
          const stats = data.byTopic[topic] || { a: 0, c: 0 };
          const pct = stats.a > 0 ? Math.round((stats.c / stats.a) * 100) : null;
          const tier = getTopicDifficulty(topic, data);
          const tierMeta = DIFFICULTY_META[tier];

          const topicRow = document.createElement('div');
          topicRow.className = 'topic-item';

          const topicLabel = document.createElement('span');
          topicLabel.textContent = TOPIC_NAMES[topic] || topic;

          const topicMeta = document.createElement('span');
          topicMeta.className = 'topic-meta';
          topicMeta.textContent =
            pct === null
              ? `${tierMeta.emoji} Sin datos`
              : `${tierMeta.emoji} ${pct}% (${stats.c}/${stats.a})`;

          topicRow.append(topicLabel, topicMeta);
          topicList.appendChild(topicRow);
        }

        row.appendChild(topicList);
      }

      els.mastery.appendChild(row);
    }
  }

  function renderQuizHeader(title, subtitle) {
    els.gameTitle.textContent = title;
    els.gameSub.textContent = subtitle;
    els.quizPlay.hidden = false;
    els.quizResult.hidden = true;
  }

  function renderQuestion(session, onAnswer) {
    const q = session.questions[session.index];
    const total = session.questions.length;
    const format = q.format || 'choice';
    const tierMeta = DIFFICULTY_META[q.difficulty] || DIFFICULTY_META[2];
    const topicLabel = TOPIC_NAMES[q.topic] || '';

    let modeTag = '';
    if (q.source === 'worksheet') {
      modeTag = `📋 Día ${session.worksheetDay} · `;
    } else if (q.source === 'mistake-review') {
      modeTag = '🔁 Fallo anterior · ';
    } else if (format === 'boolean') {
      modeTag = '✅/❌ V o F · ';
    } else if (format === 'input') {
      modeTag = '⌨️ Escribe · ';
    } else if (q.visual) {
      modeTag = '🎨 Visual · ';
    } else if (q.source === 'ai-bank') {
      modeTag = '💡 Problema · ';
    }

    els.qcount.textContent = `Pregunta ${session.index + 1}/${total}`;
    els.qdiff.textContent = topicLabel
      ? `${modeTag}${tierMeta.emoji} ${tierMeta.label} · ${topicLabel}`
      : `${modeTag}${tierMeta.emoji} ${tierMeta.label}`;
    els.qbar.style.width = `${(session.index / total) * 100}%`;
    els.runXP.textContent = String(session.xp);
    els.question.textContent = q.q;
    els.nextBtn.hidden = true;
    els.nextBtn.textContent =
      session.index === total - 1 ? 'Ver resultado →' : 'Siguiente →';

    // Reset resolution box for the new question
    els.resolutionBox.hidden = true;
    els.resolutionSteps.textContent = '';

    // Show concise theory explanation box for worksheet exercises
    if (session.theory) {
      els.quizTheoryBox.hidden = false;
      els.quizTheoryBox.open = session.index === 0;
      els.quizTheorySummary.textContent = `📖 ${session.theory.heading} (toca para ver u ocultar)`;
      els.quizTheoryText.textContent = session.theory.summary;
      els.quizTheorySteps.textContent = '';
      for (const s of session.theory.steps) {
        const li = document.createElement('li');
        li.textContent = s;
        els.quizTheorySteps.appendChild(li);
      }
      els.quizTheoryExample.textContent = session.theory.example;
    } else {
      els.quizTheoryBox.hidden = true;
      els.quizTheoryBox.open = false;
    }

    // Render optional inline SVG visual
    els.questionVisual.textContent = '';
    const svg = renderQuestionVisual(q.visual);
    if (svg) {
      els.questionVisual.appendChild(svg);
      els.questionVisual.hidden = false;
    } else {
      els.questionVisual.hidden = true;
    }

    if (format === 'input') {
      els.answers.hidden = true;
      els.answers.textContent = '';
      els.inputAnswerBox.hidden = false;
      els.answerInput.value = '';
      els.answerInput.disabled = false;
      els.answerInput.classList.remove('correct', 'wrong');
      els.submitInputBtn.disabled = false;
      els.feedback.textContent = 'Escribe el resultado y pulsa Comprobar.';

      const submit = () => {
        const val = els.answerInput.value.trim();
        if (!val) {
          els.feedback.textContent = 'Escribe una respuesta primero.';
          els.answerInput.focus();
          return;
        }
        onAnswer(null, val);
      };

      els.submitInputBtn.onclick = submit;
      els.answerInput.onkeydown = (event) => {
        if (event.key === 'Enter') {
          event.preventDefault();
          submit();
        }
      };
      return;
    }

    els.inputAnswerBox.hidden = true;
    els.answers.hidden = false;
    els.answers.classList.toggle('boolean', format === 'boolean');
    els.feedback.textContent =
      format === 'boolean' ? '¿Es verdadero o falso?' : 'Elige una respuesta.';
    els.answers.textContent = '';

    for (const option of q.opts) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'answer';
      btn.dataset.value = option;
      btn.textContent =
        format === 'boolean'
          ? option === 'Verdadero'
            ? '✅ Verdadero'
            : '❌ Falso'
          : option;
      btn.addEventListener('click', () => onAnswer(btn, option));
      els.answers.appendChild(btn);
    }
  }

  function renderAnswerOutcome(session, clickedBtn, outcome) {
    const q = session.questions[session.index];
    const format = q?.format || 'choice';
    const total = session.questions.length;
    els.qbar.style.width = `${((session.index + 1) / total) * 100}%`;
    els.runXP.textContent = String(session.xp);

    if (format === 'input') {
      els.answerInput.disabled = true;
      els.submitInputBtn.disabled = true;
      els.answerInput.classList.add(outcome.isCorrect ? 'correct' : 'wrong');
      const prefix = outcome.isCorrect
        ? `✨ ¡Muy bien! +${outcome.xpEarned} XP. `
        : `💡 La respuesta correcta es ${outcome.correctAnswer}. `;
      els.feedback.textContent = prefix + outcome.explain;
      els.nextBtn.hidden = false;
      return;
    }

    const buttons = els.answers.querySelectorAll('.answer');
    for (const btn of buttons) {
      btn.disabled = true;
      if (btn.dataset.value === outcome.correctAnswer) {
        btn.classList.add('correct');
      }
    }

    if (!outcome.isCorrect && clickedBtn) {
      clickedBtn.classList.add('wrong');
    }

    const prefix = outcome.isCorrect
      ? `✨ ¡Muy bien! +${outcome.xpEarned} XP. `
      : '💡 ¡Buen intento! ';
    els.feedback.textContent = prefix + outcome.explain;

    if (Array.isArray(outcome.steps) && outcome.steps.length > 0) {
      els.resolutionSteps.textContent = '';
      for (const line of outcome.steps) {
        const li = document.createElement('li');
        li.textContent = line;
        els.resolutionSteps.appendChild(li);
      }
      els.resolutionBox.hidden = false;
    } else {
      els.resolutionBox.hidden = true;
    }

    els.nextBtn.hidden = false;
  }

  function renderQuizResult(summary) {
    els.quizPlay.hidden = true;
    els.quizResult.hidden = false;
    els.resultEmoji.textContent = summary.emoji;
    els.resultHeadline.textContent = summary.headline;
    els.resultDetail.textContent = `Has acertado ${summary.correct} de ${summary.total} preguntas.`;
    els.resultXP.textContent = `+${summary.xp}`;
    els.resultPct.textContent = `${summary.pct}%`;

    if (summary.isWorksheet) {
      els.resultHomeBtn.textContent = 'Volver a la ficha';
      els.resultRetryBtn.textContent =
        summary.worksheetDay && summary.worksheetDay < FICHA_REPASO_BLOCKS.length
          ? `Siguiente (Día ${summary.worksheetDay + 1}) →`
          : 'Repetir bloque';
    } else {
      els.resultHomeBtn.textContent = 'Volver al inicio';
      els.resultRetryBtn.textContent = 'Otra ronda';
    }

    if (summary.leveledUp && summary.newLevel) {
      els.resultLevelUp.textContent = `🎉 ¡Has subido al Nivel ${summary.newLevel}!`;
      els.resultLevelUp.hidden = false;
    } else {
      els.resultLevelUp.hidden = true;
    }

    if (summary.bonusXP > 0) {
      els.resultBonus.textContent =
        summary.bonusLabel || `🚀 ¡Bono! +${summary.bonusXP} XP`;
      els.resultBonus.hidden = false;
    } else {
      els.resultBonus.hidden = true;
    }

    if (summary.newBadges && summary.newBadges.length > 0) {
      els.resultBadges.textContent = '';
      for (const badge of summary.newBadges) {
        const pill = document.createElement('div');
        pill.className = 'celebration';
        pill.textContent = `${badge.icon} Nueva medalla: ${badge.label}`;
        els.resultBadges.appendChild(pill);
      }
      els.resultBadges.hidden = false;
    } else {
      els.resultBadges.hidden = true;
    }
  }

  function setProfileName(name) {
    els.playerName.value = name || '';
  }

  function getProfileName() {
    return els.playerName.value.trim().slice(0, 20);
  }

  function renderAuthState({ configured, user, syncing = false, parentEmail = null, name = '' }) {
    renderAccountPill({ configured, user, name });

    if (!configured) {
      els.syncBadge.textContent = '📱 Modo local';
      els.syncBadge.classList.remove('synced');
      els.authUnconfiguredNote.hidden = false;
      els.authLoggedOutBox.hidden = true;
      els.authLoggedInBox.hidden = true;
      return;
    }

    els.authUnconfiguredNote.hidden = true;

    if (!user) {
      els.syncBadge.textContent = '📱 Sin conectar';
      els.syncBadge.classList.remove('synced');
      els.authLoggedOutBox.hidden = false;
      els.authLoggedInBox.hidden = true;
      els.linkedStudentsPanel.hidden = true;
      els.parentHomeBanner.hidden = true;
      return;
    }

    els.syncBadge.textContent = syncing ? '⏳ Sincronizando…' : '☁️ Sincronizado';
    els.syncBadge.classList.toggle('synced', !syncing);
    els.authLoggedOutBox.hidden = true;
    els.authLoggedInBox.hidden = false;
    els.authUserEmail.textContent = user.email || '—';

    els.parentEmailInput.value = parentEmail || '';
    els.removeParentBtn.hidden = !parentEmail;
    els.parentLinkStatus.textContent = parentEmail
      ? `✅ Acceso de solo lectura autorizado para ${parentEmail}.`
      : 'Ningún correo de padre/tutor autorizado todavía.';
  }

  function setAuthBusy(isBusy) {
    els.signInBtn.disabled = isBusy;
    els.signUpBtn.disabled = isBusy;
    els.signOutBtn.disabled = isBusy;
  }

  function getAuthCredentials() {
    return {
      email: els.authEmail.value.trim(),
      password: els.authPassword.value,
    };
  }

  function clearAuthPassword() {
    els.authPassword.value = '';
  }

  function getParentEmailInput() {
    return els.parentEmailInput.value.trim();
  }

  function renderLinkedStudents(students, onInspectStudent) {
    if (!Array.isArray(students) || students.length === 0) {
      els.linkedStudentsPanel.hidden = true;
      els.linkedStudentsList.textContent = '';
      els.parentHomeBanner.hidden = true;
      els.parentHomeActions.textContent = '';
      return;
    }

    els.linkedStudentsPanel.hidden = false;
    els.linkedStudentsList.textContent = '';
    els.parentHomeBanner.hidden = false;
    els.parentHomeActions.textContent = '';

    for (const student of students) {
      const label = student.name || student.email || 'Estudiante';

      // Home quick button for parents
      const quickBtn = document.createElement('button');
      quickBtn.type = 'button';
      quickBtn.className = 'primary small-btn';
      quickBtn.textContent = `📊 Ver ${label}`;
      quickBtn.addEventListener('click', () => onInspectStudent(student));
      els.parentHomeActions.appendChild(quickBtn);

      // Detailed card in Settings
      const card = document.createElement('div');
      card.className = 'student-card';

      const head = document.createElement('div');
      head.className = 'student-card-head';

      const name = document.createElement('b');
      name.textContent = label;

      const xp = document.createElement('span');
      xp.className = 'qchip';
      xp.textContent = `⭐ ${student.xp} XP · Nivel ${getLevelProgress(student.xp).level}`;

      head.append(name, xp);

      const acc = getAccuracy(student.correct, student.answered);
      const streak = getEffectiveStreak(student);
      const meta = document.createElement('div');
      meta.className = 'student-card-meta';
      meta.textContent = `Preguntas: ${student.answered} · Precisión: ${acc === null ? '—' : `${acc}%`} · Racha: ${formatDays(streak)}`;

      const inspectBtn = document.createElement('button');
      inspectBtn.type = 'button';
      inspectBtn.className = 'primary small-btn';
      inspectBtn.textContent = '📊 Ver historial y dificultades';
      inspectBtn.addEventListener('click', () => onInspectStudent(student));

      card.append(head, meta, inspectBtn);
      els.linkedStudentsList.appendChild(card);
    }
  }

  return {
    els,
    showScreen,
    showToast,
    showUpdateBanner,
    showConfirm,
    renderStats,
    renderDifficultyControl,
    renderFicha,
    renderModules,
    renderProgress,
    renderQuizHeader,
    renderQuestion,
    renderAnswerOutcome,
    renderQuizResult,
    renderAuthState,
    setAuthBusy,
    getAuthCredentials,
    clearAuthPassword,
    getParentEmailInput,
    renderLinkedStudents,
    setProfileName,
    getProfileName,
  };
}
