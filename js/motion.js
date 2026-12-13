'use strict';
/* Motion layer: drifting leaves, headline reveals, staggered entrances, counters, ambient movement. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const small = matchMedia('(max-width: 700px)');
  const rnd = (a, b) => a + Math.random() * (b - a);
  const once = (els, fn, opts = { threshold: .15, rootMargin: '0px 0px -6% 0px' }) => {
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { fn(e.target); io.unobserve(e.target); }
    }), opts);
    els.forEach((el) => io.observe(el));
  };

  /* ---- leaves and pollen ---- */
  const palettes = [['#245c2e', '#6fa653', '#cfe3a2'], ['#8aa95a', '#d3e09a', '#fff6cf'], ['#b9832a', '#f3d27c', '#fff0b8'], ['#315f22', '#86a947', '#e1eeb0']];
  const leafArt = ([a, b, v]) => 'url("data:image/svg+xml,' + encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='${a}'/><stop offset='1' stop-color='${b}'/></linearGradient></defs><path d='M50 3C84 24 92 62 50 97C8 62 16 24 50 3Z' fill='url(#g)'/><path d='M50 8V94' stroke='${v}' stroke-width='1.6' fill='none' opacity='.55'/><path d='M50 30L32 44M50 44L30 60M50 58L34 72M50 30L68 44M50 44L70 60M50 58L66 72' stroke='${v}' stroke-width='1.1' fill='none' opacity='.35'/></svg>`) + '")';
  function populate(layer, leaves, motes) {
    if (!layer || reduce.matches) return;
    const h = layer.parentElement.offsetHeight || 700;
    for (let i = 0; i < leaves; i++) {
      const size = rnd(20, 54);
      const el = document.createElement('span');
      el.className = 'drift';
      const far = size < 30, near = size > 44;
      el.style.cssText = `--x:${rnd(4, 94).toFixed(1)}%;--size:${size.toFixed(0)}px;--dur:${rnd(22, 36).toFixed(1)}s;--delay:${(-rnd(0, 34)).toFixed(1)}s;--sway:${rnd(4, 7).toFixed(1)}s;--amp:${rnd(18, 46).toFixed(0)}px;--rot:${rnd(16, 40).toFixed(0)}deg;--blur:${far ? 1.2 : near ? 3.2 : .3}px;--o:${far ? .5 : near ? .45 : .85};--fall:${Math.round(h * 1.12)}px;--shift:${Math.round(rnd(-120, 120))}px;--art:${leafArt(palettes[i % palettes.length])}`;
      el.innerHTML = '<i></i>';
      layer.appendChild(el);
    }
    for (let i = 0; i < motes; i++) {
      const el = document.createElement('span');
      el.className = 'mote';
      el.style.cssText = `--x:${rnd(2, 98).toFixed(1)}%;--y:${rnd(0, 60).toFixed(0)}%;--size:${rnd(4, 11).toFixed(0)}px;--dur:${rnd(9, 17).toFixed(1)}s;--delay:${(-rnd(0, 16)).toFixed(1)}s;--o:${rnd(.45, .9).toFixed(2)};--shift:${Math.round(rnd(-50, 50))}px`;
      layer.appendChild(el);
    }
  }
  const phone = small.matches;
  populate($('.hero .leaf-layer'), phone ? 4 : 9, phone ? 8 : 16);
  populate($('.origin .leaf-layer'), phone ? 3 : 7, phone ? 6 : 12);
  $$('.act-card .leaf-layer').forEach((layer) => populate(layer, phone ? 3 : 8, phone ? 6 : 14));
  populate($('#memory .leaf-layer'), phone ? 5 : 11, phone ? 8 : 18);
  const leafy = new IntersectionObserver((entries) => entries.forEach(({ target, isIntersecting }) => target.classList.toggle('leaf-visible', isIntersecting)));
  $$('.act-card, .origin, #memory').forEach((el) => el && leafy.observe(el));

  /* ---- headline word reveal ---- */
  function splitWords(node, counter) {
    Array.from(node.childNodes).forEach((child) => {
      if (child.nodeType === 3) {
        const frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
          const w = document.createElement('span');
          w.className = 'w';
          w.style.setProperty('--wi', counter.n++);
          w.innerHTML = '<span></span>';
          w.firstChild.textContent = part;
          frag.appendChild(w);
        });
        child.replaceWith(frag);
      } else if (child.nodeType === 1) splitWords(child, counter);
    });
  }
  const heads = $$('.chapter-head h2, .gap-head h2, .act-card h2');
  heads.forEach((h) => splitWords(h, { n: 0 }));
  once($$('.chapter-head h2, .gap-head h2'), (el) => el.classList.add('head-in'), { threshold: .4 });

  /* ---- staggered groups ---- */
  const groups = [
    ['.next .timeline', 'li'], ['.x-mosaic', 'figure'], ['.x-learn-grid', 'article'], ['.x-sdg-grid', 'article'],
    ['.x-sys-list', 'li'], ['.x-lib-grid', '.doc'], ['.x-handbooks ul', 'li'], ['.x-posters', 'figure'], ['.x-crew', '.x-crew-card'], ['.x-cas3', 'a'],
    ['.metrics', 'article'], ['.contact-actions', 'a'], ['.stage-photos', 'figure'], ['.x-foot-top', ':scope > *']
  ];
  const containers = [];
  groups.forEach(([cSel, iSel]) => $$(cSel).forEach((c) => {
    const items = $$(iSel, c);
    items.forEach((el, i) => { el.classList.add('stagger-item'); el.style.setProperty('--si', i); });
    if (items.length) containers.push(c);
  }));
  once(containers, (c) => c.classList.add('stagger-in'), { threshold: .12, rootMargin: '0px 0px -4% 0px' });
  // stage photos appear when their build step is shown
  $$('.build-stage').forEach((s) => new MutationObserver(() => {
    if (!s.hidden) { const g = $('.stage-photos', s); if (g) { g.classList.remove('stagger-in'); void g.offsetWidth; g.classList.add('stagger-in'); } }
  }).observe(s, { attributes: true, attributeFilter: ['hidden'] }));
  $$('.stage-photos').forEach((g) => g.classList.add('stagger-in'));

  /* ---- reveal helpers ---- */
  once($$('.gap-feature, .gap-detail'), (el) => el.classList.add('visible'), { threshold: .2 });
  once($$('.origin-log'), (el) => el.classList.add('draw'), { threshold: .25 });
  once($$('.next .split'), (el) => el.classList.add('draw'), { threshold: .2 });
  once($$('.footer-wordmark'), (el) => el.classList.add('in'), { threshold: .2 });

  /* ---- numbers count up ---- */
  once($$('[data-tally]'), (el) => {
    const text = el.textContent.trim();
    const target = parseInt(text, 10), suffix = text.replace(/[0-9]/g, '');
    if (reduce.matches || !target) return;
    const start = performance.now();
    const step = (t) => {
      const p = Math.min(1, (t - start) / 1600);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + (p === 1 ? suffix : '');
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, { threshold: .6 });

  /* ---- garden: play the story once, until the visitor takes over ---- */
  const compare = $('.compare');
  if (compare && !reduce.matches) {
    let touched = false, timers = [];
    const stop = () => { touched = true; timers.forEach(clearTimeout); };
    ['pointerdown', 'keydown'].forEach((t) => compare.addEventListener(t, stop, { once: true }));
    once([compare], () => {
      const tabs = $$('.stage-tabs button', compare);
      timers.push(setTimeout(() => { if (!touched) tabs[1].click(); }, 1800));
      timers.push(setTimeout(() => { if (!touched) tabs[2].click(); }, 5200));
    }, { threshold: .6 });
  }

  /* ---- photo wall drifts sideways until touched ---- */
  const strip = $('.gallery .gallery-grid');
  if (strip && !reduce.matches) {
    let dir = 1, paused = true, resume;
    const hold = () => { paused = true; clearTimeout(resume); resume = setTimeout(() => { paused = false; }, 3500); };
    ['pointerdown', 'wheel', 'touchstart', 'focusin', 'pointerenter'].forEach((t) => strip.addEventListener(t, hold, { passive: true }));
    strip.addEventListener('pointerleave', () => { clearTimeout(resume); resume = setTimeout(() => { paused = false; }, 1200); });
    let visible = false;
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && paused) { clearTimeout(resume); resume = setTimeout(() => { paused = false; }, 1500); } }, { threshold: .3 }).observe(strip);
    let acc = 0;
    const tick = () => {
      if (visible && !paused && !$('#lightbox')?.open) {
        acc += .55 * dir;
        if (Math.abs(acc) >= 1) { strip.style.scrollSnapType = 'none'; strip.scrollLeft += Math.trunc(acc); acc -= Math.trunc(acc); }
        if (strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 2) dir = -1;
        if (strip.scrollLeft <= 0) dir = 1;
      } else strip.style.scrollSnapType = '';
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
})();
