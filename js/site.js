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
$$('.hero, .origin').forEach((section) => leafSections.observe(section));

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

const gardenFeatures = {
  central: ['Central bed', 'The long bed near the top centre of the working sketch.'],
  side: ['Right-hand bed', 'The long planting strip follows the right edge in the original drawing.'],
  small: ['Small beds', 'Ten small beds appear on the left in five rows of two.'],
  compost: ['Compost', 'The compost bin sits at the upper left in the notebook plan.'],
  tables: ['Work tables', 'Two work tables sit below the compost area in the sketch.']
};
const featureKeys = Object.keys(gardenFeatures);

function gardenPlan() {
  const rect = (x, y, width, height) =>
    `<rect class="plan-bed" x="${x}" y="${y}" width="${width}" height="${height}" rx="2"/>`;
  const feature = (key, x, y, shapes) => `
    <g class="plan-feature" data-key="${key}">
      ${shapes}
      <circle class="plan-pin" cx="${x}" cy="${y}" r="8"/>
      <text class="plan-pin-number" x="${x}" y="${y}" dy=".35em" text-anchor="middle">${featureKeys.indexOf(key) + 1}</text>
    </g>`;
  const smallBeds = Array.from({ length: 10 }, (_, i) =>
    rect(60 + (i % 2) * 43, 155 + Math.floor(i / 2) * 31, 38, 21)
  ).join('');
  return `<svg viewBox="0 0 270 348" role="img" aria-label="Working garden plan, approximately six metres wide and twelve metres long. Use the numbered legend to explore the features.">
    <g class="plan-dimensions" fill="none">
      <path d="M47 24V14M47 19H232M232 24V14M240 36H250M245 36V310M240 310H250"/>
    </g>
    <text class="plan-label" x="139" y="12" text-anchor="middle">≈ 6 m</text>
    <text class="plan-label" x="258" y="173" text-anchor="middle" transform="rotate(90 258 173)">≈ 12 m</text>
    <path class="plan-boundary" d="M47 36H232V309H47Z"/>
    ${feature('compost', 71, 61, rect(59, 48, 24, 27))}
    ${feature('tables', 72, 99, rect(59, 83, 24, 22) + rect(59, 109, 24, 22))}
    ${feature('central', 141, 98, rect(130, 48, 22, 100))}
    ${feature('side', 210, 170, rect(199, 48, 22, 247))}
    ${feature('small', 100, 235, smallBeds)}
  </svg>`;
}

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

$('#garden-diagram').innerHTML = gardenPlan();
$('#hotspots').innerHTML = featureKeys.map((key, index) =>
  `<button type="button" data-key="${key}" aria-controls="hotspot-info"><span aria-hidden="true">${index + 1}</span>${gardenFeatures[key][0]}</button>`
).join('');
const featureButtons = $$('#hotspots button');
const planFeatures = $$('#garden-diagram .plan-feature');
function showFeature(key) {
  const [title, description] = gardenFeatures[key];
  selectButton(featureButtons, featureButtons[featureKeys.indexOf(key)]);
  planFeatures.forEach((feature) => feature.classList.toggle('selected', feature.dataset.key === key));
  $('#hotspot-info').innerHTML = '<h4>' + title + '</h4><p>' + description + '</p>';
}
[...featureButtons, ...planFeatures].forEach((feature) => {
  feature.addEventListener('click', () => showFeature(feature.dataset.key));
});
showFeature('central');

const roleGroups = new Map();
for (const [key, role] of Object.entries(data.roles)) {
  const group = role[0];
  if (!roleGroups.has(group)) roleGroups.set(group, []);
  roleGroups.get(group).push([key, role]);
}
$('#team-diagram').innerHTML = Array.from(roleGroups, ([group, roles]) =>
  '<div class="org-tier"><p class="eyebrow">' + group + '</p><div class="chips">' +
  roles.map(([key, [, title]]) => '<button type="button" data-role="' + key + '">' + title + '</button>').join('') +
  '</div></div>'
).join('');
const roleButtons = $$('[data-role]');
function showRole(button) {
  selectButton(roleButtons, button);
  const [group, title, description, duties] = data.roles[button.dataset.role];
  const portraitRoles = ['dir'];
  const portrait = portraitRoles.includes(button.dataset.role)
    ? '<img class="role-portrait" src="images/editorial/role-' + button.dataset.role +
      '.webp" width="124" height="124" alt="Face-blurred portrait from the January 2026 dossier">'
    : '';
  $('#role-info').innerHTML = portrait + '<p class="eyebrow">' + group + '</p><h3>' + title +
    '</h3><p>' + description + '</p><ul>' + duties.map((duty) => '<li>' + duty + '</li>').join('') + '</ul>';
}
roleButtons.forEach((button) => button.addEventListener('click', () => showRole(button)));
showRole(roleButtons[0]);

$('#routes').innerHTML = data.pathways.map(([title], index) =>
  '<button class="route-card" type="button" data-route="' + index + '"><span>0' +
  (index + 1) + '</span><strong>' + title + '</strong><span aria-hidden="true">↗</span></button>'
).join('');
const routeButtons = $$('[data-route]');
function showRoute(index) {
  const [title, description, steps] = data.pathways[index];
  selectButton(routeButtons, routeButtons[index]);
  const nextStep = index === 2 ? 'See how to join' : index === 3 ? 'Arrange a class visit' : '';
  const routeLink = nextStep ? `<a class="chapter-link" href="#contact">${nextStep} ↗</a>` : '';
  $('#route-info').innerHTML = '<h3>' + title + '</h3><p>' + description + '</p><ol>' +
    steps.map((step) => '<li>' + step + '</li>').join('') + '</ol>' + routeLink;
}
routeButtons.forEach((button, index) => button.addEventListener('click', () => showRoute(index)));
showRoute(0);

