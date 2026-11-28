// Reisepass: stempel per kota yang sudah diselesaikan + gambar yang bisa disimpan/dibagikan.
import { COURSE } from "../src/game/course.js";
import { getLang } from "../src/i18n/index.js";

const COLORS = { munich: "#2f6fd1", frankfurt: "#2fae5a", berlin: "#d9422c", hamburg: "#1fa5a5", koeln: "#8a5ad6" };

const TEXT = {
  id: { title: "REISEPASS", save: "SIMPAN REISEPASS", saved: "Reisepass disimpan!", count: (n, t) => `${n}/${t} STEMPEL`, rank: (r, t) => `PERINGKAT #${r} DARI ${t}`, pts: "POIN", arrive: "TIBA" },
  de: { title: "REISEPASS", save: "REISEPASS SPEICHERN", saved: "Reisepass gespeichert!", count: (n, t) => `${n}/${t} STEMPEL`, rank: (r, t) => `PLATZ ${r} VON ${t}`, pts: "PUNKTE", arrive: "ANKUNFT" }
};
const T = () => TEXT[getLang()] || TEXT.id;

/** Stempel kota i didapat saat pemain sudah naik kereta meninggalkannya; Köln saat finish. */
export function stampsFor(stageIndex = 0, finished = false) {
  const last = COURSE.stages.length - 1;
  return COURSE.stages.map((s, i) => ({
    id: s.id, name: s.name, color: COLORS[s.id] || "#f7c83b",
    collected: i < stageIndex || (i === last && Boolean(finished))
  }));
}

const dateLabel = () => new Date().toLocaleDateString(getLang() === "de" ? "de-DE" : "id-ID", { day: "2-digit", month: "short", year: "numeric" });

export function renderStamps(container, stamps) {
  if (!container) return;
  container.replaceChildren();
  const date = dateLabel();
  stamps.forEach((s, i) => {
    const el = document.createElement("div");
    el.className = `passport-stamp ${s.collected ? "is-collected" : "is-empty"}`;
    el.style.setProperty("--stamp", s.color);
    el.style.setProperty("--tilt", `${((i * 7) % 11) - 5}deg`);
    el.style.setProperty("--delay", `${i * 160}ms`);
    el.innerHTML = s.collected
      ? `<b>${s.name}</b><i>${date}</i>`
      : `<b>?</b>`;
    container.appendChild(el);
  });
}

async function loadFont() {
  try { await document.fonts.load("28px 'Press Start 2P'"); } catch { /* fallback font */ }
}

export async function buildPassportCanvas({ name, score, rank, total, stamps }) {
  await loadFont();
  const W = 1080, H = 1350;
  const c = document.createElement("canvas"); c.width = W; c.height = H;
  const g = c.getContext("2d");
  const t = T();
  const FONT = "'Press Start 2P', monospace";

  g.fillStyle = "#0d1222"; g.fillRect(0, 0, W, H);
  g.strokeStyle = "rgba(255,255,255,0.04)"; g.lineWidth = 1;
  for (let x = 0; x < W; x += 24) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
  for (let y = 0; y < H; y += 24) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  g.strokeStyle = "#c4a477"; g.lineWidth = 10; g.strokeRect(34, 34, W - 68, H - 68);
  g.strokeStyle = "#2d3b59"; g.lineWidth = 4; g.strokeRect(56, 56, W - 112, H - 112);

  g.textAlign = "center"; g.textBaseline = "middle";
  const text = (s, x, y, size, color, stroke = 0) => {
    g.font = `${size}px ${FONT}`;
    if (stroke) { g.lineWidth = stroke; g.strokeStyle = "#000"; g.strokeText(s, x, y); }
    g.fillStyle = color; g.fillText(s, x, y);
  };
  text(t.title, W / 2, 150, 64, "#f7c83b", 10);
  text("BAI PARTY GAMES · DEUTSCH ADVENTURE", W / 2, 222, 20, "#82d82c", 4);

  g.fillStyle = "#151c2e"; g.fillRect(120, 270, W - 240, 190);
  g.strokeStyle = "#c4a477"; g.lineWidth = 4; g.strokeRect(120, 270, W - 240, 190);
  text(String(name || "PLAYER").toUpperCase().slice(0, 14), W / 2, 328, 44, "#ffffff", 8);
  text(`${score} ${t.pts}`, W / 2, 392, 30, "#ffd36a", 6);
  if (rank) text(t.rank(rank, total), W / 2, 434, 18, "#c9d4ea", 4);

  const date = dateLabel();
  const pos = [[270, 640], [540, 640], [810, 640], [405, 940], [675, 940]];
  stamps.forEach((s, i) => {
    const [cx, cy] = pos[i];
    g.save(); g.translate(cx, cy); g.rotate((((i * 7) % 11) - 5) * Math.PI / 180);
    if (s.collected) {
      g.strokeStyle = s.color; g.fillStyle = s.color;
      g.globalAlpha = 0.95;
      g.lineWidth = 12; g.beginPath(); g.arc(0, 0, 118, 0, Math.PI * 2); g.stroke();
      g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 98, 0, Math.PI * 2); g.stroke();
      g.globalAlpha = 1;
      text("★", 0, -52, 30, s.color);
      g.fillStyle = s.color; g.font = `${s.name.length > 8 ? 17 : 22}px ${FONT}`; g.fillText(s.name, 0, 0);
      g.font = `14px ${FONT}`; g.fillText(t.arrive, 0, 36);
      g.font = `13px ${FONT}`; g.fillText(date, 0, 62);
    } else {
      g.setLineDash([14, 12]); g.strokeStyle = "#3a4560"; g.lineWidth = 6;
      g.beginPath(); g.arc(0, 0, 118, 0, Math.PI * 2); g.stroke(); g.setLineDash([]);
      text("?", 0, 0, 54, "#3a4560");
    }
    g.restore();
  });

  const got = stamps.filter((s) => s.collected).length;
  text(t.count(got, stamps.length), W / 2, 1160, 26, got === stamps.length ? "#82d82c" : "#f7c83b", 6);
  text(date, W / 2, 1220, 18, "#8d99b3", 3);
  return c;
}

/** Simpan/bagikan: share sheet jika ada (HP), kalau tidak unduh PNG. */
export async function savePassport(data) {
  const canvas = await buildPassportCanvas(data);
  const blob = await new Promise((res) => canvas.toBlob(res, "image/png"));
  if (!blob) return false;
  const file = new File([blob], "reisepass.png", { type: "image/png" });
  try {
    if (navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file], title: "Reisepass · BAI PARTY GAMES" });
      return true;
    }
  } catch (error) {
    if (error?.name === "AbortError") return false;
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = "reisepass.png";
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return true;
}

export function passportLabels() { return T(); }
