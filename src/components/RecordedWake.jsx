import { useEffect, useRef } from "react";
import { duration, shotAt } from "./wake.js";

// The 8 × 6 filmstrip is 48 transparent frames rendered from the same robot
// at a fixed framing. Reconstruct the camera move for the actual viewport.
// This also works in webviews where autoplay and WebGL are both unavailable.
export default function RecordedWake({ shot, landscape, onLoaded }) {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      onLoaded(false);
      return;
    }
    let active = true;
    const clock = shot.current;
    const film = new Image();
    let viewport;
    const resize = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      const scale = Math.min(devicePixelRatio, 1.6, 1500 / Math.max(w, h));
      canvas.width = Math.round(w * scale);
      canvas.height = Math.round(h * scale);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      viewport = { width: w, height: h, figure: canvas.parentElement.getBoundingClientRect() };
    };
    const paint = (ms) => {
      const { wake, pan, closeup, x, y, size: framing } = shotAt(ms, viewport);
      const size = framing * (closeup + (1.11 - closeup) * pan);
      const i = Math.min(47, Math.floor((ms / duration) * 48));
      const px = film.naturalWidth / 8;
      ctx.clearRect(0, 0, viewport.width, viewport.height);
      ctx.drawImage(
        film,
        (i % 8) * px,
        Math.floor(i / 8) * px,
        px,
        px,
        x - size / 2,
        y - size / 2,
        size,
        size,
      );
      const t = Math.max(0, (wake - 0.14) / 0.86);
      landscape.current?.(ms / 1000, t * t * (3 - 2 * t));
    };
    film.src = "/images/wake.webp";
    film
      .decode()
      .then(() => {
        if (!active) return;
        resize();
        window.addEventListener("resize", resize);
        clock.paint = paint;
        paint(clock.time);
        onLoaded(true);
      })
      .catch(() => {
        if (active) onLoaded(false);
      });
    return () => {
      active = false;
      window.removeEventListener("resize", resize);
      clock.paint = null;
    };
  }, [landscape, onLoaded, shot]);
  return <canvas className="film-actor" aria-hidden="true" ref={ref} />;
}
