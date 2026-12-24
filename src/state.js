import { GAME_STATES } from "./config.js";

const STORAGE_KEY = "glyph_hypsometer_progress_v1";
const MAX_LEVEL = 4;

export class GameStateManager {
  constructor(onStateChange) {
    this.state = GAME_STATES.MENU;
    this.elapsedTime = 0;
    this.activeTime = 0;
    this.hasStartedSession = false;
    this.selectedLevel = 1;
    this.unlockedLevel = 1;
    this.completedLevels = new Set();
    this.onStateChange = onStateChange;
    this.listenersBound = false;
    this.loadProgress();
  }

  get current() {
    return this.state;
  }

  setState(nextState) {
    if (!Object.values(GAME_STATES).includes(nextState)) return;
    if (this.state === nextState) return;
    const prevState = this.state;
    this.state = nextState;
    if (typeof this.onStateChange === "function") {
      this.onStateChange(nextState, prevState);
    }
  }

  isLevelUnlocked(level) {
    const parsed = Number(level);
    return Number.isInteger(parsed) && parsed >= 1 && parsed <= this.unlockedLevel;
  }

  isLevelCompleted(level) {
    return this.completedLevels.has(Number(level));
  }

  setLevel(level) {
    const parsed = Number(level);
    if (
      Number.isInteger(parsed) &&
      parsed >= 1 &&
      parsed <= MAX_LEVEL &&
      parsed <= this.unlockedLevel
    ) {
      this.selectedLevel = parsed;
      return true;
    }
    return false;
  }

  /**
   * Completes a level strictly sequentially.
   * Players cannot skip levels or manually unlock higher tiers.
   */
  completeLevel(level) {
    const parsed = Number(level);
    if (!Number.isInteger(parsed) || parsed < 1 || parsed > MAX_LEVEL) return false;
    if (!this.isLevelUnlocked(parsed)) return false;

    this.completedLevels.add(parsed);
    // Unlock only the immediate next level sequentially
    if (parsed === this.unlockedLevel && this.unlockedLevel < MAX_LEVEL) {
      this.unlockedLevel = parsed + 1;
    }

    this.saveProgress();
    return true;
  }

  saveProgress() {
    try {
      const payload = {
        completed: Array.from(this.completedLevels).sort((a, b) => a - b),
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage errors (e.g., restricted environments)
    }
  }

  loadProgress() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      const list = Array.isArray(parsed?.completed) ? parsed.completed : [];

      // Validate strictly sequentially from Level 1 so tampering cannot skip levels
      this.completedLevels.clear();
      this.unlockedLevel = 1;
      for (let lvl = 1; lvl <= MAX_LEVEL; lvl += 1) {
        if (list.includes(lvl)) {
          this.completedLevels.add(lvl);
          if (lvl < MAX_LEVEL) {
            this.unlockedLevel = lvl + 1;
          }
        } else {
          break;
        }
      }
      if (this.selectedLevel > this.unlockedLevel) {
        this.selectedLevel = this.unlockedLevel;
      }
    } catch {
      this.completedLevels.clear();
      this.unlockedLevel = 1;
      this.selectedLevel = 1;
    }
  }

  start() {
    this.hasStartedSession = true;
    this.activeTime = 0;
    this.setState(GAME_STATES.PLAYING);
  }

  startIntro() {
    this.hasStartedSession = true;
    this.setState(GAME_STATES.INTRO);
  }

  restart() {
    this.hasStartedSession = true;
    this.elapsedTime = 0;
    this.activeTime = 0;
    this.setState(GAME_STATES.PLAYING);
  }

  togglePause() {
    if (this.state === GAME_STATES.PLAYING) {
      this.setState(GAME_STATES.PAUSED);
    } else if (this.state === GAME_STATES.PAUSED) {
      this.setState(GAME_STATES.PLAYING);
    }
  }

  returnToMenu() {
    this.setState(GAME_STATES.MENU);
  }

  reset() {
    this.restart();
  }

  update(dt) {
    // Ambient desert time always advances slowly on menu for living background
    if (this.state !== GAME_STATES.PAUSED) {
      this.elapsedTime += dt;
    }
    if (this.state === GAME_STATES.PLAYING) {
      this.activeTime += dt;
    }
  }

  bindKeyboard() {
    if (this.listenersBound) return;
    this.listenersBound = true;

    window.addEventListener("keydown", (event) => {
      const key = event.key.toLowerCase();

      if (this.state === GAME_STATES.MENU && (key === "enter" || key === " ")) {
        event.preventDefault();
        this.start();
        return;
      }

      if (key === "p" || key === "escape") {
        if (this.state === GAME_STATES.PLAYING || this.state === GAME_STATES.PAUSED) {
          event.preventDefault();
          this.togglePause();
        }
        return;
      }

      if (key === "r" && (this.state === GAME_STATES.PLAYING || this.state === GAME_STATES.PAUSED)) {
        event.preventDefault();
        this.reset();
      }
    });
  }
}
