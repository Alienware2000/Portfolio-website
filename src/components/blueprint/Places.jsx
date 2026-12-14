import { Check, Paper, Pin, Platform, Stroke } from "./Marks";

function Envelope({ kind, t }) {
  const rise = Math.sin(Math.PI * t);
  return (
    <g transform={`translate(${kind === "mail" ? 8 * t - 4 : 0} ${-2 * rise})`}>
      <path d="M18 29L51 7L84 29V58H18Z" fill="var(--shade)" />
      <g transform={`translate(0 ${10 - 10 * t})`}>
        <path d="M28 9H73V45H28Z" />
        <path d="M36 17H54M36 23H65M36 29H62" stroke="var(--line)" strokeWidth="2" />
        <Stroke d="M36 35H48" t={t} />
      </g>
      <path d="M18 29L51 47L84 29V60H18Z" fill="var(--wash)" />
      <path d="M18 60L45 43Q51 40 57 43L84 60Z" />
      {kind === "mailKey" ? (
        <g transform={`translate(${80 - 7 * t} ${31 + 5 * t}) rotate(-35)`} strokeWidth="2.5">
          <path d="M-9 -5H-34V6H-29V1H-24V5H-19V1H-9" fill="var(--signal)" />
          <circle r="12" fill="var(--signal)" />
          <circle cx="3" r="4" />
        </g>
      ) : (
        <>
          <path d="M6 35H14M1 43H9M7 51H14" fill="none" stroke="var(--line)" />
          <Check x={81} y={49} t={t} />
        </>
      )}
    </g>
  );
}

function Street({ kind, t }) {
  return (
    <Platform tall>
      <path d="M10 39L47 19L64 25L30 45ZM44 51L76 30L93 35L58 56Z" stroke="var(--line)" fill="var(--wash)" />
      <path
        d="M14 33L71 49M25 26L82 43M43 19L92 35M56 22L22 43M82 32L49 53M93 34L58 57"
        strokeWidth="1.5"
        stroke="var(--thin)"
        fill="none"
      />
      <Stroke t={t} strokeWidth="4" d="M23 45L44 33L64 39L81 29" />
      {kind === "street" ? (
        <>
          <circle cx="23" cy="45" r="3.5" fill="var(--signal)" />
          <path d="M81 29V9M66 6H94V17H66Z" strokeWidth="2.3" />
          <path d="M72 11H87L83 8M87 11L83 14" stroke="var(--signal)" fill="none" />
        </>
      ) : (
        <Pin x={65} y={20} t={t} />
      )}
    </Platform>
  );
}

function Skyline({ t }) {
  return (
    <Platform>
      {[
        [39, 34, 24],
        [51, 38, 32],
        [63, 42, 23],
        [26, 41, 13],
        [42, 47, 20],
        [59, 52, 12],
      ].map(([x, y, height], i) => {
        const h = height * (0.45 + 0.55 * t);
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            <path d={`M-7 -3L7 1V${1 - h}L-7 ${-3 - h}Z`} fill="var(--wash)" />
            <path d={`M7 1L15 -3V${-3 - h}L7 ${1 - h}Z`} fill="var(--shade)" />
            <path d="M-7 -3L1 -7L15 -3L7 1Z" transform={`translate(0 -${h})`} />
            {Array.from({ length: Math.floor((h - 2) / 6) }, (_, j) => (
              <path key={j} d={`M-3 ${-5 - j * 6}l6 1.8`} stroke="var(--line)" />
            ))}
            {i === 1 && <path d={`M3 ${-3 - h}v-4`} stroke="var(--signal)" />}
          </g>
        );
      })}
    </Platform>
  );
}

