'use strict';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
const data = window.GRC;

function selectButton(buttons, selected) {
  buttons.forEach((button) => {
    button.setAttribute('aria-pressed', String(button === selected));
  });
}

function linkDialog(dialog, opener) {
  opener.addEventListener('click', () => dialog.showModal());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
}

const menu = $('#menu');
const menuButton = $('#menu-open');
linkDialog(menu, menuButton);
menuButton.addEventListener('click', () => menuButton.setAttribute('aria-expanded', 'true'));
menu.addEventListener('close', () => menuButton.setAttribute('aria-expanded', 'false'));
$$('a', menu).forEach((link) => link.addEventListener('click', () => menu.close()));

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const reveal = new IntersectionObserver((entries, observer) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.06 });

document.documentElement.classList.add('reveal-ready');
$$('[data-reveal]').forEach((element) => reveal.observe(element));
const leafSections = new IntersectionObserver((entries) => {
  entries.forEach(({ target, isIntersecting }) => target.classList.toggle('leaf-visible', isIntersecting));
});
$$('.hero').forEach((section) => leafSections.observe(section));

const hero = $('.hero');
const masthead = $('.masthead');
let scrollFrame = 0;
function updateScrollEffects() {
  const offset = window.scrollY;
  masthead.classList.toggle('scrolled', offset > 24);
  if (!reducedMotion.matches && offset <= hero.offsetHeight) {
    hero.style.setProperty('--depth', Math.min(42, offset * .13) + 'px');
  }
  scrollFrame = 0;
}
updateScrollEffects();
window.addEventListener('scroll', () => {
  if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScrollEffects);
}, { passive: true });

const primaryLinks = $$('.primary a');
const primaryByChapter = {
  gap: 'gap', origin: 'gap', build: 'build', garden: 'garden',
  team: 'club', pathways: 'club', club: 'club', systems: 'club',
  impact: 'cas', cas: 'cas', gallery: 'gallery'
};
const chapters = $$('main > section');
let chapterObserver;
function trackActiveChapter() {
  chapterObserver?.disconnect();
  const marker = Math.round(masthead.getBoundingClientRect().height + 18);
  chapterObserver = new IntersectionObserver((entries) => {
    const active = entries.find((entry) => entry.isIntersecting);
    if (!active) return;
    const href = '#' + primaryByChapter[active.target.id];
    primaryLinks.forEach((link) => {
      if (link.hash === href) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }, { rootMargin: `-${marker}px 0px -${Math.max(0, innerHeight - marker - 2)}px 0px` });
  chapters.forEach((section) => chapterObserver.observe(section));
}
trackActiveChapter();
window.addEventListener('resize', trackActiveChapter);

const stageButtons = $$('.build-index .stage');
const stagePanels = $$('.build-stage');
function showStage(index) {
  selectButton(stageButtons, stageButtons[index]);
  stagePanels.forEach((stage, stageIndex) => {
    stage.hidden = stageIndex !== index;
  });
}
showStage(0);
$('.build-index').hidden = false;
stageButtons.forEach((button, index) => button.addEventListener('click', () => showStage(index)));

const slider = $('#compare');
const view = $('#compare-view');
const stageTabs = $$('.stage-tabs button');
const captions = [
  'Untouched: grass and hedge beside the coloured fence, before any work.',
  'Cleared: ground levelled, beds marked out and pallet edging laid.',
  'Planted: the same plot with raised beds filling in.'
];
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let tween;
function setStage(n, animate) {
  view.dataset.stage = n;
  slider.disabled = n === 0;
  stageTabs.forEach((b, i) => b.setAttribute('aria-pressed', String(i === n)));
  $('#compare-caption').textContent = captions[n];
  if (n === 0) return;
  const target = n === 1 ? 100 : 0;
  cancelAnimationFrame(tween);
  if (!animate || reduce) { slider.value = target; paint(); return; }
  const from = Number(slider.value), start = performance.now();
  const step = (t) => {
    const p = Math.min(1, (t - start) / 450);
    slider.value = from + (target - from) * (1 - Math.pow(1 - p, 3));
    paint();
    if (p < 1) tween = requestAnimationFrame(step);
  };
  tween = requestAnimationFrame(step);
}
function paint() { view.style.setProperty('--split', slider.value + '%'); }
slider.addEventListener('input', () => {
  cancelAnimationFrame(tween);
  paint();
  const n = Number(slider.value) >= 50 ? 1 : 2;
  if (Number(view.dataset.stage) !== n) {
    view.dataset.stage = n;
    stageTabs.forEach((b, i) => b.setAttribute('aria-pressed', String(i === n)));
    $('#compare-caption').textContent = captions[n];
  }
});
stageTabs.forEach((b, i) => b.addEventListener('click', () => setStage(i, true)));

/* Pointer handling lives on the view, not the native slider, so a vertical
   swipe scrolls the page and never moves the wipe. Touch needs a clear
   horizontal intent; a mouse drags immediately. The input stays for keyboard
   and screen readers. */
let drag = null;
const wipeTo = (event) => {
  const box = view.getBoundingClientRect();
  slider.value = Math.max(0, Math.min(100, ((event.clientX - box.left) / box.width) * 100));
  slider.dispatchEvent(new Event('input'));
};
view.addEventListener('pointerdown', (event) => {
  if (view.dataset.stage === '0' || event.button > 0) return;
  drag = { id: event.pointerId, x: event.clientX, y: event.clientY, active: event.pointerType === 'mouse' };
  if (drag.active) { view.setPointerCapture(event.pointerId); wipeTo(event); }
});
view.addEventListener('pointermove', (event) => {
  if (!drag || drag.id !== event.pointerId) return;
  if (!drag.active) {
    const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
    if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
    drag.active = true;
    view.setPointerCapture(event.pointerId);
  }
  wipeTo(event);
});
['pointerup', 'pointercancel', 'lostpointercapture'].forEach((type) => view.addEventListener(type, () => { drag = null; }));
paint();
setStage(0, false);

const metricObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach(({ target, isIntersecting }) => {
    if (!isIntersecting) return;
    observer.unobserve(target);
    if (reducedMotion.matches) return;
    target.animate([{ transform: 'translateY(12px)', opacity: .42 },
      { transform: 'translateY(0)', opacity: 1 }],
    { duration: 550, easing: 'ease-out' });
  });
}, { threshold: .5 });
$$('[data-tally]').forEach((metric) => metricObserver.observe(metric));

