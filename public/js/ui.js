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

export function createUI() {
  const els = {
    screens: {
      home: document.getElementById('home'),
      game: document.getElementById('game'),
      progress: document.getElementById('progress'),
      profile: document.getElementById('profile'),
    },
    updateBanner: document.getElementById('updateBanner'),
    updateApplyBtn: document.getElementById('updateApplyBtn'),
    updateDismissBtn: document.getElementById('updateDismissBtn'),
    bottomNav: document.getElementById('bottomNav'),
    navButtons: [...document.querySelectorAll('#bottomNav button[data-screen]')],
    headerXP: document.getElementById('headerXP'),
    heroTitle: document.getElementById('heroTitle'),
    level: document.getElementById('level'),
    streak: document.getElementById('streak'),
    accuracy: document.getElementById('accuracy'),
    levelProgressText: document.getElementById('levelProgressText'),
    levelBar: document.getElementById('levelBar'),
    homeDifficultyChip: document.getElementById('homeDifficultyChip'),
    dailyStatus: document.getElementById('dailyStatus'),
    modules: document.getElementById('modules'),
    gameTitle: document.getElementById('gameTitle'),
    gameSub: document.getElementById('gameSub'),
    quizPlay: document.getElementById('quizPlay'),
    quizResult: document.getElementById('quizResult'),
    qcount: document.getElementById('qcount'),
    qdiff: document.getElementById('qdiff'),
    runXP: document.getElementById('runXP'),
    qbar: document.getElementById('qbar'),
    question: document.getElementById('question'),
    answers: document.getElementById('answers'),
    feedback: document.getElementById('feedback'),
    nextBtn: document.getElementById('nextBtn'),
    resultEmoji: document.getElementById('resultEmoji'),
    resultHeadline: document.getElementById('resultHeadline'),
    resultDetail: document.getElementById('resultDetail'),
    resultLevelUp: document.getElementById('resultLevelUp'),
    resultBonus: document.getElementById('resultBonus'),
    resultXP: document.getElementById('resultXP'),
    resultPct: document.getElementById('resultPct'),
    resultBadges: document.getElementById('resultBadges'),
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

  function renderProgress(data) {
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
    const tierMeta = DIFFICULTY_META[q.difficulty] || DIFFICULTY_META[2];
    const topicLabel = TOPIC_NAMES[q.topic] || '';

    els.qcount.textContent = `Pregunta ${session.index + 1}/${total}`;
    els.qdiff.textContent = topicLabel
      ? `${tierMeta.emoji} ${tierMeta.label} · ${topicLabel}`
      : `${tierMeta.emoji} ${tierMeta.label}`;
    els.qbar.style.width = `${(session.index / total) * 100}%`;
    els.runXP.textContent = String(session.xp);
    els.question.textContent = q.q;
    els.feedback.textContent = 'Elige una respuesta.';
    els.nextBtn.hidden = true;
    els.nextBtn.textContent =
      session.index === total - 1 ? 'Ver resultado →' : 'Siguiente →';

    els.answers.textContent = '';
    for (const option of q.opts) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'answer';
      btn.textContent = option;
      btn.addEventListener('click', () => onAnswer(btn, option));
      els.answers.appendChild(btn);
    }
  }

  function renderAnswerOutcome(session, clickedBtn, outcome) {
    const total = session.questions.length;
    els.qbar.style.width = `${((session.index + 1) / total) * 100}%`;
    els.runXP.textContent = String(session.xp);

    const buttons = els.answers.querySelectorAll('.answer');
    for (const btn of buttons) {
      btn.disabled = true;
      if (btn.textContent === outcome.correctAnswer) {
        btn.classList.add('correct');
      }
    }

    if (!outcome.isCorrect) {
      clickedBtn.classList.add('wrong');
    }

    const prefix = outcome.isCorrect
      ? `✨ ¡Muy bien! +${outcome.xpEarned} XP. `
      : '💡 ¡Buen intento! ';
    els.feedback.textContent = prefix + outcome.explain;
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

    if (summary.leveledUp && summary.newLevel) {
      els.resultLevelUp.textContent = `🎉 ¡Has subido al Nivel ${summary.newLevel}!`;
      els.resultLevelUp.hidden = false;
    } else {
      els.resultLevelUp.hidden = true;
    }

    if (summary.bonusXP > 0) {
      els.resultBonus.textContent = `🚀 ¡Bono de misión diaria! +${summary.bonusXP} XP`;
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

  return {
    els,
    showScreen,
    showToast,
    showUpdateBanner,
    showConfirm,
    renderStats,
    renderDifficultyControl,
    renderModules,
    renderProgress,
    renderQuizHeader,
    renderQuestion,
    renderAnswerOutcome,
    renderQuizResult,
    setProfileName,
    getProfileName,
  };
}
