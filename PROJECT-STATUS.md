# Project status

**Updated:** 30 November 2026
**Stage:** Part 2 of 3 complete. Ready for Part 3 (SEO, performance, accessibility audit, testing, WordPress preparation).

## Pages (25)

| Page | URL | Notes |
|---|---|---|
| Home | `/` | Rebuilt as promise, problem, proof, bridge, ask (see DESIGN-SYSTEM.md section 4). One ask, "Get a price for my video", after the proof and at the end. Why Pintar, About preview, Industries and the detailed service rows moved off the homepage (their content lives on About and Services) |
| About | `/about/` | Founder story (web design → front-end → consulting → creative technology → AI video), philosophy, toolkit, selected work. Founder photo placeholder |
| Services | `/services/` | Three service features, comparison table, use cases, process, work, pricing, FAQs |
| AI Video Editing | `/services/ai-video-editing/` | Live timeline hero, platforms, talking heads, genuine before/after, 21 capabilities, prices |
| AI Video Commercials | `/services/ai-video-commercials/` | Navy product hero, ad types, originals, storyboard process, quote factors |
| AI Motion Graphics | `/services/ai-motion-graphics/` | Blue geometric hero, live UI demo, kinetic type, asset grid, prices |
| Work | `/work/` | Six concepts, accessible category filters with deep links (`?category=`) |
| Projects | `/work/{flowpilot, brono-doud, noir-district, italia-svelata, hawks-archive, social-cut}/` | Template: player and modal, overview, objective/approach/visual direction, stills, deliverables, related work, previous/next |
| Pricing | `/pricing/` | Packages, comparison, calculator, cost factors, terms, FAQs |
| FAQs | `/faqs/` | 25 questions in five groups, sticky topic nav |
| Blog | `/blog/` | Featured article, search, category filters, pagination-ready markup |
| Articles | `/blog/{6 slugs}/` | Built TOC, computed reading time, progress bar, author box, related articles, service CTA |
| Contact | `/contact/` | Two columns, calculator hand-off, full validation, honest "not sent" result |
| Privacy policy | `/privacy-policy/` | Draft, not final, with every missing item flagged |
| 404 | `/404.html` | "This frame is missing", root-absolute paths |

## Built in Part 2

- [x] Static build (`tools/build.mjs`) with partials, page front matter, data files, templates and build-time blocks. Plain HTML output
- [x] Folder structure from the brief: `assets/{css,js,images,videos,fonts,icons,references}`
- [x] CSS split into tokens, reset, typography, layout, components, sections, animations, home, pages, article
- [x] JS split into navigation, main, video-player, animations, portfolio, pricing, forms, blog
- [x] Shared video dialog with full focus management, used by the home capsule, the commercials page and every project
- [x] 3 new project films, 25 stills, a genuine before/after edit and a rebuilt concept reel (see ASSETS.md)
- [x] Six original articles, 25 FAQs, all page copy within the writing rules
- [x] Link checker (`tools/check-links.mjs`)

## Verification

- **Links:** 25 pages, 1,980 local references, all resolve (files, directory index pages and `#anchors`), and no duplicate ids.
- **Layout:** every page type captured at 1440px and 390px and reviewed. No horizontal overflow and no console errors at either width.
- **Interactions:** 87 automated checks pass. They cover desktop and mobile menus, the dropdown keyboard model, the video dialog (open, focus in, Escape, playback stopped, focus restored, scroll unlocked), orbit links, process stages, work filters (counts, `aria-pressed`, live status, deep links, invalid input), calculator maths and quote rules, calculator hand-off to the contact form, contact validation and the honest result, rejection of injected URL parameters, blog search, filters and reset, article TOC and progress, FAQ by mouse and keyboard, reduced motion, keyboard reachability and one H1 per page.
- **Copy:** no em dashes or semicolons in any built page.

### Bugs found and fixed during verification

