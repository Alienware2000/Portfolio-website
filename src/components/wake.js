import { eases } from "animejs/easings";

export const revealAt = 1560;
export const duration = revealAt + 1080;
// Two transparent poses per sheet keep the decode working set small.
// Crop unused space above the antenna without cutting off the exhaust.
export const filmFrames = 80;
export const frameHeight = 0.88;
export const frameOffset = 0.055;

export function shotDensity(width, height) {
  const phone = Math.min(width, height) < 680;
  return Math.min(
    Math.max(1.5, devicePixelRatio),
    Math.sqrt((phone ? 4_000_000 : 1_850_000) / (width * height)),
    4096 / Math.max(width, height),
  );
}

// Both renderers use the same camera move, from the visor to the landing scene.
export function shotAt(ms, { width, height, figure }) {
  const wake = Math.min(1, ms / 1510);
  const reveal = Math.max(0, Math.min(1, (ms - revealAt) / (duration - revealAt)));
  const pan = eases.inOutCubic(reveal);
  const portrait = width < 680 && height > width;
  // A phone has a much longer vertical journey to the hero. Ease that
  // translation separately from the rotation so their peak speeds don't add.
  const tracking = portrait ? eases.inOutSine(reveal) : 1 - (1 - pan) ** 1.35;
  const mix = (a, b, t) => a + (b - a) * t;
  const t = Math.max(0, (wake - 0.06) / 0.94);
  const focus = t * t * (3 - 2 * t);
  // Frame the visor and its rim at the start instead of magnifying the
  // central strip of glass. Both the live rig and the fallback use this lens.
  const gate = portrait ? width * mix(0.75, 0.93, focus) : Math.min(width * 0.99, height * 1.12);
  return {
    wake,
    pan,
    closeup: 2.74 - 1.28 * focus,
    x: mix(width / 2, figure.left + figure.width / 2, tracking),
    y: mix(height / 2, figure.top + figure.height / 2, tracking),
    size: mix(gate, figure.width, portrait ? tracking : pan),
  };
}
