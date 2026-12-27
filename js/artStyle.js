import { WORLD } from "./config.js?v=thanhhoa6";

const TWO_PI = Math.PI * 2;

export const ART_STYLES = Object.freeze({
  vietnamCute: Object.freeze({
    id: "vietnamCute",
    birdVariant: "chimB",
    pipeVariant: "tre2",
    stages: Object.freeze({
      day: Object.freeze({
        skyTop: "#8ed7ea", skyMid: "#cbeedc", skyBottom: "#fbe2c0",
        sun: "#fff6cf", sunGlow: "rgba(255,244,186,0.42)", sunRadius: 17,
        cloudFill: "#fffdf7", cloudShade: "#d9ece7", cloudSwirl: "rgba(148,198,190,0.45)",
        mountainFar: "#8ac5b2", mountainHighlight: "#a6dac6",
        templeColor: "#78ad9e", templeRoof: "#b85c43", templeGlow: "rgba(255,224,140,0)",
        houseWalls: Object.freeze(["#f4d9a6", "#f0c994", "#e8c49a", "#f2e1be"]),
        roofTile: "#c55e43", roofDark: "#94402d",
        windowDim: "#6c7675", windowLit: "#ffd97d",
        lanternBody: "#e4573e", lanternTrim: "#f5b841", lanternGlowAlpha: 0,
        grassTop: "#7bc761", grassBody: "#5eae50", grassShade: "#468d41",
        flowerColors: Object.freeze(["#fff5c2", "#ffb8aa", "#ffd86b"]),
        earthTop: "#c99562", earthBody: "#b07c4f", brickColor: "#c28658", brickShade: "#97643f",
        starAlpha: 0
      }),
      sunset: Object.freeze({
        skyTop: "#8e6ca8", skyMid: "#e39887", skyBottom: "#f7cfa3",
        sun: "#ffe6a3", sunGlow: "rgba(255,196,118,0.42)", sunRadius: 21,
        cloudFill: "#ffe6d1", cloudShade: "#d6948c", cloudSwirl: "rgba(255,232,206,0.35)",
        mountainFar: "#9b6778", mountainHighlight: "#b67e85",
        templeColor: "#764b5f", templeRoof: "#8a3d38", templeGlow: "rgba(255,210,120,0.45)",
        houseWalls: Object.freeze(["#c98c7c", "#b8796f", "#d49a82", "#ad726a"]),
        roofTile: "#7f3636", roofDark: "#5e2528",
        windowDim: "#523841", windowLit: "#ffdf7e",
        lanternBody: "#f2643d", lanternTrim: "#ffd166", lanternGlowAlpha: 0.45,
        grassTop: "#6a9b57", grassBody: "#517f48", grassShade: "#3c6238",
        flowerColors: Object.freeze(["#ffe49e", "#ffb296", "#fff0c2"]),
        earthTop: "#a66c50", earthBody: "#88543f", brickColor: "#9a6349", brickShade: "#734432",
        starAlpha: 0.18
      }),
      night: Object.freeze({
        skyTop: "#1a284e", skyMid: "#293e6d", skyBottom: "#455884",
        sun: "#fff2be", sunGlow: "rgba(255,242,190,0.2)", sunRadius: 18,
        cloudFill: "#5c709c", cloudShade: "#3d4e75", cloudSwirl: "rgba(182,200,232,0.22)",
        mountainFar: "#2b4262", mountainHighlight: "#3a567a",
        templeColor: "#243652", templeRoof: "#4c3242", templeGlow: "rgba(255,218,128,0.55)",
        houseWalls: Object.freeze(["#465170", "#3d4766", "#505a7a", "#38415c"]),
        roofTile: "#3c2e42", roofDark: "#2a1f31",
        windowDim: "#252b3d", windowLit: "#ffe082",
        lanternBody: "#f06e43", lanternTrim: "#ffd166", lanternGlowAlpha: 0.65,
        grassTop: "#3c7254", grassBody: "#2d5a42", grassShade: "#214332",
        flowerColors: Object.freeze(["#ffe8a6", "#d8e2ff", "#ffcfb8"]),
        earthTop: "#5a4647", earthBody: "#453639", brickColor: "#534042", brickShade: "#3a2c2f",
        starAlpha: 1
      })
    }),
    bird: Object.freeze({
      outline: "#5e3820", body: "#fff8e6", bodyShade: "#f1cf84",
      crestMain: "#d94f30", crestAccent: "#f5b841", collar: "#d94f30",
      beak: "#eb9438", wing: "#f7d47c", wingDot: "#c96f1d", wingStripe: "#d94f30",
      cheek: "rgba(242,138,116,0.68)", eye: "#2b1f1c",
      tail: Object.freeze(["#d94f30", "#f5b841", "#e88a3a"])
    }),
    pipes: Object.freeze({
      static: Object.freeze({
        body: "#3f9e59", light: "#78cc78", shade: "#286e3e", collar: "#4db064",
        line: "#2d3f26", leaf: "#4fb553", leafLine: "#243b1e", node: "#6bc269"
      }),
      wave: Object.freeze({
        body: "#e0a43e", light: "#fae08c", shade: "#a86a1f", collar: "#d16236",
        line: "#4d2c12", leaf: "#d97732", leafLine: "#4d2c12", node: "#f5c767", arrow: "#fff6cc"
      }),
      lineWidth: 2.0, segment: 36, nodeThick: 7, capHeight: 16
    })
  })
});

export const ACTIVE_ART_STYLE = ART_STYLES.vietnamCute;
const gradientCache = new WeakMap();

function getCachedSkyGradient(ctx, style, stageKey) {
  let map = gradientCache.get(ctx);
  if (!map) { map = new Map(); gradientCache.set(ctx, map); }
  const key = style.id + ":" + stageKey;
  let grad = map.get(key);
  if (!grad) {
    const s = style.stages[stageKey];
    grad = ctx.createLinearGradient(0, 0, 0, WORLD.groundY);
    grad.addColorStop(0, s.skyTop);
    grad.addColorStop(0.62, s.skyMid);
    grad.addColorStop(1, s.skyBottom);
    map.set(key, grad);
  }
  return grad;
}