- Splitting `base.css` left a dangling comment closer that silently dropped `.display-heading` and `.container`. Headings lost Anton and pages lost their gutters. Fixed, and comment balance checked in every file.
- Component `display: grid` rules overrode the `hidden` attribute, so hidden panels showed. A global `[hidden]` rule was added.
- GSAP `autoAlpha` reveals made FAQ items and links unreachable by keyboard until scrolled. Reveals now use opacity only.
- The calculator carried an out-of-scope duration across when switching service. A duration is now kept only if it is valid for the new service.
- A `once: true` ScrollTrigger on a filtered-out (hidden) project threw on deep links. Such elements are now skipped.
- Inner-page FAQ grids, blog index cards and single-element hero footers had layout issues. All fixed.

## Homepage conversion pass (30 November 2026)

- [x] Homepage reordered into promise, problem, proof, bridge, ask. The genuine before/after is the single proof, with an honest note that Pintar is new
- [x] One call to action site-wide: "Get a price for my video" (homepage twice, CTA band, service and project pages, contact submit). Header "Get a price", now visible on phones
- [x] Location focus moved from East London to Leyton across titles, H1s, meta and copy
- [x] Homepage meta description rewritten around the promise and price
- [x] Verified: section order, two identical asks in `<main>`, hero link lands on "How it works", 87 + 13 tests pass, no overflow or errors at 1440 and 390

## Decisions

- **Build step instead of copy-paste partials:** one source for the navigation, footer and data, output still plain HTML. Mirrors the WordPress template-part structure for Part 3.
- **Portfolio uses the suggested concept names** (FlowPilot, Brono d'Oud, NOIR DISTRICT, Italia Svelata, The Hawk's Archive, Social Cut), because media now exists for all six. Every one is labelled "Self-initiated concept" with a notice that it is not client work.
- **Commercials are always "personalised quote"** in the calculator and on the page, because no starting price was given. Short ads from existing footage are covered by the short-form price, as the brief lists them there.
- **Calculator quote triggers** are limited to what the brief supports: duration beyond the starting scope, editing projects that need original footage, faster-than-standard delivery and commercials. No surcharges or discounts are invented.
- **Calculator hand-off** uses URL parameters, each validated against the contact form's own options. Nothing sensitive is passed.
- **Contact form** validates fully but has no endpoint. It says so before and after submission and offers a copyable summary.
- **No founder name or portrait.** First-person copy, a labelled photo placeholder, and a workspace image captioned as illustrative AI.
- **Platform facts in articles** are limited to one sourced fact (YouTube Shorts up to three minutes since October 2024), with readers told to check current limits. AI-labelling and advertising rules link to YouTube, TikTok and ASA guidance.
- **No separate `svg/` or `responsive.css`:** decorative SVG is inline so it can inherit colour and animate, and responsive rules sit next to each component. Documented in README.

## Known issues

- `brono-doud-still-2` has faint marks on the bottle edge at large sizes.
- Links currently end in `index.html` so the site works opened from the folder. Build with `--clean-urls` for production. Python's `http.server` does not serve `404.html` for missing URLs, so the production host needs configuring (Part 3).
- Fonts load from Google Fonts. Self-hosting is planned for Part 3 and is noted in the privacy draft.
- No canonical URLs yet, because the production domain is unknown.

## Needs your input

- Founder photo, and whether the founder should be named
- Email, phone, booking link, social profile URLs
- Form-handling service for the contact form
- Legal details for the privacy policy (controller, ICO registration, processors, retention)
- Real client work and a real showreel as they become available
- Confirmation of Higgsfield commercial-use terms for the generated media

## Part 3 checklist

- Meta per page is in place. Add canonical URLs, an Open Graph image and JSON-LD (ProfessionalService/LocalBusiness, FAQPage, Article, BreadcrumbList, CreativeWork for projects)
- Self-host fonts, preload Anton, consider bundling CSS and JS, add `srcset` for stills
- Lighthouse, axe and screen reader passes, real-device testing
- Host configuration (404, caching, compression), sitemap.xml, robots.txt
- WordPress theme: partials → template parts, `projects.json` → Project CPT + ACF, `articles.json` → posts, `faqs.json` → ACF repeater or FAQ CPT, contact form → form plugin or endpoint
