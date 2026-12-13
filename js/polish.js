'use strict';
/* Polish layer: auto-playing photo crossfades with manual previous / next. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  // Any [data-fade] block: images inside .stage cross-fade every few seconds while on screen.
  const fade = (root, { stage, caption, every = 5000 }) => {
    const imgs = $$(stage + ' img', root);
    if (imgs.length < 2) return;
    const cap = caption && $(caption, root);
    let i = Math.max(0, imgs.findIndex((im) => im.classList.contains('on'))), timer = 0, seen = false;
    const count = (window.GRC_ctrl || (() => () => {}))($('.x-ctrl', root), imgs.length, (d) => { go(i + d); restart(); });
    function go(k) {
      imgs[i].classList.toggle('on', false);
      i = (k + imgs.length) % imgs.length;
      imgs[i].classList.toggle('on', true);
      if (cap) cap.textContent = imgs[i].dataset.cap || '';
      count(i);
    }
    function restart() {
      clearInterval(timer);
      if (reduce.matches || !seen) return;
      timer = setInterval(() => go(i + 1), every);
    }
    go(i);
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; restart(); }, { threshold: .3 }).observe(root);
  };

  const peak = $('#garden-peak');
  if (peak) fade(peak, { stage: '.x-peak-stage', caption: '.x-peak-cap', every: 4800 });
  window.GRC_fade = fade;
})();
