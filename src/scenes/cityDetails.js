// Per-city street details (decor only: no physics, no network, deterministic).
// Pixel art is drawn once into textures with Phaser Graphics, then placed as images,
// so TV and every phone draw exactly the same street. Props avoid traps, the enemy,
// the arrival station and the Köln NPC so gameplay readability is unchanged.
import { trapsForStage } from "../game/traps.js";
import { battleEnemyX } from "../game/battle.js";
import { QUEST } from "../game/quests.js";
import { addLampGlow } from "./cityLighting.js";

const R = (g, c, x, y, w, h, a = 1) => { g.fillStyle(c, a); g.fillRect(x, y, w, h); };
const rnd = (n) => { const v = Math.sin(n * 12.9898 + 78.233) * 43758.5453; return v - Math.floor(v); };

// ---------------------------------------------------------------- pixel art
const ART = {
  // ---- gaslaterne (dipakai beberapa kota; glow ditambahkan di cityLighting)
  "cd-laterne": [12, 52, (g) => {
    R(g, 0x2c3440, 5, 14, 2, 38); R(g, 0x2c3440, 3, 50, 6, 2); R(g, 0x2c3440, 4, 10, 4, 4); R(g, 0x2c3440, 2, 2, 8, 2); R(g, 0x2c3440, 5, 0, 2, 2);
    R(g, 0xffd98a, 3, 4, 6, 6); R(g, 0xfff2c4, 5, 5, 2, 3); R(g, 0x2c3440, 2, 4, 1, 6); R(g, 0x2c3440, 9, 4, 1, 6);
  }],
  // ---- MÜNCHEN
  "cd-biertisch": [34, 32, (g) => {
    R(g, 0x5a3a1e, 16, 8, 2, 24);
    R(g, 0x1c4a96, 7, 2, 20, 2); R(g, 0x1c4a96, 2, 6, 30, 3);
    for (let i = 0; i < 10; i++) R(g, i % 2 ? 0xffffff : 0x2f6fd1, 2 + i * 3, 4, 3, 2);
    for (let i = 0; i < 7; i++) R(g, i % 2 ? 0xffffff : 0x2f6fd1, 7 + i * 3, 0, 3, 2);
    R(g, 0x8a5a2b, 4, 22, 26, 2); R(g, 0x5a3a1e, 6, 24, 2, 8); R(g, 0x5a3a1e, 26, 24, 2, 8);
    R(g, 0xb67a3c, 2, 28, 12, 2); R(g, 0xb67a3c, 20, 28, 12, 2);
    R(g, 0xf0b429, 9, 18, 3, 4); R(g, 0xffffff, 9, 17, 3, 1); R(g, 0xf0b429, 21, 18, 3, 4); R(g, 0xffffff, 21, 17, 3, 1);
  }],
  "cd-maibaum": [14, 78, (g) => {
    R(g, 0x6b4423, 6, 8, 3, 70);
    for (let y = 12; y < 66; y += 6) R(g, (y / 6) % 2 ? 0x2f6fd1 : 0xffffff, 6, y, 3, 3);
    R(g, 0x3f8f3a, 1, 6, 13, 3); R(g, 0x56b24a, 3, 2, 9, 4); R(g, 0xe8c24a, 6, 0, 3, 3);
    R(g, 0xd9422c, 2, 26, 4, 3); R(g, 0xf0c04a, 9, 36, 4, 3); R(g, 0x2f6fd1, 2, 46, 4, 3);
    R(g, 0x4a3018, 3, 76, 9, 2);
  }],
  "cd-brezn": [32, 34, (g) => {
    R(g, 0x7a4a24, 4, 18, 24, 14); R(g, 0x5a3a1e, 4, 30, 24, 2); R(g, 0xf3dfa8, 6, 20, 20, 3);
    for (let i = 0; i < 8; i++) R(g, i % 2 ? 0xffffff : 0xd9422c, 2 + i * 3.5 | 0, 8, 4, 8);
    R(g, 0xb82f1f, 2, 6, 28, 2); R(g, 0x3a2412, 5, 32, 4, 2); R(g, 0x3a2412, 23, 32, 4, 2);
    R(g, 0xc88a3a, 9, 24, 5, 4); R(g, 0xc88a3a, 17, 24, 5, 4); R(g, 0x2a1a0c, 11, 25, 1, 2); R(g, 0x2a1a0c, 19, 25, 1, 2);
  }],
  "cd-flagline-blauweiss": [96, 72, (g) => flagLine(g, 0x2f6fd1, 0xffffff)],
  "cd-pigeon": [8, 7, (g) => {
    R(g, 0x8b93a3, 1, 2, 5, 3); R(g, 0x6c7384, 0, 3, 2, 2); R(g, 0x5a8f8a, 5, 1, 2, 2); R(g, 0x9aa2b2, 6, 2, 2, 1);
    R(g, 0xe0a050, 7, 2, 1, 1); R(g, 0xd9776c, 2, 5, 1, 2); R(g, 0xd9776c, 4, 5, 1, 2);
  }],

  // ---- FRANKFURT
  "cd-tramhalt": [36, 38, (g) => {
    R(g, 0x4a5568, 2, 6, 32, 2); R(g, 0x9fd8ff, 4, 8, 28, 20, 0.45); R(g, 0x4a5568, 2, 8, 2, 24); R(g, 0x4a5568, 32, 8, 2, 24);
    R(g, 0xdbe7f5, 6, 10, 6, 2, 0.8); R(g, 0x6b7487, 6, 26, 24, 2); R(g, 0x9fb0c8, 8, 22, 20, 2);
    R(g, 0x4a5568, 18, 28, 2, 4); R(g, 0x2b8a3e, 12, 0, 12, 6); R(g, 0xffffff, 17, 1, 2, 4); R(g, 0xffffff, 14, 2, 8, 1);
  }],
  "cd-apfelwein": [34, 34, (g) => {
    R(g, 0x2f7a3a, 2, 6, 30, 8); for (let i = 0; i < 6; i++) R(g, 0x4aa857, 2 + i * 5, 14, 3, 3);
    R(g, 0x7a4a24, 4, 17, 26, 15); R(g, 0x5a3a1e, 4, 30, 26, 2); R(g, 0xf3dfa8, 6, 19, 22, 3);
    R(g, 0xb85a2a, 20, 23, 8, 8); R(g, 0x8a3e1a, 20, 25, 8, 1); R(g, 0x8a3e1a, 20, 28, 8, 1);
    R(g, 0xd8433a, 7, 23, 3, 3); R(g, 0xffd84a, 11, 24, 2, 2);
  }],
  "cd-fahrrad": [26, 16, (g) => {
    R(g, 0x232b3a, 2, 10, 5, 1); R(g, 0x232b3a, 1, 8, 1, 4); R(g, 0x232b3a, 7, 8, 1, 4); R(g, 0x232b3a, 2, 7, 5, 1); R(g, 0x232b3a, 2, 12, 5, 1);
    R(g, 0x232b3a, 17, 7, 5, 1); R(g, 0x232b3a, 16, 8, 1, 4); R(g, 0x232b3a, 22, 8, 1, 4); R(g, 0x232b3a, 17, 12, 5, 1);
    R(g, 0xd8433a, 4, 4, 14, 1); R(g, 0xd8433a, 4, 4, 1, 4); R(g, 0xd8433a, 17, 4, 1, 4); R(g, 0x9aa6bd, 17, 2, 1, 2); R(g, 0x9aa6bd, 15, 2, 4, 1);
    R(g, 0x4a3018, 3, 3, 4, 1);
  }],
  "cd-glaslampe": [10, 52, (g) => {
    R(g, 0x4a5568, 4, 8, 2, 44); R(g, 0x4a5568, 2, 50, 6, 2); R(g, 0x4a5568, 1, 6, 8, 2);
    R(g, 0x9fe8ff, 1, 2, 8, 4); R(g, 0xffffff, 2, 3, 6, 1, 0.8);
  }],

  // ---- BERLIN
  "cd-ampel-rot": [12, 44, (g) => ampel(g, true)],
  "cd-ampel-gruen": [12, 44, (g) => ampel(g, false)],
  "cd-currywurst": [34, 34, (g) => {
    R(g, 0xe8b02a, 2, 8, 30, 7); for (let i = 0; i < 5; i++) R(g, 0xc9382b, 2 + i * 6, 8, 3, 7);
    R(g, 0x9a2a20, 4, 16, 26, 16); R(g, 0xc9382b, 4, 16, 26, 2); R(g, 0xf3dfa8, 6, 20, 22, 3);
    R(g, 0xffd84a, 9, 25, 2, 4); R(g, 0xb8462a, 12, 25, 6, 2); R(g, 0x2a1a0c, 5, 31, 4, 3); R(g, 0x2a1a0c, 25, 31, 4, 3);
    R(g, 0xdde6f5, 24, 24, 4, 3);
  }],
  "cd-graffitimauer": [56, 30, (g) => {
    R(g, 0x6f7688, 0, 6, 56, 24); R(g, 0x5a6072, 0, 6, 56, 2); R(g, 0x8a91a4, 0, 28, 56, 2);
    for (let x = 6; x < 56; x += 14) R(g, 0x4f566a, x, 12, 1, 14);
    R(g, 0xff4d8d, 5, 12, 10, 3); R(g, 0xffd84a, 7, 15, 12, 3); R(g, 0x33d6ff, 16, 11, 8, 3); R(g, 0x7dff6a, 22, 17, 12, 3);
    R(g, 0xff4d8d, 32, 11, 6, 6); R(g, 0x1a1a24, 33, 12, 4, 4); R(g, 0xffffff, 34, 13, 1, 1); R(g, 0x33d6ff, 40, 18, 12, 3); R(g, 0xffd84a, 42, 13, 9, 3);
    R(g, 0xffffff, 0, 5, 56, 2, 0.9); R(g, 0xdbe7f5, 2, 4, 14, 2, 0.9); R(g, 0xdbe7f5, 30, 4, 10, 2, 0.9);
  }],
  "cd-ubahn": [14, 40, (g) => {
    R(g, 0x4a5568, 6, 12, 2, 28); R(g, 0x2f5fd1, 0, 0, 14, 12); R(g, 0xffffff, 3, 2, 2, 8); R(g, 0xffffff, 9, 2, 2, 8); R(g, 0xffffff, 3, 8, 8, 2);
  }],

  // ---- HAMBURG
  "cd-container": [44, 34, (g) => {
    const box = (x, y, w, h, c, d) => { R(g, c, x, y, w, h); R(g, d, x, y + h - 2, w, 2); for (let i = 3; i < w - 2; i += 4) R(g, d, x + i, y + 2, 1, h - 5); R(g, 0xffffff, x, y, w, 1, 0.25); };
    box(0, 17, 22, 17, 0x2f6fd1, 0x1c4a96); box(22, 17, 22, 17, 0xd9422c, 0x8f2a1c); box(6, 0, 30, 17, 0xe8a233, 0xa86a14);
  }],
  "cd-anker": [20, 34, (g) => {
    R(g, 0x6b7487, 1, 28, 18, 6); R(g, 0x4a5568, 1, 32, 18, 2);
    R(g, 0x232b3a, 9, 6, 2, 22); R(g, 0x232b3a, 4, 10, 12, 2); R(g, 0x232b3a, 8, 2, 4, 4); R(g, 0x232b3a, 3, 22, 3, 4); R(g, 0x232b3a, 14, 22, 3, 4); R(g, 0x232b3a, 5, 26, 10, 2);
  }],
  "cd-fischstand": [36, 34, (g) => {
    for (let i = 0; i < 9; i++) R(g, i % 2 ? 0xffffff : 0x2f6fd1, 2 + i * 4, 6, 4, 9);
    R(g, 0x1c4a96, 2, 4, 32, 2); R(g, 0x7a4a24, 4, 16, 28, 16); R(g, 0x5a3a1e, 4, 30, 28, 2); R(g, 0xd9e8f5, 6, 19, 24, 4);
    R(g, 0x9fb7d1, 10, 20, 6, 2); R(g, 0xe08a6a, 18, 20, 5, 2); R(g, 0x9fb7d1, 24, 20, 4, 2); R(g, 0x9a6a3a, 8, 26, 8, 5); R(g, 0x9a6a3a, 20, 26, 8, 5);
  }],
  "cd-rettungsring": [14, 30, (g) => {
    R(g, 0x6b4423, 6, 8, 2, 22); R(g, 0xffffff, 1, 0, 12, 10); R(g, 0xd9422c, 1, 2, 12, 2); R(g, 0xd9422c, 1, 6, 12, 2); R(g, 0x3a6aa8, 4, 3, 6, 4);
  }],
  "cd-moewe-a": [14, 8, (g) => { R(g, 0xffffff, 4, 3, 6, 3); R(g, 0xdbe3ee, 0, 1, 5, 2); R(g, 0xdbe3ee, 9, 1, 5, 2); R(g, 0xe8a233, 10, 4, 3, 1); R(g, 0x232b3a, 11, 3, 1, 1); }],
  "cd-moewe-b": [14, 8, (g) => { R(g, 0xffffff, 4, 3, 6, 3); R(g, 0xdbe3ee, 1, 4, 4, 2); R(g, 0xdbe3ee, 9, 4, 4, 2); R(g, 0xe8a233, 10, 4, 3, 1); R(g, 0x232b3a, 11, 3, 1, 1); }],

  // ---- KÖLN
  "cd-liebesschloss": [64, 26, (g) => {
    R(g, 0x2c3440, 0, 6, 64, 2); R(g, 0x2c3440, 0, 24, 64, 2); for (let x = 2; x < 64; x += 8) R(g, 0x2c3440, x, 6, 2, 20);
    const cols = [0xd9422c, 0xe8c24a, 0x2f6fd1, 0xff7fb0, 0x3fae5a, 0xc0c8d6];
    for (let i = 0; i < 16; i++) { const x = 3 + (i % 8) * 7, y = 9 + (i >> 3) * 7; const c = cols[(i * 5 + 2) % cols.length]; R(g, c, x, y + 2, 4, 4); R(g, 0x9aa2b2, x + 1, y, 2, 2); }
    R(g, 0xffffff, 0, 5, 64, 1, 0.5);
  }],
  "cd-koelsch": [30, 30, (g) => {
    R(g, 0x8a5a2b, 2, 16, 26, 3); R(g, 0x5a3a1e, 6, 19, 3, 11); R(g, 0x5a3a1e, 21, 19, 3, 11);
    for (let i = 0; i < 4; i++) { const x = 5 + i * 6; R(g, 0xf0b429, x, 8, 3, 8); R(g, 0xffffff, x, 7, 3, 1); R(g, 0xffe27a, x + 1, 9, 1, 5); }
    R(g, 0x2a1a0c, 4, 10, 1, 1);
    R(g, 0xd9422c, 2, 0, 26, 5); R(g, 0xffffff, 2, 5, 26, 2); for (let i = 0; i < 6; i++) R(g, 0xffffff, 3 + i * 4, 1, 2, 3);
  }],
  "cd-flagline-rotweiss": [96, 72, (g) => flagLine(g, 0xd9422c, 0xffffff)],
  "cd-domlampe": [12, 54, (g) => {
    R(g, 0x3a4150, 5, 14, 2, 40); R(g, 0x3a4150, 2, 52, 8, 2); R(g, 0x3a4150, 4, 10, 4, 4);
    R(g, 0x3a4150, 5, 0, 2, 4); R(g, 0x3a4150, 3, 4, 6, 2); R(g, 0xffd98a, 3, 6, 6, 6); R(g, 0xfff2c4, 5, 7, 2, 3);
  }]
};

