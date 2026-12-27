import { WORLD, DIFFICULTIES } from "./config.js?v=thanhhoa6";
import { ACTIVE_ART_STYLE, PANORAMA_TILE_W, createVietnamScenery, drawVietnamBackground, drawVietnamGround } from "./artStyle.js?v=thanhhoa6";
import { loadSettings, saveSettings, loadBestScore, saveBestScore } from "./storage.js?v=thanhhoa6";
import { AudioEngine } from "./audio.js?v=thanhhoa6";
import { Leaderboard, normalizeName } from "./leaderboard.js?v=thanhhoa6";
import { Player } from "./player.js?v=thanhhoa6";
import { ObstacleField } from "./obstacle.js?v=thanhhoa6";
import { ParticleSystem } from "./particles.js?v=thanhhoa6";
import { hitsGround, collidesWithPipes } from "./collision.js?v=thanhhoa6";

const STATES = Object.freeze({
  MENU: "MENU",
  READY: "READY",
  PLAYING: "PLAYING",
  PAUSED: "PAUSED",
  GAME_OVER: "GAME_OVER"
});

const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d", { alpha: false });
const $ = id => document.getElementById(id);
const ui = {
  menu: $("menu-screen"),
  ready: $("ready-screen"),
  hud: $("hud"),
  pause: $("pause-screen"),
  gameover: $("gameover-screen"),
  settings: $("settings-layer"),
  menuBest: $("menu-best"),
  score: $("score-value"),
  finalScore: $("final-score"),
  finalBest: $("final-best"),
  recordBadge: $("record-badge"),
  pauseMessage: $("pause-message"),
  sfxToggle: $("sfx-toggle"),
  bgmToggle: $("bgm-toggle"),
  volume: $("volume-range"),
  volumeLabel: $("volume-label"),
  difficulty: $("difficulty-select"),
  soundIcon: $("sound-icon"), name: $("player-name"), nameHint: $("name-hint"), board: $("leaderboard-layer"), boardStatus: $("leaderboard-status"), boardList: $("leaderboard-list"), boardRecord: $("leaderboard-record"), toast: $("milestone-toast"), topRecord: $("top-record"), hudTopName: $("hud-top-name"), hudTopScore: $("hud-top-score"), hudPlayerName: $("hud-player-name"), hudSoundOn: $("hud-sound-on"), hudSoundOff: $("hud-sound-off"), hudPauseIcon: $("hud-pause-icon"), hudResumeIcon: $("hud-resume-icon")
};

let settings = loadSettings();
let bestScore = loadBestScore();
let score = 0;
let previousBest = bestScore;
let state = STATES.MENU;
let settingsOpen = false;
let celebrated100 = false;
let themeValue = 0;
let currentStageTheme = "day";
function syncStageTheme() { const next = score >= 100 ? "night" : score >= 50 ? "sunset" : "day"; if (next !== currentStageTheme) { currentStageTheme = next; document.body.dataset.theme = next; } }
let toastTimer = 0;
let playerName = "";
const leaderboard = new Leaderboard();
let loadSeq = 0;
let sceneTime = 0;
let panoramaScroll = 0;
let lastFrame = 0;
let rafId = 0;
let pixelRatio = 1, viewScale = 1, viewOffsetX = 0, viewOffsetY = 0;

const audio = new AudioEngine(settings);
const player = new Player();
const obstacles = new ObstacleField();
const particles = new ParticleSystem();
const scenery = createVietnamScenery();


