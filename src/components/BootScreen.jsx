import { useEffect, useRef } from "react";
import { duration, revealAt } from "./wake.js";
import { sunMark } from "./sunrise";

export default function BootScreen({ shot, variant, loaded, onReveal, onDone }) {
  const progress = useRef(null);
  useEffect(() => {
    const skip = (event) => {
      // A keyboard skip must not activate the replay button still holding focus.
      if (event?.key === " " || event?.key === "Enter") event.preventDefault();
      onDone(false);
    };
    const events = ["keydown", "pointerdown", "wheel", "touchstart"];
    events.forEach((name) => window.addEventListener(name, skip, { passive: name !== "keydown" }));
    return () => {
      events.forEach((name) => window.removeEventListener(name, skip));
    };
  }, [onDone]);

  useEffect(() => {
    // The network timeout only owns the loading phase. Once the renderer
    // is ready, a slow connection must not cut the shot in half.
    if (!loaded) {
      const timeout = setTimeout(() => onDone(false), 4100);
      return () => clearTimeout(timeout);
    }
    // Advance only on a rendered frame. Safari can pause callbacks while
    // warming the GPU, restoring the tab, or resizing its browser chrome.
    const clock = shot.current;
    let frame, last, waiting;
    const reset = () => {
      last = undefined;
    };
    const tick = (now) => {
      if (!progress.current) return;
      if (document.hidden) {
        reset();
        frame = requestAnimationFrame(tick);
        return;
      }
      const previous = clock.time;
      const dt = Math.max(0, Math.min(50, now - (last ?? now)));
      last = now;
      const next = Math.min(duration, previous + dt);
      if (next === duration) return onDone(true);
      // A fallback frame can still be decoding. Hold the current pose
      // instead of skipping the shot or leaving a blank canvas.
      if (clock.paint?.(next) === false) {
        waiting ??= now;
        if (now - waiting > 1600) return onDone(false);
        frame = requestAnimationFrame(tick);
        return;
      }
      waiting = undefined;
      clock.time = next;
      const p = Math.min(clock.time / revealAt, 1);
      progress.current.style.transform = `scaleX(${0.025 + 0.975 * p * p * (3 - 2 * p)})`;
      if (previous < revealAt && clock.time >= revealAt) onReveal();
      frame = requestAnimationFrame(tick);
    };
    document.addEventListener("visibilitychange", reset);
    frame = requestAnimationFrame(tick);
    return () => {
      document.removeEventListener("visibilitychange", reset);
      cancelAnimationFrame(frame);
    };
  }, [loaded, onReveal, onDone, shot]);

  return (
    <div className={"ignition" + (loaded ? " running" : "")} role="status">
      <div className="film-strip">
        <div className="signature">
          <svg aria-hidden="true" viewBox="0 0 24 18" fill="currentColor" shapeRendering="crispEdges">
            <path d={sunMark} />
          </svg>
          {variant === "terminal" ? "> DAVID-OS // booting" : "David Antwi"}
          <span className="sr-only">Loading portfolio</span>
        </div>
        <button onClick={() => onDone(false)}>Skip intro ↵</button>
      </div>
      <div className="film-line">
        <i ref={progress} />
      </div>
    </div>
  );
}
