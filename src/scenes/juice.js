// Visual-only "wow" helpers: dust, confetti, shockwave, slow-mo, letterbox, cinematic cards.
// No physics and no network, so the TV and every phone stay in sync.
import { retroAudio } from "../audio/retroAudio.js";
import { getLang } from "../i18n/index.js";
import { fxScale } from "./fxConfig.js";

const VIEW_W = 480;
const VIEW_H = 270;
const FONT = "'Press Start 2P', monospace";
const CONFETTI = [0xf7c83b, 0xff4d8d, 0x33d6ff, 0x82d82c, 0xffffff, 0xff8a3d, 0xa78bfa];

export const CITY_GREETING = {
  munich:    { de: "Willkommen in München!", id: "Selamat datang di München!" },
  frankfurt: { de: "Hallo, Frankfurt am Main!", id: "Halo, Frankfurt!" },
  berlin:    { de: "Berlin, wir kommen!", id: "Berlin, kami datang!" },
  hamburg:   { de: "Moin Moin, Hamburg!", id: "Selamat pagi, Hamburg!" },
  koeln:     { de: "Kölle Alaaf!", id: "Hidup Köln! (sorak karnaval)" }
};

const alive = (scene) => Boolean(scene?.sys?.isActive?.() && scene.add);

/** Small ground dust puff. dir: -1 / 0 / 1 (direction the dust drifts away). */
export function dustPuff(scene, x, y, count = 4, dir = 0, color = 0xd8cdb8) {
  if (!alive(scene)) return;
  count = Math.max(1, Math.round(count * fxScale()));
  for (let i = 0; i < count; i++) {
    const s = 2 + Math.floor(Math.random() * 2);
    const p = scene.add.rectangle(x + (Math.random() - 0.5) * 8, y - 1, s, s, color, 0.8).setDepth(19);
    scene.tweens.add({
      targets: p,
      x: p.x + dir * (4 + Math.random() * 8) + (Math.random() - 0.5) * 10,
      y: p.y - 3 - Math.random() * 7,
      alpha: 0, scale: 0.3,
      duration: 260 + Math.random() * 180,
      ease: "Quad.easeOut",
      onComplete: () => p.destroy()
    });
  }
}

/** Expanding ring. */
export function shockwave(scene, x, y, color = 0xffffff, size = 7) {
  if (!alive(scene)) return;
  const ring = scene.add.circle(x, y, 6).setStrokeStyle(2, color, 1).setDepth(46);
  scene.tweens.add({
    targets: ring, scale: size, alpha: 0, duration: 520, ease: "Cubic.easeOut",
    onComplete: () => ring.destroy()
  });
}

/** Screen-space confetti rain (follows the camera). */
export function confettiRain(scene, count = 70, durationMs = 2600) {
  if (!alive(scene)) return;
  count = Math.max(8, Math.round(count * fxScale()));
  for (let i = 0; i < count; i++) {
    const w = 3 + Math.floor(Math.random() * 3);
    const p = scene.add.rectangle(Math.random() * VIEW_W, -10 - Math.random() * 60, w, w + 2, CONFETTI[i % CONFETTI.length])
      .setScrollFactor(0).setDepth(285).setAngle(Math.random() * 180);
    const sway = (Math.random() - 0.5) * 70;
    scene.tweens.add({
      targets: p, y: VIEW_H + 14, x: p.x + sway, angle: p.angle + 360 * (Math.random() > 0.5 ? 1 : -1),
      duration: durationMs * (0.7 + Math.random() * 0.6), delay: Math.random() * 500,
      ease: "Sine.easeIn", onComplete: () => p.destroy()
    });
  }
}

/** Slows only tweens (visual) for a moment; physics and server time are untouched. */
export function slowMo(scene, scale = 0.35, ms = 650) {
  if (!alive(scene) || !scene.tweens) return;
  scene.tweens.timeScale = scale;
  window.setTimeout(() => { if (scene.tweens) scene.tweens.timeScale = 1; }, ms);
}

