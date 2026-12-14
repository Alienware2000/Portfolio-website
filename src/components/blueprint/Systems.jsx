import { Check, Paper, Platform, Screen, Stroke } from "./Marks";

function Database({ t }) {
  return (
    <>
      {[43, 29, 15].map((y, i) => (
        <g key={y} transform={`translate(0 ${y - i * 3 * Math.sin(t * Math.PI)})`}>
          <path d="M24 0v10a28 9 0 0 0 56 0V0" fill="var(--wash)" />
          <path d="M25 10v-9l10 5v11Q27 16 25 10" fill="var(--shade)" stroke="none" />
          <ellipse cx="52" rx="28" ry="8" />
          <ellipse cx="52" rx="15" ry="4" stroke="var(--thin)" />
          <path d="M67 11l5-1" stroke={t * 3 > 2 - i ? "var(--signal)" : "var(--thin)"} strokeWidth="3" />
        </g>
      ))}
    </>
  );
}

function Network({ t }) {
  const layers = [
    [15, 34, 53],
    [8, 25, 43, 60],
    [20, 48],
  ];
  return (
    <>
      {layers
        .slice(1)
        .map((layer, i) =>
          layer.map((y, j) =>
            layers[i].map((v, k) => (
              <path
                key={i + "-" + j + "-" + k}
                d={`M ${i * 34 + 18} ${v} l34 ${y - v}`}
                strokeWidth="1.25"
                stroke="var(--line)"
              />
            )),
          ),
        )}
      <Stroke d="M18 34L52 25L86 48" t={t} strokeWidth="3.5" />
      {layers.map((layer, i) =>
        layer.map((y, j) => (
          <circle
            key={i + "-" + j}
            cx={i * 34 + 18}
            cy={y}
            r="5.6"
            fill={j === 1 && t * 2 >= i ? "var(--signal)" : "var(--paper-art)"}
          />
        )),
      )}
    </>
  );
}

function DiagramBot({ t }) {
  const lift = Math.sin(Math.PI * t);
  return (
    <g transform={`translate(0 ${-4 * lift})`}>
      <ellipse cx="51" cy="61" rx="29" ry="3.6" stroke="none" fill="var(--shade)" opacity=".6" />
      <path d="M32 41L72 39L76 55L64 60H33Z" fill="var(--shade)" />
      <rect x="29" y="36" width="40" height="23" rx="3" />
      <path
        d="M38 50L33 53L38 56M44 49L41 56M48 50L53 53L48 56"
        stroke="var(--signal)"
        fill="none"
        strokeWidth="2.3"
      />
      <rect x="18" y="41" width="9" height="16" rx="3" fill="var(--wash)" />
      <rect
        x="74"
        y="40"
        width="10"
        height="16"
        rx="3"
        fill="var(--wash)"
        transform={`rotate(${-42 * lift} 78 41)`}
      />
      <g transform={`rotate(${-6 * lift} 46 26)`}>
        <path d="M51 13V6L42 3L43 7L51 9L60 4L61 7L51 10" fill="var(--signal)" />
        <path d="M23 14L37 10H76L83 15V36L69 43H25Z" fill="var(--shade)" />
        <rect x="18" y="14" width="54" height="30" rx="7" />
        <rect x="22" y="18" width="45" height="22" rx="4" fill="var(--ink-art)" />
        <rect x="75" y="20" width="11" height="13" rx="2" fill="var(--wash)" />
        <path d="M32 24V32M56 24V32" stroke="#ffe988" strokeWidth="4" />
        <path d="M41 34H47" stroke="#aeece6" strokeWidth="2.4" />
      </g>
    </g>
  );
}

