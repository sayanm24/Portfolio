/**
 * Layer 1 (furthest back): wall, window + outdoor scene, curtains, wall art,
 * shelf, floor plant, monitor housing. Shares the 1600×1000 coordinate
 * system with SceneForeground and the HTML monitor overlay.
 */
export function SceneBackground() {
  return (
    <svg
      viewBox="0 0 1600 1000"
      className="absolute inset-0 h-full w-full"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="ws-wall" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#E7D8BF" />
          <stop offset="1" stopColor="#C9B191" />
        </linearGradient>
        <linearGradient id="ws-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#97C0BE" />
          <stop offset="0.55" stopColor="#E6D7B4" />
          <stop offset="1" stopColor="#F5CF98" />
        </linearGradient>
        <linearGradient id="ws-beam" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFF4D8" stopOpacity="0.75" />
          <stop offset="1" stopColor="#FFF4D8" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="ws-sunglow">
          <stop offset="0" stopColor="#FFF6D8" />
          <stop offset="1" stopColor="#FFF6D8" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="ws-screenglow">
          <stop offset="0" stopColor="#FFE9C4" stopOpacity="0.55" />
          <stop offset="1" stopColor="#FFE9C4" stopOpacity="0" />
        </radialGradient>
        <clipPath id="ws-glass">
          <rect x="125" y="125" width="310" height="350" />
        </clipPath>
      </defs>

      {/* Wall */}
      <rect width="1600" height="1000" fill="url(#ws-wall)" />
      <g opacity="0.16" stroke="#A88D6A" strokeWidth="2">
        {Array.from({ length: 20 }, (_, i) => (
          <line key={i} x1={40 + i * 80} y1="0" x2={40 + i * 80} y2="700" />
        ))}
      </g>

      {/* Sunbeam falling across the wall */}
      <polygon className="a-sun" points="300,140 440,140 1180,700 760,700" fill="url(#ws-beam)" />

      {/* Window */}
      <rect x="110" y="110" width="340" height="380" rx="6" fill="#5B3D2A" />
      <g clipPath="url(#ws-glass)">
        <rect x="125" y="125" width="310" height="350" fill="url(#ws-sky)" />
        <circle className="a-sun" cx="360" cy="215" r="90" fill="url(#ws-sunglow)" />
        <circle cx="360" cy="215" r="28" fill="#FFF0C8" />
        <g className="a-cloud">
          <ellipse cx="200" cy="180" rx="44" ry="13" fill="#FFFFFF" opacity="0.75" />
          <ellipse cx="226" cy="171" rx="27" ry="12" fill="#FFFFFF" opacity="0.85" />
        </g>
        <g className="a-cloud-2">
          <ellipse cx="150" cy="245" rx="36" ry="9" fill="#FFFFFF" opacity="0.6" />
          <ellipse cx="170" cy="239" rx="20" ry="8" fill="#FFFFFF" opacity="0.6" />
        </g>
        <path d="M125 400 C200 340 260 360 320 330 C370 310 410 340 435 330 L435 475 L125 475Z" fill="#88A67D" />
        <path d="M125 432 C190 402 250 422 300 402 C350 386 400 410 435 396 L435 475 L125 475Z" fill="#5F8661" />
        <rect x="180" y="378" width="8" height="54" fill="#4B3A2A" />
        <circle cx="184" cy="368" r="26" fill="#4E7552" />
        <circle cx="168" cy="384" r="18" fill="#58805A" />
        <circle cx="202" cy="382" r="18" fill="#466B4A" />
        {/* Birds */}
        <g className="a-bird">
          <g transform="translate(150 205)">
            <path className="a-flap" d="M0 0 q6 -7 12 0 q6 -7 12 0" stroke="#3A2A20" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          </g>
        </g>
        <g className="a-bird-2">
          <g transform="translate(120 250) scale(0.75)">
            <path className="a-flap" d="M0 0 q6 -7 12 0 q6 -7 12 0" stroke="#3A2A20" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          </g>
        </g>
      </g>
      <rect x="277" y="125" width="6" height="350" fill="#5B3D2A" />
      <rect x="125" y="296" width="310" height="6" fill="#5B3D2A" />
      <rect x="95" y="486" width="370" height="16" rx="3" fill="#6B4A33" />

      {/* Curtains */}
      <line x1="66" y1="98" x2="494" y2="98" stroke="#3A2A20" strokeWidth="6" strokeLinecap="round" />
      <g className="a-curtain-l">
        <path d="M72 100 L170 100 C160 220 175 330 150 420 C140 470 150 520 156 540 L80 545 C86 430 66 300 72 100Z" fill="#B65A2E" />
        <path d="M100 110 C104 250 92 400 104 540 M128 108 C136 250 120 400 130 540" stroke="#8E4220" strokeWidth="3" fill="none" opacity="0.6" />
      </g>
      <g className="a-curtain-r">
        <path d="M488 100 L390 100 C400 220 385 330 410 420 C420 470 410 520 404 540 L480 545 C474 430 494 300 488 100Z" fill="#B65A2E" />
        <path d="M460 110 C456 250 468 400 456 540 M432 108 C424 250 440 400 430 540" stroke="#8E4220" strokeWidth="3" fill="none" opacity="0.6" />
      </g>

      {/* Centre artwork: botanical poster */}
      <rect x="596" y="46" width="388" height="220" fill="#2E2622" />
      <rect x="608" y="58" width="364" height="196" fill="#EBDDC5" />
      <path d="M650 232 C640 150 700 90 760 80 C770 150 720 210 650 232Z" fill="#C0602E" />
      <path d="M652 230 C690 180 720 140 758 84" stroke="#8E4220" strokeWidth="3" fill="none" />
      <path d="M770 242 C760 170 820 110 880 100 C885 170 840 225 770 242Z" fill="#3F5E47" />
      <path d="M772 240 C810 190 840 150 878 104" stroke="#2C4434" strokeWidth="3" fill="none" />
      <path d="M860 246 C880 190 930 170 962 168 C950 215 910 240 860 246Z" fill="#D9A55A" />
      <circle cx="720" cy="120" r="7" fill="#A7352D" />
      <circle cx="736" cy="108" r="6" fill="#A7352D" />
      <circle cx="730" cy="134" r="5" fill="#A7352D" />
      <path d="M900 84 q8 -8 16 0 q8 -8 16 0" stroke="#2E2622" strokeWidth="2.5" fill="none" />

      {/* Pinned sketches */}
      <g transform="rotate(-3 1195 170)">
        <rect x="1110" y="70" width="170" height="200" fill="#F7EFE1" />
        <circle cx="1195" cy="150" r="32" fill="none" stroke="#6B4A33" strokeWidth="3" />
        <path d="M1163 140 l8 -24 l10 14 l8 -22 l10 18 l10 -16 l6 22 l10 -8" fill="none" stroke="#6B4A33" strokeWidth="3" strokeLinejoin="round" />
        <circle cx="1184" cy="152" r="3" fill="#6B4A33" />
        <circle cx="1206" cy="152" r="3" fill="#6B4A33" />
        <path d="M1186 166 q9 6 18 0" stroke="#6B4A33" strokeWidth="2.5" fill="none" />
        <path d="M1160 250 C1170 200 1220 200 1230 250" stroke="#C0602E" strokeWidth="3" fill="none" />
        <circle cx="1195" cy="78" r="5" fill="#A7352D" />
      </g>
      <g transform="rotate(4 1400 165)">
        <rect x="1305" y="90" width="190" height="150" fill="#F2E6D4" />
        <rect x="1320" y="104" width="160" height="16" fill="#D9C7AB" />
        <rect x="1320" y="128" width="72" height="56" fill="#E5B48A" />
        <rect x="1400" y="128" width="80" height="10" fill="#D9C7AB" />
        <rect x="1400" y="144" width="62" height="10" fill="#D9C7AB" />
        <rect x="1400" y="160" width="70" height="10" fill="#D9C7AB" />
        <rect x="1320" y="196" width="160" height="30" rx="4" fill="#3F5E47" opacity="0.8" />
        <circle cx="1400" cy="96" r="5" fill="#3F5E47" />
      </g>
      <rect x="1300" y="262" width="56" height="56" fill="#E9B44C" transform="rotate(-6 1328 290)" />
      <path d="M1310 282 h34 M1310 294 h26" stroke="#8C6A2C" strokeWidth="2.5" transform="rotate(-6 1328 290)" />
      <rect x="1370" y="270" width="56" height="56" fill="#E58A5A" transform="rotate(5 1398 298)" />
      <path d="M1380 290 h34 M1380 302 h22" stroke="#8E4220" strokeWidth="2.5" transform="rotate(5 1398 298)" />

      {/* Shelf */}
      <rect x="1170" y="440" width="380" height="12" fill="#6B4A33" />
      <rect x="1200" y="452" width="10" height="26" fill="#5B3D2A" />
      <rect x="1505" y="452" width="10" height="26" fill="#5B3D2A" />
      <rect x="1190" y="372" width="22" height="68" fill="#3F5E47" />
      <rect x="1214" y="362" width="18" height="78" fill="#C0602E" />
      <rect x="1234" y="380" width="24" height="60" fill="#E2C79B" />
      <rect x="1260" y="368" width="16" height="72" fill="#A7352D" />
      <rect x="1278" y="384" width="26" height="56" fill="#2E2622" />
      <rect x="1310" y="378" width="18" height="62" fill="#6B8F71" transform="rotate(12 1319 440)" />
      <path d="M1390 405 L1440 405 L1434 440 L1396 440Z" fill="#C27245" />
      <path d="M1404 405 C1398 385 1404 372 1414 366 C1416 380 1414 395 1412 405Z M1418 405 C1420 386 1428 376 1440 372 C1436 388 1428 398 1424 405Z" fill="#5E8E62" />
      <circle cx="1490" cy="410" r="22" fill="#5F8A8B" />
      <path d="M1476 400 q14 8 28 -2 M1472 414 q18 6 34 0" stroke="#86ADA9" strokeWidth="3" fill="none" />
      <rect x="1486" y="430" width="8" height="10" fill="#3A2A20" />

      {/* Floor plant (behind desk) */}
      <g className="a-sway-slow">
        <path d="M120 760 C90 680 60 620 30 590 C70 610 110 660 132 740Z" fill="#4F7A55" />
        <path d="M128 760 C120 660 130 590 160 540 C168 610 150 690 140 760Z" fill="#3F6647" />
        <path d="M136 760 C170 680 210 630 250 610 C230 660 180 720 148 760Z" fill="#5E8E62" />
        <path d="M124 760 C100 700 70 670 40 660 C70 690 100 730 116 760Z" fill="#6B9A6E" />
        <path d="M140 760 C150 690 190 650 220 640" stroke="#2C4434" strokeWidth="2" fill="none" opacity="0.5" />
      </g>

      {/* Screen glow on the wall */}
      <ellipse cx="810" cy="465" rx="380" ry="240" fill="url(#ws-screenglow)" />

      {/* Monitor housing (screen area 540,308 → 1080,620 is covered by the HTML overlay) */}
      <rect x="790" y="630" width="40" height="72" fill="#3A322D" />
      <path d="M720 702 L900 702 L880 690 L740 690Z" fill="#2E2622" />
      <rect x="520" y="290" width="580" height="350" rx="14" fill="#231D1A" />
      <rect x="540" y="308" width="540" height="312" rx="3" fill="#0E0C0B" />
      <circle cx="810" cy="630" r="3" fill="#A7352D" />
    </svg>
  );
}
