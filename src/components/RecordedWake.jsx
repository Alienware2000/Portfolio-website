import { useEffect, useRef } from "react";
import { duration, filmFrames, frameHeight, frameOffset, shotAt, shotDensity } from "./wake.js";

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
// at most three pairs decoded. No autoplay permission needed.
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
    // Some Safari builds expose ImageBitmap only on the main thread.
    const pending = new Map();
    let worker;
    const stopWorker = () => {
      worker?.terminate();
      worker = undefined;
      for (const resolve of pending.values()) resolve(null);
      pending.clear();
    };
    if (window.Worker && window.createImageBitmap) {
      try {
        worker = new Worker(new URL("./decodeWake.js", import.meta.url), { type: "module" });
        worker.onmessage = ({ data: { index, image } }) => {
          pending.get(index)?.(image);
          pending.delete(index);
          if (!image) stopWorker();
        };
        worker.onerror = (event) => {
          event.preventDefault();
          stopWorker();
        };
        worker.onmessageerror = stopWorker;
      } catch {
        stopWorker();
      }
    }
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
    const sheets = new Map();
    const prefetch = (index) => {
      if (index >= filmFrames / 2 || sheets.has(index)) return;
      sheets.set(
        index,
        fetch(`/images/wake/pair-${index}.webp`, { signal, priority: index < 3 ? "high" : "low" })
          .then((response) => {
            if (!response.ok) throw new Error("Missing frame");
            return response.blob();
          })
          .catch(fail),
      );
    };
    // Keep a short download lead. A visitor who skips at the first frame
    // should not have to fetch the entire fallback.
    const ahead = 8;
    async function prepare(index) {
      if (!sheets.has(index) || images.has(index)) return;
      const blob = await sheets.get(index);
      sheets.delete(index);
      if (!blob || signal.aborted) return;
      let image;
      if (worker) {
        image = await new Promise((resolve) => {
          pending.set(index, resolve);
          try {
            worker.postMessage({ blob, index });
          } catch {
            stopWorker();
          }
        });
      }
      if (!image && !signal.aborted) image = await decodeSheet(blob);
      if (!image) return;
      if (signal.aborted) image.close?.();
      else images.set(index, image);
    }
    const frameAt = (ms) => Math.round((ms / duration) * (filmFrames - 1));
    const paint = (ms) => {
      const i = frameAt(ms);
      const index = Math.floor(i / 2);
      const image = images.get(index);
      if (!image) return false;
      if (index !== current) {
        images.get(current)?.close?.();
        images.delete(current);
        current = index;
        prefetch(index + ahead);
        // One extra pair of lead covers a slower decode at the midpoint
        // without keeping the entire sequence in texture memory.
        prepare(index + 2).catch(fail);
      }
      const { wake, pan, closeup, x, y, size } = shotAt(ms, viewport);
      const full = size * (closeup + (1.11 - closeup) * pan);
      const h = full * frameHeight;
      const sw = image.width / 2;
      const w = (h * sw) / image.height;
      ctx.clearRect(0, 0, viewport.width, viewport.height);
      ctx.drawImage(
        image,
        (i % 2) * sw,
        0,
        sw,
        image.height,
        x - w / 2,
        y + frameOffset * full - h / 2,
        w,
        h,
      );
      const t = Math.max(0, (wake - 0.14) / 0.86);
      landscape.current?.(ms / 1000, t * t * (3 - 2 * t));
    };
    const first = Math.floor(frameAt(clock.time) / 2);
    for (let i = first; i < first + ahead; i++) prefetch(i);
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
      stopWorker();
      images.forEach((image) => image.close?.());
      clock.paint = null;
    };
  }, [landscape, onLoaded, shot]);
  return <canvas className="film-actor" aria-hidden="true" ref={ref} />;
}
