import { WORLD } from "./config.js";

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
        skyTop: "#8462a3", skyMid: "#e38776", skyBottom: "#ffce96",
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

function drawTempleSilhouette(ctx, x, type, baseY, stage) {
  ctx.save(); ctx.translate(x, baseY);
  if (type === "onePillar") {
    ctx.fillStyle = stage.templeColor;
    ctx.fillRect(-3.5, -24, 7, 24);
    ctx.fillRect(-14, -40, 28, 16);
    if (stage.templeGlow !== "rgba(255,224,140,0)") {
      ctx.fillStyle = stage.templeGlow; ctx.fillRect(-5, -35, 10, 8);
    }
    ctx.fillStyle = stage.templeRoof;
    ctx.beginPath();
    ctx.moveTo(-22, -39); ctx.quadraticCurveTo(0, -47, 22, -39);
    ctx.quadraticCurveTo(25, -42, 27, -45); ctx.quadraticCurveTo(14, -45, 0, -56);
    ctx.quadraticCurveTo(-14, -45, -27, -45); ctx.quadraticCurveTo(-25, -42, -22, -39);
    ctx.closePath(); ctx.fill();
  } else {
    ctx.fillStyle = stage.templeColor; ctx.fillRect(-18, -32, 36, 32);
    if (stage.templeGlow !== "rgba(255,224,140,0)") {
      ctx.fillStyle = stage.templeGlow; ctx.beginPath(); ctx.arc(0, -21, 5.5, 0, TWO_PI); ctx.fill();
    }
    ctx.fillStyle = stage.templeRoof;
    ctx.beginPath();
    ctx.moveTo(-26, -31); ctx.quadraticCurveTo(0, -37, 26, -31);
    ctx.quadraticCurveTo(18, -40, 0, -42); ctx.quadraticCurveTo(-18, -40, -26, -31);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = stage.templeColor; ctx.fillRect(-12, -52, 24, 12);
    ctx.fillStyle = stage.templeRoof;
    ctx.beginPath();
    ctx.moveTo(-20, -51); ctx.quadraticCurveTo(0, -58, 20, -51);
    ctx.quadraticCurveTo(12, -60, 0, -64); ctx.quadraticCurveTo(-12, -60, -20, -51);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

function drawStageSkyAndHorizon(ctx, scenery, time, stage, style, stageKey, alpha) {
  if (alpha <= 0.005) return;
  ctx.save(); ctx.globalAlpha = alpha;
  ctx.fillStyle = getCachedSkyGradient(ctx, style, stageKey);
  ctx.fillRect(0, 0, WORLD.width, WORLD.groundY);

  const sunX = 286, sunY = stageKey === "night" ? 90 : 128;
  ctx.fillStyle = stage.sunGlow;
  ctx.beginPath(); ctx.arc(sunX, sunY, stage.sunRadius * 2.2, 0, TWO_PI); ctx.fill();
  ctx.beginPath(); ctx.arc(sunX, sunY, stage.sunRadius * 1.45, 0, TWO_PI); ctx.fill();
  ctx.fillStyle = stage.sun;
  ctx.beginPath(); ctx.arc(sunX, sunY, stage.sunRadius, 0, TWO_PI); ctx.fill();

  if (stage.starAlpha > 0) {
    for (const st of scenery.stars) {
      const tw = 0.45 + 0.55 * Math.sin(time * 2.1 + st.phase);
      ctx.fillStyle = "rgba(255,248,214," + (stage.starAlpha * tw).toFixed(2) + ")";
      ctx.beginPath(); ctx.arc(st.x, st.y, st.r, 0, TWO_PI); ctx.fill();
    }
  }

  for (const cl of scenery.cloudsFar) {
    drawCloudShape(ctx, ((cl.x - time * cl.speed + 560) % 480) - 60, cl.y, cl.scale, stage);
  }
  for (const cl of scenery.cloudsNear) {
    drawCloudShape(ctx, ((cl.x - time * cl.speed + 600) % 500) - 70, cl.y, cl.scale, stage);
  }

  const farShift = (time * 9) % scenery.mountainSpan;
  const farBaseY = WORLD.groundY - 46;
  for (let rep = -1; rep <= 1; rep++) {
    const offset = rep * scenery.mountainSpan - farShift;
    for (const m of scenery.mountains) {
      const mx = m.x + offset;
      if (mx + m.w < -10 || mx > WORLD.width + 10) continue;
      ctx.fillStyle = stage.mountainFar;
      ctx.beginPath();
      ctx.moveTo(mx, WORLD.groundY); ctx.lineTo(mx, farBaseY);
      ctx.quadraticCurveTo(mx + m.w * m.peak * 0.65, farBaseY - m.h * 0.96, mx + m.w * m.peak, farBaseY - m.h);
      ctx.quadraticCurveTo(mx + m.w * (m.peak + (1 - m.peak) * 0.42), farBaseY - m.h * 0.9, mx + m.w, farBaseY);
      ctx.lineTo(mx + m.w, WORLD.groundY); ctx.closePath(); ctx.fill();
      ctx.fillStyle = stage.mountainHighlight;
      ctx.beginPath();
      ctx.moveTo(mx + m.w * 0.14, farBaseY);
      ctx.quadraticCurveTo(mx + m.w * m.peak * 0.72, farBaseY - m.h * 0.9, mx + m.w * m.peak, farBaseY - m.h);
      ctx.lineTo(mx + m.w * (m.peak + 0.08), farBaseY); ctx.closePath(); ctx.fill();
    }
    for (const tp of scenery.temples) {
      const tx = tp.x + offset;
      if (tx < -40 || tx > WORLD.width + 40) continue;
      drawTempleSilhouette(ctx, tx, tp.type, farBaseY + 2, stage);
    }
  }

  const nearShift = (time * 22) % scenery.houseSpan;
  const nearBaseY = WORLD.groundY;
  const isLit = stageKey !== "day";
  for (let rep = -1; rep <= 1; rep++) {
    const offset = rep * scenery.houseSpan - nearShift;
    for (const h of scenery.houses) {
      const hx = h.x + offset;
      if (hx + h.w < -16 || hx > WORLD.width + 16) continue;
      const topY = nearBaseY - h.h;
      ctx.fillStyle = stage.houseWalls[h.wall % stage.houseWalls.length];
      ctx.fillRect(hx, topY, h.w, h.h);
      ctx.fillStyle = stage.roofTile;
      ctx.beginPath();
      ctx.moveTo(hx - 4, topY + 2);
      ctx.quadraticCurveTo(hx + h.w / 2, topY - 12, hx + h.w + 4, topY + 2);
      ctx.lineTo(hx + h.w + 2, topY + 8); ctx.lineTo(hx - 2, topY + 8);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = stage.roofDark;
      ctx.fillRect(hx - 2, topY + 6, h.w + 4, 2.5);
      ctx.fillStyle = isLit ? stage.windowLit : stage.windowDim;
      for (let wi = 0; wi < h.windows; wi++) {
        const wy = topY + 14 + wi * 15;
        if (wy + 8 > nearBaseY - 4) break;
        const wx = hx + h.w / 2 - 8;
        ctx.fillRect(wx, wy, 6, 7); ctx.fillRect(wx + 10, wy, 6, 7);
      }
      if (h.hasLantern) {
        const lx = hx + h.w - 6, ly = topY + 15;
        if (stage.lanternGlowAlpha > 0) {
          ctx.fillStyle = "rgba(255,206,112," + (stage.lanternGlowAlpha * 0.35).toFixed(2) + ")";
          ctx.beginPath(); ctx.arc(lx, ly, 10, 0, TWO_PI); ctx.fill();
        }
        ctx.strokeStyle = stage.roofDark; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(lx, topY + 7); ctx.lineTo(lx, ly - 3); ctx.stroke();
        ctx.fillStyle = stage.lanternBody;
        ctx.beginPath(); ctx.ellipse(lx, ly, 3.6, 4.2, 0, 0, TWO_PI); ctx.fill();
        ctx.fillStyle = stage.lanternTrim;
        ctx.fillRect(lx - 2, ly - 4.4, 4, 1.3); ctx.fillRect(lx - 1.8, ly + 3.4, 3.6, 1.2);
      }
    }
  }
  ctx.restore();
}

export function drawVietnamBackground(ctx, scenery, time, themeValue, style = ACTIVE_ART_STYLE) {
  const sunsetAlpha = Math.max(0, Math.min(1, themeValue));
  const nightAlpha = Math.max(0, Math.min(1, themeValue - 1));
  drawStageSkyAndHorizon(ctx, scenery, time, style.stages.day, style, "day", 1);
  if (sunsetAlpha > 0.005 && nightAlpha < 0.995) {
    drawStageSkyAndHorizon(ctx, scenery, time, style.stages.sunset, style, "sunset", sunsetAlpha);
  }
  if (nightAlpha > 0.005) {
    drawStageSkyAndHorizon(ctx, scenery, time, style.stages.night, style, "night", nightAlpha);
  }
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
  const sunsetAlpha = Math.max(0, Math.min(1, themeValue));
  const nightAlpha = Math.max(0, Math.min(1, themeValue - 1));
  drawGroundStage(ctx, scenery, time, style.stages.day, 1);
  if (sunsetAlpha > 0.005 && nightAlpha < 0.995) {
    drawGroundStage(ctx, scenery, time, style.stages.sunset, sunsetAlpha);
  }
  if (nightAlpha > 0.005) {
    drawGroundStage(ctx, scenery, time, style.stages.night, nightAlpha);
  }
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

function drawBambooLeaf(ctx, x, y, side, color, lineCol) {
  ctx.save(); ctx.translate(x, y); ctx.scale(side, 1);
  ctx.fillStyle = color; ctx.strokeStyle = lineCol; ctx.lineWidth = 1.3;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(9, -7, 13, 1);
  ctx.quadraticCurveTo(7, 5, 0, 1); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}

function drawWaveArrows(ctx, cx, cy, dir, arrowCol, lineCol) {
  const upActive = dir <= 0;
  const drawTri = (ty, flip, active) => {
    ctx.save(); ctx.translate(cx, ty); ctx.scale(1, flip); ctx.globalAlpha = active ? 1 : 0.35;
    ctx.fillStyle = arrowCol; ctx.strokeStyle = lineCol; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(0, -4.5); ctx.lineTo(5, 2.5); ctx.lineTo(-5, 2.5);
    ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  };
  drawTri(cy - 3.6, 1, upActive); drawTri(cy + 3.6, -1, !upActive);
}

export function drawBambooPipeTre2(ctx, x, mouthY, endY, width, options = {}, style = ACTIVE_ART_STYLE) {
  const { isWave = false, isUpper = false, dir = 0 } = options;
  const spec = style.pipes, pal = isWave ? spec.wave : spec.static;
  const top = Math.min(mouthY, endY), h = Math.abs(endY - mouthY);
  if (h < 10) return;
  const bodyX = x + 3, bodyW = width - 6;
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, WORLD.width, WORLD.groundY); ctx.clip();
  roundedRectPath(ctx, bodyX, top, bodyW, h, 3);
  ctx.fillStyle = pal.body; ctx.fill();
  ctx.save(); ctx.clip();
  ctx.fillStyle = pal.light; ctx.fillRect(bodyX + 5, top, 11, h);
  ctx.fillStyle = pal.shade; ctx.fillRect(bodyX + bodyW - 13, top, 13, h);
  for (let dist = spec.segment; dist < h - 8; dist += spec.segment) {
    const jy = isUpper ? mouthY - dist : mouthY + dist;
    ctx.fillStyle = pal.node;
    roundedRectPath(ctx, bodyX - 2, jy - spec.nodeThick / 2, bodyW + 4, spec.nodeThick, 3);
    ctx.fill(); ctx.strokeStyle = pal.line; ctx.lineWidth = spec.lineWidth * 0.75; ctx.stroke();
  }
  ctx.restore();
  roundedRectPath(ctx, bodyX, top, bodyW, h, 3);
  ctx.strokeStyle = pal.line; ctx.lineWidth = spec.lineWidth; ctx.stroke();
  const leafY = isUpper ? mouthY - 24 : mouthY + 24;
  if (Math.abs(leafY - endY) > 10) {
    drawBambooLeaf(ctx, bodyX + bodyW, leafY, 1, pal.leaf, pal.leafLine);
    drawBambooLeaf(ctx, bodyX, leafY + (isUpper ? -6 : 6), -1, pal.leaf, pal.leafLine);
  }
  const capH = spec.capHeight, capY = isUpper ? mouthY - capH : mouthY;
  roundedRectPath(ctx, x, capY, width, capH, 6);
  ctx.fillStyle = pal.collar; ctx.fill();
  ctx.save(); ctx.clip();
  ctx.fillStyle = "rgba(255,255,255,0.28)"; ctx.fillRect(x + 6, capY + 2, 10, capH - 4);
  ctx.fillStyle = "rgba(0,0,0,0.16)"; ctx.fillRect(x + width - 11, capY, 11, capH);
  ctx.restore();
  roundedRectPath(ctx, x, capY, width, capH, 6);
  ctx.strokeStyle = pal.line; ctx.lineWidth = spec.lineWidth; ctx.stroke();
  if (isWave) drawWaveArrows(ctx, x + width / 2, capY + capH / 2, dir, pal.arrow, pal.line);
  ctx.restore();
}