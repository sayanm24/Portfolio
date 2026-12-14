import { CharacterLayer } from "./CharacterLayer";

const dust = [
  [330, 220, 2.2, 0, 9], [380, 300, 1.6, -2, 11], [420, 260, 2.6, -4, 10], [460, 360, 1.8, -1, 12],
  [500, 300, 2, -6, 9], [360, 420, 1.4, -3, 13], [440, 450, 2.4, -7, 10], [520, 400, 1.6, -5, 12],
  [560, 470, 2, -8, 11], [400, 200, 1.4, -9, 14], [480, 230, 1.8, -2.5, 10], [600, 520, 1.6, -6.5, 12],
  [340, 350, 2.2, -4.5, 11], [540, 560, 1.4, -1.5, 13], [620, 600, 2, -3.5, 10], [300, 280, 1.6, -7.5, 12],
] as const;

/**
 * Layer 3 (front): desk, props, lamp light, character, ambient light and
 * floating dust. Everything here renders above the HTML monitor screen.
 */
export function SceneForeground() {
  return (
    <svg
      viewBox="0 0 1600 1000"
      className="pointer-events-none absolute inset-0 h-full w-full"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="ws-lamp" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFE2A6" stopOpacity="0.9" />
          <stop offset="1" stopColor="#FFE2A6" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="ws-warm" cx="0.18" cy="0.3" r="0.9">
          <stop offset="0" stopColor="#FFD79A" />
          <stop offset="1" stopColor="#FFD79A" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Desk */}
      <rect x="0" y="736" width="1600" height="264" fill="#2A221E" />
      <rect x="40" y="736" width="40" height="264" fill="#D9CCB6" />
      <rect x="1230" y="736" width="330" height="264" fill="#E4D8C4" />
      <path d="M1230 820 H1560 M1230 905 H1560" stroke="#CBBBA2" strokeWidth="3" />
      <rect x="1375" y="772" width="40" height="8" rx="4" fill="#A88D6A" />
      <rect x="1375" y="858" width="40" height="8" rx="4" fill="#A88D6A" />
      <rect x="1375" y="944" width="40" height="8" rx="4" fill="#A88D6A" />
      <rect x="0" y="700" width="1600" height="24" fill="#EEE4D3" />
      <rect x="0" y="724" width="1600" height="12" fill="#D3C3AA" />

      {/* Books + pencil cup */}
      <rect x="130" y="676" width="150" height="24" rx="2" fill="#3F5E47" />
      <rect x="140" y="654" width="130" height="22" rx="2" fill="#C0602E" />
      <rect x="150" y="634" width="115" height="20" rx="2" fill="#E2C79B" />
      <path d="M258 680 H276 M262 658 H268 M256 638 H262" stroke="#F7EFE1" strokeWidth="2" />
      <path d="M312 640 L306 596 M322 640 L326 590 M332 640 L342 600" stroke="#2E2622" strokeWidth="4" strokeLinecap="round" />
      <path d="M306 596 L304 588 M326 590 L326 582" stroke="#E9B44C" strokeWidth="4" strokeLinecap="round" />
      <rect x="300" y="636" width="44" height="64" rx="6" fill="#5F8A8B" />

      {/* Desk lamp */}
      <path className="a-lamp" d="M478 528 L528 518 L650 700 L410 700Z" fill="url(#ws-lamp)" />
      <ellipse cx="430" cy="698" rx="42" ry="8" fill="#2E2622" />
      <path d="M430 694 L392 560 L470 482" stroke="#2E2622" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <circle cx="392" cy="560" r="7" fill="#A7352D" />
      <path d="M455 470 L505 455 L530 520 L470 530Z" fill="#A7352D" />
      <path d="M470 530 L530 520" stroke="#FFE2A6" strokeWidth="4" />

      {/* Keyboard, tablet, mouse */}
      <path d="M560 700 L880 700 L870 686 L572 686Z" fill="#3A322D" />
      <path d="M1000 702 L1170 702 L1150 684 L1018 684Z" fill="#2E2622" />
      <path d="M1016 698 L1156 698 L1142 688 L1028 688Z" fill="#4A4039" />
      <ellipse cx="1190" cy="696" rx="16" ry="8" fill="#F2E6D4" />
      <path d="M1190 688 V694" stroke="#CBBBA2" strokeWidth="2" />

      {/* Coffee + steam */}
      <g fill="none" stroke="#FFF8EC" strokeWidth="4" strokeLinecap="round" opacity="0.9">
        <path className="a-steam" d="M1262 632 c-8 -10 8 -18 0 -30 c-6 -9 4 -16 0 -24" />
        <path className="a-steam" style={{ animationDelay: "-1.2s" }} d="M1274 630 c8 -10 -8 -18 0 -30 c6 -9 -4 -16 0 -24" />
        <path className="a-steam" style={{ animationDelay: "-2.4s" }} d="M1286 632 c-6 -10 6 -18 0 -28" />
      </g>
      <path d="M1294 660 c20 0 20 30 0 30" stroke="#F2E6D4" strokeWidth="7" fill="none" />
      <rect x="1248" y="644" width="48" height="56" rx="8" fill="#F2E6D4" />
      <rect x="1248" y="664" width="48" height="8" fill="#A7352D" />
      <ellipse cx="1272" cy="646" rx="22" ry="5" fill="#5A3A26" />

      {/* Desk plant */}
      <g className="a-sway">
        <path d="M1420 615 C1400 540 1395 480 1405 420 C1425 480 1432 550 1432 615Z" fill="#4F7A55" />
        <path d="M1440 615 C1445 520 1460 460 1480 400 C1482 470 1462 545 1455 615Z" fill="#3F6647" />
        <path d="M1455 615 C1480 560 1510 520 1540 500 C1525 545 1490 590 1468 615Z" fill="#5E8E62" />
        <path d="M1410 615 C1380 570 1355 540 1330 525 C1350 565 1380 600 1400 615Z" fill="#5E8E62" />
        <path d="M1412 560 C1414 520 1410 480 1408 450 M1452 560 C1456 520 1464 480 1474 430" stroke="#9BC29A" strokeWidth="2" fill="none" opacity="0.6" />
      </g>
      <path d="M1385 620 L1495 620 L1482 700 L1398 700Z" fill="#C46A3C" />
      <rect x="1380" y="612" width="120" height="14" rx="3" fill="#D27A48" />

      <CharacterLayer />

      {/* Warm ambient light shifting through the day */}
      <rect className="a-ambient" width="1600" height="1000" fill="url(#ws-warm)" />

      {/* Dust in the sunbeam */}
      <g fill="#FFF6E0">
        {dust.map(([x, y, r, delay, dur], i) => (
          <circle
            key={i}
            className={`a-dust ${i % 2 ? "dust-extra" : ""}`}
            cx={x}
            cy={y}
            r={r}
            style={{ animationDelay: `${delay}s`, animationDuration: `${dur}s` }}
          />
        ))}
      </g>
    </svg>
  );
}