function resizeCanvas() {
 if (!ctx) return;
 const rect=canvas.getBoundingClientRect();
 pixelRatio=Math.min(window.devicePixelRatio||1,2);
 canvas.width=Math.max(1,Math.round(rect.width*pixelRatio));
 canvas.height=Math.max(1,Math.round(rect.height*pixelRatio));
 viewScale=Math.min(rect.width/WORLD.width,rect.height/WORLD.height);
 viewOffsetX=(rect.width-WORLD.width*viewScale)/2;
 viewOffsetY=(rect.height-WORLD.height*viewScale)/2;
}
function setState(next) {
  state = next;
  ui.menu.hidden = state !== STATES.MENU;
  ui.ready.hidden = state !== STATES.READY;
  ui.hud.hidden = state !== STATES.PLAYING;
  ui.pause.hidden = state !== STATES.PAUSED;
  ui.gameover.hidden = state !== STATES.GAME_OVER;
  ui.settings.hidden = !settingsOpen;
  syncStageTheme();
  refreshHud();
}

function refreshHud() {
  ui.menuBest.textContent = String(bestScore);
  ui.score.textContent = String(score);
  ui.finalScore.textContent = String(score);
  ui.finalBest.textContent = String(bestScore);
  if (ui.hudPlayerName) ui.hudPlayerName.textContent = readPlayerName() || playerName || "Khách";
  if (ui.hudPauseIcon) ui.hudPauseIcon.toggleAttribute("hidden", state === STATES.PAUSED);
  if (ui.hudResumeIcon) ui.hudResumeIcon.toggleAttribute("hidden", state !== STATES.PAUSED);
}

function updateSettingsControls() {
  ui.sfxToggle.textContent = settings.sfx ? "Bật" : "Tắt";
  ui.sfxToggle.setAttribute("aria-pressed", String(settings.sfx));
  ui.bgmToggle.textContent = settings.bgm ? "Bật" : "Tắt";
  ui.bgmToggle.setAttribute("aria-pressed", String(settings.bgm));
  ui.volume.value = String(Math.round(settings.volume * 100));
  ui.volumeLabel.textContent = Math.round(settings.volume * 100) + "%";
  ui.difficulty.value = settings.difficulty;
  const soundOn = settings.sfx || settings.bgm;
  if (ui.soundIcon) ui.soundIcon.textContent = soundOn ? "♫" : "♪";
  document.querySelectorAll('[data-action="quick-sound"]').forEach(btn => btn.setAttribute("aria-pressed", String(soundOn)));
  if (ui.hudSoundOn) ui.hudSoundOn.toggleAttribute("hidden", !soundOn);
  if (ui.hudSoundOff) ui.hudSoundOff.toggleAttribute("hidden", soundOn);
}

function applySettings(next) {
  settings = { ...settings, ...next };
  saveSettings(settings);
  audio.setSettings(settings);
  updateSettingsControls();
}

function readPlayerName() {
  return normalizeName(ui.name.value);
}

function showNameHint(message = "") {
  if (!ui.nameHint) return;
  ui.nameHint.textContent = message;
  ui.nameHint.hidden = !message;
}

function beginReady() {
  playerName = readPlayerName();
  if (!playerName) {
    showNameHint("Vui lòng nhập tên trước khi bắt đầu.");
    ui.name.focus();
    return;
  }
  showNameHint("");
  try { localStorage.setItem("may-nho.name", playerName); } catch {}
  celebrated100 = false;
  score = 0;
  themeValue = 0;
  syncStageTheme();
  ui.toast.classList.remove("visible");
  previousBest = bestScore;
  player.reset();
  obstacles.reset(settings.difficulty);
  particles.clear();
  settingsOpen = false;
  setState(STATES.READY);
  audio.playMenu();
}

function beginPlaying() {
  if (state !== STATES.READY) return;
  state = STATES.PLAYING;
  player.flap(DIFFICULTIES[settings.difficulty].flapVelocity);
  particles.emit(player.x - 10, player.y + 8, 5);
  audio.playGame();
  audio.playFlap();
  setState(state);
}

function flap() {
  if (state !== STATES.PLAYING) return;
  player.flap(DIFFICULTIES[settings.difficulty].flapVelocity);
  particles.emit(player.x - 12, player.y + 7, 4);
  audio.playFlap();
}

