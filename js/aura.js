'use strict';
/* Aura layer: a living light on every green chapter, and soft beige bokeh that wanders on its own path. */
(() => {
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const byId = (id) => document.getElementById(id);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const phone = innerWidth < 700;
  if (!('animate' in Element.prototype)) return;

  // Every green chapter gets the moving light; the ones without falling leaves also get the bokeh.
  const bokehIds = ['crew', 'garden', 'pathways', 'gallery', 'contact'];
  const green = ['crew', 'origin', 'garden', 'pathways', 'gallery', 'contact', 'memory'].map(byId).concat($$('main > .act-card')).filter(Boolean);

  // A random wandering path: a handful of waypoints, never a straight line, never a loop you can spot.
  const path = (reachX, reachY, sMin, sMax, oMin, oMax, steps = 6) => Array.from({ length: steps }, (_, k) => ({
    transform: `translate3d(${k ? rnd(-reachX, reachX).toFixed(0) : 0}px, ${k ? rnd(-reachY, reachY).toFixed(0) : 0}px, 0) scale(${rnd(sMin, sMax).toFixed(2)}) rotate(${rnd(-30, 30).toFixed(0)}deg)`,
    opacity: +rnd(oMin, oMax).toFixed(2)
  }));
  // An organic outline, so nothing reads as a perfect circle.
  const blob = () => `${rnd(38, 62).toFixed(0)}% ${rnd(38, 62).toFixed(0)}% ${rnd(38, 62).toFixed(0)}% ${rnd(38, 62).toFixed(0)}% / ${rnd(38, 62).toFixed(0)}% ${rnd(38, 62).toFixed(0)}% ${rnd(38, 62).toFixed(0)}% ${rnd(38, 62).toFixed(0)}%`;

  const anims = new Map();
  const add = (sec, el, frames, dur) => {
    const a = el.animate(frames, { duration: dur, iterations: Infinity, direction: 'alternate', easing: 'cubic-bezier(.45,.05,.55,.95)', delay: -rnd(0, dur) });
    a.pause();
    if (!anims.has(sec)) anims.set(sec, []);
    anims.get(sec).push(a);
  };

  green.forEach((sec) => {
    if (sec.querySelector(':scope > .x-aura')) return;
    const w = sec.clientWidth || innerWidth, h = Math.max(sec.clientHeight, innerHeight * .6);
    const layer = document.createElement('i');
    layer.className = 'x-aura';
    layer.setAttribute('aria-hidden', 'true');

    // Light pools: wide, very soft emerald and warm-gold light drifting over the deep green.
    const pools = [
      ['p-emerald', .9], ['p-emerald', .75], ['p-gold', .55], ['p-deep', .8], ['p-mint', .5]
    ];
    pools.forEach(([kind, o], k) => {
      const u = document.createElement('u');
      u.className = kind;
      const size = rnd(.55, .95) * Math.max(w, 900);
      u.style.cssText = `left:${rnd(-15, 75).toFixed(0)}%;top:${rnd(-25, 65).toFixed(0)}%;width:${size.toFixed(0)}px;height:${(size * rnd(.55, .9)).toFixed(0)}px;border-radius:${blob()};opacity:${o}`;
      layer.appendChild(u);
      add(sec, u, path(w * .28, h * .22, .85, 1.25, o * .55, o, 7), rnd(26000, 44000) + k * 3000);
    });

    // Bokeh: tiny bright specks to big faint glows, each with its own softness, shape and route.
    if (bokehIds.includes(sec.id)) {
      const n = phone ? 12 : 26;
      for (let k = 0; k < n; k++) {
        const kind = k < 3 ? 'huge' : k < 8 ? 'big' : k < 15 ? 'mid' : k < 20 ? 'small' : 'speck';
        const size = { huge: rnd(300, 460), big: rnd(150, 280), mid: rnd(60, 140), small: rnd(22, 50), speck: rnd(5, 14) }[kind];
        const soft = { huge: rnd(38, 64), big: rnd(18, 36), mid: rnd(6, 20), small: rnd(1.5, 8), speck: rnd(0, 1.6) }[kind];
        const o = { huge: rnd(.16, .28), big: rnd(.2, .36), mid: rnd(.26, .5), small: rnd(.35, .7), speck: rnd(.55, .95) }[kind];
        const reach = { huge: .14, big: .2, mid: .3, small: .36, speck: .4 }[kind];
        const s = document.createElement('s');
        s.className = 'b-' + kind;
        s.style.cssText = `left:${rnd(-4, 98).toFixed(1)}%;top:${rnd(0, 96).toFixed(1)}%;width:${size.toFixed(0)}px;height:${(size * rnd(.78, 1.08)).toFixed(0)}px;border-radius:${blob()};filter:blur(${soft.toFixed(1)}px);opacity:${o.toFixed(2)};--tone:${pick(['246,230,190', '241,222,176', '250,238,208', '236,214,160'])}`;
        layer.appendChild(s);
        add(sec, s, path(w * reach, h * reach * .7, .7, 1.3, o * .25, o, 6), rnd(16000, 38000));
      }
    }
    sec.classList.add('x-has-aura');
    sec.prepend(layer);
  });

  // Animate only what is on screen.
  const io = new IntersectionObserver((list) => list.forEach((e) => {
    (anims.get(e.target) || []).forEach((a) => (e.isIntersecting ? a.play() : a.pause()));
  }), { rootMargin: '120px 0px' });
  anims.forEach((_, sec) => io.observe(sec));
})();

