/**
 * The developer at the desk, seen from behind.
 *
 * Built from independent SVG parts so each can animate on its own:
 *   .a-breathe   whole upper body (breathing)
 *   .a-shoulders occasional stretch / shoulder roll
 *   .a-head      looks between monitor and tablet
 *   .a-arm-r     right hand travels tablet ⇄ mouse (.a-scribble while drawing)
 *   .a-type      left hand typing
 *
 * ── Swapping in a Rive character later ──────────────────────────────
 * 1. Export a rig from Rive to /public/animations/character.riv with a
 *    state machine (e.g. "Idle") and a transparent background, framed on
 *    the same 1600×1000 artboard as this scene.
 * 2. `npm i @rive-app/react-canvas`
 * 3. In WorkspaceStage, render <RiveCharacter /> as an absolutely positioned
 *    canvas (inset-0) directly after the foreground SVG, and remove
 *    <CharacterLayer /> from SceneForeground. The desk layering is preserved
 *    because the character sits on top of the desk either way.
 */
export function CharacterLayer() {
  return (
    <g>
      {/* Right forearm: drawn before the torso so the elbow tucks behind it */}
      <g className="a-arm-r">
        <path d="M800 636 C900 650 990 668 1060 684 L1066 702 C990 702 900 692 800 690Z" fill="#33503D" />
        <path d="M1040 680 L1066 684 L1068 702 L1040 701Z" fill="#B8602F" />
        <g className="a-scribble">
          <ellipse cx="1082" cy="692" rx="17" ry="11" fill="#D9A077" />
          <path d="M1086 697 L1110 664" stroke="#2E2622" strokeWidth="4" strokeLinecap="round" />
        </g>
      </g>

      {/* Left forearm on the keyboard */}
      <path d="M730 640 C690 654 646 668 612 682 L606 700 C650 700 700 692 740 686Z" fill="#33503D" />
      <path d="M612 680 L632 676 L634 698 L606 700Z" fill="#B8602F" />
      <g className="a-type">
        <ellipse cx="596" cy="692" rx="16" ry="10" fill="#D9A077" />
      </g>

      {/* Upper body */}
      <g className="a-breathe">
        <g className="a-shoulders">
          <path
            d="M612 1000 C612 880 606 760 628 690 C646 630 690 598 742 588 L822 588 C874 598 920 630 940 690 C960 760 954 880 952 1000Z"
            fill="#3B5C46"
          />
          <path d="M612 1000 C612 880 606 760 628 690 C640 650 662 625 690 610 C668 680 660 820 668 1000Z" fill="#2F4B39" />
          <path d="M782 640 C784 760 780 880 782 1000" stroke="#2F4B39" strokeWidth="3" fill="none" opacity="0.6" />
          <rect x="762" y="536" width="40" height="70" rx="12" fill="#C98E66" />
          {/* Hood */}
          <path d="M700 600 C720 580 840 580 862 600 C870 640 850 690 782 698 C712 690 690 640 700 600Z" fill="#B8602F" />
          <path d="M722 606 C740 596 822 596 842 606 C842 640 826 668 782 672 C738 668 720 640 722 606Z" fill="#8E4520" />

          {/* Head */}
          <g className="a-head">
            <ellipse cx="716" cy="482" rx="11" ry="17" fill="#D39B72" />
            <ellipse cx="848" cy="482" rx="11" ry="17" fill="#D39B72" />
            <ellipse cx="782" cy="468" rx="64" ry="74" fill="#7A3B1C" />
            <path
              d="M718 470 C708 430 716 395 740 380 C735 365 748 352 762 356 C770 340 792 338 802 350 C816 338 838 346 838 362 C856 362 866 382 858 398 C874 420 862 446 852 452 C860 480 852 520 836 532 C820 545 800 548 782 548 C762 548 742 545 728 532 C712 518 708 495 718 470Z"
              fill="#8A4522"
            />
            <path
              d="M748 392 C768 380 790 384 806 396 M770 372 C786 368 806 374 818 386 M740 430 C760 420 790 424 820 436 M732 470 C752 462 790 466 836 476"
              stroke="#AE5E2E"
              strokeWidth="5"
              strokeLinecap="round"
              fill="none"
            />
            <path d="M740 535 L748 556 L758 538 L768 560 L778 540 L790 562 L800 540 L812 556 L822 534Z" fill="#8A4522" />
          </g>
        </g>
      </g>

      {/* Chair back sits between the viewer and the character */}
      <rect x="652" y="880" width="262" height="74" rx="18" fill="#B57A48" />
      <rect x="652" y="880" width="262" height="14" rx="7" fill="#C98C58" />
      <rect x="690" y="954" width="18" height="46" fill="#9A6236" />
      <rect x="858" y="954" width="18" height="46" fill="#9A6236" />
    </g>
  );
}
