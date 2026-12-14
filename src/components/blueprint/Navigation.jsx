import { Quadcopter, RoverBody } from "./Vehicles";
import { Platform, Stroke } from "./Marks";

const hill = (x, y, w) => Math.exp(-(x * x + y * y) / w);
function surveyPoint(i, j) {
  const h = 24 * hill(i - 3, j - 3, 6) + 15 * hill(i - 8, j - 7, 7);
  return [Math.round((42 + 4.6 * i - 3 * j) * 10) / 10, Math.round((24 + 1.6 * i + 1.65 * j - h) * 10) / 10];
}
const samples = Array.from({ length: 13 }, (_, i) => i);
const mesh = samples
  .flatMap((i) => [
    "M" + samples.map((j) => surveyPoint(i, j)).join("L"),
    "M" + samples.map((j) => surveyPoint(j, i)).join("L"),
  ])
  .join("");
const border =
  "M" +
  [
    ...samples.map((i) => surveyPoint(0, 12 - i)),
    ...samples.map((i) => surveyPoint(i, 0)),
    ...samples.map((i) => surveyPoint(12, i)),
    ...samples.map((i) => surveyPoint(12 - i, 12)),
  ].join("L") +
  "Z";
function Land({ t }) {
  return (
    <>
      <path d="M6 44L61 63L97 44V48L61 67L6 48Z" fill="var(--shade)" />
      <path d={border} />
      <path d={mesh} stroke="var(--line)" strokeWidth="1" fill="none" />
      <path
        d={"M" + samples.map((i) => surveyPoint(t * 11, i)).join("L")}
        stroke="var(--signal)"
        fill="none"
        strokeWidth="2.2"
      />
    </>
  );
}
function Flag({ t }) {
  return (
    <g transform={`translate(0 ${-3 * Math.sin(t * Math.PI)})`}>
      <path
        d="M46 50V5M47 6Q60 3 69 9T89 9L78 18L88 30Q78 34 65 28Q56 23 47 26Z"
        fill="var(--wash)"
        strokeWidth="2.2"
      />
      <path d="M47 6Q60 3 69 9T89 9L82 15Q74 18 65 13Q56 9 47 13Z" fill="var(--signal)" />
      <circle cx="46" cy="5" r="2" />
    </g>
  );
}
function Maze({ t, route }) {
  return (
    <Platform tall>
      <path d="M6 40V22L46 2L98 18V34L46 19Z" fill="var(--wash)" />
      <path d="M46 2V19L6 40V22Z" fill="var(--shade)" />
      <path d="M23 25L46 13L89 27M35 9V25M67 9V25" stroke="var(--thin)" fill="none" />
      <path d="M26 46V29L44 35V53ZM60 36V19L78 10V26Z" fill="var(--shade)" />
      <path d="M26 29L31 27L49 33L44 35ZM60 19L64 21L82 12L78 10Z" />
      <path d="M49 33V50L44 53V35ZM64 21V38L82 28V12Z" fill="var(--wash)" />
      {route ? (
        <>
          <Stroke t={t} d="M17 36L29 29L54 38L56 48L71 47L86 36" strokeWidth="3" />
          <circle cx="17" cy="36" r="2.6" />
          <circle cx="86" cy="36" r="3" fill="var(--signal)" />
        </>
      ) : (
        <path
          d={`M${15 + 25 * t} ${20 - 14 * t}l38 13v20l-38-13Z`}
          fill="var(--signal)"
          fillOpacity=".16"
          stroke="var(--signal)"
          strokeDasharray="4 2"
        />
      )}
    </Platform>
  );
}

