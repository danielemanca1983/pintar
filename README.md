# Pintar website prototype

Static HTML/CSS/JS prototype for Pintar, an independent AI video production, editing and motion graphics studio in Leyton. It will become a custom WordPress theme (ACF Free) in Part 3.

**Current stage:** Part 2 of 3 complete. 25 pages: homepage, about, services overview and three service pages, work index and six project pages, pricing with calculator, FAQs, blog index and six articles, contact, privacy policy (draft) and 404. See [PROJECT-STATUS.md](PROJECT-STATUS.md).

## Run it locally

```bash
node tools/build.mjs          # only needed after editing anything in src/ (add --clean-urls for production)
python -m http.server 8765    # or any static server
```

You can also just double-click `index.html`. Every internal link points at the page file itself (`about/index.html`), so the site works opened straight from the folder as well as on any server.

For the live site, build with `node tools/build.mjs --clean-urls`. Links then become folder URLs (`/about/`) and `404.html` switches to root-absolute paths. Use this only on a host that serves `index.html` for folders, which every normal web host and WordPress does.

## Live preview (GitHub Pages)

- Repository: https://github.com/danielemanca1983/pintar
- Site: https://danielemanca1983.github.io/pintar/

GitHub Pages publishes the `main` branch from the repository root. To update the live site, rebuild and push:

```bash
node tools/build.mjs && node tools/check-links.mjs
git add -A && git commit -m "Describe the change" && git push
```

GitHub rebuilds in about a minute. `.nojekyll` makes GitHub serve the files exactly as they are. `src/site.json` holds the path the site is served from (`/pintar/`). The 404 page uses it for root-relative links, because GitHub shows that page at any missing address. Change it to `/` on a custom domain and rebuild. Opening `404.html` directly from the folder shows it unstyled, which is expected.

## How the pages are built

Pages are written once in `src/` and compiled to plain static HTML by `tools/build.mjs` (Node, no dependencies). The output files are complete HTML with no runtime templating, so the site works on any static host.

```
src/partials/     head, header, footer, video dialog, CTA band, scripts
src/pages/        one file per page, with JSON front matter (title, description, nav, css, js)
src/templates/    project and article page templates
src/data/         projects.json, articles.json, faqs.json
src/articles/     article bodies (table of contents and reading time are computed)
```

Edit `src/`, run the build, and the root HTML files are regenerated. **Do not edit the generated HTML directly.** Partials map one-to-one onto WordPress template parts (`header.php`, `footer.php`), and the JSON data maps onto ACF field groups and custom post types in Part 3.

## Checks

```bash
node tools/check-links.mjs    # every local href/src/anchor in all 25 pages, plus duplicate ids
```

## Stack

- HTML5, CSS3, vanilla JavaScript. GSAP 3.12.5 + ScrollTrigger (cdnjs) for scroll reveals only.
- Google Fonts: Anton, Inter, IBM Plex Mono. Anton is also saved in `assets/fonts/` (OFL) for burning titles into video, and for self-hosting in Part 3.
- Works without JavaScript and without GSAP. Respects `prefers-reduced-motion` and Save-Data.

## Structure

```
index.html, about/, services/, work/, pricing/, faqs/, blog/, contact/, privacy-policy/, 404.html   (generated)
assets/css/
  tokens.css        design tokens
  reset.css         reset, [hidden] rule, focus styles
  typography.css    type roles
  layout.css        container, 12/8/4 grid, section backgrounds, utilities
  components.css    buttons, links, labels, media frame, video controls, header, nav, dialog, accordion, footer
  sections.css      shared sections: work grid, service rows, toolkit, price rows, post cards, FAQ layout, CTA band
  animations.css    keyframes, reveal states, reduced-motion rules
  home.css          homepage-only sections
  pages.css         inner-page patterns and page-specific blocks
  article.css       long-form reading (articles, privacy policy)
assets/js/
  navigation.js     sticky header, dropdown, mobile menu
  main.js           process stages, accordion, timecode, footer year
  video-player.js   ambient loops with play/pause, shared video dialog
  animations.js     GSAP scroll reveals
  portfolio.js      work filters
  pricing.js        estimate calculator
  forms.js          contact form prefill and validation
  blog.js           blog search/filter, article TOC and reading progress
assets/videos/      AI concept clips (mp4 + webm + webp poster) and the concept reel
assets/images/      logo and icon files, generated/ stills
assets/icons/       favicons
assets/fonts/       Anton (OFL) and its licence
assets/references/  sample2.webp (primary reference), sample1.webp
src/                page sources (see above)
tools/              build.mjs, check-links.mjs, hf-generate.mjs, shots.json, encode-video.sh
source-media/       generated masters, rejected takes, unused files (git-ignored, not deployed)
.env                Higgsfield API key (git-ignored, never commit)
```

Decorative SVG (annotations, orbit, radar, geometric shapes) is inline in the HTML so it can inherit colour and animate, which is why there is no separate `svg/` folder. Responsive rules are written mobile-first next to each component, not in a separate `responsive.css`. See DESIGN-SYSTEM.md.

## Media pipeline

```bash
node tools/hf-generate.mjs --estimate    # price new shots in tools/shots.json, spend nothing
node tools/hf-generate.mjs               # generate missing shots (refuses above $5 per run)
bash tools/encode-video.sh               # web encodes, posters, stills and the concept reel
```

## Documents

- [DESIGN-SYSTEM.md](DESIGN-SYSTEM.md): reference analysis, tokens, components, page patterns, motion and accessibility rules.
- [ASSETS.md](ASSETS.md): every asset, its source and licence, spend, placeholders and what is missing.
- [PROJECT-STATUS.md](PROJECT-STATUS.md): pages, verification, decisions, known issues and what Part 3 needs.
