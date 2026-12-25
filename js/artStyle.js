import { WORLD } from "./config.js?v=px1";

export const PX = 2; // 1 art pixel = 2 logical px on 360x640
const OUTLINE = "#3e240d";
const ANGLE_STEP = (7 * Math.PI) / 180;

export const ART_STYLES = Object.freeze({
  vietnamPixel16: Object.freeze({
    id: "vietnamPixel16",
    outline: OUTLINE,
    stages: Object.freeze({
      day: Object.freeze({
        skyBands: ["#59b6ea", "#7bcaf0", "#9edbfa", "#c3eafc", "#e4f4f6"],
        sun: "#fff7bf", sunRim: "#ffe07d", moon: false,
        cloud: "#fffdf5", cloudShade: "#c7e6f0", cloudOutline: "#98c2d4",
        cityFar: "#7baab8", cityNear: "#5c929c", treeFar: "#589f7c", treeNear: "#3c8559", treeLight: "#5bb06a",
        monument: "#c79276", monumentShade: "#9e6b56", monumentRoof: "#a84434", monumentRoofDark: "#782c24",
        windowColor: "#4f3c36", windowLit: false, lanternGlow: false,
        grassTop: "#8be03a", grassMid: "#62bd2b", grassDark: "#3f8c1d",
        earthTop: "#c4713b", earthMid: "#9c5128", earthDark: "#6e3518",
        starCount: 0
      }),
      sunset: Object.freeze({
        skyBands: ["#694c8a", "#9c5c8c", "#d17275", "#eb936d", "#f5ba82"],
        sun: "#ffe8a3", sunRim: "#ffbd66", moon: false,
        cloud: "#ffdcc7", cloudShade: "#cc8682", cloudOutline: "#9e5c64",
        cityFar: "#785370", cityNear: "#5c3f59", treeFar: "#5a4e61", treeNear: "#3d4c49", treeLight: "#5d6e52",
        monument: "#a87066", monumentShade: "#7a4a4c", monumentRoof: "#752c2d", monumentRoofDark: "#4f1c20",
        windowColor: "#ffe07d", windowLit: true, lanternGlow: true,
        grassTop: "#7bb544", grassMid: "#568f2c", grassDark: "#36631c",
        earthTop: "#9e5735", earthMid: "#783e26", earthDark: "#542919",
        starCount: 8
      }),
      night: Object.freeze({
        skyBands: ["#131e3d", "#1c2c54", "#273b6b", "#344b7d", "#455c8c"],
        sun: "#fff0b5", sunRim: "#cad6f5", moon: true,
        cloud: "#556a94", cloudShade: "#38486b", cloudOutline: "#26334d",
        cityFar: "#243554", cityNear: "#1b2840", treeFar: "#1e3a42", treeNear: "#18332f", treeLight: "#285443",
        monument: "#4c4a63", monumentShade: "#35334a", monumentRoof: "#4a2436", monumentRoofDark: "#2e1524",
        windowColor: "#ffd966", windowLit: true, lanternGlow: true,
        grassTop: "#498f4d", grassMid: "#306938", grassDark: "#204a29",
        earthTop: "#5e3c30", earthMid: "#472b24", earthDark: "#301d19",
        starCount: 28
      })
    })
  })
});

export const ACTIVE_ART_STYLE = ART_STYLES.vietnamPixel16;

function makeCanvas(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  return c;
}

function drawGrid(ctx, rows, pal, ox = 0, oy = 0, px = PX) {
  for (let y = 0; y < rows.length; y++) {
    const row = rows[y];
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      if (ch === ".") continue;
      const col = pal[ch];
      if (!col) continue;
      ctx.fillStyle = col;
      ctx.fillRect(ox + x * px, oy + y * px, px, px);
    }
  }
}

