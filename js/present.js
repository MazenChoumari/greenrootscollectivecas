'use strict';
/* Presentation mode: arrow keys, Page Up/Down, Space or a clicker glide the page, slowly and smoothly, to the next full-screen slide. */
(() => {
  const mast = () => (document.querySelector('.masthead')?.offsetHeight || 80);
  const absTop = (el) => el.getBoundingClientRect().top + scrollY;

  function stops() {
    const vh = innerHeight, m = mast(), view = vh - m, max = document.documentElement.scrollHeight - vh;
    const out = [0];
    const slides = Array.from(document.querySelectorAll('main > section, main > .act-card, .site-footer'));
    slides.forEach((el) => {
      if (el.id === 'home') return;
      const top = absTop(el), h = el.offsetHeight;
      if (el.id === 'origin' && el.querySelector('.x-pin-track') && matchMedia('(min-width: 900px) and (min-height: 640px)').matches) {
        // Founding log is pinned: one stop per step of the growing bar
        const track = el.querySelector('.x-pin-track'), t = absTop(track), run = track.offsetHeight - vh;
        out.push(top - m);
        const n = el.querySelectorAll('.x-log-steps li').length;
        for (let k = 0; k < n; k++) out.push(t + run * (.1 + k * .235));
        out.push(t + run);
        return;
      }
      if (h <= view + 4) {
        // Short slides sit in the middle of the screen
        out.push(top - m - (view - h) / 2);
        return;
      }
      if (h <= vh + 4) { out.push(top + h - vh); return; }
      let y = top - m;
      const last = top + h - vh;
      while (y < last - 60) { out.push(y); y += view * .9; }
      out.push(last);
    });
    return out.map((y) => Math.round(Math.max(0, Math.min(max, y))))
      .sort((a, b) => a - b)
      .filter((y, i, a) => i === 0 || y - a[i - 1] > Math.min(220, view * .3));
  }

  let raf = 0, target = null;
  const ease = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  function glide(to) {
    cancelAnimationFrame(raf);
    const from = scrollY, dist = to - from;
    if (Math.abs(dist) < 2) return;
    const dur = Math.min(2400, Math.max(1300, 900 + Math.abs(dist) * .55));
    const html = document.documentElement, prev = html.style.scrollBehavior;
    html.style.scrollBehavior = 'auto';
    target = to;
    const t0 = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      scrollTo(0, from + dist * ease(p));
      if (p < 1) raf = requestAnimationFrame(step);
      else { target = null; html.style.scrollBehavior = prev; }
    };
    raf = requestAnimationFrame(step);
  }
  const stop = () => { if (target !== null) { cancelAnimationFrame(raf); target = null; document.documentElement.style.scrollBehavior = ''; } };
  ['wheel', 'touchstart', 'mousedown'].forEach((t) => addEventListener(t, stop, { passive: true }));

  const NEXT = new Set(['ArrowDown', 'ArrowRight', 'PageDown', ' ']);
  const PREV = new Set(['ArrowUp', 'ArrowLeft', 'PageUp']);
  addEventListener('keydown', (e) => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    const back = PREV.has(e.key) || (e.key === ' ' && e.shiftKey);
    if (!back && !NEXT.has(e.key)) return;
    const el = document.activeElement;
    if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || el.getAttribute('role') === 'slider')) return;
    if (e.key === ' ' && el && /^(BUTTON|A|SUMMARY)$/.test(el.tagName)) return;
    if (document.querySelector('dialog[open]')) return;
    e.preventDefault();
    const from = target ?? scrollY, list = stops();
    const to = back ? [...list].reverse().find((y) => y < from - 4) : list.find((y) => y > from + 4);
    if (to !== undefined) glide(to);
  });
})();
