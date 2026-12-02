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
linkDialog(menu, $('#menu-open'));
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
new IntersectionObserver(([entry]) => {
  entry.target.classList.toggle('visible', entry.isIntersecting);
}).observe($('#origin'));

const hero = $('.hero');
let depthFrame = 0;
window.addEventListener('scroll', () => {
  if (depthFrame || reducedMotion.matches || scrollY > hero.offsetHeight) return;
  depthFrame = requestAnimationFrame(() => {
    hero.style.setProperty('--depth', Math.min(42, scrollY * .13) + 'px');
    depthFrame = 0;
  });
}, { passive: true });

const primaryLinks = $$('.primary a');
const primaryByChapter = {
  gap: 0, origin: 0, build: 0, garden: 1, team: 1, pathways: 1, club: 1,
  systems: 1, impact: 1, cas: 2
};
const chapterObserver = new IntersectionObserver((entries) => {
  const active = entries.find((entry) => entry.isIntersecting);
  if (!active) return;
  primaryLinks.forEach((link, index) => {
    if (index === primaryByChapter[active.target.id]) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}, { rootMargin: '-28% 0px -65% 0px' });
$$('main > section').forEach((section) => chapterObserver.observe(section));

const beds = [
  ['central', 139, 34, 120, 20], ['side', 38, 65, 24, 132], ['side', 338, 65, 24, 137],
  ...Array.from({ length: 10 }, (_, i) => [
    'small', 91 + (i % 5) * 45, 80 + Math.floor(i / 5) * 60, 33, 20
  ])
];
const gardenFeatures = {
  central: ['Central bed', 'About 4.3 m long, 60 cm wide and 15 cm high.'],
  side: ['Side beds', 'Two long beds, about 5.6 m and 5.8 m long and nearly 70 cm wide.'],
  small: ['Small beds', 'Ten beds, each about 1.2 m long, 60 cm wide and 15 cm high.'],
  compost: ['Compost', 'Organic garden waste goes here to break down into compost.'],
  tables: ['Work tables', 'Two tables with shelves provide space for potting, tools and workshops.'],
  water: ['Water line', 'The drip line feeds the growing beds.']
};

function diagram(stage, interactive) {
  const hotspot = (key) => interactive
    ? 'role="button" tabindex="0" aria-pressed="false" data-key="' + key + '" aria-label="' + gardenFeatures[key][0] + '"'
    : '';
  const frame = '<path class="plan-boundary" d="M22 248V18H378V248H222M178 248H22"/>';
  const paths = stage >= 1 ? '<path class="plan-path" d="M200 245V215H74V62H324V215H200M74 116H324"/>' : '';
  const renderedBeds = beds.map(([key, x, y, width, height]) =>
    '<rect class="' + (stage >= 2 ? 'plan-bed' : 'plan-mark') + '" x="' + x + '" y="' + y + '" width="' + width + '" height="' + height + '" ' + hotspot(key) + '/>'
  ).join('');
  const furniture = stage >= 2
    ? '<rect class="plan-mark" x="30" y="215" width="32" height="22" ' + hotspot('compost') + '/><rect class="plan-mark" x="263" y="221" width="40" height="16" ' + hotspot('tables') + '/><rect class="plan-mark" x="312" y="221" width="40" height="16" ' + hotspot('tables') + '/>'
    : '';
  const water = stage === 3 ? '<path class="plan-water" d="M366 236V60H30V187M74 74H322M74 132H322" ' + hotspot('water') + '/>' : '';
  return '<svg viewBox="0 0 400 270" aria-label="Garden layout" ' +
    (interactive ? 'role="group"' : 'role="img"') + '>' + frame + paths + renderedBeds +
    furniture + water + '<text x="200" y="263" text-anchor="middle" fill="currentColor" font-size="10">Entrance</text></svg>';
}

const stageNames = ['Plan the plot', 'Clear the ground', 'Assemble the beds', 'Plant and water'];
const stageCaptions = [
  'Establish the footprint and entrances.',
  'Mark walkways so groups can move around the beds.',
  'Set the timber frames, compost area and work tables in place.',
  'Connect the drip line and start growing.'
];
const stageButtons = $$('.stage');
let currentStage = -1;
function showStage(index) {
  if (index === currentStage) return;
  currentStage = index;
  selectButton(stageButtons, stageButtons[index]);
  $('#stage-title').textContent = stageNames[index];
  $('#stage-caption').textContent = stageCaptions[index];
  $('#build-diagram').innerHTML = diagram(index, false);
}
showStage(0);
stageButtons.forEach((button, index) => button.addEventListener('click', () => showStage(index)));
const stageObserver = new IntersectionObserver((entries) => {
  const current = entries.find((entry) => entry.isIntersecting);
  if (current && !matchMedia('(max-width: 700px)').matches) showStage(Number(current.target.dataset.stage));
}, { rootMargin: '-26% 0px -54% 0px' });
$$('[data-stage]').forEach((stage) => stageObserver.observe(stage));

const slider = $('#compare');
const renderComparison = () => $('#compare-view').style.setProperty('--split', slider.value + '%');
slider.addEventListener('input', renderComparison);
$$('[data-compare]').forEach((button) => button.addEventListener('click', () => {
  slider.value = button.dataset.compare;
  renderComparison();
}));

$('#garden-diagram').innerHTML = diagram(3, true);
$('#hotspots').innerHTML = Object.entries(gardenFeatures).map(([key, [title]]) =>
  '<button type="button" data-key="' + key + '">' + title + '</button>'
).join('');
const hotspots = $$('#garden-diagram [data-key], #hotspots [data-key]');
function showFeature(key) {
  const [title, description] = gardenFeatures[key];
  hotspots.forEach((hotspot) => hotspot.setAttribute('aria-pressed', String(hotspot.dataset.key === key)));
  $('#hotspot-info').innerHTML = '<h3>' + title + '</h3><p>' + description + '</p>';
}
hotspots.forEach((hotspot) => {
  hotspot.addEventListener('click', () => showFeature(hotspot.dataset.key));
  if (hotspot instanceof SVGElement) {
    hotspot.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        showFeature(hotspot.dataset.key);
      }
    });
  }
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
  $('#role-info').innerHTML = '<p class="eyebrow">' + group + '</p><h3>' + title +
    '</h3><p>' + description + '</p><ul>' + duties.map((duty) => '<li>' + duty + '</li>').join('') + '</ul>';
}
roleButtons.forEach((button) => button.addEventListener('click', () => showRole(button)));
showRole(roleButtons[0]);

