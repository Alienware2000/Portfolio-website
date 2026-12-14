import { memo } from "react";
import Navigation from "./Navigation";
import Places from "./Places";
import Media from "./Media";
import Systems from "./Systems";
import Studio from "./Studio";
import Workshop from "./Workshop";
import Mechanics from "./Mechanics";

const drawings = new Map();
for (const [draw, kinds] of [
  [Studio, "gallery crop painting week book highlight newspaper wave record intervals certificate"],
  [Workshop, "globe glasses people graph bottles weave castle blocks ladder"],
  [Mechanics, "sensor chip joint key gamepad"],
  [Navigation, "rover terrain flag route pursuit camera wheel floor lidar flightPath pilot brake copter"],
  [
    Systems,
    "records server switchboard neural chart robot inspect browser desk spreadsheet planner checklist checks form sheet receipt gauge",
  ],
  [Places, "calendar mailKey folder payment messages city pin street campus inbox reservation mail scanner"],
  [Media, "mic sound chat lesson queue board keyboard jump platforms scene reel ghost speaker"],
]) {
  for (const kind of kinds.split(" ")) drawings.set(kind, draw);
}

// Inactive drawings stay still. Only the current sender and receiver animate.
export default memo(function Sketch({ kind, t = 1 }) {
  const Drawing = drawings.get(kind);
  return (
    <svg
      className="part-art"
      viewBox="0 0 104 68"
      data-sketch={kind}
      stroke="var(--ink-art)"
      strokeLinejoin="round"
      strokeLinecap="round"
      strokeWidth="1.8"
      fill="var(--paper-art)"
      aria-hidden="true"
    >
      {Drawing && <Drawing kind={kind} t={t} />}
    </svg>
  );
});
