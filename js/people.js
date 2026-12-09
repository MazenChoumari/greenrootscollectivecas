'use strict';
/* Participants page: leaves, entrance reveal, scroll state for the masthead. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const masthead = $('.masthead');
  const onScroll = () => masthead.classList.toggle('scrolled', scrollY > 24);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Cards rise in one after another
  $$('.pp-card').forEach((c, i) => c.style.setProperty('--i', i % 3));
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .15 });
  $$('.pp-card').forEach((c) => io.observe(c));
  $('.pp-hero')?.classList.add('in');

  // A few drifting leaves, same system as the main page
  const layer = $('.pp-hero .leaf-layer');
  if (layer && !reduce.matches) {
    const rnd = (a, b) => a + Math.random() * (b - a);
    const palettes = [['#245c2e', '#6fa653'], ['#8aa95a', '#d3e09a'], ['#b9832a', '#f3d27c'], ['#315f22', '#86a947']];
    const art = ([a, b]) => 'url("data:image/svg+xml,' + encodeURIComponent(
      `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='${a}'/><stop offset='1' stop-color='${b}'/></linearGradient></defs><path d='M50 6C82 22 90 58 50 94 10 58 18 22 50 6Z' fill='url(#g)'/><path d='M50 14V90' stroke='rgba(255,255,255,.35)' stroke-width='2' fill='none'/></svg>`) + '")';
    for (let i = 0; i < (innerWidth < 700 ? 6 : 12); i++) {
      const size = rnd(22, 52);
      const el = document.createElement('span');
      el.className = 'drift';
      el.style.cssText = `--x:${rnd(3, 95).toFixed(1)}%;--size:${size.toFixed(0)}px;--dur:${rnd(20, 34).toFixed(1)}s;--delay:${(-rnd(0, 30)).toFixed(1)}s;--sway:${rnd(4, 7).toFixed(1)}s;--amp:${rnd(18, 50).toFixed(0)}px;--rot:${rnd(14, 40).toFixed(0)}deg;--o:${rnd(.45, .85).toFixed(2)};--blur:${size < 30 ? '2.2px' : size > 44 ? '1.4px' : '0px'};--fall:${(layer.parentElement.offsetHeight + 80)}px;--shift:${rnd(-80, 80).toFixed(0)}px;--art:${art(palettes[i % 4])}`;
      el.innerHTML = '<i></i>';
      layer.appendChild(el);
    }
    layer.parentElement.classList.add('leaf-visible');
  }
})();
