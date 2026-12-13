'use strict';
/* v3: gap reel, pinned founding log, garden plan, team, pathways, session, systems, CAS outcomes, photo wall. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const data = window.GRC;
  const IMG = 'images/editorial/';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n));
  const visibleOnce = (el, fn, threshold = .2) => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { fn(); io.disconnect(); } }, { threshold });
    io.observe(el);
  };
  const whileVisible = (el, onChange, threshold = .35) => {
    const io = new IntersectionObserver(([e]) => onChange(e.isIntersecting), { threshold });
    io.observe(el);
  };
  const press = (buttons, active) => buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === active)));
  const ext = (href) => /^https?:/.test(href) ? ' target="_blank" rel="noopener"' : '';

  /* ---------- gap: rotating photographs ---------- */
  const reel = $('#gap-reel');
  if (reel) {
    const imgs = $$('.x-reel-stage img', reel);
    const dots = $('.x-reel-dots', reel);
    const cap = $('#reel-cap');
    let i = 0, timer = 0, held = false, seen = false;
    const arrow = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
    dots.innerHTML = `<span class="x-reel-count" aria-hidden="true"></span><button type="button" data-d="-1" aria-label="Previous photo">${arrow('M15 5l-7 7 7 7')}</button><button type="button" data-d="1" aria-label="Next photo">${arrow('M9 5l7 7-7 7')}</button>`;
    $$('button', dots).forEach((b) => b.addEventListener('click', () => { go(i + Number(b.dataset.d)); restart(); }));
    function go(k) {
      imgs[i].classList.remove('on');
      i = (k + imgs.length) % imgs.length;
      imgs[i].classList.add('on');
      cap.textContent = imgs[i].dataset.cap;
      $('.x-reel-count', dots).textContent = `${String(i + 1).padStart(2, '0')} / ${String(imgs.length).padStart(2, '0')}`;
    }
    function restart() {
      clearInterval(timer);
      if (reduce.matches || held || !seen) return;
      timer = setInterval(() => go(i + 1), 5200);
    }
    go(0);
    ['pointerenter', 'focusin'].forEach((t) => reel.addEventListener(t, () => { held = true; restart(); }));
    ['pointerleave', 'focusout'].forEach((t) => reel.addEventListener(t, () => { held = false; restart(); }));
    whileVisible(reel, (on) => { seen = on; restart(); }, .3);
  }

  /* ---------- founding log: the page holds still while the bar fills ---------- */
  const log = $('#founding-log');
  if (log) {
    const track = $('.x-pin-track');
    const steps = $$('.x-log-steps li', log);
    let queued = false;
    const frame = () => {
      queued = false;
      let p;
      if (reduce.matches) p = 1;
      else if (matchMedia('(min-width: 900px) and (min-height: 640px)').matches) {
        const r = track.getBoundingClientRect();
        p = -r.top / Math.max(1, r.height - innerHeight);
      } else {
        const r = log.getBoundingClientRect();
        p = (innerHeight * .85 - r.top) / (r.height + innerHeight * .3);
      }
      p = clamp(p);
      log.style.setProperty('--p', clamp(p / .9).toFixed(4));
      const hint = $('.x-log-hint');
      hint?.classList.toggle('gone', p > .02);
      let current = -1;
      steps.forEach((li, k) => { if (p >= .08 + k * .235) current = k; });
      steps.forEach((li, k) => {
        li.classList.toggle('on', k === current);
        li.classList.toggle('done', k < current);
      });
    };
    const queue = () => { if (!queued) { queued = true; requestAnimationFrame(frame); } };
    addEventListener('scroll', queue, { passive: true });
    addEventListener('resize', queue);
    frame();
  }

  /* ---------- crossfading photo stages (garden, next, contact, memory) ---------- */
  $$('.x-fade').forEach((box) => {
    const imgs = $$('.x-fade-stage img', box);
    if (imgs.length < 2) return;
    const text = $('.x-fade-text', box), no = $('.x-fade-no', box);
    const ms = Number(box.dataset.fade) || 5000;
    let at = 0, timer = 0, held = false, seen = false;
    const show = (k) => {
      imgs[at].classList.remove('on');
      at = (k + imgs.length) % imgs.length;
      imgs[at].classList.add('on');
      if (text) text.textContent = imgs[at].dataset.cap || '';
      if (no) no.textContent = `${String(at + 1).padStart(2, '0')} / ${String(imgs.length).padStart(2, '0')}`;
    };
    const run = () => { clearInterval(timer); if (!reduce.matches && !held && seen) timer = setInterval(() => show(at + 1), ms); };
    $('[data-fade-prev]', box)?.addEventListener('click', () => { show(at - 1); run(); });
    $('[data-fade-next]', box)?.addEventListener('click', () => { show(at + 1); run(); });
    ['pointerenter', 'focusin'].forEach((t) => box.addEventListener(t, () => { held = true; run(); }));
    ['pointerleave', 'focusout'].forEach((t) => box.addEventListener(t, () => { held = false; run(); }));
    whileVisible(box, (on) => { seen = on; run(); }, .15);
  });

  /* ---------- measurement bars draw when seen ---------- */
  const measure = $('.x-measure');
  if (measure) visibleOnce(measure, () => measure.classList.add('in'), .25);

  /* ---------- garden plan ---------- */
  const features = data.garden;
  const keys = Object.keys(features);
  const rect = (x, y, w, h) => `<rect class="plan-bed" x="${x}" y="${y}" width="${w}" height="${h}" rx="2"/>`;
  const pin = (key, x, y) => `<circle class="plan-pin" cx="${x}" cy="${y}" r="8"/><text class="plan-pin-number" x="${x}" y="${y}" dy=".35em" text-anchor="middle">${keys.indexOf(key) + 1}</text>`;
  const group = (key, shapes, extra = '') => `<g class="plan-feature" data-key="${key}" tabindex="0" role="button" aria-label="${features[key][0]}">${shapes}${extra}</g>`;
  const small = Array.from({ length: 10 }, (_, k) => rect(60 + (k % 2) * 43, 155 + Math.floor(k / 2) * 31, 38, 21)).join('');
  $('#garden-diagram').innerHTML = `<svg viewBox="0 0 300 350" role="img" aria-label="Traced garden plan, about six metres wide and twelve metres long. Use the list beside it to explore each feature.">
    <g class="plan-dimensions" fill="none"><path d="M47 24V14M47 19H232M232 24V14M240 36H250M245 36V310M240 310H250"/></g>
    <text class="plan-label" x="139" y="12" text-anchor="middle">≈ 6 m</text>
    <text class="plan-label" x="260" y="173" text-anchor="middle" transform="rotate(90 260 173)">≈ 12 m</text>
    <path class="plan-boundary" d="M47 36H232V309H47Z"/>
    <path class="plan-run" d="M43 48V146" />
    ${group('compost', rect(59, 48, 24, 28), pin('compost', 71, 62) + '<text class="plan-note" x="89" y="64">Compost</text>')}
    ${group('tables', rect(59, 84, 24, 28) + rect(59, 118, 24, 28), pin('tables', 71, 98) + '<text class="plan-note" x="89" y="100">Work</text><text class="plan-note" x="89" y="109">tables</text>')}
    ${group('central', rect(130, 48, 22, 98), pin('central', 141, 62) + '<text class="plan-dim" x="175" y="94" text-anchor="middle">4.3 m</text><text class="plan-dim sub" x="175" y="104" text-anchor="middle">× 60 cm</text>')}
    ${group('side', rect(199, 48, 22, 247), pin('side', 210, 62) + '<text class="plan-dim vert" x="213" y="172" text-anchor="middle" transform="rotate(90 213 172)">5.6 m + 5.8 m · almost 70 cm wide</text>')}
    ${group('small', small, pin('small', 100, 235) + '<text class="plan-dim sub" x="139" y="326" text-anchor="middle">10 beds · ≈ 1.2 m × 60 cm each</text>')}
  </svg>`;
  $('#hotspots').innerHTML = keys.map((k, n) =>
    `<button type="button" data-key="${k}" aria-controls="hotspot-info"><span aria-hidden="true">${n + 1}</span>${features[k][0]}</button>`).join('');
  const featBtns = $$('#hotspots button');
  const planParts = $$('#garden-diagram .plan-feature');
  const featPhoto = { central: ['tomatoes-1000', 'Tomato plants tied to canes along a long bed'], side: ['photo-wall-bed', 'A long raised bed of squash beside the path'], small: ['w-beds-aerial', 'Dark raised beds in rows beside the coloured fence'], compost: ['cas-compost', 'The pallet compost bin on the plot'], tables: ['club-path', 'Students at the work tables, faces blurred'] };
  const showFeature = (key) => {
    const [title, dims, note] = features[key];
    press(featBtns, featBtns[keys.indexOf(key)]);
    planParts.forEach((g) => g.classList.toggle('selected', g.dataset.key === key));
    const [ph, phAlt] = featPhoto[key];
    $('#hotspot-info').innerHTML = `<figure class="x-feat-ph"><img src="${IMG}${ph}.webp" alt="${phAlt}" decoding="async"></figure><div><h4>${title}</h4><ul class="x-dims">${dims.map((d) => `<li>${d}</li>`).join('')}</ul><p>${note}</p></div>`;
  };
  [...featBtns, ...planParts].forEach((el) => {
    el.addEventListener('click', () => showFeature(el.dataset.key));
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); showFeature(el.dataset.key); } });
  });
  showFeature('central');

  /* ---------- team: choose a role, the photograph is revealed ---------- */
  const team = $('#team-app');
  if (team) {
    const tiers = new Map();
    Object.entries(data.roles).forEach(([key, role]) => {
      if (!tiers.has(role[0])) tiers.set(role[0], []);
      tiers.get(role[0]).push([key, role]);
    });
    let n = 0;
    team.innerHTML = `<div class="x-team-list">${Array.from(tiers, ([tier, roles]) =>
      `<div class="x-tier"><p class="eyebrow">${tier}</p>${roles.map(([key, r]) => { n += 1; return `<button type="button" data-role="${key}" aria-pressed="false"><span class="n">${String(n).padStart(2, '0')}</span><strong>${r[1]}</strong><i aria-hidden="true">→</i></button>`; }).join('')}</div>`).join('')}</div>
    <div class="x-team-stage">
      <div class="x-team-photos">${Object.entries(data.roles).map(([key, r]) =>
        `<figure data-role="${key}"><img src="${IMG}${r[4]}.webp" alt="${r[5]}" loading="lazy" decoding="async"><figcaption>${r[6]}</figcaption></figure>`).join('')}</div>
      <article class="x-team-card" aria-live="polite"></article>
    </div>`;
    const btns = $$('.x-team-list button', team);
    const figs = $$('.x-team-photos figure', team);
    const card = $('.x-team-card', team);
    const pick = (key) => {
      const r = data.roles[key];
      press(btns, btns.find((b) => b.dataset.role === key));
      figs.forEach((f) => f.classList.toggle('on', f.dataset.role === key));
      card.innerHTML = `<p class="eyebrow">${r[0]}</p><h3>${r[1]}</h3><p>${r[2]}</p><ul>${r[3].map((d) => `<li>${d}</li>`).join('')}</ul>`;
      card.classList.remove('swap'); void card.offsetWidth; card.classList.add('swap');
    };
    btns.forEach((b) => b.addEventListener('click', () => pick(b.dataset.role)));
    pick('dir');
  }

  /* ---------- pathways ---------- */
  const paths = $('#paths-app');
  if (paths) {
    paths.innerHTML = `<div class="x-path-cards">${data.pathways.map(([title, tag, , , img, alt], k) =>
      `<button type="button" class="x-path" data-route="${k}" aria-pressed="false"><img src="${IMG}${img}.webp" alt="" loading="lazy" decoding="async"><span class="n">0${k + 1}</span><span class="t"><em>${tag}</em><strong>${title}</strong></span></button>`).join('')}</div>
    <div class="x-path-detail" aria-live="polite"></div>
    <div class="x-path-pills"><span>Not sure where you fit?</span>${[['Shaping the programme', 0], ['Ready to lead sessions', 1], ['An older student volunteering', 2], ['A primary class visit', 3]].map(([l, k]) => `<button type="button" data-pill="${k}">${l}</button>`).join('')}</div>`;
    const cards = $$('.x-path', paths);
    const detail = $('.x-path-detail', paths);
    const open = (k) => {
      const [title, , summary, steps] = data.pathways[k];
      press(cards, cards[k]);
      const cta = k === 2 ? `<a class="button" href="${data.signup}" target="_blank" rel="noopener">Open the sign-up form <span aria-hidden="true">↗</span></a>`
        : k === 3 ? '<a class="button" href="#contact">Arrange a class visit <span aria-hidden="true">↗</span></a>' : '';
      detail.innerHTML = `<div class="x-path-head"><h3>${title}</h3><p>${summary}</p>${cta}</div><ol class="x-steps">${steps.map((s, j) => `<li style="--j:${j}"><b>${j + 1}</b><span>${s}</span></li>`).join('')}</ol>`;
    };
    cards.forEach((c, k) => c.addEventListener('click', () => open(k)));
    $$('[data-pill]', paths).forEach((b) => b.addEventListener('click', () => open(Number(b.dataset.pill))));
    open(0);
  }

  /* ---------- club session ---------- */
  const session = $('#session-app');
  if (session) {
    session.innerHTML = `<div class="x-rail" role="group" aria-label="Session steps">${data.session.map(([t], k) =>
      `<button type="button" data-step="${k}" aria-pressed="false"><b>${k + 1}</b><span>${t}</span></button>`).join('')}<i class="x-rail-line" aria-hidden="true"></i></div>
      <div class="x-step-panel" aria-live="polite"></div>`;
    const btns = $$('[data-step]', session);
    const panel = $('.x-step-panel', session);
    let at = 0, timer = 0, touched = false, seen = false;
    const show = (k) => {
      at = k;
      press(btns, btns[k]);
      session.style.setProperty('--at', k);
      panel.innerHTML = `<span class="x-step-no" aria-hidden="true">0${k + 1}</span><div><h3>${data.session[k][0]}</h3><p>${data.session[k][1]}</p></div>`;
      panel.classList.remove('swap'); void panel.offsetWidth; panel.classList.add('swap');
    };
    const cycle = () => {
      clearInterval(timer);
      if (reduce.matches || touched || !seen) return;
      timer = setInterval(() => show((at + 1) % data.session.length), 4600);
    };
    btns.forEach((b, k) => b.addEventListener('click', () => { touched = true; clearInterval(timer); show(k); }));
    whileVisible(session, (on) => { seen = on; cycle(); }, .4);
    show(0);
  }

  /* ---------- systems ---------- */
  const sys = $('#systems-list');
  if (sys) {
    sys.innerHTML = data.systems.map(([no, title, text, label, href]) =>
      `<li><span class="n" aria-hidden="true">${no}</span><div><h4>${title}</h4><p>${text}</p></div><a class="x-chip" href="${href}"${ext(href)}>${label} <i aria-hidden="true">↗</i></a></li>`).join('');
  }

  /* ---------- CAS outcomes ---------- */
  const out = $('#outcomes-app');
  if (out) {
    out.innerHTML = `<div class="x-out-list">${data.outcomes.map(([title, text, anchor, label], k) =>
      `<div class="x-out"><button type="button" data-out="${k}" aria-pressed="false" aria-expanded="false"><span class="n">0${k + 1}</span><strong>${title}</strong><i aria-hidden="true">+</i></button><div class="x-out-body" hidden><p>${text}</p><a class="chapter-link" href="#${anchor}">${label} <span aria-hidden="true">↗</span></a></div></div>`).join('')}</div>
      <figure class="x-out-stage">${data.outcomes.map(([, , , , img, alt], k) => `<img src="${IMG}${img}.webp" alt="${alt}" data-out="${k}" loading="lazy" decoding="async">`).join('')}</figure>`;
    const btns = $$('.x-out-list button', out);
    const bodies = $$('.x-out-body', out);
    const imgs = $$('.x-out-stage img', out);
    const choose = (k) => {
      btns.forEach((b, j) => { b.setAttribute('aria-pressed', String(j === k)); b.setAttribute('aria-expanded', String(j === k)); });
      bodies.forEach((b, j) => { b.hidden = j !== k; });
      imgs.forEach((im, j) => im.classList.toggle('on', j === k));
    };
    btns.forEach((b, k) => b.addEventListener('click', () => choose(k)));
    choose(0);
  }

  /* ---------- photo wall: two rows drifting in opposite directions ---------- */
  const wall = $('#wall');
  if (wall) {
    const originals = $$('.gallery-photo', wall);
    originals.forEach((el, k) => { el.dataset.i = k; });
    if (!reduce.matches) {
      $$('.x-wall-track', wall).forEach((trackEl) => {
        $$('.gallery-photo', trackEl).forEach((el) => {
          const c = el.cloneNode(true);
          c.dataset.clone = '1';
          c.setAttribute('aria-hidden', 'true');
          c.tabIndex = -1;
          trackEl.appendChild(c);
        });
      });
    }
    const box = $('#lightbox');
    const lbImg = $('#lightbox-image');
    let at = 0;
    const show = (k) => {
      at = (k + originals.length) % originals.length;
      const im = $('img', originals[at]);
      lbImg.src = im.currentSrc || im.src;
      lbImg.alt = im.alt;
      $('#lightbox-caption').textContent = `${at + 1} / ${originals.length} · ${originals[at].dataset.cap}`;
    };
    wall.addEventListener('click', (e) => {
      const b = e.target.closest('.gallery-photo');
      if (!b) return;
      show(Number(b.dataset.i));
      box.showModal();
    });
    box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
    $$('[data-photo]', box).forEach((b) => b.addEventListener('click', () => show(at + Number(b.dataset.photo))));
    box.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') show(at - 1);
      if (e.key === 'ArrowRight') show(at + 1);
    });
    whileVisible(wall, (on) => wall.classList.toggle('run', on), .05);
  }
})();
