import { eases } from "animejs/easings";

export const revealAt = 1560;
export const duration = revealAt + 1080;

// Both renderers use the same camera move, from the visor to the landing scene.
export function shotAt(ms, { width, height, figure }) {
  const wake = Math.min(1, ms / 1510);
  const pan = eases.inOutCubic(Math.max(0, Math.min(1, (ms - revealAt) / (duration - revealAt))));
  const tracking = 1 - (1 - pan) ** 1.35;
  const mix = (a, b, t) => a + (b - a) * t;
  const t = Math.max(0, (wake - 0.06) / 0.94);
  return {
    wake,
    pan,
    closeup: 2.74 - 1.28 * t * t * (3 - 2 * t),
    x: mix(width / 2, figure.left + figure.width / 2, tracking),
    y: mix(height / 2, figure.top + figure.height / 2, tracking),
    size: mix(Math.min(width * 0.99, height * 1.12), figure.width, pan),
  };
}