/** Cinematic bars sliding in/out. Returns a function that closes them. */
export function letterbox(scene, height = 22) {
  if (!alive(scene)) return () => {};
  const top = scene.add.rectangle(0, -height, VIEW_W, height, 0x05060c, 1).setOrigin(0, 0).setScrollFactor(0).setDepth(255);
  const bot = scene.add.rectangle(0, VIEW_H, VIEW_W, height, 0x05060c, 1).setOrigin(0, 0).setScrollFactor(0).setDepth(255);
  scene.tweens.add({ targets: top, y: 0, duration: 260, ease: "Cubic.easeOut" });
  scene.tweens.add({ targets: bot, y: VIEW_H - height, duration: 260, ease: "Cubic.easeOut" });
  return () => {
    for (const bar of [top, bot]) {
      if (!bar.active) continue;
      scene.tweens.add({
        targets: bar, y: bar === top ? -height : VIEW_H, duration: 280, ease: "Cubic.easeIn",
        onComplete: () => bar.destroy()
      });
    }
  };
}

function flash(scene, color = 0xffffff, alpha = 0.55, ms = 320) {
  if (!alive(scene)) return;
  const f = scene.add.rectangle(0, 0, VIEW_W, VIEW_H, color, alpha).setOrigin(0).setScrollFactor(0).setDepth(270);
  scene.tweens.add({ targets: f, alpha: 0, duration: ms, onComplete: () => f.destroy() });
}

const txt = (scene, x, y, s, size, color, stroke = 4) =>
  scene.add.text(x, y, s, { fontFamily: FONT, fontSize: `${size}px`, color, stroke: "#000", strokeThickness: stroke }).setOrigin(0.5);

/** Cinematic arrival card: bars, typed city name, German greeting, landmark. */
const STAMP_COLOR = { munich: 0x2f6fd1, frankfurt: 0x2fae5a, berlin: 0xd9422c, hamburg: 0x1fa5a5, koeln: 0x8a5ad6 };