function handleCanvasInput(event) {
  if (settingsOpen || (ui.board && !ui.board.hidden)) return;
  event.preventDefault();
  if (event.button !== undefined && event.button !== 0 && event.pointerType === "mouse") return;
  if (state === STATES.MENU) beginReady();
  else if (state === STATES.READY) beginPlaying();
  else if (state === STATES.PLAYING) flap();
}

function pauseGame(fromVisibility = false) {
  if (state !== STATES.PLAYING) return;
  ui.pauseMessage.textContent = fromVisibility
    ? "Trò chơi đã tạm dừng khi bạn rời tab. Chạm Bay tiếp khi sẵn sàng."
    : "Sẵn sàng bay tiếp chưa?";
  setState(STATES.PAUSED);
  audio.pauseMusic();
}

function resumeGame() {
  if (state !== STATES.PAUSED) return;
  lastFrame = 0;
  setState(STATES.PLAYING);
  audio.resume();
}

function goHome() {
  settingsOpen = false;
  particles.clear();
  player.reset();
  obstacles.reset(settings.difficulty);
  score = 0;
  themeValue = 0;
  celebrated100 = false;
  syncStageTheme();
  audio.playMenu();
  setState(STATES.MENU);
}

function showTopRecord() {
  const top = leaderboard.entries[0];
  if (!top) {
    ui.topRecord.textContent = "";
    if (ui.hudTopName) ui.hudTopName.textContent = "Chưa có";
    if (ui.hudTopScore) ui.hudTopScore.textContent = "0";
    return;
  }
  const prefix = leaderboard.online ? "#1 " : "Offline #1 ";
  ui.topRecord.textContent = prefix + top.name + " · " + String(top.score);
  if (ui.hudTopName) ui.hudTopName.textContent = top.name;
  if (ui.hudTopScore) ui.hudTopScore.textContent = String(top.score);
}

function renderLeaderboard(rows) {
  if (!leaderboard.online) {
    ui.boardStatus.textContent = "Chế độ Offline — chỉ hiện điểm lưu trên máy này";
  } else if (leaderboard.lastSubmitError) {
    ui.boardStatus.textContent = "Bảng xếp hạng chung (Online) — chưa gửi được điểm vừa chơi lên máy chủ";
  } else if (!rows.length) {
    ui.boardStatus.textContent = "Chưa có kỷ lục nào — hãy là người đầu tiên!";
  } else {
    ui.boardStatus.textContent = "Bảng xếp hạng chung (Online)";
  }

  ui.boardRecord.textContent = rows.length
    ? "#1 Kỷ lục cao nhất: " + rows[0].name + " — " + String(rows[0].score)
    : "Chưa có kỷ lục nào — hãy là người đầu tiên!";

  ui.boardList.replaceChildren(...rows.map((row, i) => {
    const el = document.createElement("div");
    el.className = "leaderboard-row" + (i === 0 ? " leaderboard-top" : "");
    const name = document.createElement("span");
    name.textContent = (i + 1) + ". " + row.name;
    const value = document.createElement("strong");
    value.textContent = String(row.score);
    el.append(name, value);
    return el;
  }));
}

function finishGame() {
  if (state !== STATES.PLAYING) return;
  const finishedScore = score;
  const finishedName = readPlayerName() || playerName;
  particles.crash(player.x, player.y);
  if (finishedScore > bestScore) {
    bestScore = finishedScore;
    saveBestScore(bestScore);
  }
  ui.recordBadge.hidden = finishedScore <= previousBest;
  showTopRecord();
  setState(STATES.GAME_OVER);
  audio.stopMusic();
  audio.playGameOver();
  audio.playCrash();
  if (finishedScore > 0) {
    leaderboard.submitScore(finishedName, finishedScore).then(() => {
      showTopRecord();
      if (!ui.board.hidden) renderLeaderboard(leaderboard.entries);
    });
  }
}

