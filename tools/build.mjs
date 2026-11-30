// Pintar static build
// --------------------------------------------------------------------------
// Pages are authored once in src/ and written out as plain static HTML at
// clean directory URLs (about/index.html, services/ai-video-editing/index.html…).
// There is no runtime templating: every output file is complete HTML.
//
//   node tools/build.mjs
//
// src/partials/*.html   head, header, footer, video dialog, CTA band…
// src/pages/**.html     one file per page. First line is a JSON front matter
//                       comment: <!--{ "title": "...", "description": "...",
//                       "nav": "about", "css": ["pages.css"], "js": ["pricing.js"] }-->
// src/data/*.json       projects and articles (cards, project pages, related)
// src/articles/*.html   article bodies (TOC and reading time are computed)
// src/templates/*.html  project and article page templates
//
// Tokens: {{base}} relative path to the site root; {{> partial}} include;
// {{key}} value from page context. Build-time blocks are listed in BLOCKS.
// --------------------------------------------------------------------------
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'src');
const read = p => fs.readFileSync(path.join(SRC, p), 'utf8');
const json = p => JSON.parse(read(p));

const partials = Object.fromEntries(fs.readdirSync(path.join(SRC, 'partials'))
  .map(f => [path.basename(f, '.html'), read(`partials/${f}`)]));
