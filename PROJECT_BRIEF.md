# Project brief: Sayan Mahata portfolio

Next.js 16 (App Router) + Tailwind v4 + GSAP. Content lives in `/data`; nothing is fabricated (see README checklist).

## Status (2026-12-15)
- Icons: Lucide removed. All UI icons come from `components/ui/icons.tsx` (Phosphor Light via `react-icons/pi`). Brand logos stay in `TechIcon.tsx` (Simple Icons).
- Side rail shows section numbers 01–08 instead of icons.
- Mobile/touch pass done: tap highlight off, custom CSS hover only on `(hover: hover)`, Skills grid fixed at 320px, mobile-menu buttons wrap, FitText re-fits after font load.
- tsc + eslint pass. Checked with headless Chrome at 320/360/375/768/1536 px.
- Background (`WaveBackground.tsx`): 3D silk ribbons + dust on a 2D canvas with a hand-rolled perspective camera; page scroll orbits/dollies the camera. A "filament network" variant was tried and reverted at the user's request.
- Display-text clipping fixed: `text-paper` (background-clip:text) letters/words get equal padding + negative margin so Anton's round overshoot isn't cut (Hero, SectionHeading, Contact, Footer). Hero word cap retuned to `100svh*1.32` / `*1.14` (short screens) so it stays at its old size and clear of the name.

## Next
- Real-phone check of the mobile menu and Showcase.
- Open content TODOs in README (links, resume PDF, screenshots).