function update(dt) {
  const themeTarget = score >= 100 ? 2 : score >= 50 ? 1 : 0;
  themeValue += (themeTarget - themeValue) * Math.min(1, dt / 1.7);
  if (state === STATES.MENU || state === STATES.READY || state === STATES.PLAYING) {
    sceneTime += dt;
    const panSpeed = state === STATES.PLAYING ? obstacles.speed * 0.2 : 22;
    panoramaScroll = (panoramaScroll + panSpeed * dt) % PANORAMA_TILE_W;
  }
  particles.update(dt);

  if (state === STATES.MENU) {
    player.y = WORLD.playerStartY + Math.sin(sceneTime * 2.6) * 8;
    player.angle = Math.sin(sceneTime * 1.4) * 0.05;
    player.wingTime += dt;
    return;
  }

  if (state === STATES.READY) {
    player.y = WORLD.playerStartY + Math.sin(sceneTime * 2.8) * 8;
    player.angle = Math.sin(sceneTime * 1.5) * 0.04;
    player.wingTime += dt;
    return;
  }

  if (state !== STATES.PLAYING) return;

  player.update(dt, DIFFICULTIES[settings.difficulty].gravity);
  const passed = obstacles.update(dt, score, settings.difficulty);
  if (passed > 0) {
    score += passed;
    if (!celebrated100 && score >= 100) { celebrated100 = true; showMilestone(); particles.emit(180, 55, 28, true); audio.playScore(); }
    for (let i = 0; i < passed; i += 1) {
      audio.playScore();
      particles.emit(player.x + 8, player.y, 8);
    }
    syncStageTheme();
  refreshHud();
  }

  if (hitsGround(player.getCircle(), WORLD.groundY) ||
      collidesWithPipes(player.getCircle(), obstacles.getColliders())) {
    finishGame();
  }
}

function showMilestone() { ui.toast.textContent = "Chúc mừng " + playerName + " đạt 100 điểm!"; ui.toast.classList.add("visible"); clearTimeout(toastTimer); toastTimer = setTimeout(() => ui.toast.classList.remove("visible"), 3000); }

function drawBackground() {
  drawVietnamBackground(ctx, scenery, sceneTime, themeValue, panoramaScroll, ACTIVE_ART_STYLE);
}

function drawGround() {
  drawVietnamGround(ctx, scenery, sceneTime, themeValue, ACTIVE_ART_STYLE);
}

function drawScene() {
 if(!ctx)return;
 ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);
 ctx.fillStyle="#b9e7e8";ctx.fillRect(0,0,canvas.width,canvas.height);
 ctx.imageSmoothingEnabled = true; ctx.lineJoin = "round"; ctx.lineCap = "round"; ctx.save();ctx.setTransform(pixelRatio*viewScale,0,0,pixelRatio*viewScale,pixelRatio*viewOffsetX,pixelRatio*viewOffsetY);
 ctx.beginPath();ctx.rect(0,0,360,640);ctx.clip();
 const shake=particles.getShakeOffset();ctx.translate(shake.x,shake.y);
 const nightAlpha = Math.max(0, Math.min(1, themeValue - 1)); drawBackground(); if (state !== STATES.MENU && state !== STATES.READY) obstacles.draw(ctx, nightAlpha);
 drawGround();player.draw(ctx, sceneTime, state === STATES.MENU || state === STATES.READY, state === STATES.GAME_OVER);particles.draw(ctx);
 if(particles.flash>0){ctx.fillStyle="rgba(255,255,255,"+Math.min(.62,particles.flash*1.8)+")";ctx.fillRect(0,0,360,640);}ctx.restore();
}
function frame(now) {
  const dt = lastFrame ? Math.min((now - lastFrame) / 1000, 0.05) : 0;
  lastFrame = now;
  update(dt);
  drawScene();
  rafId = window.requestAnimationFrame(frame);
}