// 16-bit Chim Lac Dong Son (faces RIGHT, core body centered on hitbox r=14px)
// Legend: o=outline(#3e240d) y=lightGold g=gold d=bronzeShade r=crestOrange k=beak e=eye w=white p=cheek
const BIRD_PAL = {
  o: "#3e240d",
  y: "#fff09e",
  g: "#f5c147",
  d: "#cf8722",
  r: "#eb6634",
  k: "#f29429",
  e: "#2b1608",
  w: "#ffffff",
  p: "#f79c94",
  b: "#8c4d14"
};

const BIRD_FRAMES = [
  // Frame 0: wing UP
  [
    "....oooo...................",
    "...ooyryo....ooo...........",
    "..oogyggo...ooyro..........",
    "...ogdgdo..oogygdo.........",
    "....obgdo..oggggyoo........",
    "....oogoo..ogggwwgo........",
    "oooooogooo.ogggeego........",
    "ogdyggggoooooggeego.ooo....",
    "oogygyggdgggdgggggopokko...",
    "oodygdgddggbggdggggokkbo...",
    ".oodgddggggbgdggggdgooo....",
    "..ooggdggggggddggdgo.......",
    "...oooooooooooooooo........"
  ],
  // Frame 1: wing MID
  [
    ".............ooo...........",
    "............ooyro..........",
    "...........oogygdo.........",
    "...........oggggyoo........",
    "oooooo....oogggwwgo........",
    "ogydygo..o.ogggeego.ooo....",
    "oogyggdooooooggeegopokko...",
    "oodgbggdgggdgggggggpkkbo...",
    "ooggdggggggbggdggggoooo....",
    ".oodggggdggggdggdgo........",
    "..oobbybdooggddggo.........",
    "...oooooo.oooooooo........."
  ],
  // Frame 2: wing DOWN
  [
    ".............ooo...........",
    "............ooyro..........",
    "...........oogygdo.........",
    "ooooo......oggggyoo........",
    "ogdygooooo.ogggwwgo........",
    "oogygdyggdoogggeego.ooo....",
    "oodygdggggooggeegopokko...",
    ".oodgdgggggggggggggpkkbo...",
    "..ooggdgbgdggggggdgoooo....",
    "...oooobggbggdggdgo........",
    ".....oogyygdoooooo.........",
    "......oobybo...............",
    ".......oooo................"
  ],
  // Frame 3: STUNNED (>< eyes)
  [
    ".............ooo...........",
    "............ooyro..........",
    "...........oogygdo.........",
    "oooooo.....oggggyoo........",
    "ogdygooooo.oggggddo........",
    "oogygdyggdooggogeoo.ooo....",
    "oodygdggggooggogogopokko...",
    ".oodgdggggggggogeogpkkbo...",
    "..ooggdgbgdggggggggoooo....",
    "...oooobggbggdggdgo........",
    ".....oogyygdoooooo.........",
    "......oobybo...............",
    ".......oooo................"
  ]
];

function buildBirdSprite(frameRows) {
  const artW = frameRows[0].length;
  const artH = frameRows.length;
  const pad = 4; // 4px transparent margin so rotation never clips beak/tail!
  const w = artW * PX + pad * 2;
  const h = artH * PX + pad * 2;
  const c = makeCanvas(w, h);
  const ctx = c.getContext("2d");
  drawGrid(ctx, frameRows, BIRD_PAL, pad, pad, PX);
  return { canvas: c, w, h, anchorX: pad + 14 * PX, anchorY: pad + 7 * PX };
}