function roundedRectPath(ctx, x, y, w, h, r) {
  if (w <= 0 || h <= 0) return;
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

export function createVietnamScenery() {
  return {
    cloudsFar: [
      { x: 40, y: 92, scale: 0.62, speed: 6 },
      { x: 210, y: 128, scale: 0.54, speed: 5 },
      { x: 375, y: 84, scale: 0.68, speed: 7 }
    ],
    cloudsNear: [
      { x: 110, y: 182, scale: 0.78, speed: 12 },
      { x: 310, y: 152, scale: 0.66, speed: 10 },
      { x: 450, y: 218, scale: 0.72, speed: 13 }
    ],
    stars: Array.from({ length: 26 }, (_, i) => ({
      x: (i * 67 + 19) % (WORLD.width - 12) + 6,
      y: (i * 43 + 17) % 280 + 18,
      r: i % 4 === 0 ? 1.9 : i % 2 === 0 ? 1.3 : 1.0,
      phase: i * 1.13
    })),
    mountains: [
      { x: 0, w: 128, h: 116, peak: 0.48 },
      { x: 96, w: 136, h: 146, peak: 0.52 },
      { x: 210, w: 118, h: 104, peak: 0.42 },
      { x: 304, w: 140, h: 134, peak: 0.55 },
      { x: 416, w: 120, h: 112, peak: 0.45 }
    ],
    mountainSpan: 520,
    temples: [{ x: 162, type: "onePillar" }, { x: 408, type: "pavilion" }],
    houses: [
      { x: 0, w: 38, h: 52, wall: 0, hasLantern: true, windows: 2 },
      { x: 36, w: 30, h: 66, wall: 1, hasLantern: false, windows: 3 },
      { x: 64, w: 42, h: 46, wall: 2, hasLantern: true, windows: 2 },
      { x: 104, w: 34, h: 72, wall: 3, hasLantern: false, windows: 3 },
      { x: 136, w: 40, h: 56, wall: 0, hasLantern: true, windows: 2 },
      { x: 174, w: 32, h: 48, wall: 2, hasLantern: false, windows: 2 },
      { x: 204, w: 44, h: 68, wall: 1, hasLantern: true, windows: 3 },
      { x: 246, w: 36, h: 50, wall: 3, hasLantern: true, windows: 2 },
      { x: 280, w: 40, h: 62, wall: 0, hasLantern: false, windows: 2 },
      { x: 318, w: 38, h: 44, wall: 2, hasLantern: true, windows: 2 },
      { x: 354, w: 38, h: 58, wall: 1, hasLantern: false, windows: 2 }
    ],
    houseSpan: 390,
    tufts: Array.from({ length: 14 }, (_, i) => ({ x: i * 28 + 6, flower: i % 3 === 0 ? i % 3 : -1, flowerIdx: i % 3, yOff: (i % 2) * 5 })),
    bricks: Array.from({ length: 14 }, (_, i) => ({ x: i * 28, yOff: (i % 2) * 10 }))
  };
}

function drawCloudShape(ctx, x, y, scale, stage) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = stage.cloudShade;
  ctx.beginPath(); ctx.ellipse(0, 6, 30, 9.5, 0, 0, TWO_PI); ctx.fill();
  ctx.fillStyle = stage.cloudFill;
  ctx.beginPath();
  ctx.ellipse(0, 2, 28, 9, 0, 0, TWO_PI);
  ctx.arc(-13, -3, 9.5, 0, TWO_PI);
  ctx.arc(1, -7, 13.5, 0, TWO_PI);
  ctx.arc(15, -1, 8.5, 0, TWO_PI);
  ctx.fill();
  ctx.strokeStyle = stage.cloudSwirl; ctx.lineWidth = 1.6; ctx.lineCap = "round";
  ctx.beginPath(); ctx.arc(-4, 1, 5.5, Math.PI * 0.9, Math.PI * 1.95); ctx.stroke();
  ctx.restore();
}

export const PANORAMA_TILE_W = 1240;
const PANORAMA_TILE_H = 232;
let thCache = null;
let thCacheDpr = 0;

const PANORAMA_PALETTES = Object.freeze({
  day: Object.freeze({
    hillFar: "#a8dfc0",
    hillMid: "#8ad1a4",
    terraceLine: "rgba(240, 252, 232, 0.55)",
    grassSlope: "#76c478",
    wall: "#9aa68f",
    wallTop: "#75bd6b",
    gateStone: "#9aaeb8",
    gateShade: "#7f94a0",
    gateTop: "#b5c6cf",
    gateCourse: "rgba(62, 82, 94, 0.25)",
    archOuter: "#5e727e",
    archInner: "#3d4e59",
    water: "#7cc2d9",
    waterHi: "rgba(255, 252, 232, 0.52)",
    waterShore: "#9fd6b0",
    mountain: "#7fb3a0",
    mountainShade: "#669c8b",
    pier: "#8c8982",
    deck: "#6d6664",
    truss: "#78706e",
    trussWeb: "#5e5756",
    sea: "#6cb0cf",
    seaHi: "rgba(255, 252, 235, 0.42)",
    truongLe: "#7c949c",
    pedestal: "#93a3ab",
    boulder: "#a4acb0",
    boulderShade: "#858f96",
    rim: "rgba(255, 252, 232, 0.48)",
    lotusLeaf: "#5eb358",
    lotusBud: "#f590a4",
    lights: null,
    flagPole: "#5c4028",
    flagRed: "#d13434",
    flagStar: "#ffe047", roof: "#c4573f", roofLight: "#e27b58", hall: "#8a4a35", pillar: "#b05a40", terrace: "#cfc6b8", terraceLight: "#e3dbcf", tree: "#6fbf72", treeShade: "#57a65c", gateWall: "#d8cfc2", gateDark: "#5e463a"
  }),
  sunset: Object.freeze({
    hillFar: "#ab8ca3",
    hillMid: "#947a91",
    terraceLine: "rgba(245, 224, 212, 0.34)",
    grassSlope: "#7a7878",
    wall: "#8c7d78",
    wallTop: "#78856d",
    gateStone: "#988d9c",
    gateShade: "#7a6f82",
    gateTop: "#b3a5b0",
    gateCourse: "rgba(64, 52, 72, 0.26)",
    archOuter: "#5c5066",
    archInner: "#3b3145",
    water: "#d49a8e",
    waterHi: "rgba(255, 226, 186, 0.45)",
    waterShore: "#a37e7c",
    mountain: "#86708a",
    mountainShade: "#6d5973",
    pier: "#807378",
    deck: "#61545c",
    truss: "#72656e",
    trussWeb: "#574b54",
    sea: "#b88a96",
    seaHi: "rgba(255, 224, 184, 0.38)",
    truongLe: "#6e687d",
    pedestal: "#847b8c",
    boulder: "#998f9c",
    boulderShade: "#786e7d",
    rim: "rgba(255, 224, 186, 0.45)",
    lotusLeaf: "#5d7d59",
    lotusBud: "#e88b98",
    lights: "rgba(255, 222, 148, 0.72)",
    flagPole: "#4a2c11",
    flagRed: "#c43d3b",
    flagStar: "#ffd966", roof: "#9e4c45", roofLight: "#bd6a5d", hall: "#6e3e3c", pillar: "#8c4a44", terrace: "#a8999e", terraceLight: "#bdaeb0", tree: "#6d7d68", treeShade: "#5a6957", gateWall: "#ab9ea2", gateDark: "#4e3a40"
  }),
  night: Object.freeze({
    hillFar: "#253a5e",
    hillMid: "#1e3252",
    terraceLine: "rgba(170, 200, 240, 0.2)",
    grassSlope: "#233c4f",
    wall: "#2c3a54",
    wallTop: "#2c4c57",
    gateStone: "#3a4d6e",
    gateShade: "#2a3a57",
    gateTop: "#5c769e",
    gateCourse: "rgba(14, 24, 42, 0.35)",
    archOuter: "#1c2840",
    archInner: "#10182b",
    water: "#1e3259",
    waterHi: "rgba(196, 220, 255, 0.34)",
    waterShore: "#263f61",
    mountain: "#283e63",
    mountainShade: "#1c2e4d",
    pier: "#344666",
    deck: "#283754",
    truss: "#4d648a",
    trussWeb: "#324566",
    sea: "#1b2e54",
    seaHi: "rgba(196, 220, 255, 0.36)",
    truongLe: "#243554",
    pedestal: "#334769",
    boulder: "#3f557a",
    boulderShade: "#293a59",
    rim: "rgba(204, 226, 255, 0.78)",
    lotusLeaf: "#2a5248",
    lotusBud: "#b8687c",
    lights: "#ffd97a",
    flagPole: "#6e7f9c",
    flagRed: "#9e3b46",
    flagStar: "#e6cf7e", roof: "#4f3446", roofLight: "#6b4a5e", hall: "#2e2a40", pillar: "#4a3446", terrace: "#3c4a66", terraceLight: "#4e5d7a", tree: "#25463f", treeShade: "#1c3832", gateWall: "#41506e", gateDark: "#141c2e"
  })
});