function flagLine(g, c1, c2) {
  // two thin posts (x=0 and x=95) and a sagging line of pennants at the top
  R(g, 0x4a3018, 0, 2, 2, 70); R(g, 0x4a3018, 94, 2, 2, 70);
  for (let x = 2; x < 94; x++) { const sag = Math.round(Math.sin(((x - 2) / 92) * Math.PI) * 8); R(g, 0x2a1a0c, x, 4 + sag, 1, 1); }
  for (let i = 0; i < 11; i++) {
    const x = 6 + i * 8, sag = Math.round(Math.sin(((x - 2) / 92) * Math.PI) * 8);
    const c = i % 2 ? c2 : c1;
    R(g, c, x, 5 + sag, 6, 2); R(g, c, x + 1, 7 + sag, 4, 2); R(g, c, x + 2, 9 + sag, 2, 2);
  }
}

function ampel(g, red) {
  R(g, 0x4a5568, 5, 18, 2, 26); R(g, 0x232b3a, 0, 0, 12, 18); R(g, 0x3a4252, 1, 1, 10, 16);
  const body = red ? 0xff4a4a : 0x4aff7a;
  R(g, body, 5, 3, 2, 3); R(g, body, 3, 6, 6, 1); R(g, body, 4, 7, 4, 4);
  if (red) { R(g, body, 3, 11, 2, 3); R(g, body, 7, 11, 2, 3); } else { R(g, body, 3, 11, 2, 4); R(g, body, 7, 10, 2, 3); R(g, body, 8, 12, 2, 2); }
  R(g, 0x1b2230, 3, 14, 6, 2);
}

