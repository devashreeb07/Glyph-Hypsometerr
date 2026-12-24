import { GAME_CONFIG, LEVEL_CONFIGS, PALETTE } from "./config.js";

export class PlayerController {
  constructor(canvas, onActivateMeasurement, onLevelComplete, onLevelFailed) {
    this.canvas = canvas;
    this.onActivateMeasurement = onActivateMeasurement;
    this.onLevelComplete = onLevelComplete;
    this.onLevelFailed = onLevelFailed;

    this.cursor = { x: GAME_CONFIG.width * 0.5, y: 470, speed: 340 };
    this.keys = new Set();
    this.level = 1;
    this.tolerancePsi = LEVEL_CONFIGS[1].tolerancePsi;
    this.nodes = [];
    this.selectedIndex = 0;
    this.hoveredIndex = -1;
    this.pressure = 50; // 0..100
    this.pressureRate = 48; // per second
    this.score = 0;
    this.health = 100;
    this.remainingTime = LEVEL_CONFIGS[1].timeLimit;
    this.timeLimit = LEVEL_CONFIGS[1].timeLimit;
    this.levelCompletedFired = false;
    this.levelFailedFired = false;
    this.lastPulseMessage = "";
    this.pulseMessageColor = PALETTE.glyphGlow;
    this.pulseMessageTimer = 0;

    this.bound = false;
    this.loadLevel(1);
  }

  loadLevel(level) {
    const cfg = LEVEL_CONFIGS[level] || LEVEL_CONFIGS[1];
    this.level = level;
    this.tolerancePsi = cfg.tolerancePsi;
    this.nodes = cfg.nodes.map((n) => ({
      ...n,
      measured: false,
      completed: false,
      pulse: 0,
      etchedElevation: null,
    }));
    this.cursor.x = GAME_CONFIG.width * 0.5;
    this.cursor.y = 470;
    this.selectedIndex = 0;
    this.hoveredIndex = -1;
    this.pressure = 50;
    this.score = 0;
    this.health = 100;
    this.remainingTime = cfg.timeLimit;
    this.timeLimit = cfg.timeLimit;
    this.levelCompletedFired = false;
    this.levelFailedFired = false;
    this.lastPulseMessage = "";
    this.pulseMessageColor = PALETTE.glyphGlow;
    this.pulseMessageTimer = 0;
  }

  reset() {
    this.loadLevel(this.level);
  }

  get completedCount() {
    return this.nodes.filter((n) => n.completed).length;
  }

  get selectedNode() {
    return this.nodes[this.selectedIndex];
  }

  selectPrevNode() {
    this.selectedIndex =
      (this.selectedIndex - 1 + this.nodes.length) % this.nodes.length;
    this.snapCursorNearSelected();
  }

  selectNextNode() {
    this.selectedIndex = (this.selectedIndex + 1) % this.nodes.length;
    this.snapCursorNearSelected();
  }

  snapCursorNearSelected() {
    const node = this.selectedNode;
    if (!node) return;
    this.cursor.x = node.x;
    this.cursor.y = node.y;
  }

  activateMeasurement() {
    const node = this.selectedNode;
    if (!node) return;

    const currentPsi = Math.round(this.pressure);
    const diff = currentPsi - node.targetElevation;
    const absDiff = Math.abs(diff);
    const hit = absDiff <= this.tolerancePsi;

    node.measured = true;
    node.pulse = 1.0;

    if (hit) {
      if (!node.completed) {
        this.score += Math.max(100, 250 - absDiff * 20);
      }
      node.completed = true;
      node.etchedElevation = node.targetElevation;
      this.lastPulseMessage = `${node.label} calibrated! Elevation ${node.targetElevation} etched.`;
      this.pulseMessageColor = PALETTE.glyphGlow;
    } else {
      this.health = Math.max(0, this.health - 10);
      const hint = diff > 0 ? "Too High — hold S" : "Too Low — hold W";
      this.lastPulseMessage = `${node.label} off by ${absDiff} PSI (${hint})`;
      this.pulseMessageColor = "#f0c97e";
    }
    this.pulseMessageTimer = 2.4;

    if (typeof this.onActivateMeasurement === "function") {
      this.onActivateMeasurement({
        node,
        pressure: this.pressure,
        delta: absDiff,
        hit,
      });
    }

    if (
      !this.levelCompletedFired &&
      !this.levelFailedFired &&
      this.health <= 0
    ) {
      this.levelFailedFired = true;
      if (typeof this.onLevelFailed === "function") {
        this.onLevelFailed("Network damaged beyond calibration.");
      }
    }

    if (
      !this.levelCompletedFired &&
      !this.levelFailedFired &&
      this.nodes.every((n) => n.completed)
    ) {
      this.levelCompletedFired = true;
      if (typeof this.onLevelComplete === "function") {
        this.onLevelComplete({
          score: this.score,
          elapsedSeconds: Math.max(0, this.timeLimit - this.remainingTime),
        });
      }
    }
  }