function drawLotusCluster(k, x, y, pal) {
  k.save();
  k.lineJoin = "round";
  k.lineCap = "round";
  k.fillStyle = pal.lotusLeaf;
  k.beginPath();
  k.ellipse(x, y, 6.5, 2.2, -0.08, 0, TWO_PI);
  k.ellipse(x + 9, y + 1, 5.5, 2.0, 0.1, 0, TWO_PI);
  k.fill();
  k.fillStyle = pal.lotusBud;
  k.beginPath();
  k.ellipse(x + 4.5, y - 2.6, 2.8, 3.8, 0, 0, TWO_PI);
  k.fill();
  k.restore();
}

function renderThanhHoaPanorama(k, w, h, pal, stageKey) {
  // Base slope y helper: integer-cycle sinusoid guarantees seamless match at x = 0 and x = w
  const farHillY = (x) => {
    const a = (x / w) * TWO_PI;
    return h - 84 - Math.sin(a * 2 + 0.3) * 16 - Math.cos(a * 3 + 0.6) * 10 - Math.sin(a) * 6;
  };
  const midHillY = (x) => {
    const a = (x / w) * TWO_PI;
    return h - 54 - Math.sin(a * 2 + 1.1) * 12 - Math.cos(a * 4) * 6;
  };

  // 1. Continuous far terraced hill silhouette (wraps seamlessly at 0 and w)
  k.fillStyle = pal.hillFar;
  k.beginPath();
  k.moveTo(0, h);
  for (let x = 0; x <= w; x += 10) k.lineTo(x, farHillY(x)); k.lineTo(w, farHillY(w));
  k.lineTo(w, h);
  k.closePath();
  k.fill();

  // Continuous mid hills (Pu Luong terraces -> Ham Rong bank -> Truong Le slope -> wrap)
  k.fillStyle = pal.hillMid;
  k.beginPath();
  k.moveTo(0, h);
  for (let x = 0; x <= w; x += 10) k.lineTo(x, midHillY(x)); k.lineTo(w, midHillY(w));
  k.lineTo(w, h);
  k.closePath();
  k.fill();

  // Soft Pu Luong terrace contours (repeated symmetrically across wrap seam x = 0 / w)
  k.strokeStyle = pal.terraceLine;
  k.lineWidth = 1.5;
  for (const offsetX of [0, w]) {
    for (let row = 0; row < 3; row++) {
      k.beginPath();
      for (let x = -110; x <= 340; x += 14) {
        const px = x + offsetX;
        const t = (x + 110) / 450;
        const fade = Math.sin(Math.min(1, Math.max(0, t)) * Math.PI);
        const y = h - 46 + row * 10 - Math.sin(((x + 40) / w) * TWO_PI * 2 + 1.1) * 10 * fade;
        if (x === -110) k.moveTo(px, y);
        else k.lineTo(px, y);
      }
      k.stroke();
    }
  }

  // Song Ma river basin (x = 400..800), mostly framed by the two hills
  k.fillStyle = pal.water;
  k.beginPath();
  k.moveTo(396, h);
  k.lineTo(420, h - 26);
  k.lineTo(780, h - 26);
  k.lineTo(806, h);
  k.closePath();
  k.fill();
  k.fillStyle = pal.waterHi;
  k.fillRect(540, h - 20, 70, 2.5);
  k.fillRect(636, h - 13, 64, 2);

  // Seamless grassy bank: left (0..400) and Lam Kinh side (880..w) matching x = 0
  k.fillStyle = pal.grassSlope;
  k.beginPath();
  k.moveTo(0, h);
  k.lineTo(0, h - 20);
  k.quadraticCurveTo(180, h - 28, 360, h - 22);
  k.lineTo(404, h);
  k.closePath();
  k.fill();
  k.beginPath();
  k.moveTo(860, h);
  k.quadraticCurveTo(890, h - 28, 960, h - 26);
  k.quadraticCurveTo(1140, h - 26, w, h - 20);
  k.lineTo(w, h);
  k.closePath();
  k.fill();

  // ===== SEGMENT 1 (x = 180): CONG NAM THANH NHA HO =====
  const hx = 176;
  k.fillStyle = pal.wall;
  k.fillRect(hx - 104, h - 24, 208, 24);
  k.fillStyle = pal.wallTop;
  k.fillRect(hx - 106, h - 27, 212, 5);
  const baseHalf = 68, topHalf = 56, gateH = 68;
  const gateTop = h - gateH;
  k.fillStyle = pal.gateStone;
  k.beginPath();
  k.moveTo(hx - baseHalf, h);
  k.lineTo(hx - topHalf, gateTop);
  k.lineTo(hx + topHalf, gateTop);
  k.lineTo(hx + baseHalf, h);
  k.closePath();
  k.fill();
  k.fillStyle = pal.gateShade;
  k.beginPath();
  k.moveTo(hx + 10, h);
  k.lineTo(hx + 8, gateTop);
  k.lineTo(hx + topHalf, gateTop);
  k.lineTo(hx + baseHalf, h);
  k.closePath();
  k.fill();
  k.strokeStyle = pal.gateCourse;
  k.lineWidth = 1;
  for (let sy = gateTop + 14; sy < h - 6; sy += 13) {
    const t = (sy - gateTop) / gateH;
    const hw = topHalf + (baseHalf - topHalf) * t;
    k.beginPath();
    k.moveTo(hx - hw + 2, sy);
    k.lineTo(hx + hw - 2, sy);
    k.stroke();
  }
  k.fillStyle = pal.gateTop;
  k.fillRect(hx - topHalf - 2, gateTop, topHalf * 2 + 4, 5);
  if (stageKey === "night") {
    k.strokeStyle = pal.rim;
    k.lineWidth = 1.6;
    k.beginPath();
    k.moveTo(hx - topHalf - 1, gateTop + 0.5);
    k.lineTo(hx + topHalf + 1, gateTop + 0.5);
    k.stroke();
  }
  const drawStoneArch = (ax, aw, ah) => {
    const r = aw / 2;
    k.fillStyle = pal.archOuter;
    k.beginPath();
    k.moveTo(ax - r, h);
    k.lineTo(ax - r, h - ah + r);
    k.arc(ax, h - ah + r, r, Math.PI, 0);
    k.lineTo(ax + r, h);
    k.closePath();
    k.fill();
    k.fillStyle = pal.archInner;
    k.beginPath();
    k.moveTo(ax - r + 4, h);
    k.lineTo(ax - r + 4, h - ah + r + 2);
    k.arc(ax, h - ah + r + 2, r - 4, Math.PI, 0);
    k.lineTo(ax + r - 4, h);
    k.closePath();
    k.fill();
  };
  drawStoneArch(hx, 26, 42);
  drawStoneArch(hx - 36, 18, 32);
  drawStoneArch(hx + 36, 18, 32);

  // ===== SEGMENT 2: CAU HAM RONG (drawn FIRST, so both hills cover its ends) =====
  const deckY = h - 34;
  const bx = 512;
  const spanW = 106;     // 2 main truss spans: 512..618..724
  const trussH = 28;
  k.fillStyle = pal.pier;
  for (const px of [bx + spanW, bx + spanW * 2 - 4]) {
    k.beginPath();
    k.moveTo(px - 6, deckY);
    k.lineTo(px + 6, deckY);
    k.lineTo(px + 9, h);
    k.lineTo(px - 9, h);
    k.closePath();
    k.fill();
  }
  // Continuous deck running deep into both hills (ends hidden behind hills)
  k.fillStyle = pal.deck;
  k.fillRect(470, deckY - 4, 300, 6.5);
  k.strokeStyle = pal.truss;
  k.lineWidth = 2.4;
  for (let sIdx = 0; sIdx < 2; sIdx++) {
    const sx = bx + sIdx * spanW;
    const topL = sx + 14;
    const topR = sx + spanW - 14;
    const topY = deckY - 4 - trussH;
    const botY = deckY - 4;
    k.strokeStyle = pal.truss;
    k.lineWidth = 2.4;
    k.beginPath();
    k.moveTo(sx + 1, botY);
    k.lineTo(topL, topY);
    k.lineTo(topR, topY);
    k.lineTo(sx + spanW - 1, botY);
    k.stroke();
    const steps = 4;
    const dxBot = (spanW - 2) / steps;
    const dxTop = (topR - topL) / (steps - 1);
    k.strokeStyle = pal.trussWeb;
    k.lineWidth = 1.6;
    k.beginPath();
    for (let i = 0; i < steps; i++) {
      const xB1 = sx + 1 + i * dxBot;
      const xB2 = xB1 + dxBot;
      const xT = topL + Math.min(steps - 2, i) * dxTop;
      k.moveTo(xB1, botY);
      k.lineTo(xT, topY);
      k.lineTo(xB2, botY);
    }
    k.stroke();
    if (stageKey === "night") {
      k.strokeStyle = pal.rim;
      k.lineWidth = 1.4;
      k.beginPath();
      k.moveTo(topL, topY - 0.5);
      k.lineTo(topR, topY - 0.5);
      k.stroke();
    }
  }

  // Left foreground: Nui Ham Rong (covers left bridge end); exact apex y = 114
  const mx = 440;
  const mtnApexY = h - 118;
  const mtnCtrlY = mtnApexY * 2 - h;
  k.fillStyle = pal.mountain;
  k.beginPath();
  k.moveTo(338, h);
  k.quadraticCurveTo(mx, mtnCtrlY, 542, h);
  k.closePath();
  k.fill();
  k.save();
  k.clip();
  k.fillStyle = pal.mountainShade;
  k.fillRect(mx, mtnApexY - 4, 110, h - mtnApexY + 8);
  k.restore();
  if (stageKey === "night") {
    k.strokeStyle = pal.rim;
    k.lineWidth = 1.5;
    k.beginPath();
    k.moveTo(mx - 44, mtnApexY + 22);
    k.quadraticCurveTo(mx, mtnApexY - 2, mx + 36, mtnApexY + 16);
    k.stroke();
  }
  k.strokeStyle = pal.flagPole;
  k.lineWidth = 1.8;
  k.beginPath();
  k.moveTo(mx, mtnApexY + 2);
  k.lineTo(mx, mtnApexY - 20);
  k.stroke();

  // Right foreground hill (covers right bridge end)
  const rx = 800;
  k.fillStyle = pal.mountain;
  k.beginPath();
  k.moveTo(704, h);
  k.quadraticCurveTo(rx, 60, 896, h);
  k.closePath();
  k.fill();
  k.save();
  k.clip();
  k.fillStyle = pal.mountainShade;
  k.fillRect(rx, 100, 100, h - 100);
  k.restore();
  if (stageKey === "night") {
    k.strokeStyle = pal.rim;
    k.lineWidth = 1.4;
    k.beginPath();
    k.moveTo(rx - 40, 160);
    k.quadraticCurveTo(rx, 140, rx + 30, 156);
    k.stroke();
  }

  // Lotus clusters near the river shore
  drawLotusCluster(k, 556, h - 16, pal);
  drawLotusCluster(k, 664, h - 15, pal);

  // ===== SEGMENT 3: KHU DI TICH LAM KINH (Chinh dien behind, Cong Tam Quan in front-left) =====
  const drawRedRoof = (cx, ry, rw, rh) => {
    k.fillStyle = pal.roof;
    k.beginPath();
    k.moveTo(cx - rw / 2 - 10, ry - 4);
    k.quadraticCurveTo(cx - rw / 4, ry + 2, cx - rw / 2 + 8, ry - rh);
    k.lineTo(cx + rw / 2 - 8, ry - rh);
    k.quadraticCurveTo(cx + rw / 4, ry + 2, cx + rw / 2 + 10, ry - 4);
    k.quadraticCurveTo(cx, ry + 4, cx - rw / 2 - 10, ry - 4);
    k.closePath();
    k.fill();
    k.fillStyle = pal.roofLight;
    k.fillRect(cx - rw / 2 + 8, ry - rh - 2, rw - 16, 3);
  };
  const drawTree = (cx, cy, r) => {
    k.fillStyle = pal.tree;
    k.beginPath();
    k.arc(cx, cy, r, 0, TWO_PI);
    k.arc(cx + r * 0.7, cy + r * 0.25, r * 0.75, 0, TWO_PI);
    k.fill();
    k.fillStyle = pal.treeShade;
    k.beginPath();
    k.arc(cx + r * 0.75, cy + r * 0.4, r * 0.5, 0, TWO_PI);
    k.fill();
  };

  // Chinh dien Lam Kinh (x = 1050)
  const lx = 1152;
  drawTree(lx - 60, h - 30, 17);
  drawTree(lx + 50, h - 30, 17);
  k.fillStyle = pal.terrace;
  k.fillRect(lx - 54, h - 18, 108, 18);
  k.fillStyle = pal.terraceLight;
  for (let st = 0; st < 4; st++) {
    k.fillRect(lx - 18 + st * 2, h - 5 - st * 3.5, 36 - st * 4, 3.5);
  }
  k.fillStyle = pal.hall;
  k.fillRect(lx - 44, h - 44, 88, 26);
  k.fillStyle = pal.pillar;
  for (const px of [-40, -23, -8, 8, 23, 40]) {
    k.fillRect(lx + px - 2.5, h - 44, 5, 26);
  }
  drawRedRoof(lx, h - 43, 98, 14);
  drawRedRoof(lx, h - 56, 66, 12);
  for (const fx of [lx - 56, lx + 56]) {
    k.fillStyle = pal.terrace;
    k.fillRect(fx - 1, h - 42, 2, 24);
    k.fillStyle = pal.flagRed;
    k.fillRect(fx + 1, h - 41, 9, 7);
    k.fillStyle = pal.flagStar;
    k.fillRect(fx + 3.5, h - 38.5, 4, 2.5);
  }

  // Cong Tam Quan (x = 925): 3-arch gate + curved roofs + low side walls
  const tq = 968;
  k.fillStyle = pal.gateWall;
  k.fillRect(tq - 58, h - 20, 116, 20);
  k.fillStyle = pal.roof;
  k.fillRect(tq - 59, h - 22, 118, 3);
  k.fillStyle = pal.gateWall;
  k.fillRect(tq - 42, h - 42, 84, 42);
  const drawGateArch = (ax, aw, ah) => {
    const r = aw / 2;
    k.fillStyle = pal.gateDark;
    k.beginPath();
    k.moveTo(ax - r, h);
    k.lineTo(ax - r, h - ah + r);
    k.arc(ax, h - ah + r, r, Math.PI, 0);
    k.lineTo(ax + r, h);
    k.closePath();
    k.fill();
  };
  drawGateArch(tq, 20, 30);
  drawGateArch(tq - 26, 13, 22);
  drawGateArch(tq + 26, 13, 22);
  drawRedRoof(tq, h - 41, 54, 12);
  drawRedRoof(tq - 27, h - 36, 24, 7);
  drawRedRoof(tq + 27, h - 36, 24, 7);
  if (stageKey === "night") {
    k.strokeStyle = pal.rim;
    k.lineWidth = 1.3;
    k.beginPath();
    k.moveTo(lx - 25, h - 70);
    k.lineTo(lx + 25, h - 70);
    k.moveTo(tq - 19, h - 55);
    k.lineTo(tq + 19, h - 55);
    k.stroke();
  }

  // Sparse warm lights on sunset/night
  if (pal.lights) {
    k.fillStyle = pal.lights;
    for (const [lxx, lyy] of [[372, h - 34], [lx - 34, h - 32], [lx + 34, h - 32], [tq, h - 46]]) {
      k.beginPath();
      k.arc(lxx, lyy, 1.8, 0, TWO_PI);
      k.fill();
    }
  }
}
function getThanhHoaCache() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (thCache && thCacheDpr === dpr) return thCache;
  thCacheDpr = dpr;
  thCache = {};
  for (const key of ["day", "sunset", "night"]) {
    const sp = makeHiDpiCanvas(PANORAMA_TILE_W, PANORAMA_TILE_H, dpr);
    renderThanhHoaPanorama(sp.ctx, PANORAMA_TILE_W, PANORAMA_TILE_H, PANORAMA_PALETTES[key], key);
    thCache[key] = sp;
  }
  return thCache;
}

