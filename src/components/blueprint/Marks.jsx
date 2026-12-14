// The drawings use a 104 × 68 sheet. The same normalized time drives the
// pen, moving objects and signals, including when a reader scrubs backwards.
export function Stroke({ t, ...attrs }) {
  return (
    <path
      pathLength="1"
      strokeDasharray="1 1"
      strokeDashoffset={1 - t}
      fill="none"
      strokeWidth="2.6"
      stroke="var(--signal)"
      {...attrs}
    />
  );
}

export function Check({ x = 67, y = 43, t = 1 }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r="12" fill="#f5fffa" stroke="var(--signal)" strokeWidth="2" />
      <Stroke t={t} d="M-6 0L-2 4L6 -5" strokeWidth="3" />
    </g>
  );
}

export function Platform({ children, tall = false }) {
  return (
    <>
      <path d="M6 40L47 17L98 34L58 59Z" />
      <path d="M6 40L58 59L98 34V40L58 65L6 46Z" fill="var(--wash)" />
      <path d="M58 59V65L98 40V34Z" fill="var(--shade)" />
      {tall && (
        <path
          d="M9 39L47 18L90 33M20 45L58 23M34 50L71 27M47 55L84 32M16 35L66 54M26 30L76 48M36 24L86 41"
          strokeWidth="1"
          fill="none"
          stroke="var(--thin)"
        />
      )}
      {children}
    </>
  );
}

export function Screen({ children }) {
  return (
    <>
      <path d="M45 46H59L61 58L69 60V63H35V60L43 58Z" fill="var(--wash)" />
      <path d="M19 8L23 5H88L91 8V49L87 52H19Z" fill="var(--shade)" />
      <rect x="14" y="8" width="73" height="45" rx="3" fill="var(--wash)" />
      <rect x="18" y="12" width="65" height="34" rx="1" />
      <path d="M48 49H53M36 60H68" />
      {children}
    </>
  );
}

export function Pin({ x = 52, y = 28, t = 1 }) {
  return (
    <g transform={`translate(${x} ${y - 13 * Math.sin(Math.PI * t)})`} strokeWidth="1.8">
      <path d="M0 19Q-12 7-12 0A12 12 0 0 1 12 0Q12 7 0 19Z" fill="var(--signal)" />
      <circle r="5" fill="#faffff" />
    </g>
  );
}

export function Paper({ children, transform }) {
  return (
    <g transform={transform}>
      <path fill="var(--shade)" d="M30 11H66L76 21V62H30Z" />
      <path d="M26 6H62L72 16V58H26Z" />
      <path d="M62 6V16H72" fill="var(--wash)" />
      {children}
    </g>
  );
}
