// Per-city time-of-day grading, light shafts, fog and lamp glows (visual only, deterministic).
import Phaser from "phaser";
import { fx } from "./fxConfig.js";

const VIEW_W = 480;
const VIEW_H = 270;

const LIGHT = {
  munich:    { name: "golden hour", top: [0xffa94d, 0.20], bottom: [0xff7a2f, 0.03], rays: [0xffd28a, 0.13, 4], glow: [0xffc873, 0.85] },
  frankfurt: { name: "klarer Mittag", top: [0xbfe4ff, 0.08], bottom: [0xffffff, 0.0], flare: true, glow: [0xbfeaff, 0.30] },
  berlin:    { name: "verschneite Dämmerung", top: [0x4a50d0, 0.30], bottom: [0x2a3a7a, 0.14], glow: [0xffd58a, 1.0] },
  hamburg:   { name: "Hafennebel", top: [0xdbe8f2, 0.16], bottom: [0xffffff, 0.0], fog: true, glow: [0xffe2a8, 0.55] },
  koeln:     { name: "Sonnenuntergang", top: [0xff7fa8, 0.22], bottom: [0xff9a4a, 0.10], rays: [0xffb27a, 0.15, 5], glow: [0xffcf8a, 0.95] }
};

const hex = (c) => `#${c.toString(16).padStart(6, "0")}`;

function gradientTexture(scene, key, top, bottom) {
  if (scene.textures.exists(key)) return;
  const tex = scene.textures.createCanvas(key, 4, VIEW_H);
  const ctx = tex.getContext();
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, hex(top[0]));
  g.addColorStop(1, hex(bottom[0]));
  ctx.fillStyle = g; ctx.fillRect(0, 0, 4, VIEW_H);
  tex.refresh();
}

function glowTexture(scene) {
  if (scene.textures.exists("cl-glow")) return;
  const tex = scene.textures.createCanvas("cl-glow", 64, 64);
  const ctx = tex.getContext();
  const g = ctx.createRadialGradient(32, 32, 1, 32, 32, 32);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.35, "rgba(255,255,255,0.45)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 64);
  tex.refresh();
}

function rayTexture(scene) {
  if (scene.textures.exists("cl-ray")) return;
  const tex = scene.textures.createCanvas("cl-ray", 48, VIEW_H);
  const ctx = tex.getContext();
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, "rgba(255,255,255,0.9)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(48, 0); ctx.lineTo(30, VIEW_H); ctx.lineTo(0, VIEW_H); ctx.closePath(); ctx.fill();
  tex.refresh();
}

function fogTexture(scene) {
  if (scene.textures.exists("cl-fog")) return;
  const tex = scene.textures.createCanvas("cl-fog", 256, 72);
  const ctx = tex.getContext();
  for (let i = 0; i < 9; i++) {
    const x = (i * 37 + 20) % 256, y = 20 + ((i * 53) % 34), r = 22 + (i % 3) * 9;
    for (const dx of [0, -256, 256]) {
      const g = ctx.createRadialGradient(x + dx, y, 2, x + dx, y, r * 1.8);
      g.addColorStop(0, "rgba(255,255,255,0.55)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 72);
    }
  }
  tex.refresh();
}

/** Warm light pool for a lamp/lantern head. Returns the glow image. */
export function addLampGlow(scene, stageId, x, y, size = 1) {
  const cfg = LIGHT[stageId];
  if (!cfg) return null;
  glowTexture(scene);
  const [color, strength] = cfg.glow;
  const glow = scene.add.image(x, y, "cl-glow")
    .setBlendMode(Phaser.BlendModes.ADD).setTint(color).setDepth(7.95)
    .setScale(1.1 * size).setAlpha(Math.min(0.9, 0.35 + strength * 0.4));
  if (!fx.low) {
    scene.tweens.add({
      targets: glow, alpha: glow.alpha * 0.78, scale: glow.scale * 0.94,
      duration: 900 + Math.floor(Math.random() * 700), yoyo: true, repeat: -1, ease: "Sine.easeInOut"
    });
  }
  return glow;
}

export function createCityLighting(scene, stage) {
  const cfg = LIGHT[stage?.id];
  if (!cfg) return [];
  const objs = [];

  // 1) Time-of-day grading (screen space, under the HUD)
  const key = `cl-grad-${stage.id}`;
  gradientTexture(scene, key, cfg.top, cfg.bottom);
  const topA = cfg.top[1], botA = cfg.bottom[1];
  const grade = scene.add.image(0, 0, key).setOrigin(0).setDisplaySize(VIEW_W, VIEW_H)
    .setScrollFactor(0).setDepth(88).setAlpha(Math.max(topA, botA, 0.12) * 1.0);
  // The gradient texture carries color only; strength comes from alpha (top is the strongest)
  grade.setAlpha(Math.max(topA, 0.08) * 1.25);
  objs.push(grade);

  // 2) Light shafts (golden hour / sunset): soft, slowly swaying, skipped on low-end phones
  if (cfg.rays && !fx.low) {
    rayTexture(scene);
    const [color, alpha, count] = cfg.rays;
    for (let i = 0; i < count; i++) {
      const x = 40 + i * (VIEW_W / count) + (i % 2) * 18;
      const ray = scene.add.image(x, 0, "cl-ray").setOrigin(0.3, 0).setScrollFactor(0).setDepth(87)
        .setBlendMode(Phaser.BlendModes.ADD).setTint(color).setAlpha(alpha).setScale(1.4 + (i % 3) * 0.5, 1);
      scene.tweens.add({
        targets: ray, alpha: alpha * 0.45, x: x + 14, duration: 3200 + i * 650, yoyo: true, repeat: -1, ease: "Sine.easeInOut"
      });
      ray.setData("heavy", true);
      objs.push(ray);
    }
  }

  // 3) Harbour fog (Hamburg): two drifting layers
  if (cfg.fog && !fx.low) {
    fogTexture(scene);
    [[150, 0.30, 9000], [190, 0.22, 14000]].forEach(([y, a, dur], i) => {
      const fog = scene.add.tileSprite(0, y, VIEW_W, 72, "cl-fog").setOrigin(0).setScrollFactor(0).setDepth(86).setAlpha(a);
      scene.tweens.add({ targets: fog, tilePositionX: (i ? -256 : 256), duration: dur, repeat: -1 });
      fog.setData("heavy", true);
      objs.push(fog);
    });
  }

  // 4) Frankfurt: a quiet sun glint at the top right
  if (cfg.flare && !fx.low) {
    glowTexture(scene);
    const sun = scene.add.image(420, 26, "cl-glow").setScrollFactor(0).setDepth(87)
      .setBlendMode(Phaser.BlendModes.ADD).setTint(0xfff4cf).setScale(3).setAlpha(0.35);
    scene.tweens.add({ targets: sun, alpha: 0.22, duration: 2600, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    sun.setData("heavy", true);
    objs.push(sun);
  }
  return objs;
}