const projects = json('data/projects.json');
const articles = json('data/articles.json');
const faqs = json('data/faqs.json');
const CLEAN_URLS = process.argv.includes('--clean-urls');
const SITE = json('site.json');

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const words = html => html.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
const readMins = html => Math.max(1, Math.round(words(html) / 220));
const slugify = s => s.toLowerCase().replace(/&amp;|&/g, 'and').replace(/<[^>]+>/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// ---------- reusable HTML builders ----------
const toggle = id => `<button class="video-toggle" type="button" data-video-toggle="${id}" aria-label="Pause video"><span class="video-toggle__icon" aria-hidden="true"></span><span data-video-toggle-label>Pause</span></button>`;
const loop = (vid, base) => `<video muted loop playsinline preload="none" aria-hidden="true" tabindex="-1"><source data-src="${base}assets/videos/${vid}.webm" type="video/webm"><source data-src="${base}assets/videos/${vid}.mp4" type="video/mp4"></video>`;

function workCard(p, base, n, opts = {}) {
  const id = `vid-${opts.prefix || 'work'}-${p.slug}`;
  const ratio = opts.ratio || p.cardRatio;
  return `<li class="work-item ${opts.cls || ''}" data-categories="${p.filters.join(' ')}">
    <article class="work-card">
        <div class="work-card__frame">
            <div class="media media--marks work-item__media" style="aspect-ratio:${ratio}" id="${id}" data-video>
                <img src="${base}assets/videos/${p.video}.webp" alt="${esc(p.posterAlt)}" loading="lazy" width="${p.w}" height="${p.h}">
                ${loop(p.video, base)}
                <div class="media__overlay">
                    <div class="media__overlay-row"><span>[${String(n).padStart(2, '0')}]</span><span class="placeholder-tag">${esc(p.designation)}</span></div>
                    <div class="media__overlay-row"><span></span><span>${esc(p.ratios[0])} / ${esc(p.categoryShort)}</span></div>
                </div>
            </div>
            ${toggle(id)}
        </div>
        <div class="work-item__meta">
            <h3 class="h3 work-item__title"><a class="work-item__link" href="${base}work/${p.slug}/">${p.title}</a></h3>
            <p class="label text-peri">${esc(p.category)}</p>
            <span class="text-link" aria-hidden="true">View project <span class="btn__arrow">↗</span></span>
        </div>
    </article>
</li>`;
}

function articleCard(a, base, variant = '') {
  return `<article class="post-card ${variant}" data-category="${esc(a.category)}" data-search="${esc((a.title + ' ' + a.excerpt + ' ' + a.category).toLowerCase())}">
    <a href="${base}blog/${a.slug}/">
        <div class="media media--marks post-card__media">
            <img src="${base}assets/images/generated/${a.image}.webp" alt="${esc(a.imageAlt)}" loading="lazy" width="1600" height="900">
            <div class="media__overlay"><div class="media__overlay-row"><span>${esc(a.category)}</span><span class="placeholder-tag">AI concept image</span></div></div>
        </div>
        <div class="post-card__meta label"><span class="text-blue">${esc(a.category)}</span><span>${a.readMins} min read</span></div>
        <h3 class="post-card__title">${a.title}</h3>
        <p class="post-card__excerpt body-copy text-muted">${esc(a.excerpt)}</p>
    </a>
</article>`;
}

// Genuine edit example: 16:9 source vs the 9:16 split-screen I cut from it
// The site's one call to action. Used verbatim everywhere the ask appears.
const ASK = 'Get a price for my video';

function beforeAfter(base, num = '05', variant = '') {
  const home = variant === 'home';
  return `<section class="section section--dark on-dark bg-grid before-after" aria-labelledby="ba-title">
    <div class="container">
        <header class="section-head">
            <div class="section-head__row">
                <p class="section-label"><span class="section-label__num">[${num}]</span>Before / after</p>
                <p class="section-head__meta label">Real edit<br>AI concept source footage</p>
            </div>
            <h2 class="section-heading" id="ba-title">One landscape shot. <span class="text-peri">One vertical clip.</span></h2>
        </header>
        <div class="before-after__grid">
            <figure class="before-after__item before-after__item--before">
                <div class="media media--marks" style="aspect-ratio:16/9" id="vid-ba-before" data-video>
                    <img src="${base}assets/videos/social-cut.webp" alt="Before: a landscape 16:9 shot of two people talking at a podcast table" loading="lazy" width="1280" height="720">
                    ${loop('social-cut', base)}
                    <div class="media__overlay"><div class="media__overlay-row"><span>Before</span><span class="placeholder-tag">Source 16:9</span></div></div>
                    ${toggle('vid-ba-before')}
                </div>
                <figcaption><span class="label text-peri">Before</span> The source: one wide 16:9 two-shot. Fine on YouTube, but both speakers shrink to small figures on a phone.</figcaption>
            </figure>
            <div class="before-after__arrow" aria-hidden="true">
                <svg viewBox="0 0 120 40"><path d="M2 20 C 30 4, 70 36, 104 20" fill="none" stroke="currentColor" stroke-width="1.5" vector-effect="non-scaling-stroke"/><path d="M96 12 L106 20 L96 28" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>
            </div>
            <figure class="before-after__item before-after__item--after">
                <div class="media media--marks" style="aspect-ratio:9/16" id="vid-ba-after" data-video>
                    <img src="${base}assets/videos/social-cut-vertical.webp" alt="After: a vertical 9:16 split-screen with each speaker in their own panel and a blue title band between them" loading="lazy" width="540" height="960">
                    ${loop('social-cut-vertical', base)}
                    <div class="media__overlay"><div class="media__overlay-row"><span>After</span><span class="placeholder-tag">9:16</span></div></div>
                    ${toggle('vid-ba-after')}
                </div>
                <figcaption><span class="label text-peri">After</span> Each speaker reframed into their own panel, a title band on the seam so it never covers a face, and a progress bar along the bottom.</figcaption>
            </figure>
        </div>
        <ul class="before-after__steps label" role="list">
            <li>01 / Reframe each speaker</li><li>02 / Stack for 9:16</li><li>03 / Title band on the seam</li><li>04 / Progress bar</li><li>05 / Export per platform</li>
        </ul>
        <p class="before-after__note">This is a genuine edit I made, not a mock-up. The source footage is AI-generated and silent, so it has no captions. On a real recording, burned-in captions would be added in the same pass.</p>
        ${home ? `<div class="before-after__ask">
            <p class="before-after__honest">Pintar is new, so you will not see client logos here yet. What you can see is real: this edit, my published prices, and six self-initiated projects in the <a href="${base}work/">portfolio</a>. Short-form edits like this start from £50.</p>
            <a class="btn btn--inverse btn--lg" href="${base}contact/">${ASK} <span class="btn__arrow" aria-hidden="true">↗</span></a>
        </div>` : ''}
    </div>
</section>`;
}

// ---------- block generators available inside pages: {{block:name arg}} ----------
function faqAccordion(groups, base, startAt = 1) {
  let n = startAt;
  const items = groups.flatMap(g => faqs[g].items).map(([q, a]) => {
    const num = String(n++).padStart(2, '0');
    return `<details class="accordion__item">
    <summary class="accordion__summary"><span class="accordion__num">${num}</span><h3 class="accordion__q">${q}</h3><span class="accordion__icon" aria-hidden="true"></span></summary>
    <div class="accordion__panel"><div class="accordion__answer">${a.replace(/\{\{base\}\}/g, base)}</div></div>
</details>`;
  });
  return { html: `<div class="accordion" data-accordion>\n${items.join('\n')}\n</div>`, next: n };
}

const SERVICES = {
  editing: { n: '01', title: 'AI Video Editing', href: 'services/ai-video-editing/', price: 'From £50', video: 'service-editing', text: 'Short-form and long-form edits from your footage, with captions, sound, colour and generated B-roll.' },
  commercials: { n: '02', title: 'AI Video Commercials', href: 'services/ai-video-commercials/', price: 'Quoted per project', video: 'service-commercial', text: 'Original product and brand commercials, often without a traditional shoot.' },
  motion: { n: '03', title: 'AI Motion Graphics', href: 'services/ai-motion-graphics/', price: 'From £200', video: 'service-motion', text: 'Animated logos, kinetic type, SaaS demos, explainers and original visual assets.' },
};

const BLOCKS = {
  // {{block:relatedServices editing}} the other two services
  relatedServices: (base, arg) => Object.entries(SERVICES).filter(([k]) => k !== arg).map(([k, s]) => `<li class="service-card">
    <a href="${base}${s.href}">
        <div class="media service-card__media"><img src="${base}assets/videos/${s.video}.webp" alt="" loading="lazy" width="1280" height="720"></div>
        <p class="label text-blue">${s.n} / ${s.price}</p>
        <h3 class="h3">${s.title}</h3>
        <p class="body-copy text-muted">${s.text}</p>
        <span class="text-link" aria-hidden="true">Explore <span class="btn__arrow">↗</span></span>
    </a>
</li>`).join('\n'),
  // {{block:beforeAfter 03 home}} adds the honest proof line and the ask
  beforeAfter: (base, arg) => { const [num, variant] = (arg || '05').split(/\s+/); return beforeAfter(base, num, variant); },
  ask: () => ASK,
  // {{block:faq editing,pricing}} one accordion, continuous numbering
  faq: (base, arg) => faqAccordion(arg.split(','), base).html,
  // {{block:faqAll}} every group with its own heading and anchor (FAQ page)
  faqAll: (base) => {
    let n = 1;
    return Object.entries(faqs).map(([key, g]) => {
      const r = faqAccordion([key], base, n); n = r.next;
      return `<section class="faq-group" id="faq-${key}" aria-labelledby="faq-${key}-title">
    <h2 class="faq-group__title" id="faq-${key}-title"><span class="label text-blue">${String(Object.keys(faqs).indexOf(key) + 1).padStart(2, '0')} /</span> ${g.label}</h2>
    ${r.html}
</section>`;
    }).join('\n');
  },
  faqNav: () => Object.entries(faqs).map(([key, g]) => `<li><a href="#faq-${key}">${g.label} <span>${g.items.length}</span></a></li>`).join(''),
  homeWork: (base) => {
    const order = ['flowpilot', 'brono-doud', 'noir-district', 'italia-svelata', 'social-cut'];
    const cls = ['work-item--a', 'work-item--b', 'work-item--c', 'work-item--d', 'work-item--e'];
    const ratios = ['16/9', '3/4', '3/4', '2.39/1', '16/9'];
    return order.map((s, i) => workCard(projects.find(p => p.slug === s), base, i + 1, { cls: cls[i], ratio: ratios[i], prefix: 'home' })).join('\n');
  },
  workGrid: (base) => projects.map((p, i) => workCard(p, base, i + 1, { cls: `work-grid-item work-grid-item--${(i % 6) + 1}` })).join('\n'),
  workCards: (base, arg) => {
    const slugs = arg.split(',');
    return slugs.map((s, i) => workCard(projects.find(p => p.slug === s), base, projects.findIndex(p => p.slug === s) + 1, { cls: 'work-item--related', ratio: '4/3', prefix: 'rel' })).join('\n');
  },
  homeArticles: (base) => {
    const pick = ['ai-video-production-vs-traditional', 'reels-tiktok-youtube-shorts', 'repurpose-long-form-video'];
    return pick.map((s, i) => articleCard(articles.find(a => a.slug === s), base, i === 0 ? 'post-card--feature' : '')).join('\n');
  },
  blogGrid: (base) => articles.map((a, i) => articleCard(a, base, i === 0 ? 'post-card--feature' : '')).join('\n'),
  articleCards: (base, arg) => arg.split(',').map(s => articleCard(articles.find(a => a.slug === s), base)).join('\n'),
  blogCategories: () => [...new Set(articles.map(a => a.category))].map(c =>
    `<li><button class="filter-chip" type="button" data-filter="${esc(c)}" aria-pressed="false">${esc(c)} <span class="filter-chip__count">${articles.filter(a => a.category === c).length}</span></button></li>`).join('\n'),
};

// ---------- core render ----------
function render(tpl, ctx, depth = 0) {
  if (depth > 6) throw new Error('include depth');
  return tpl
    .replace(/\{\{>\s*([\w-]+)\s*\}\}/g, (_, n) => {
      if (!partials[n]) throw new Error(`missing partial ${n}`);
      return render(partials[n], ctx, depth + 1);
    })
    .replace(/\{\{block:(\w+)(?:\s+([^}]+))?\}\}/g, (_, n, arg) => {
      if (!BLOCKS[n]) throw new Error(`missing block ${n}`);
      return BLOCKS[n](ctx.base, (arg || '').trim(), ctx);
    })
    .replace(/\{\{nav:(\w+)\}\}/g, (_, k) => (ctx.nav === k ? ' aria-current="page"' : ''))
    .replace(/\{\{(\w+)\}\}/g, (m, k) => (k in ctx ? ctx[k] : m));
}