// Bamboo segment with NATURAL WAIST (40px tall = 20 art px, pipeWidth 58px = 29 art px)
// Mid-shaft pinches inward 1 art px; node joints bulge outward 1 art px!
function buildBambooSprites(pal) {
  const segW = 31 * PX; // 62px (max +2px ridge bulge beyond 58px shaft)
  const segH = 20 * PX; // 40px
  const seg = makeCanvas(segW, segH);
  const ctx = seg.getContext("2d");

  const drawBand = (ay, inset, isNode) => {
    const x = inset * PX;
    const w = (31 - inset * 2) * PX;
    const y = ay * PX;
    // Outer brown/dark outline (1 art px left & right)
    ctx.fillStyle = pal.line;
    ctx.fillRect(x, y, PX, PX);
    ctx.fillRect(x + w - PX, y, PX, PX);

    const ix = x + PX;
    const iw = w - PX * 2;
    if (isNode) {
      ctx.fillStyle = pal.ridge;
      ctx.fillRect(ix, y, iw, PX);
      ctx.fillStyle = pal.shade;
      ctx.fillRect(ix + iw - 5 * PX, y, 5 * PX, PX);
    } else {
      ctx.fillStyle = pal.body;
      ctx.fillRect(ix, y, iw, PX);
      ctx.fillStyle = pal.light;
      ctx.fillRect(ix + 2 * PX, y, 5 * PX, PX);
      ctx.fillStyle = pal.whiteTick;
      ctx.fillRect(ix + 3 * PX, y, 1 * PX, PX);
      ctx.fillStyle = pal.shade;
      ctx.fillRect(ix + iw - 6 * PX, y, 6 * PX, PX);
      ctx.fillStyle = pal.deep;
      ctx.fillRect(ix + iw - 2 * PX, y, 2 * PX, PX);
    }
  };

  for (let ay = 0; ay < 20; ay++) {
    const isNode = ay === 0 || ay === 19;
    const waist = ay >= 6 && ay <= 13 ? 2 : 1; // pinches inward 1 art px at center, bulges +1 at node!
    drawBand(ay, isNode ? 0 : waist, isNode);
  }
  // Node horizontal seam lines
  ctx.fillStyle = pal.line;
  ctx.fillRect(PX, 0, segW - PX * 2, PX);
  ctx.fillStyle = pal.ridge;
  ctx.fillRect(PX, PX, segW - PX * 2, PX);
  ctx.fillStyle = pal.deep;
  ctx.fillRect(PX * 2, 18 * PX, segW - PX * 4, PX);

  // Subtle organic cel-dapple spots
  ctx.fillStyle = pal.light;
  ctx.fillRect(12 * PX, 4 * PX, 2 * PX, PX);
  ctx.fillRect(15 * PX, 11 * PX, 2 * PX, PX);
  ctx.fillStyle = pal.shade;
  ctx.fillRect(18 * PX, 7 * PX, 2 * PX, PX);
  ctx.fillRect(10 * PX, 14 * PX, 2 * PX, PX);

  // Mouth cap sprites (10 art px = 20px tall) with subtle recessed dark hollow interior
  const buildCap = (isUpper) => {
    const ch = 10 * PX;
    const c = makeCanvas(segW, ch);
    const k = c.getContext("2d");
    for (let ay = 0; ay < 10; ay++) {
      const y = ay * PX;
      const isLip = isUpper ? ay >= 8 : ay <= 1;
      const inset = isLip ? 1 : 0;
      const x = inset * PX;
      const w = (31 - inset * 2) * PX;
      k.fillStyle = pal.line;
      k.fillRect(x, y, PX, PX);
      k.fillRect(x + w - PX, y, PX, PX);
      const ix = x + PX;
      const iw = w - PX * 2;
      k.fillStyle = pal.collar;
      k.fillRect(ix, y, iw, PX);
      k.fillStyle = pal.collarLight;
      k.fillRect(ix + 2 * PX, y, 5 * PX, PX);
      k.fillStyle = pal.collarDark;
      k.fillRect(ix + iw - 6 * PX, y, 6 * PX, PX);
    }
    // Outer horizontal border + recessed hollow edge
    const edgeY = isUpper ? 9 * PX : 0;
    k.fillStyle = pal.line;
    k.fillRect(PX, edgeY, segW - PX * 2, PX);
    const hollowY = isUpper ? 7 * PX : PX;
    k.fillStyle = pal.hollow;
    k.fillRect(3 * PX, hollowY, segW - 6 * PX, PX * 2);
    // Decorative accent stripe on moving bamboo collar
    if (pal.stripe) {
      const sy = isUpper ? 3 * PX : 5 * PX;
      k.fillStyle = pal.stripe;
      k.fillRect(PX, sy, segW - PX * 2, PX * 2);
    }
    return c;
  };

  return { seg, capUp: buildCap(true), capDown: buildCap(false), segW, segH, capH: 10 * PX };
}