function drawHamRongFlag(ctx, x, y, time, pal) {
  const wave = Math.sin(time * 4.2) * 1.5;
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.fillStyle = pal.flagRed;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + 7, y - 1 + wave, x + 13, y + 1 - wave * 0.4);
  ctx.lineTo(x + 13, y + 8 - wave * 0.4);
  ctx.quadraticCurveTo(x + 7, y + 7 + wave, x, y + 7);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = pal.flagStar;
  ctx.beginPath();
  ctx.arc(x + 6.5, y + 3.8 + wave * 0.35, 1.8, 0, TWO_PI);
  ctx.fill();
  ctx.restore();
}

function drawStageSkyAndHorizon(ctx, scenery, time, stage, style, stageKey, alpha, panoramaScroll) {
  if (alpha <= 0.005) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = getCachedSkyGradient(ctx, style, stageKey);
  ctx.fillRect(0, 0, WORLD.width, WORLD.groundY);

  // Soft sun/moon in upper 2/3 sky
  const sunX = 286;
  const sunY = stageKey === "night" ? 86 : 118;
  ctx.fillStyle = stage.sunGlow;
  ctx.beginPath(); ctx.arc(sunX, sunY, stage.sunRadius * 2.1, 0, TWO_PI); ctx.fill();
  ctx.fillStyle = stage.sun;
  ctx.beginPath(); ctx.arc(sunX, sunY, stage.sunRadius, 0, TWO_PI); ctx.fill();

  // Subtle twinkling stars on night sky
  if (stage.starAlpha > 0) {
    for (const st of scenery.stars) {
      const tw = 0.45 + 0.55 * Math.sin(time * 2.1 + st.phase);
      ctx.fillStyle = "rgba(255,248,214," + (stage.starAlpha * tw).toFixed(2) + ")";
      ctx.beginPath(); ctx.arc(st.x, st.y, st.r, 0, TWO_PI); ctx.fill();
    }
  }

  // Open airy clouds in upper 2/3
  for (const cl of scenery.cloudsFar) {
    drawCloudShape(ctx, ((cl.x - time * cl.speed + 560) % 480) - 60, cl.y, cl.scale, stage);
  }
  for (const cl of scenery.cloudsNear) {
    drawCloudShape(ctx, ((cl.x - time * cl.speed + 600) % 500) - 70, cl.y, cl.scale, stage);
  }

  // Continuous 1140px seamless Thanh Hoa panorama (always 2 tiled copies; drawX in (-tileW, 0])
  const layer = getThanhHoaCache()[stageKey];
  const pal = PANORAMA_PALETTES[stageKey];
  const norm = ((panoramaScroll % PANORAMA_TILE_W) + PANORAMA_TILE_W) % PANORAMA_TILE_W;
  const baseDrawX = norm === 0 ? 0 : -norm;
  const ly = WORLD.groundY - layer.h + 4;
  for (const ox of [baseDrawX, baseDrawX + PANORAMA_TILE_W]) {
    if (ox + layer.w < -2 || ox > WORLD.width + 2) continue;
    ctx.drawImage(layer.canvas, ox, ly, layer.w + 0.5, layer.h);
    const flagX = ox + 440;
    if (flagX > -24 && flagX < WORLD.width + 24) {
      drawHamRongFlag(ctx, flagX, ly + (PANORAMA_TILE_H - 118 - 20), time, pal);
    }
  }

  ctx.restore();
}

