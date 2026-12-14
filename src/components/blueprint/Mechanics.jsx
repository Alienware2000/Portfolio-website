import { Stroke } from "./Marks";

function Board({ t, sensor }) {
  return (
    <>
      <rect x="20" y="7" width="64" height="55" rx="4" fill="var(--shade)" />
      <rect x="20" y="5" width="64" height="54" rx="4" fill="var(--wash)" />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <g key={i} fill="var(--paper-art)">
          <circle r="2.1" cx="26" cy={11 + i * 7} />
          <circle r="2.1" cx="78" cy={11 + i * 7} />
        </g>
      ))}
      <path
        d="M30 18H36L43 25M30 39H44M30 47H35L43 39M74 18H64L56 26M74 39H65L58 32M74 46H62"
        fill="none"
        stroke="var(--thin)"
      />
      <Stroke t={t} d="M30 32H74" strokeWidth="2" />
      <rect x="40" y="20" width="24" height="24" rx="2" fill="var(--ink-art)" />
      {sensor ? (
        <g transform={`rotate(${22 * (t - 1)} 52 32)`} strokeWidth="2.1">
          <path d="M52 8V32L76 41M52 32L31 46" stroke="var(--signal)" fill="none" />
          <path d="M48 13L52 5L56 13ZM71 44L79 43L74 37ZM35 39L29 47H37Z" fill="var(--signal)" />
          <circle cx="52" cy="32" r="4" />
        </g>
      ) : (
        <>
          <path
            d="M36 24H40M36 32H40M36 40H40M64 24H68M64 32H68M64 40H68M44 16V20M52 16V20M60 16V20M44 44V48M52 44V48M60 44V48"
            fill="none"
            strokeWidth="2.6"
          />
          <rect x="46" y="26" width="12" height="12" rx="1" fill="var(--shade)" />
          <rect x="44" y="51" width="16" height="11" rx="1" />
          <circle cx="67" cy="11" r="3" fill={t > 0.5 ? "var(--signal)" : "var(--paper-art)"} />
        </>
      )}
    </>
  );
}

export default function Mechanics({ kind, t }) {
  const swing = Math.sin(Math.PI * t);
  switch (kind) {
    case "sensor":
    case "chip":
      return <Board t={t} sensor={kind === "sensor"} />;
    case "joint":
      return (
        <>
          <path d="M17 15L42 47H92" strokeDasharray="3 4" stroke="var(--thin)" fill="none" />
          <path d="M11 19L25 10L52 44L38 55Z" fill="var(--shade)" />
          <Stroke d="M71 47A29 29 0 0 0 55 21" t={t} strokeDasharray=".09 .07" strokeWidth="2" />
          <g transform={`rotate(${-55 * t} 44 47)`}>
            <rect x="42" y="41" width="46" height="12" rx="5" fill="var(--wash)" />
            <rect x="73" y="38" width="10" height="18" rx="2" fill="var(--signal)" />
          </g>
          <circle cx="44" cy="47" r="12" />
          <circle cx="44" cy="47" r="5" fill="var(--signal)" />
        </>
      );
    case "key":
      return (
        <>
          <rect x="65" y="7" width="31" height="54" rx="2" fill="var(--wash)" />
          <path d="M70 60V12H91V60M76 37H86" fill="none" />
          <circle cx="83" cy="32" r="3" fill="var(--ink-art)" />
          <g transform={`translate(${3 + 10 * t} ${-5 * swing})`}>
            <path d="M31 29H62V42H55V36H48V42H41V36H31A13 13 0 1 1 31 29Z" fill="var(--shade)" />
            <circle cx="18" cy="33" r="6" />
            <path d="M31 32H57" stroke="var(--signal)" />
          </g>
        </>
      );
    case "gamepad":
      return (
        <g transform={`rotate(${6 * swing} 52 35)`}>
          <path
            d="M42 14Q19 5 14 28L8 51Q9 65 22 59L39 44H65L82 59Q95 65 96 51L90 28Q85 5 62 14Z"
            fill="var(--shade)"
          />
          <path d="M42 11Q19 3 14 25L8 47Q9 61 22 55L39 40H65L82 55Q95 61 96 47L90 25Q85 3 62 11Z" />
          <path d="M22 25H28V19H35V25H41V32H35V38H28V32H22Z" fill="var(--ink-art)" />
          <path d="M46 30H49M54 30H57" strokeWidth="3" />
          <circle cx="79" cy="25" r={5 - 1.8 * swing} fill="var(--signal)" />
          <circle cx="68" cy="32" r="5" fill="var(--wash)" />
        </g>
      );
  }
}
