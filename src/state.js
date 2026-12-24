import { GAME_STATES } from "./config.js";

export class GameStateManager {
  constructor(onStateChange) {
    this.state = GAME_STATES.MENU;
    this.elapsedTime = 0;
    this.activeTime = 0;
    this.onStateChange = onStateChange;
    this.listenersBound = false;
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

  start() {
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
    this.elapsedTime = 0;
    this.activeTime = 0;
    if (this.state === GAME_STATES.PAUSED) {
      this.setState(GAME_STATES.PLAYING);
    }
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