export function drawVietnamBackground(ctx, scenery, time, themeValue, panoramaScroll = 0, style = ACTIVE_ART_STYLE) {
  if (themeValue <= 0.005) {
    drawStageSkyAndHorizon(ctx, scenery, time, style.stages.day, style, "day", 1, panoramaScroll);
  } else if (themeValue < 1) {
    drawStageSkyAndHorizon(ctx, scenery, time, style.stages.day, style, "day", 1, panoramaScroll);
    drawStageSkyAndHorizon(ctx, scenery, time, style.stages.sunset, style, "sunset", themeValue, panoramaScroll);
  } else if (themeValue <= 1.005) {
    drawStageSkyAndHorizon(ctx, scenery, time, style.stages.sunset, style, "sunset", 1, panoramaScroll);
  } else if (themeValue < 1.995) {
    drawStageSkyAndHorizon(ctx, scenery, time, style.stages.sunset, style, "sunset", 1, panoramaScroll);
    drawStageSkyAndHorizon(ctx, scenery, time, style.stages.night, style, "night", themeValue - 1, panoramaScroll);
  } else {
    drawStageSkyAndHorizon(ctx, scenery, time, style.stages.night, style, "night", 1, panoramaScroll);
  }
  ctx.globalAlpha = 1;
}
function drawGroundStage(ctx, scenery, time, stage, alpha) {
  if (alpha <= 0.005) return;
  const y = WORLD.groundY, h = WORLD.height - y, shift = (time * 52) % 28;
  ctx.save(); ctx.globalAlpha = alpha;
  ctx.fillStyle = stage.earthBody; ctx.fillRect(0, y + 22, WORLD.width, h - 22);
  ctx.fillStyle = stage.earthTop; ctx.fillRect(0, y + 18, WORLD.width, 6);
  const span = scenery.bricks.length * 28;
  for (let rep = -1; rep <= 1; rep++) {
    for (const br of scenery.bricks) {
      const bx = br.x - shift + rep * span;
      if (bx > WORLD.width + 28 || bx < -28) continue;
      const by = y + 32 + br.yOff;
      ctx.fillStyle = stage.brickColor; roundedRectPath(ctx, bx + 2, by, 22, 8, 2); ctx.fill();
      ctx.fillStyle = stage.brickShade; ctx.fillRect(bx + 2, by + 6.5, 22, 1.5);
    }
  }
  ctx.fillStyle = stage.grassShade; ctx.fillRect(0, y + 14, WORLD.width, 6);
  ctx.fillStyle = stage.grassBody; ctx.fillRect(0, y + 5, WORLD.width, 11);
  ctx.fillStyle = stage.grassTop; ctx.fillRect(0, y, WORLD.width, 6);
  const tSpan = scenery.tufts.length * 28;
  for (let rep = -1; rep <= 1; rep++) {
    for (const tf of scenery.tufts) {
      const tx = tf.x - shift + rep * tSpan;
      if (tx > WORLD.width + 20 || tx < -20) continue;
      ctx.fillStyle = stage.grassTop;
      ctx.beginPath(); ctx.arc(tx, y + 1 + tf.yOff * 0.15, 3, Math.PI, 0); ctx.fill();
      if (tf.flower >= 0) {
        ctx.fillStyle = stage.flowerColors[tf.flowerIdx % stage.flowerColors.length];
        ctx.beginPath(); ctx.arc(tx + 9, y + 9 + tf.yOff, 2.2, 0, TWO_PI); ctx.fill();
      }
    }
  }
  ctx.restore();
}

