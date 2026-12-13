'use strict';
/* Journey layer: story acts, chapter counters, scroll depth, mobile Visit & join. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const chapters = $$('main > section.chapter');

  // Chapter counters ("04 / 15", with Home as 01)
  chapters.forEach((section, i) => {
    const eyebrow = $('.chapter-head .eyebrow, .gap-head .eyebrow', section);
    if (!eyebrow || $('.chapter-count', eyebrow)) return;
    const n = String(i + 2).padStart(2, '0');
    eyebrow.insertAdjacentHTML('afterbegin', `<span class="chapter-count" aria-hidden="true">${n} / ${chapters.length + 1}</span>`);
  });

  // Act cards: the story in five parts
  const acts = [
    ['gap', 'I', 'Why it started', 'A bare corner of campus, and an idea that students could <em>do something</em> with it.', '02–03'],
    ['build', 'II', 'The making', 'A notebook sketch, salvaged pallets and a lot of soil, then <em>a garden.</em>', '04–05'],
    ['team', 'III', 'The people', 'Leaders, pathways and a weekly club where <em>older students teach younger ones.</em>', '06–09'],
    ['impact', 'IV', 'The proof', 'What the garden made possible, and the CAS evidence <em>behind it.</em>', '10–11'],
    ['next', 'V', 'What grows next', 'A second school, a closer look, the documents, and <em>how to join.</em>', '12–15']
  ];
  const reveal = new IntersectionObserver((entries, o) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('visible'); o.unobserve(e.target); }
  }), { threshold: .25 });
  const numberOf = (id) => chapters.findIndex((c) => c.id === id) + 2;
  acts.forEach(([id, no, title, copy], k) => {
    const section = document.getElementById(id);
    if (!section) return;
    const nextAct = acts[k + 1] && numberOf(acts[k + 1][0]);
    const first = numberOf(id), last = nextAct ? nextAct - 1 : chapters.length + 1;
    const range = String(first).padStart(2, '0') + '–' + String(last).padStart(2, '0');
    const card = document.createElement('div');
    card.className = 'act-card';
    card.setAttribute('aria-hidden', 'true');
    card.innerHTML = `<div class="leaf-layer" aria-hidden="true"></div><div class="wrap"><span class="act-no">${no}</span><div><span class="act-range"><i class="act-rule" aria-hidden="true"></i>Act ${no} · Chapters ${range}</span><h2>${title}</h2><p>${copy}</p></div></div>`;
    section.before(card);
    reveal.observe(card);
  });

  // Scroll: progress rail, hero depth, photo parallax, mobile CTA
  const bar = $('.journey-progress');
  const hero = $('.hero');
  const cta = $('.mobile-cta');
  const contact = $('#contact');
  const frames = $$('.impact-photo, .next figure.field-print').map((el) => {
    const img = el.tagName === 'IMG' ? el : $('img', el);
    if (!img) return null;
    (el.tagName === 'IMG' ? el.parentElement : el).classList.add('parallax-frame');
    img.setAttribute('data-parallax', '');
    return img;
  }).filter(Boolean);
  let queued = false;
  function frame() {
    queued = false;
    const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    bar?.style.setProperty('--progress', max > 0 ? Math.min(1, y / max) : 0);
    if (!reduce.matches) {
      frames.forEach((img) => {
        const r = img.parentElement.getBoundingClientRect();
        if (r.bottom < -80 || r.top > innerHeight + 80) return;
        const p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
        img.style.setProperty('--py', (p * -22).toFixed(1) + 'px');
      });
    }
    if (cta) {
      const c = contact?.getBoundingClientRect();
      const inContact = c && c.top < innerHeight * .6 && c.bottom > 0;
      const foot = document.querySelector('.site-footer')?.getBoundingClientRect();
      const inFooter = foot && foot.top < innerHeight * .9;
      cta.classList.toggle('show', y > hero.offsetHeight * .6 && !inContact && !inFooter);
    }
  }
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  frame();

  // Gentle pointer depth on the hero (desktop only): eased, so the photo drifts instead of jumping
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    let tx = 0, ty = 0, cx = 0, cy = 0, running = false;
    const step = () => {
      cx += (tx - cx) * .045; cy += (ty - cy) * .045;
      hero.style.setProperty('--mx', cx.toFixed(4));
      hero.style.setProperty('--my', cy.toFixed(4));
      if (Math.abs(tx - cx) > .0005 || Math.abs(ty - cy) > .0005) requestAnimationFrame(step); else running = false;
    };
    const go = () => { if (!running) { running = true; requestAnimationFrame(step); } };
    hero.addEventListener('pointermove', (e) => {
      if (reduce.matches) return;
      const r = hero.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width - .5; ty = (e.clientY - r.top) / r.height - .5; go();
    });
    hero.addEventListener('pointerleave', () => { tx = 0; ty = 0; go(); });
  }

  // Drawer: stagger order + current chapter
  const menuLinks = $$('#menu .index a');
  menuLinks.forEach((a, i) => a.style.setProperty('--i', i));
  const sections = $$('main > section, main > #home');
  const spy = new IntersectionObserver((entries) => {
    const hit = entries.find((e) => e.isIntersecting);
    if (!hit) return;
    menuLinks.forEach((a) => a.hash === '#' + hit.target.id ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current'));
  }, { rootMargin: '-40% 0px -55% 0px' });
  sections.forEach((s) => spy.observe(s));

  // Gallery: hint that it scrolls sideways
})();