const LEAF_ROWS = [
  "..ooooo...",
  ".oggllgo..",
  "oggllddgo.",
  "oooddggoo.",
  "...ooooo.."
];
function buildLeafSprite(pal, flipX) {
  const c = makeCanvas(LEAF_ROWS[0].length * PX, LEAF_ROWS.length * PX);
  const ctx = c.getContext("2d");
  if (flipX) { ctx.translate(c.width, 0); ctx.scale(-1, 1); }
  drawGrid(ctx, LEAF_ROWS, { o: pal.line, g: pal.body, l: pal.light, d: pal.shade }, 0, 0, PX);
  return c;
}

const CLOUD_ROWS = [
  "......oooooo........",
  ".....owwwwwwo.......",
  "..ooowwwwwwwwooo....",
  ".owwwwwwwwwwwwwwo...",
  "owwwwwwwwwwwwwwwwo..",
  "osssssssssssssssso..",
  ".oooooooooooooooo..."
];
function buildCloudSprite(stage) {
  const c = makeCanvas(CLOUD_ROWS[0].length * PX, CLOUD_ROWS.length * PX);
  const ctx = c.getContext("2d");
  drawGrid(ctx, CLOUD_ROWS, { o: stage.cloudOutline, w: stage.cloud, s: stage.cloudShade }, 0, 0, PX);
  return c;
}

// Banded pixel sky backdrop (cached once per stage!)
function buildSkySprite(stage) {
  const c = makeCanvas(WORLD.width, WORLD.groundY);
  const ctx = c.getContext("2d");
  const bands = stage.skyBands;
  const bandH = Math.ceil(WORLD.groundY / bands.length);
  for (let i = 0; i < bands.length; i++) {
    ctx.fillStyle = bands[i];
    ctx.fillRect(0, i * bandH, WORLD.width, bandH);
    // Crisp 1-pixel checkerboard dither seam between sky bands
    if (i > 0) {
      ctx.fillStyle = bands[i - 1];
      for (let x = 0; x < WORLD.width; x += PX * 2) {
        ctx.fillRect(x, i * bandH, PX, PX);
      }
    }
  }
  // Pixel sun / moon
  const sx = 290, sy = stage.moon ? 84 : 112;
  ctx.fillStyle = stage.sunRim;
  ctx.fillRect(sx - 18, sy - 14, 36, 28);
  ctx.fillRect(sx - 14, sy - 18, 28, 36);
  ctx.fillStyle = stage.sun;
  ctx.fillRect(sx - 14, sy - 10, 28, 20);
  ctx.fillRect(sx - 10, sy - 14, 20, 28);
  if (stage.moon) {
    ctx.fillStyle = "#e6d899";
    ctx.fillRect(sx + 2, sy - 6, 6, 6);
    ctx.fillRect(sx - 8, sy + 2, 4, 4);
  }
  return c;
}

