import { Paper, Screen, Stroke } from "./Marks";

function Wave({ t, x = 52 }) {
  return (
    <g transform={`translate(${x} 33)`} strokeWidth="3.2">
      {[4, 9, 6, 13, 21, 11, 6, 17, 10, 25, 15, 7, 11, 5, 3].map((h, i) => {
        const y = h * (0.72 + 0.28 * Math.cos(i + 4 * t * Math.PI));
        return (
          <path
            key={i}
            d={`M${(i - 7) * 6} ${-y}v${2 * y}`}
            stroke={i / 14 <= t ? "var(--signal)" : "var(--line)"}
          />
        );
      })}
    </g>
  );
}
function Runner({ x, y, t, ghost = false }) {
  const stride = Math.round(Math.sin(4 * Math.PI * t)) * 2;
  return (
    <g transform={`translate(${x} ${y})`} stroke="none" fill={ghost ? "var(--line)" : "var(--ink-art)"}>
      <path d="M-5 -13H2V-11H6V-6H2V-4H-5ZM-4 -5H3V4H-5Z" />
      <path d="M-5 -4H3V2H-5ZM-4 -2L-12 -6V-2L-4 0Z" fill={ghost ? "var(--shade)" : "var(--signal)"} />
      <path d={`M1 2H5V${7 + stride}H9V${10 + stride}H1ZM-4 1H0V${7 - stride}H-8V${4 - stride}H-4Z`} />
      <rect x="1" y="-10" width="2.6" height="3" fill="#f7feff" />
      <path d="M4 -3H9V-6H12V-1H4ZM-5 -3H-10V2H-7V0H-5Z" />
    </g>
  );
}

function Stage({ t, kind }) {
  const ghost = kind === "ghost";
  return (
    <>
      <path d="M4 51H36V58H4ZM68 43H100V50H68Z" fill="var(--wash)" />
      <path d="M10 55H16M22 55H28M74 47H80M87 47H93" strokeWidth="2.4" stroke="var(--shade)" />
      <path d="M18 41Q52 -9 86 33" fill="none" stroke="var(--line)" strokeDasharray="3 3" />
      <Stroke t={t} d="M18 41Q52 -9 86 33" strokeWidth="2" />
      {ghost && (
        <>
          <Runner x={14 + 47 * t} y={40 - 40 * t + 19 * t * t} t={t} ghost />
          <path d="M8 30H20M4 37H14" fill="none" stroke="var(--thin)" />
        </>
      )}
      <Runner x={18 + 68 * t} y={41 - 100 * t + 92 * t * t} t={t} />
      {!ghost && (
        <path
          d="M52 5L57 11L52 17L47 11Z"
          fill="#ffde77"
          strokeWidth="1.5"
          transform={`translate(0 ${-2 * Math.sin(t * Math.PI)})`}
        />
      )}
    </>
  );
}

function Spool({ x, t }) {
  return (
    <g transform={`translate(${x} 23) rotate(${270 * t})`}>
      <circle r="16" fill="var(--wash)" />
      <circle r="3" fill="var(--ink-art)" />
      {[0, 120, 240].map((a) => (
        <circle key={a} transform={`rotate(${a})`} cy="-9" r="4" fill="var(--shade)" />
      ))}
    </g>
  );
}

