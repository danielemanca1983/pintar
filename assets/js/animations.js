/* ==========================================================================
   Pintar: scroll motion (GSAP + ScrollTrigger)
   Progressive enhancement only. Content is fully visible without this file,
   without GSAP, and when the visitor prefers reduced motion.
   ========================================================================== */
(function () {
    'use strict';

    if (!window.gsap || !window.ScrollTrigger) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    var gsap = window.gsap;
    gsap.registerPlugin(window.ScrollTrigger);

    // Reveals use opacity, never autoAlpha: autoAlpha sets visibility:hidden, which
    // removes links and buttons from the keyboard tab order until they scroll in.
    var EASE = 'expo.out';
    var START = 'top 82%';

    function q(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

    /* Masked headline reveals */
    q('[data-reveal-lines]').forEach(function (el) {
        gsap.from(el.querySelectorAll('.mask__inner'), {
            yPercent: 112,
            duration: 1.1,
            ease: EASE,
            stagger: 0.08,
            scrollTrigger: { trigger: el, start: 'top 88%', once: true }
        });
    });

    /* Cinematic media reveals: wipe up, image settles */
    q([
        '.work-item__media', '.service-row__media', '.post-card__media', '.process__media',
        '.service-feature__media', '.split-section__media', '.project-still .media', '.originals__item',
        '.asset-grid__item', '.about-story__media', '.storyboard-band__media', '.service-card__media',
        '.before-after__item .media', '.article-figure img'
    ].join(', ')).forEach(function (el) {
        // Skip elements with no layout box (e.g. a project hidden by a deep-linked filter):
        // a once:true ScrollTrigger on display:none kills itself mid-refresh and throws.
        if (!el.getClientRects().length) return;
        var img = el.querySelector('img');
        var tl = gsap.timeline({ scrollTrigger: { trigger: el, start: START, once: true } });
        tl.from(el, { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.2, ease: 'power4.out' });
        if (img) tl.from(img, { scale: 1.18, duration: 1.6, ease: EASE }, 0);
    });

    /* Hand-drawn lines draw as they enter */
    q('[data-draw]').forEach(function (path) {
        gsap.fromTo(path,
            { strokeDasharray: 1, strokeDashoffset: 1 },
            { strokeDashoffset: 0, duration: 2, ease: 'power2.inOut', clearProps: 'strokeDasharray,strokeDashoffset',
              scrollTrigger: { trigger: path.closest('section') || path, start: 'top 70%', once: true } });
    });

    /* Signature orbit: line draws, nodes arrive in sequence */
    var orbit = document.querySelector('[data-orbit]');
    if (orbit) {
        var mm = gsap.matchMedia();
        mm.add('(min-width: 960px)', function () {
            var tl = gsap.timeline({ scrollTrigger: { trigger: orbit, start: 'top 70%', once: true } });
            tl.fromTo(orbit.querySelector('.orbit__path'),
                    { strokeDasharray: 1, strokeDashoffset: 1 },
                    { strokeDashoffset: 0, duration: 2.2, ease: 'power2.inOut', clearProps: 'strokeDasharray,strokeDashoffset' })
              .fromTo(orbit.querySelector('.orbit__loop'),
                    { strokeDasharray: 1, strokeDashoffset: 1 },
                    { strokeDashoffset: 0, duration: 1, ease: 'power2.out', clearProps: 'strokeDasharray,strokeDashoffset' }, 0.2)
              .from(orbit.querySelector('.orbit__echo'), { opacity: 0, duration: 1 }, 0.8)
              .from(q('.orbit-node', orbit), {
                    opacity: 0,
                    y: 14,
                    duration: 0.7,
                    ease: EASE,
                    stagger: { each: 0.12, from: 'start' }
              }, 0.5)
              .from(orbit.querySelectorAll('.orbit__intro, .orbit__center .btn'), { opacity: 0, y: 12, duration: 0.8, ease: EASE, stagger: 0.1 }, 0.9);
        });
        mm.add('(max-width: 959px)', function () {
            gsap.from(q('.orbit-node', orbit), {
                opacity: 0, x: -16, duration: 0.7, ease: EASE, stagger: 0.08,
                scrollTrigger: { trigger: orbit.querySelector('.orbit__nodes'), start: START, once: true }
            });
        });
    }

    /* Staggered lists */
    [
        ['.why__list', '.why-item'],
        ['.industry-list', '.industry'],
        ['.price-rows', '.price-row'],
        ['.process__list', '.process__list > li'],
        ['.accordion', '.accordion__item'],
        ['.service-rows', '.service-row__list li'],
        ['.steps', '.step'],
        ['.usecase-grid', '.usecase'],
        ['.principles', '.principle'],
        ['.story-steps', '.story-step'],
        ['.factor-grid', 'li'],
        ['.ad-types', 'li'],
        ['.storyboard-steps', 'li'],
        ['.package-grid', '.package'],
        ['.thinking-cols', '.thinking-col'],
        ['.platform-grid', '.platform'],
        ['.terms-list', 'li'],
        ['.notfound__links', 'li']
    ].forEach(function (pair) {
        q(pair[0]).forEach(function (list) {
            var items = list.querySelectorAll(pair[1]);
            if (!items.length) return;
            gsap.from(items, {
                opacity: 0,
                y: 24,
                duration: 0.9,
                ease: EASE,
                stagger: 0.06,
                scrollTrigger: { trigger: list, start: START, once: true }
            });
        });
    });

    /* Toolkit stage bars fill in */
    var toolkit = document.querySelector('.toolkit__list');
    if (toolkit) {
        gsap.from(toolkit.querySelectorAll('.toolkit-row__stages i.is-on'), {
            scaleX: 0,
            duration: 0.8,
            ease: 'power3.out',
            stagger: 0.05,
            scrollTrigger: { trigger: toolkit, start: START, once: true }
        });
    }

    /* Radar labels */
    var radar = document.querySelector('.radar');
    if (radar) {
        gsap.from(radar.querySelectorAll('.radar__label'), {
            opacity: 0, duration: 0.6, ease: 'power2.out', stagger: 0.08,
            scrollTrigger: { trigger: radar, start: START, once: true }
        });
        gsap.from(radar.querySelectorAll('.radar__ring'), {
            scale: 0.6, transformOrigin: '50% 50%', opacity: 0, duration: 1.2, ease: EASE, stagger: 0.1,
            scrollTrigger: { trigger: radar, start: START, once: true }
        });
    }

    /* Recalculate after fonts swap in (Anton changes line heights) */
    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(function () { window.ScrollTrigger.refresh(); });
    }
})();