// Monument sprite: Hoang Thanh / Doan Mon / Thap Rua pixel landmark
function buildMonumentSprite(stage) {
  const c = makeCanvas(120, 120);
  const ctx = c.getContext("2d");
  const b = 120;
  // Base wall
  ctx.fillStyle = stage.monument;
  ctx.fillRect(10, b - 44, 100, 44);
  ctx.fillStyle = stage.monumentShade;
  ctx.fillRect(10, b - 44, 8, 44);
  ctx.fillRect(102, b - 44, 8, 44);
  // Battlements
  for (let x = 10; x < 110; x += 12) {
    ctx.fillStyle = stage.monument;
    ctx.fillRect(x, b - 50, 8, 6);
  }
  // Three arched gateways
  ctx.fillStyle = stage.monumentShade;
  ctx.fillRect(22, b - 24, 16, 24);
  ctx.fillRect(82, b - 24, 16, 24);
  ctx.fillStyle = "#2d262b";
  ctx.fillRect(24, b - 20, 12, 20);
  ctx.fillRect(84, b - 20, 12, 20);
  ctx.fillRect(50, b - 28, 20, 28);
  ctx.fillRect(54, b - 32, 12, 4);
  // Upper pavilion
  ctx.fillStyle = stage.monument;
  ctx.fillRect(34, b - 74, 52, 24);
  ctx.fillStyle = stage.windowColor;
  ctx.fillRect(42, b - 66, 8, 10);
  ctx.fillRect(56, b - 66, 8, 10);
  ctx.fillRect(70, b - 66, 8, 10);
  // Curved pixel tile roof
  ctx.fillStyle = stage.monumentRoofDark;
  ctx.fillRect(24, b - 76, 72, 4);
  ctx.fillStyle = stage.monumentRoof;
  ctx.fillRect(28, b - 82, 64, 6);
  ctx.fillRect(36, b - 88, 48, 6);
  ctx.fillRect(46, b - 92, 28, 4);
  // Roof upturned corners
  ctx.fillRect(22, b - 84, 6, 4);
  ctx.fillRect(92, b - 84, 6, 4);
  // Flagpole base
  ctx.fillStyle = "#3e240d";
  ctx.fillRect(88, b - 118, 4, 42);
  // Warm lanterns on sunset/night
  if (stage.lanternGlow) {
    ctx.fillStyle = "#ffd966";
    ctx.fillRect(42, b - 46, 4, 6);
    ctx.fillRect(74, b - 46, 4, 6);
  }
  return c;
}

// 2-frame pixel red flag with yellow star (co do sao vang)
function buildFlagFrames() {
  const mk = (wave) => {
    const c = makeCanvas(28, 18);
    const ctx = c.getContext("2d");
    for (let x = 0; x < 14; x++) {
      const dy = wave === 0 ? (x > 6 ? 1 : 0) : (x > 4 && x < 10 ? -1 : x >= 10 ? 0 : 0);
      ctx.fillStyle = "#cc2929";
      ctx.fillRect(x * PX, (1 + dy) * PX, PX, 7 * PX);
    }
    const sy = wave === 0 ? 3 * PX : 2 * PX;
    ctx.fillStyle = "#ffdd33";
    ctx.fillRect(6 * PX, sy, 2 * PX, 2 * PX);
    ctx.fillRect(5 * PX, sy + PX, 4 * PX, PX);
    ctx.fillRect(6 * PX, sy - PX, PX, 4 * PX);
    return c;
  };
  return [mk(0), mk(1)];
}

// Seamless pixel ground strip (tile width 64px)
function buildGroundTile(stage) {
  const w = 64, h = WORLD.height - WORLD.groundY;
  const c = makeCanvas(w, h);
  const ctx = c.getContext("2d");
  // Earth base
  ctx.fillStyle = stage.earthDark;
  ctx.fillRect(0, 14, w, h - 14);
  // Pixel brick blocks
  for (let row = 0; row < 4; row++) {
    const y = 16 + row * 16;
    const off = (row % 2) * 16;
    for (let x = -16; x < w + 16; x += 32) {
      ctx.fillStyle = stage.earthMid;
      ctx.fillRect(x + off + 2, y + 2, 28, 12);
      ctx.fillStyle = stage.earthTop;
      ctx.fillRect(x + off + 2, y + 2, 28, 4);
    }
  }
  // Jagged pixel grass turf
  ctx.fillStyle = OUTLINE;
  ctx.fillRect(0, 0, w, 2);
  ctx.fillStyle = stage.grassTop;
  ctx.fillRect(0, 2, w, 6);
  ctx.fillStyle = stage.grassMid;
  ctx.fillRect(0, 8, w, 6);
  ctx.fillStyle = stage.grassDark;
  ctx.fillRect(0, 14, w, 4);
  for (let x = 0; x < w; x += 8) {
    const drop = (x / 8) % 2 === 0 ? 4 : 2;
    ctx.fillStyle = stage.grassDark;
    ctx.fillRect(x, 14, 4, drop + 2);
  }
  return c;
}