export function drawVietnamGround(ctx, scenery, time, themeValue, style = ACTIVE_ART_STYLE) {
  if (themeValue <= 0.005) {
    drawGroundStage(ctx, scenery, time, style.stages.day, 1);
  } else if (themeValue < 1) {
    drawGroundStage(ctx, scenery, time, style.stages.day, 1);
    drawGroundStage(ctx, scenery, time, style.stages.sunset, themeValue);
  } else if (themeValue <= 1.005) {
    drawGroundStage(ctx, scenery, time, style.stages.sunset, 1);
  } else if (themeValue < 1.995) {
    drawGroundStage(ctx, scenery, time, style.stages.sunset, 1);
    drawGroundStage(ctx, scenery, time, style.stages.night, themeValue - 1);
  } else {
    drawGroundStage(ctx, scenery, time, style.stages.night, 1);
  }
  ctx.globalAlpha = 1;
}

function drawDizzyStars(ctx, time, outlineCol, yOffset = -19) {
  for (let i = 0; i < 3; i++) {
    const a = time * 4.6 + i * (TWO_PI / 3);
    ctx.fillStyle = i % 2 === 0 ? "#ffd84d" : "#fff5b8";
    ctx.strokeStyle = outlineCol; ctx.lineWidth = 0.9;
    ctx.beginPath(); ctx.arc(Math.cos(a) * 10, yOffset + Math.sin(a) * 3.4, 2.3, 0, TWO_PI);
    ctx.fill(); ctx.stroke();
  }
}

