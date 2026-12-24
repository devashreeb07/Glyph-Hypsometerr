import { GAME_CONFIG, GAME_STATES } from "./config.js";
import { DesertCourtEnvironment } from "./environment.js";
import { GameStateManager } from "./state.js";

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const hud = document.getElementById("hud");
const hudStatus = document.getElementById("hudStatus");
const menuOverlay = document.getElementById("menuOverlay");
const pauseOverlay = document.getElementById("pauseOverlay");

const mainMenuPanel = document.getElementById("mainMenuPanel");
const howToPlayPanel = document.getElementById("howToPlayPanel");
const rulesPanel = document.getElementById("rulesPanel");
const levelsPanel = document.getElementById("levelsPanel");

const startBtn = document.getElementById("startBtn");
const howToPlayBtn = document.getElementById("howToPlayBtn");
const rulesBtn = document.getElementById("rulesBtn");
const levelsBtn = document.getElementById("levelsBtn");
const menuRestartBtn = document.getElementById("menuRestartBtn");
const playSelectedLevelBtn = document.getElementById("playSelectedLevelBtn");
const pauseBtn = document.getElementById("pauseBtn");
const resumeBtn = document.getElementById("resumeBtn");
const pauseRestartBtn = document.getElementById("pauseRestartBtn");
const menuBtn = document.getElementById("menuBtn");

const levelCards = document.querySelectorAll(".level-card");
const backButtons = document.querySelectorAll("[data-back-to-menu]");

function showMenuPanel(panelToShow) {
  const panels = [mainMenuPanel, howToPlayPanel, rulesPanel, levelsPanel];
  for (const panel of panels) {
    panel.classList.toggle("hidden", panel !== panelToShow);
  }
}

function configureHiDPICanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = GAME_CONFIG.width * dpr;
  canvas.height = GAME_CONFIG.height * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function syncUI(state) {
  const isMenu = state === GAME_STATES.MENU;
  const isPlaying = state === GAME_STATES.PLAYING;
  const isPaused = state === GAME_STATES.PAUSED;

  menuOverlay.classList.toggle("overlay-visible", isMenu);
  menuOverlay.setAttribute("aria-hidden", String(!isMenu));

  if (isMenu) {
    showMenuPanel(mainMenuPanel);
  }

  menuRestartBtn.classList.toggle("hidden", !stateManager.hasStartedSession);

  pauseOverlay.classList.toggle("overlay-visible", isPaused);
  pauseOverlay.setAttribute("aria-hidden", String(!isPaused));

  hud.classList.toggle("hud-visible", isPlaying || isPaused);
  hud.setAttribute("aria-hidden", String(isMenu));

  if (hudStatus) {
    hudStatus.textContent = isPaused
      ? `Level ${stateManager.selectedLevel} · Paused`
      : `Level ${stateManager.selectedLevel} · Active`;
  }
  if (pauseBtn) {
    pauseBtn.textContent = isPaused ? "Resume" : "Pause";
  }
}

const stateManager = new GameStateManager((nextState) => syncUI(nextState));
const environment = new DesertCourtEnvironment();

stateManager.bindKeyboard();
configureHiDPICanvas();
syncUI(stateManager.current);

window.addEventListener("resize", configureHiDPICanvas);

startBtn.addEventListener("click", () => stateManager.start());
howToPlayBtn.addEventListener("click", () => showMenuPanel(howToPlayPanel));
rulesBtn.addEventListener("click", () => showMenuPanel(rulesPanel));
levelsBtn.addEventListener("click", () => showMenuPanel(levelsPanel));
menuRestartBtn.addEventListener("click", () => stateManager.restart());
playSelectedLevelBtn.addEventListener("click", () => stateManager.start());

for (const btn of backButtons) {
  btn.addEventListener("click", () => showMenuPanel(mainMenuPanel));
}

for (const card of levelCards) {
  card.addEventListener("click", () => {
    const level = card.dataset.level;
    stateManager.setLevel(level);
    for (const c of levelCards) {
      c.classList.toggle("selected", c === card);
    }
  });
}

pauseBtn.addEventListener("click", () => stateManager.togglePause());
resumeBtn.addEventListener("click", () => stateManager.togglePause());
pauseRestartBtn.addEventListener("click", () => stateManager.restart());
menuBtn.addEventListener("click", () => stateManager.returnToMenu());

let lastTimestamp = performance.now();

function gameLoop(timestamp) {
  const rawDelta = (timestamp - lastTimestamp) / 1000;
  lastTimestamp = timestamp;
  const dt = Math.min(Math.max(rawDelta, 0), GAME_CONFIG.maxDeltaSeconds);

  stateManager.update(dt);
  if (stateManager.current !== GAME_STATES.PAUSED) {
    environment.update(dt);
  }

  ctx.clearRect(0, 0, GAME_CONFIG.width, GAME_CONFIG.height);
  environment.render(ctx, stateManager.elapsedTime);

  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