const STATIC_BAMBOO_PAL = {
  line: "#2b3d14", body: "#6cc236", light: "#a8e356", whiteTick: "#eef5b8",
  shade: "#3e8a20", deep: "#2a6116", ridge: "#dff29e",
  collar: "#5fb52d", collarLight: "#9be04c", collarDark: "#33751a", hollow: "#1b3b10"
};
const WAVE_BAMBOO_PAL = {
  line: "#38141e", body: "#9c3f59", light: "#cc6c85", whiteTick: "#ffd4b8",
  shade: "#6b263d", deep: "#471728", ridge: "#f5c784",
  collar: "#822f49", collarLight: "#bd5873", collarDark: "#4f192b", hollow: "#240a14",
  stripe: "#f5b841"
};

let cache = null;
function getCache() {
  if (cache) return cache;
  const stages = {};
  for (const key of ["day", "sunset", "night"]) {
    const st = ACTIVE_ART_STYLE.stages[key];
    stages[key] = {
      sky: buildSkySprite(st),
      cloud: buildCloudSprite(st),
      monument: buildMonumentSprite(st),
      ground: buildGroundTile(st)
    };
  }
  cache = {
    birds: BIRD_FRAMES.map(buildBirdSprite),
    flags: buildFlagFrames(),
    bambooStatic: buildBambooSprites(STATIC_BAMBOO_PAL),
    bambooWave: buildBambooSprites(WAVE_BAMBOO_PAL),
    leafStaticR: buildLeafSprite(STATIC_BAMBOO_PAL, false),
    leafStaticL: buildLeafSprite(STATIC_BAMBOO_PAL, true),
    leafWaveR: buildLeafSprite(WAVE_BAMBOO_PAL, false),
    leafWaveL: buildLeafSprite(WAVE_BAMBOO_PAL, true),
    stages
  };
  return cache;
}

export function createVietnamScenery() {
  return {
    clouds: [
      { x: 30, y: 88, scale: 2, speed: 7 },
      { x: 210, y: 126, scale: 1.5, speed: 5 },
      { x: 340, y: 76, scale: 1.5, speed: 8 },
      { x: 140, y: 190, scale: 1, speed: 10 }
    ],
    stars: Array.from({ length: 28 }, (_, i) => ({
      x: ((i * 61 + 13) % 174) * PX + 4,
      y: ((i * 37 + 11) % 130) * PX + 10,
      phase: i * 1.07
    })),
    towers: [
      { x: 0, w: 34, h: 98 }, { x: 32, w: 28, h: 124 }, { x: 58, w: 38, h: 86 },
      { x: 94, w: 30, h: 138 }, { x: 122, w: 42, h: 102 }, { x: 162, w: 26, h: 118 },
      { x: 186, w: 36, h: 92 }, { x: 220, w: 40, h: 130 }, { x: 258, w: 30, h: 88 },
      { x: 286, w: 38, h: 116 }, { x: 322, w: 34, h: 96 }, { x: 354, w: 38, h: 122 }
    ],
    bushes: Array.from({ length: 14 }, (_, i) => ({ x: i * 32, h: 24 + (i % 3) * 10, w: 38 }))
  };
}

