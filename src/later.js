/* I-0003 game A v0.88.0: pictures the title does not need wait (optimization, T-1216 "the first screen fast, download less").
   window.I3LATER.run(fn): fn runs at once when the gate is open, else it waits. The gate opens on the first press or key on
   the page, or 4 s after the page has loaded (a visitor who only looks at the title and leaves does not download the table's
   art). When it opens: html gets the class 'later' (press.css hangs its pictures on it), and the queued fns run a few ms apart
   so a hundred small pictures are not asked for and decoded in one frame. Without a page (node tests) fn just runs. */
(function (root) {
  'use strict';
  const Q = [];
  let on = !root.document;
  function open() {
    if (on) return;
    on = true;
    ['pointerdown', 'keydown', 'touchstart'].forEach(function (e) { root.removeEventListener(e, open, true); });
    if (root.document.documentElement) root.document.documentElement.classList.add('later');
    Q.splice(0).forEach(function (f, i) { setTimeout(function () { try { f(); } catch (e) { /* one picture's trouble stays its own */ } }, i * 6); });
  }
  function run(fn) { if (on) fn(); else Q.push(fn); }
  if (!on) {
    ['pointerdown', 'keydown', 'touchstart'].forEach(function (e) { root.addEventListener(e, open, true); });
    const wait = function () { setTimeout(open, 4000); };
    if (root.document.readyState === 'complete') wait(); else root.addEventListener('load', wait);
  }
  root.I3LATER = { run: run, open: open, isOpen: function () { return on; } };
})(typeof window !== 'undefined' ? window : this);
