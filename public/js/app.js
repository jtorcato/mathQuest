import { getSubjectById, getTopicsForMode } from './curriculum.js';
import {
  FICHA_REPASO_BLOCKS,
  getWorksheetBlockById,
  getNextRecommendedBlock,
} from './banks/ficha-repaso.js';
import {
  loadData,
  saveData,
  clearData,
  createDefaultData,
  mergePlayerData,
  appendLocalSession,
  markLocalMistakesResolved,
  recordSeenBankIds,
  normalizeEmail,
} from './storage.js';
import {
  DIFFICULTY_META,
  applyQuizCompletionRewards,
} from './gamification.js';
import {
  createQuizSession,
  createReviewQuizSession,
  createWorksheetQuizSession,
  submitAnswer,
  advanceSession,
  buildSessionRecord,
  extractSessionMistakes,
  getQuizSummary,
} from './quiz.js';
import {
  initCloud,
  signInWithEmail,
  signUpWithEmail,
  signOutUser,
  loadRemoteProfile,
  saveRemoteProfile,
  saveSessionAndMistakes,
  loadUserSessions,
  loadUserMistakes,
  loadLinkedStudents,
  formatAuthErrorEs,
} from './cloud.js';
import { isFirebaseConfigured } from './firebase-config.js';
import { createUI } from './ui.js';

let playerData = loadData();
let currentSession = null;
let currentUser = null;
let cloudConfigured = isFirebaseConfigured();
let inspectedStudent = null;
let selectedFichaBlockId = null;

const ui = createUI();

function syncViews() {
  ui.renderStats(playerData);
  ui.renderDifficultyControl(playerData);
  ui.renderFicha(playerData, selectedFichaBlockId, selectFichaBlock, startWorksheetBlock);
  ui.renderModules(playerData, startQuiz);
  if (inspectedStudent) {
    ui.renderProgress(inspectedStudent.data, {
      readOnly: true,
      studentLabel: inspectedStudent.label,
    });
  } else {
    ui.renderProgress(playerData);
  }
  ui.setProfileName(playerData.name);
  ui.renderAuthState({
    configured: cloudConfigured,
    user: currentUser,
    parentEmail: playerData.parentEmail,
    name: playerData.name,
  });
}

async function persistProfileToCloud() {
  if (!currentUser) return;
  try {
    await saveRemoteProfile(currentUser.uid, playerData, currentUser);
  } catch {
    // Offline persistence or transient failure: localStorage remains authoritative until reconnected
  }
}