export function drawBirdChimB(ctx, state, style = ACTIVE_ART_STYLE) {
  const { x, y, angle, wingTime, time, idle, stunned } = state;
  const pal = style.bird;
  const bob = idle ? Math.sin(time * 2.8) * 6 : 0;
  const wingWave = stunned ? 0.45 : Math.sin(wingTime * 15 + time * 2) * 0.42;
  ctx.save(); ctx.translate(x, y + bob); ctx.rotate(stunned ? Math.max(angle, 0.32) : angle);
  ctx.lineJoin = "round"; ctx.strokeStyle = pal.outline; ctx.lineWidth = 1.6;
  const ribbons = [
    { col: pal.tail[0], dy: -3, endX: -30, endY: -7 },
    { col: pal.tail[1], dy: 1, endX: -32, endY: 1 },
    { col: pal.tail[2], dy: 5, endX: -27, endY: 9 }
  ];
  for (const r of ribbons) {
    ctx.fillStyle = r.col;
    ctx.beginPath(); ctx.moveTo(-13, r.dy);
    ctx.quadraticCurveTo(-22, r.dy - 3, r.endX, r.endY);
    ctx.quadraticCurveTo(-21, r.dy + 4, -12, r.dy + 3.2);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  ctx.fillStyle = pal.crestMain;
  ctx.beginPath(); ctx.moveTo(0, -11.5); ctx.quadraticCurveTo(-9, -25, -22, -21);
  ctx.quadraticCurveTo(-15, -17, -9, -12); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = pal.crestAccent;
  ctx.beginPath(); ctx.moveTo(3, -11); ctx.quadraticCurveTo(-5, -21, -14, -22.5);
  ctx.quadraticCurveTo(-9, -15, -4, -11); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = pal.body; ctx.lineWidth = 1.85;
  ctx.beginPath(); ctx.ellipse(0, 0.5, 16.5, 12.2, -0.05, 0, TWO_PI); ctx.fill();
  ctx.save(); ctx.clip();
  ctx.fillStyle = pal.bodyShade; ctx.beginPath(); ctx.ellipse(-1, 8, 18, 9, 0, 0, TWO_PI); ctx.fill();
  ctx.fillStyle = pal.collar; ctx.beginPath(); ctx.ellipse(9, 2, 2.5, 10, 0.45, 0, TWO_PI); ctx.fill();
  ctx.restore();
  ctx.beginPath(); ctx.ellipse(0, 0.5, 16.5, 12.2, -0.05, 0, TWO_PI); ctx.stroke();
  ctx.fillStyle = pal.beak; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(13, -3); ctx.quadraticCurveTo(25.5, -1, 25, 1.5);
  ctx.quadraticCurveTo(20, 4.5, 12.5, 3.6); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.save(); ctx.translate(-3, 1.5); ctx.rotate(wingWave - 0.14);
  ctx.fillStyle = pal.wing; ctx.strokeStyle = pal.outline; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.ellipse(-3, 0, 10.5, 5.5, -0.22, 0, TWO_PI); ctx.fill(); ctx.stroke();
  ctx.fillStyle = pal.wingDot;
  for (const dx of [-8.5, -4.5, -0.5]) { ctx.beginPath(); ctx.arc(dx, 0.5, 1.25, 0, TWO_PI); ctx.fill(); }
  ctx.strokeStyle = pal.wingStripe; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(-10, 2.8); ctx.lineTo(2, 2.2); ctx.stroke();
  ctx.restore();
  if (stunned) {
    ctx.strokeStyle = pal.outline; ctx.lineWidth = 1.7; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(6.5, -5.5); ctx.lineTo(11, -1); ctx.moveTo(11, -5.5); ctx.lineTo(6.5, -1); ctx.stroke();
  } else {
    ctx.fillStyle = pal.eye; ctx.beginPath(); ctx.arc(8.8, -3.2, 2.7, 0, TWO_PI); ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(8.0, -4.0, 1.05, 0, TWO_PI); ctx.fill();
    ctx.beginPath(); ctx.arc(9.6, -2.3, 0.5, 0, TWO_PI); ctx.fill();
  }
  ctx.fillStyle = pal.cheek; ctx.beginPath(); ctx.ellipse(6, 2.5, 2.8, 1.5, 0, 0, TWO_PI); ctx.fill();
  if (stunned) drawDizzyStars(ctx, time, pal.outline, -19);
  ctx.restore();
}

const BAMBOO_SINGLE_PALETTE = Object.freeze({
  static: Object.freeze({
    outline: "#4a2c11", body: "#5fc956", light: "#a3f27e", shade: "#389138",
    ridge: "#f0fabc", collar: "#52b84a", collarLight: "#abf58a", hollow: "#1e471d",
    leaf: "#65cf55", arrow: "#fff8dc"
  }),
  wave: Object.freeze({
    outline: "#3e240d", body: "#b53a2a", light: "#e0604c", shade: "#87251a",
    ridge: "#ffe4ad", collar: "#ebb24d", collarLight: "#ffeba8", hollow: "#38110c",
    leaf: "#b84432", arrow: "#fff8dc"
  })
});

let bambooCache = null;
let bambooCacheDpr = 0;

function makeHiDpiCanvas(w, h, dpr) {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w * dpr));
  c.height = Math.max(1, Math.round(h * dpr));
  const k = c.getContext("2d");
  k.setTransform(dpr, 0, 0, dpr, 0, 0);
  k.lineJoin = "round";
  k.lineCap = "round";
  return { canvas: c, ctx: k, w, h };
}

function buildBambooLeafSprite(pal, flipX, dpr) {
  const sp = makeHiDpiCanvas(18, 13, dpr);
  const k = sp.ctx;
  k.save();
  if (flipX) {
    k.translate(18, 0);
    k.scale(-1, 1);
  }
  k.fillStyle = pal.leaf;
  k.strokeStyle = pal.outline;
  k.lineWidth = 1.6;
  k.beginPath();
  k.moveTo(2, 7);
  k.quadraticCurveTo(10, 1, 16, 6.5);
  k.quadraticCurveTo(10, 11.5, 2, 7);
  k.closePath();
  k.fill();
  k.stroke();
  k.strokeStyle = pal.light;
  k.lineWidth = 1.1;
  k.beginPath();
  k.moveTo(4, 6.8);
  k.quadraticCurveTo(9, 5.4, 13, 6.5);
  k.stroke();
  k.restore();
  return sp;
}

