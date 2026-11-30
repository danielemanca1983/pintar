/* ==========================================================================
   Pintar: blog
   Listing: text search + category filter (combined), live result count,
   reset, and ?q= / ?category= in the URL. Without JS every article shows.
   Article: reading progress bar and active table-of-contents link.
   ========================================================================== */
(function () {
    'use strict';

    /* ---------- listing ---------- */
    var root = document.querySelector('[data-blog-root]');
    var grid = document.querySelector('[data-blog-grid]');
    if (root && grid) {
        var input = root.querySelector('[data-blog-search]');
        var chips = Array.prototype.slice.call(root.querySelectorAll('[data-filter]'));
        var cards = Array.prototype.slice.call(grid.querySelectorAll('.post-card'));
        var status = root.querySelector('[data-blog-status]');
        var empty = document.querySelector('[data-blog-empty]');
        var reset = document.querySelector('[data-blog-reset]');
        var category = 'all';
        var timer;

        function apply(updateUrl) {
            var terms = input.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
            var shown = 0;
            cards.forEach(function (card) {
                var okCat = category === 'all' || card.getAttribute('data-category') === category;
                var hay = card.getAttribute('data-search');
                var okText = terms.every(function (t) { return hay.indexOf(t) !== -1; });
                card.hidden = !(okCat && okText);
                if (!card.hidden) shown++;
            });
            chips.forEach(function (c) { c.setAttribute('aria-pressed', String(c.getAttribute('data-filter') === category)); });
            grid.classList.toggle('is-filtered', category !== 'all' || terms.length > 0);
            status.textContent = 'Showing ' + shown + ' of ' + cards.length + ' article' + (cards.length === 1 ? '' : 's');
            empty.hidden = shown !== 0;
            if (updateUrl && history.replaceState) {
                var url = new URL(window.location.href);
                if (input.value.trim()) url.searchParams.set('q', input.value.trim()); else url.searchParams.delete('q');
                if (category !== 'all') url.searchParams.set('category', category); else url.searchParams.delete('category');
                history.replaceState(null, '', url.toString());
            }
            if (updateUrl && window.ScrollTrigger) { try { window.ScrollTrigger.refresh(); } catch (e) { /* not registered yet */ } }
        }

        input.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(function () { apply(true); }, 150); });
        chips.forEach(function (chip) {
            chip.addEventListener('click', function () { category = chip.getAttribute('data-filter'); apply(true); });
        });
        if (reset) reset.addEventListener('click', function () { input.value = ''; category = 'all'; apply(true); input.focus(); });

        var q = new URLSearchParams(window.location.search);
        if (q.get('q')) input.value = q.get('q').slice(0, 80);
        var cat = q.get('category');
        if (cat && chips.some(function (c) { return c.getAttribute('data-filter') === cat; })) category = cat;
        apply(false);
    }

    /* ---------- article ---------- */
    var body = document.querySelector('[data-article-body]');
    if (body) {
        var bar = document.querySelector('[data-reading-progress]');
        var links = Array.prototype.slice.call(document.querySelectorAll('[data-toc] a'));
        var headings = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); }).filter(Boolean);
        var ticking = false;

        function update() {
            var rect = body.getBoundingClientRect();
            var total = rect.height - window.innerHeight * 0.6;
            var progress = Math.min(1, Math.max(0, -rect.top / Math.max(total, 1)));
            if (bar) bar.style.transform = 'scaleX(' + progress.toFixed(3) + ')';
            var current = null;
            headings.forEach(function (h) { if (h.getBoundingClientRect().top < window.innerHeight * 0.3) current = h; });
            links.forEach(function (a) {
                var on = current && a.getAttribute('href') === '#' + current.id;
                a.classList.toggle('is-active', !!on);
                if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
            });
            ticking = false;
        }
        window.addEventListener('scroll', function () {
            if (!ticking) { window.requestAnimationFrame(update); ticking = true; }
        }, { passive: true });
        window.addEventListener('resize', update);
        update();
    }
})();