function disclosure(title, content, id = '') {
  return '<details' + (id ? ' id="' + id + '"' : '') + '><summary>' + title +
    '</summary>' + content + '</details>';
}
$('#routes').innerHTML = data.pathways.map(([title, description, steps], index) =>
  disclosure(title, '<p>' + description + '</p><ol>' +
    steps.map((step) => '<li>' + step + '</li>').join('') + '</ol>', 'route-' + index)
).join('');

const quiz = $('#quiz');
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
    const route = $('#route-' + index);
    route.open = true;
    quiz.innerHTML = '<div tabindex="-1"><h3>' + title + '</h3><p>' + description +
      '</p><p><a href="#route-' + index + '">Read the pathway</a></p></div><button type="button" data-reset>Start again</button>';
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
  disclosure(number + ' · ' + title, '<p>' + description + '</p>')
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
$('#outcomes').innerHTML = data.outcomes.map(([title, description], index) =>
  disclosure((index + 1) + '. ' + title, '<p>' + description + '</p><p><a href="#' +
    outcomeEvidence[index][0] + '">' + outcomeEvidence[index][1] + ' ↗</a></p>')
).join('');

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

/* ---------------------------------------------------------------- music: a quiet generated garden ambience */
(function () {
  var btn = $('#music'), txt = $('#mtxt'); if (!btn) return;
  var AC = null, master = null, bus = null, playing = false;
  function note(f, t, d, g, dest) {
    var o = AC.createOscillator(), v = AC.createGain();
    o.type = 'triangle'; o.frequency.value = f;
    v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + .04); v.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(v); v.connect(dest); o.start(t); o.stop(t + d + .05);
  }
  function build() {
    AC = new (window.AudioContext || window.webkitAudioContext)();
    master = AC.createGain(); master.gain.value = 0; master.connect(AC.destination);
    bus = AC.createGain(); bus.gain.value = 1;
    var dl = AC.createDelay(1), fb = AC.createGain(), lp = AC.createBiquadFilter();
    dl.delayTime.value = .42; fb.gain.value = .38; lp.type = 'lowpass'; lp.frequency.value = 2200;
    bus.connect(master); bus.connect(dl); dl.connect(lp); lp.connect(fb); fb.connect(dl); lp.connect(master);
    var CH = [[110, 164.81, 220, 261.63], [98, 146.83, 196, 246.94], [130.81, 196, 261.63, 329.63], [87.31, 130.81, 174.61, 220]];
    var PENTA = [440, 523.25, 587.33, 659.25, 783.99, 880];
    var ci = 0, next = AC.currentTime + .3;
    function sched() {
      if (next < AC.currentTime) next = AC.currentTime + .1;
      while (next < AC.currentTime + 4) {
        CH[ci++ % 4].forEach(function (f) {
          [-1, 1].forEach(function (s) {
            var o = AC.createOscillator(), v = AC.createGain(), fl = AC.createBiquadFilter();
            o.type = 'triangle'; o.frequency.value = f * (1 + s * .0035);
            fl.type = 'lowpass'; fl.frequency.value = 700;
            v.gain.setValueAtTime(0, next); v.gain.linearRampToValueAtTime(.035, next + 1.6); v.gain.linearRampToValueAtTime(0, next + 7.6);
            o.connect(fl); fl.connect(v); v.connect(master); o.start(next); o.stop(next + 7.8);
          });
        });
        var t = next + .6;
        while (t < next + 7.6) { note(PENTA[Math.floor(Math.random() * PENTA.length)], t, 2.8, .05, bus); t += .9 + Math.random() * 1.6; }
        next += 8;
      }
    }
    sched();
    setInterval(() => { if (playing) sched(); }, 1000);
  }
  function setPlaying(p) {
    playing = p;
    btn.setAttribute('aria-pressed', p ? 'true' : 'false');
    txt.textContent = p ? 'Music on' : 'Music off';
    btn.setAttribute('aria-label', p ? 'Pause garden sound' : 'Play garden sound');
  }
  btn.onclick = function () {
    try {
      if (!AC) { build(); AC.resume(); master.gain.linearRampToValueAtTime(.7, AC.currentTime + 1.6); setPlaying(true); return; }
      if (playing) { master.gain.linearRampToValueAtTime(0, AC.currentTime + .6); setPlaying(false); }
      else { AC.resume(); master.gain.linearRampToValueAtTime(.7, AC.currentTime + .9); setPlaying(true); }
    } catch (e) { setPlaying(false); }
  };
})();
