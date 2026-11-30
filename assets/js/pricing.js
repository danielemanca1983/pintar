/* ==========================================================================
   Pintar: pricing calculator (pricing page)

   Non-binding starting estimates from the published starting prices only:
     short form      £50 per video, up to 30 seconds
     long form       £100 per video
     motion graphics £200 per video, up to 60 seconds
     AI commercial   always a personalised quote
   Anything outside that scope (longer than the starting duration, footage to
   be created from scratch for an editing service, faster than standard
   delivery, a commercial) shows "This project requires a personalised quote".
   No other charges or discounts are invented.

   "Send my project details" builds a contact-page URL from the selections.
   The contact page validates every parameter against a whitelist.
   ========================================================================== */
(function () {
    'use strict';

    var form = document.querySelector('[data-calculator]');
    if (!form) return;

    var SERVICES = {
        'short-form': { label: 'short-form', price: 50, durations: [
            ['up-to-15s', 'Up to 15 seconds'], ['up-to-30s', 'Up to 30 seconds'],
            ['up-to-60s', '31 to 60 seconds'], ['1-5min', 'Over 1 minute']], maxOk: ['up-to-15s', 'up-to-30s'] },
        'long-form': { label: 'long-form', price: 100, durations: [
            ['1-5min', '1 to 5 minutes'], ['5-15min', '5 to 15 minutes'],
            ['15min-plus', 'Over 15 minutes'], ['not-sure', 'Not sure yet']], maxOk: ['1-5min', '5-15min', '15min-plus', 'not-sure'] },
        'motion-graphics': { label: 'motion graphics', price: 200, durations: [
            ['up-to-15s', 'Up to 15 seconds'], ['up-to-30s', 'Up to 30 seconds'],
            ['up-to-60s', 'Up to 60 seconds'], ['1-5min', 'Over 1 minute']], maxOk: ['up-to-15s', 'up-to-30s', 'up-to-60s'] },
        'commercial': { label: 'AI commercial', price: null, durations: [
            ['up-to-15s', 'Up to 15 seconds'], ['up-to-30s', 'Up to 30 seconds'],
            ['up-to-60s', 'Up to 60 seconds'], ['1-5min', 'Over 1 minute']], maxOk: [] }
    };

    var countInput = form.querySelector('#calc-count');
    var durationSelect = form.querySelector('[data-duration]');
    var result = form.querySelector('[data-calc-result]');
    var labelEl = form.querySelector('[data-calc-label]');
    var amountEl = form.querySelector('[data-calc-amount]');
    var detailEl = form.querySelector('[data-calc-detail]');
    var notesEl = form.querySelector('[data-calc-notes]');
    var send = form.querySelector('[data-calc-send]');
    var contactBase = send.getAttribute('href');

    function value(name) {
        var el = form.querySelector('[name="' + name + '"]:checked') || form.querySelector('[name="' + name + '"]');
        return el ? el.value : '';
    }
    function ratios() {
        return Array.prototype.slice.call(form.querySelectorAll('[name="ratios"]:checked')).map(function (c) { return c.value; });
    }
    function count() {
        var n = parseInt(countInput.value, 10);
        if (isNaN(n) || n < 1) n = 1;
        if (n > 50) n = 50;
        return n;
    }

    function fillDurations(service) {
        var current = durationSelect.value;
        durationSelect.innerHTML = '';
        SERVICES[service].durations.forEach(function (d) {
            var o = document.createElement('option');
            o.value = d[0];
            o.textContent = d[1];
            durationSelect.appendChild(o);
        });
        // Keep the previous choice only if it is within the new service's starting scope,
        // so switching service never silently carries an out-of-scope duration across.
        var keep = SERVICES[service].maxOk.indexOf(current) !== -1;
        durationSelect.value = keep ? current : SERVICES[service].durations[service === 'long-form' ? 0 : 1][0];
    }

    function note(text) {
        var s = document.createElement('span');
        s.textContent = text;
        notesEl.appendChild(s);
    }

    function update() {
        var service = value('service');
        var cfg = SERVICES[service];
        var n = count();
        var duration = durationSelect.value;
        var footage = value('footage');
        var timeframe = value('timeframe');
        var reasons = [];

        if (service === 'commercial') reasons.push('AI commercials are always quoted individually.');
        if (cfg.maxOk.indexOf(duration) === -1 && service !== 'commercial') {
            reasons.push(service === 'short-form'
                ? 'Short form covers videos up to 30 seconds.'
                : 'Motion graphics starting scope covers up to 60 seconds.');
        }
        if (footage === 'scratch' && (service === 'short-form' || service === 'long-form')) {
            reasons.push('Creating original footage from scratch goes beyond editing existing footage.');
        }
        if (timeframe === 'urgent') reasons.push('Delivery faster than standard needs confirming first.');

        notesEl.innerHTML = '';
        if (reasons.length) {
            result.classList.add('is-quote');
            labelEl.textContent = 'Personalised quote';
            amountEl.textContent = 'This project requires a personalised quote';
            detailEl.textContent = n + ' ' + cfg.label + ' video' + (n === 1 ? '' : 's');
            reasons.forEach(note);
            note('Send your details and I will reply with a clear price.');
            result.setAttribute('data-estimate', 'quote');
        } else {
            var total = cfg.price * n;
            result.classList.remove('is-quote');
            labelEl.textContent = 'Starting estimate';
            amountEl.textContent = '£' + total.toLocaleString('en-GB');
            detailEl.textContent = n + ' ' + cfg.label + ' video' + (n === 1 ? '' : 's') + ' × £' + cfg.price;
            if (service === 'long-form') note('Final long-form pricing depends on duration and footage.');
            if (n > 1) note('Multiple-video projects can be quoted individually, so the final price may differ.');
            note('Revisions are included within the agreed scope. Non-binding estimate.');
            result.setAttribute('data-estimate', String(total));
        }

        // Build the hand-off URL to the contact form
        var params = new URLSearchParams();
        params.set('service', service);
        params.set('count', String(n));
        params.set('duration', duration);
        params.set('footage', footage === 'scratch' ? 'scratch' : 'existing');
        params.set('platform', value('platform'));
        params.set('timeframe', timeframe);
        var r = ratios();
        if (r.length) params.set('ratios', r.join(','));
        params.set('estimate', result.getAttribute('data-estimate'));
        send.setAttribute('href', contactBase + '?' + params.toString());
    }

    form.addEventListener('change', function (e) {
        if (e.target.name === 'service') fillDurations(e.target.value);
        update();
    });
    form.addEventListener('input', function (e) { if (e.target === countInput) update(); });
    countInput.addEventListener('blur', function () { countInput.value = count(); update(); });

    form.querySelectorAll('.stepper [data-step]').forEach(function (btn) {
        btn.addEventListener('click', function () {
            countInput.value = Math.min(50, Math.max(1, count() + Number(btn.getAttribute('data-step'))));
            update();
        });
    });

    form.addEventListener('submit', function (e) { e.preventDefault(); });

    fillDurations(value('service'));
    update();
})();