export default function Navigation({ kind, t }) {
  const bump = Math.sin(t * Math.PI);
  switch (kind) {
    case "rover":
      return (
        <>
          <path
            d="M4 59L47 48L98 55M20 63L63 52L90 55"
            fill="none"
            stroke="var(--thin)"
            strokeDasharray="4 3"
          />
          <RoverBody
            transform={`translate(${51 + 8 * (2 * t - 1)} ${48 - bump * 4}) rotate(${-5 * bump})`}
            spin={180 * t}
          />
        </>
      );
    case "terrain":
      return <Land t={t} />;
    case "flag":
      return (
        <Platform tall>
          <ellipse
            cx="46"
            cy="50"
            rx={10 + 8 * bump}
            ry={4 + 3 * bump}
            fill="var(--wash)"
            stroke="var(--signal)"
          />
          <Flag t={t} />
        </Platform>
      );
    case "route":
      return (
        <Platform tall>
          <path d="M17 31L31 18L40 29L52 22L68 35L53 39Z" fill="var(--wash)" />
          <path d="M31 18L33 35L40 29M52 22L53 39" fill="none" />
          <Stroke d="M16 41L43 51L57 43L73 47L87 34" t={t} strokeWidth="3.5" />
          <circle cx="16" cy="41" r="3" />
          <path d="M87 34V12L98 15L87 21" fill="var(--signal)" />
        </Platform>
      );
    case "pursuit":
      return (
        <>
          <path
            d="M4 50C38 67 29 6 68 17L98 24"
            stroke="var(--thin)"
            strokeWidth="18"
            opacity=".3"
            fill="none"
          />
          <path d="M4 50C38 67 29 6 68 17L98 24" stroke="var(--line)" strokeDasharray="4 4" fill="none" />
          <g transform={`translate(${13 * t} ${-7 * t})`}>
            <RoverBody transform="translate(20 47) scale(.55)" spin={260 * t} />
          </g>
          <Stroke t={t} d="M37 39L73 18" />
          <circle cx="73" cy="18" r={8 - 2 * bump} fill="none" stroke="var(--signal)" />
          <circle cx="73" cy="18" r="2.4" fill="var(--signal)" />
        </>
      );
    case "camera":
      return (
        <>
          <path d="M10 53L54 35L96 45L52 64Z" fill="var(--wash)" />
          <path d="M15 18L43 9L64 16V36L35 45L15 38Z" fill="var(--shade)" />
          <path d="M15 18L35 25L64 16L43 9Z" />
          <path d="M35 25V45L64 36V16Z" fill="var(--wash)" />
          {[43, 57].map((x, i) => (
            <g key={x} transform={`translate(${x} ${33 - 4 * i})`}>
              <circle r="5" fill="var(--ink-art)" />
              <circle r="1.6" stroke="none" />
            </g>
          ))}
          <path
            d={`M45 34L86 ${18 + 11 * bump}V${55 - 5 * bump}Z`}
            fill="var(--signal)"
            fillOpacity=".16"
            stroke="var(--signal)"
          />
          <path d="M86 54V9H92V54Z" />
          <path d="M86 13H92V22H86Z" fill="var(--signal)" />
        </>
      );
    case "wheel":
      return (
        <>
          <ellipse cx="53" cy="58" rx="31" ry="6" fill="var(--shade)" stroke="none" opacity=".5" />
          <path d="M18 15L32 9H60L43 15V29L24 35L18 32Z" fill="var(--shade)" />
          <path d="M18 15L43 15L48 24L29 31L18 27Z" />
          <g transform={`rotate(${6 * bump} 52 35)`}>
            <path d="M45 57A23 23 0 0 1 45 11H59V57Z" fill="var(--ink-art)" />
            {Array.from({ length: 6 }, (_, i) => (
              <path key={i} d={`M${23 + Math.abs(i - 2) * 2} ${i * 7 + 17}h14`} stroke="var(--shade)" />
            ))}
            <circle cx="59" cy="34" r="23" fill="var(--shade)" strokeWidth="3" />
            <circle cx="59" cy="34" r="15" />
            <g transform={`rotate(${t * 155} 59 34)`} strokeWidth="3">
              {Array.from({ length: 6 }, (_, i) => (
                <path key={i} d="M59 34V20" transform={`rotate(${60 * i} 59 34)`} />
              ))}
            </g>
            <circle cx="59" cy="34" r="6" fill="var(--signal)" />
          </g>
          <path d="M47 5Q84 0 90 28L83 23M90 28L94 19" stroke="var(--signal)" fill="none" />
        </>
      );
    case "floor":
    case "flightPath":
      return <Maze route={kind === "flightPath"} t={t} />;
    case "lidar":
      return (
        <>
          <g transform={`translate(48 34) rotate(${-110 + 90 * t})`}>
            <circle r="29" strokeDasharray="3 3" fill="var(--wash)" />
            <circle r="19" stroke="var(--thin)" fill="none" />
            <path d="M0 0L24 -16A29 29 0 0 1 26 13Z" fill="#67d6b6" stroke="var(--signal)" />
            <path d="M0 0L29 -2" stroke="var(--signal)" strokeWidth="2.4" />
          </g>
          <path d="M82 9V40H88V9ZM82 53H88V63H82Z" fill="var(--shade)" />
          <path d="M42 10L43 1M32 50L24 58M68 27L78 24" fill="none" />
          <Quadcopter transform="translate(48 34) scale(.21)" spin={t * 370} />
        </>
      );
    case "pilot":
      return (
        <>
          <path d="M10 34H94M52 6V62" stroke="var(--thin)" strokeDasharray="3 3" />
          <path
            d="M17 26V11H33M71 11H87V26M17 42V57H33M71 57H87V42"
            stroke="var(--line)"
            fill="none"
            strokeWidth="2.2"
          />
          <Quadcopter transform={`translate(52 34) rotate(${30 * bump}) scale(.40)`} spin={420 * t} />
          <Stroke d="M68 39L85 21H75M85 21V31" t={t} />
        </>
      );
    case "brake":
      return (
        <>
          <path d="M87 5H96V62H87Z" fill="var(--shade)" />
          <path d="M87 9H96M87 21H96M87 33H96M87 45H96M87 57H96" />
          <path
            d="M63 15Q76 25 63 40M70 8Q89 24 70 47"
            fill="none"
            stroke="var(--signal)"
            strokeWidth="2.5"
          />
          <path d="M54 51V64M87 51V64M54 59H87M60 56L54 59L60 62M81 56L87 59L81 62" fill="none" />
          <Quadcopter transform={`translate(${16 + 19 * (1 - (1 - t) ** 3)} 26) scale(.34)`} spin={t * 500} />
        </>
      );
    case "copter":
      return (
        <>
          <path d="M13 51L49 41L90 51L54 63Z" fill="var(--wash)" strokeDasharray="4 3" />
          <path d="M54 63V14M13 51V9M90 51V9" stroke="var(--thin)" strokeDasharray="3 3" />
          <ellipse cx="51" cy="51" rx="19" ry="5" fill="var(--shade)" stroke="none" />
          <Quadcopter
            transform={`translate(${39 + 14 * t} ${22 - 5 * bump}) scale(.52 .29) rotate(10)`}
            spin={500 * t}
          />
        </>
      );
  }
}
