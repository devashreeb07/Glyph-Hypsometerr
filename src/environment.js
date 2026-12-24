import { COURT_GEOMETRY, GAME_CONFIG, PALETTE } from "./config.js";

function createSeededParticles(count, width, height) {
  const items = [];
  for (let i = 0; i < count; i += 1) {
    items.push({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: 1 + Math.random() * 2.2,
      speedX: 12 + Math.random() * 26,
      speedY: -4 + Math.random() * 8,
      alpha: 0.2 + Math.random() * 0.45,
      phase: Math.random() * Math.PI * 2,
    });
  }
  return items;
}

function createWindStreaks(count, width, height) {
  const streaks = [];
  for (let i = 0; i < count; i += 1) {
    streaks.push({
      x: Math.random() * width,
      y: 260 + Math.random() * (height - 270),
      length: 55 + Math.random() * 110,
      speed: 75 + Math.random() * 90,
      alpha: 0.05 + Math.random() * 0.1,
    });
  }
  return streaks;
}

export class DesertCourtEnvironment {
  constructor() {
    this.width = GAME_CONFIG.width;
    this.height = GAME_CONFIG.height;
    this.dust = createSeededParticles(GAME_CONFIG.dustCount, this.width, this.height);
    this.streaks = createWindStreaks(GAME_CONFIG.windStreakCount, this.width, this.height);
    this.windEnabled = false;
  }

  setWindEnabled(enabled) {
    this.windEnabled = Boolean(enabled);
  }

  update(dt) {
    for (const p of this.dust) {
      const driftScale = this.windEnabled ? 1 : 0.28;
      p.x += p.speedX * driftScale * dt;
      p.y += p.speedY * driftScale * dt;
      if (p.x > this.width + 10) p.x = -10;
      if (p.y < -10) p.y = this.height + 10;
      if (p.y > this.height + 10) p.y = -10;
    }

    if (this.windEnabled) {
      for (const s of this.streaks) {
        s.x += s.speed * dt;
        if (s.x > this.width + s.length) {
          s.x = -s.length - 20;
          s.y = 260 + Math.random() * (this.height - 270);
        }
      }
    }
  }

  render(ctx, time) {
    this.drawSkyAndSun(ctx, time);
    this.drawMesas(ctx);
    this.drawDunes(ctx);
    this.drawSunShafts(ctx, time);
    this.drawMonolithPillars(ctx, time);
    this.drawCourtFloor(ctx, time);
    this.drawCentralHypsometer(ctx, time);
    this.drawWindAndDust(ctx, time);
  }

  drawSkyAndSun(ctx, time) {
    const grad = ctx.createLinearGradient(0, 0, 0, COURT_GEOMETRY.horizonY + 40);
    grad.addColorStop(0, PALETTE.skyTop);
    grad.addColorStop(0.52, PALETTE.skyMid);
    grad.addColorStop(1, PALETTE.skyHorizon);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, this.height);

    const sunX = this.width * 0.5;
    const sunY = 235 + Math.sin(time * 0.18) * 3;

