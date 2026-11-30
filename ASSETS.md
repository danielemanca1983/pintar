# Assets

## Supplied (kept as is)

| File | Use |
|---|---|
| `assets/images/pintar-logo-black.(png/webp)` | Original wordmark, 2172×724 with transparent padding |
| `assets/images/pintar-logo-white.(png/webp)` | Original white wordmark |
| `assets/images/pintar-icon-black/white.(png/webp)` | Original P icon |
| `assets/icons/favicon.svg`, `favicon.png` | Favicon |
| `assets/references/sample2.webp` | Primary visual reference |
| `assets/references/sample1.webp` | Secondary reference, not used in the design |

## Derived from supplied files

| File | How | Used in |
|---|---|---|
| `assets/images/pintar-logo-black-cropped.webp` | Trimmed to its alpha bounds, nothing redrawn | Header |
| `assets/images/pintar-logo-white-cropped.webp` | Same | Footer |
| `assets/images/pintar-icon-black-cropped.webp` | Same | Article author box |

## Fonts and libraries

| Asset | Source | Licence |
|---|---|---|
| Anton, Inter, IBM Plex Mono | Google Fonts (loaded from fonts.googleapis.com) | SIL Open Font License 1.1 |
| `assets/fonts/Anton-Regular.ttf` | github.com/google/fonts (ofl/anton) | SIL OFL 1.1, licence in `assets/fonts/OFL-Anton.txt`. Used to burn the title into the Social Cut edit, and for self-hosting in Part 3 |
| GSAP 3.12.5 + ScrollTrigger | cdnjs.cloudflare.com | GSAP standard licence (free for this use) |

## AI concept footage and stills (Higgsfield API)

All generated media is created through the Higgsfield API with the account owner's key: Soul v2 for stills (1080p), Kling 2.5 Turbo Pro for 5 second clips (1080p). Prompts are in `tools/shots.json`. Every generated asset is labelled on the page ("AI concept", "AI concept image", "Illustrative AI image" or "Self-initiated concept"). None of it is client work and none of it depicts real people.

Check Higgsfield's current terms of service for commercial-use rights before launch.

### Clips (`assets/videos/`, each as .mp4 + .webm + .webp poster)

| Clip | Used on |
|---|---|
| `hero-showreel` | Home hero capsule, reel poster |
| `flowpilot` | FlowPilot project, home, work, motion page |
| `brono-doud` | Brono d'Oud project, home, work, commercials hero |
| `noir-district` | NOIR DISTRICT project, home, work, commercials |
| `italia-svelata` | Italia Svelata project, home, work, editing page |
| `hawks-archive` | The Hawk's Archive project, work, motion page |
| `social-cut` | Social Cut project, home, work, before/after "before" |
| `social-cut-vertical` | Before/after "after": a genuine 9:16 split-screen edit I cut from `social-cut` with ffmpeg (reframe, stack, title band in Anton, progress bar) |
| `service-editing`, `service-commercial`, `service-motion` | Service rows, services overview, related-service cards, process stage 03 |
| `motion-ribbons` | Motion page asset grid |
| `showreel-concept.mp4` | Video dialog: 3 s from each of nine clips, 27 s, labelled "AI concept footage" |

Clips are 130 to 580 KB each at 1280px (portrait at 720px). They load only when they scroll into view, pause off screen, and never autoplay with reduced motion or Save-Data.

### Stills (`assets/images/generated/`, WebP, 1600px)

Two supporting stills per project (`<project>-still-1/2`), three process stills (`process-brief`, `process-storyboard`, `process-delivery`), six blog featured images (`blog-*`) and `about-workspace` (captioned as "Illustrative AI image, not a photo of the studio").

### Quality control and retakes

AI images often invent lettering. Every shot was checked frame by frame and regenerated when it showed fake text or framing errors:

| Shot | Problem | Takes |
|---|---|---|
| Brono d'Oud clip | Fake label text on the bottle | 2 |
| Motion ribbons clip | Blue card with border instead of full-bleed | 2 |
| NOIR DISTRICT clip | Fake caption, then fake hoodie print | 3 |
| The Hawk's Archive clip | Invented place names on a map, so the concept moved to a landscape | 2 |
| `blog-cost` | Fake brand names | 3 |
| `brono-doud-still-2` | Fake label twice, now a side-on bottle | 3 |
| `noir-district-still-2` | Fake hoodie print, then a sideways frame | 3 |

Known minor issue: `brono-doud-still-2` still shows faint marks on the bottle's edge at large sizes. Rejected takes are in `source-media/higgsfield/rejected/`.

### Spend

About $4.70 in total across Part 1 and Part 2 (Kling clips at $0.0525 per second, Soul stills at about $0.006 each), out of the $15 API balance. Request IDs are in `source-media/higgsfield/log.json`.

## Placeholders and missing items

| Item | Where | Status |
|---|---|---|
| Founder photo | About hero | Labelled placeholder box. Never replaced with a generated portrait |
| Real showreel | Video dialog | AI concept reel stands in. Swap the `data-video-modal` source on the triggers |
| Real client work | Work page | Six self-initiated concepts. Real projects to be added as they are approved for sharing |
| Email, phone | Footer, contact page | `[TBC]` placeholders |
| Social profile URLs | Footer | Inert links marked "(link coming soon)" for screen readers |
| Booking link | Contact page `#discovery-call` | `[Booking link TBC]`, no fake button |
| Form endpoint | Contact form | None. The form validates, then states clearly that nothing was sent |
| Legal details | Privacy policy | Draft with every missing item in square brackets and a checklist |
| Open Graph image | All pages | Part 3 |

## Not deployed

`source-media/` (git-ignored) holds the 1080p masters, rejected takes and `unused/` (the Part 1 SVG placeholders, the unused marshland clip and a backup of the original `base.css`).