export function playCityArrival(scene, stage, { index = 1, seasonLabel = "", accent = "#f7c83b", prev = null } = {}) {
  if (!alive(scene) || !stage) return null;
  const closeBars = letterbox(scene, 24);
  flash(scene, 0xfff4d6, 0.5, 380);

  const group = scene.add.container(0, 0).setScrollFactor(0).setDepth(260);
  const eyebrow = txt(scene, VIEW_W / 2, 98, `STAGE ${index}  •  ${seasonLabel}`.trim(), 7, accent, 3).setAlpha(0);
  const title = txt(scene, VIEW_W / 2, 126, "", 22, "#f7c83b", 5);
  const rule = scene.add.rectangle(VIEW_W / 2, 146, 220, 2, 0xf7c83b).setScrollFactor(0).setScale(0.02, 1);
  const greet = CITY_GREETING[stage.id];
  const german = txt(scene, VIEW_W / 2, 162, greet?.de || "", 9, "#ffffff", 3).setAlpha(0);
  const indo = getLang() === "de" ? null : txt(scene, VIEW_W / 2, 176, greet?.id || "", 6, "#c9d4ea", 2).setAlpha(0);
  const sub = scene.add.text(VIEW_W / 2, 192, String(stage.landmark || "").toUpperCase(), {
    fontFamily: "Arial, sans-serif", fontSize: "10px", fontStyle: "bold", color: "#fff4d6", stroke: "#000", strokeThickness: 3
  }).setOrigin(0.5).setAlpha(0);
  group.add([eyebrow, title, rule, german, sub, ...(indo ? [indo] : [])]);

  scene.tweens.add({ targets: eyebrow, alpha: 1, duration: 220, delay: 120 });
  const name = String(stage.name || "");
  let n = 0;
  scene.time.addEvent({
    delay: 70, repeat: name.length - 1, startAt: 0,
    callback: () => {
      if (!title.active) return;
      n += 1;
      title.setText(name.slice(0, n));
      title.setScale(1.25);
      scene.tweens.add({ targets: title, scale: 1, duration: 110, ease: "Back.easeOut" });
    }
  });
  const typeMs = 120 + name.length * 70;
  scene.tweens.add({ targets: rule, scaleX: 1, duration: 420, delay: typeMs, ease: "Cubic.easeOut" });
  scene.tweens.add({ targets: [german, ...(indo ? [indo] : []), sub], alpha: 1, y: "-=3", duration: 320, delay: typeMs + 180, ease: "Quad.easeOut" });

  // Reisepass: stempel kota sebelumnya "dicap" di sudut kartu
  if (prev) {
    const col = STAMP_COLOR[prev.id] || 0xf7c83b;
    const stamp = scene.add.container(VIEW_W / 2 + 150, 150).setScrollFactor(0).setAlpha(0).setScale(2.6).setAngle(-10);
    const ring = scene.add.circle(0, 0, 24).setStrokeStyle(3, col, 1);
    const ring2 = scene.add.circle(0, 0, 19).setStrokeStyle(1, col, 1);
    const nm = scene.add.text(0, -2, String(prev.name || "").slice(0, 9), { fontFamily: FONT, fontSize: "5px", color: "#" + col.toString(16).padStart(6, "0"), stroke: "#000", strokeThickness: 2 }).setOrigin(0.5);
    const ok = scene.add.text(0, 8, "✓", { fontFamily: FONT, fontSize: "7px", color: "#ffffff", stroke: "#000", strokeThickness: 2 }).setOrigin(0.5);
    stamp.add([ring, ring2, nm, ok]);
    group.add(stamp);
    scene.tweens.add({
      targets: stamp, alpha: 1, scale: 1, duration: 260, delay: typeMs + 620, ease: "Back.easeIn",
      onStart: () => { scene.time.delayedCall(240, () => { retroAudio.playBounce?.(); scene.cameras?.main?.shake(90, 0.004); }); }
    });
  }

  const holdMs = typeMs + 1700;
  scene.time.delayedCall(holdMs, () => {
    if (!group.active) return;
    closeBars();
    scene.tweens.add({ targets: group, alpha: 0, duration: 380, onComplete: () => group.destroy(true) });
  });
  return group;
}

/** Boss intro: dim, alarm, name slams in, red flash. */
export function playBossIntro(scene, cfg) {
  if (!alive(scene) || !cfg) return null;
  const closeBars = letterbox(scene, 26);
  retroAudio.playBossAlarm?.();
  scene.cameras?.main?.shake(380, 0.009);

  const dim = scene.add.rectangle(0, 0, VIEW_W, VIEW_H, 0x12020a, 1).setOrigin(0).setScrollFactor(0).setDepth(252).setAlpha(0);
  scene.tweens.add({ targets: dim, alpha: 0.5, duration: 260 });
  flash(scene, 0xff2a2a, 0.45, 500);

  const group = scene.add.container(0, 0).setScrollFactor(0).setDepth(262);
  const warn = txt(scene, VIEW_W / 2, 96, "⚠  BOSS  ⚠", 10, "#ff5b5b", 4).setAlpha(0);
  const label = String(cfg.name || "BOSS").replace(/^BOSS\s*/i, "");
  const name = txt(scene, VIEW_W + 260, 132, `BOSS ${label}`, 18, "#f7c83b", 5);
  const lvl = txt(scene, VIEW_W / 2, 164, cfg.levelLabel || "", 7, "#ffffff", 3).setAlpha(0);
  const hint = txt(scene, VIEW_W / 2, 182, `${cfg.total || 10} SOAL  •  ×${cfg.pointsMultiplier || 3} POIN`, 6, "#ffd36a", 3).setAlpha(0);
  group.add([warn, name, lvl, hint]);

  scene.tweens.add({ targets: warn, alpha: 1, duration: 160, yoyo: true, repeat: 4 });
  scene.tweens.add({ targets: name, x: VIEW_W / 2, duration: 420, ease: "Back.easeOut", delay: 140 });
  scene.tweens.add({ targets: [lvl, hint], alpha: 1, duration: 260, delay: 700 });

  scene.time.delayedCall(2300, () => {
    if (!group.active) return;
    closeBars();
    scene.tweens.add({ targets: [group, dim], alpha: 0, duration: 400, onComplete: () => { group.destroy(true); dim.destroy(); } });
  });
  return group;
}

