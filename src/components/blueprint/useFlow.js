import { useEffect, useRef, useState } from "react";

// The cursor is measured in steps. 0 is the whole diagram, 1 is the end
// of the first exchange. Playback, dragging and keyboard steps share it.
function initialStep(steps) {
  if (location.hash !== "#architecture") return 0;
  const n = Number(new URLSearchParams(location.search).get("step"));
  return Number.isInteger(n) && n > 0 && n <= steps.length ? n : 0;
}

export default function useFlow(board, steps, selected) {
  const [cursor, setCursor] = useState(() => {
    // A shared exchange opens with the signal frozen in transit.
    const index = selected ? 0 : initialStep(steps);
    return index ? index - 1 + 0.35 : 0;
  });
  const [playing, play] = useState(false);
  const position = useRef(cursor);
  const automatic = useRef(!selected && !cursor);
  const n = steps.length;
  const step = Math.ceil(cursor);
  const current = steps[step - 1];
  const progress = step ? cursor - step + 1 : 0;

  // Run through once when the reader reaches the drawing. An explicit
  // pause, selection, shared step or motion preference takes precedence.
  useEffect(() => {
    const paper = board.current;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let timer;
    const stop = () => {
      clearTimeout(timer);
      play(false);
    };
    const controls = paper.querySelector(".flow-tools");
    function check() {
      clearTimeout(timer);
      if (document.hidden) return stop();
      const { top, bottom, height } = paper.getBoundingClientRect();
      const visible = Math.min(bottom, innerHeight) - Math.max(66, top);
      if (visible < Math.min(160, height * 0.28)) return stop();
      if (!automatic.current || motion.matches || !controls) return;

      // Leave room for the title and a line of explanation below the
      // transport. A short phone shouldn't start while they're offscreen.
      const bar = controls.getBoundingClientRect();
      if (
        bar.top < 66 ||
        bar.bottom > innerHeight - 62 ||
        visible < Math.min(height * 0.7, innerHeight * 0.65)
      )
        return;
      // Let the reader see the example before the first step replaces it.
      timer = setTimeout(() => {
        if (!automatic.current || motion.matches || document.hidden) return;
        automatic.current = false;
        play(true);
      }, 2600);
    }
    const observer = new IntersectionObserver(check, {
      root: paper.closest("dialog"),
      rootMargin: "-66px 0px -62px",
      threshold: [0, 0.2, 0.4, 0.6, 0.7, 0.8, 1],
    });
    observer.observe(paper);
    if (controls) observer.observe(controls);
    // A new preference stops a running animation. Readers can still
    // opt in with Play without having the next scroll cancel their choice.
    motion.addEventListener("change", stop);
    document.addEventListener("visibilitychange", check);
    return () => {
      clearTimeout(timer);
      observer.disconnect();
      motion.removeEventListener("change", stop);
      document.removeEventListener("visibilitychange", check);
    };
  }, [board]);

  useEffect(() => {
    if (!playing) return;
    // Longer explanations have a little more reading time. Leave the last
    // part of each beat still so the result is easy to inspect.
    const durations = steps.map(({ detail }) => Math.max(3650, 1650 + detail.split(/\s+/).length * 150));
    let frame, last;
    function tick(now) {
      // Work at 30 fps even on high-refresh displays.
      if (last !== undefined && now - last < 32) {
        frame = requestAnimationFrame(tick);
        return;
      }
      const dt = Math.min(90, now - (last ?? now));
      last = now;
      const p = position.current;
      if (p >= n) return play(false);
      const next = Math.min(n, p + dt / durations[Math.floor(p)]);
      position.current = next;
      setCursor(next);
      if (next < n) frame = requestAnimationFrame(tick);
      else play(false);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, steps, n]);

  function pause() {
    automatic.current = false;
    play(false);
  }
  function seek(value) {
    pause();
    position.current = Math.max(0, Math.min(n, value));
    setCursor(position.current);
  }
  function toggle() {
    automatic.current = false;
    if (!playing && cursor === n) seek(0);
    play(!playing);
  }
  return { cursor, playing, step, current, progress, pause, seek, toggle };
}
