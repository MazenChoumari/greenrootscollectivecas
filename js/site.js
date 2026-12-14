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

const reducedMotion = ({ matches: false });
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
  'Untouched: grass and hedge beside the colored fence, before any work.',
  'Cleared: ground leveled, beds marked out and pallet edging laid.',
  'Planted: the same plot with raised beds filling in.'
];
const reduce = ({ matches: false }).matches;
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
// Where each song's sound really begins (seconds): the silent lead-ins are skipped so music is heard the moment it starts.
const songStart = [5.2, 0.9, 0, 1.8, 0];
// Levels are gains: .5 while browsing, 1.4 at the ending (a real swell, kept clean by a soft limiter).
const BASE_VOL = .5, PEAK_VOL = 1.9;
// The music state only lives for this visit (a reload keeps it); a new visit always starts again at song 1.
try { localStorage.removeItem('grc-music'); } catch { /* private mode */ }
const store = {
  read() { try { return JSON.parse(sessionStorage.getItem('grc-music')) || {}; } catch { return {}; } },
  write(o) { try { sessionStorage.setItem('grc-music', JSON.stringify(o)); } catch { /* private mode */ } }
};
const saved = store.read();
let trackIndex = Number.isInteger(saved.i) && saved.i >= 0 && saved.i < playlist.length ? saved.i : 0;
let resumeAt = typeof saved.t === 'number' ? saved.t : 0;
let userPaused = false, rampId = 0, target = BASE_VOL;
soundtrack.preload = 'metadata';
// As soon as the visitor shows any interest, buffer the whole song so pressing play starts it at once.
const warm = () => { if (soundtrack.preload !== 'auto') soundtrack.preload = 'auto'; };
['pointerdown', 'keydown', 'touchstart', 'wheel'].forEach((t) => addEventListener(t, warm, { capture: true, once: true, passive: true }));
['pointerenter', 'focusin', 'touchstart'].forEach((t) => $('#player')?.addEventListener(t, warm, { once: true, passive: true }));
soundtrack.src = playlist[trackIndex];
soundtrack.volume = BASE_VOL;

// Route the music through a gain stage once the visitor has interacted, so the ending can swell past normal volume.
let ctx = null, gainNode = null, analyser = null;
function graph() {
  if (ctx) return true;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return false;
  try {
    ctx = new AC();
    gainNode = ctx.createGain();
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -6; limiter.knee.value = 8; limiter.ratio.value = 4; limiter.attack.value = .01; limiter.release.value = .35;
    // The analyser reads the song before the volume stage, so the player's bars move the same at any volume.
    analyser = ctx.createAnalyser();
    analyser.fftSize = 256; analyser.smoothingTimeConstant = .7;
    ctx.createMediaElementSource(soundtrack).connect(analyser).connect(gainNode).connect(limiter).connect(ctx.destination);
    gainNode.gain.value = soundtrack.volume;
    soundtrack.volume = 1;
  } catch { ctx = null; gainNode = null; analyser = null; return false; }
  return true;
}
['pointerdown', 'keydown', 'touchend'].forEach((t) => addEventListener(t, graph, { capture: true, once: true }));
const level = () => (gainNode ? gainNode.gain.value : soundtrack.volume);
function setLevel(v) {
  if (gainNode) { gainNode.gain.cancelScheduledValues(ctx.currentTime); gainNode.gain.value = v; }
  else soundtrack.volume = Math.min(1, v);
}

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

