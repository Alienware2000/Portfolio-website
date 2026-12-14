import { Check, Screen, Stroke } from "./Marks";

function Landscape({ t }) {
  return (
    <>
      <rect x="20" y="10" width="64" height="48" rx="2" fill="var(--wash)" />
      <rect x="24" y="14" width="56" height="37" />
      <circle cx={63 + 7 * t} cy={27 - 5 * t} r="5" fill="var(--shade)" />
      <path d="M24 43L40 25L51 37L59 30L80 46V51H24Z" fill="var(--shade)" />
      <path d="M24 48L36 37L44 44L52 38L68 51H24Z" fill="var(--wash)" />
      <path d="m36 30 4-5 5 6-4-1-2 2Z" stroke="none" />
    </>
  );
}

function OpenBook({ t, highlight }) {
  return (
    <>
      <path d="M8 16Q32 9 52 19Q72 9 96 16V60Q75 53 52 63Q30 53 8 60Z" fill="var(--shade)" />
      <path d="M12 11Q31 4 52 14Q73 4 92 11V55Q72 48 52 58Q32 48 12 55Z" />
      <path
        d="M52 14V58M18 20Q32 16 45 22M18 28Q31 24 45 30M18 36Q31 32 45 38M18 44Q28 41 38 44M59 23Q70 17 86 20M59 31Q70 25 86 28M59 39Q70 33 86 36M59 47Q67 43 79 43"
        fill="none"
        stroke="var(--thin)"
      />
      {highlight ? (
        <>
          <Stroke d="M18 28Q31 24 45 30 M59 31Q70 25 86 28" t={t} strokeWidth="5" />
          <path d="M70 8V18L75 14L80 17V8" fill="var(--ink-art)" />
        </>
      ) : (
        <g transform={`translate(${10 * t - 4} ${-4 * Math.sin(Math.PI * t)})`}>
          <path d="M51 46L56 34L78 6L86 12L63 40Z" fill="var(--wash)" />
          <path d="M56 34L63 40L51 46Z" />
          <path d="M60 31L66 36L86 12L79 6Z" fill="var(--signal)" />
        </g>
      )}
    </>
  );
}

