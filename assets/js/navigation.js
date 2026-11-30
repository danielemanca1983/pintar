/* ==========================================================================
   Pintar: navigation (no dependencies)
   Sticky header, Services dropdown, mobile menu.
   ========================================================================== */
(function () {
    'use strict';

    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    var desktopNav = window.matchMedia('(min-width: 1180px)');

    /* Sticky header: border once scrolled, hides on scroll down */
    function initHeader() {
        var header = document.querySelector('[data-header]');
        if (!header) return;
        var lastY = window.scrollY;
        var ticking = false;

        function update() {
            var y = window.scrollY;
            var menuOpen = document.body.classList.contains('is-locked');
            header.classList.toggle('is-scrolled', y > 8);
            var goingDown = y > lastY && y > 480;
            header.classList.toggle('is-hidden', goingDown && !menuOpen && !header.contains(document.activeElement));
            lastY = y;
            ticking = false;
        }

        window.addEventListener('scroll', function () {
            if (!ticking) { window.requestAnimationFrame(update); ticking = true; }
        }, { passive: true });
        update();
    }

    /* Services dropdown: click, hover (fine pointers), keyboard, outside click */
    function initDropdowns() {
        document.querySelectorAll('[data-dropdown-toggle]').forEach(function (toggle) {
            var menu = document.getElementById(toggle.getAttribute('aria-controls'));
            var item = toggle.closest('.has-dropdown');
            if (!menu || !item) return;
            var hoverTimer;

            function open() { toggle.setAttribute('aria-expanded', 'true'); menu.classList.add('is-open'); }
            function close() { toggle.setAttribute('aria-expanded', 'false'); menu.classList.remove('is-open'); }
            function isOpen() { return toggle.getAttribute('aria-expanded') === 'true'; }
            function links() { return Array.prototype.slice.call(menu.querySelectorAll('a')); }

            toggle.addEventListener('click', function () { isOpen() ? close() : open(); });
            toggle.addEventListener('keydown', function (e) {
                if (e.key === 'ArrowDown') { e.preventDefault(); open(); links()[0].focus(); }
            });
            menu.addEventListener('keydown', function (e) {
                var list = links();
                var i = list.indexOf(document.activeElement);
                if (e.key === 'ArrowDown') { e.preventDefault(); list[(i + 1) % list.length].focus(); }
                if (e.key === 'ArrowUp') { e.preventDefault(); list[(i - 1 + list.length) % list.length].focus(); }
                if (e.key === 'Home') { e.preventDefault(); list[0].focus(); }
                if (e.key === 'End') { e.preventDefault(); list[list.length - 1].focus(); }
            });
            item.addEventListener('keydown', function (e) {
                if (e.key === 'Escape' && isOpen()) { close(); toggle.focus(); }
            });
            item.addEventListener('focusout', function (e) {
                if (!item.contains(e.relatedTarget)) close();
            });
            if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
                item.addEventListener('mouseenter', function () { clearTimeout(hoverTimer); open(); });
                item.addEventListener('mouseleave', function () { hoverTimer = setTimeout(close, 160); });
            }
            document.addEventListener('click', function (e) {
                if (!item.contains(e.target)) close();
            });
        });
    }

    /* Mobile menu: hidden attribute + class for transition, focus trap */
    function initMobileMenu() {
        var toggle = document.querySelector('[data-menu-toggle]');
        var menu = document.querySelector('[data-mobile-menu]');
        if (!toggle || !menu) return;
        var label = toggle.querySelector('[data-menu-label]');

        function focusables() {
            return [toggle].concat(Array.prototype.slice.call(menu.querySelectorAll('a[href], button:not([disabled])')));
        }
        function open() {
            menu.hidden = false;
            toggle.setAttribute('aria-expanded', 'true');
            if (label) label.textContent = 'Close';
            document.body.classList.add('is-locked');
            window.requestAnimationFrame(function () { menu.classList.add('is-open'); });
            var first = menu.querySelector('a');
            if (first) setTimeout(function () { first.focus(); }, 60);
        }
        function close(returnFocus) {
            toggle.setAttribute('aria-expanded', 'false');
            if (label) label.textContent = 'Menu';
            document.body.classList.remove('is-locked');
            menu.classList.remove('is-open');
            setTimeout(function () {
                if (toggle.getAttribute('aria-expanded') === 'false') menu.hidden = true;
            }, reduceMotion.matches ? 0 : 320);
            if (returnFocus) toggle.focus();
        }

        toggle.addEventListener('click', function () {
            toggle.getAttribute('aria-expanded') === 'true' ? close(false) : open();
        });
        document.addEventListener('keydown', function (e) {
            if (toggle.getAttribute('aria-expanded') !== 'true') return;
            if (e.key === 'Escape') { close(true); return; }
            if (e.key === 'Tab') {
                var items = focusables();
                var first = items[0];
                var last = items[items.length - 1];
                if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
                else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
            }
        });
        menu.addEventListener('click', function (e) { if (e.target.closest('a')) close(false); });
        desktopNav.addEventListener('change', function (e) {
            if (e.matches && toggle.getAttribute('aria-expanded') === 'true') close(false);
        });
    }

    initHeader();
    initDropdowns();
    initMobileMenu();
})();
