import { useState } from "react";
import { DraftingCompass } from "lucide-react";
import RoverSketch from "./RoverSketch";
import DroneSketch from "./DroneSketch";
import "./DrawingBoard.css";

export default function DrawingBoard({ subject }) {
  const [active, setActive] = useState(subject || "Rover");
  return (
    <figure className="drawing-board" aria-label={active + " illustration"}>
      <div className="board-head">
        <strong>
          <DraftingCompass size={17} aria-hidden="true" /> Drawing board
        </strong>
        {!subject && (
          <div role="group" aria-label="Switch drawing">
            {["Rover", "Drone"].map((name) => (
              <button key={name} type="button" aria-pressed={active === name} onClick={() => setActive(name)}>
                {name}
              </button>
            ))}
          </div>
        )}
      </div>
      {active === "Rover" ? <RoverSketch embedded={!!subject} /> : <DroneSketch />}
    </figure>
  );
}
