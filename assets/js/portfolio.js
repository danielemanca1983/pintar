/* ==========================================================================
   Pintar: portfolio category filter (work page)
   Toggle buttons (aria-pressed) filter cards by data-categories, announce the
   result count, and keep the choice in the URL (?category=…) so it can be
   shared and survives a reload. Without JS every project is shown.
   ========================================================================== */
(function () {
    'use strict';

    var root = document.querySelector('[data-filter-root]');
    var grid = document.querySelector('[data-filter-grid]');
    if (!root || !grid) return;

    var chips = Array.prototype.slice.call(root.querySelectorAll('[data-filter]'));
    var items = Array.prototype.slice.call(grid.querySelectorAll('[data-categories]'));
    var status = root.querySelector('[data-filter-status]');
    var empty = document.querySelector('[data-filter-empty]');
    var valid = chips.map(function (c) { return c.getAttribute('data-filter'); });

    function apply(filter, updateUrl) {
        if (valid.indexOf(filter) === -1) filter = 'all';
        var shown = 0;
        chips.forEach(function (c) { c.setAttribute('aria-pressed', String(c.getAttribute('data-filter') === filter)); });
        items.forEach(function (item) {
            var match = filter === 'all' || item.getAttribute('data-categories').split(' ').indexOf(filter) !== -1;
            item.hidden = !match;
            if (match) shown++;
            // Pause any loop that has just been hidden
            if (!match) { var v = item.querySelector('video'); if (v && !v.paused) v.pause(); }
        });
        grid.classList.toggle('is-filtered', filter !== 'all');
        if (status) status.textContent = 'Showing ' + shown + ' of ' + items.length + ' project' + (items.length === 1 ? '' : 's');
        if (empty) empty.hidden = shown !== 0;
        if (updateUrl && window.history && history.replaceState) {
            var url = new URL(window.location.href);
            if (filter === 'all') url.searchParams.delete('category'); else url.searchParams.set('category', filter);
            history.replaceState(null, '', url.toString());
        }
        if (updateUrl && window.ScrollTrigger) { try { window.ScrollTrigger.refresh(); } catch (e) { /* not registered yet */ } }
    }

    chips.forEach(function (chip) {
        chip.addEventListener('click', function () { apply(chip.getAttribute('data-filter'), true); });
    });

    var initial = new URLSearchParams(window.location.search).get('category');
    apply(initial || 'all', false);
})();
