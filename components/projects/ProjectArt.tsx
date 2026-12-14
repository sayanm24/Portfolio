/**
 * Illustrated project previews used until real screenshots are added.
 * They are stylised artwork, not screenshots, and are labelled as such.
 */
export function ProjectArt({ art, className = "" }: { art: "eutopia" | "healix" | "one-percent"; className?: string }) {
  const display = { fontFamily: "var(--font-anton), Impact, sans-serif" };
  if (art === "eutopia") {
    return (
      <svg viewBox="0 0 800 500" className={className} role="img" aria-label="Illustrated preview of the EUTOPIA interface" preserveAspectRatio="xMidYMid slice">
        <defs>
          <radialGradient id="pa-eu-glow" cx="0.7" cy="0.2" r="0.8">
            <stop offset="0" stopColor="#d0743c" stopOpacity="0.55" />
            <stop offset="1" stopColor="#d0743c" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="800" height="500" fill="#1b1411" />
        <rect width="800" height="500" fill="url(#pa-eu-glow)" />
        <text x="40" y="470" style={display} fontSize="150" fill="none" stroke="#dcc4a3" strokeOpacity="0.14" strokeWidth="1.5">EUTOPIA</text>
        <g transform="translate(70 70)">
          <rect width="470" height="310" rx="14" fill="#F4EDE3" />
          <rect width="470" height="38" rx="14" fill="#241b17" />
          <rect y="24" width="470" height="14" fill="#241b17" />
          <text x="20" y="26" style={display} fontSize="17" fill="#F2E6D4">EUTOPIA</text>
          {/* search field */}
          <rect x="300" y="11" width="150" height="17" rx="8.5" fill="#5a4a40" />
          <circle cx="312" cy="19.5" r="3.5" fill="none" stroke="#dcc4a3" strokeWidth="1.5" />
          {/* current conditions */}
          <g transform="translate(18 56)">
            <rect width="232" height="236" rx="12" fill="#241b17" />
            <circle cx="70" cy="74" r="44" fill="#d0743c" opacity="0.25" />
            <circle cx="70" cy="74" r="28" fill="#E9B44C" />
            {Array.from({ length: 8 }, (_, i) => (
              <rect key={i} x="68" y="28" width="4" height="10" rx="2" fill="#E9B44C" transform={`rotate(${i * 45} 70 74)`} />
            ))}
            <path d="M96 112 a18 18 0 0 1 34 -6 a14 14 0 0 1 22 14 a12 12 0 0 1 -2 24 h-56 a16 16 0 0 1 2 -32z" fill="#F4EDE3" />
            <text x="22" y="190" style={display} fontSize="52" fill="#F2E6D4">28°</text>
            <rect x="130" y="160" width="80" height="8" rx="4" fill="#dcc4a3" opacity="0.7" />
            <rect x="130" y="176" width="56" height="8" rx="4" fill="#5a4a40" />
            <rect x="22" y="208" width="188" height="6" rx="3" fill="#3a2d26" />
            <rect x="22" y="208" width="120" height="6" rx="3" fill="#d0743c" />
          </g>
          {/* hourly forecast */}
          <g transform="translate(264 56)">
            <rect width="188" height="112" rx="12" fill="#fff" />
            <rect x="14" y="14" width="60" height="7" rx="3.5" fill="#E1D3BF" />
            <path d="M14 78 C40 60 58 52 84 56 S130 82 174 62" fill="none" stroke="#d0743c" strokeWidth="3" strokeLinecap="round" />
            {[0, 1, 2, 3, 4].map((i) => (
              <g key={i}>
                <circle cx={22 + i * 38} cy="40" r="6" fill={i === 3 ? "#5F8A8B" : "#E9B44C"} />
                <rect x={14 + i * 38} y="90" width="16" height="6" rx="3" fill="#E1D3BF" />
              </g>
            ))}
          </g>
          {/* week ahead */}
          <g transform="translate(264 180)">
            <rect width="188" height="112" rx="12" fill="#fff" />
            {[0, 1, 2, 3].map((i) => (
              <g key={i} transform={`translate(14 ${16 + i * 24})`}>
                <rect width="26" height="7" rx="3.5" fill="#E1D3BF" />
                <circle cx="48" cy="3.5" r="5" fill={i === 2 ? "#5F8A8B" : "#E9B44C"} />
                <rect x="64" y="1" width="96" height="5" rx="2.5" fill="#F4EDE3" />
                <rect x={70 + i * 6} y="1" width={64 - i * 10} height="5" rx="2.5" fill="#d0743c" opacity={1 - i * 0.15} />
              </g>
            ))}
          </g>
        </g>
        <g transform="translate(560 150)">
          <rect width="170" height="320" rx="26" fill="#0f0b09" stroke="#3a2d26" strokeWidth="3" />
          <rect x="12" y="14" width="146" height="292" rx="18" fill="#F4EDE3" />
          <rect x="62" y="20" width="46" height="8" rx="4" fill="#0f0b09" />
          <g transform="translate(24 44)">
            <rect width="122" height="120" rx="12" fill="#241b17" />
            <circle cx="40" cy="42" r="18" fill="#E9B44C" />
            <path d="M54 62 a12 12 0 0 1 22 -4 a10 10 0 0 1 16 10 a8 8 0 0 1 -2 16 h-38 a11 11 0 0 1 2 -22z" fill="#F4EDE3" />
            <text x="14" y="108" style={display} fontSize="28" fill="#F2E6D4">28°</text>
          </g>
          {[0, 1].map((i) => (
            <g key={i} transform={`translate(24 ${176 + i * 60})`}>
              <rect width="122" height="50" rx="10" fill="#fff" />
              <circle cx="18" cy="25" r="8" fill={i === 1 ? "#5F8A8B" : "#E9B44C"} />
              <rect x="34" y="16" width="56" height="7" rx="3.5" fill="#E1D3BF" />
              <rect x="34" y="29" width="74" height="6" rx="3" fill="#d0743c" opacity="0.7" />
            </g>
          ))}
        </g>
      </svg>
    );
  }

  if (art === "healix") {
    return (
      <svg viewBox="0 0 800 500" className={className} role="img" aria-label="Illustrated preview of the HEALIX interface" preserveAspectRatio="xMidYMid slice">
        <defs>
          <radialGradient id="pa-he-glow" cx="0.25" cy="0.3" r="0.8">
            <stop offset="0" stopColor="#5fa79a" stopOpacity="0.45" />
            <stop offset="1" stopColor="#5fa79a" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="800" height="500" fill="#0d1715" />
        <rect width="800" height="500" fill="url(#pa-he-glow)" />
        <text x="380" y="470" style={display} fontSize="150" fill="none" stroke="#dcc4a3" strokeOpacity="0.12" strokeWidth="1.5">HEALIX</text>
        <path d="M0 300 H180 L205 240 L232 360 L258 260 L276 300 H800" stroke="#5fa79a" strokeOpacity="0.35" strokeWidth="3" fill="none" />
        <g transform="translate(80 70)">
          <rect width="320" height="340" rx="16" fill="#F3F8F6" />
          <rect x="20" y="22" width="34" height="34" rx="9" fill="#5fa79a" />
          <path d="M37 30 V48 M28 39 H46" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
          <text x="66" y="47" fontFamily="var(--font-inter), sans-serif" fontWeight="700" fontSize="20" fill="#16302B">Lab report</text>
          <rect x="226" y="28" width="76" height="22" rx="11" fill="#DCEBE6" />
          <text x="238" y="44" fontFamily="var(--font-inter), sans-serif" fontWeight="600" fontSize="11" fill="#2f7a6c">Simplified</text>
          {[0, 1, 2, 3, 4].map((i) => (
            <g key={i} transform={`translate(20 ${86 + i * 46})`}>
              <rect width="280" height="36" rx="9" fill="#fff" />
              <circle cx="18" cy="18" r="7" fill={i === 2 ? "#E9B44C" : "#5fa79a"} />
              <rect x="36" y="11" width={[120, 96, 140, 110, 88][i]} height="7" rx="3.5" fill="#BFD6CF" />
              <rect x="36" y="22" width={[70, 110, 60, 90, 120][i]} height="5" rx="2.5" fill="#DCEBE6" />
            </g>
          ))}
        </g>
        <g transform="translate(440 110)" fontFamily="var(--font-inter), sans-serif" fontSize="15">
          <rect x="70" width="220" height="54" rx="18" fill="#16302B" />
          <text x="92" y="33" fill="#fff">What does my report mean?</text>
          <rect y="74" width="270" height="98" rx="18" fill="#F3F8F6" />
          <rect x="22" y="98" width="220" height="9" rx="4.5" fill="#BFD6CF" />
          <rect x="22" y="118" width="190" height="9" rx="4.5" fill="#BFD6CF" />
          <rect x="22" y="138" width="140" height="9" rx="4.5" fill="#BFD6CF" />
          <g transform="translate(0 196)">
            {["EN", "বাংলা", "हिंदी"].map((l, i) => (
              <g key={l} transform={`translate(${i * 86} 0)`}>
                <rect width="76" height="34" rx="17" fill={i === 0 ? "#5fa79a" : "#1d2d2a"} />
                <text x="38" y="22" textAnchor="middle" fill="#fff" fontSize="14">{l}</text>
              </g>
            ))}
          </g>
        </g>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 800 500" className={className} role="img" aria-label="Illustrated preview of The 1% Challenge game world" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="pa-op-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1d1436" />
          <stop offset="0.6" stopColor="#5b3466" />
          <stop offset="1" stopColor="#d97a52" />
        </linearGradient>
      </defs>
      <rect width="800" height="500" fill="url(#pa-op-sky)" />
      {Array.from({ length: 24 }, (_, i) => (
        <circle key={i} cx={(i * 137) % 800} cy={(i * 59) % 220} r={i % 3 ? 1.4 : 2.2} fill="#fff" opacity="0.6" />
      ))}
      <text x="400" y="300" textAnchor="middle" style={display} fontSize="300" fill="#ffffff" fillOpacity="0.08">1%</text>
      {[
        [60, 400, 150],
        [250, 340, 110],
        [400, 280, 90],
        [530, 220, 100],
        [665, 160, 80],
      ].map(([x, y, w], i) => (
        <g key={i}>
          <rect x={x} y={y} width={w} height="22" rx="4" fill="#8f6fd0" />
          <rect x={x} y={y + 22} width={w} height="16" rx="3" fill="#3b2a59" />
          <rect x={x + 6} y={y + 4} width={w - 12} height="4" rx="2" fill="#b9a2ec" />
        </g>
      ))}
      <rect x="290" y="300" width="26" height="40" rx="5" fill="#ffd166" />
      <rect x="296" y="310" width="5" height="6" fill="#1d1436" />
      <rect x="306" y="310" width="5" height="6" fill="#1d1436" />
      <path d="M318 310 q30 -50 80 -40" stroke="#ffd166" strokeDasharray="6 8" strokeWidth="3" fill="none" opacity="0.7" />
      <rect x="700" y="96" width="5" height="64" fill="#fff" />
      <path d="M705 98 h42 l-10 14 l10 14 h-42Z" fill="#e07b6e" />
      <text x="48" y="80" style={display} fontSize="54" fill="#fff">THE 1% CHALLENGE</text>
      <rect x="48" y="98" width="200" height="12" rx="6" fill="#000" fillOpacity="0.3" />
      <rect x="48" y="98" width="76" height="12" rx="6" fill="#ffd166" />
    </svg>
  );
}