export default function Studio({ kind, t }) {
  const swing = Math.sin(Math.PI * t);
  switch (kind) {
    case "gallery":
      return (
        <>
          <g transform={`rotate(${-9 - 8 * swing} 52 38) translate(-3 0)`}>
            <rect x="18" y="11" width="67" height="47" rx="2" fill="var(--shade)" />
          </g>
          <Landscape t={t} />
          <Check x={79} y={51} t={t} />
        </>
      );
    case "crop":
      return (
        <>
          <Landscape t={t} />
          <g transform={`translate(${(t - 1) * 7} ${(1 - t) * 3})`}>
            <rect
              x="36"
              y="13"
              width="38"
              height="38"
              fill="none"
              stroke="var(--signal)"
              strokeDasharray="3 3"
            />
            <path
              d="M34 22V11H45 M65 11H76V22 M34 42V53H45 M65 53H76V42"
              fill="none"
              stroke="var(--signal)"
              strokeWidth="4"
            />
          </g>
        </>
      );
    case "painting":
      return (
        <>
          <rect x="13" y="6" width="78" height="56" fill="var(--shade)" />
          <path d="M13 6L22 15M91 6L82 15M13 62L22 53M91 62L82 53" />
          <Landscape t={t} />
          <path
            d="M74 62L61 50C55 41 67 34 74 43C81 34 93 41 87 50Z"
            stroke="var(--ink-art)"
            fill="var(--signal)"
            transform={`translate(0 ${-6 * swing})`}
          />
        </>
      );
    case "week":
      return (
        <>
          <rect x="13" y="9" width="78" height="51" rx="4" />
          <path d="M14 20H90M14 32H90M14 44H90M32 20V60M52 20V60M72 20V60" fill="none" stroke="var(--thin)" />
          <path d="M24 5V13M43 5V13M61 5V13M80 5V13" strokeWidth="3" />
          <rect x="17" y="23" width="12" height="15" rx="1" fill="var(--wash)" />
          <rect x="36" y="34" width="12" height="20" rx="1" fill="var(--shade)" />
          <rect x="56" y="24" width="12" height="19" rx="1" fill="var(--wash)" />
          <rect x={74 - 12 * t} y="36" width="12" height="18" rx="1" fill="var(--signal)" />
          <path d={`M${80 - 12 * t} 40v5m0 4v1`} stroke="white" strokeWidth="2.5" />
        </>
      );
    case "book":
    case "highlight":
      return <OpenBook t={t} highlight={kind === "highlight"} />;
    case "newspaper":
      return (
        <>
          <path d="M12 12H94V53Q94 60 87 60H18Q12 60 12 54Z" fill="var(--shade)" />
          <path d="M12 6H83V54Q83 60 89 60H19Q12 60 12 54Z" />
          <path d="M19 14H76M19 20H76" strokeWidth="3" />
          <rect x="20" y="27" width="22" height="16" fill="var(--wash)" />
          <path d="M20 42L27 33L32 38L37 34L42 43Z" fill="var(--shade)" />
          <path d="M48 28H75M48 35H75M48 42H75M20 50H68" fill="none" stroke="var(--thin)" />
          <Stroke d="M48 28H75M48 35H75M48 42H75M20 50H68" t={t} />
        </>
      );
    case "wave":
      return (
        <Screen>
          <rect x="38" y="13" width={26 * t} height="32" stroke="none" fill="var(--wash)" />
          {[5, 8, 12, 4, 7, 10, 14, 9, 6, 9, 4, 11, 7, 3].map((h, i) => (
            <path
              key={i}
              d={`M${24 + 4 * i} ${29 - h}v${h * 2}`}
              stroke={i > 3 && i < 10 ? "var(--signal)" : "var(--ink-art)"}
              strokeWidth="2.6"
            />
          ))}
          <path d={`M${38 + 26 * t} 12V46`} strokeWidth="2.5" />
        </Screen>
      );
    case "record":
      return (
        <>
          <circle cx="46" cy="34" r="28" fill="var(--ink-art)" />
          <g transform={`rotate(${360 * t} 46 34)`}>
            <path
              d="M24 34A22 22 0 0 1 46 12M68 34A22 22 0 0 1 46 56M29 34A17 17 0 0 1 46 17M63 34A17 17 0 0 1 46 51"
              stroke="var(--shade)"
              fill="none"
            />
            <circle cx="46" cy="34" r="11" fill="var(--wash)" />
            <circle cx="46" cy="34" r="3" fill="var(--signal)" />
          </g>
          <path d="M76 38V10L91 6V14L76 18" fill="var(--signal)" strokeWidth="2.5" />
          <ellipse cx="70" cy="38" rx="7" ry="5" fill="var(--signal)" />
        </>
      );
    case "intervals":
      return (
        <>
          <rect x="10" y="8" width="84" height="52" rx="3" />
          <path
            d="M18 13V54M35 13V54M52 13V54M69 13V54M86 13V54"
            stroke="var(--thin)"
            strokeDasharray="2 4"
          />
          <rect x="18" y="16" width="41" height="9" rx="1" fill="var(--shade)" />
          <rect x="45" y="29" width="27" height="9" rx="1" fill="var(--wash)" />
          <rect x="18" y="44" width={54 * t} height="9" rx="1" fill="var(--signal)" />
        </>
      );
    case "certificate":
      return (
        <>
          <rect x="11" y="9" width="80" height="47" rx="2" fill="var(--shade)" />
          <rect x="16" y="14" width="70" height="37" />
          <path d="M31 22H70M25 30H75M25 36H55" fill="none" stroke="var(--thin)" strokeWidth="2.5" />
          <path d="M60 48L55 63L65 59L72 64L77 48Z" fill="var(--wash)" />
          <Check x={69} y={43} t={t} />
          <Stroke d="M25 45Q36 32 33 46L41 41L44 45H49" t={t} />
        </>
      );
  }
}