export default function Systems({ kind, t }) {
  const pulse = Math.sin(t * Math.PI);
  switch (kind) {
    case "records":
      return <Database t={t} />;
    case "server":
      return (
        <>
          {[40, 26, 12].map((y, i) => (
            <g key={y} transform={`translate(${(i - 1) * 6 * pulse} ${y})`}>
              <path d="M17 5L35 -6H86L68 5Z" />
              <path d="M68 5L86 -6V7L68 18Z" fill="var(--shade)" />
              <rect x="17" y="5" width="51" height="13" fill="var(--wash)" rx="1" />
              <path d="M22 10H45M22 13H37" stroke="var(--line)" />
              <circle cx="59" cy="11.5" r="2.8" fill={t * 3 >= i ? "var(--signal)" : "var(--shade)"} />
            </g>
          ))}
        </>
      );
    case "switchboard":
      return (
        <>
          <path
            d="M7 32H50L66 12H94M50 32L66 54H94"
            stroke="var(--line)"
            strokeWidth="2"
            strokeDasharray="4 4"
            fill="none"
          />
          {[13, 53].map((y) => (
            <g key={y}>
              <rect x="75" y={y - 9} width="22" height="17" rx="2" fill="var(--wash)" />
              <path d={`M80 ${y - 2}h12m-12 4h7`} />
            </g>
          ))}
          <Stroke d="M8 32H50L66 13H75" t={t} />
          <path d="M10 25L24 32L10 39Z" fill="var(--shade)" />
          <circle cx="49" cy="32" r="17" />
          <path
            d="M37 32H61M54 25L61 32L54 39"
            stroke="var(--signal)"
            fill="none"
            strokeWidth="3"
            transform={`rotate(${37 - 74 * t} 49 32)`}
          />
        </>
      );
    case "neural":
      return <Network t={t} />;
    case "chart":
      return (
        <Platform>
          {[0, 1, 2, 3].map((i) => {
            const h = (10 + 8 * i) * (0.26 + 0.74 * t);
            return (
              <g key={i} transform={`translate(${21 + 14 * i} ${37 + i * 4})`}>
                <path d={`M0 0l10 3v-${h}l-10 -3Z`} fill={i === 3 ? "var(--signal)" : "var(--wash)"} />
                <path d={`M10 3l7 -5v-${h}l-7 5Z`} fill="var(--shade)" />
                <path d="M0 0l7 -5l10 3l-7 5Z" transform={`translate(0 ${-h})`} />
              </g>
            );
          })}
          <Stroke t={t} d="M11 22L24 14L37 17L57 4H50M57 4L55 11" strokeWidth="2.1" />
        </Platform>
      );
    case "robot":
      return <DiagramBot t={t} />;
    case "inspect":
    case "browser":
    case "desk":
    case "spreadsheet":
    case "planner":
      return (
        <Screen>
          <path d="M18 19H83M24 15.5h8" stroke="var(--line)" />
          {kind === "inspect" || kind === "browser" ? (
            <>
              <path d="M25 26H45M35 37H52M29 32H61M46 42H69" stroke="var(--line)" strokeWidth="2" />
              <path d="M52 26H72M66 32H75M59 37H71" stroke="var(--thin)" strokeWidth="2" />
              {kind === "inspect" ? (
                <g transform={`translate(${42 + 17 * t} ${27 + 9 * t})`}>
                  <path d="M10 10L25 25" strokeWidth="7" />
                  <circle r="16" fill="#f8fcff" />
                  <Check x={0} y={0} t={t} />
                </g>
              ) : (
                <Stroke t={t} d="M29 42H41M40 26h17" />
              )}
            </>
          ) : kind === "spreadsheet" ? (
            <>
              <path d="M18 26H83V34H18Z" fill="var(--wash)" stroke="none" />
              <path
                d="M28 19V46M50 19V46M67 19V46M18 26H83M18 34H83M18 41H83"
                stroke="var(--line)"
                strokeWidth="1"
              />
              <path d="M32 30H46M54 30H62M70 30H78" stroke="var(--signal)" strokeWidth="2.4" />
              <path d="M48 37L61 43L55 45L59 51L55 53L52 46L48 50Z" transform={`translate(0 ${-8 * t})`} />
            </>
          ) : (
            <>
              <path d="M32 19V46M38 26H58M38 32H53M38 39H56" stroke="var(--line)" />
              <path d="M23 26H27M23 32H27M23 39H27" stroke="var(--shade)" strokeWidth="2.5" />
              {kind === "planner" ? (
                <g>
                  <circle cx="74" cy="37" r="15" />
                  <path d="M74 23V20M70 20H78" strokeWidth="3" />
                  <circle cx="74" cy="37" r="11" fill="var(--wash)" />
                  <path
                    d="M74 37V29"
                    strokeWidth="3"
                    stroke="var(--signal)"
                    transform={`rotate(${t * 285} 74 37)`}
                  />
                </g>
              ) : (
                <Check t={t} x={72} y={39} />
              )}
            </>
          )}
        </Screen>
      );
    case "checklist":
    case "checks":
    case "form":
    case "sheet":
    case "receipt":
      return (
        <Paper>
          <path d="M33 16H52" strokeWidth="3" />
          {kind === "sheet" ? (
            <>
              <path d="M33 23H65V51H33ZM33 30H65M33 37H65M33 44H65M44 23V51M54 23V51" fill="var(--wash)" />
              <path
                d="M35 27H63"
                stroke="var(--signal)"
                strokeWidth="4"
                transform={`translate(0 ${Math.floor(t * 3) * 7})`}
              />
            </>
          ) : kind === "receipt" ? (
            <>
              <path d="M33 25H50M57 25H65M33 32H45M57 32H65M33 39H65" strokeWidth="1.8" />
              <path d="M34 45V52M38 45V52M43 45V52M50 45V52M54 45V52" strokeWidth="2.4" />
              <Check x={72} y={49} t={t} />
            </>
          ) : (
            <>
              {[25, 35, 45].map((y, i) => (
                <g key={i} transform={`translate(33 ${y})`}>
                  <rect width="6" height="6" fill="var(--wash)" />
                  <path d="M11 3H30" stroke="var(--line)" />
                  <Stroke t={Math.max(0, Math.min(1, t * 3 - i))} d="M0 2L3 5L8 -2" strokeWidth="2" />
                </g>
              ))}
              {kind === "checks" ? (
                <Check t={t} x={70} y={46} />
              ) : kind === "form" ? (
                <path
                  d="M58 52L60 44L84 15L90 20L66 49ZM60 44L66 49M80 20L85 25"
                  fill="var(--shade)"
                  transform={`translate(${-10 + 10 * t} ${2 * pulse})`}
                />
              ) : (
                <rect x="36" y="3" width="23" height="7" rx="2" fill="var(--shade)" />
              )}
            </>
          )}
        </Paper>
      );
    case "gauge":
      return (
        <>
          <path d="M14 53A38 38 0 1 1 90 53Z" fill="var(--wash)" />
          <path d="M20 48A32 32 0 0 1 84 48Z" />
          <path
            d="M22 45A30 30 0 0 1 82 45"
            fill="none"
            stroke="var(--line)"
            strokeWidth="7"
            strokeDasharray="2.8 4.55"
          />
          <g transform={`rotate(${-69 + 48 * t} 52 45)`}>
            <path d="M49 46L52 21L55 46Z" fill="var(--signal)" stroke="var(--signal)" />
            <circle cx="52" cy="45" r="5" fill="var(--ink-art)" />
          </g>
          <path d="M21 58H32M72 58H83" strokeWidth="3" />
        </>
      );
  }
}
