export const WORLD = Object.freeze({
  width: 360,
  height: 640,
  groundY: 560,
  playerX: 104,
  playerStartY: 298,
  pipeWidth: 58,
  spawnX: 390,
  safeMargin: 42
});

export const COLORS = Object.freeze({
  skyTop: "#a6e2ed",
  skyBottom: "#f8d9b8",
  hillFar: "#a7d7c4",
  hillNear: "#77c1a8",
  ground: "#9bd185",
  groundDark: "#6fad72",
  pipe: "#54b99a",
  pipeLight: "#a6e7b8",
  pipeDark: "#328c7e",
  player: "#ffe39b",
  playerShade: "#f5b96f",
  ink: "#29464d",
  particle: ["#fff2b8", "#ffffff", "#a6e8d0", "#ffbd92"]
});

export const DIFFICULTIES = Object.freeze({
  easy: Object.freeze({
    gravity: 820,
    flapVelocity: -320,
    gap: 176,
    startSpeed: 136,
    maxSpeed: 196,
    speedPerPoint: 3,
    maxDeltaY: 52,
    spacing: 238
  }),
  normal: Object.freeze({
    gravity: 960,
    flapVelocity: -342,
    gap: 156,
    startSpeed: 158,
    maxSpeed: 232,
    speedPerPoint: 3.6,
    maxDeltaY: 66,
    spacing: 220
  }),
  hard: Object.freeze({
    gravity: 1090,
    flapVelocity: -362,
    gap: 138,
    startSpeed: 176,
    maxSpeed: 252,
    speedPerPoint: 4.1,
    maxDeltaY: 76,
    spacing: 210
  })
});

export const OBSTACLE_PROGRESSION = Object.freeze({
  minGap: 128,
  edgePadding: 38,
  verticalWave: Object.freeze({
    unlockScore: 50,
    maxScore: 100,
    baseChanceStart: 0.5,
    baseChanceEnd: 0.9,
    baseSpeedStart: 1.1,
    speedPerPoint: 0.03,
    maxSpeed: 3.0,
    baseAmplitude: 34,
    minAmplitude: 10,
    difficultyMultipliers: Object.freeze({
      easy: Object.freeze({ speedMult: 0.8, ampMult: 0.8, maxChance: 0.75 }),
      normal: Object.freeze({ speedMult: 1.0, ampMult: 1.0, maxChance: 0.9 }),
      hard: Object.freeze({ speedMult: 1.15, ampMult: 1.05, maxChance: 0.95 })
    }),
    defaultMultiplier: Object.freeze({ speedMult: 1.0, ampMult: 1.0, maxChance: 0.9 })
  })
});

export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
export const randomBetween = (min, max) => min + Math.random() * (max - min);