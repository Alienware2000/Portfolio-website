// Shared models on the drawing board and in the architecture diagrams.
export function RoverBody({ transform, spin = 0 }) {
  return (
    <g
      className="rover-model"
      transform={transform}
      stroke="#0e407f"
      strokeLinejoin="round"
      strokeWidth="1.65"
      fill="#f6fcff"
    >
      <ellipse cy="10" rx="36" ry="9" fill="#2662af" stroke="none" opacity=".16" />
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(${20 * s} ${s * -5})`}>
          <ellipse cx="5" cy="-1" rx="8" ry="9" fill="#12427c" />
          <path fill="#a0cee9" d="M-4 9V-9L9 -5V9Z" />
        </g>
      ))}
      <path d="M-30 -11L10 -22L30 -13V-1L-10 10L-30 1Z" fill="#a1c8eb" />
      <path d="M-30 -11L10 -22L30 -13L-10 -2Z" />
      <path d="M-10 -2V10L30 -1V-13Z" fill="#3f77ba" />
      <path d="M-26 5L-5 -1L16 -5M-5 -1v7" fill="none" strokeWidth="3" />
      <path d="M-11 -15V-30H-6V-14Z" />
      <path d="M-19 -31V-38L-3 -42L5 -38V-30L-11 -26Z" />
      <path d="M-19 -38L-11 -34L5 -38M-11 -34V-26M10 -17v-14" fill="none" />
      <path d="M-19 -11L-8 -6L17 -13L7 -17Z" fill="#286ab9" />
      <circle cx="-7" cy="-31" r="1" fill="#00a480" />
      <circle cx="1" cy="-33" r="1" fill="#00a480" />
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(${18 * s - 4} ${7 - s * 5})`}>
          <path fill="#3562a1" d="M-9 -2L-9 -4A9 10 0 0 1 4 -14L10 -11L4 8Z" />
          <ellipse cx="4" cy="-1" rx="9" ry="10" fill="#154480" />
          <circle
            cx="4"
            cy="-1"
            r="6"
            fill="#d9f0ff"
            stroke="#79b8df"
            strokeDasharray="1.4 1.4"
            strokeWidth="2"
          />
          <path d="M-1 -1H9M4 -6V4" transform={`rotate(${spin} 4 -1)`} fill="none" stroke="#4380c6" />
          <circle cx="4" cy="-1" r="2" fill="#4672ac" />
        </g>
      ))}
    </g>
  );
}

export function Quadcopter({ transform = "translate(150 136)", spin = 0 }) {
  return (
    <g transform={transform} stroke="#103f83" fill="#e7f6ff" strokeWidth="1.7">
      <path d="M-74 0H78M0 -74V78" fill="none" strokeDasharray="4 3" opacity=".54" />
      {[45, 135, 225, 315].map((a) => (
        <g key={a} transform={`rotate(${a})`}>
          <path d="M-9 0L-4 -53H4L9 0Z" fill="#3375ae" />
          <circle cy="-55" r="28" fill="#e6f5ff" fillOpacity=".86" />
          <circle cy="-55" r="24" fill="none" stroke="#477fc0" strokeWidth="1" strokeDasharray="3 2" />
          <path
            d="M0 -55Q8 -79 0 -79Q-8 -79 0 -55Q-8 -31 0 -31Q8 -31 0 -55"
            transform={`rotate(${a % 4 === 1 ? 36 + spin : 3 - spin} 0 -55)`}
            fill="#69a1cc"
          />
          <circle cy="-55" r="5" />
        </g>
      ))}
      <path d="M-28 -18H26L32 -12V12L26 18H-28Z" fill="#194f90" />
      <path d="M-12 -22H12L21 -13V13L12 22H-12L-21 13V-13Z" />
      <circle r="15" fill="#d0edff" />
      <circle r="10" fill="#114a91" />
      <circle r="4" fill="#65eaca" />
      <path d="M-4 -34L0 -40L4 -34M-4 33L0 39L4 33" fill="none" />
    </g>
  );
}
