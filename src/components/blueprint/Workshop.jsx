import { Stroke } from "./Marks";

function Globe({ t }) {
  return (
    <>
      <circle cx="51" cy="34" r="29" fill="var(--wash)" />
      <g fill="none" stroke="var(--thin)" strokeWidth="1.3">
        <ellipse cx="51" cy="34" rx={5 + 13 * t} ry="29" />
        <path d="M22 34H80M27 18Q51 28 75 18M27 50Q51 40 75 50M51 5V63" />
      </g>
      <g fill="var(--shade)" strokeWidth="1.4">
        <path d="M28 17L36 12L43 13L48 21L42 25L40 31L33 27Z M36 32L51 37L47 45L44 53L40 49L39 41L34 37Z" />
        <path d="M57 13L65 11L73 19L70 24L62 25L58 20L54 19Z M58 27L68 28L73 35L65 43L62 48L58 36L53 32Z" />
      </g>
      <Stroke t={t} d="M41 37Q45 10 66 25" strokeWidth="2.4" />
      <circle cx="41" cy="37" r="3.3" fill="var(--signal)" />
      <g transform={`translate(66 ${27 - 6 * Math.sin(t * Math.PI)})`}>
        <path d="M0 0Q-10-9-10-15A10 10 0 1 1 10-15Q10-8 0 0Z" fill="var(--signal)" />
        <circle cy="-15" r="4.5" />
      </g>
    </>
  );
}

function Person({ x, y, main = false }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-15 15V9Q-15-2 0-2Q15-2 15 9V15Z" fill={main ? "var(--signal)" : "var(--wash)"} />
      <circle cy="-10" r="9" />
      <path d="M-8-13Q-4-23 5-17L9-11L3-13L0-16Q-3-12-8-13Z" fill="var(--shade)" />
    </g>
  );
}

function Bottle({ x, y, k, t }) {
  const pop = 4 * Math.sin(Math.PI * t);
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <path d="M-6 10V17Q-14 19-14 27V54Q-14 58-10 58H10Q14 58 14 54V27Q14 18 6 17V10Z" fill="var(--wash)" />
      <rect x="-14" y="28" width="28" height="21" />
      <path d="M-9 4H9V14H-9Z" fill="var(--shade)" transform={`translate(0 ${-pop})`} />
      <path d="M0 44Q-8 43-4 37L0 32L5 38Q7 43 0 44Z" fill="var(--signal)" />
    </g>
  );
}

function Brick({ x, y }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0 0L20-10L40 0L20 10Z" />
      <path d="M0 0L20 10V27L0 17Z" fill="var(--wash)" />
      <path d="M40 0L20 10V27L40 17Z" fill="var(--shade)" />
    </g>
  );
}

function Tower({ x, y }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-10 0V-31H-13V-43H-7V-37H-3V-43H3V-37H7V-43H13V-31H10V0Z" fill="var(--wash)" />
      <path d="M5-30H10V0H5Z" fill="var(--shade)" stroke="none" />
      <path d="M0-24v7M-11-31H11" strokeWidth="2.4" />
    </g>
  );
}

