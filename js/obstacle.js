import { WORLD, COLORS, DIFFICULTIES, clamp, randomBetween } from "./config.js";

function roundedRect(ctx, x, y, width, height, radius) {
  if (height <= 0 || width <= 0) return;
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawPipe(ctx, x, y, width, height, edge) {
  if (height < 14) return;
  const capHeight = 17;
  const capY = edge === "bottom" ? y + height - capHeight : y;
  const bodyY = edge === "bottom" ? y : y + capHeight - 1;
  const bodyHeight = Math.max(0, height - capHeight + 1);
  const bodyGradient = ctx.createLinearGradient(x, 0, x + width, 0);
  bodyGradient.addColorStop(0, "#348e7e");
  bodyGradient.addColorStop(0.18, COLORS.pipe);
  bodyGradient.addColorStop(0.7, "#65c7a4");
  bodyGradient.addColorStop(1, "#2e887b");

  ctx.save();
  ctx.shadowColor = "rgba(38, 93, 81, .18)";
  ctx.shadowBlur = 7;
  ctx.shadowOffsetX = 2;
  ctx.fillStyle = bodyGradient;
  roundedRect(ctx, x + 4, bodyY, width - 8, bodyHeight, 8);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.fillStyle = bodyGradient;
  roundedRect(ctx, x, capY, width, capHeight, 6);
  ctx.fill();

  ctx.lineWidth = 1.4;
  ctx.strokeStyle = "rgba(34, 117, 99, .6)";
  roundedRect(ctx, x + 4, bodyY, width - 8, bodyHeight, 8);
  ctx.stroke();
  roundedRect(ctx, x, capY, width, capHeight, 6);
  ctx.stroke();

  ctx.strokeStyle = "rgba(214, 255, 222, .72)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 11, bodyY + 5);
  ctx.lineTo(x + 11, bodyY + Math.max(6, bodyHeight - 5));
  ctx.stroke();

  ctx.fillStyle = "rgba(255,255,255,.28)";
  ctx.fillRect(x + 6, capY + (edge === "bottom" ? 2 : 3), width - 12, 2);
  ctx.restore();
}

export class ObstacleField {
  constructor() {
    this.pipes = [];
    this.speed = DIFFICULTIES.normal.startSpeed;
    this.previousGapY = WORLD.playerStartY;
    this.difficulty = "normal";
  }

  reset(difficulty = "normal") {
    this.difficulty = difficulty;
    this.pipes = [];
    this.speed = DIFFICULTIES[difficulty].startSpeed;
    this.previousGapY = 302;
    this.spawn(true);
  }

  spawn(first = false) {
    const config = DIFFICULTIES[this.difficulty];
    const gap = Math.max(config.gap, 128);
    const minY = 38 + gap / 2;
    const maxY = WORLD.groundY - 38 - gap / 2;
    const center = first
      ? clamp(WORLD.playerStartY + 6, minY, maxY)
      : clamp(this.previousGapY + randomBetween(-config.maxDeltaY, config.maxDeltaY), minY, maxY);
    const x = first ? WORLD.spawnX : this.pipes[this.pipes.length - 1].x + config.spacing;
    this.pipes.push({ x, gapY: center, gap, passed: false });
    this.previousGapY = center;
  }

  update(dt, score, difficulty) {
    const config = DIFFICULTIES[difficulty];
    this.difficulty = difficulty;
    this.speed = Math.min(config.maxSpeed, config.startSpeed + score * config.speedPerPoint);
    let passedCount = 0;
    for (const pipe of this.pipes) {
      pipe.x -= this.speed * dt;
      if (!pipe.passed && WORLD.playerX > pipe.x + WORLD.pipeWidth / 2) {
        pipe.passed = true;
        passedCount += 1;
      }
    }
    this.pipes = this.pipes.filter(pipe => pipe.x + WORLD.pipeWidth > -14);
    if (this.pipes.length === 0) this.spawn(true);
    while (this.pipes[this.pipes.length - 1].x < WORLD.width - config.spacing) this.spawn();
    return passedCount;
  }

  draw(ctx) {
    for (const pipe of this.pipes) {
      const gapTop = pipe.gapY - pipe.gap / 2;
      const gapBottom = pipe.gapY + pipe.gap / 2;
      drawPipe(ctx, pipe.x, 0, WORLD.pipeWidth, gapTop, "bottom");
      drawPipe(ctx, pipe.x, gapBottom, WORLD.pipeWidth, WORLD.groundY - gapBottom, "top");
    }
  }

  getColliders() {
    const pad = 2;
    return this.pipes.flatMap(pipe => {
      const gapTop = pipe.gapY - pipe.gap / 2;
      const gapBottom = pipe.gapY + pipe.gap / 2;
      return [
        { x: pipe.x - pad, y: 0, width: WORLD.pipeWidth + pad * 2, height: gapTop },
        { x: pipe.x - pad, y: gapBottom, width: WORLD.pipeWidth + pad * 2, height: WORLD.groundY - gapBottom }
      ];
    });
  }
}