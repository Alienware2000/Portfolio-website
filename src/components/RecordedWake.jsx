import { useEffect, useRef } from "react";
import { duration, filmFrames, shotAt, shotDensity } from "./wake.js";

// Some mobile webviews can display WebP but don't implement ImageBitmap.
async function decodeSheet(blob) {
  if (window.createImageBitmap) {
    try {
      return await createImageBitmap(blob);
    } catch {
      // Try the image element decoder as well.
    }
  }
  const image = new Image();
  image.src = URL.createObjectURL(blob);
  try {
    await image.decode();
    return image;
  } finally {
    URL.revokeObjectURL(image.src);
  }
}

// Only for browsers without WebGL. Buffer compressed WebP sheets, but keep
// just the current and next four poses decoded. No autoplay permission needed.
export default function RecordedWake({ shot, landscape, onLoaded }) {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      onLoaded(false);
      return;
    }
    const stop = new AbortController();
    const { signal } = stop;
    const clock = shot.current;
    const images = new Map();
    let viewport,
      current = -1;
    const resize = () => {
      const width = canvas.clientWidth,
        height = canvas.clientHeight;
      const scale = shotDensity(width, height);
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      viewport = { width, height, figure: canvas.parentElement.getBoundingClientRect() };
    };
    function fail() {
      if (!signal.aborted) onLoaded(false);
    }
    const sheets = Array.from({ length: filmFrames / 4 }, (_, i) =>
      fetch(`/images/wake/${i}.webp`, { signal, priority: i < 3 ? "high" : "low" })
        .then((response) => response.blob())
        .catch(fail),
    );
    async function prepare(index) {
      if (!sheets[index] || images.has(index)) return;
      const blob = await sheets[index];
      if (!blob || signal.aborted) return;
      const image = await decodeSheet(blob);
      if (signal.aborted) image.close?.();
      else images.set(index, image);
    }
    const frameAt = (ms) => Math.round((ms / duration) * (filmFrames - 1));
    const paint = (ms) => {
      const i = frameAt(ms);
      const index = Math.floor(i / 4);
      const image = images.get(index);
      if (!image) return false;
      if (index !== current) {
        images.get(current)?.close?.();
        images.delete(current);
        current = index;
        prepare(index + 1).catch(fail);
      }
      const { wake, pan, closeup, x, y, size } = shotAt(ms, viewport);
      const h = size * (closeup + (1.11 - closeup) * pan);
      const w = (h * image.width) / image.height;
      const sw = image.width / 2,
        sh = image.height / 2;
      ctx.clearRect(0, 0, viewport.width, viewport.height);
      ctx.drawImage(image, (i % 2) * sw, Math.floor((i % 4) / 2) * sh, sw, sh, x - w / 2, y - h / 2, w, h);
      const t = Math.max(0, (wake - 0.14) / 0.86);
      landscape.current?.(ms / 1000, t * t * (3 - 2 * t));
    };
    const first = Math.floor(frameAt(clock.time) / 4);
    Promise.all([prepare(first), prepare(first + 1)])
      .then(() => {
        if (signal.aborted || !images.has(first)) return;
        resize();
        window.addEventListener("resize", resize, { signal });
        clock.paint = paint;
        paint(clock.time);
        onLoaded(true);
      })
      .catch(fail);
    return () => {
      stop.abort();
      images.forEach((image) => image.close?.());
      clock.paint = null;
    };
  }, [landscape, onLoaded, shot]);
  return <canvas className="film-actor" aria-hidden="true" ref={ref} />;
}