// Smooth volume moves: a gentle ease for swells, a slow ease-in when the music fades in from silence.
function ramp(to, ms) {
  target = to;
  const from = level(), fadeIn = from < .05;
  const ease = (k) => (fadeIn ? 1 - (1 - k) * (1 - k) : k * k * (3 - 2 * k)); // fade-ins are heard at once, then settle
  const id = ++rampId;
  if (gainNode) {
    const g = gainNode.gain, t = ctx.currentTime, n = 128, curve = new Float32Array(n);
    for (let i = 0; i < n; i++) curve[i] = from + (to - from) * ease(i / (n - 1));
    g.cancelScheduledValues(t);
    g.setValueAtTime(from, t);
    try { g.setValueCurveAtTime(curve, t + .01, ms / 1000); } catch { g.linearRampToValueAtTime(to, t + ms / 1000); }
    return;
  }
  const t0 = performance.now();
  const step = (now) => {
    if (id !== rampId) return;
    const k = Math.min(1, (now - t0) / ms);
    soundtrack.volume = Math.max(0, Math.min(1, from + (to - from) * ease(k)));
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

async function start(fromVolume, quiet) {
  musicStatus.hidden = true;
  if (resumeAt) {
    const seek = () => { try { soundtrack.currentTime = resumeAt; } catch { /* not seekable yet */ } resumeAt = 0; };
    if (soundtrack.readyState >= 1) seek(); else soundtrack.addEventListener('loadedmetadata', seek, { once: true });
  }
  if (!resumeAt) {
    const lead = songStart[trackIndex] || 0;
    const skip = () => { if (soundtrack.currentTime < lead - .05) { try { soundtrack.currentTime = lead; } catch { /* not seekable yet */ } } };
    if (soundtrack.readyState >= 1) skip(); else soundtrack.addEventListener('loadedmetadata', skip, { once: true });
  }
  if (typeof fromVolume === 'number') setLevel(fromVolume);
  // Ask for playback first and wake the audio engine alongside it, so the first note is never held back.
  try { const playing = soundtrack.play(); if (ctx && ctx.state === 'suspended') ctx.resume(); await playing; return true; }
  catch { if (!quiet) { musicStatus.hidden = false; musicStatus.textContent = 'The soundtrack could not play. Try again.'; } syncMusicButton(); return false; }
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

// Song position: a slim bar under the player that shows on hover; drag or click to jump.
const seek = $('#music-seek');
if (seek) {
  const fmt = (t) => { t = Math.max(0, Math.floor(t || 0)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
  const now = $('.x-pl-now'), dur = $('.x-pl-dur');
  let dragging = false;
  const paint = () => {
    const d = soundtrack.duration;
    const t = soundtrack.currentTime || resumeAt || 0;
    if (!dragging) seek.value = d ? Math.round((t / d) * 1000) : 0;
    seek.style.setProperty('--p', (seek.value / 10) + '%');
    now.textContent = fmt(dragging && d ? (seek.value / 1000) * d : t);
    dur.textContent = d ? fmt(d) : '0:00';
  };
  let raf = 0;
  const loop = () => { paint(); raf = soundtrack.paused ? 0 : requestAnimationFrame(loop); };
  soundtrack.addEventListener('play', () => { if (!raf) raf = requestAnimationFrame(loop); });
  ['pause', 'loadedmetadata', 'durationchange', 'seeked', 'emptied'].forEach((ev) => soundtrack.addEventListener(ev, paint));
  seek.addEventListener('input', () => { dragging = true; paint(); });
  seek.addEventListener('change', () => {
    dragging = false;
    if (soundtrack.duration) { try { soundtrack.currentTime = (seek.value / 1000) * soundtrack.duration; } catch { /* not seekable yet */ } }
    paint();
  });
  paint();
}

// The player's bars move with the song: four frequency bands read from the analyser every frame.
const eqBars = player ? [...player.querySelectorAll('.x-pl-bars i')] : [];
if (eqBars.length) {
  let bins = null, raf = 0;
  const bands = [[0, 3], [3, 9], [9, 18], [18, 40]];
  const peak = bands.map(() => 20); // each band scales to its own recent loudest moment
  const draw = () => {
    raf = 0;
    if (!analyser || soundtrack.paused) { eqBars.forEach((b) => (b.style.transform = '')); player.classList.remove('x-eq-live'); return; }
    if (!bins) bins = new Uint8Array(analyser.frequencyBinCount);
    analyser.getByteFrequencyData(bins);
    player.classList.add('x-eq-live');
    eqBars.forEach((bar, k) => {
      const [a, z] = bands[k % bands.length];
      let sum = 0; for (let i = a; i < z; i++) sum += bins[i];
      const avg = sum / (z - a);
      peak[k] = Math.max(avg, peak[k] * .99, 6);
      const v = Math.min(1, Math.pow(avg / peak[k], 1.6));
      bar.style.transform = `scaleY(${(.14 + v * .86).toFixed(3)})`;
    });
    raf = requestAnimationFrame(draw);
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(draw); };
  soundtrack.addEventListener('play', kick);
  soundtrack.addEventListener('playing', kick);
  soundtrack.addEventListener('pause', kick);
}

// The ending: reaching the memorial swells the music like a final scene; if it was off, it fades in from silence.
const memory = $('#memory');
if (memory) {
  let waiting = false;
  const fadeIn = () => start(0, true).then((ok) => {
    if (ok) { ramp(PEAK_VOL, 3500); return; }
    // Browsers only allow sound after a click or key press: bring it in on the next one.
    if (waiting) return;
    waiting = true;
    musicStatus.hidden = false;
    musicStatus.textContent = 'Click anywhere to bring in the music';
    const go = () => {
      ['pointerdown', 'keydown', 'touchend'].forEach((t) => removeEventListener(t, go, true));
      waiting = false; musicStatus.hidden = true;
      if (soundtrack.paused && !userPaused) { graph(); start(0, true).then((ok) => ok && ramp(memory.classList.contains('in') ? PEAK_VOL : BASE_VOL, 3000)); }
    };
    ['pointerdown', 'keydown', 'touchend'].forEach((t) => addEventListener(t, go, true));
  });
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting) {
      memory.classList.add('in');
      if (soundtrack.paused) { if (!userPaused) fadeIn(); }
      else ramp(PEAK_VOL, 4500);
    } else {
      memory.classList.remove('in');
      if (!soundtrack.paused && target === PEAK_VOL) ramp(BASE_VOL, 3200);
    }
  }, { threshold: .3 }).observe(memory);
}

// Phones: the song's time bar sits just under the header, whatever height the header has.
(() => {
  const head = document.querySelector('.masthead');
  if (!head) return;
  const set = () => document.documentElement.style.setProperty('--x-head-h', `${Math.round(head.getBoundingClientRect().bottom)}px`);
  set();
  addEventListener('resize', set, { passive: true });
  addEventListener('scroll', set, { passive: true });
})();

// Time bar on touch screens: a tap on the player shows it for a few seconds, then it slips away.
(() => {
  const player = document.getElementById('player');
  if (!player || !window.matchMedia('(hover: none)').matches) return;
  let t = 0;
  const show = () => { player.classList.add('x-seek-show'); clearTimeout(t); t = setTimeout(() => player.classList.remove('x-seek-show'), 3500); };
  player.addEventListener('pointerdown', show);
  player.addEventListener('input', show);
})();
