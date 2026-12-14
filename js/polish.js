'use strict';
/* Polish layer: auto-playing photo crossfades with manual previous / next. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduce = ({ matches: false });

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
      if (!seen) return;
      timer = setInterval(() => go(i + 1), every);
    }
    go(i);
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; restart(); }, { threshold: .12 }).observe(root);
  };

  const peak = $('#garden-peak');
  if (peak) fade(peak, { stage: '.x-peak-stage', caption: '.x-peak-cap', every: 4800 });
  const nextShow = $('#next-show');
  if (nextShow) fade(nextShow, { stage: '.x-next-stage', caption: '.x-next-cap', every: 4600 });
  window.GRC_fade = fade;

  // Reveals: every chapter's blocks rise in as they scroll into view; photos settle from a slight zoom.
  const blocks = [];
  $$('main > section.chapter').forEach((sec) => {
    if (sec.matches('#home, #origin')) return;
    $$(':scope > .wrap > :not(.chapter-head), :scope > .x-wall', sec).forEach((el, k) => {
      el.classList.add('x-rv');
      el.style.setProperty('--rv', Math.min(k, 3));
      $$('img', el).forEach((im) => {
        if (!im.closest('.x-reel-stage, .x-peak-stage, .x-next-stage, .compare, .x-wall, .x-out-stage, .stage-photos, .x-team-photos, .x-path')) im.classList.add('x-settle');
      });
      blocks.push(el);
    });
  });
  const heads = $$('main .chapter-head');
  if ('IntersectionObserver' in window) {
    document.documentElement.classList.add('x-rv-ready');
    const seen = new IntersectionObserver((list) => list.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add(e.target.classList.contains('chapter-head') ? 'x-head-in' : 'x-rv-in');
      seen.unobserve(e.target);
    }), { threshold: .08, rootMargin: '0px 0px -6% 0px' });
    blocks.concat(heads).forEach((el) => seen.observe(el));
  }

  // A soft light that drifts slowly across the dark green chapters.
  // The leaf chapters (origin, act cards, memorial) keep their leaves; the blurred circles live on the other green chapters.
  const dark = ['crew', 'garden', 'pathways', 'gallery'].map((id) => document.getElementById(id)).filter(Boolean);
  const light = ['gap', 'build', 'team', 'club', 'systems', 'impact', 'cas', 'library', 'next'].map((id) => document.getElementById(id)).filter(Boolean);
  const lit = dark.concat(light);
  // Soft beige motes, like dust in late sun: each with its own size, place and pace.
  const rnd = (a, b) => a + Math.random() * (b - a);
  // Three kinds: small bright specks, medium soft circles, and a few big faint ones.
  const motes = (n) => Array.from({ length: n }, (_, k) => {
    const kind = k % 6 === 0 ? 'big' : k % 3 === 1 ? 'mid' : k % 3 === 2 ? 'small' : 'dot';
    const size = { big: rnd(240, 380), mid: rnd(90, 190), small: rnd(40, 80), dot: rnd(10, 30) }[kind];
    const o = { big: rnd(.35, .6), mid: rnd(.5, .9), small: rnd(.55, .95), dot: rnd(.6, 1) }[kind];
    const core = Math.round(rnd(0, kind === 'big' ? 20 : 52));
    const reach = kind === 'big' ? 200 : 340;
    return `<s class="m-${kind}" style="--x:${rnd(2, 96).toFixed(1)}%;--y:${rnd(4, 92).toFixed(1)}%;--s:${Math.round(size)}px;--core:${core}%;--d:${rnd(10, 22).toFixed(1)}s;--dl:${(-rnd(0, 22)).toFixed(1)}s;--dx:${Math.round(rnd(-reach, reach))}px;--dy:${Math.round(rnd(-reach * .6, reach * .6))}px;--o:${o.toFixed(2)}"></s>`;
  }).join('');
  lit.forEach((sec) => {
    if (sec.querySelector(':scope > .x-shine')) return;
    const n = light.includes(sec) ? (innerWidth < 700 ? 4 : 8) : (innerWidth < 700 ? 8 : 18);
    sec.insertAdjacentHTML('afterbegin', `<i class="x-shine${light.includes(sec) ? ' x-shine-light' : ''}" aria-hidden="true"><b></b>${motes(n)}</i>`);
  });
  // Only animate the light while the section is on screen.
  const live = new IntersectionObserver((list) => list.forEach((e) => e.target.classList.toggle('x-live', e.isIntersecting)));
  lit.forEach((sec) => live.observe(sec));

  // Epilogue: the name arrives letter by letter, the quote word by word.
  let ci = 0;
  $$('#memory h2 > span').forEach((part) => {
    part.setAttribute('aria-hidden', 'true');
    part.innerHTML = [...part.textContent].map((ch) => `<span class="ch" data-c="${ch}" style="--i:${ci++}">${ch}</span>`).join('');
  });
  const q = $('#memory blockquote p');
  if (q) q.innerHTML = q.textContent.split(' ').map((w, k) => `<span class="w" style="--i:${k}">${w}</span>`).join(' ');

  // Epilogue: the closing line changes every few seconds while the quote stays.
  const say = $$('#memory .x-epi-say span');
  if (say.length > 1) {
    let k = 0, t = 0;
    const tick = () => { say[k].classList.remove('on'); k = (k + 1) % say.length; say[k].classList.add('on'); };
    new IntersectionObserver(([e]) => { clearInterval(t); if (e.isIntersecting) t = setInterval(tick, 4800); }, { threshold: .1 }).observe($('#memory'));
  }

  // Fine line arrows in place of the text glyphs (↗ ↘ ↓ → ←) on buttons and links.
  const paths = {
    '↗': 'M4 12 12 4M5.5 4H12v6.5', '↘': 'M4 4l8 8M12 5.5V12H5.5', '↓': 'M8 2.5v11M3.5 9 8 13.5 12.5 9',
    '→': 'M2.5 8h11M9 3.5 13.5 8 9 12.5', '←': 'M13.5 8h-11M7 3.5 2.5 8 7 12.5', '↑': 'M8 13.5v-11M3.5 7 8 2.5 12.5 7'
  };
  const swapArrows = (root) => $$('span[aria-hidden="true"], i[aria-hidden="true"]', root).forEach((sp) => {
    const t = sp.textContent.trim();
    if (!paths[t] || sp.children.length) return;
    sp.classList.add('x-arrow');
    sp.innerHTML = `<svg viewBox="0 0 16 16" width="1em" height="1em"><path d="${paths[t]}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  });
  swapArrows(document);
  new MutationObserver((list) => list.forEach((m) => m.addedNodes.forEach((n) => n.nodeType === 1 && swapArrows(n))))
    .observe(document.body, { childList: true, subtree: true });
})();
