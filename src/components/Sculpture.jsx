import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { BookOpen, Box, DraftingCompass, Pause, Play, Rotate3D, RotateCcw } from "lucide-react";
import { notebook } from "../data/profile.js";
import StudyLink from "./StudyLink";
import RecordedWake from "./RecordedWake";

export default function Sculpture({ shot, landscape, phase, open, setOpen, mark, onLoaded, onReplay }) {
  const ref = useRef(null);
  const [paused, setPaused] = useState(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [renderer, setRenderer] = useState("pending");
  const opening = phase === "loading" || phase === "reveal";
  const [drawing, setDrawing] = useState(true);
  const controls = useRef({
    shot: shot.current,
    landscape,
    phase,
    paused,
    drawing,
    override: null,
    setExpanded: setOpen,
    resetDrawing: () => setDrawing(true),
  });
  useEffect(() => {
    const canvas = ref.current;
    let dispose,
      cancel = false,
      started = false;
    const fallback = () => {
      if (cancel) return;
      dispose?.();
      dispose = undefined;
      // Hold the shot at the lost context’s last pose until the film is ready.
      if (controls.current.phase === "loading" || controls.current.phase === "reveal")
        controls.current.shot.paint = () => false;
      setRenderer("still");
    };
    const load = async () => {
      if (started || document.documentElement.dataset.overlay === "open") return;
      started = true;
      try {
        // Don't download the 3D renderer on a device that can't use it.
        const gl = canvas.getContext("webgl2", { alpha: true, antialias: true });
        if (!gl) return fallback();
        const { launch } = await import("./probe");
        if (cancel) return;
        if (gl.isContextLost()) return fallback();
        dispose = launch(canvas, controls.current);
        if (!dispose) return fallback();
        // Compile shaders and draw the first frame before starting the clock.
        controls.current.draw();
        setRenderer("ready");
        onLoaded(true);
      } catch {
        fallback();
      }
    };
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) load();
    });
    io.observe(canvas);
    const loadIfVisible = () => {
      if (canvas.getBoundingClientRect().bottom > 0) load();
    };
    window.addEventListener("overlaychange", loadIfVisible);
    canvas.addEventListener("webglcontextlost", fallback);
    return () => {
      cancel = true;
      io.disconnect();
      window.removeEventListener("overlaychange", loadIfVisible);
      canvas.removeEventListener("webglcontextlost", fallback);
      dispose?.();
    };
  }, [onLoaded]);
  useLayoutEffect(() => {
    controls.current.phase = phase;
    controls.current.paused = paused;
    controls.current.drawing = drawing;
    controls.current.draw?.();
  }, [paused, phase, drawing]);
  useEffect(() => {
    // A manual replay is a one-shot opt-in, even with Reduce Motion on.
    if (!opening && matchMedia("(prefers-reduced-motion: reduce)").matches) setPaused(true);
  }, [opening]);
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      if (motion.matches) {
        setPaused(true);
        onLoaded(false);
      }
    };
    motion.addEventListener("change", update);
    return () => motion.removeEventListener("change", update);
  }, [onLoaded]);
  const still = renderer === "still";
  return (
    <figure className={`robot ${renderer}`} data-paused={still || paused}>
      <canvas
        ref={ref}
        role="group"
        tabIndex={renderer === "ready" ? 0 : undefined}
        aria-roledescription="3D model"
        title={open || paused ? "Drag to rotate" : "Tap to say hello · Drag to rotate"}
        aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown Home Enter"
        aria-label="A floating robot with ivy and solar leaves, and a little drone carrying a seedling. Drag or use the arrow keys to rotate. Double-click or press Home to reset. When the robot is closed and playing, tap or press Enter to say hello."
      />
      {still && opening && <RecordedWake shot={shot} landscape={landscape} onLoaded={onLoaded} />}
      <div className="callouts" aria-hidden="true" inert={!open || still}>
        {notebook.map((note, i) => (
          <div className="callout" key={note.slug} {...mark(i)}>
            <svg width="100%" height="100%" viewBox="0 0 100 100">
              <path fill="none" vectorEffect="non-scaling-stroke" />
            </svg>
            <StudyLink tabIndex={-1} slug={note.slug} chapter="challenge" title={note.title}>
              0{i + 1}
            </StudyLink>
          </div>
        ))}
      </div>
      <figcaption>
        {still ? (
          <button aria-expanded={open} aria-controls="notebook" onClick={() => setOpen(!open)}>
            <BookOpen size={16} />
            {open ? "Back to profile" : "Engineering notes"}
          </button>
        ) : (
          <>
            <button
              disabled={renderer !== "ready"}
              aria-expanded={open}
              aria-controls="notebook"
              onClick={() => {
                controls.current.override = open ? 0 : 1;
                controls.current.draw?.();
              }}
            >
              <Rotate3D size={17} />
              {open ? "Reassemble" : "Open robot"}
            </button>
            {open && (
              <button data-view={drawing ? "drawing" : "model"} onClick={() => setDrawing(!drawing)}>
                {drawing ? <Box size={16} /> : <DraftingCompass size={16} />}
                {drawing ? "3D view" : "Blueprint"}
              </button>
            )}
            <button
              aria-label={paused ? "Play animation" : "Pause animation"}
              onClick={() => setPaused(!paused)}
            >
              {paused ? <Play size={14} /> : <Pause size={14} />}
            </button>
          </>
        )}
        <button
          title="Replay intro"
          aria-label="Replay intro"
          disabled={renderer === "pending"}
          onClick={() => {
            setPaused(false);
            setOpen(false);
            onReplay();
          }}
        >
          <RotateCcw size={15} />
        </button>
      </figcaption>
    </figure>
  );
}