  toCanvasCoords(event) {
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = GAME_CONFIG.width / rect.width;
    const scaleY = GAME_CONFIG.height / rect.height;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
  }

  findNodeAt(x, y, radius = 34) {
    for (let i = 0; i < this.nodes.length; i += 1) {
      const node = this.nodes[i];
      const dx = x - node.x;
      const dy = y - node.y;
      if (dx * dx + dy * dy <= radius * radius) {
        return i;
      }
    }
    return -1;
  }

  bindEvents(isPlayingFn) {
    if (this.bound) return;
    this.bound = true;

    window.addEventListener("keydown", (event) => {
      if (!isPlayingFn()) return;
      const key = event.key.toLowerCase();

      if (
        ["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)
      ) {
        event.preventDefault();
      }

      // One-shot actions on initial press
      if (!event.repeat) {
        if (key === "a") {
          this.selectPrevNode();
        } else if (key === "d") {
          this.selectNextNode();
        } else if (key === " ") {
          this.activateMeasurement();
        }
      }

      this.keys.add(key);
    });

    window.addEventListener("keyup", (event) => {
      this.keys.delete(event.key.toLowerCase());
    });

    window.addEventListener("blur", () => {
      this.keys.clear();
    });

    this.canvas.addEventListener("mousemove", (event) => {
      if (!isPlayingFn()) return;
      const pos = this.toCanvasCoords(event);
      this.cursor.x = Math.max(40, Math.min(GAME_CONFIG.width - 40, pos.x));
      this.cursor.y = Math.max(120, Math.min(GAME_CONFIG.height - 30, pos.y));
      this.hoveredIndex = this.findNodeAt(pos.x, pos.y);
      this.canvas.style.cursor = this.hoveredIndex >= 0 ? "pointer" : "crosshair";
    });

    this.canvas.addEventListener("mousedown", (event) => {
      if (!isPlayingFn() || event.button !== 0) return;
      const pos = this.toCanvasCoords(event);
      const hitIndex = this.findNodeAt(pos.x, pos.y);
      if (hitIndex >= 0) {
        this.selectedIndex = hitIndex;
        this.activateMeasurement();
      }
    });
  }

  update(dt) {
    if (!this.levelCompletedFired && !this.levelFailedFired && this.remainingTime > 0) {
      this.remainingTime = Math.max(0, this.remainingTime - dt);
      if (this.remainingTime === 0) {
        this.levelFailedFired = true;
        if (typeof this.onLevelFailed === "function") {
          this.onLevelFailed("Time expired before all elevation targets were etched.");
        }
      }
    }

    // Arrow keys: smooth cursor movement
    let vx = 0;
    let vy = 0;
    if (this.keys.has("arrowleft")) vx -= 1;
    if (this.keys.has("arrowright")) vx += 1;
    if (this.keys.has("arrowup")) vy -= 1;
    if (this.keys.has("arrowdown")) vy += 1;

    if (vx !== 0 || vy !== 0) {
      const len = Math.hypot(vx, vy);
      this.cursor.x += (vx / len) * this.cursor.speed * dt;
      this.cursor.y += (vy / len) * this.cursor.speed * dt;
      this.cursor.x = Math.max(40, Math.min(GAME_CONFIG.width - 40, this.cursor.x));
      this.cursor.y = Math.max(120, Math.min(GAME_CONFIG.height - 30, this.cursor.y));
      this.hoveredIndex = this.findNodeAt(this.cursor.x, this.cursor.y);
    }

    // W / S: increase / decrease tube pressure
    if (this.keys.has("w")) {
      this.pressure = Math.min(100, this.pressure + this.pressureRate * dt);
    }
    if (this.keys.has("s")) {
      this.pressure = Math.max(0, this.pressure - this.pressureRate * dt);
    }

    // Decay pulse effects
    for (const node of this.nodes) {
      if (node.pulse > 0) {
        node.pulse = Math.max(0, node.pulse - dt * 1.6);
      }
    }
    if (this.pulseMessageTimer > 0) {
      this.pulseMessageTimer = Math.max(0, this.pulseMessageTimer - dt);
    }
  }

  render(ctx, time) {
    this.drawVerticalShaft(ctx, time);
    this.drawNodeLinks(ctx, time);
    this.drawNodes(ctx, time);
    this.drawPressureGauge(ctx);
    this.drawProgressBadge(ctx);
    this.drawCursor(ctx, time);

    if (this.pulseMessageTimer > 0 && this.lastPulseMessage) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, this.pulseMessageTimer);
      ctx.font = '600 14px system-ui, -apple-system, sans-serif';
      ctx.textAlign = "center";
      ctx.fillStyle = this.pulseMessageColor;
      ctx.fillText(this.lastPulseMessage, GAME_CONFIG.width * 0.5, 118);
      ctx.restore();
    }
  }

  drawVerticalShaft(ctx, time) {
    const shaftX = GAME_CONFIG.width * 0.5 - 38;
    const shaftY = 180;
    const shaftW = 76;
    const shaftH = 245;

    ctx.save();
    // Recessed sandstone shaft interior
    ctx.fillStyle = "rgba(24, 14, 8, 0.58)";
    ctx.strokeStyle = "rgba(233, 185, 99, 0.45)";
    ctx.lineWidth = 2;
    ctx.fillRect(shaftX, shaftY, shaftW, shaftH);
    ctx.strokeRect(shaftX, shaftY, shaftW, shaftH);

    // Elevation scale ticks (0..100)
    for (let step = 0; step <= 10; step += 1) {
      const y = shaftY + shaftH - (step / 10) * shaftH;
      const major = step % 2 === 0;
      ctx.strokeStyle = major
        ? "rgba(244, 216, 168, 0.55)"
        : "rgba(244, 216, 168, 0.25)";
      ctx.lineWidth = major ? 1.5 : 1;
      ctx.beginPath();
      ctx.moveTo(shaftX + 4, y);
      ctx.lineTo(shaftX + (major ? 18 : 11), y);
      ctx.moveTo(shaftX + shaftW - (major ? 18 : 11), y);
      ctx.lineTo(shaftX + shaftW - 4, y);
      ctx.stroke();
    }

    // Etched target elevation lines for each node
    for (const node of this.nodes) {
      const ty = shaftY + shaftH - (node.targetElevation / 100) * shaftH;
      const isSelected = node === this.selectedNode;
      ctx.strokeStyle = node.completed
        ? PALETTE.glyphGlow
        : isSelected
        ? "#f0c97e"
        : "rgba(233, 185, 99, 0.35)";
      ctx.lineWidth = node.completed ? 3 : isSelected ? 2 : 1.5;
      ctx.beginPath();
      ctx.moveTo(shaftX + 12, ty);
      ctx.lineTo(shaftX + shaftW - 12, ty);
      ctx.stroke();
    }

    // Active barometric pressure indicator inside the shaft
    const py = shaftY + shaftH - (this.pressure / 100) * shaftH;
    const pulse = 0.75 + Math.sin(time * 5) * 0.2;
    ctx.strokeStyle = PALETTE.glyphGlow;
    ctx.globalAlpha = pulse;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(shaftX - 6, py);
    ctx.lineTo(shaftX + shaftW + 6, py);
    ctx.stroke();
    ctx.restore();
  }

  drawProgressBadge(ctx) {
    const x = GAME_CONFIG.width - 148;
    const y = 96;
    ctx.save();
    ctx.fillStyle = "rgba(30, 18, 10, 0.72)";
    ctx.strokeStyle = "rgba(233, 185, 99, 0.45)";
    ctx.lineWidth = 1.5;
    ctx.fillRect(x, y, 128, 42);
    ctx.strokeRect(x, y, 128, 42);

    ctx.font = "600 10px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(244, 216, 168, 0.75)";
    ctx.fillText("TARGETS", x + 64, y + 14);

    ctx.font = "700 16px system-ui, -apple-system, sans-serif";
    ctx.fillStyle = PALETTE.glyphGlow;
    ctx.fillText(`${this.completedCount} / ${this.nodes.length}`, x + 64, y + 32);
    ctx.restore();
  }

  drawNodeLinks(ctx, time) {
    const selected = this.selectedNode;
    if (!selected) return;

    // Subtle glyph beam from selected node to the central hypsometer obelisk
    ctx.save();
    ctx.strokeStyle = PALETTE.glyphGlow;
    ctx.globalAlpha = 0.25 + Math.sin(time * 3) * 0.1 + selected.pulse * 0.5;
    ctx.lineWidth = 2 + selected.pulse * 3;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(selected.x, selected.y);
    ctx.lineTo(GAME_CONFIG.width * 0.5, 315);
    ctx.stroke();
    ctx.restore();
  }

  drawNodes(ctx, time) {
    for (let i = 0; i < this.nodes.length; i += 1) {
      const node = this.nodes[i];
      const isSelected = i === this.selectedIndex;
      const isHovered = i === this.hoveredIndex;

      // Pulse wave on activation
      if (node.pulse > 0) {
        const waveR = 22 + (1 - node.pulse) * 44;
        ctx.save();
        ctx.strokeStyle = PALETTE.glyphGlow;
        ctx.globalAlpha = node.pulse * 0.75;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(node.x, node.y, waveR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Outer selection ring
      if (isSelected || isHovered) {
        ctx.save();
        ctx.strokeStyle = isSelected ? PALETTE.glyphGlow : "#f0c97e";
        ctx.lineWidth = isSelected ? 2.5 : 1.5;
        const r = isSelected ? 26 + Math.sin(time * 4) * 2.5 : 23;
        ctx.beginPath();
        ctx.arc(node.x, node.y, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Sandstone node disc
      ctx.fillStyle = node.measured ? "#235c59" : "#3a2415";
      ctx.strokeStyle = isSelected ? PALETTE.glyphGlow : "#e9b963";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(node.x, node.y, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Label
      ctx.font = "700 11px system-ui, -apple-system, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#fbf1de";
      ctx.fillText(node.label, node.x, node.y);
    }
  }

  drawPressureGauge(ctx) {
    const x = 36;
    const y = 210;
    const w = 22;
    const h = 230;
    const ratio = this.pressure / 100;

    ctx.save();
    // Housing
    ctx.fillStyle = "rgba(30, 18, 10, 0.75)";
    ctx.strokeStyle = "rgba(233, 185, 99, 0.55)";
    ctx.lineWidth = 2;
    ctx.fillRect(x, y, w, h);
    ctx.strokeRect(x, y, w, h);

    // Fill level
    const fillH = Math.max(0, h - 4) * ratio;
    const fillGrad = ctx.createLinearGradient(0, y + h, 0, y);
    fillGrad.addColorStop(0, "#2f8f88");
    fillGrad.addColorStop(1, PALETTE.glyphGlow);
    ctx.fillStyle = fillGrad;
    ctx.fillRect(x + 2, y + h - 2 - fillH, w - 4, fillH);

    // Target marker for currently selected node
    const target = this.selectedNode;
    if (target) {
      const ty = y + h - (target.targetElevation / 100) * h;
      ctx.strokeStyle = "#f0c97e";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(x - 6, ty);
      ctx.lineTo(x + w + 6, ty);
      ctx.stroke();
    }

    // Label
    ctx.font = "700 11px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "left";
    ctx.fillStyle = "#f4d8a8";
    ctx.fillText("PSI", x, y - 16);
    ctx.fillStyle = PALETTE.glyphGlow;
    ctx.fillText(`${Math.round(this.pressure)}`, x, y + h + 16);
    ctx.restore();
  }

  drawCursor(ctx, time) {
    const { x, y } = this.cursor;
    const r = 11 + Math.sin(time * 5) * 1.2;

    ctx.save();
    ctx.strokeStyle = "#fff2c6";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.stroke();

    // Crosshair ticks
    const tick = 17;
    ctx.beginPath();
    ctx.moveTo(x - tick, y);
    ctx.lineTo(x - 6, y);
    ctx.moveTo(x + 6, y);
    ctx.lineTo(x + tick, y);
    ctx.moveTo(x, y - tick);
    ctx.lineTo(x, y - 6);
    ctx.moveTo(x, y + 6);
    ctx.lineTo(x, y + tick);
    ctx.stroke();
    ctx.restore();
  }
}
