import { GAME_CONFIG, GAME_STATES, LEVEL_CONFIGS } from "./config.js";
import { DesertCourtEnvironment } from "./environment.js";
import { GameStateManager } from "./state.js";
import { PlayerController } from "./controls.js";

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const hud = document.getElementById("hud");
const hudBottom = document.getElementById("hudBottom");
const hudLevel = document.getElementById("hudLevel");
const hudScore = document.getElementById("hudScore");
const hudTime = document.getElementById("hudTime");
const hudHealth = document.getElementById("hudHealth");
const hudHealthBar = document.getElementById("hudHealthBar");
const hudPressure = document.getElementById("hudPressure");
const hudObjective = document.getElementById("hudObjective");
const hudProgress = document.getElementById("hudProgress");
const menuOverlay = document.getElementById("menuOverlay");
const introOverlay = document.getElementById("introOverlay");
const pauseOverlay = document.getElementById("pauseOverlay");
const levelCompleteOverlay = document.getElementById("levelCompleteOverlay");
const levelCompleteTitle = document.getElementById("levelCompleteTitle");
const levelCompleteBody = document.getElementById("levelCompleteBody");
const levelCompleteStats = document.getElementById("levelCompleteStats");
const nextLevelBtn = document.getElementById("nextLevelBtn");
const completeLevelsBtn = document.getElementById("completeLevelsBtn");
const completeReplayBtn = document.getElementById("completeReplayBtn");
const levelFailedOverlay = document.getElementById("levelFailedOverlay");
const levelFailedBody = document.getElementById("levelFailedBody");
const retryFailedBtn = document.getElementById("retryFailedBtn");
const failedMenuBtn = document.getElementById("failedMenuBtn");

const introChapter = document.getElementById("introChapter");
const introTitle = document.getElementById("introTitle");
const introBody = document.getElementById("introBody");
const introDots = document.querySelectorAll(".intro-dot");
const introSkipBtn = document.getElementById("introSkipBtn");
const introPrevBtn = document.getElementById("introPrevBtn");
const introNextBtn = document.getElementById("introNextBtn");

const INTRO_SLIDES = [
  {
    chapter: "Chapter I · The Engineer",
    title: "The Ancient Elevation Engineer",
    body: "For centuries, the desert observatory stood silent beneath drifting dunes. You take up the brass plumb and sighting reed of the ancient elevation engineer, awakening the sandstone monolith court once more.",
  },
  {
    chapter: "Chapter II · The Network",
    title: "Obelisk-Etching Hypsometers",
    body: "Each court houses a network of carved obelisk-etching hypsometers. When aligned, their turquoise glyph beams link across the sandstone pillars and score precise elevation ticks directly into stone.",
  },
  {
    chapter: "Chapter III · The Mission",
    title: "Measure the Vertical Shafts",
    body: "Your mission is to operate the hypsometer network and measure elevation steps across deep vertical shafts. Calibrate every marker accurately before the desert dusk seals the observatory.",
  },
];

let introIndex = 0;

function renderIntroSlide() {
  const slide = INTRO_SLIDES[introIndex];
  introChapter.textContent = slide.chapter;
  introTitle.textContent = slide.title;
  introBody.textContent = slide.body;

  introDots.forEach((dot, idx) => {
    dot.classList.toggle("active", idx === introIndex);
  });

  introPrevBtn.classList.toggle("hidden", introIndex === 0);
  introNextBtn.textContent =
    introIndex === INTRO_SLIDES.length - 1 ? "Begin Mission" : "Next";
}

const mainMenuPanel = document.getElementById("mainMenuPanel");
const howToPlayPanel = document.getElementById("howToPlayPanel");
const rulesPanel = document.getElementById("rulesPanel");
const levelsPanel = document.getElementById("levelsPanel");

const startBtn = document.getElementById("startBtn");
const howToPlayBtn = document.getElementById("howToPlayBtn");
const rulesBtn = document.getElementById("rulesBtn");
const rulesContinueBtn = document.getElementById("rulesContinueBtn");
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
  if (panelToShow === levelsPanel) {
    syncLevelCards();
  }
}

