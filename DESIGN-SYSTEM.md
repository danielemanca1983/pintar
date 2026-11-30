# Pintar design system

## 1. Reference analysis (sample2.webp)

What the reference does, and how Pintar uses it:

| Reference trait | Pintar adaptation |
|---|---|
| White editorial hero, condensed uppercase headline at near full width | "YOUR [capsule] IDEAS. / BROUGHT TO / MOTION." in Anton at `--fs-hero` (11.2vw, max 200px), line-height 0.9 |
| Elongated capsule video preview set inside the first headline line | `.capsule` button inside line one, opens the showreel dialog. On phones it drops to its own full-width band under line one |
| Thin blue hand-drawn lines starting at a small label and looping around the capsule | `.capsule__tail` and `.capsule__ring` (SVG, drawn on load), plus a loop-and-line `.hero__squiggle` trailing off "BROUGHT TO" towards the stats |
| Small mono technical labels in a top row (role, portfolio years, availability) | `.hero__topline`: "AI video production / Independent studio, Leyton E10 / AI-powered. Human-directed." |
| Stats block at the end of the headline (`↘ 350+ PROJECTS`) | `.meta-list` with real facts only: from £50, short-form from 24h, revisions included. No invented numbers |
| "Now editing" thumbnail with timecode | `.now-card`: showreel thumbnail, label and a running decorative timecode |
| Navy selected-work section with "[03] SELECTED WORK" label | Section 02, "MADE / TO MOVE.", white and periwinkle type, asymmetric mixed-ratio grid |
| Electric blue services block with technical grid, big ellipse, numbered nodes, centred headline and pill CTA | Section 03, built 1:1 in spirit: SVG ellipse, 8 nodes placed with the ellipse formula, HTML text, pill "GET A QUOTE". Becomes a vertical timeline below 960px |
| "MY PROCESS. YOUR NEXT CUT." with cinematic image, step label, outlined numbered panels and a connecting line with a loop | Section 05: same headline, sticky media with stage label and timecode, four outlined panels that switch the media, hand-drawn line with a loop |
| Toolkit panel with numbered rows and bars | Section 07 toolkit. The percentage bars are replaced with honest Pre / Prod / Post stage segments (no proficiency scores) |

Not copied: the Kinetix name, logo, copy, statistics and claims.

## 2. Tokens

All tokens live in `assets/css/tokens.css`.

### Colour