/** Victory moment: confetti + ring + short slow-mo. */
export function victoryBurst(scene, x, y) {
  if (!alive(scene)) return;
  shockwave(scene, x, y, 0xf7c83b, 9);
  shockwave(scene, x, y, 0xffffff, 6);
  confettiRain(scene, 60, 2400);
  slowMo(scene, 0.4, 600);
}

/** Cinematic podium with the real avatars, rising pedestals, fireworks and a certificate. */
export function playPodium(scene, leaderboard = [], cloneAvatar = null, reason = "") {
  if (!alive(scene)) return null;
  const sorted = [...leaderboard].sort((a, b) => (Number(b.score) || 0) - (Number(a.score) || 0)).slice(0, 3);
  const root = scene.add.container(0, 0).setScrollFactor(0).setDepth(300);

  const veil = scene.add.rectangle(0, 0, VIEW_W, VIEW_H, 0x070a18, 1).setOrigin(0).setScrollFactor(0).setAlpha(0);
  scene.tweens.add({ targets: veil, alpha: 0.9, duration: 500 });
  root.add(veil);

  const title = txt(scene, 280, 20, "★ HASIL AKHIR ★", 12, "#f7c83b", 4).setAlpha(0);
  // The subtitle must reflect WHY the session ended. It used to always read "KÖLN · ZIEL ERREICHT",
  // which made a timeout in Hamburg look like the game skipped stage 5.
  const reasonText = {
    finish: "KÖLN · ZIEL ERREICHT",
    "finish-grace": "KÖLN · ZIEL ERREICHT",
    timeout: "WAKTU HABIS",
    host: "SESI DIAKHIRI HOST"
  }[reason] || "SESI SELESAI";
  const sub = txt(scene, 280, 38, reasonText, 6, "#c9d4ea", 2).setAlpha(0);
  root.add([title, sub]);
  scene.tweens.add({ targets: [title, sub], alpha: 1, duration: 400, delay: 300 });

  // order of reveal: 3rd, 2nd, 1st
  const slots = [
    { rank: 3, x: 365, h: 34, color: 0xcd7f32, delay: 900 },
    { rank: 2, x: 195, h: 52, color: 0xb6c2d3, delay: 1700 },
    { rank: 1, x: 280, h: 70, color: 0xf6c84a, delay: 2600 }
  ];
  const baseY = 216;
  const bells = [];
  for (const slot of slots) {
    const p = sorted[slot.rank - 1];
    const ped = scene.add.rectangle(slot.x, baseY, 70, slot.h, slot.color).setOrigin(0.5, 1).setStrokeStyle(2, 0x000000, 1).setScale(1, 0);
    const num = txt(scene, slot.x, baseY - slot.h / 2, String(slot.rank), slot.rank === 1 ? 18 : 14, "#0f172a", 0).setAlpha(0);
    root.add([ped, num]);
    scene.tweens.add({
      targets: ped, scaleY: 1, duration: 520, delay: slot.delay, ease: "Back.easeOut",
      onStart: () => { retroAudio.playCoin?.(); },
      onComplete: () => num.setAlpha(1)
    });
    if (!p) continue;

    const holderY = baseY - slot.h - 6;
    const holder = scene.add.container(slot.x, holderY + 40).setAlpha(0);
    let built = false;
    if (typeof cloneAvatar === "function") {
      const parts = cloneAvatar(p.playerId) || [];
      for (const part of parts) {
        const img = scene.add.image(0, -14, part.texture, part.frame).setScale(1.5);
        if (part.flipX) img.setFlipX(false);
        holder.add(img); built = true;
      }
    }
    if (!built) {
      if (scene.textures.exists("hero-idle")) {
        const hero = scene.add.image(0, -16, "hero-idle");
        hero.setScale(Math.min(1, 48 / Math.max(1, hero.height)));
        holder.add(hero);
      } else {
        holder.add(scene.add.rectangle(0, -20, 16, 30, 0x82d82c).setStrokeStyle(2, 0x000, 1));
      }
    }
    const nm = txt(scene, 0, -56, String(p.name || "-").slice(0, 10), 6, "#ffffff", 3);
    const pts = txt(scene, 0, -46, `${Number(p.score) || 0} PTS`, 6, "#ffd36a", 3);
    holder.add([nm, pts]);
    if (slot.rank === 1) holder.add(txt(scene, 0, -70, "👑", 12, "#fff", 0));
    root.add(holder);
    scene.tweens.add({
      targets: holder, alpha: 1, y: holderY, duration: 420, delay: slot.delay + 360, ease: "Bounce.easeOut",
      onComplete: () => scene.tweens.add({ targets: holder, y: holderY - 3, duration: 700, yoyo: true, repeat: -1, ease: "Sine.easeInOut" })
    });
    bells.push(slot.delay + 400);
  }

  // Dom bells + fanfare + fireworks when 1st place appears
  scene.time.delayedCall(2800, () => {
    retroAudio.playBell?.();
    scene.time.delayedCall(450, () => retroAudio.playBell?.());
    scene.time.delayedCall(900, () => retroAudio.playQuestDone?.());
    confettiRain(scene, 90, 3600);
    fireworks(scene, 7);
  });
  scene.time.addEvent({ delay: 2200, loop: true, startAt: 0, callback: () => { if (root.active) fireworks(scene, 2); } });

  // Certificate (champion)
  const champ = sorted[0];
  if (champ) {
    const cert = scene.add.container(280, 66).setAlpha(0);
    const bg = scene.add.rectangle(0, 0, 300, 20, 0x151a2e, 0.95).setStrokeStyle(2, 0xf7c83b, 1);
    const t = txt(scene, 0, 0, `ZERTIFIKAT · ${String(champ.name || "").slice(0, 12).toUpperCase()} · ${Number(champ.score) || 0} PTS`, 6, "#fff4d6", 2);
    cert.add([bg, t]); root.add(cert);
    scene.tweens.add({ targets: cert, alpha: 1, y: 60, duration: 500, delay: 3400 });
  }
  return root;
}

function fireworks(scene, n = 3) {
  if (!alive(scene)) return;
  n = Math.max(1, Math.round(n * fxScale()));
  for (let b = 0; b < n; b++) {
    const cx = 50 + Math.random() * (VIEW_W - 100);
    const cy = 50 + Math.random() * 90;
    const color = CONFETTI[Math.floor(Math.random() * CONFETTI.length)];
    scene.time.delayedCall(b * 260, () => {
      if (!alive(scene)) return;
      const bits = Math.max(8, Math.round(18 * fxScale()));
      for (let i = 0; i < bits; i++) {
        const a = (i / bits) * Math.PI * 2;
        const p = scene.add.rectangle(cx, cy, 3, 3, color).setScrollFactor(0).setDepth(292);
        scene.tweens.add({
          targets: p, x: cx + Math.cos(a) * (34 + Math.random() * 14), y: cy + Math.sin(a) * (34 + Math.random() * 14) + 10,
          alpha: 0, scale: 0.2, duration: 760 + Math.random() * 240, ease: "Quad.easeOut", onComplete: () => p.destroy()
        });
      }
    });
  }
}
