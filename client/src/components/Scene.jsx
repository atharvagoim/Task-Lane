const ROWS = [118, 164, 210, 256];

// The picture on the sign-in page: a checklist, a calendar, a clock, a plant and a cat keeping an eye on it all.
export default function Scene() {
  return (
    <svg className="scene" viewBox="0 0 520 380" aria-hidden="true">
      <ellipse cx="262" cy="346" rx="220" ry="18" fill="#14171f" opacity="0.2" />

      <g className="scene-float">
        <g transform="rotate(9 412 130)">
          <rect x="352" y="72" width="126" height="122" rx="24" fill="#e6f9ab" />
          <path d="M352 106V96a24 24 0 0 1 24-24h78a24 24 0 0 1 24 24v10z" fill="#14171f" />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <rect key={i} x={368 + (i % 4) * 25} y={i < 4 ? 122 : 152} width="17" height="17" rx="6" fill={i === 5 ? '#3366f6' : '#14171f'} opacity={i === 5 ? 1 : 0.16} />)}
        </g>
      </g>

      <g className="scene-float late">
        <circle cx="92" cy="122" r="46" fill="#fff" />
        <circle cx="92" cy="122" r="35" fill="#14171f" />
        <path d="M92 122V100" stroke="#e6f9ab" strokeWidth="6" strokeLinecap="round" />
        <path className="scene-hand" d="M92 122V96" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
        <circle cx="92" cy="122" r="5" fill="#fff" />
      </g>

      <g transform="rotate(-4 250 200)">
        <rect x="156" y="62" width="196" height="268" rx="30" fill="#fff" />
        <rect x="212" y="46" width="84" height="34" rx="17" fill="#14171f" />
        {ROWS.map((y, i) => (
          <g key={y}>
            <circle cx="192" cy={y} r="14" fill={i < 3 ? '#e6f9ab' : '#eceff5'} />
            {i < 3 && <path className={`scene-tick t${i}`} d={`M186 ${y}l5 5 9-10`} fill="none" stroke="#14171f" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />}
            <rect x="218" y={y - 11} width={[104, 78, 96, 88][i]} height="9" rx="4.5" fill="#14171f" opacity={i < 3 ? 0.3 : 0.8} />
            <rect x="218" y={y + 4} width={[62, 92, 50, 70][i]} height="7" rx="3.5" fill="#a3aebf" opacity="0.6" />
          </g>
        ))}
        <rect x="180" y="288" width="148" height="18" rx="9" fill="#eceff5" />
        <rect className="scene-bar" x="180" y="288" width="111" height="18" rx="9" fill="#3366f6" />
      </g>

      <g className="scene-plant">
        <path d="M92 292C60 280 52 244 58 222c24 8 38 36 36 70z" fill="#8fc46b" />
        <path d="M94 292c32-12 42-44 36-72-26 10-40 38-36 72z" fill="#a9d67f" />
        <path d="M93 292c-10-30-6-62 2-84 12 24 14 56-2 84z" fill="#6fae52" />
      </g>
      <path d="M62 288h64l-8 48a12 12 0 0 1-12 10H82a12 12 0 0 1-12-10z" fill="#f2936f" />
      <rect x="56" y="282" width="76" height="16" rx="8" fill="#f7ad8f" />

      <path className="scene-tail" d="M440 334c40 0 44-42 24-60" fill="none" stroke="#14171f" strokeWidth="14" strokeLinecap="round" />
      <path d="M356 346c0-64 18-92 46-92s46 28 46 92z" fill="#14171f" />
      <path d="M371 226l1-36 24 18zM433 226l-1-36-24 18z" fill="#14171f" strokeLinejoin="round" stroke="#14171f" strokeWidth="6" />
      <circle cx="402" cy="234" r="37" fill="#14171f" />
      <g className="scene-eyes"><circle cx="388" cy="233" r="6" fill="#e6f9ab" /><circle cx="416" cy="233" r="6" fill="#e6f9ab" /></g>
      <path d="M397 244h10l-5 6z" fill="#f2936f" />
      <path d="M402 250c0 6-8 7-10 3M402 250c0 6 8 7 10 3" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
      <path d="M374 264c16 12 40 12 56 0" fill="none" stroke="#e6f9ab" strokeWidth="7" strokeLinecap="round" />
      <ellipse cx="388" cy="343" rx="13" ry="8" fill="#14171f" /><ellipse cx="416" cy="343" rx="13" ry="8" fill="#14171f" />
    </svg>
  );
}