| Token | Value | Use |
|---|---|---|
| `--color-white` | `#FFFFFF` | Hero, services, process, pricing, local, blog |
| `--color-background-alt` | `#F1F2F9` | About, FAQ (cool off-white) |
| `--color-primary` | `#0012AB` | Electric ultramarine: orbit and CTA sections, primary buttons, highlighted words |
| `--color-primary-bright` | `#1642D6` | Cobalt: lines, annotations, focus rings, numbering |
| `--color-primary-hover` | `#000D8C` | Primary button hover |
| `--color-periwinkle` | `#8D9BFF` | Highlight type and accents on navy (about 7:1 contrast on `--color-dark`) |
| `--color-dark` | `#0C0E1F` | Midnight navy: type, work, why, footer |
| `--color-dark-surface` | `#17192B` | Industries section |
| `--color-text-secondary` | `#555761` | Body copy on light |
| `--color-text-muted` | `#6B6C76` | Small meta (darkened from the brief's `#72737D` for 4.5:1 contrast) |
| `--color-recording` | `#E53935` | Playback / live dot only |

Rule: blue carries emphasis, navy carries weight, red appears only as a playback indicator.

### Type

| Role | Font | Notes |
|---|---|---|
| Display, section and card headings | Anton 400 | Uppercase, line-height 0.86 to 0.95, never synthetic bold (set `font-weight: 400` on any heading element) |
| Body, navigation, SEO H1 | Inter 400/500/600 | 15 to 17px body, 1.55 to 1.65 line-height |
| Labels, buttons, metadata | IBM Plex Mono 500 | 10 to 12px, uppercase, 0.06 to 0.08em tracking |

Scale tokens: `--fs-hero`, `--fs-display`, `--fs-section`, `--fs-h3`, `--fs-h4`, `--fs-lead`, `--fs-body`, `--fs-label`. All fluid with `clamp()`.

SEO: one visible H1 per page (`.seo-heading`, Inter 600). Creative slogans are `<p>` or styled H2s. Where the brief gives an SEO H2 (services, industries, local), that H2 is styled as the display heading so it is both visible and on-brand.

### Layout

- **Button and field radius:** `--radius-btn: 8px` on every button, and `--radius-field` (the same 8px) on every form field. Focused fields grow a solid `--focus-ring` (2px) border in the same colour as their resting border. Buttons: (`.btn` and variants, filter chips, calculator choices, stepper, video controls, skip link). The hero showreel capsule keeps its pill shape and round icons stay round.
- `--container-max: 1680px`, `--page-gutter: clamp(20px, 5vw, 80px)`, `--grid-gap: clamp(16px, 2vw, 32px)`.
- `.grid`: 4 columns, 8 from 720px, 12 from 1100px. Most sections use their own 12-column grids so compositions stay asymmetric.
- `--section-spacing: clamp(80px, 10vw, 160px)`.
- Breakpoints: 520 (small phone), 600 (phone hero), 720 (tablet), 960 (orbit diagram), 1100 (desktop grid), 1180 (desktop navigation).

### Motion

- `--ease-editorial: cubic-bezier(0.22, 1, 0.36, 1)` for reveals, `--ease-standard` for colour and opacity.
- Hero reveal is pure CSS (works before GSAP loads). Everything below the fold uses GSAP ScrollTrigger with `once: true`.
- Line drawing uses `pathLength="1"` + dash offset. Dashes are cleared after drawing because `vector-effect: non-scaling-stroke` leaves a gap otherwise.
- No scroll hijacking, no pinning, no custom cursor, no loader.
- `prefers-reduced-motion: reduce` disables CSS animations and skips the GSAP reveals in `animations.js` entirely.

## 3. Components

Each block is written to become a WordPress template part or ACF-driven partial in Part 3.

| Component | Class | Notes |
|---|---|---|
| Primary button | `.btn.btn--primary` | Blue, white mono label, 8px radius (`--radius-btn`), diagonal arrow nudges on hover |
| Secondary button | `.btn.btn--secondary` | Navy outline, fills navy on hover |
| Inverse / ghost | `.btn--inverse`, `.btn--ghost-light` | For blue and navy grounds |
| Pill | `.btn--pill` | Orbit "GET A QUOTE" only, as in the reference |
| Editorial link | `.text-link` | `EXPLORE THE WORK ↗`, partial underline that completes on hover |
| Section label | `.section-label` | `[02] SELECTED WORK` |
| Section head | `.section-head` | Label row, side meta, display heading |
| Meta list | `.meta-list` | `↘` prefixed mono facts |
| Media frame | `.media` + `.media--marks` | Crop marks, film grain, top/bottom overlay rows, `.placeholder-tag` |
| Annotation | `.annotation` | Hand-drawn SVG, non-scaling stroke, inherits blue / periwinkle / white by section |
| Orbit | `.orbit`, `.orbit-node` | Node positions set with `--x` / `--y` custom properties from the ellipse formula `x = cx + rx·cos t`, `y = cy + ry·sin t` |
| Process | `[data-process]`, `.process-step` | Buttons with `aria-pressed`, data attributes hold image, alt text and timecode |
| Toolkit row | `.toolkit-row` | Stage segments use `i.is-on` plus visually hidden text |
| Price row | `.price-row` | Oversized Anton price, mono facts |
| Accordion | `[data-accordion]` | Native `<details>`, JS adds height animation |
| Header | `.site-header` | Sticky, hides on scroll down, border once scrolled |
| Dropdown | `[data-dropdown-toggle]` | Click, hover on fine pointers, Arrow/Home/End/Escape keys |
| Mobile menu | `[data-mobile-menu]` | `hidden` + class transition, focus trap, Escape, scroll lock |
| Showreel dialog | `[data-reel-dialog]` | Native `<dialog>`. Set `data-video-src` to a real file and it renders a `<video>` instead of the placeholder |
| Footer | `.site-footer` | Display headline link, four columns, dynamic year |

### Components added in Part 2

| Component | Class / hook | Notes |
|---|---|---|
| Page hero | `.page-hero--white / --dark / --blue` | Breadcrumbs, mono topline, Anton slogan (`.page-hero__slogan`, rises on load), visible SEO H1, foot with lead and actions |
| Breadcrumbs | `nav.breadcrumbs > ol` | Mono, slash-separated, `aria-current="page"` on the last item |
| Video control | `.video-toggle` + `[data-video-toggle]` | Play/Pause on every ambient loop (WCAG 2.2.2). A visitor's pause sticks |
| Video dialog | `[data-video-modal]` → `<dialog data-video-dialog>` | One shared dialog per page. Focus moves to Close, Escape/backdrop/Close all close it, playback stops and the video is removed, focus returns to the trigger |
| Split section | `.split-section` | Two columns, `--flip` swaps sides |
| Notice | `.notice`, `.notice--warning` | Honest-limits and prototype notices |
| Tick list | `.tick-list`, `--two` | Mono "+" bullets with thin rules |
| Fact list | `.fact-list` | Project metadata `dl` |
| Data table | `.table-wrap > .data-table` | Scrolls horizontally on small screens, Anton column headers |
| Steps | `.steps`, `--light` | Four outlined numerals, rules between |
| Filter chips | `.filter-bar`, `.filter-chip[aria-pressed]` | Work and blog filters, live status line |
| Service cards | `.service-cards` | Related services, built by the `relatedServices` block |
| Before / after | `.before-after` | Genuine 16:9 → 9:16 edit, built by the `beforeAfter` block |
| Timeline UI | `.timeline-ui` | Live HTML editing timeline with animated playhead (editing hero) |
| Geometric hero | `.geo` | Rotating orbit SVG and cycling words (motion hero) |
| UI demo | `.ui-demo` | Animated HTML dashboard mock-up (motion page) |
| Kinetic type | `.kinetic` | CSS kinetic typography panel |
| Calculator | `[data-calculator]`, `.choice`, `.stepper`, `.calc-result` | Non-binding estimates from published prices only |
| Form | `.contact-form`, `.field`, `.form-errors`, `.form-result` | Rectangular inputs, thin borders, blue focus ring, error summary with links, inline errors, `aria-invalid` |
| Prose | `.prose`, `.article-figure`, `.callout` | About 70 characters per line, Anton H2s, built TOC, reading progress bar |

## 4. Homepage running order: promise, problem, proof, bridge, ask

The homepage follows the order a visitor's mind uses to decide:

1. **Promise** (hero): the slogan, the H1 "AI Video Production & Editing in Leyton", and one result-first line: *Finished videos for your business, ready to post on Instagram, TikTok and YouTube. From £50, delivered from 24 hours.* The only hero link is "See how it works".
2. **Problem**: "Video editing without the agency price", plus two lines in the visitor's words.
3. **Proof**: one piece only, the genuine before/after edit, with an honest line (Pintar is new, no client logos yet) and **ask #1**.
4. **Bridge**: "How it works", four plain steps from brief to files.
5. **Supporting content** for search and detail: services orbit, work, pricing, the Leyton local section, FAQs, blog.
6. **Ask #2**: the CTA band, with identical button words.

**The ask** is "Get a price for my video" everywhere it appears: the homepage (twice), the CTA band on every page, service and project pages, and the contact form submit. The header uses the short form "Get a price" and stays visible on phones. The build defines it once (`ASK` in `tools/build.mjs`). Do not add competing primary buttons. Secondary routes ("See all services", "Explore all work") use ghost buttons or text links.

**Proof rule:** every claim must be true. Replace the proof only with something real and stronger (a client before/after with permission, a named testimonial, a true count of videos delivered), and keep one piece at a time.

## 5. Page patterns (Part 2)

Every inner page follows the same skeleton so the site feels like one publication:

1. **Hero** in white, navy or blue, with breadcrumbs, a mono topline, a large Anton slogan and a visible descriptive H1 in Inter.
2. **Alternating content sections** with `[NN] LABEL` numbering, thin rules and asymmetric 12-column layouts. Navy or blue blocks break up the white.
3. **Proof**: concept work, the before/after, live HTML demos.
4. **Price and turnaround**, **FAQs** (from `faqs.json`), **related services**.
5. **CTA band** (`cta` partial) and footer.

Each service page has its own signature element so the three never look templated: the editing timeline, the commercials storyboard strip and product hero, and the motion geometric hero, UI demo and kinetic type.

Colour rhythm per page: white or off-white first, navy and ultramarine as full-width breaks, never an all-dark page. The Work index and project heroes are navy by design, as in the reference's selected-work block.

## 6. Accessibility and motion rules (learned in Part 2)

- **Never use `autoAlpha` for reveals.** It sets `visibility: hidden`, which removes links and buttons from the tab order until they scroll in. Reveals use `opacity` only.
- **`[hidden]` must win.** `reset.css` sets `[hidden] { display: none !important; }` because component `display: grid` rules otherwise override the attribute.
- **Skip ScrollTriggers on elements with no layout box** (for example a project hidden by a deep-linked filter). A `once: true` trigger on `display: none` throws inside GSAP.
- Every ambient video has a visible Play/Pause control. Loops never autoplay with reduced motion or Save-Data.
- One visible H1 per page. Slogans are `<p>` elements styled as display type.
- Breadcrumbs, filters (`aria-pressed`), live result counts (`role="status"`), form errors (summary plus inline) are all exposed to assistive technology.
- Focus is always visible (cobalt, or white on dark and blue grounds).

## 7. Rules for new pages

- Add a file in `src/pages/` with front matter, use the partials and blocks, run `node tools/build.mjs`, then `node tools/check-links.mjs`.
- Page-specific CSS goes in `pages.css` under a clearly labelled block. Anything used on two or more page types belongs in `components.css` or `sections.css`.
- Every image that is not final, or is AI-generated, gets a `.placeholder-tag` saying so.
- Copy: British English, first person, no em dashes, no semicolons, no invented numbers, clients or results.