export default function Places({ kind, t }) {
  const lift = Math.sin(t * Math.PI);
  switch (kind) {
    case "calendar":
      return (
        <>
          <path d="M19 14L24 9H83L88 14V53L82 59H19Z" fill="var(--shade)" />
          <rect x="16" y="13" width="67" height="46" rx="3" />
          <path d="M16 25V13H83V25Z" fill="var(--wash)" />
          <path d="M28 6V18M48 6V18M68 6V18" strokeWidth="5" />
          <path d="M28 6V15M48 6V15M68 6V15" stroke="var(--shade)" strokeWidth="1.8" />
          <path
            d="M22 31H77M22 40H77M22 49H77M32 26V54M43 26V54M54 26V54M65 26V54"
            fill="none"
            strokeWidth="1.25"
            stroke="var(--thin)"
          />
          <rect
            x="44"
            y="32"
            width="9"
            height="7"
            fill="var(--signal)"
            transform={`translate(${Math.round(t * 3 - 3) * 8} 0)`}
          />
          <Check x={76} y={48} t={t} />
        </>
      );
    case "mailKey":
    case "mail":
      return <Envelope kind={kind} t={t} />;
    case "folder":
      return (
        <>
          <path d="M16 56L10 16H41L47 21H80L85 56Z" fill="var(--shade)" />
          <Paper transform={`translate(${9 - 4 * t} ${-5 * lift}) scale(.9)`}>
            <path d="M34 19H54M34 26H62M34 33H56" stroke="var(--line)" strokeWidth="2.3" />
          </Paper>
          <path d="M16 57L25 31H52L58 27H93L84 57Z" fill="var(--wash)" />
          <Stroke t={t} d="M53 49V35M47 41L53 35L59 41M43 47V52H64V47" />
        </>
      );
    case "payment":
      return (
        <>
          <g transform={`rotate(${-10 - 9 * lift} 46 35)`}>
            <rect x="11" y="12" width="63" height="39" rx="4" fill="var(--shade)" />
            <path d="M11 20H74V27H11Z" fill="var(--ink-art)" />
          </g>
          <g transform={`translate(${6 * lift} 0)`}>
            <rect x="23" y="21" width="64" height="39" rx="4" />
            <rect x="31" y="29" width="13" height="9" rx="2" fill="var(--shade)" />
            <path d="M30 46H39M44 46H53M58 46H64M30 53H49" stroke="var(--line)" strokeWidth="2.1" />
            <Check x={76} y={48} t={t} />
          </g>
        </>
      );
    case "messages":
      return (
        <>
          <path d="M13 9H69V39H35L24 49V39H13Z" fill="var(--wash)" />
          <path d="M21 18H60M21 25H45M21 32H39" stroke="var(--line)" />
          <g transform={`translate(${-9 + 9 * t} ${-2 * lift})`}>
            <path d="M39 27H91V54H80V62L70 54H39Z" />
            <Stroke d="M48 40L52 44L61 34M58 42L61 45L71 34" t={t} />
          </g>
        </>
      );
    case "city":
      return <Skyline t={t} />;
    case "pin":
    case "street":
      return <Street kind={kind} t={t} />;
    case "campus":
      return (
        <>
          <path d="M12 54H92V60H12ZM17 48H87V54H17Z" fill="var(--wash)" />
          {[22, 39, 56, 73].map((x) => (
            <g key={x} transform={`translate(${x} 0)`}>
              <path d="M0 23H8V48H0Z" />
              <path d="M5 27V44" stroke="var(--shade)" strokeWidth="2.3" />
            </g>
          ))}
          <path d="M14 21L52 4L90 21V26H14Z" fill="var(--wash)" />
          <path d="M14 21H90M26 19L52 8L78 19" stroke="var(--line)" fill="none" />
          <circle cx="52" cy="16" r="5" fill="var(--signal)" />
          <Stroke t={t} d="M18 58H86" />
        </>
      );
    case "inbox":
      return (
        <>
          <path d="M13 42L25 21H79L91 42V58H13Z" fill="var(--shade)" />
          <g transform={`translate(0 ${11 * t})`}>
            <rect x="28" y="5" width="48" height="31" rx="2" />
            <path d="M29 7L52 24L75 7M29 35L45 20M75 35L59 20" fill="none" stroke="var(--line)" />
          </g>
          <path d="M13 42H38L42 47H62L66 42H91V59H13Z" fill="var(--wash)" />
          <path d="M46 53H58" strokeWidth="3" />
          <Check x={77} y={23} t={t} />
        </>
      );
    case "reservation":
      return (
        <g transform={`rotate(${-8 * lift} 50 34)`}>
          <path d="M15 15H87V28A7 7 0 0 0 87 42V56H15V42A7 7 0 0 0 15 28Z" fill="var(--wash)" />
          <path d="M57 15V56" strokeDasharray="3 4" />
          <path d="M66 24V48M70 24V48M75 24V48" strokeWidth="2.5" />
          <Check x={38} y={35} t={t} />
        </g>
      );
    case "scanner":
      return (
        <>
          <rect x="32" y="4" width="42" height="60" rx="5" fill="var(--shade)" />
          <rect x="29" y="4" width="41" height="60" rx="5" />
          <path d="M45 8H55M48 59H52" strokeWidth="2.5" />
          <g strokeWidth="2.7">
            <path d="M36 19H45V28H36ZM54 19H63V28H54ZM36 37H45V46H36Z" />
            <path d="M51 34H57V40H62M51 44V49M57 48H62M37 33H49V23" fill="none" />
          </g>
          <path d={`M22 ${14 + t * 38}H79`} stroke="var(--signal)" strokeWidth="3" />
          <Check t={t} x={76} y={48} />
        </>
      );
  }
}