/* ---------- music: a small player that remembers where it was ---------- */
const soundtrack = $('#soundtrack');
const musicButton = $('#music');
const musicStatus = $('#music-status');
const playerBox = $('#player');
const playlist = ['audio/soundtrack.mp3', 'audio/soundtrack-2.mp3', 'audio/soundtrack-3.mp3', 'audio/soundtrack-4.mp3', 'audio/soundtrack-5.mp3'];
const BASE_VOL = .4, PEAK_VOL = .92;
const store = { read() { try { return JSON.parse(localStorage.getItem('grc-music')) || {}; } catch { return {}; } }, write(o) { try { localStorage.setItem('grc-music', JSON.stringify(o)); } catch { /* private mode */ } } };
const saved = store.read();
let trackIndex = Number.isInteger(saved.i) && saved.i >= 0 && saved.i < playlist.length ? saved.i : 0;
let wantsPlay = false, userPaused = false, target = BASE_VOL, rampId = 0;
soundtrack.volume = BASE_VOL;

function load(i, at = 0) {
  trackIndex = (i + playlist.length) % playlist.length;
  soundtrack.src = playlist[trackIndex];
  if (at > 1) soundtrack.addEventListener('loadedmetadata', () => { soundtrack.currentTime = Math.min(at, (soundtrack.duration || at) - 1); }, { once: true });
  $('#m-track').textContent = `${trackIndex + 1} / ${playlist.length}`;
  persist();
}
function persist() { store.write({ i: trackIndex, t: Math.round(soundtrack.currentTime || 0), on: !soundtrack.paused }); }
function syncMusicButton() {
  const playing = !soundtrack.paused;
  musicButton.setAttribute('aria-pressed', String(playing));
  const label = playing ? 'Pause music' : 'Play music';
  $('#mtxt').textContent = label;
  musicButton.setAttribute('aria-label', label);
  musicButton.title = label;
  playerBox.dataset.state = playing ? 'playing' : (soundtrack.currentTime > 0 ? 'paused' : 'idle');
}
function ramp(to, ms) {
  cancelAnimationFrame(rampId);
  target = to;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || ms <= 0) { soundtrack.volume = to; return; }
  const from = soundtrack.volume, t0 = performance.now();
  const step = (t) => {
    const p = Math.min(1, (t - t0) / ms);
    const e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
    soundtrack.volume = Math.max(0, Math.min(1, from + (to - from) * e));
    if (p < 1) rampId = requestAnimationFrame(step);
  };
  rampId = requestAnimationFrame(step);
}
async function start(fromVolume) {
  musicStatus.hidden = true;
  const prev = soundtrack.volume;
  if (fromVolume !== undefined) soundtrack.volume = fromVolume;
  try { await soundtrack.play(); wantsPlay = false; return true; }
  catch { soundtrack.volume = prev; return false; }
}
load(trackIndex, saved.t || 0);
soundtrack.addEventListener('play', () => { syncMusicButton(); persist(); });
soundtrack.addEventListener('pause', () => { syncMusicButton(); persist(); });
soundtrack.addEventListener('timeupdate', () => {
  if (soundtrack.duration) $('.x-player-bar b').style.transform = `scaleX(${(soundtrack.currentTime / soundtrack.duration).toFixed(4)})`;
  if (Math.round(soundtrack.currentTime) % 4 === 0) persist();
});
musicButton.addEventListener('click', async () => {
  if (!soundtrack.paused) { userPaused = true; wantsPlay = false; soundtrack.pause(); return; }
  userPaused = false;
  if (!(await start())) {
    musicStatus.hidden = false;
    musicStatus.textContent = 'The soundtrack could not play. Try again.';
    syncMusicButton();
  }
});
const skip = async (d) => { const was = !soundtrack.paused; load(trackIndex + d); syncMusicButton(); if (was || d) { userPaused = false; await start(); } };
$('#m-prev').addEventListener('click', () => {
  if (soundtrack.currentTime > 4) { soundtrack.currentTime = 0; return; }
  skip(-1);
});
$('#m-next').addEventListener('click', () => skip(1));
soundtrack.addEventListener('ended', () => skip(1));
soundtrack.addEventListener('error', () => {
  musicStatus.hidden = false;
  musicStatus.textContent = 'The soundtrack could not be loaded.';
  syncMusicButton();
}, true);
addEventListener('pagehide', persist);

