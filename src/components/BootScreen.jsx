import { useEffect } from "react";
import { sunMark } from "./sunrise";

export default function BootScreen({ variant, loaded, onReveal, onDone }) {
  useEffect(() => {
    const skip = (event) => {
      // A keyboard skip must not activate the replay button still holding focus.
      if (event?.key === " " || event?.key === "Enter") event.preventDefault();
      onDone(false);
    };
    const events = ["keydown", "pointerdown", "wheel", "touchstart"];
    events.forEach((name) => window.addEventListener(name, skip, { passive: name !== "keydown" }));
    const timeout = setTimeout(skip, 4100);
    return () => {
      clearTimeout(timeout);
      events.forEach((name) => window.removeEventListener(name, skip));
    };
  }, [onDone]);

  useEffect(() => {
    if (!loaded) return;
    const reveal = setTimeout(onReveal, 1560);
    const finish = setTimeout(() => onDone(true), 2640);
    return () => {
      clearTimeout(reveal);
      clearTimeout(finish);
    };
  }, [loaded, onReveal, onDone]);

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
        <i />
      </div>
    </div>
  );
}
