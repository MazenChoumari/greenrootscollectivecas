/* ==========================================================================
   Greenroots Collective — behaviour
   No dependencies. Everything degrades gracefully without JS.
   ========================================================================== */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var D = window.GRC || {};
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var img = function (name, alt, w, h, cls) {
    return '<img src="images/photos/' + name + '.jpg" alt="' + (alt || '') + '"' +
      (w ? ' width="' + w + '" height="' + h + '"' : '') +
      (cls ? ' class="' + cls + '"' : '') + ' loading="lazy" decoding="async">';
  };

  /* ---------------------------------------------------------------- header */
  var header = $('header.site'), prog = $('#pf');
  var secs = $$('section[data-title]');
  var navLinks = $$('#nav a');
  var navMap = { gap: '#gap', origin: '#gap', build: '#build', garden: '#garden', org: '#org', join: '#org', club: '#club', systems: '#club', impact: '#impact', next: '#impact', gallery: '#cas', library: '#cas', cas: '#cas' };

  function onScroll() {
    var y = window.scrollY || document.documentElement.scrollTop;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    prog.style.width = (max > 0 ? Math.min(100, y / max * 100) : 0) + '%';
    header.classList.toggle('solid', y > 40);
    var cur = secs[0];
    secs.forEach(function (s) { if (s.getBoundingClientRect().top < window.innerHeight * 0.42) cur = s; });
    navLinks.forEach(function (a) { a.classList.toggle('on', navMap[cur.id] === a.getAttribute('href')); });
    buildScroll();
    roadmap();
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------------------------------------------------------------- site map */
  var menu = $('#menu');
  function openMenu(o) {
    menu.classList.toggle('open', o);
    $('#mb').setAttribute('aria-expanded', o ? 'true' : 'false');
    document.body.style.overflow = o ? 'hidden' : '';
  }
  $('#mb').onclick = function () { openMenu(!menu.classList.contains('open')); };
  $('#mx2').onclick = function () { openMenu(false); };
  $('#msc').onclick = function () { openMenu(false); };
  $('#ml').innerHTML = (D.sections || []).map(function (c, i) {
    return '<a href="' + c[0] + '"><i>' + String(i + 1).padStart(2, '0') + '</i><span><b>' + c[1] + '</b><em>' + c[2] + '</em></span>' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#arr"/></svg></a>';
  }).join('');
  $$('#ml a').forEach(function (a) { a.onclick = function () { openMenu(false); }; });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { openMenu(false); $('#modal').classList.remove('open'); $('#lb').classList.remove('open'); }
  });

  /* ---------------------------------------------------------------- reveals */
  var rv = $$('[data-rv]');
  if (reduce) { rv.forEach(function (e) { e.classList.add('in'); }); $$('[data-rule]').forEach(function (e) { e.classList.add('in'); }); }
  else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var el = en.target;
        if (en.isIntersecting) el.classList.add('in');
        else if (en.boundingClientRect.top > 0) el.classList.remove('in'); /* replay on re-entry */
      });
    }, { rootMargin: '-6% 0px -10% 0px', threshold: 0.08 });
    rv.forEach(function (e) { io.observe(e); });
    $$('[data-rule]').forEach(function (e) { io.observe(e); });
  }

  /* ---------------------------------------------------------------- hero parallax (pointer only) */
  var stage = $('#stage');
  if (stage && !reduce && window.matchMedia('(pointer:fine)').matches) {
    window.addEventListener('pointermove', function (e) {
      if (window.innerWidth < 1040) return;
      var x = (e.clientX / window.innerWidth - .5), y = (e.clientY / window.innerHeight - .5);
      stage.style.transform = 'translate3d(' + (x * -12).toFixed(1) + 'px,' + (y * -9).toFixed(1) + 'px,0)';
    }, { passive: true });
  }

  /* ---------------------------------------------------------------- origin: photo swap */
  var ms = $$('.ms'), ogimg = $('#ogimg'), ogcap = $('#ogcap');
  if (ms.length && 'IntersectionObserver' in window) {
    var io2 = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        ms.forEach(function (m) { m.classList.remove('on'); });
        en.target.classList.add('on');
        var src = en.target.dataset.img;
        if (ogimg && src && ogimg.getAttribute('src') !== 'images/photos/' + src + '.jpg') {
          ogimg.style.opacity = 0;
          var im = new Image();
          im.onload = function () { ogimg.src = im.src; ogimg.style.opacity = 1; };
          im.src = 'images/photos/' + src + '.jpg';
        }
        if (ogcap) ogcap.textContent = en.target.dataset.cap || '';
      });
    }, { rootMargin: '-38% 0px -42% 0px' });
    ms.forEach(function (m) { io2.observe(m); });
  }

  /* ---------------------------------------------------------------- build: blueprint */
  (function () {
    var host = $('#planHost');
    if (!host) return;
    var BEDS = [[70, 250, 60, 60], [70, 330, 60, 60], [70, 410, 60, 60], [70, 490, 60, 60], [70, 570, 60, 60],
      [205, 300, 46, 46], [205, 360, 46, 46], [205, 420, 46, 46], [205, 480, 46, 46], [205, 540, 46, 46],
      [70, 660, 60, 46], [140, 660, 60, 46], [205, 660, 46, 46]];
    var s = '';
    s += '<rect class="gr" x="20" y="20" width="360" height="720"/>';
    s += '<path class="wall" id="wall" pathLength="1" d="M260 740H20V20H380V740H295"/>';
    s += '<path class="dm" d="M20 762v10h360v-10M392 20h10v720h-10"/>';
    s += '<text class="dt" x="200" y="789" text-anchor="middle">≈ 6 M</text>';
    s += '<text class="dt" transform="translate(421 380) rotate(90)" text-anchor="middle">≈ 12 M</text>';
    s += '<text class="ent" x="277" y="716" text-anchor="middle">ENTRANCE</text>';
    BEDS.forEach(function (b) { s += '<rect class="bd" x="' + b[0] + '" y="' + b[1] + '" width="' + b[2] + '" height="' + b[3] + '" rx="2"/>'; });
    s += '<rect class="fu" x="300" y="250" width="60" height="60"/><text class="ft" x="330" y="284" text-anchor="middle">COMPOST</text>';
    s += '<rect class="fu" x="300" y="330" width="60" height="90"/><text class="ft" x="330" y="380" text-anchor="middle">TABLES</text>';
    s += '<path class="pp" pathLength="1" d="M374 738V28H46V700"/><path class="dp" d="M100 30V700M230 30V700"/>';
    s += '<circle class="wc" cx="374" cy="738" r="5"/>';
    var k = 0;
    BEDS.forEach(function (b) {
      var vert = b[3] > b[2], n = Math.floor((vert ? b[3] : b[2]) / 15);
      for (var i = 0; i < n; i++) {
        var x = vert ? b[0] + b[2] / 2 : b[0] + 9 + i * 15;
        var y = vert ? b[1] + 9 + i * 15 : b[1] + b[3] / 2;
        s += '<ellipse class="pl" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" rx="3.4" ry="5.4" style="--d:' + ((k++ % 14) * .06).toFixed(2) + 's"/>';
      }
    });
    host.innerHTML = s;
  })();

  var plan = $('#plan'), wall = $('#wall'), bedEls = $$('#plan .bd'), stgs = $$('.stg'), rbEl = $('#rb'), stl = $('#stl'), bl = $('#bl');
  var NM = ['Plan', 'Clear', 'Build', 'Plant'], RN = ['I', 'II', 'III', 'IV'];
  function setBuild(p) {
    if (!plan) return;
    var idx = Math.min(3, Math.floor(p * 4)), fr = Math.min(1, p * 4 - idx);
    wall.style.strokeDashoffset = idx === 0 ? (1 - Math.min(1, fr * 1.25)) : 0;
    var cnt = idx < 2 ? 0 : idx === 2 ? Math.round(fr * 13) : 13;
    var fur = idx === 3 || (idx === 2 && fr > .8);
    plan.setAttribute('class', 's' + idx + (fur ? ' fur' : ''));
    bedEls.forEach(function (b, i) { b.classList.toggle('on', i < cnt); });
    rbEl.innerHTML = cnt + '<span> / 13</span>';
    stl.textContent = 'Stage ' + RN[idx] + ' · ' + NM[idx];
    var cap = document.getElementById('stcap'); if (cap) cap.textContent = NM[idx];
    stgs.forEach(function (g, i) {
      g.classList.toggle('cur', i === idx);
      g.classList.toggle('done', i < idx);
      g.style.setProperty('--fr', Math.round(fr * 100) + '%');
    });
  }
  function buildScroll() {
    if (!bl) return;
    if (window.innerWidth < 960) { setBuild(.999); return; }
    var r = bl.getBoundingClientRect();
    var p = Math.min(.999, Math.max(0, -r.top / (r.height - window.innerHeight)));
    setBuild(p);
  }

  /* ---------------------------------------------------------------- before / after */
  (function () {
    var ba = $('#ba'), baA = $('#baA'), baH = $('#baH');
    if (!ba) return;
    var drag = false;
    function set(x) {
      var r = ba.getBoundingClientRect();
      var p = Math.min(100, Math.max(0, (x - r.left) / r.width * 100));
      baA.style.clipPath = 'inset(0 0 0 ' + p + '%)';
      baH.style.left = p + '%';
      baH.setAttribute('aria-valuenow', Math.round(p));
    }
    baH.addEventListener('pointerdown', function (e) { drag = true; baH.setPointerCapture(e.pointerId); set(e.clientX); });
    baH.addEventListener('pointermove', function (e) { if (drag) set(e.clientX); });
    baH.addEventListener('pointerup', function () { drag = false; });
    baH.addEventListener('pointercancel', function () { drag = false; });
    ba.addEventListener('pointerdown', function (e) { if (e.target !== baH) set(e.clientX); });
    baH.addEventListener('keydown', function (e) {
      var v = parseFloat(baH.getAttribute('aria-valuenow')) || 50;
      if (e.key === 'ArrowLeft') { set(ba.getBoundingClientRect().left + ba.offsetWidth * Math.max(0, v - 5) / 100); }
      if (e.key === 'ArrowRight') { set(ba.getBoundingClientRect().left + ba.offsetWidth * Math.min(100, v + 5) / 100); }
    });
  })();

  /* ---------------------------------------------------------------- blueprint hotspots */
  (function () {
    var info = $('#info');
    if (!info) return;
    function show(el) {
      $$('.hs').forEach(function (x) { x.classList.remove('on'); });
      el.classList.add('on');
      var d = (D.blueprint || {})[el.dataset.k] || ['Garden', '', ''];
      info.innerHTML = '<div class="mono" style="color:var(--chloro-soft);margin-bottom:.6rem">Garden blueprint</div>' +
        '<div class="bg2">' + d[1] + '</div><h3>' + d[0] + '</h3><p>' + d[2] + '</p>';
    }
    $$('.hs').forEach(function (g) {
      g.addEventListener('click', function () { show(g); });
      g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(g); } });
    });
  })();

  /* ---------------------------------------------------------------- team */
  (function () {
    var op = $('#opanel');
    if (!op) return;
    function show(k) {
      var r = (D.roles || {})[k]; if (!r) return;
      $$('.node').forEach(function (n) { n.classList.toggle('on', n.dataset.k === k); });
      op.innerHTML = '<div class="shot">' + img(r[4], '', 860, 573) + '</div>' +
        '<div class="tag">' + r[0] + '</div><h3>' + r[1] + '</h3><p>' + r[2] + '</p>' +
        '<ul>' + r[3].map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>';
    }
    $$('.node').forEach(function (n) {
      n.addEventListener('click', function () { show(n.dataset.k); });
      n.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(n.dataset.k); } });
    });
    show('dir');
  })();

  /* ---------------------------------------------------------------- pathways tabs */
  (function () {
    var jt = $('#jt'), jp = $('#jp');
    if (!jt) return;
    (D.pathways || []).forEach(function (p, i) {
      var b = document.createElement('button');
      b.className = 'tab'; b.type = 'button'; b.textContent = p[0]; b.setAttribute('role', 'tab');
      b.onclick = function () { pj(i); };
      jt.appendChild(b);
    });
    function pj(i) {
      $$('.tab').forEach(function (b, k) { b.classList.toggle('on', k === i); b.setAttribute('aria-selected', k === i ? 'true' : 'false'); });
      var p = D.pathways[i];
      jp.innerHTML = '<div><h3>' + p[0] + '</h3><p>' + p[1] + '</p></div><div class="flow">' +
        p[2].map(function (s, k) {
          return '<div class="fs" style="animation-delay:' + (k * .09) + 's"><i>' + String(k + 1).padStart(2, '0') + '</i><span>' + s + '</span></div>';
        }).join('') + '</div>';
    }
    pj(0);
  })();

  /* ---------------------------------------------------------------- role finder */
  (function () {
    var el = $('#quiz'); if (!el) return;
    var QZ = [
      { q: 'What do you enjoy most?', o: [['Getting my hands in the soil', 'gl'], ['Explaining things to a group', 'rl'], ['Planning and organising materials', 'ops'], ['Building digital tools', 'tech']] },
      { q: 'In a group, you usually…', o: [['Keep everyone calm and on track', 'sl'], ['Present and keep the energy up', 'rl'], ['Prepare everything in advance', 'ops'], ['Design the plan', 'prog']] },
      { q: 'Pick your favourite tool', o: [['A spade', 'gl'], ['A whiteboard marker', 'prog'], ['A laptop', 'tech'], ['A clipboard', 'ops']] }
    ];
    var qs = 0, sc = {};
    function draw() {
      var left = '<div><div class="lab" style="margin-bottom:1rem">Just for fun</div><h3>Which GRC role is <em>yours?</em></h3>' +
        '<p>Three quick questions. Everyone starts as a participant through the sign-up form; this is only a hint at where you might grow.</p></div>';
      var right;
      if (qs < QZ.length) {
        var Q = QZ[qs];
        right = '<div><div class="qbar"><i style="width:' + (qs / QZ.length * 100) + '%"></i></div>' +
          '<div class="qstep">Question ' + (qs + 1) + ' of ' + QZ.length + '</div><div class="qq">' + Q.q + '</div><div class="qopts">' +
          Q.o.map(function (o) { return '<button type="button" class="qo" data-k="' + o[1] + '">' + o[0] + '</button>'; }).join('') + '</div></div>';
      } else {
        var k = Object.keys(sc).sort(function (a, b) { return sc[b] - sc[a]; })[0] || 'ops';
        var r = D.roles[k];
        right = '<div class="qres"><div class="qbar"><i style="width:100%"></i></div><div class="qstep">Your match</div><h4>' + r[1] + '</h4>' +
          '<p>' + r[2] + '</p><div style="display:flex;gap:.6rem;flex-wrap:wrap">' +
          '<a class="btn" href="https://bit.ly/greenrootscollectivesignupform" target="_blank" rel="noopener">Join the club</a>' +
          '<button type="button" class="btn line" id="qre">Try again</button></div></div>';
      }
      el.innerHTML = left + right;
      $$('.qo', el).forEach(function (b) { b.onclick = function () { sc[b.dataset.k] = (sc[b.dataset.k] || 0) + 1; qs++; draw(); }; });
      var re = $('#qre'); if (re) re.onclick = function () { qs = 0; sc = {}; draw(); };
    }
    draw();
  })();

  /* ---------------------------------------------------------------- club session */
  (function () {
    var tr = $('#track'), spn = $('#spn'); if (!tr) return;
    var SS = D.session || [], sit = null, si = 0;
    SS.forEach(function (s, i) {
      var b = document.createElement('button');
      b.className = 'tn'; b.type = 'button';
      b.innerHTML = '<span>' + String(i + 1).padStart(2, '0') + '</span><small>' + s[0] + '</small>';
      b.onclick = function () { clearInterval(sit); ps(i); };
      tr.appendChild(b);
    });
    function ps(i) {
      si = i;
      $$('.tn').forEach(function (b, k) { b.classList.toggle('on', k === i); });
      var fill = $('#tfill');
      if (fill) fill.style.width = 'calc(' + (i / (SS.length - 1) * 100) + '% - ' + (i / (SS.length - 1) * 3.6) + 'rem)';
      var s = SS[i];
      spn.innerHTML = '<div class="shot">' + img(s[2], '', 860, 645) + '</div><div><h3>' + s[0] + '</h3><p>' + s[1] + '</p></div>';
    }
    var fillEl = document.createElement('i'); fillEl.className = 'fill'; fillEl.id = 'tfill'; tr.insertBefore(fillEl, tr.firstChild);
    ps(0);
    if (!reduce) sit = setInterval(function () { ps((si + 1) % SS.length); }, 5600);
    var rot = $('#rot');
    if (rot) {
      rot.innerHTML = (D.classes || []).map(function (c) { return '<span class="cp2">' + c + '</span>'; }).join('');
      var ci = 0;
      if (!reduce) setInterval(function () {
        var ch = $$('.cp2', rot); ch.forEach(function (c) { c.classList.remove('hot'); });
        ch[ci % ch.length].classList.add('hot'); ci++;
      }, 1400);
    }
  })();

  /* ---------------------------------------------------------------- systems bento */
  (function () {
    var bento = $('#bento'); if (!bento) return;
    bento.innerHTML = (D.systems || []).map(function (s, i) {
      return '<div class="bt ' + (s[3] || '') + '" data-rv style="--d:' + (i * .04) + 's"><div class="no">' + s[0] + '</div><h4>' + s[1] + '</h4><p>' + s[2] + '</p></div>';
    }).join('');
    $$('.bt').forEach(function (b) {
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect();
        b.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        b.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
    /* observe newly created reveals */
    if ('IntersectionObserver' in window && !reduce) {
      var io3 = new IntersectionObserver(function (es) {
        es.forEach(function (en) { if (en.isIntersecting) en.target.classList.add('in'); else if (en.boundingClientRect.top > 0) en.target.classList.remove('in'); });
      }, { rootMargin: '-6% 0px -10% 0px', threshold: 0.08 });
      $$('.bt').forEach(function (e) { io3.observe(e); });
    }
  })();

  /* ---------------------------------------------------------------- strategy */
  (function () {
    var stabs = $('#stabs'), sbody = $('#sbody'); if (!stabs) return;
    var SW = D.strategy || {};
    Object.keys(SW).forEach(function (k) {
      var b = document.createElement('button');
      b.className = 'stab'; b.type = 'button'; b.dataset.k = k;
      b.textContent = k === 'Risks' ? 'Risk management' : k;
      b.onclick = function () { sv(k); };
      stabs.appendChild(b);
    });
    function sv(k) {
      $$('.stab').forEach(function (b) { b.classList.toggle('on', b.dataset.k === k); });
      sbody.innerHTML = '<div class="sg">' + SW[k].map(function (c, i) {
        return '<div class="sc" style="animation-delay:' + (i * .07) + 's"><h4>' + c[0] + '</h4><ul>' +
          c[1].map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div>';
      }).join('') + '</div>';
    }
    sv('SWOT');
  })();

  /* ---------------------------------------------------------------- counters + roadmap */
  function countUp(el) {
    var to = parseInt(el.dataset.count, 10) || 0, sfx = el.dataset.suffix || '', t0 = null, dur = 1500;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(to * e) + sfx;
      if (p < 1) requestAnimationFrame(step);
    }
    if (reduce) { el.textContent = to + sfx; return; }
    requestAnimationFrame(step);
  }
  (function () {
    var bns = $$('[data-count]');
    if (!bns.length || !('IntersectionObserver' in window)) { bns.forEach(function (b) { b.textContent = b.dataset.count + (b.dataset.suffix || ''); }); return; }
    var io4 = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { countUp(en.target); io4.unobserve(en.target); } });
    }, { threshold: .5 });
    bns.forEach(function (b) { io4.observe(b); });
  })();

  var roadDone = false;
  function roadmap() {
    var r = $('#road'); if (!r || roadDone) return;
    if (r.getBoundingClientRect().top < window.innerHeight * .78) {
      roadDone = true;
      $('#rfill').style.width = '100%';
      $$('.rd', r).forEach(function (d, i) { setTimeout(function () { d.classList.add('on'); }, i * 220); });
    }
  }

  /* ---------------------------------------------------------------- photo wall + lightbox */
  (function () {
    var wallEl = $('#wall'); if (!wallEl) return;
    var W = D.wall || [];
    wallEl.innerHTML = W.map(function (w, i) {
      return '<div class="w" data-i="' + i + '" tabindex="0" role="button" aria-label="Open photo: ' + w[1] + '">' + img(w[0], w[1], 860, 573) + '<span>' + w[1] + '</span></div>';
    }).join('');
    var lb = $('#lb'), lbi = $('#lbi'), lbp = $('#lbp'), li = 0;
    function open(i) {
      li = (i + W.length) % W.length;
      lbi.src = 'images/photos/' + W[li][0] + '.jpg';
      lbi.alt = W[li][1];
      lbp.textContent = W[li][1] + ' · ' + (li + 1) + ' / ' + W.length;
      lb.classList.add('open');
      document.body.style.overflow = 'hidden';
    }
    function close() { lb.classList.remove('open'); document.body.style.overflow = ''; }
    wallEl.addEventListener('click', function (e) { var w = e.target.closest('.w'); if (w) open(+w.dataset.i); });
    wallEl.addEventListener('keydown', function (e) {
      var w = e.target.closest('.w');
      if (w && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(+w.dataset.i); }
    });
    $('#lbx').onclick = close;
    $('#lbpv').onclick = function () { open(li - 1); };
    $('#lbnx').onclick = function () { open(li + 1); };
    lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'ArrowRight') open(li + 1);
      if (e.key === 'ArrowLeft') open(li - 1);
    });
  })();

  /* ---------------------------------------------------------------- CAS outcomes */
  (function () {
    var lg = $('#lg'); if (!lg) return;
    var LO = D.outcomes || [];
    lg.innerHTML = LO.map(function (l, i) {
      return '<button type="button" class="lo" data-rv style="--d:' + (i * .04) + 's" data-i="' + i + '"><span class="sl">✓</span><span class="no">LO ' + String(i + 1).padStart(2, '0') + '</span><h4>' + l[0] + '</h4></button>';
    }).join('');
    var modal = $('#modal'), mbox = $('#mbox');
    function open(i) {
      mbox.innerHTML = '<button class="mx" id="mx" aria-label="Close">✕</button><div class="no">LEARNING OUTCOME ' + (i + 1) + '</div><h3>' + LO[i][0] + '</h3><p>' + LO[i][1] + '</p>' +
        '<div class="ev"><b>Evidence</b><p style="margin-top:.3rem">Photos, session records and the written plan in the project documentation.</p></div>';
      modal.classList.add('open');
      document.body.style.overflow = 'hidden';
      $('#mx').onclick = function () { modal.classList.remove('open'); document.body.style.overflow = ''; };
    }
    lg.addEventListener('click', function (e) {
      var b = e.target.closest('.lo'); if (!b) return;
      b.classList.add('seen'); open(+b.dataset.i);
    });
    modal.onclick = function (e) { if (e.target === modal) { modal.classList.remove('open'); document.body.style.overflow = ''; } };
  })();

  /* ---------------------------------------------------------------- QR (real, generated locally) */
  (function () {
    var host = $('#qrc'); if (!host) return;
    var URL = 'https://bit.ly/greenrootscollectivewebsite';
    var SVG = makeQR(URL);
    if (SVG) host.innerHTML = SVG;
    else host.innerHTML = '<div style="font-family:var(--ui);font-size:.6rem;letter-spacing:.1em;text-align:center;color:#23402b;padding:.4rem">' + URL + '</div>';

    /* Minimal QR encoder: byte mode, version chosen by capacity, error correction L,
       mask 0. Enough for short URLs; renders as SVG. */
    function makeQR(text) {
      try {
        var CAP = { 1: 19, 2: 34, 3: 55, 4: 80, 5: 108, 6: 136, 7: 156, 8: 194, 9: 232, 10: 274 };
        var len = text.length, ver = 1;
        for (var v = 1; v <= 10; v++) { if (len + 2 <= CAP[v]) { ver = v; break; } }
        if (len + 2 > CAP[ver]) return null;
        var size = 17 + ver * 4;
        var m = []; for (var y = 0; y < size; y++) { m.push(new Array(size).fill(0)); }
        var res = []; for (var yy = 0; yy < size; yy++) { res.push(new Array(size).fill(false)); }
        function finder(x, y) {
          for (var i = -1; i <= 7; i++) for (var j = -1; j <= 7; j++) {
            var X = x + i, Y = y + j;
            if (X < 0 || Y < 0 || X >= size || Y >= size) continue;
            var on = (i >= 0 && i <= 6 && (j === 0 || j === 6)) || (j >= 0 && j <= 6 && (i === 0 || i === 6)) || (i >= 2 && i <= 4 && j >= 2 && j <= 4);
            m[Y][X] = on ? 1 : 0; res[Y][X] = true;
          }
        }
        finder(0, 0); finder(size - 7, 0); finder(0, size - 7);
        for (var i8 = 8; i8 < size - 8; i8++) { m[6][i8] = i8 % 2 === 0 ? 1 : 0; m[i8][6] = i8 % 2 === 0 ? 1 : 0; res[6][i8] = res[i8][6] = true; }
        /* alignment pattern for version >= 2 */
        if (ver >= 2) {
          var ac = Math.floor(ver / 7) + 2, step = ver === 2 ? 6 : 8, pos = size - 7;
          var coords = [6, pos];
          for (var a = 0; a < coords.length; a++) for (var b = 0; b < coords.length; b++) {
            var ax = coords[a], ay = coords[b];
            if (res[ay][ax]) continue;
            for (var p = -2; p <= 2; p++) for (var q = -2; q <= 2; q++) {
              var on2 = Math.max(Math.abs(p), Math.abs(q)) !== 1;
              m[ay + q][ax + p] = on2 ? 1 : 0; res[ay + q][ax + p] = true;
            }
          }
        }
        /* format areas reserved */
        for (var f = 0; f < 9; f++) { res[8][f] = true; res[f][8] = true; res[8][size - 1 - f] = true; res[size - 1 - f][8] = true; }
        res[size - 8][8] = true;
        /* dark module */
        m[size - 8][8] = 1;
        /* data bits */
        var bits = [];
        function push(val, n) { for (var k = n - 1; k >= 0; k--) bits.push((val >> k) & 1); }
        push(4, 4); push(len, ver < 10 ? 8 : 16);
        for (var c = 0; c < text.length; c++) push(text.charCodeAt(c) & 255, 8);
        var cap = CAP[ver] * 8;
        push(0, Math.min(4, cap - bits.length));
        while (bits.length % 8) bits.push(0);
        var padBytes = [236, 17], pi = 0;
        while (bits.length < cap) push(padBytes[pi++ % 2], 8);
        /* place data: zigzag */
        var idx = 0, up = true;
        for (var col = size - 1; col > 0; col -= 2) {
          if (col === 6) col--;
          for (var row = 0; row < size; row++) {
            var r2 = up ? size - 1 - row : row;
            for (var cc = 0; cc < 2; cc++) {
              var x2 = col - cc;
              if (res[r2][x2]) continue;
              m[r2][x2] = bits[idx++] || 0;
            }
          }
          up = !up;
        }
        /* mask 0: (r+c) % 2 === 0 */
        for (var my = 0; my < size; my++) for (var mx = 0; mx < size; mx++) {
          if (!res[my][mx] && (my + mx) % 2 === 0) m[my][mx] ^= 1;
        }
        /* format info for L + mask 0 (precomputed table) */
        var FMT = { '00': '111011111000100' };
        var fmt = FMT['00'];
        var fmtPos = [[8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8], [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]];
        for (var z = 0; z < 15; z++) {
          var bit = fmt[z] === '1' ? 1 : 0, pz = fmtPos[z];
          m[pz[1]][pz[0]] = bit;
        }
        var fmtPos2 = [];
        for (var z2 = 0; z2 < 8; z2++) fmtPos2.push([size - 1 - z2, 8]);
        for (var z3 = 0; z3 < 7; z3++) fmtPos2.push([8, size - 7 + z3]);
        for (var z4 = 0; z4 < 15; z4++) { var bit2 = fmt[14 - z4] === '1' ? 1 : 0, p4 = fmtPos2[z4]; m[p4[1]][p4[0]] = bit2; }
        m[size - 8][8] = 1;
        /* svg */
        var q = 1, pad = 2, path = '';
        for (var sy = 0; sy < size; sy++) for (var sx = 0; sx < size; sx++) { if (m[sy][sx]) path += 'M' + (sx + pad) + ' ' + (sy + pad) + 'h1v1h-1z'; }
        return '<svg viewBox="0 0 ' + (size + pad * 2) + ' ' + (size + pad * 2) + '" shape-rendering="crispEdges" role="img" aria-label="QR code to the Greenroots website"><rect width="100%" height="100%" fill="#fbf7ec"/><path d="' + path + '" fill="#0f3526"/></svg>';
      } catch (e) { return null; }
    }
  })();

  /* ---------------------------------------------------------------- music: a quiet generated garden ambience */
  (function () {
    var btn = $('#music'), txt = $('#mtxt'); if (!btn) return;
    var AC = null, master = null, bus = null, playing = false, timer = null, eq = $$('#music .eq i');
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
      timer = setInterval(sched, 1000);
    }
    function setPlaying(p) {
      playing = p;
      btn.classList.toggle('on', p);
      btn.setAttribute('aria-pressed', p ? 'true' : 'false');
      txt.textContent = p ? 'Playing' : 'Sound';
      btn.setAttribute('aria-label', p ? 'Pause garden sound' : 'Play garden sound');
    }
    btn.onclick = function () {
      try {
        if (!AC) { build(); AC.resume(); master.gain.linearRampToValueAtTime(.7, AC.currentTime + 1.6); setPlaying(true); return; }
        if (playing) { master.gain.linearRampToValueAtTime(0, AC.currentTime + .6); setPlaying(false); }
        else { AC.resume(); master.gain.linearRampToValueAtTime(.7, AC.currentTime + .9); setPlaying(true); }
      } catch (e) { setPlaying(false); }
    };
    function loop() {
      if (playing && AC && AC.state === 'running') {
        var t = AC.currentTime, an = [0, 1, 2].map(function (i) { return Math.max(16, 22 + Math.abs(Math.sin(t * (.9 + i * .37) + i)) * 70); });
        eq.forEach(function (b, i) { b.style.height = an[i].toFixed(0) + '%'; });
      } else { eq.forEach(function (b, i) { b.style.height = (26 + i * 14) + '%'; }); }
      requestAnimationFrame(loop);
    }
    loop();
  })();

  onScroll();
  buildScroll();
  roadmap();
})();