function page(meta, main, outRel) {
  const depth = outRel.split('/').length - 1;
  const base = (meta.absolute && CLEAN_URLS) ? SITE.siteRoot : '../'.repeat(depth);
  const css = ['tokens', 'reset', 'typography', 'layout', 'components', 'sections', 'animations'].map(n => `assets/css/${n}.css`)
    .concat((meta.css || []).map(c => `assets/css/${c}`))
    .map(h => `<link rel="stylesheet" href="${base}${h}">`).join('\n    ');
  const js = ['navigation.js', 'main.js', 'video-player.js'].concat(meta.js || [])
    .map(s => `<script src="${base}assets/js/${s}" defer></script>`).join('\n');
  const ctx = {
    ...meta, base, css, js,
    title: esc(meta.title), description: esc(meta.description),
    bodyClass: meta.bodyClass || '',
    // 404.html is shown at any missing URL, so on a server its relative links are anchored to the
    // site root with <base>. Opened from the folder (file:) it keeps plain relative paths.
    headExtra: (meta.absolute && !CLEAN_URLS)
      ? `<script>if (location.protocol !== 'file:') document.write('<base href="${SITE.siteRoot}">');</script>`
      : '',
    nav: meta.nav || '',
  };
  const shell = `<!doctype html>
<html lang="en-GB">
<head>
{{> head}}
</head>
<body class="{{bodyClass}}">
{{> header}}
<main id="main">
${main}
</main>
{{> footer}}
{{> video-dialog}}
{{> scripts}}
</body>
</html>
`;
  let html = render(shell, ctx);
  if (!CLEAN_URLS) html = explicitIndex(html);
  const leftover = html.match(/\{\{[^}]+\}\}/g);
  if (leftover) throw new Error(`${outRel}: unresolved tokens ${[...new Set(leftover)].join(', ')}`);
  const file = path.join(ROOT, outRel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
  built.push(outRel);
}

