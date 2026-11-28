// Shared visual-effects budget. Low-end phones (or a sustained low FPS) switch to a lighter
// mode: fewer particles, no fog/light-rays. Purely visual; gameplay is unaffected.
export const fx = { low: false, reason: "" };

export function detectLowEnd() {
  try {
    const cores = navigator.hardwareConcurrency || 8;
    const mem = navigator.deviceMemory || 8;
    const saver = navigator.connection?.saveData === true;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (cores <= 4 || mem <= 2 || saver || reduced) return { low: true, reason: saver ? "save-data" : reduced ? "reduced-motion" : "weak-device" };
  } catch { /* ignore */ }
  return { low: false, reason: "" };
}

export function setLowFx(low, reason = "") {
  fx.low = Boolean(low);
  fx.reason = reason;
  try { window.baiLowFx = fx.low; } catch { /* ignore */ }
}

/** 1 on normal devices, ~0.35 on low-end ones. */
export const fxScale = () => (fx.low ? 0.35 : 1);

const init = detectLowEnd();
setLowFx(init.low, init.reason);
