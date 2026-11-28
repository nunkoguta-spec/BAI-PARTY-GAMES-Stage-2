// Layar penuh + landscape untuk HP (Android & iOS).
//  - Android/Chrome: Fullscreen API + screen.orientation.lock("landscape").
//  - iOS Safari (iPhone) tidak punya Fullscreen API dan tidak bisa mengunci orientasi.
//    Satu-satunya layar penuh sungguhan: "Tambah ke Layar Utama" (manifest/PWA),
//    dan saat HP masih potret, gerbang orientasi meminta pemain memutar HP.
import { getLang, onLangChange } from "../src/i18n/index.js";

const root = document.documentElement;

export const isIOS =
  /iPad|iPhone|iPod/.test(navigator.userAgent) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

export const isStandalone =
  window.navigator.standalone === true ||
  window.matchMedia("(display-mode: standalone)").matches ||
  window.matchMedia("(display-mode: fullscreen)").matches;

export const isTouchDevice = window.matchMedia("(hover: none) and (pointer: coarse)").matches;

const canFullscreen = Boolean(root.requestFullscreen || root.webkitRequestFullscreen);

const TEXT = {
  id: {
    title: "PUTAR HP KE LANDSCAPE",
    text: "Game ini dimainkan dalam mode mendatar. Matikan kunci rotasi layar jika layar tidak ikut berputar.",
    full: "LAYAR PENUH",
    ios: "iPhone/iPad: ketuk tombol Bagikan, pilih “Tambah ke Layar Utama”, lalu buka game dari ikon itu untuk layar penuh."
  },
  de: {
    title: "HANDY QUER HALTEN",
    text: "Dieses Spiel läuft im Querformat. Schalte die Bildschirmrotation-Sperre aus, falls sich der Bildschirm nicht dreht.",
    full: "VOLLBILD",
    ios: "iPhone/iPad: Tippe auf Teilen, wähle „Zum Home-Bildschirm“ und starte das Spiel über das Symbol für Vollbild."
  }
};

export function isFullscreen() {
  return Boolean(document.fullscreenElement || document.webkitFullscreenElement);
}

async function lockLandscape() {
  try {
    if (screen.orientation?.lock) await screen.orientation.lock("landscape");
  } catch {
    /* iOS / browser tanpa dukungan: gerbang orientasi yang menangani */
  }
}

/** Harus dipanggil dari gesture pengguna (tap). Aman dipanggil berulang. */
export async function enterGameDisplay() {
  if (!isTouchDevice) return;
  try {
    if (!isFullscreen()) {
      if (root.requestFullscreen) await root.requestFullscreen({ navigationUI: "hide" });
      else if (root.webkitRequestFullscreen) root.webkitRequestFullscreen();
    }
  } catch (error) {
    console.info("[DISPLAY] Fullscreen ditolak:", error?.message || error);
  }
  await lockLandscape();
}

export async function toggleFullscreen() {
  if (isFullscreen()) {
    try { screen.orientation?.unlock?.(); } catch { /* ignore */ }
    try {
      if (document.exitFullscreen) await document.exitFullscreen();
      else document.webkitExitFullscreen?.();
    } catch { /* ignore */ }
  } else {
    await enterGameDisplay();
    if (!isTouchDevice) {
      try { await root.requestFullscreen?.(); } catch { /* ignore */ }
    }
  }
}

function applyText() {
  const dict = TEXT[getLang()] || TEXT.id;
  const set = (id, value) => { const el = document.getElementById(id); if (el) el.textContent = value; };
  set("ogTitle", dict.title);
  set("ogText", dict.text);
  set("ogFullscreenBtn", dict.full);
  set("ogIosHint", dict.ios);
}

export function initDisplayUI() {
  applyText();
  onLangChange(applyText);

  // Tombol layar penuh hanya ditampilkan jika benar-benar didukung & belum standalone.
  const supported = canFullscreen && !isStandalone;
  const headerBtn = document.getElementById("fullscreenToggleBtn");
  if (headerBtn) headerBtn.hidden = !supported;
  const gateBtn = document.getElementById("ogFullscreenBtn");
  if (gateBtn) {
    gateBtn.hidden = !supported;
    gateBtn.addEventListener("click", () => enterGameDisplay());
  }
  const iosHint = document.getElementById("ogIosHint");
  if (iosHint) iosHint.hidden = !(isIOS && !isStandalone);

  // Setelah refresh/rejoin tidak ada gesture: tap pertama di dalam game masuk layar penuh.
  if (supported && isTouchDevice) {
    const once = () => {
      document.removeEventListener("pointerup", once, true);
      if (document.getElementById("gamePanel")?.classList.contains("hidden")) return;
      enterGameDisplay();
    };
    document.addEventListener("pointerup", once, true);
  }

  const refresh = () => window.dispatchEvent(new Event("resize"));
  screen.orientation?.addEventListener?.("change", () => setTimeout(refresh, 200));
}