/* Club reel: a second copy of the photos keeps the strip rolling without a seam. */
(() => {
  const track = document.querySelector('.x-club-track');
  if (!track) return;
  Array.from(track.children).forEach((f) => { const c = f.cloneNode(true); c.setAttribute('aria-hidden', 'true'); track.appendChild(c); });
})();

/* Memorial: Mazen's view, then Michael Jackson's signature being written, then back, on a loop. */
(() => {
  const mem = document.getElementById('memory');
  const a = mem && mem.querySelector('.x-mem-a');
  const b = mem && mem.querySelector('.x-mem-b');
  if (!a || !b) return;
  // Mazen's view stays for three closing lines, then Michael Jackson's for thirteen seconds.
  const LINE = 6500, LINES = 3, MJ = 13000, FIRST_EXTRA = 2200;
  let timers = [], undraw = 0, visible = false, first = true;
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  const stop = () => { timers.forEach(clearTimeout); timers = []; };
  const show = (mj) => {
    clearTimeout(undraw);
    mem.classList.toggle('mj-on', mj);
    if (mj) mem.classList.add('mj-draw');
    else undraw = setTimeout(() => mem.classList.remove('mj-draw'), 1900);
    a.setAttribute('aria-hidden', String(mj));
    b.setAttribute('aria-hidden', String(!mj));
  };
  const next = () => window.GRC_sayNext && window.GRC_sayNext();
  const mazen = (fresh) => {
    stop();
    show(false);
    const lead = fresh ? FIRST_EXTRA : 0;
    if (!fresh) later(next, 900);
    for (let i = 1; i < LINES; i++) later(next, lead + 900 * !fresh + LINE * i);
    later(michael, lead + 900 * !fresh + LINE * LINES);
  };
  const michael = () => { stop(); show(true); later(() => mazen(false), MJ); };
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting === visible) return;
    visible = e.isIntersecting;
    if (visible) { mazen(first); first = false; } else { stop(); show(false); }
  }, { threshold: .35 }).observe(mem);
  document.addEventListener('visibilitychange', () => { if (!visible) return; if (document.hidden) stop(); else mazen(false); });
})();

/* Behind the scenes: the six photos are dealt onto the table when the row comes into view. */
(() => {
  const row = document.querySelector('.x-bs-row');
  if (!row) return;
  new IntersectionObserver((list, io) => list.forEach((e) => { if (e.isIntersecting) { row.classList.add('is-in'); io.disconnect(); } }), { threshold: .15 }).observe(row);
})();