export default function Media({ kind, t }) {
  const lift = Math.sin(Math.PI * t);
  switch (kind) {
    case "mic":
      return (
        <>
          <path d="M32 25V30A20 20 0 0 0 72 30V25M52 50V60M40 61H64" strokeWidth="3" fill="none" />
          <rect x="41" y="6" width="22" height="36" rx="11" fill="var(--wash)" />
          <path d="M42 18H48M42 24H48M42 30H48M56 18H62M56 24H62M56 30H62" strokeWidth="2.5" />
          {[-1, 1].map((s) => (
            <g key={s} transform={`translate(52 22) scale(${s * (0.9 + 0.1 * lift)} 1)`}>
              <Stroke d="M24 -7Q31 0 24 7M32 -13Q45 0 32 13" t={t} />
            </g>
          ))}
        </>
      );
    case "sound":
      return (
        <>
          <path d="M8 32H96M53 4V62" fill="none" stroke="var(--thin)" strokeDasharray="2 3" />
          <Wave t={t} />
          <path d={`M${10 + 84 * t} 5v56`} strokeWidth="1.6" />
        </>
      );
    case "chat":
      return (
        <>
          <path d="M16 14L22 9H88V45L82 50H45L35 59L29 60V50H16Z" fill="var(--shade)" />
          <path d="M16 14H82V50H41L29 60V50H16Z" />
          <path d="M25 23H70M25 30H58" stroke="var(--line)" strokeWidth="2.5" />
          <Stroke d="M25 39H63" t={t} />
          <path
            d="M70 39L94 32L85 55L81 44L70 39ZM81 44L94 32"
            fill="var(--wash)"
            transform={`translate(${-9 + 9 * t} ${8 - 8 * t})`}
          />
        </>
      );
    case "lesson":
      return (
        <g transform={`translate(0 ${-2 * lift})`}>
          <Paper transform="translate(25 8) rotate(7 24 18) scale(.88)" />
          <Paper transform="translate(-1 7) rotate(-8 24 18) scale(.89)">
            <path d="M33 16H49M33 24H63M33 31H54" stroke="var(--line)" strokeWidth="2" />
            <path d="M34 49V38H46V49Z" fill="var(--wash)" />
            <Stroke d="M51 48L60 35L66 48Z" t={t} />
          </Paper>
          <path d="M72 26L89 35L72 44Z" fill="var(--signal)" />
        </g>
      );
    case "queue":
      return (
        <>
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(${17 + 9 * (2 - i) - i * 4 * lift} ${8 + 12 * i})`}>
              <rect width="53" height="22" rx="2" fill={i === 2 ? "var(--paper-art)" : "var(--wash)"} />
              <path d="M6 6L15 11L6 16Z" fill="var(--signal)" />
              <path d="M21 8H46M21 14H39" stroke="var(--line)" />
            </g>
          ))}
          <path d="M11 61H91" stroke="var(--thin)" strokeWidth="3" />
          <Stroke t={t} d="M11 61H91" />
          <circle cx={11 + 80 * t} cy="61" r="3.5" fill="var(--signal)" />
        </>
      );
    case "board":
      return (
        <>
          <path d="M36 34L23 62M69 34L82 62M52 46V58" strokeWidth="4" />
          <rect x="13" y="7" width="78" height="42" rx="1" fill="var(--wash)" />
          <rect x="17" y="11" width="70" height="34" />
          <path d="M25 18V38H68M63 18H78M70 25H78" stroke="var(--line)" fill="none" />
          <Stroke d="M25 38Q38 -3 55 38Z" t={t} />
          <path
            d="M59 42L60 36L85 11L90 16L65 41Z"
            fill="var(--shade)"
            transform={`translate(${-33 + 33 * t} ${-13 * lift})`}
          />
        </>
      );
    case "keyboard":
      return (
        <>
          <path d="M7 45L24 18H82L97 45V51H7Z" fill="var(--shade)" />
          <path d="M7 45L24 18H82L97 45Z" />
          <path
            d="M23 26H80M17 35H87M34 19L25 36M45 19L42 36M59 19L62 36M71 19L78 36"
            fill="none"
            stroke="var(--line)"
          />
          <path
            d="M34 35H70L73 40V45H31V40ZM31 40H73"
            fill="var(--signal)"
            transform={`translate(0 ${-4 + 5 * lift})`}
          />
          <path d="M40 2H64V9H40Z" fill="var(--wash)" transform={`translate(0 ${3 + 9 * lift})`} />
          <path d="M52 14V25M46 19L52 25L58 19" strokeWidth="2.4" fill="none" />
        </>
      );
    case "jump":
    case "ghost":
      return <Stage kind={kind} t={t} />;
    case "platforms":
      return (
        <>
          <path d="M5 50H46V62H5ZM58 35H98V47H58ZM17 19H44V30H17Z" fill="var(--wash)" />
          <path d="M5 50H46M58 35H98M17 19H44" strokeWidth="4" stroke="var(--line)" />
          <path
            d="M14 52V61M25 52V61M37 52V61M68 37V46M78 37V46M89 37V46M25 21V29M36 21V29"
            stroke="var(--thin)"
          />
          <path d="M77 34V6L96 11L77 19Z" fill="var(--signal)" />
          <g transform={`translate(0 ${-5 * lift})`}>
            <path d="M43 30L49 37L43 44L37 37ZM59 8L65 15L59 22L53 15Z" fill="#ffde77" />
          </g>
        </>
      );
    case "scene":
      return (
        <Screen>
          <path d="M20 39H44V44H20ZM60 34H81V39H60Z" fill="var(--shade)" />
          <path d="M71 34V17L81 20L71 24Z" fill="var(--signal)" />
          <g transform="translate(11 15) scale(.58)">
            <Runner x={24 + 61 * t} y={31 - 18 * lift - 8 * t} t={t} />
          </g>
        </Screen>
      );
    case "reel":
      return (
        <>
          <Spool x={35} t={t} />
          <Spool x={69} t={t} />
          <rect x="22" y="40" width="59" height="20" rx="2" fill="var(--wash)" />
          <path d="M30 48H73M30 53H60" stroke="var(--line)" />
          <circle cx="69" cy="53" r={3 + lift} fill="var(--signal)" />
        </>
      );
    case "speaker":
      return (
        <>
          <path d="M11 24H30L52 9L57 12V57L52 60L30 44H11Z" fill="var(--shade)" />
          <path d="M11 24H30V44H11ZM30 24L52 9V60L30 44Z" />
          <g transform={`translate(61 34) scale(${0.9 + 0.12 * lift} 1)`}>
            {[1, 2, 3].map((i) => (
              <path
                key={i}
                d={`M${8 * i} ${-8 * i}q${9 * i} ${8 * i} 0 ${16 * i}`}
                fill="none"
                strokeWidth="3.5"
                stroke={t * 3 > i - 1 ? "var(--signal)" : "var(--thin)"}
              />
            ))}
          </g>
        </>
      );
  }
}
