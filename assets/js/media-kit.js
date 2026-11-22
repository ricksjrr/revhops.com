/* ==========================================================================
   RevHops — /media-kit

   The copy buttons, and nothing else. Two kinds:

     data-copy-target="#id"   copies that element's text, so what is pasted
                              is exactly what is on the page
     data-copy-text="#304157" copies the literal value

   The button's own label (its [data-copy-label] span) reads "Copied" for a
   moment, and one shared live region on the page says it for a screen
   reader. If the clipboard refuses, which it can outside https or in an
   old browser, the text is selected instead so Cmd+C finishes the job.

   Loaded on this page only, via `scripts` in tools/build-pages.js, and in
   the STAMP hash there so an edit here busts the cache.
   ========================================================================== */
(function () {
  'use strict';

  var buttons = document.querySelectorAll('[data-copy-target], [data-copy-text]');
  if (!buttons.length) return;

  var status = document.querySelector('[data-copy-status]');

  function say(msg) {
    if (!status) return;
    status.textContent = '';
    /* a tick later, so the same message twice in a row is still announced */
    setTimeout(function () { status.textContent = msg; }, 30);
  }

  function fallback(text) {
    return new Promise(function (resolve, reject) {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '0';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      ok ? resolve() : reject();
    });
  }

  function copy(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(function () { return fallback(text); });
    }
    return fallback(text);
  }

  function selectEl(el) {
    try {
      var r = document.createRange();
      r.selectNodeContents(el);
      var s = window.getSelection();
      s.removeAllRanges();
      s.addRange(r);
    } catch (e) { /* nothing else to try */ }
  }

  Array.prototype.forEach.call(buttons, function (btn) {
    var label = btn.querySelector('[data-copy-label]') || btn;
    var idle = label.textContent;
    var timer = null;

    btn.addEventListener('click', function () {
      var sel = btn.getAttribute('data-copy-target');
      var src = sel ? document.querySelector(sel) : null;
      var text = src ? src.textContent.replace(/\s+/g, ' ').trim()
                     : btn.getAttribute('data-copy-text');
      if (!text) return;

      copy(text).then(function () {
        label.textContent = 'Copied';
        btn.classList.add('is-copied');
        say('Copied to the clipboard');
      }, function () {
        if (src) selectEl(src);
        label.textContent = 'Press Cmd+C';
        say('Selected. Press Command C or Control C to copy.');
      });

      clearTimeout(timer);
      timer = setTimeout(function () {
        label.textContent = idle;
        btn.classList.remove('is-copied');
      }, 1800);
    });
  });
})();
