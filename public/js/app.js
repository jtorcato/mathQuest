import { getSubjectById, getTopicsForMode } from './curriculum.js';
import { loadData, saveData, clearData, createDefaultData } from './storage.js';
import {
  DIFFICULTY_META,
  applyQuizCompletionRewards,
} from './gamification.js';
import {
  createQuizSession,
  submitAnswer,
  advanceSession,
  getQuizSummary,
} from './quiz.js';
import { createUI } from './ui.js';

let playerData = loadData();
let currentSession = null;

const ui = createUI();

function syncViews() {
  ui.renderStats(playerData);
  ui.renderDifficultyControl(playerData);
  ui.renderModules(playerData, startQuiz);
  ui.renderProgress(playerData);
  ui.setProfileName(playerData.name);
}

function navigate(screenId) {
  if (screenId === 'home') {
    ui.renderStats(playerData);
    ui.renderModules(playerData, startQuiz);
  } else if (screenId === 'progress') {
    ui.renderProgress(playerData);
  } else if (screenId === 'profile') {
    ui.setProfileName(playerData.name);
    ui.renderDifficultyControl(playerData);
  }
  ui.showScreen(screenId);
}

function startQuiz(modeId) {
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
  saveData(playerData);
  ui.renderStats(playerData);
  ui.renderModules(playerData, startQuiz);
  ui.renderProgress(playerData);
  ui.renderQuizResult(getQuizSummary(currentSession, rewards));
}

function handleSaveName() {
  playerData.name = ui.getProfileName();
  saveData(playerData);
  ui.renderStats(playerData);
  ui.showToast('¡Nombre guardado!');
}

function handleDifficultyChange(rawValue) {
  playerData.difficulty = rawValue === 'auto' ? 'auto' : Number(rawValue);
  saveData(playerData);
  ui.renderStats(playerData);
  ui.renderDifficultyControl(playerData);
  const meta = DIFFICULTY_META[playerData.difficulty] || DIFFICULTY_META.auto;
  ui.showToast(`Dificultad cambiada a ${meta.emoji} ${meta.label}`);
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
  playerData = createDefaultData();
  currentSession = null;
  syncViews();
  navigate('home');
  ui.showToast('Progreso reiniciado.');
}

function bindEvents() {
  document.getElementById('dailyBtn').addEventListener('click', () => startQuiz('daily'));
  document.getElementById('nextBtn').addEventListener('click', handleNextQuestion);
  document.getElementById('resultHomeBtn').addEventListener('click', () => navigate('home'));
  document.getElementById('resultRetryBtn').addEventListener('click', () => {
    if (currentSession) startQuiz(currentSession.modeId);
  });
  document.getElementById('saveNameBtn').addEventListener('click', handleSaveName);
  document.getElementById('resetProgressBtn').addEventListener('click', handleResetProgress);
  document.getElementById('homeDifficultyChip').addEventListener('click', () => navigate('profile'));

  document.querySelectorAll('[data-back-home]').forEach((btn) => {
    btn.addEventListener('click', () => navigate('home'));
  });

  for (const btn of ui.els.navButtons) {
    btn.addEventListener('click', () => navigate(btn.dataset.screen));
  }

  for (const btn of ui.els.difficultyButtons) {
    btn.addEventListener('click', () => handleDifficultyChange(btn.dataset.difficulty));
  }

  ui.els.playerName.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') handleSaveName();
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
