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

const soundtrack = $('#soundtrack');
const musicButton = $('#music');
const musicStatus = $('#music-status');
const player = $('#player');

// Playlist: the original track first, then 2 to 5, then round again.
const playlist = ['audio/soundtrack.mp3', 'audio/soundtrack-2.mp3', 'audio/soundtrack-3.mp3', 'audio/soundtrack-4.mp3', 'audio/soundtrack-5.mp3'];
const BASE_VOL = .45, PEAK_VOL = .95;
const store = {
  read() { try { return JSON.parse(localStorage.getItem('grc-music')) || {}; } catch { return {}; } },
  write(o) { try { localStorage.setItem('grc-music', JSON.stringify(o)); } catch { /* private mode */ } }
};
const saved = store.read();
let trackIndex = Number.isInteger(saved.i) && saved.i >= 0 && saved.i < playlist.length ? saved.i : 0;
let resumeAt = typeof saved.t === 'number' ? saved.t : 0;
let userPaused = false, rampId = 0, target = BASE_VOL;
soundtrack.preload = 'metadata';
soundtrack.src = playlist[trackIndex];
soundtrack.volume = BASE_VOL;

const save = () => store.write({ i: trackIndex, t: soundtrack.currentTime || resumeAt || 0, on: !soundtrack.paused });

function syncMusicButton() {
  const on = !soundtrack.paused;
  musicButton.setAttribute('aria-pressed', String(on));
  const label = on ? 'Pause music' : 'Play music';
  $('#mtxt').textContent = on ? `Song ${trackIndex + 1} of ${playlist.length}` : 'Play music';
  musicButton.setAttribute('aria-label', label);
  musicButton.title = label;
  if (player) player.dataset.state = on ? 'on' : (soundtrack.currentTime > 0 || resumeAt > 0 ? 'paused' : 'off');
}

function ramp(to, ms) {
  target = to;
  const from = soundtrack.volume, t0 = performance.now(), id = ++rampId;
  const step = (now) => {
    if (id !== rampId) return;
    const k = Math.min(1, (now - t0) / ms), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    soundtrack.volume = Math.max(0, Math.min(1, from + (to - from) * e));
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

async function start(fromVolume) {
  musicStatus.hidden = true;
  if (resumeAt) {
    const seek = () => { try { soundtrack.currentTime = resumeAt; } catch { /* not seekable yet */ } resumeAt = 0; };
    if (soundtrack.readyState >= 1) seek(); else soundtrack.addEventListener('loadedmetadata', seek, { once: true });
  }
  if (typeof fromVolume === 'number') soundtrack.volume = fromVolume;
  try { await soundtrack.play(); return true; }
  catch { musicStatus.hidden = false; musicStatus.textContent = 'The soundtrack could not play. Try again.'; syncMusicButton(); return false; }
}

function load(k, play) {
  trackIndex = (k + playlist.length) % playlist.length;
  resumeAt = 0;
  soundtrack.src = playlist[trackIndex];
  save();
  if (play) start(); else syncMusicButton();
}

soundtrack.addEventListener('play', () => { syncMusicButton(); save(); });
soundtrack.addEventListener('pause', () => { syncMusicButton(); save(); });
soundtrack.addEventListener('timeupdate', () => { if (Math.floor(soundtrack.currentTime) % 2 === 0) save(); });
addEventListener('pagehide', save);
soundtrack.addEventListener('ended', () => load(trackIndex + 1, true));
soundtrack.addEventListener('error', () => {
  musicStatus.hidden = false;
  musicStatus.textContent = 'The soundtrack could not be loaded.';
  syncMusicButton();
});

musicButton.addEventListener('click', () => {
  if (!soundtrack.paused) { userPaused = true; soundtrack.pause(); return; }
  userPaused = false;
  start(target);
});
$('#music-prev')?.addEventListener('click', () => {
  // Like any player: early in a song, go back one; otherwise restart this one.
  if (soundtrack.currentTime > 4) { soundtrack.currentTime = 0; return; }
  load(trackIndex - 1, !soundtrack.paused);
});
$('#music-next')?.addEventListener('click', () => load(trackIndex + 1, !soundtrack.paused));

// Picked up where it was left: if the music was on before a reload, it comes back on the first click or key press.
if (saved.on) {
  const resume = () => { if (soundtrack.paused && !userPaused) start(target); };
  addEventListener('pointerdown', resume, { once: true, capture: true });
  addEventListener('keydown', resume, { once: true, capture: true });
}
syncMusicButton();

// The ending: reaching the memorial raises the music, starting it softly if it was off.
const memory = $('#memory');
if (memory) {
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting) {
      memory.classList.add('in');
      if (soundtrack.paused) {
        if (!userPaused) start(0).then((ok) => { if (ok) ramp(PEAK_VOL, 5000); });
      } else ramp(PEAK_VOL, 3800);
    } else if (!soundtrack.paused && target === PEAK_VOL) ramp(BASE_VOL, 2600);
  }, { threshold: .45 }).observe(memory);
}
