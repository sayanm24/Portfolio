# Animations

Drop Rive exports here, e.g. `character.riv`.

The studio character is currently an SVG rig animated with CSS
(`components/workspace/CharacterLayer.tsx`). To replace it with Rive:

1. Build the character on a **1600 × 1000** artboard, matching the scene, with a transparent background
   and an idle state machine (breathing, head turns, hand moving tablet ⇄ mouse, typing).
2. Export to `public/animations/character.riv`.
3. `npm i @rive-app/react-canvas`
4. Create `components/workspace/RiveCharacter.tsx` (client component) that renders
   `useRive({ src: "/animations/character.riv", stateMachines: "Idle", autoplay: true })`
   in an `absolute inset-0` canvas, and pause it when `prefers-reduced-motion` is set.
5. In `SceneForeground.tsx`, remove `<CharacterLayer />`. In `WorkspaceStage.tsx`, render
   `<RiveCharacter />` right after `{foreground}`.
