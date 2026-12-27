import { WORLD, DIFFICULTIES, OBSTACLE_PROGRESSION, clamp, randomBetween } from "./config.js?v=thanhhoa6";
import { ACTIVE_ART_STYLE, drawBambooPipeTre2 } from "./artStyle.js?v=thanhhoa6";

const TWO_PI = Math.PI * 2;

function resolveDifficultyKey(difficultyKey) {
  return Object.prototype.hasOwnProperty.call(DIFFICULTIES, difficultyKey)
    ? difficultyKey
    : "normal";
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

  draw(ctx, nightAlpha = 0) {
    for (const pipe of this.pipes) {
      const gapTop = pipe.gapY - pipe.gap / 2;
      const gapBottom = pipe.gapY + pipe.gap / 2;
      const isWave = pipe.behavior === "verticalWave";
      let dir = 0; if (isWave) { const vy = Math.cos(pipe.phase); if (pipe.lastArrowDir === undefined || Math.abs(vy) > 0.14) pipe.lastArrowDir = vy <= 0 ? -1 : 1; dir = pipe.lastArrowDir; }
      drawBambooPipeTre2(ctx, pipe.x, gapTop, 0, WORLD.pipeWidth, { isWave, isUpper: true, dir, nightAlpha });
      drawBambooPipeTre2(ctx, pipe.x, gapBottom, WORLD.groundY, WORLD.pipeWidth, { isWave, isUpper: false, dir, nightAlpha });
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