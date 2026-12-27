import { WORLD, COLORS, DIFFICULTIES, OBSTACLE_PROGRESSION, clamp, randomBetween } from "./config.js?v=wave1";

const TWO_PI = Math.PI * 2;

function resolveDifficultyKey(difficultyKey) {
  return Object.prototype.hasOwnProperty.call(DIFFICULTIES, difficultyKey)
    ? difficultyKey
    : "normal";
}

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

export const OBSTACLE_BEHAVIORS = Object.freeze({
  static: Object.freeze({
    init(pipe) {
      pipe.moveSpeed = 0;
      pipe.moveAmplitude = 0;
      pipe.phase = 0;
    },
    update() {}
  }),
  verticalWave: Object.freeze({
    init(pipe, params, bounds) {
      const availableHalfSpan = Math.max(0, (bounds.maxY - bounds.minY) / 2);
      const amplitude = Math.min(params.amplitude, availableHalfSpan);
      pipe.baseGapY = clamp(pipe.gapY, bounds.minY + amplitude, bounds.maxY - amplitude);
      pipe.minY = bounds.minY;
      pipe.maxY = bounds.maxY;
      pipe.moveAmplitude = amplitude;
      pipe.moveSpeed = params.moveSpeed;
      pipe.phase = randomBetween(0, TWO_PI);
      pipe.gapY = clamp(
        pipe.baseGapY + Math.sin(pipe.phase) * pipe.moveAmplitude,
        pipe.minY,
        pipe.maxY
      );
    },
    update(pipe, dt) {
      if (pipe.moveAmplitude <= 0 || pipe.moveSpeed <= 0) return;
      pipe.phase = (pipe.phase + pipe.moveSpeed * dt) % TWO_PI;
      pipe.gapY = clamp(
        pipe.baseGapY + Math.sin(pipe.phase) * pipe.moveAmplitude,
        pipe.minY,
        pipe.maxY
      );
    }
  })
});

export function getSpawnProfile(score = 0, difficultyKey = "normal") {
  const safeScore = Number.isFinite(score) ? Math.max(0, score) : 0;
  const key = resolveDifficultyKey(difficultyKey);
  const config = DIFFICULTIES[key];
  const wave = OBSTACLE_PROGRESSION.verticalWave;
  const gap = Math.max(config.gap, OBSTACLE_PROGRESSION.minGap);
  const minY = OBSTACLE_PROGRESSION.edgePadding + gap / 2;
  const maxY = WORLD.groundY - OBSTACLE_PROGRESSION.edgePadding - gap / 2;

  if (safeScore < wave.unlockScore) {
    return {
      behavior: "static",
      gap,
      minY,
      maxY,
      maxDeltaY: config.maxDeltaY,
      spacing: config.spacing,
      params: null
    };
  }

  const mult = Object.prototype.hasOwnProperty.call(wave.difficultyMultipliers, key)
    ? wave.difficultyMultipliers[key]
    : wave.defaultMultiplier;
  const progressSpan = Math.max(1, wave.maxScore - wave.unlockScore);
  const progress = clamp((safeScore - wave.unlockScore) / progressSpan, 0, 1);
  const waveChance = clamp(
    wave.baseChanceStart + progress * (mult.maxChance - wave.baseChanceStart),
    0,
    mult.maxChance
  );
  const rawSpeed = wave.baseSpeedStart + (safeScore - wave.unlockScore) * wave.speedPerPoint;
  const moveSpeed = Math.min(wave.maxSpeed, rawSpeed * mult.speedMult);
  const amplitude = wave.baseAmplitude * mult.ampMult;
  const canWave = (maxY - minY) / 2 >= wave.minAmplitude;
  const behavior = canWave && Math.random() < waveChance ? "verticalWave" : "static";

  return {
    behavior,
    gap,
    minY,
    maxY,
    maxDeltaY: config.maxDeltaY,
    spacing: config.spacing,
    params: behavior === "verticalWave" ? { moveSpeed, amplitude } : null
  };
}

export class ObstacleField {
  constructor() {
    this.pipes = [];
    this.speed = DIFFICULTIES.normal.startSpeed;
    this.previousGapY = WORLD.playerStartY;
    this.difficulty = "normal";
  }

  reset(difficulty = "normal") {
    this.difficulty = resolveDifficultyKey(difficulty);
    this.pipes = [];
    this.speed = DIFFICULTIES[this.difficulty].startSpeed;
    this.previousGapY = 302;
    this.spawn(true, 0);
  }

  spawn(first = false, score = 0) {
    const profile = getSpawnProfile(score, this.difficulty);
    const center = first
      ? clamp(WORLD.playerStartY + 6, profile.minY, profile.maxY)
      : clamp(
          this.previousGapY + randomBetween(-profile.maxDeltaY, profile.maxDeltaY),
          profile.minY,
          profile.maxY
        );
    const x = first ? WORLD.spawnX : this.pipes[this.pipes.length - 1].x + profile.spacing;
    const behaviorKey = Object.prototype.hasOwnProperty.call(OBSTACLE_BEHAVIORS, profile.behavior)
      ? profile.behavior
      : "static";
    const pipe = {
      x,
      gapY: center,
      baseGapY: center,
      gap: profile.gap,
      minY: profile.minY,
      maxY: profile.maxY,
      behavior: behaviorKey,
      moveSpeed: 0,
      moveAmplitude: 0,
      phase: 0,
      passed: false
    };
    OBSTACLE_BEHAVIORS[behaviorKey].init(pipe, profile.params, {
      minY: profile.minY,
      maxY: profile.maxY
    });
    this.pipes.push(pipe);
    this.previousGapY = center;
  }

  update(dt, score, difficulty) {
    const key = resolveDifficultyKey(difficulty);
    const config = DIFFICULTIES[key];
    this.difficulty = key;
    this.speed = Math.min(config.maxSpeed, config.startSpeed + score * config.speedPerPoint);
    let passedCount = 0;
    for (const pipe of this.pipes) {
      pipe.x -= this.speed * dt;
      const handler = OBSTACLE_BEHAVIORS[pipe.behavior] || OBSTACLE_BEHAVIORS.static;
      handler.update(pipe, dt);
      if (!pipe.passed && WORLD.playerX > pipe.x + WORLD.pipeWidth / 2) {
        pipe.passed = true;
        passedCount += 1;
      }
    }
    this.pipes = this.pipes.filter(pipe => pipe.x + WORLD.pipeWidth > -14);
    if (this.pipes.length === 0) this.spawn(true, score);
    while (this.pipes[this.pipes.length - 1].x < WORLD.width - config.spacing) {
      this.spawn(false, score);
    }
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