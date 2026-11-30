/* ==========================================================================
   Pintar: video (no dependencies)

   1. Ambient loops
      <div data-video id="x"><img poster><video><source data-src>…</video></div>
      <button data-video-toggle="x">
      Sources load when the clip first enters the viewport, play while visible,
      pause off screen. No autoplay with reduced motion or Save-Data. A visitor's
      pause sticks. Every loop has a Play/Pause control (WCAG 2.2.2).

   2. Video dialog (one shared <dialog data-video-dialog> per page)
      <button data-video-modal="path.mp4" data-video-poster="…" data-video-title="…">
      Opens a modal player, moves focus into it, closes on Escape, the close
      button or the backdrop, stops playback and returns focus to the trigger.
      With no src it shows the dialog's placeholder content instead.
   ========================================================================== */
(function () {
    'use strict';

    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    function initLoops() {
        var saveData = navigator.connection && navigator.connection.saveData;
        var autoplay = !reduceMotion.matches && !saveData;

        document.querySelectorAll('[data-video]').forEach(function (box) {
            var video = box.querySelector('video');
            if (!video) return;
            var toggle = box.id ? document.querySelector('[data-video-toggle="' + box.id + '"]') : null;
            var label = toggle && toggle.querySelector('[data-video-toggle-label]');
            var loaded = false;
            var userPaused = !autoplay;

            function load() {
                if (loaded) return;
                video.querySelectorAll('source[data-src]').forEach(function (s) { s.src = s.getAttribute('data-src'); });
                video.load();
                loaded = true;
            }
            function play() {
                load();
                var p = video.play();
                if (p && p.catch) p.catch(function () {});
            }
            function sync() {
                if (!toggle) return;
                var paused = video.paused;
                toggle.classList.toggle('is-paused', paused);
                toggle.setAttribute('aria-label', paused ? 'Play video' : 'Pause video');
                if (label) label.textContent = paused ? 'Play' : 'Pause';
            }

            video.addEventListener('playing', function () { box.classList.add('is-playing'); sync(); });
            video.addEventListener('pause', sync);
            sync();

            if (toggle) {
                toggle.addEventListener('click', function (e) {
                    e.preventDefault();
                    e.stopPropagation();
                    if (video.paused) { userPaused = false; play(); }
                    else { userPaused = true; video.pause(); }
                });
            }

            if ('IntersectionObserver' in window) {
                new IntersectionObserver(function (entries) {
                    var visible = entries[0].isIntersecting;
                    if (visible && !userPaused) play();
                    else if (!visible && !video.paused) video.pause();
                }, { threshold: 0.2 }).observe(box);
            }
        });
    }

    function initDialog() {
        var dialog = document.querySelector('[data-video-dialog]');
        if (!dialog) return;
        var stage = dialog.querySelector('[data-video-stage]');
        var placeholder = dialog.querySelector('[data-video-placeholder]');
        var title = dialog.querySelector('[data-video-dialog-title]');
        var closeBtn = dialog.querySelector('[data-video-close]');
        var defaultTitle = title ? title.textContent : '';
        var opener = null;
        var video = null;

        function open(trigger) {
            opener = trigger;
            var src = trigger.getAttribute('data-video-modal');
            if (title) title.textContent = trigger.getAttribute('data-video-title') || defaultTitle;
            if (src) {
                video = document.createElement('video');
                video.src = src;
                video.controls = true;
                video.playsInline = true;
                video.muted = true;
                video.preload = 'metadata';
                var poster = trigger.getAttribute('data-video-poster');
                if (poster) video.poster = poster;
                if (placeholder) placeholder.hidden = true;
                stage.appendChild(video);
            } else if (placeholder) {
                placeholder.hidden = false;
            }
            if (typeof dialog.showModal === 'function') dialog.showModal();
            else dialog.setAttribute('open', '');
            document.body.classList.add('is-locked');
            closeBtn.focus();
            if (video && !reduceMotion.matches) {
                var p = video.play();
                if (p && p.catch) p.catch(function () {});
            }
        }

        document.addEventListener('click', function (e) {
            var trigger = e.target.closest('[data-video-modal]');
            if (!trigger) return;
            e.preventDefault();
            open(trigger);
        });
        closeBtn.addEventListener('click', function () { dialog.close(); });
        dialog.addEventListener('click', function (e) { if (e.target === dialog) dialog.close(); });
        dialog.addEventListener('close', function () {
            document.body.classList.remove('is-locked');
            if (video) {
                video.pause();
                video.removeAttribute('src');
                video.load();
                video.remove();
                video = null;
            }
            if (opener && document.contains(opener)) opener.focus();
            opener = null;
        });
    }

    initLoops();
    initDialog();
})();