function selectFichaBlock(blockId) {
  selectedFichaBlockId = blockId;
  ui.renderFicha(playerData, selectedFichaBlockId, selectFichaBlock, startWorksheetBlock);
  document.getElementById('fichaSpotlight')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function startWorksheetBlock(blockId) {
  const block = getWorksheetBlockById(blockId) || getNextRecommendedBlock(playerData.worksheetProgress);
  if (!block) return;

  inspectedStudent = null;
  selectedFichaBlockId = block.id;
  currentSession = createWorksheetQuizSession(block, playerData);

  ui.renderQuizHeader(
    `📋 Día ${block.day} · ${block.title}`,
    `${block.sectionTitle} · ${block.questions.length} ejercicios paso a paso`
  );
  ui.showScreen('game');
  ui.renderQuestion(currentSession, handleAnswer);
}

function navigate(screenId) {
  if (screenId === 'home') {
    inspectedStudent = null;
    ui.renderStats(playerData);
    ui.renderModules(playerData, startQuiz);
  } else if (screenId === 'ficha') {
    inspectedStudent = null;
    selectedFichaBlockId = getNextRecommendedBlock(playerData.worksheetProgress).id;
    ui.renderFicha(playerData, selectedFichaBlockId, selectFichaBlock, startWorksheetBlock);
  } else if (screenId === 'progress') {
    if (inspectedStudent) {
      ui.renderProgress(inspectedStudent.data, {
        readOnly: true,
        studentLabel: inspectedStudent.label,
      });
    } else {
      ui.renderProgress(playerData);
    }
  } else if (screenId === 'profile') {
    inspectedStudent = null;
    ui.setProfileName(playerData.name);
    ui.renderDifficultyControl(playerData);
    ui.renderAuthState({
      configured: cloudConfigured,
      user: currentUser,
      parentEmail: playerData.parentEmail,
      name: playerData.name,
    });
  }
  ui.showScreen(screenId);
}

function startQuiz(modeId) {
  inspectedStudent = null;

  if (modeId === 'review') {
    currentSession = createReviewQuizSession(playerData);
    ui.renderQuizHeader('🔁 Repaso de fallos', '10 retos personalizados · ¡Refuerza tus puntos débiles!');
    ui.showScreen('game');
    ui.renderQuestion(currentSession, handleAnswer);
    return;
  }

  if (modeId !== 'daily') {
    const subject = getSubjectById(modeId);
    if (!subject || !subject.available) {
      ui.showToast(
        'Esta unidad está en el programa, pero activaremos sus ejercicios cuando incorporemos sus páginas.'
      );
      return;
    }
  }

  const topics = getTopicsForMode(modeId);
  currentSession = createQuizSession(modeId, topics, playerData);

  const title =
    modeId === 'daily'
      ? '🚀 Despegue diario'
      : getSubjectById(modeId).name;
  const diffMeta = DIFFICULTY_META[playerData.difficulty] || DIFFICULTY_META.auto;

  ui.renderQuizHeader(title, `10 retos · Modo ${diffMeta.label}`);
  ui.showScreen('game');
  ui.renderQuestion(currentSession, handleAnswer);
}

function handleAnswer(btn, selectedValue) {
  const outcome = submitAnswer(currentSession, selectedValue, playerData);
  if (!outcome) return;

  saveData(playerData);
  ui.renderStats(playerData);
  ui.renderAnswerOutcome(currentSession, btn, outcome);
}

function handleNextQuestion() {
  if (!currentSession) return;
  const step = advanceSession(currentSession);
  if (!step.done) {
    ui.renderQuestion(currentSession, handleAnswer);
    return;
  }

  const rewards = applyQuizCompletionRewards(playerData, currentSession);
  const sessionRecord = buildSessionRecord(currentSession, rewards);
  const mistakes = extractSessionMistakes(sessionRecord);
  const resolvedIds = currentSession.resolvedMistakeIds || [];
  const seenBankIdsThisRun = currentSession.seenBankIdsThisRun || [];

  markLocalMistakesResolved(playerData, resolvedIds);
  recordSeenBankIds(playerData, seenBankIdsThisRun);
  appendLocalSession(playerData, sessionRecord, mistakes);
  saveData(playerData);

  if (currentUser) {
    saveRemoteProfile(currentUser.uid, playerData, currentUser).catch(() => {});
    saveSessionAndMistakes(currentUser.uid, sessionRecord, mistakes, resolvedIds).catch(() => {});
  }

  ui.renderStats(playerData);
  ui.renderFicha(playerData, selectedFichaBlockId, selectFichaBlock, startWorksheetBlock);
  ui.renderModules(playerData, startQuiz);
  ui.renderProgress(playerData);
  ui.renderQuizResult(getQuizSummary(currentSession, rewards));
}

async function handleInspectStudent(student) {
  const label = student.name || student.email || 'Estudiante';
  ui.showToast(`Cargando historial de ${label}…`);
  try {
    const [freshProfile, sessions, mistakes] = await Promise.all([
      loadRemoteProfile(student.uid),
      loadUserSessions(student.uid, 30),
      loadUserMistakes(student.uid, 50),
    ]);
    const combined = {
      ...(freshProfile || student),
      recentSessions: sessions,
      mistakes,
    };
    inspectedStudent = { uid: student.uid, label, data: combined };
    navigate('progress');
  } catch {
    ui.showToast(`No se pudo cargar el historial de ${label}. Comprueba tu conexión.`);
  }
}

function handleExitInspect() {
  inspectedStudent = null;
  ui.renderProgress(playerData);
}

function handleSaveName() {
  playerData.name = ui.getProfileName();
  saveData(playerData);
  persistProfileToCloud();
  ui.renderStats(playerData);
  ui.renderAuthState({
    configured: cloudConfigured,
    user: currentUser,
    parentEmail: playerData.parentEmail,
    name: playerData.name,
  });
  ui.showToast('¡Nombre guardado!');
}

function handleDifficultyChange(rawValue) {
  playerData.difficulty = rawValue === 'auto' ? 'auto' : Number(rawValue);
  saveData(playerData);
  persistProfileToCloud();
  ui.renderStats(playerData);
  ui.renderDifficultyControl(playerData);
  const meta = DIFFICULTY_META[playerData.difficulty] || DIFFICULTY_META.auto;
  ui.showToast(`Dificultad cambiada a ${meta.emoji} ${meta.label}`);
}

async function handleAuthSubmit(isSignUp) {
  const { email, password } = ui.getAuthCredentials();
  if (!normalizeEmail(email)) {
    ui.showToast('Introduce un correo electrónico válido.');
    return;
  }
  if (!password || password.length < 6) {
    ui.showToast('La contraseña debe tener al menos 6 caracteres.');
    return;
  }

  ui.setAuthBusy(true);
  try {
    if (isSignUp) {
      await signUpWithEmail(email, password, playerData.name);
      ui.showToast('¡Cuenta creada y sincronizada!');
    } else {
      await signInWithEmail(email, password);
      ui.showToast('¡Sesión iniciada!');
    }
    ui.clearAuthPassword();
  } catch (err) {
    ui.showToast(formatAuthErrorEs(err));
  } finally {
    ui.setAuthBusy(false);
  }
}

async function handleSignOut() {
  ui.setAuthBusy(true);
  try {
    await signOutUser();
    currentUser = null;
    inspectedStudent = null;
    clearData();
    playerData = createDefaultData();
    currentSession = null;
    ui.renderLinkedStudents([], handleInspectStudent);
    syncViews();
    ui.showToast('Sesión cerrada.');
  } catch {
    ui.showToast('No se pudo cerrar la sesión.');
  } finally {
    ui.setAuthBusy(false);
  }
}

async function handleSaveParentEmail() {
  if (!currentUser) return;
  const raw = ui.getParentEmailInput();
  const normalized = normalizeEmail(raw);
  if (!normalized) {
    ui.showToast('Introduce un correo válido para el padre o tutor.');
    return;
  }
  if (normalized === currentUser.email) {
    ui.showToast('Usa un correo distinto al del estudiante.');
    return;
  }

  playerData.parentEmail = normalized;
  saveData(playerData);
  await persistProfileToCloud();
  ui.renderAuthState({
    configured: cloudConfigured,
    user: currentUser,
    parentEmail: playerData.parentEmail,
    name: playerData.name,
  });
  ui.showToast('Acceso de solo lectura autorizado.');
}

async function handleRemoveParentEmail() {
  if (!currentUser) return;
  playerData.parentEmail = null;
  saveData(playerData);
  await persistProfileToCloud();
  ui.renderAuthState({
    configured: cloudConfigured,
    user: currentUser,
    parentEmail: null,
    name: playerData.name,
  });
  ui.showToast('Acceso de padres revocado.');
}

async function handleAuthStateChange(user) {
  currentUser = user;
  inspectedStudent = null;

  if (!user) {
    ui.renderLinkedStudents([], handleInspectStudent);
    ui.renderAuthState({
      configured: cloudConfigured,
      user: null,
      parentEmail: null,
      name: playerData.name,
    });
    return;
  }

  ui.renderAuthState({
    configured: cloudConfigured,
    user,
    syncing: true,
    parentEmail: playerData.parentEmail,
    name: playerData.name,
  });

  try {
    const [remoteProfile, remoteSessions, remoteMistakes] = await Promise.all([
      loadRemoteProfile(user.uid),
      loadUserSessions(user.uid, 30),
      loadUserMistakes(user.uid, 50),
    ]);

    const merged = mergePlayerData(
      playerData,
      remoteProfile
        ? { ...remoteProfile, recentSessions: remoteSessions, mistakes: remoteMistakes }
        : null,
      user.uid
    );
    if (!merged.name && user.displayName) {
      merged.name = user.displayName.slice(0, 20);
    }

    playerData = merged;
    saveData(playerData);
    await saveRemoteProfile(user.uid, playerData, user);

    const linkedStudents = await loadLinkedStudents(user.email);
    ui.renderLinkedStudents(linkedStudents, handleInspectStudent);
  } catch {
    // Offline fallback: stay signed in with local cache
  }

  syncViews();
}

async function handleResetProgress() {
  const confirmed = await ui.showConfirm({
    title: 'Reiniciar progreso',
    message:
      '¿Seguro que quieres borrar todo tu progreso, XP, racha y medallas de este dispositivo?',
    confirmLabel: 'Sí, reiniciar',
    cancelLabel: 'Cancelar',
  });

  if (!confirmed) return;

  clearData();
  const preservedOwner = currentUser ? currentUser.uid : null;
  const preservedParent = playerData.parentEmail;
  playerData = createDefaultData();
  playerData.ownerUid = preservedOwner;
  playerData.parentEmail = preservedParent;
  currentSession = null;
  inspectedStudent = null;
  saveData(playerData);
  await persistProfileToCloud();
  syncViews();
  navigate('home');
  ui.showToast('Progreso reiniciado.');
}

function bindEvents() {
  document.getElementById('accountPill').addEventListener('click', () => navigate('profile'));
  document.getElementById('openFichaBtn').addEventListener('click', () => navigate('ficha'));
  document.getElementById('dailyBtn').addEventListener('click', () => startQuiz('daily'));
  document.getElementById('reviewBtn').addEventListener('click', () => startQuiz('review'));
  document.getElementById('progressReviewBtn').addEventListener('click', () => startQuiz('review'));
  document.getElementById('exitInspectBtn').addEventListener('click', handleExitInspect);
  document.getElementById('nextBtn').addEventListener('click', handleNextQuestion);
  document.getElementById('resultHomeBtn').addEventListener('click', () => {
    navigate(currentSession?.worksheetBlockId ? 'ficha' : 'home');
  });
  document.getElementById('resultRetryBtn').addEventListener('click', () => {
    if (!currentSession) return;
    if (currentSession.worksheetBlockId) {
      const nextDay = (currentSession.worksheetDay || 1) + 1;
      const nextBlock = FICHA_REPASO_BLOCKS.find((b) => b.day === nextDay);
      startWorksheetBlock(nextBlock ? nextBlock.id : currentSession.worksheetBlockId);
      return;
    }
    startQuiz(currentSession.modeId);
  });
  document.getElementById('saveNameBtn').addEventListener('click', handleSaveName);
  document.getElementById('resetProgressBtn').addEventListener('click', handleResetProgress);
  document.getElementById('homeDifficultyChip').addEventListener('click', () => navigate('profile'));

  document.getElementById('signInBtn').addEventListener('click', () => handleAuthSubmit(false));
  document.getElementById('signUpBtn').addEventListener('click', () => handleAuthSubmit(true));
  document.getElementById('signOutBtn').addEventListener('click', handleSignOut);
  document.getElementById('saveParentBtn').addEventListener('click', handleSaveParentEmail);
  document.getElementById('removeParentBtn').addEventListener('click', handleRemoveParentEmail);

  document.querySelectorAll('[data-back-home]').forEach((btn) => {
    btn.addEventListener('click', () => navigate('home'));
  });

  for (const btn of ui.els.navButtons) {
    btn.addEventListener('click', () => {
      if (btn.dataset.screen === 'progress') inspectedStudent = null;
      navigate(btn.dataset.screen);
    });
  }

  for (const btn of ui.els.difficultyButtons) {
    btn.addEventListener('click', () => handleDifficultyChange(btn.dataset.difficulty));
  }

  ui.els.playerName.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') handleSaveName();
  });

  ui.els.authPassword.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') handleAuthSubmit(false);
  });
}

function registerServiceWorker() {
  if (!('serviceWorker' in navigator) || location.protocol === 'file:') {
    return;
  }

  let refreshing = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (refreshing) return;
    refreshing = true;
    location.reload();
  });

  const promptUpdate = (worker) => {
    if (!worker) return;
    ui.showUpdateBanner(() => {
      worker.postMessage({ type: 'SKIP_WAITING' });
    });
  };

  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('./sw.js')
      .then((registration) => {
        if (registration.waiting) {
          promptUpdate(registration.waiting);
        }

        registration.addEventListener('updatefound', () => {
          const installing = registration.installing;
          if (!installing) return;
          installing.addEventListener('statechange', () => {
            if (installing.state === 'installed' && navigator.serviceWorker.controller) {
              promptUpdate(installing);
            }
          });
        });
      })
      .catch(() => {});
  });
}

bindEvents();
syncViews();
navigate('home');
registerServiceWorker();
initCloud(handleAuthStateChange).then(({ configured }) => {
  cloudConfigured = configured;
  ui.renderAuthState({
    configured: cloudConfigured,
    user: currentUser,
    parentEmail: playerData.parentEmail,
    name: playerData.name,
  });
});
