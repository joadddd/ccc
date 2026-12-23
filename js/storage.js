const SETTINGS_KEY = "may-nho.settings.v1";
const BEST_KEY = "may-nho.best.v1";

export const DEFAULT_SETTINGS = Object.freeze({
  sfx: true,
  bgm: true,
  volume: 0.65,
  difficulty: "normal"
});

function validDifficulty(value) {
  return value === "easy" || value === "normal" || value === "hard";
}

export function loadSettings() {
  try {
    const value = JSON.parse(localStorage.getItem(SETTINGS_KEY) || "null");
    if (!value || typeof value !== "object") return { ...DEFAULT_SETTINGS };
    return {
      sfx: typeof value.sfx === "boolean" ? value.sfx : DEFAULT_SETTINGS.sfx,
      bgm: typeof value.bgm === "boolean" ? value.bgm : DEFAULT_SETTINGS.bgm,
      volume: typeof value.volume === "number"
        ? Math.min(1, Math.max(0, value.volume))
        : DEFAULT_SETTINGS.volume,
      difficulty: validDifficulty(value.difficulty) ? value.difficulty : DEFAULT_SETTINGS.difficulty
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Storage may be disabled or full. The current session still works without it.
  }
}

export function loadBestScore() {
  try {
    const value = Number.parseInt(localStorage.getItem(BEST_KEY) || "0", 10);
    return Number.isFinite(value) && value > 0 ? value : 0;
  } catch {
    return 0;
  }
}

export function saveBestScore(score) {
  try {
    localStorage.setItem(BEST_KEY, String(Math.max(0, Math.floor(score))));
  } catch {
    // Keep the in-memory record when storage is unavailable.
  }
}