// ------------------------------------------------------------- city layouts
// gap = min px between props of this city; labels are tiny Phaser text above signs.
const CITY = {
  munich: {
    seq: ["cd-biertisch", "cd-laterne", "cd-brezn", "cd-pigeon", "cd-flagline-blauweiss", "cd-maibaum", "cd-laterne", "cd-biertisch", "cd-pigeon", "cd-brezn"],
    labels: { "cd-brezn": ["BREZN", 16, -23, "#fff2c4"] }, flags: "cd-flagline-blauweiss", birds: "pigeon", gap: 36
  },
  frankfurt: {
    seq: ["cd-tramhalt", "cd-glaslampe", "cd-apfelwein", "cd-fahrrad", "cd-pigeon", "cd-glaslampe", "cd-fahrrad", "cd-tramhalt"],
    labels: { "cd-apfelwein": ["EBBELWOI", 17, -24, "#d6ffd9"] }, birds: "pigeon", gap: 34
  },
  berlin: {
    seq: ["cd-ampel", "cd-laterne", "cd-currywurst", "cd-graffitimauer", "cd-ubahn", "cd-laterne", "cd-pigeon", "cd-ampel", "cd-graffitimauer", "cd-currywurst"],
    labels: { "cd-currywurst": ["CURRYWURST", 17, -29, "#ffe9a8"] }, birds: "pigeon", gap: 38, snow: true
  },
  hamburg: {
    seq: ["cd-container", "cd-laterne", "cd-fischstand", "cd-anker", "cd-rettungsring", "cd-container", "cd-laterne", "cd-fischstand", "cd-anker"],
    labels: { "cd-fischstand": ["FISCH", 18, -26, "#e0f0ff"] }, birds: "gull", gap: 38
  },
  koeln: {
    seq: ["cd-liebesschloss", "cd-koelsch", "cd-domlampe", "cd-flagline-rotweiss", "cd-liebesschloss", "cd-koelsch", "cd-domlampe"],
    labels: { "cd-koelsch": ["KÖLSCH", 15, -24, "#fff2c4"] }, flags: "cd-flagline-rotweiss", birds: "pigeon", gap: 36
  }
};