function syncLevelCards() {
  for (const card of levelCards) {
    const level = Number(card.dataset.level);
    const unlocked = stateManager.isLevelUnlocked(level);
    const completed = stateManager.isLevelCompleted(level);
    const selected = stateManager.selectedLevel === level && unlocked;

    card.classList.toggle("locked", !unlocked);
    card.classList.toggle("selected", selected);
    card.disabled = !unlocked;
    card.setAttribute("aria-disabled", String(!unlocked));

    const badge = card.querySelector(".level-badge");
    const desc = card.querySelector(".level-desc");
    if (badge) {
      if (completed) {
        badge.innerHTML = "&#10003; Completed";
      } else if (unlocked) {
        badge.textContent = `Level ${level}`;
      } else {
        badge.innerHTML = '<span class="lock-icon" aria-hidden="true">&#128274;</span> Locked';
      }
    }
    if (desc) {
      if (completed) {
        desc.textContent = "Completed · Replay anytime";
      } else if (unlocked) {
        desc.textContent =
          level === 1 ? "Available · Standard scale" : "Unlocked · Ready to begin";
      } else {
        desc.textContent = `Clear Level ${level - 1} to unlock`;
      }
    }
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
  const isIntro = state === GAME_STATES.INTRO;
  const isPlaying = state === GAME_STATES.PLAYING;
  const isPaused = state === GAME_STATES.PAUSED;

  menuOverlay.classList.toggle("overlay-visible", isMenu);
  menuOverlay.setAttribute("aria-hidden", String(!isMenu));

  introOverlay.classList.toggle("overlay-visible", isIntro);
  introOverlay.setAttribute("aria-hidden", String(!isIntro));

  if (isMenu) {
    showMenuPanel(mainMenuPanel);
  }

  if (isIntro) {
    renderIntroSlide();
  }

  menuRestartBtn.classList.toggle("hidden", !stateManager.hasStartedSession);

  pauseOverlay.classList.toggle("overlay-visible", isPaused);
  pauseOverlay.setAttribute("aria-hidden", String(!isPaused));

  hud.classList.toggle("hud-visible", isPlaying || isPaused);
  hud.setAttribute("aria-hidden", String(isMenu || isIntro));
  hudBottom.classList.toggle("hud-visible", isPlaying || isPaused);
  hudBottom.setAttribute("aria-hidden", String(isMenu || isIntro));

  if (pauseBtn) {
    pauseBtn.textContent = isPaused ? "Resume" : "Pause";
  }
}

function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function updateHUD() {
  hudLevel.textContent = String(stateManager.selectedLevel);
  hudScore.textContent = String(controller.score);
  hudTime.textContent = formatTime(controller.remainingTime);
  hudHealth.textContent = `${controller.health}%`;
  hudHealthBar.style.width = `${controller.health}%`;
  hudPressure.textContent = `${Math.round(controller.pressure)} PSI`;
  hudProgress.textContent = `${controller.completedCount} / ${controller.nodes.length}`;

  const node = controller.selectedNode;
  if (controller.levelCompletedFired) {
    hudObjective.textContent = "All targets calibrated!";
  } else if (node && node.completed) {
    hudObjective.textContent = `${node.label} complete — select next node`;
  } else if (node) {
    hudObjective.textContent = `Calibrate ${node.label} to elevation ${node.targetElevation}`;
  }
}

function showLevelComplete(stats) {
  const finished = stateManager.selectedLevel;
  stateManager.completeLevel(finished);
  syncLevelCards();

  const hasNext = finished < 4;
  levelCompleteTitle.textContent = "Level Completed";
  levelCompleteBody.textContent = hasNext
    ? `Level ${finished + 1} is now unlocked in the sandstone court.`
    : "You have completed the Grand Hypsometer Trial!";
  if (levelCompleteStats && stats) {
    levelCompleteStats.textContent = `Score: ${stats.score}  •  Time: ${formatTime(stats.elapsedSeconds)}`;
  }
  nextLevelBtn.textContent = hasNext ? `Continue to Level ${finished + 1}` : "Done";
  nextLevelBtn.classList.toggle("hidden", !hasNext);

  levelCompleteOverlay.classList.add("overlay-visible");
  levelCompleteOverlay.setAttribute("aria-hidden", "false");
}

function showLevelFailed(reason) {
  if (levelFailedBody && reason) {
    levelFailedBody.textContent = reason;
  }
  levelFailedOverlay.classList.add("overlay-visible");
  levelFailedOverlay.setAttribute("aria-hidden", "false");
}

function hideLevelComplete() {
  levelCompleteOverlay.classList.remove("overlay-visible");
  levelCompleteOverlay.setAttribute("aria-hidden", "true");
  levelFailedOverlay.classList.remove("overlay-visible");
  levelFailedOverlay.setAttribute("aria-hidden", "true");
}

function applyLevel(level) {
  const cfg = LEVEL_CONFIGS[level] || LEVEL_CONFIGS[1];
  controller.loadLevel(level);
  environment.setWindEnabled(cfg.hasDesertWinds);
  updateHUD();
}

const stateManager = new GameStateManager((nextState, prevState) => {
  if (nextState === GAME_STATES.PLAYING && prevState === GAME_STATES.MENU) {
    hideLevelComplete();
    applyLevel(stateManager.selectedLevel);
  }
  syncUI(nextState);
});
const environment = new DesertCourtEnvironment();
const controller = new PlayerController(canvas, null, showLevelComplete, showLevelFailed);

retryFailedBtn.addEventListener("click", () => {
  hideLevelComplete();
  applyLevel(stateManager.selectedLevel);
  stateManager.restart();
});
failedMenuBtn.addEventListener("click", () => {
  hideLevelComplete();
  stateManager.returnToMenu();
});

nextLevelBtn.addEventListener("click", () => {
  hideLevelComplete();
  const next = stateManager.selectedLevel + 1;
  if (stateManager.setLevel(next)) {
    applyLevel(next);
    stateManager.restart();
  }
});
completeLevelsBtn.addEventListener("click", () => {
  hideLevelComplete();
  stateManager.returnToMenu();
  showMenuPanel(levelsPanel);
});
completeReplayBtn.addEventListener("click", () => {
  hideLevelComplete();
  controller.reset();
  stateManager.restart();
});

stateManager.bindKeyboard();
controller.bindEvents(() => stateManager.current === GAME_STATES.PLAYING);
configureHiDPICanvas();
syncUI(stateManager.current);

window.addEventListener("resize", configureHiDPICanvas);

startBtn.addEventListener("click", () => {
  introIndex = 0;
  stateManager.startIntro();
});
howToPlayBtn.addEventListener("click", () => showMenuPanel(howToPlayPanel));
rulesBtn.addEventListener("click", () => showMenuPanel(rulesPanel));
rulesContinueBtn.addEventListener("click", () => stateManager.start());
levelsBtn.addEventListener("click", () => showMenuPanel(levelsPanel));
menuRestartBtn.addEventListener("click", () => {
  controller.reset();
  stateManager.restart();
});
playSelectedLevelBtn.addEventListener("click", () => {
  introIndex = 0;
  stateManager.startIntro();
});

introSkipBtn.addEventListener("click", () => {
  stateManager.returnToMenu();
  showMenuPanel(rulesPanel);
});
introPrevBtn.addEventListener("click", () => {
  if (introIndex > 0) {
    introIndex -= 1;
    renderIntroSlide();
  }
});
introNextBtn.addEventListener("click", () => {
  if (introIndex < INTRO_SLIDES.length - 1) {
    introIndex += 1;
    renderIntroSlide();
  } else {
    stateManager.returnToMenu();
    showMenuPanel(rulesPanel);
  }
});

for (const btn of backButtons) {
  btn.addEventListener("click", () => showMenuPanel(mainMenuPanel));
}

for (const card of levelCards) {
  card.addEventListener("click", () => {
    const level = Number(card.dataset.level);
    if (!stateManager.setLevel(level)) return;
    for (const c of levelCards) {
      c.classList.toggle("selected", c === card);
    }
  });
}

pauseBtn.addEventListener("click", () => stateManager.togglePause());
resumeBtn.addEventListener("click", () => stateManager.togglePause());
pauseRestartBtn.addEventListener("click", () => {
  controller.reset();
  stateManager.restart();
});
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
  if (stateManager.current === GAME_STATES.PLAYING) {
    controller.update(dt);
    updateHUD();
  }

  ctx.clearRect(0, 0, GAME_CONFIG.width, GAME_CONFIG.height);
  environment.render(ctx, stateManager.elapsedTime);
  if (
    stateManager.current === GAME_STATES.PLAYING ||
    stateManager.current === GAME_STATES.PAUSED
  ) {
    controller.render(ctx, stateManager.elapsedTime);
  }

  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
