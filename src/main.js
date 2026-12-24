import { GAME_CONFIG, GAME_STATES } from "./config.js";
import { DesertCourtEnvironment } from "./environment.js";
import { GameStateManager } from "./state.js";

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const hud = document.getElementById("hud");
const hudStatus = document.getElementById("hudStatus");
const menuOverlay = document.getElementById("menuOverlay");
const pauseOverlay = document.getElementById("pauseOverlay");

const startBtn = document.getElementById("startBtn");
const pauseBtn = document.getElementById("pauseBtn");
const resumeBtn = document.getElementById("resumeBtn");
const menuBtn = document.getElementById("menuBtn");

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

  pauseOverlay.classList.toggle("overlay-visible", isPaused);
  pauseOverlay.setAttribute("aria-hidden", String(!isPaused));

  hud.classList.toggle("hud-visible", isPlaying || isPaused);
  hud.setAttribute("aria-hidden", String(isMenu));

  if (hudStatus) {
    hudStatus.textContent = isPaused ? "Paused" : "Active";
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
pauseBtn.addEventListener("click", () => stateManager.togglePause());
resumeBtn.addEventListener("click", () => stateManager.togglePause());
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
