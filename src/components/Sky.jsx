import { useEffect, useRef } from "react";
import { drawValley } from "./valley.js";
import { traceTerrain } from "./terrainDrawing";
import { sunrise } from "./sunrise.js";

// Keep the terrain static. The rotor and sunrise canvases share the 3D
// renderer’s clock, including its pause, visibility and reduced-motion rules.
export default function Sky({ still = false, landscape, opening = false, delivery = false }) {
  const ref = useRef(null);
  const dawn = useRef(null);
  const morning = useRef(null);
  const drawing = useRef(null);
  const turbines = useRef(null);
  const courier = useRef(null);
  const ledge = useRef(null);
  useEffect(() => {
    const el = ref.current;
    let trip, scene;
    const observer = new ResizeObserver(
      ([
        {
          contentRect: { width, height },
        },
      ]) => {
        if (!width || !height) return;
        scene = drawValley(el, width, height, turbines.current);
        if (drawing.current) traceTerrain(drawing.current, el);
        if (landscape)
          landscape.current = (time, daylight) => {
            scene.wind(time);
            morning.current?.(daylight);
          };
        if (delivery) {
          trip ??= finishJourney(ledge.current, (seconds) => {
            scene.wind(seconds);
            scene.deliver(courier.current, seconds);
          });
          trip.redraw();
        }
        el.firstElementChild.dataset.painted = "true";
      },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      trip?.dispose();
      if (landscape) landscape.current = null;
    };
  }, [landscape, delivery]);

  // Keep the detailed valley and its line drawing intact through the reveal.
  // Only the temporary dawn canvas needs to be recreated for another take.
  useEffect(() => {
    if (!opening) return;
    const host = ref.current;
    const observer = new ResizeObserver(() => {
      if (!host.clientHeight || !host.clientWidth) return;
      morning.current = sunrise(dawn.current, host);
      morning.current(0);
    });
    observer.observe(host);
    return () => {
      observer.disconnect();
      morning.current = null;
    };
  }, [opening]);
  return (
    <>
      <div className="sky" ref={ref} aria-hidden="true">
        <canvas className="atmosphere" />
        <canvas className={still ? undefined : "clouds"} />
        <canvas className="valley" />
        <canvas className="rotors" />
        <canvas className={still ? undefined : "overlook"} />
        {delivery && <canvas ref={courier} />}
      </div>
      {landscape && (
        <div className="draft-sky" aria-hidden="true">
          <canvas ref={drawing} />
          <canvas ref={turbines} />
        </div>
      )}
      {delivery && <span ref={ledge} aria-hidden="true" className="absolute bottom-20 left-0 h-px w-px" />}
      {opening && <canvas className="first-light" aria-hidden="true" ref={dawn} />}
    </>
  );
}

// The second shot lasts four seconds, exactly once at the nursery. It does
// no work during the rest of the visit or while a case study is covering it.
function finishJourney(ledge, draw) {
  const duration = 4.4;
  const quiet = matchMedia("(prefers-reduced-motion: reduce)");
  let seconds = 0,
    last = 0,
    frame,
    visible = false;
  function tick(now) {
    if (!last) last = now;
    if (now - last >= 1000 / 28) {
      seconds += Math.min((now - last) / 1000, 0.1);
      last = now;
      draw(seconds);
    }
    if (seconds < duration) frame = requestAnimationFrame(tick);
  }
  function play() {
    cancelAnimationFrame(frame);
    if (!visible || document.documentElement.dataset.overlay === "open") return;
    if (quiet.matches || document.querySelector(".robot[data-paused=true]")) {
      seconds = duration;
      draw(seconds);
    } else if (seconds < duration) {
      last = 0;
      frame = requestAnimationFrame(tick);
    }
  }
  const view = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    play();
  });
  view.observe(ledge);
  window.addEventListener("overlaychange", play);
  quiet.addEventListener("change", play);
  return {
    redraw() {
      draw(seconds);
    },
    dispose() {
      cancelAnimationFrame(frame);
      view.disconnect();
      window.removeEventListener("overlaychange", play);
      quiet.removeEventListener("change", play);
    },
  };
}