// Default: every link to a page points at its file ("about/index.html"), so the
// site works when opened straight from the folder (file://) as well as on any
// server. `node tools/build.mjs --clean-urls` keeps folder URLs ("about/") for
// a production host that serves index.html automatically.
function explicitIndex(html) {
  return html.replace(/(\s(?:href|data-video-modal)=")([^"]*)"/g, (m, attr, url) => {
    if (/^(https?:|mailto:|tel:|data:|#|javascript:)/.test(url) || attr.includes('data-video-modal')) return m;
    const [, pathPart, rest] = url.match(/^([^?#]*)(.*)$/);
    if (/\.[a-z0-9]+$/i.test(pathPart)) return m;            // already a file (css, mp4, html…)
    if (pathPart === '' && rest.startsWith('#')) return m;   // same-page anchor
    const fixed = (pathPart === '' || pathPart.endsWith('/')) ? pathPart + 'index.html' : pathPart + '/index.html';
    return `${attr}${fixed}${rest}"`;
  });
}

function parseFront(src, name) {
  const m = src.match(/^<!--\s*(\{[\s\S]*?\})\s*-->\s*/);
  if (!m) throw new Error(`${name}: missing front matter`);
  return [JSON.parse(m[1]), src.slice(m[0].length)];
}

const built = [];

// 1. articles: compute reading time first (cards everywhere use it)
for (const a of articles) {
  a.body = read(`articles/${a.slug}.html`);
  a.readMins = readMins(a.body);
}

// 2. hand-authored pages
function walk(dir) {
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) { walk(p); continue; }
    const rel = path.relative(path.join(SRC, 'pages'), p).replace(/\\/g, '/');
    const [meta, body] = parseFront(fs.readFileSync(p, 'utf8'), rel);
    let out;
    if (rel === 'index.html' || rel === '404.html') out = rel;
    else out = rel.replace(/\.html$/, '') + '/index.html';
    page(meta, body, out);
  }
}
walk(path.join(SRC, 'pages'));

// 3. project pages
const projectTpl = read('templates/project.html');
projects.forEach((p, i) => {
  const related = p.related.map(s => s);
  const ctx = {
    ...p,
    number: String(i + 1).padStart(2, '0'),
    deliverablesList: p.deliverables.map(d => `<li>${d}</li>`).join(''),
    ratiosList: p.ratios.map(r => `<li>${r}</li>`).join(''),
    stillsBlock: p.stills.map((s, k) => `<figure class="project-still project-still--${k + 1}"><div class="media media--marks"><img src="{{base}}assets/images/generated/${s.src}.webp" alt="${esc(s.alt)}" loading="lazy" width="1600" height="900"><div class="media__overlay"><div class="media__overlay-row"><span>Still 0${k + 1}</span><span class="placeholder-tag">AI concept</span></div></div></div><figcaption class="label text-muted">${esc(s.caption)}</figcaption></figure>`).join(''),
    relatedCards: `{{block:workCards ${related.join(',')}}}`,
    filtersText: p.filtersLabel,
    ratiosText: p.ratios.join(', '),
    serviceHref: p.service.href,
    serviceLabel: p.service.label,
    serviceKey: ({ 'services/ai-motion-graphics/': 'motion-graphics', 'services/ai-video-commercials/': 'commercial' })[p.service.href]
      || (p.filters.includes('long-form') ? 'long-form' : 'short-form'),
    beforeAfterBlock: p.beforeAfter ? '{{block:beforeAfter 04b}}' : '',
    prevNext: (() => {
      const prev = projects[(i - 1 + projects.length) % projects.length];
      const next = projects[(i + 1) % projects.length];
      return `<a class="project-nav__link" href="{{base}}work/${prev.slug}/"><span class="label">Previous project</span><span class="h4">${prev.title}</span></a><a class="project-nav__link project-nav__link--next" href="{{base}}work/${next.slug}/"><span class="label">Next project</span><span class="h4">${next.title}</span></a>`;
    })(),
  };
  const body = projectTpl.replace(/\{\{(\w+)\}\}/g, (m, k) => (k in ctx && k !== 'base' ? ctx[k] : m));
  page({ title: `${p.titlePlain} | ${p.category} | Pintar`, description: p.metaDescription, nav: 'work', css: ['pages.css'], bodyClass: 'page-project' }, body, `work/${p.slug}/index.html`);
});

// 4. article pages
const articleTpl = read('templates/article.html');
articles.forEach(a => {
  const toc = [];
  const body = a.body.replace(/<h2>(.*?)<\/h2>/g, (_, t) => {
    const id = slugify(t);
    toc.push(`<li><a href="#${id}">${t}</a></li>`);
    return `<h2 id="${id}">${t}</h2>`;
  });
  const related = articles.filter(x => x.slug !== a.slug && (x.category === a.category || a.related.includes(x.slug))).slice(0, 3);
  while (related.length < 3) { const x = articles.find(y => y.slug !== a.slug && !related.includes(y)); related.push(x); }
  const ctx = {
    ...a, body,
    toc: toc.join(''),
    relatedCards: related.map(r => articleCard(r, '{{base}}')).join(''),
    wordCount: words(a.body),
    serviceHref: a.service.href,
    serviceLabel: a.service.label,
    dateIso: a.date,
    dateHuman: new Date(a.date + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }),
  };
  const html = articleTpl.replace(/\{\{(\w+)\}\}/g, (m, k) => (k in ctx && k !== 'base' ? ctx[k] : m));
  page({ title: `${a.titlePlain} | Pintar`, description: a.excerpt, nav: 'blog', css: ['pages.css', 'article.css'], js: ['blog.js'], bodyClass: 'page-article' }, html, `blog/${a.slug}/index.html`);
});

console.log(`built ${built.length} pages:\n  ${built.join('\n  ')}`);