/* Playing before? Pick up again as soon as the browser allows it (it needs one tap). */
if (saved.on) {
  wantsPlay = true;
  start().then((ok) => { if (!ok) ['pointerdown', 'keydown', 'touchstart'].forEach((t) => addEventListener(t, async function once() { removeEventListener(t, once); if (wantsPlay && !userPaused && soundtrack.paused) await start(); }, { passive: true })); });
}

/* The end of the page: the music rises, or starts if it was off. Always smooth. */
const memory = $('#memory');
if (memory) {
  let inside = false;
  const gesture = () => { if (inside && wantsPlay && !userPaused && soundtrack.paused) start(0).then((ok) => { if (ok) ramp(PEAK_VOL, 4200); }); };
  ['pointerdown', 'keydown', 'touchstart', 'wheel'].forEach((t) => addEventListener(t, gesture, { passive: true }));
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !inside) {
      inside = true;
      if (soundtrack.paused) {
        if (userPaused) return;
        wantsPlay = true;
        start(0).then((ok) => { if (ok) ramp(PEAK_VOL, 4200); });
      } else ramp(PEAK_VOL, 3600);
    } else if (!e.isIntersecting && inside) {
      inside = false;
      wantsPlay = false;
      if (!soundtrack.paused) ramp(BASE_VOL, 2400);
    }
  }, { threshold: .45 }).observe(memory);
}