function buildTextures(scene) {
  for (const [key, [w, h, draw]] of Object.entries(ART)) {
    if (scene.textures.exists(key)) continue;
    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    draw(g);
    g.generateTexture(key, w, h);
    g.destroy();
  }
}

function blockedZones(stage) {
  const zones = [];
  for (const t of trapsForStage(stage.id)) {
    if (t.type === "roller") zones.push([t.from - 40, t.to + 40]);
    else if (t.type === "pendulum" || t.type === "tram" || t.type === "icicle") zones.push([t.x - 90, t.x + 90]);
    else zones.push([t.x - 50, (t.x + (t.w || 0)) + 50]);
  }
  const ex = battleEnemyX(stage.id);
  if (ex) zones.push([ex - 110, ex + 110]);
  if (stage.id === QUEST.stageId) for (const n of QUEST.npcs) zones.push([n.x - 90, n.x + 90]);
  return zones;
}

export function createCityDetails(scene, stage, { groundY = 224 } = {}) {
  const cfg = CITY[stage.id];
  if (!cfg) return [];
  buildTextures(scene);

  const objs = [];
  const zones = blockedZones(stage);
  const x0 = stage.startX + 340;
  const x1 = stage.endX - 400;
  const used = [];
  const free = (x, half) => !zones.some(([a, b]) => x + half > a && x - half < b) && !used.some(([a, b]) => x + half > a && x - half < b);

  const place = (key, x) => {
    const tex = scene.textures.get(key).getSourceImage();
    const half = tex.width / 2 + cfg.gap / 2;
    if (!free(x, half)) return null;
    used.push([x - half, x + half]);
    return tex;
  };

  let i = 0;
  const ampels = [];
  for (let x = x0; x < x1; x += 48 + Math.floor(rnd(x + 7) * 40), i++) {
    let key = cfg.seq[i % cfg.seq.length];
    if (key === "cd-ampel") key = "cd-ampel-rot";
    if (key === "cd-pigeon" && cfg.birds === "gull") continue;
    const px = Math.round(x + (rnd(x) - 0.5) * 24);
    const tex = place(key, px);
    if (!tex) continue;

    const isFlag = key.startsWith("cd-flagline");
    const img = scene.add.image(px, groundY + (key === "cd-liebesschloss" ? 0 : 1), key)
      .setOrigin(0.5, 1).setDepth(isFlag ? 7.9 : 7.7 + (i % 3) * 0.01);
    if (rnd(px + 3) > 0.6 && !isFlag && !key.includes("ampel") && !key.includes("brezn") && !key.includes("apfel") && !key.includes("currywurst") && !key.includes("fisch") && !key.includes("koelsch")) img.setFlipX(true);
    objs.push(img);

    if (key === "cd-ampel-rot") ampels.push(img);
    if (key === "cd-pigeon") {
      // idle: peck (little dip) now and then
      scene.tweens.add({ targets: img, y: img.y + 1, duration: 260 + Math.floor(rnd(px) * 300), yoyo: true, repeat: -1, repeatDelay: 700 + Math.floor(rnd(px + 1) * 1800) });
    }
    if (isFlag) {
      scene.tweens.add({ targets: img, angle: 0.6, duration: 1700 + Math.floor(rnd(px) * 600), yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    }
    const lab = cfg.labels?.[key];
    if (lab) {
      const t = scene.add.text(px, groundY + lab[2], lab[0], {
        fontFamily: "'Press Start 2P', monospace", fontSize: "5px", color: lab[3], stroke: "#1a0f08", strokeThickness: 2
      }).setOrigin(0.5).setDepth(7.8);
      objs.push(t);
    }
    // Lamp glow (cityLighting): light pool at the lamp head
    const LAMP_HEAD = { "cd-laterne": 7, "cd-glaslampe": 5, "cd-domlampe": 9 };
    if (LAMP_HEAD[key] !== undefined) {
      const glow = addLampGlow(scene, stage.id, px, groundY - img.height + LAMP_HEAD[key], key === "cd-glaslampe" ? 0.9 : 1.15);
      if (glow) objs.push(glow);
    }
    // Berlin winter: snow caps the tops of the props
    if (cfg.snow && !isFlag && !key.includes("ampel")) {
      const cap = scene.add.rectangle(px, groundY - img.height + 1, Math.max(6, img.width - 4), 2, 0xfcfdff).setOrigin(0.5, 1).setDepth(7.75);
      objs.push(cap);
    }
  }

  // Ampelmännchen cycle red <-> green (Berlin)
  if (ampels.length) {
    let red = true;
    objs.push(scene.time.addEvent({
      delay: 1800, loop: true,
      callback: () => { red = !red; for (const a of ampels) if (a.active) a.setTexture(red ? "cd-ampel-rot" : "cd-ampel-gruen"); }
    }));
  }

  // Hamburg: seagulls gliding along the harbour
  if (cfg.birds === "gull") {
    const gulls = [];
    for (let n = 0; n < 4; n++) {
      const sx = stage.startX + 300 + n * 520 + Math.floor(rnd(n + 11) * 120);
      const gull = scene.add.image(sx, 62 + n * 17, "cd-moewe-a").setDepth(6.5);
      gulls.push(gull);
      scene.tweens.add({
        targets: gull, x: sx + 420 + n * 40, y: gull.y + 8, duration: 14000 + n * 2300, yoyo: true, repeat: -1, ease: "Sine.easeInOut",
        onYoyo: () => gull.setFlipX(true), onRepeat: () => gull.setFlipX(false)
      });
      objs.push(gull);
    }
    let up = true;
    objs.push(scene.time.addEvent({
      delay: 320, loop: true,
      callback: () => { up = !up; for (const gl of gulls) if (gl.active) gl.setTexture(up ? "cd-moewe-a" : "cd-moewe-b"); }
    }));
  }
  return objs;
}
