/* ==========================================================================
   Pintar: contact form (contact page)

   1. Prefill from the pricing calculator or a service CTA (?service=…).
      Every URL parameter is checked against a whitelist (the form's own
      option values) before use, and only written with .value/.textContent.
   2. Accessible validation: error summary with links, inline messages,
      aria-invalid, focus management. Only essential fields are required.
   3. No live endpoint exists in the prototype. A valid submission shows an
      honest "not sent" panel with a copyable summary. Nothing is transmitted.
   ========================================================================== */
(function () {
    'use strict';

    var form = document.querySelector('[data-contact-form]');
    if (!form) return;

    var errorsBox = form.querySelector('[data-form-errors]');
    var resultBox = document.querySelector('[data-form-result]');
    var summaryEl = document.querySelector('[data-form-summary]');
    var estimateField = form.querySelector('[data-estimate-field]');
    var estimateBox = document.querySelector('[data-estimate-summary]');
    var estimateText = document.querySelector('[data-estimate-text]');
    var submitted = false;

    var LABELS = { 'short-form': 'short-form', 'long-form': 'long-form', 'motion-graphics': 'motion graphics', 'commercial': 'AI commercial', 'not-sure': 'not sure yet' };
    var TIMEFRAMES = { standard: 'Standard delivery', week: 'Within a week', flexible: 'Flexible', urgent: 'Faster than standard delivery' };
    var RATIOS = ['9:16', '16:9', '1:1', '4:5'];

    function optionValues(select) {
        return Array.prototype.slice.call(select.options).map(function (o) { return o.value; }).filter(Boolean);
    }
    function optionText(select, value) {
        var o = Array.prototype.slice.call(select.options).filter(function (x) { return x.value === value; })[0];
        return o ? o.textContent : value;
    }

    /* ---------- 1. prefill ---------- */
    function prefill() {
        var q = new URLSearchParams(window.location.search);
        if (!q.toString()) return;
        var service = form.elements.service;
        var duration = form.elements.duration;
        var platform = form.elements.platform;
        var picked = {};

        if (optionValues(service).indexOf(q.get('service')) !== -1) { service.value = q.get('service'); picked.service = q.get('service'); }
        var n = parseInt(q.get('count'), 10);
        if (/^\d{1,2}$/.test(q.get('count') || '') && n >= 1 && n <= 50) { form.elements.count.value = n; picked.count = n; }
        if (optionValues(duration).indexOf(q.get('duration')) !== -1) { duration.value = q.get('duration'); picked.duration = optionText(duration, q.get('duration')); }
        if (optionValues(platform).indexOf(q.get('platform')) !== -1) { platform.value = q.get('platform'); picked.platform = optionText(platform, q.get('platform')); }
        var footage = q.get('footage');
        if (footage === 'existing' || footage === 'scratch') {
            var radio = form.querySelector('[name="footage"][value="' + footage + '"]');
            if (radio) radio.checked = true;
            picked.footage = footage === 'existing' ? 'Has footage or assets' : 'Create from scratch';
        }
        if (TIMEFRAMES[q.get('timeframe')]) picked.timeframe = TIMEFRAMES[q.get('timeframe')];
        var ratios = (q.get('ratios') || '').split(',').filter(function (r) { return RATIOS.indexOf(r) !== -1; });
        if (ratios.length) picked.ratios = ratios.join(', ');
        var est = q.get('estimate');
        if (est === 'quote') picked.estimate = 'Personalised quote needed';
        else if (/^\d{2,5}$/.test(est || '') && Number(est) <= 10000) picked.estimate = 'Starting estimate £' + Number(est).toLocaleString('en-GB');

        // Only show the calculator summary when the visit came from the calculator
        if (picked.estimate) {
            var parts = [];
            if (picked.count && picked.service) parts.push(picked.count + ' × ' + LABELS[picked.service] + ' video' + (picked.count === 1 ? '' : 's'));
            if (picked.duration) parts.push(picked.duration);
            if (picked.footage) parts.push(picked.footage);
            if (picked.platform) parts.push(picked.platform);
            if (picked.ratios) parts.push('Ratios: ' + picked.ratios);
            if (picked.timeframe) parts.push(picked.timeframe);
            parts.push(picked.estimate);
            var text = parts.join(' / ');
            estimateText.textContent = text + '. These details have been added to the form below. You can change them.';
            estimateBox.hidden = false;
            estimateField.value = text;
        }
    }

    /* ---------- 2. validation ---------- */
    function isUrl(v) {
        try { var u = new URL(v); return u.protocol === 'http:' || u.protocol === 'https:'; } catch (e) { return false; }
    }
    var RULES = {
        name: function (f) { return f.value.trim().length >= 2 ? '' : 'Enter your name.'; },
        email: function (f) {
            var v = f.value.trim();
            if (!v) return 'Enter your email address.';
            return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Enter an email address in the format name@example.com.';
        },
        website: function (f) { return !f.value.trim() || isUrl(f.value.trim()) ? '' : 'Enter a full web address starting with https://, or leave it blank.'; },
        service: function (f) { return f.value ? '' : 'Choose a service, or "Not sure yet".'; },
        count: function (f) {
            if (!f.value) return '';
            var n = Number(f.value);
            return Number.isInteger(n) && n >= 1 && n <= 50 ? '' : 'Enter a whole number of videos between 1 and 50.';
        },
        date: function (f) {
            if (!f.value) return '';
            var today = new Date(); today.setHours(0, 0, 0, 0);
            return new Date(f.value + 'T00:00:00') >= today ? '' : 'Choose a date that is today or later.';
        },
        description: function (f) {
            var len = f.value.trim().length;
            if (!len) return 'Describe your project.';
            return len >= 20 ? '' : 'Add a little more detail, at least 20 characters.';
        },
        assets: function (f) { return !f.value.trim() || isUrl(f.value.trim()) ? '' : 'Enter a full link starting with https://, or leave it blank.'; },
        privacy: function (f) { return f.checked ? '' : 'Confirm you have read the privacy policy.'; }
    };

    function check(name) {
        var field = form.elements[name];
        var msg = RULES[name](field);
        var wrap = field.closest('.field');
        var err = form.querySelector('[data-error-for="' + name + '"]');
        if (err) err.textContent = msg;
        if (msg) field.setAttribute('aria-invalid', 'true'); else field.removeAttribute('aria-invalid');
        if (wrap) wrap.classList.toggle('is-invalid', !!msg);
        return msg;
    }

    function validateAll() {
        var list = errorsBox.querySelector('ul');
        list.innerHTML = '';
        var first = null;
        Object.keys(RULES).forEach(function (name) {
            var msg = check(name);
            if (msg) {
                var li = document.createElement('li');
                var a = document.createElement('a');
                var field = form.elements[name];
                a.href = '#' + field.id;
                a.textContent = msg;
                a.addEventListener('click', function (e) { e.preventDefault(); field.focus(); });
                li.appendChild(a);
                list.appendChild(li);
                if (!first) first = field;
            }
        });
        errorsBox.hidden = !first;
        return !first;
    }

    form.addEventListener('blur', function (e) {
        if (submitted && RULES[e.target.name]) check(e.target.name);
    }, true);
    form.addEventListener('change', function (e) {
        if (submitted && RULES[e.target.name]) check(e.target.name);
    });

    /* ---------- 3. honest prototype submission ---------- */
    function summary() {
        var f = form.elements;
        var footage = form.querySelector('[name="footage"]:checked');
        var lines = [
            'Name: ' + f.name.value.trim(),
            'Email: ' + f.email.value.trim(),
            f.company.value.trim() && 'Company or brand: ' + f.company.value.trim(),
            f.website.value.trim() && 'Website: ' + f.website.value.trim(),
            'Service: ' + optionText(f.service, f.service.value),
            f.count.value && 'Number of videos: ' + f.count.value,
            f.duration.value && 'Duration: ' + optionText(f.duration, f.duration.value),
            f.platform.value && 'Platform: ' + optionText(f.platform, f.platform.value),
            f.budget.value && 'Budget: ' + optionText(f.budget, f.budget.value),
            f.date.value && 'Preferred date: ' + new Date(f.date.value + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }),
            footage && 'Footage: ' + footage.nextElementSibling.textContent,
            f.assets.value.trim() && 'Assets: ' + f.assets.value.trim(),
            estimateField.value && 'From calculator: ' + estimateField.value,
            '',
            'Project description:',
            f.description.value.trim()
        ];
        return lines.filter(function (l) { return l !== false && l !== undefined && l !== null; }).join('\n');
    }

    form.addEventListener('submit', function (e) {
        e.preventDefault();
        submitted = true;
        if (!validateAll()) {
            errorsBox.setAttribute('tabindex', '-1');
            errorsBox.focus();
            return;
        }
        summaryEl.textContent = summary();
        form.hidden = true;
        resultBox.hidden = false;
        resultBox.focus();
    });

    document.querySelector('[data-edit-form]').addEventListener('click', function () {
        resultBox.hidden = true;
        form.hidden = false;
        form.elements.name.focus();
    });

    document.querySelector('[data-copy-summary]').addEventListener('click', function () {
        var status = document.querySelector('[data-copy-status]');
        var text = summaryEl.textContent;
        function done(ok) { status.textContent = ok ? 'Summary copied to your clipboard.' : 'Copy failed. Select the text above and copy it manually.'; }
        if (navigator.clipboard && window.isSecureContext) {
            navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
        } else {
            var range = document.createRange();
            range.selectNodeContents(summaryEl);
            var sel = window.getSelection();
            sel.removeAllRanges();
            sel.addRange(range);
            try { done(document.execCommand('copy')); } catch (err) { done(false); }
        }
    });

    prefill();
})();