function drawStageLayer(ctx, scenery, time, stageKey, alpha) {
  if (alpha <= 0.01) return;
  const assets = getCache();
  const st = ACTIVE_ART_STYLE.stages[stageKey];
  const s = assets.stages[stageKey];
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.drawImage(s.sky, 0, 0);

  if (st.starCount > 0) {
    for (let i = 0; i < st.starCount; i++) {
      const star = scenery.stars[i % scenery.stars.length];
      if (Math.sin(time * 2.4 + star.phase) > -0.25) {
        ctx.fillStyle = i % 3 === 0 ? "#fff5bf" : "#d8e6ff";
        ctx.fillRect(star.x, star.y, PX, PX);
      }
    }
  }

  for (const cl of scenery.clouds) {
    const cx = Math.round(((cl.x - time * cl.speed + 520) % 460) - 80);
    ctx.drawImage(s.cloud, cx, cl.y, Math.round(s.cloud.width * (cl.scale / 2)), Math.round(s.cloud.height * (cl.scale / 2)));
  }

  // Far pixel skyline (slow parallax)
  const farShift = Math.round((time * 8) % 390);
  for (let rep = -1; rep <= 1; rep++) {
    const ox = rep * 390 - farShift;
    for (const tw of scenery.towers) {
      const tx = ox + tw.x;
      if (tx + tw.w < 0 || tx > WORLD.width) continue;
      ctx.fillStyle = st.cityFar;
      ctx.fillRect(tx, WORLD.groundY - tw.h, tw.w, tw.h);
      if (st.windowLit) {
        ctx.fillStyle = st.windowColor;
        for (let wy = WORLD.groundY - tw.h + 10; wy < WORLD.groundY - 40; wy += 14) {
          ctx.fillRect(tx + 6, wy, 4, 4);
          if (tw.w > 28) ctx.fillRect(tx + 16, wy, 4, 4);
        }
      }
    }
  }

  // Mid landmark: Hoang Thanh / Thap Rua + fluttering 2-frame red flag
  const monX = Math.round(120 - ((time * 12) % 480) + 240) % 480 - 60;
  ctx.drawImage(s.monument, monX, WORLD.groundY - s.monument.height);
  const flag = assets.flags[Math.floor(time * 3.5) % 2];
  ctx.drawImage(flag, monX + 92, WORLD.groundY - 118);

  // Near lush tree line
  const treeShift = Math.round((time * 18) % 448);
  for (let rep = -1; rep <= 1; rep++) {
    const ox = rep * 448 - treeShift;
    for (const b of scenery.bushes) {
      const bx = ox + b.x;
      if (bx + b.w < 0 || bx > WORLD.width) continue;
      ctx.fillStyle = st.treeNear;
      ctx.fillRect(bx, WORLD.groundY - b.h, b.w, b.h);
      ctx.fillStyle = st.treeLight;
      ctx.fillRect(bx + 4, WORLD.groundY - b.h - 4, b.w - 8, 8);
    }
  }
  ctx.restore();
}

export function drawVietnamBackground(ctx, scenery, time, themeValue) {
  ctx.imageSmoothingEnabled = false;
  const sunsetAlpha = Math.max(0, Math.min(1, themeValue));
  const nightAlpha = Math.max(0, Math.min(1, themeValue - 1));
  drawStageLayer(ctx, scenery, time, "day", 1);
  if (sunsetAlpha > 0.01 && nightAlpha < 0.99) drawStageLayer(ctx, scenery, time, "sunset", sunsetAlpha);
  if (nightAlpha > 0.01) drawStageLayer(ctx, scenery, time, "night", nightAlpha);
}

export function drawVietnamGround(ctx, scenery, time, themeValue) {
  ctx.imageSmoothingEnabled = false;
  const assets = getCache();
  const shift = Math.round((time * 52) % 64);
  const drawStrip = (key, alpha) => {
    if (alpha <= 0.01) return;
    const tile = assets.stages[key].ground;
    ctx.save();
    ctx.globalAlpha = alpha;
    for (let x = -shift - 64; x < WORLD.width + 64; x += 64) {
      ctx.drawImage(tile, x, WORLD.groundY);
    }
    ctx.restore();
  };
  const sunsetAlpha = Math.max(0, Math.min(1, themeValue));
  const nightAlpha = Math.max(0, Math.min(1, themeValue - 1));
  drawStrip("day", 1);
  if (sunsetAlpha > 0.01 && nightAlpha < 0.99) drawStrip("sunset", sunsetAlpha);
  if (nightAlpha > 0.01) drawStrip("night", nightAlpha);
}

