/* ==========================================================================
   Pintar: shared page behaviour (no dependencies)
   Process stages, accordion, decorative timecode, footer year, inert links.
   Navigation, video, portfolio, pricing, forms and blog have their own files.
   ========================================================================== */
(function () {
    'use strict';

    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    /* Process: selecting a stage updates the media panel */
    function initProcess() {
        document.querySelectorAll('[data-process]').forEach(function (root) {
            var img = root.querySelector('[data-process-image]');
            var label = root.querySelector('[data-process-label]');
            var caption = root.querySelector('[data-process-caption]');
            var tc = root.querySelector('[data-process-tc]');
            var steps = root.querySelectorAll('.process-step');

            steps.forEach(function (step) {
                var pre = new Image();
                pre.src = step.getAttribute('data-image');

                step.addEventListener('click', function () {
                    if (step.classList.contains('is-active')) return;
                    steps.forEach(function (s) {
                        s.classList.remove('is-active');
                        s.setAttribute('aria-pressed', 'false');
                    });
                    step.classList.add('is-active');
                    step.setAttribute('aria-pressed', 'true');

                    var n = Number(step.getAttribute('data-step')) + 1;
                    var title = step.querySelector('.process-step__title').textContent;

                    function swap() {
                        img.src = step.getAttribute('data-image');
                        img.alt = step.getAttribute('data-alt');
                        if (label) label.textContent = 'Stage 0' + n + ' / 0' + steps.length;
                        if (caption) caption.textContent = title;
                        if (tc) tc.textContent = step.getAttribute('data-tc');
                        img.classList.remove('is-swapping');
                    }
                    if (reduceMotion.matches) { swap(); return; }
                    img.classList.add('is-swapping');
                    setTimeout(swap, 340);
                });
            });
        });
    }

    /* Accordion: native <details>, with animated height when allowed */
    function initAccordion() {
        document.querySelectorAll('[data-accordion] details').forEach(function (details) {
            var summary = details.querySelector('summary');
            var panel = details.querySelector('.accordion__panel');
            var anim;

            summary.addEventListener('click', function (e) {
                if (reduceMotion.matches || !panel.animate) return;
                e.preventDefault();
                if (anim) anim.cancel();
                if (!details.open) {
                    details.open = true;
                    var h = panel.scrollHeight;
                    anim = panel.animate({ height: ['0px', h + 'px'], opacity: [0, 1] }, { duration: 420, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
                } else {
                    var start = panel.offsetHeight;
                    anim = panel.animate({ height: [start + 'px', '0px'], opacity: [1, 0] }, { duration: 300, easing: 'cubic-bezier(0.4, 0, 0.2, 1)' });
                    anim.onfinish = function () { details.open = false; };
                }
            });
        });
    }

    /* Decorative running timecode (25 fps) */
    function initTimecode() {
        var el = document.querySelector('[data-timecode]');
        if (!el || reduceMotion.matches) return;
        var start = performance.now();
        var visible = true;
        var pad = function (n) { return n < 10 ? '0' + n : String(n); };

        if ('IntersectionObserver' in window) {
            new IntersectionObserver(function (entries) {
                visible = entries[0].isIntersecting;
                if (visible) window.requestAnimationFrame(tick);
            }).observe(el);
        }
        function tick(now) {
            var frames = Math.floor((now - start) / 40);
            var s = Math.floor(frames / 25);
            el.textContent = pad(Math.floor(s / 3600)) + ':' + pad(Math.floor(s / 60) % 60) + ':' + pad(s % 60) + ':' + pad(frames % 25);
            if (visible) window.requestAnimationFrame(tick);
        }
        window.requestAnimationFrame(tick);
    }

    function initMisc() {
        document.querySelectorAll('[data-year]').forEach(function (el) {
            el.textContent = new Date().getFullYear();
        });
        // Placeholder links (unknown social URLs): announce and keep inert
        document.querySelectorAll('[data-placeholder-link]').forEach(function (a) {
            a.setAttribute('aria-disabled', 'true');
            a.addEventListener('click', function (e) { e.preventDefault(); });
        });
    }

    initProcess();
    initAccordion();
    initTimecode();
    initMisc();
})();