const quiz = $('#quiz');
const quizOpener = $('#quiz-open');
quizOpener.addEventListener('click', () => {
  quiz.hidden = !quiz.hidden;
  quizOpener.setAttribute('aria-expanded', String(!quiz.hidden));
  if (!quiz.hidden) $('button', quiz).focus();
});
const quizOptions = [
  ['I want to shape the program long term', 0],
  ['I have experience and want to lead sessions', 1],
  ['I’m an older student who wants to volunteer', 2],
  ['I’m asking about a primary class visit', 3]
];
function showQuiz() {
  quiz.innerHTML = '<p>Choose the option closest to you.</p><div class="chips">' +
    quizOptions.map(([label, index]) => '<button type="button" data-answer="' + index + '">' + label + '</button>').join('') +
    '</div>';
}
quiz.addEventListener('click', (event) => {
  const answer = event.target.closest('[data-answer]');
  if (answer) {
    const index = Number(answer.dataset.answer);
    const [title, description] = data.pathways[index];
    showRoute(index);
    quiz.innerHTML = '<div tabindex="-1"><h3>' + title + '</h3><p>' + description +
      '</p><p><a href="#route-info">Read the pathway</a></p></div><button type="button" data-reset>Start again</button>';
    $('div', quiz).focus();
  } else if (event.target.closest('[data-reset]')) {
    showQuiz();
    $('button', quiz).focus();
  }
});
showQuiz();

$('#session-steps').innerHTML = data.session.map(([title], index) =>
  '<button type="button" data-step="' + index + '">' + (index + 1) + '. ' + title + '</button>'
).join('');
const sessionButtons = $$('[data-step]');
function showSession(button) {
  const [title, description] = data.session[Number(button.dataset.step)];
  selectButton(sessionButtons, button);
  $('#session-info').innerHTML = '<h3>' + title + '</h3><p>' + description + '</p>';
}
sessionButtons.forEach((button) => button.addEventListener('click', () => showSession(button)));
showSession(sessionButtons[0]);

$('#systems-list').innerHTML = data.systems.map(([number, title, description]) =>
  `<div class="archive-entry"><dt><span aria-hidden="true">${number}</span>${title}</dt><dd>${description}</dd></div>`
).join('');
const outcomeEvidence = [
  ['origin', 'Founding Log · starting the project and sharing the work'],
  ['build', 'Build Log · learning to turn salvage into structures'],
  ['build', 'Build Log · site plan and pilot budget'],
  ['garden', 'Finished Garden · the completed plot'],
  ['team', 'Team · how responsibilities are shared'],
  ['club', 'The Club · environmental learning in practice'],
  ['garden', 'Garden schematic · planning safe paths and access']
];
$('#outcomes').innerHTML = data.outcomes.map(([title, description], index) => {
  const [anchor, label] = outcomeEvidence[index];
  const number = String(index + 1).padStart(2, '0');
  return `<details name="cas-outcomes" ${index === 0 ? 'open' : ''}>
    <summary><span>${number}</span><strong>${title}</strong></summary>
    <div><p>${description}</p><a class="chapter-link" href="#${anchor}">${label} ↗</a></div>
  </details>`;
}).join('');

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

const lightbox = $('#lightbox');
const photos = $$('.gallery-photo');
let openPhoto = 0;
function showPhoto(index) {
  openPhoto = (index + photos.length) % photos.length;
  const source = $('img', photos[openPhoto]);
  const image = $('#lightbox-image');
  image.src = source.src;
  image.alt = source.alt;
  $('#lightbox-caption').textContent = (openPhoto + 1) + ' / ' + photos.length + ' · ' + $('span', photos[openPhoto]).textContent;
}
photos.forEach((photo, index) => photo.addEventListener('click', () => {
  showPhoto(index);
  lightbox.showModal();
}));
lightbox.addEventListener('click', (event) => {
  if (event.target === lightbox) lightbox.close();
});
$$('[data-photo]', lightbox).forEach((button) => button.addEventListener('click', () => showPhoto(openPhoto + Number(button.dataset.photo))));
lightbox.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft') showPhoto(openPhoto - 1);
  if (event.key === 'ArrowRight') showPhoto(openPhoto + 1);
});

const soundtrack = $('#soundtrack');
const musicButton = $('#music');
const musicStatus = $('#music-status');

function syncMusicButton() {
  musicButton.setAttribute('aria-pressed', String(!soundtrack.paused));
  const label = soundtrack.paused ? 'Play music' : 'Pause music';
  $('#mtxt').textContent = label;
  musicButton.setAttribute('aria-label', label);
  musicButton.title = label;
}

soundtrack.addEventListener('play', syncMusicButton);
soundtrack.addEventListener('pause', syncMusicButton);
musicButton.addEventListener('click', async () => {
  if (!soundtrack.paused) {
    soundtrack.pause();
    return;
  }
  if (!soundtrack.getAttribute('src') && !$('source', soundtrack)) {
    musicStatus.hidden = false;
    musicStatus.textContent = 'The soundtrack is coming soon.';
    return;
  }
  musicStatus.hidden = true;
  try {
    await soundtrack.play();
  } catch {
    musicStatus.hidden = false;
    musicStatus.textContent = 'The soundtrack could not play. Try again.';
    syncMusicButton();
  }
});
// A looping track should never end silently, and a missing or broken file should be reported.
soundtrack.addEventListener('ended', () => { soundtrack.currentTime = 0; soundtrack.play().catch(syncMusicButton); });
soundtrack.addEventListener('error', () => {
  musicStatus.hidden = false;
  musicStatus.textContent = 'The soundtrack could not be loaded.';
  syncMusicButton();
}, true);