export function drawBirdPixel(ctx, state) {
  const { x, y, angle, wingTime, time, idle, stunned } = state;
  const assets = getCache();
  const frameIdx = stunned ? 3 : Math.floor((wingTime * 8 + time * 1.5) % 3);
  const sprite = assets.birds[frameIdx];
  const bob = idle ? Math.round(Math.sin(time * 2.8) * 3) * PX : 0;
  const qAngle = Math.round((stunned ? Math.max(angle, 0.35) : angle) / ANGLE_STEP) * ANGLE_STEP;

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.translate(Math.round(x), Math.round(y + bob));

  // Pixel speed lines behind flying bird (outside hitbox)
  if (!stunned && !idle) {
    const dashOff = Math.round((time * 18) % 6) * PX;
    ctx.fillStyle = "rgba(255,253,242,0.85)";
    ctx.fillRect(-36 - dashOff, -6, 12, PX);
    ctx.fillRect(-40 - ((dashOff + 4) % 8), 2, 10, PX);
    ctx.fillRect(-32 - ((dashOff + 2) % 6), 10, 8, PX);
  }

  ctx.rotate(qAngle);
  ctx.drawImage(sprite.canvas, -sprite.anchorX, -sprite.anchorY);

  if (stunned) {
    // Cute pixel dizzy stars
    for (let i = 0; i < 3; i++) {
      const a = time * 4.5 + i * (Math.PI * 2 / 3);
      const sx = Math.round(Math.cos(a) * 10);
      const sy = Math.round(-20 + Math.sin(a) * 3);
      ctx.fillStyle = i % 2 === 0 ? "#ffe26a" : "#fff7cc";
      ctx.fillRect(sx - 2, sy - 2, 4, 4);
      ctx.fillStyle = OUTLINE;
      ctx.fillRect(sx - 2, sy - 4, 4, 2);
    }
  }
  ctx.restore();
}

function drawPixelArrow(ctx, cx, cy, up, active) {
  ctx.save();
  ctx.globalAlpha = active ? 1 : 0.32;
  ctx.fillStyle = active ? "#fff7d1" : "#f0d3a0";
  const dir = up ? 1 : -1;
  ctx.fillRect(cx - 2, cy - 2 * dir, 4, 2);
  ctx.fillRect(cx - 4, cy, 8, 2);
  ctx.fillRect(cx - 6, cy + 2 * dir, 12, 2);
  ctx.restore();
}

export function drawBambooPixel(ctx, x, mouthY, endY, width, options = {}) {
  const { isWave = false, isUpper = false, dir = 0 } = options;
  const assets = getCache();
  const pack = isWave ? assets.bambooWave : assets.bambooStatic;
  const leafR = isWave ? assets.leafWaveR : assets.leafStaticR;
  const leafL = isWave ? assets.leafWaveL : assets.leafStaticL;
  const drawX = Math.round(x - 2); // 62px sprite centers over 58px shaft (+2px ridge bulge)
  const mY = Math.round(mouthY);

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.beginPath();
  ctx.rect(0, 0, WORLD.width, WORLD.groundY);
  ctx.clip();

  if (isUpper) {
    const capY = mY - pack.capH;
    for (let y = capY - pack.segH; y + pack.segH > endY; y -= pack.segH) {
      ctx.drawImage(pack.seg, drawX, y);
      if (y > 20 && Math.abs((y - capY) / pack.segH) % 2 === 1) {
        ctx.drawImage(leafR, drawX + pack.segW - 4, y + pack.segH - 8);
      }
    }
    ctx.drawImage(pack.capUp, drawX, capY);
    if (isWave) drawPixelArrow(ctx, Math.round(x + width / 2), capY + 6, dir <= 0, true);
  } else {
    for (let y = mY + pack.capH; y < endY; y += pack.segH) {
      ctx.drawImage(pack.seg, drawX, y);
      if (y < WORLD.groundY - 30 && Math.abs((y - (mY + pack.capH)) / pack.segH) % 2 === 1) {
        ctx.drawImage(leafL, drawX - leafL.width + 4, y + 6);
      }
    }
    ctx.drawImage(pack.capDown, drawX, mY);
    if (isWave) drawPixelArrow(ctx, Math.round(x + width / 2), mY + 12, dir <= 0, true);
  }
  ctx.restore();
}