    // Outer radiant halo
    const halo = ctx.createRadialGradient(sunX, sunY, 32, sunX, sunY, 270);
    halo.addColorStop(0, "rgba(255, 240, 185, 0.7)");
    halo.addColorStop(0.35, PALETTE.sunHalo);
    halo.addColorStop(1, "rgba(255, 180, 90, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 270, 0, Math.PI * 2);
    ctx.fill();

    // Solar disc
    ctx.fillStyle = PALETTE.sunCore;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 54, 0, Math.PI * 2);
    ctx.fill();
  }

  drawMesas(ctx) {
    // Far mesa range
    ctx.fillStyle = PALETTE.mesaFar;
    ctx.beginPath();
    ctx.moveTo(0, 380);
    ctx.lineTo(0, 315);
    ctx.lineTo(95, 310);
    ctx.lineTo(145, 255);
    ctx.lineTo(255, 252);
    ctx.lineTo(310, 318);
    ctx.lineTo(445, 322);
    ctx.lineTo(500, 290);
    ctx.lineTo(605, 290);
    ctx.lineTo(665, 328);
    ctx.lineTo(835, 320);
    ctx.lineTo(890, 260);
    ctx.lineTo(1040, 262);
    ctx.lineTo(1110, 315);
    ctx.lineTo(1280, 308);
    ctx.lineTo(1280, 385);
    ctx.closePath();
    ctx.fill();

    // Mid-distance stepped mesas
    ctx.fillStyle = PALETTE.mesaMid;
    ctx.beginPath();
    ctx.moveTo(0, 415);
    ctx.lineTo(0, 342);
    ctx.lineTo(130, 338);
    ctx.lineTo(175, 296);
    ctx.lineTo(285, 296);
    ctx.lineTo(340, 355);
    ctx.lineTo(535, 352);
    ctx.lineTo(585, 325);
    ctx.lineTo(710, 325);
    ctx.lineTo(755, 358);
    ctx.lineTo(965, 348);
    ctx.lineTo(1010, 302);
    ctx.lineTo(1145, 302);
    ctx.lineTo(1195, 348);
    ctx.lineTo(1280, 344);
    ctx.lineTo(1280, 415);
    ctx.closePath();
    ctx.fill();
  }

  drawDunes(ctx) {
    // Back rolling dune
    ctx.fillStyle = PALETTE.duneFar;
    ctx.beginPath();
    ctx.moveTo(0, 430);
    ctx.quadraticCurveTo(220, 335, 480, 388);
    ctx.quadraticCurveTo(790, 322, 1080, 385);
    ctx.quadraticCurveTo(1190, 360, 1280, 378);
    ctx.lineTo(1280, this.height);
    ctx.lineTo(0, this.height);
    ctx.closePath();
    ctx.fill();

    // Foreground desert floor surrounding the court
    const sandGrad = ctx.createLinearGradient(0, 380, 0, this.height);
    sandGrad.addColorStop(0, PALETTE.duneNear);
    sandGrad.addColorStop(0.55, "#b36c3b");
    sandGrad.addColorStop(1, "#6f3c1e");
    ctx.fillStyle = sandGrad;
    ctx.beginPath();
    ctx.moveTo(0, 420);
    ctx.quadraticCurveTo(320, 375, 640, 405);
    ctx.quadraticCurveTo(960, 435, 1280, 392);
    ctx.lineTo(1280, this.height);
    ctx.lineTo(0, this.height);
    ctx.closePath();
    ctx.fill();
  }

  drawSunShafts(ctx, time) {
    ctx.save();
    const sway = Math.sin(time * 0.25) * 18;
    const shaftGrad = ctx.createLinearGradient(640, 180, 640, 680);
    shaftGrad.addColorStop(0, "rgba(255, 224, 150, 0.14)");
    shaftGrad.addColorStop(1, "rgba(255, 200, 120, 0)");

    ctx.fillStyle = shaftGrad;
    ctx.beginPath();
    ctx.moveTo(575, 200);
    ctx.lineTo(705, 200);
    ctx.lineTo(890 + sway, 690);
    ctx.lineTo(390 + sway, 690);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  drawMonolithPillars(ctx, time) {
    const pulse = 0.55 + Math.sin(time * 1.9) * 0.25;

    for (const pillar of COURT_GEOMETRY.pillars) {
      const { x, topY, width, height } = pillar;

      // Ground contact shadow
      ctx.fillStyle = "rgba(35, 18, 9, 0.36)";
      ctx.beginPath();
      ctx.ellipse(x + width * 0.5, topY + height + 6, width * 0.72, 11, 0, 0, Math.PI * 2);
      ctx.fill();

      // Pillar main body
      const bodyGrad = ctx.createLinearGradient(x, topY, x + width, topY);
      bodyGrad.addColorStop(0, PALETTE.stoneLight);
      bodyGrad.addColorStop(0.55, PALETTE.stoneMid);
      bodyGrad.addColorStop(1, PALETTE.stoneDark);
      ctx.fillStyle = bodyGrad;
      ctx.fillRect(x, topY, width, height);

      // Sloped obelisk cap
      ctx.fillStyle = "#dfb37b";
      ctx.beginPath();
      ctx.moveTo(x - 4, topY);
      ctx.lineTo(x + width * 0.5, topY - 24);
      ctx.lineTo(x + width + 4, topY);
      ctx.closePath();
      ctx.fill();

      // Carved stone outline
      ctx.strokeStyle = PALETTE.stoneDeep;
      ctx.lineWidth = 2;
      ctx.strokeRect(x, topY, width, height);

      // Carved glowing glyph bands
      ctx.save();
      ctx.strokeStyle = PALETTE.glyphGlow;
      ctx.globalAlpha = pulse;
      ctx.lineWidth = 2.5;
      const cx = x + width * 0.5;
      const bandTop = topY + height * 0.22;
      const bandBottom = topY + height * 0.78;
      ctx.beginPath();
      ctx.moveTo(cx, bandTop);
      ctx.lineTo(cx, bandBottom);
      ctx.stroke();

      for (let i = 0; i < 4; i += 1) {
        const gy = bandTop + ((bandBottom - bandTop) / 3) * i;
        ctx.beginPath();
        ctx.moveTo(cx - width * 0.22, gy);
        ctx.lineTo(cx + width * 0.22, gy);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  drawCourtFloor(ctx, time) {
    const g = COURT_GEOMETRY;

    // Court shadow rim
    ctx.fillStyle = "rgba(28, 15, 8, 0.45)";
    ctx.beginPath();
    ctx.moveTo(g.backLeftX - 18, g.backY + 8);
    ctx.lineTo(g.backRightX + 18, g.backY + 8);
    ctx.lineTo(g.frontRightX + 26, g.frontY + 12);
    ctx.lineTo(g.frontLeftX - 26, g.frontY + 12);
    ctx.closePath();
    ctx.fill();

    // Sandstone court surface
    const floorGrad = ctx.createLinearGradient(0, g.backY, 0, g.frontY);
    floorGrad.addColorStop(0, PALETTE.sandFloorLight);
    floorGrad.addColorStop(0.55, "#c5864c");
    floorGrad.addColorStop(1, PALETTE.sandFloorDark);
    ctx.fillStyle = floorGrad;
    ctx.beginPath();
    ctx.moveTo(g.backLeftX, g.backY);
    ctx.lineTo(g.backRightX, g.backY);
    ctx.lineTo(g.frontRightX, g.frontY);
    ctx.lineTo(g.frontLeftX, g.frontY);
    ctx.closePath();
    ctx.fill();

    // Beveled stone border
    ctx.strokeStyle = PALETTE.stoneDeep;
    ctx.lineWidth = 4;
    ctx.stroke();

    // Perspective stone slab grid lines
    ctx.strokeStyle = "rgba(62, 35, 19, 0.45)";
    ctx.lineWidth = 1.5;
    const rows = 5;
    for (let r = 1; r < rows; r += 1) {
      const t = r / rows;
      const eased = t * t * 0.4 + t * 0.6;
      const y = g.backY + (g.frontY - g.backY) * eased;
      const leftX = g.backLeftX + (g.frontLeftX - g.backLeftX) * eased;
      const rightX = g.backRightX + (g.frontRightX - g.backRightX) * eased;
      ctx.beginPath();
      ctx.moveTo(leftX, y);
      ctx.lineTo(rightX, y);
      ctx.stroke();
    }

    const cols = 6;
    for (let c = 1; c < cols; c += 1) {
      const t = c / cols;
      const topX = g.backLeftX + (g.backRightX - g.backLeftX) * t;
      const bottomX = g.frontLeftX + (g.frontRightX - g.frontLeftX) * t;
      ctx.beginPath();
      ctx.moveTo(topX, g.backY);
      ctx.lineTo(bottomX, g.frontY);
      ctx.stroke();
    }

    // Glowing court center circle / glyph ring
    const ringAlpha = 0.28 + Math.sin(time * 1.4) * 0.1;
    ctx.save();
    ctx.strokeStyle = PALETTE.glyphGlow;
    ctx.globalAlpha = ringAlpha;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(this.width * 0.5, 535, 130, 34, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(this.width * 0.5, 535, 78, 20, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  drawCentralHypsometer(ctx, time) {
    // Distant measurement obelisk etched into the back of the court
    const cx = this.width * 0.5;
    const baseY = COURT_GEOMETRY.backY;
    const topY = 210;
    const halfW = 18;

    const grad = ctx.createLinearGradient(cx - halfW, topY, cx + halfW, topY);
    grad.addColorStop(0, "#d9ad74");
    grad.addColorStop(0.5, "#aa7342");
    grad.addColorStop(1, "#4e2e1a");

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(cx - halfW, baseY);
    ctx.lineTo(cx - 11, topY + 24);
    ctx.lineTo(cx, topY);
    ctx.lineTo(cx + 11, topY + 24);
    ctx.lineTo(cx + halfW, baseY);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = PALETTE.stoneDeep;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Hypsometer tick marks along the central obelisk
    const glow = 0.55 + Math.sin(time * 2.4) * 0.3;
    ctx.save();
    ctx.strokeStyle = PALETTE.glyphGlow;
    ctx.globalAlpha = glow;
    ctx.lineWidth = 2;
    for (let i = 0; i <= 7; i += 1) {
      const y = topY + 40 + i * 22;
      const tickW = i % 2 === 0 ? 11 : 6;
      ctx.beginPath();
      ctx.moveTo(cx - tickW, y);
      ctx.lineTo(cx + tickW, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  drawWindAndDust(ctx, time) {
    // Soft wind-blown sand streaks (disabled on calm levels like Level 1)
    if (this.windEnabled) {
      ctx.save();
      ctx.lineWidth = 1.5;
      for (const s of this.streaks) {
        ctx.strokeStyle = `rgba(248, 214, 158, ${s.alpha})`;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x + s.length, s.y + Math.sin(time + s.y) * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Floating sunlit dust motes
    ctx.save();
    for (const p of this.dust) {
      const twinkle = 0.65 + Math.sin(time * 2 + p.phase) * 0.35;
      ctx.fillStyle = `rgba(255, 232, 178, ${p.alpha * twinkle})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