function buildBambooPack(pal, dpr) {
  const width = WORLD.pipeWidth; // 58px exact hitbox width
  const segH = 40;               // 36-46px natural bamboo segment height
  const padX = 3;                // allows <= 2px node bulge + stroke without clipping
  const sprW = width + padX * 2; // 64px

  // 1. Waisted bamboo segment (+1px overlap height prevents hairline seams)
  const seg = makeHiDpiCanvas(sprW, segH + 1, dpr);
  const sk = seg.ctx;
  const leftX = padX;
  const rightX = padX + width;
  const midY = segH / 2;

  sk.beginPath();
  sk.moveTo(leftX + 1.5, 0);
  sk.quadraticCurveTo(leftX + 4.4, midY, leftX + 1.5, segH + 1);
  sk.lineTo(rightX - 1.5, segH + 1);
  sk.quadraticCurveTo(rightX - 4.4, midY, rightX - 1.5, 0);
  sk.closePath();
  sk.fillStyle = pal.body;
  sk.fill();

  sk.save();
  sk.clip();
  sk.fillStyle = pal.light;
  sk.fillRect(leftX + 5.5, -1, 12, segH + 3);
  sk.fillStyle = pal.ridge;
  sk.globalAlpha = 0.48;
  sk.fillRect(leftX + 8.5, -1, 3, segH + 3);
  sk.globalAlpha = 1;
  sk.fillStyle = pal.shade;
  sk.fillRect(rightX - 15, -1, 15, segH + 3);
  sk.restore();

  // Smooth side outlines (no horizontal seam lines)
  sk.strokeStyle = pal.outline;
  sk.lineWidth = 2;
  sk.beginPath();
  sk.moveTo(leftX + 1.5, 0);
  sk.quadraticCurveTo(leftX + 4.4, midY, leftX + 1.5, segH + 0.5);
  sk.moveTo(rightX - 1.5, 0);
  sk.quadraticCurveTo(rightX - 4.4, midY, rightX - 1.5, segH + 0.5);
  sk.stroke();

  // Gentle rounded bulging node ring (max +2px beyond 58px)
  roundedRectPath(sk, leftX - 1.5, 0.5, width + 3, 6.5, 3.25);
  sk.fillStyle = pal.ridge;
  sk.fill();
  sk.strokeStyle = pal.outline;
  sk.lineWidth = 1.6;
  sk.stroke();

  // 2. Rounded bamboo mouth caps aligned EXACTLY flush with gapTop / gapBottom (zero intrusion into gap!)
  const capH = 18;
  const buildCap = (isUpper) => {
    const cap = makeHiDpiCanvas(sprW, capH, dpr);
    const ck = cap.ctx;
    // Upper cap bottom outer stroke (lipY+lipH+1) == capH; lower cap top outer stroke (lipY-1) == 0
    const lipY = isUpper ? 0 : 1;
    const lipH = capH - 1;

    roundedRectPath(ck, leftX - 1.2, lipY, width + 2.4, lipH, 7);
    ck.fillStyle = pal.collar;
    ck.fill();

    ck.save();
    ck.clip();
    ck.fillStyle = pal.collarLight;
    ck.fillRect(leftX + 5, lipY, 12, lipH);
    ck.fillStyle = pal.shade;
    ck.globalAlpha = 0.45;
    ck.fillRect(rightX - 14, lipY, 14, lipH);
    ck.globalAlpha = 1;
    // Soft dark hollow interior facing the gap
    const hollowY = isUpper ? capH - 5.5 : 1.5;
    roundedRectPath(ck, leftX + 7, hollowY, width - 14, 4.2, 2.1);
    ck.fillStyle = pal.hollow;
    ck.fill();
    ck.restore();

    roundedRectPath(ck, leftX - 1.2, lipY, width + 2.4, lipH, 7);
    ck.strokeStyle = pal.outline;
    ck.lineWidth = 2;
    ck.stroke();

    // Thin cream highlight ridge along joint
    ck.strokeStyle = pal.ridge;
    ck.lineWidth = 1.4;
    const ridgeY = isUpper ? 3.2 : capH - 3.2;
    ck.beginPath();
    ck.moveTo(leftX + 6, ridgeY);
    ck.lineTo(rightX - 8, ridgeY);
    ck.stroke();

    return cap;
  };

  return {
    seg,
    capUp: buildCap(true),
    capDown: buildCap(false),
    leafR: buildBambooLeafSprite(pal, false, dpr),
    leafL: buildBambooLeafSprite(pal, true, dpr),
    segH,
    capH,
    padX
  };
}

function getBambooCache() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (bambooCache && bambooCacheDpr === dpr) return bambooCache;
  bambooCacheDpr = dpr;
  bambooCache = {
    static: buildBambooPack(BAMBOO_SINGLE_PALETTE.static, dpr),
    wave: buildBambooPack(BAMBOO_SINGLE_PALETTE.wave, dpr)
  };
  return bambooCache;
}

function drawSmoothWaveArrow(ctx, cx, cy, dir, pal) {
  const movingUp = dir <= 0;
  const flip = movingUp ? 1 : -1;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1, flip);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.fillStyle = pal.arrow;
  ctx.strokeStyle = pal.outline;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, -4.5);
  ctx.lineTo(5.5, 3.2);
  ctx.lineTo(0, 1.4);
  ctx.lineTo(-5.5, 3.2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function drawBambooPipeTre2(ctx, x, mouthY, endY, width, options = {}) {
  const { isWave = false, isUpper = false, dir = 0, nightAlpha = 0 } = options;
  const h = Math.abs(endY - mouthY);
  if (h < 10) return;

  const pack = getBambooCache()[isWave ? "wave" : "static"];
  const pal = BAMBOO_SINGLE_PALETTE[isWave ? "wave" : "static"];
  const drawX = Math.round((x - pack.padX) * 2) / 2;

  ctx.save();
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.rect(0, 0, WORLD.width, WORLD.groundY);
  ctx.clip();

  if (isUpper) {
    const capY = mouthY - pack.capH;
    let idx = 0;
    for (let y = capY - pack.segH + 0.8; y + pack.segH > endY - 2; y -= pack.segH) {
      ctx.drawImage(pack.seg.canvas, drawX, y, pack.seg.w, pack.seg.h);
      if (idx % 2 === 0 && y > 18) {
        ctx.drawImage(pack.leafR.canvas, x + width - 1, y + pack.segH - 12, pack.leafR.w, pack.leafR.h);
      }
      idx += 1;
    }
    ctx.drawImage(pack.capUp.canvas, drawX, capY, pack.capUp.w, pack.capUp.h);
    if (nightAlpha > 0.01) {
      ctx.strokeStyle = "rgba(224, 240, 255, " + (0.55 * nightAlpha).toFixed(2) + ")";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x + 2.5, Math.max(0, endY));
      ctx.lineTo(x + 2.5, mouthY - 2);
      ctx.stroke();
    }
    if (isWave) {
      const arrowY = Math.max(8, capY + 7);
      drawSmoothWaveArrow(ctx, x + width / 2, arrowY, dir, pal);
    }
  } else {
    let idx = 0;
    for (let y = mouthY + pack.capH - 0.8; y < endY; y += pack.segH) {
      ctx.drawImage(pack.seg.canvas, drawX, y, pack.seg.w, pack.seg.h);
      if (idx % 2 === 0 && y + 18 < WORLD.groundY) {
        ctx.drawImage(pack.leafL.canvas, x - pack.leafL.w + 1, y + 4, pack.leafL.w, pack.leafL.h);
      }
      idx += 1;
    }
    ctx.drawImage(pack.capDown.canvas, drawX, mouthY, pack.capDown.w, pack.capDown.h);
    if (nightAlpha > 0.01) {
      ctx.strokeStyle = "rgba(224, 240, 255, " + (0.55 * nightAlpha).toFixed(2) + ")";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x + 2.5, mouthY + 2);
      ctx.lineTo(x + 2.5, Math.min(WORLD.groundY, endY));
      ctx.stroke();
    }
    if (isWave) {
      const arrowY = Math.min(WORLD.groundY - 8, mouthY + 11);
      drawSmoothWaveArrow(ctx, x + width / 2, arrowY, dir, pal);
    }
  }
  ctx.restore();
}