export default function Workshop({ kind, t }) {
  const swing = Math.sin(Math.PI * t);
  switch (kind) {
    case "globe":
      return <Globe t={t} />;
    case "glasses":
      return (
        <>
          <path d="M10 27L26 11H42L44 15L29 16L21 29M94 27L78 11H62L60 15L75 16L83 29" fill="var(--shade)" />
          <path
            d="M9 27Q23 19 47 24H57Q81 19 95 27V35H92Q90 55 74 55Q58 55 56 35Q52 30 48 35Q46 55 30 55Q14 55 12 35H9Z"
            fill="var(--ink-art)"
          />
          <path
            d="M17 30Q30 25 43 30Q43 50 30 50Q17 50 17 30M61 30Q74 25 87 30Q87 50 74 50Q61 50 61 30"
            fill="var(--wash)"
          />
          <path d="M22 37L29 30M26 40L31 35" fill="none" stroke="var(--thin)" />
          <circle cx="51.5" cy="28" r="2.5" stroke="none" />
          <g transform={`translate(${-4 + 8 * t} 0)`} stroke="var(--signal)" strokeWidth="2.2" fill="none">
            <path d="M68 36V32H72M76 32H80V36M68 40V44H72M76 44H80V40" />
          </g>
        </>
      );
    case "people":
      return (
        <>
          <path d="M26 31Q52-1 78 31" fill="none" stroke="var(--thin)" strokeDasharray="2 4" />
          <Person x={24} y={31} />
          <Person x={80} y={31} />
          <Person main x={52} y={46 - 6 * swing} />
        </>
      );
    case "graph":
      return (
        <>
          <path
            d="M20 16L49 33L15 47L20 16M49 33L72 11L87 39L69 57L49 33L87 39M15 47L39 58L49 33"
            fill="none"
            stroke="var(--thin)"
          />
          <Stroke t={t} d="M15 47L49 33L72 11L87 39" strokeWidth="3.3" />
          {[
            [20, 16],
            [49, 33],
            [15, 47],
            [72, 11],
            [87, 39],
            [69, 57],
            [39, 58],
          ].map(([x, y], i) => (
            <circle
              key={x}
              cx={x}
              cy={y}
              r={i === 1 ? 9 : i === 4 ? 5 + 3 * swing : 5.4}
              fill={[1, 4].includes(i) ? "var(--signal)" : "var(--wash)"}
            />
          ))}
        </>
      );
    case "bottles":
      return (
        <>
          <path d="M12 62H92M87 10H94M91 10V59M87 59H94" fill="none" stroke="var(--thin)" />
          <Bottle x={32} y={18} k={0.74} t={1} />
          <Bottle x={66} y={4} k={1} t={t} />
          <Stroke t={t} d="M91 57V11" />
        </>
      );
    case "weave":
      return (
        <>
          <path d="M10 12H94V56H10Z" fill="var(--wash)" />
          {Array.from({ length: 11 }, (_, i) => (
            <path key={i} d={`M${12 + 8 * i} 6v6m0 44v6`} stroke="var(--thin)" />
          ))}
          <path d="M10 17H94M10 51H94" strokeWidth="3.5" fill="none" />
          {[24, 52, 80].map((x, i) => (
            <g key={x} transform={`translate(${x} 34)`}>
              <path d="M-14 0L0-14L14 0L0 14Z" fill="var(--shade)" />
              <path d="M-7 0L0-7L7 0L0 7Z" fill={t * 3 > i ? "var(--signal)" : "var(--paper-art)"} />
            </g>
          ))}
          <Stroke t={t} d="M10 34L24 20L52 48L80 20L94 34" />
        </>
      );
    case "castle":
      return (
        <>
          <path d="M9 60H95M18 64H42M58 64H86" fill="none" stroke="var(--thin)" />
          <path d="M52 34V5L71 11L52 17" fill="var(--signal)" />
          <g transform={`translate(0 ${-5 * swing})`}>
            <path d="M32 59V29H39V34H45V29H58V34H64V29H72V59Z" />
            <path d="M44 59V48A8 8 0 0 1 60 48V59Z" fill="var(--shade)" />
            <path d="M50 43V58M55 43V58" />
          </g>
          <Tower x={22} y={59} />
          <Tower x={82} y={59} />
        </>
      );
    case "blocks":
      return (
        <>
          <Brick x={32} y={19} />
          <Brick x={52} y={29} />
          <Brick x={12} y={29} />
          <Brick x={32} y={38} />
          <g transform={`translate(0 ${-6 * swing})`}>
            <Brick x={32} y={21} />
            <Stroke t={t} d="M41 21L52 27L64 21" />
          </g>
        </>
      );
    case "ladder":
      return (
        <>
          <path d="M9 6H72V56H9Z" fill="var(--wash)" />
          <path
            d="M9 16H72M9 26H72M9 36H72M9 46H72M23 6V16M13 16V26M23 26V36M13 36V46M23 46V56M52 6V16M42 16V26M52 26V36M42 36V46M52 46V56"
            fill="none"
            stroke="var(--thin)"
          />
          <g transform={`translate(${9 - 9 * t} 0)`} strokeWidth="3">
            <path d="M43 11L29 62M60 11L46 62" />
            {[0, 1, 2, 3, 4].map((i) => (
              <path key={i} d={`M${41 - 2.55 * i} ${18 + i * 9}h17`} stroke="var(--signal)" />
            ))}
          </g>
          <path d="M72 13H86V25M79 25H93L96 33V47H76V33Z" fill="var(--shade)" />
          <rect x="80" y="33" width="12" height="11" rx="2" fill="var(--paper-art)" />
        </>
      );
  }
}