function onKeyDown(event) {
  if ((event.code === "Space" || event.key === "ArrowUp") && event.repeat) return;
  if (ui.board && !ui.board.hidden) { if (event.key === "Escape") closeLeaderboard(); return; }
  if (settingsOpen) {
    if (event.key === "Escape") closeSettings();
    return;
  }
  if (event.key === "Escape" || event.key.toLowerCase() === "p") {
    if (state === STATES.PLAYING) pauseGame();
    else if (state === STATES.PAUSED) resumeGame();
    return;
  }
  if (event.code !== "Space" && event.key !== "ArrowUp") return;
  if (event.target instanceof HTMLElement && event.target.closest("button, input, select")) return;
  event.preventDefault();
  if (state === STATES.MENU) beginReady();
  else if (state === STATES.READY) beginPlaying();
  else if (state === STATES.PLAYING) flap();
}

function closeLeaderboard() {
  loadSeq += 1;
  ui.board.hidden = true;
}

async function openLeaderboard() {
  const seq = ++loadSeq;
  ui.board.hidden = false;
  ui.boardStatus.textContent = "Đang tải bảng xếp hạng...";
  ui.boardRecord.textContent = "";
  ui.boardList.replaceChildren();
  const rows = await leaderboard.load(true);
  if (seq !== loadSeq || ui.board.hidden) return;
  renderLeaderboard(rows);
  showTopRecord();
}
function openSettings() {
  if (state !== STATES.MENU) return;
  settingsOpen = true;
  ui.settings.hidden = false;
  updateSettingsControls();
  $("sfx-toggle").focus();
}

function closeSettings() {
  settingsOpen = false;
  ui.settings.hidden = true;
  $("settings-button")?.focus();
}

function toggleQuickSound() {
  const next = !(settings.sfx || settings.bgm);
  applySettings({ sfx: next, bgm: next });
}

document.querySelectorAll("[data-action]").forEach(button => {
  button.addEventListener("pointerdown", event => event.stopPropagation());
  button.addEventListener("click", event => {
    event.stopPropagation();
    const action = button.dataset.action;
    if (action === "play") beginReady();
    else if (action === "settings") openSettings();
    else if (action === "quick-sound") toggleQuickSound();
    else if (action === "pause") pauseGame();
    else if (action === "resume") resumeGame();
    else if (action === "home") goHome();
    else if (action === "again") beginReady();
    else if (action === "close-settings") closeSettings();
    else if (action === "leaderboard") openLeaderboard();
    else if (action === "close-leaderboard") closeLeaderboard();
  });
});

document.querySelectorAll("[data-setting]").forEach(button => {
  button.addEventListener("click", event => {
    event.stopPropagation();
    const key = button.dataset.setting;
    applySettings({ [key]: !settings[key] });
  });
});

ui.volume.addEventListener("input", event => {
  event.stopPropagation();
  applySettings({ volume: Number(ui.volume.value) / 100 });
});
ui.difficulty.addEventListener("change", event => {
  event.stopPropagation();
  applySettings({ difficulty: ui.difficulty.value });
});
ui.settings.addEventListener("pointerdown", event => {
  if (event.target === ui.settings) closeSettings();
  else event.stopPropagation();
});
ui.board.addEventListener("pointerdown", event => {
  if (event.target === ui.board) closeLeaderboard();
  else event.stopPropagation();
});

canvas.addEventListener("pointerdown", handleCanvasInput);
canvas.addEventListener("contextmenu", event => event.preventDefault());
window.addEventListener("keydown", onKeyDown);
try { ui.name.value = localStorage.getItem("may-nho.name") || ""; } catch {}
ui.name.addEventListener("input", () => { if (readPlayerName()) showNameHint(""); });
window.addEventListener("resize", resizeCanvas, { passive: true });
document.addEventListener("visibilitychange", () => {
  lastFrame = 0;
  if (document.hidden) {
    if (state === STATES.PLAYING) pauseGame(true);
    audio.suspend();
  }
});

updateSettingsControls();
obstacles.reset(settings.difficulty);
setState(STATES.MENU);
resizeCanvas();
if (!rafId) rafId = window.requestAnimationFrame(frame);
leaderboard.load(true).then(() => { showTopRecord(); });
