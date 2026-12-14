# Sayan Mahata — Portfolio

Editorial, dark, magazine-style portfolio built with **Next.js 16 (App Router) · TypeScript · Tailwind CSS v4 · GSAP + ScrollTrigger · Lucide / React Icons**.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start   # production
```

## Editing your content

All personal content lives in `/data`. Components never hard-code it.

| File | What's inside |
| --- | --- |
| `data/site.ts` | Name, roles, email, **GitHub/LinkedIn URLs (TODO)**, location, hero text, resume path |
| `data/projects.ts` | Projects + full case studies (add a project by appending an object) |
| `data/skills.ts` | Skill groups, honest levels (`Learning`/`Familiar`/`Comfortable`/`Experienced`), spoken languages |
| `data/education.ts` | Education entries |
| `data/experience.ts` | Journey timeline, resume experience, collaboration, testimonials (empty by default) |
| `data/about.ts` | About text, "What I do", interests, blog posts |

Anything with `placeholder: true` shows a visible **"To fill"** tag on the site. Replace the text and delete the flag.

### Before you publish, a checklist

- [ ] `data/site.ts`: real GitHub + LinkedIn URLs (Instagram optional, `""` hides it)
- [ ] `public/resume/Sayan-Mahata-Resume.pdf`: replace the placeholder PDF with your real resume (keep the file name)
- [ ] `data/education.ts`: degree, college, years
- [ ] `data/projects.ts`: review each case study (they're drafts written from the project briefs), fill in **My contribution**, add `links.github` / `links.live`, then set `caseStudyReviewed: true` to remove the "Draft write-up" label
- [ ] `data/projects.ts` → `projectIdeas`: list the project ideas you've thought up but not started. The "ideas" counter is computed from this list plus your projects, and shows a "To fill" tag while the list is empty. The other counters (projects started, technologies used) are computed from `projects` automatically.
- [ ] `data/skills.ts`: adjust every level so it's honest; check the spoken-language levels
- [ ] `data/experience.ts`: add hackathons (e.g. SIH) only with the real event name, date and result; remove placeholders you don't need
- [ ] Set `NEXT_PUBLIC_SITE_URL` to your deployed URL (used for SEO/Open Graph)

### Adding real project screenshots

Put images in `public/images/projects/<slug>/` and list them in the project's `caseStudy.screenshots`.
To use a screenshot as the card thumbnail too, change `thumbnail` to
`{ kind: "image", src: "/images/projects/<slug>/cover.png", alt: "…" }`.
Until then, cards use illustrated previews, and the case study says clearly that they're illustrations.

### Portrait

`public/images/sayan-portrait.png` is a transparent cut-out. A higher-resolution transparent PNG (≈1200px wide) will look sharper on large screens. Update `width`/`height` in `data/site.ts` if the aspect ratio changes.

## Contact form

The form works out of the box. With no backend configured, it opens the visitor's email app with the message pre-filled.
To receive messages directly, create a free form at [Formspree](https://formspree.io) (or any JSON-POST form backend) and add:

```bash
# .env.local
NEXT_PUBLIC_FORM_ENDPOINT=https://formspree.io/f/xxxxxxx
NEXT_PUBLIC_SITE_URL=https://your-domain.com
```

The form includes validation, error states, a success state and a honeypot field (`_gotcha`) for spam.

## The animated studio (signature section)

`components/workspace/` rebuilds the reference illustration as **layered, independently animated parts**, not one flattened image:

- `SceneBackground.tsx`: wall, window with drifting clouds and flying birds, swaying curtains, sunbeam, posters, shelf, floor plant
- `MonitorScreens.tsx`: live React screens (code editor, EUTOPIA, HEALIX, design canvas, The 1% Challenge), auto-rotating with manual controls
- `SceneForeground.tsx`: desk, lamp flicker, steaming coffee, swaying plant, warm ambient light, dust in the sunbeam
- `CharacterLayer.tsx`: the developer, with breathing, head turns, a hand moving between tablet and mouse, typing and shoulder stretches

All motion is CSS keyframes on SVG groups. It pauses when off-screen or when the Pause button is pressed, and it is fully static for `prefers-reduced-motion`.

**Upgrading the character to Rive:** see the instructions at the top of `CharacterLayer.tsx` and `public/animations/README.md`.

## Motion & accessibility

- Page motion is centralised in `components/layout/MotionProvider.tsx` (GSAP + ScrollTrigger) and driven by data attributes (`data-reveal`, `data-words`, `data-reveal-img`, `data-timeline-line`, `data-parallax`).
- Content is never hidden when JavaScript fails: the hero has a CSS fallback, and scroll reveals only hide elements once GSAP is running.
- Skip link, semantic landmarks, one `h1`, labelled sections, keyboard-accessible menu and dialog (focus trap / Esc / focus return), visible focus rings, AA-contrast text colours, reduced-motion support.

## SEO

Metadata + Open Graph/Twitter cards in `app/layout.tsx`, generated OG image (`app/opengraph-image.tsx`), `icon.svg` favicon, `robots.txt`, `sitemap.xml`, and `ProfilePage`/`Person` JSON-LD on the home page.

## Deploying

Works on Vercel with zero config (`vercel` or import the repo). The home page is fully static.
