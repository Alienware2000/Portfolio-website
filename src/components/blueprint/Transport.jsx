import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from "lucide-react";

const two = (n) => String(n).padStart(2, "0");
export default function Transport({ flow, spec, frame }) {
  const { playing, cursor, step, current, seek, toggle, pause } = flow;
  const total = spec.flow.length;
  const finished = cursor === total;
  const action = playing ? "Pause" : finished ? "Replay" : cursor ? "Resume" : "Play";
  const Icon = playing ? Pause : finished ? RotateCcw : Play;
  function jump(offset) {
    seek(step + offset);
    frame();
  }
  function switchPlayback() {
    if (!playing) frame();
    toggle();
  }
  function keys(event) {
    const change = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[event.key];
    if (change) {
      event.preventDefault();
      jump(change);
    } else if (event.key === " ") {
      event.preventDefault();
      switchPlayback();
    }
  }
  return (
    <div className="flow-tools rover-scrub" role="group" aria-label="Blueprint playback">
      <button
        type="button"
        className="play-flow"
        onClick={switchPlayback}
        aria-label={action + " flow"}
        title={action + " flow"}
      >
        <Icon size={16} aria-hidden="true" fill={finished ? "none" : "currentColor"} />
        <span>{action}</span>
      </button>
      <div className="timeline">
        <input
          aria-label="Flow position"
          aria-valuetext={current ? `Step ${step} of ${total}. ${current.title}` : spec.trace}
          aria-controls="part-description"
          type="range"
          min="0"
          max={total * 1000}
          value={Math.round(cursor * 1000)}
          onKeyDown={keys}
          onPointerDown={pause}
          onChange={(e) => seek(Number(e.target.value) / 1000)}
          style={{ "--distance": (cursor / total) * 100 + "%" }}
        />
        <span className="time-marks" aria-hidden="true">
          {spec.flow.map((s, i) => (
            <i key={s.title} style={{ left: (100 * (i + 1)) / total + "%" }} />
          ))}
        </span>
      </div>
      <span className="counter" aria-hidden="true">
        {two(step)} / {two(total)}
      </span>
      <div className="flow-skip">
        <button
          type="button"
          aria-label="Previous step"
          title="Previous step"
          aria-disabled={step === 0}
          onClick={() => step && jump(-1)}
        >
          <ChevronLeft size={19} />
        </button>
        <button
          type="button"
          aria-label="Next step"
          title="Next step"
          aria-disabled={finished}
          onClick={() => !finished && jump(1)}
        >
          <ChevronRight size={19} />
        </button>
      </div>
    </div>
  );
}
