import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { ZoomIn, ZoomOut } from "lucide-react";
import Scene from "./Scenes.jsx";
import { useOnScreen } from "../lib/useOnScreen.js";

// Product replicas: real UIs rebuilt on fake data, loaded only when a card needs one
const replicaModules = import.meta.glob("../replicas/*.jsx");
const replicas = Object.fromEntries(
  Object.entries(replicaModules).map(([path, load]) => [
    path.split("/").pop().replace(".jsx", ""),
    lazy(load),
  ]),
);

/** Becomes true once the element comes within a screen of the viewport, and stays true */
function useNear(ref, skip) {
  const [near, setNear] = useState(skip);
  useEffect(() => {
    const el = ref.current;
    if (near || !el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), {
      rootMargin: "100% 0px",
    });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, near]);
  return near;
}

/**
 * A project's cover inside a window frame: a screenshot, a muted loop, or a
 * code-drawn scene for work that has no public screen (agents, robots).
 */
export default function Media({ project, eager = false, full = false, badge = null }) {
  const ref = useRef(null);
  const [enlarged, setEnlarged] = useState(false);
  const visible = useOnScreen(ref);
  const [covered, setCovered] = useState(false);
  useEffect(() => {
    if (full) return;
    const update = () => setCovered(document.documentElement.dataset.overlay === "open");
    update();
    window.addEventListener("overlaychange", update);
    return () => window.removeEventListener("overlaychange", update);
  }, [full]);
  const onScreen = visible && !covered;
  const playing = onScreen && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Replica code (13 to 20 KB each) downloads only when its card is about to be seen
  const near = useNear(ref, full || eager);
  const video = useRef(null);
  const { cover = {} } = project;
  const Replica = replicas[cover.replica];
  const zoomable = full && !cover.fluid && !cover.video && (Replica || cover.img);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (playing) v.play().catch(() => {});
    else v.pause();
  }, [playing]);

  const host = cover.host || (project.live ? project.live.replace(/^https?:\/\//, "") : project.slug);

  return (
    <div ref={ref} className="media-frame">
      {full && (
        <div className="flex h-10 items-center gap-1.5 border-b border-line px-3">
          <span className="h-2 w-2 rounded-full bg-line" aria-hidden="true" />
          <span className="h-2 w-2 rounded-full bg-line" aria-hidden="true" />
          <span className="h-2 w-2 rounded-full bg-line" aria-hidden="true" />
          <span className="ml-2 min-w-0 truncate font-mono text-[11px] text-mute">{host}</span>
          {zoomable && (
            <button
              type="button"
              className="demo-zoom"
              onClick={() => setEnlarged(!enlarged)}
              aria-pressed={enlarged}
            >
              {enlarged ? <ZoomOut size={16} /> : <ZoomIn size={16} />}
              {enlarged ? "Fit to screen" : "Enlarge"}
            </button>
          )}
          {badge && <span className="ml-auto shrink-0 pl-3 leading-none">{badge}</span>}
        </div>
      )}
      {/* On cards the cover is a picture: inert, so its buttons can't be tabbed to or announced */}
      <div
        className="demo-window"
        data-zoom={enlarged}
        role={enlarged ? "region" : undefined}
        aria-label={enlarged ? "Enlarged demo. Scroll to pan." : undefined}
        tabIndex={enlarged ? 0 : undefined}
      >
        <div className="product-view relative aspect-[16/10] overflow-hidden bg-black" inert={!full}>
          {Replica && !near ? (
            cover.scene ? (
              <Scene name={cover.scene} playing={false} />
            ) : cover.img ? (
              <img src={cover.img} alt="" className="h-full w-full object-cover object-top" />
            ) : null
          ) : Replica ? (
            <Suspense fallback={cover.scene ? <Scene name={cover.scene} playing={false} /> : null}>
              <div className="contents" data-replica={cover.replica}>
                <Replica mode={full ? "full" : "cover"} playing={playing} />
              </div>
            </Suspense>
          ) : cover.video ? (
            <video
              ref={video}
              className="h-full w-full object-contain"
              muted
              controls={full}
              loop
              playsInline
              preload={full ? "metadata" : "none"}
              poster={cover.img}
              aria-label={cover.alt}
            >
              <source src={cover.video} type="video/mp4" />
            </video>
          ) : cover.img ? (
            <img
              src={cover.img}
              alt={cover.alt || `${project.title} screenshot`}
              loading={eager ? "eager" : "lazy"}
              decoding="async"
              className="h-full w-full object-contain"
            />
          ) : cover.scene ? (
            <Scene name={cover.scene} playing={playing} />
          ) : null}
        </div>
      </div>
    </div>
  );
}
