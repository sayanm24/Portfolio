# Project brief: Sayan Mahata portfolio

Next.js 16 (App Router) + Tailwind v4 + GSAP. Content lives in `/data`; nothing is fabricated (see README checklist).

## Status (2026-12-15)
- Icons: Lucide removed. All UI icons come from `components/ui/icons.tsx` (Phosphor Light via `react-icons/pi`). Brand logos stay in `TechIcon.tsx` (Simple Icons).
- Side rail (`SectionRail.tsx`): animated Phosphor icons per section (active bobs, hover pops; keyframes at end of globals.css). Creative Development card uses the atom icon.
- About intro (`components/about/AboutIntro.tsx`, all widths, off under reduced motion): sticky section inside `[data-about-track]` (NOT a GSAP pin — a transformed pin breaks the sticky portrait column). Morse "ABOUT ME" (thin flat blood-red bars, #8a0b0b → 15% darker at bottom) decodes → parks top-left → portrait + 10 red icon chips orbit in 3D (gsap.ticker) → settle into layout → text returns. `lib/scrollFreeze.ts` freezes WaveBackground scroll during the hold.
- Display headings: leading 1.02, red ::selection. Anton is now `next/font/local` (`app/fonts/Anton-Regular-latin.woff2`) with ascent-override 90.5% / descent-override 5.5% so the selection box is 0.96em (glyph positions unchanged: ascent−descent kept at 0.85em). Only affects Anton text with `line-height: normal` (none found).
- Projects stacking scroll works on mobile too (sticky rows, `ignoreMobileResize`, blur only on fine pointers).
- Mobile/touch pass done: tap highlight off, custom CSS hover only on `(hover: hover)`, Skills grid fixed at 320px, mobile-menu buttons wrap, FitText re-fits after font load.
- tsc + eslint pass. Checked with headless Chrome at 320/360/375/768/1536 px.
- Background (`WaveBackground.tsx`): 3D silk ribbons + dust on a 2D canvas with a hand-rolled perspective camera; page scroll orbits/dollies the camera. A "filament network" variant was tried and reverted at the user's request.
- Display-text clipping fixed: `text-paper` (background-clip:text) letters/words get equal padding + negative margin so Anton's round overshoot isn't cut (Hero, SectionHeading, Contact, Footer). Hero word cap retuned to `100svh*1.32` / `*1.14` (short screens) so it stays at its old size and clear of the name.

- Landing intro (desktop ≥1280px, motion allowed): `components/intro/IntroOverlay.tsx` canvas over the pinned hero (`.intro-pin` in page.tsx), state in `lib/intro.ts`; registered as a `scrollFreeze` range so the background camera holds. Order: morse HELLO → MYSELF / SAYAN MAHATA → pen trace (no label) → black silhouette → MYSELF shatters → columns leave + ribbons → **name settles into the hero first** → disc → silhouette fades (no scan line) to the photo. Canvas uses the overlay's clientWidth (not innerWidth, which includes the scrollbar and shifted the silhouette). Silhouette dilated ~2px and re-measured every frame. Typewriter sound on by default (unlocked at the first click or key press; wheel can't unlock audio).
- Portrait block hover (`components/ui/PixelHover.tsx`, Hero 8px tiles / 70px brush, About 7px / 55px): pixel brush (user chose this look over a Minecraft-cube version): only tiles under the cursor (soft radius) become small stitched pixel-art tiles (rounded embossed face, thin grid lines, posterised colour, device-px snapped), melting back with a short trail. Window pointer events (overlapping layers don't block it); finger-drag on touch; off only while the landing intro's scroll range plays (`html[data-intro]` stays set all visit on desktop). Key-strike sound when tiles arrive: `lib/typeSound.ts` cuts onsets out of `public/sounds/typewriter.mp3` (2.5 MB, from the user's Downloads), loads only after the first click/tap/key (browsers block audio before a gesture).

- Studio section (2026-12-16): illustrated SVG scene replaced by the user's video `public/videos/studio.mp4` (re-encoded 1080p30, 1.6 MB, poster `studio-poster.jpg`). Chapter buttons Eutopia 0s / Healix 8.2s / Portfolio 16.2s / My Study 24.2s seek the video; 1% Challenge removed. Old `SceneBackground/SceneForeground/CharacterLayer/MonitorScreens.tsx` now unused.
- Intro morse sound: `public/sounds/typewriter-keys.mp3` = 12 hits cut from the user's typewriter.mp3 (10 light + 2 heavy, one per 0.5 s slot, trimmed to onset at runtime). HELLO strikes are scheduled on the audio clock for the frame each bar paints (latency-compensated); MYSELF plays on scroll. `key-1..6.mp3` now unused.

## Next
- Real-browser check of the intro after the scrollbar fix (silhouette vs photo edge).
- Real-phone check of the mobile menu, Showcase, Projects stacking and the About intro (pacing: hold = 2.75 viewport heights).
- Open content TODOs in README (links, resume PDF, screenshots).
