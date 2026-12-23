/* =========================================================
   CellFix Hacienda · "Carga completa"
   Todo lo visual funciona sin librerías; anime.js solo escalona entradas.
   ========================================================= */
(function () {
  'use strict';

  /* ---------- Único lugar donde vive el número de WhatsApp ---------- */
  var WHATSAPP_NUMERO = '5520045982'; // confirmar con el cliente

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var root = document.documentElement;
  var RM = root.classList.contains('rm');
  var clamp = function (v, a, b) { return Math.min(b === undefined ? 1 : b, Math.max(a === undefined ? 0 : a, v)); };
  var rand = function (a, b) { return a + Math.random() * (b - a); };
  var ease = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var vh = function () { return window.innerHeight || document.documentElement.clientHeight; };
  var safe = function (fn) { try { fn(); } catch (e) { if (window.console) console.warn('CellFix:', e); } };

  /* ---------- WhatsApp ---------- */
  function waURL(msg) { return 'https://wa.me/52' + WHATSAPP_NUMERO + '?text=' + encodeURIComponent(msg); }
  function openWA(msg) { if (WHATSAPP_NUMERO) window.open(waURL(msg), '_blank', 'noopener'); }
  safe(function () {
    if (!WHATSAPP_NUMERO) { root.classList.add('no-wa'); return; }
    $$('.wa-link').forEach(function (a) {
      a.href = waURL(a.getAttribute('data-msg') || 'Hola, quiero cotizar la reparación de mi celular.');
      a.target = '_blank'; a.rel = 'noopener';
    });
  });

  /* ---------- Horario ---------- */
  function status() {
    var d = new Date(), day = d.getDay(), m = d.getHours() * 60 + d.getMinutes();
    if (day === 0) return { s: 'sun', long: 'Domingo · escríbenos por WhatsApp', short: 'Domingo · pregúntanos por WhatsApp' };
    var open = 600, close = day === 6 ? 1140 : 1290, closeTxt = day === 6 ? '7:00 pm' : '9:30 pm';
    if (m >= open && m < close) return { s: 'open', long: 'Abierto ahora · cierra ' + closeTxt, short: 'Abierto ahora · cierra ' + closeTxt };
    if (m < open) return { s: 'closed', long: 'Cerrado · abrimos hoy 10:00 am', short: 'Cerrado · abrimos hoy 10:00 am' };
    if (day === 6) return { s: 'closed', long: 'Cerrado · escríbenos por WhatsApp', short: 'Cerrado · escríbenos por WhatsApp' };
    return { s: 'closed', long: 'Cerrado · abrimos mañana 10:00 am', short: 'Cerrado · abrimos mañana 10:00 am' };
  }
  safe(function () {
    var st = status(), chip = $('#chip-live'), t = $('#chip-live-t');
    if (chip && t) { t.textContent = st.long; if (st.s === 'open') chip.classList.add('is-open'); }
    var pill = $('#open-pill'), pt = $('#open-pill-t');
    if (pill && pt) { pt.textContent = st.short; pill.classList.add(st.s === 'open' ? 'open' : 'closed'); }
    var today = new Date().getDay();
    $$('.hours tr').forEach(function (tr) {
      if ((tr.getAttribute('data-days') || '').split(',').indexOf(String(today)) > -1) tr.classList.add('today');
    });
  });

  /* ---------- Cargador ---------- */
  safe(function () {
    var loader = $('#loader'), num = $('#ld-num'), msg = $('#ld-msg');
    if (!loader) { root.classList.add('is-ready'); return; }
    var DUR = 1600, t0 = performance.now(), finished = false;
    function finish() {
      if (finished) return; finished = true;
      root.classList.add('is-ready');
      loader.classList.add('done');
      setTimeout(function () { if (loader.parentNode) loader.parentNode.removeChild(loader); }, 650);
    }
    function tick(now) {
      var p = clamp((now - t0) / DUR);
      var v = Math.round(ease(p) * 100);
      if (num) num.textContent = v;
      if (msg) msg.textContent = v < 25 ? 'Probando pantalla…' : v < 55 ? 'Midiendo batería…' : v < 85 ? 'Revisando lógica…' : 'Carga completa ⚡';
      if (p < 1) requestAnimationFrame(tick); else finish();
    }
    requestAnimationFrame(tick);
    setTimeout(finish, 2100);
  });

  /* ---------- Revelado con respaldo por geometría ---------- */
  var revealEls = $$('[data-reveal]');
  function showEl(el) { el.classList.add('in'); }
  safe(function () {
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { showEl(e.target); io.unobserve(e.target); } });
      }, { rootMargin: '0px 0px -8% 0px' });
      revealEls.forEach(function (el) { io.observe(el); });
    } else { revealEls.forEach(showEl); }
  });
  function geoReveal() {
    var H = vh();
    revealEls.forEach(function (el) {
      if (el.classList.contains('in')) return;
      var r = el.getBoundingClientRect();
      if (r.top < H * .98 && r.bottom > 0) showEl(el);
    });
  }
  setTimeout(geoReveal, 2000);
  setTimeout(geoReveal, 4500);

  /* ---------- Encabezado, menú, medidores ---------- */
  var hdr = $('#hdr'), progBar = $('#hdr-prog'), meterFill = $('#meter-fill'), meterPct = $('#meter-pct'), chipPct = $('#chip-pct');
  var burger = $('#burger'), menu = $('#menu');
  function setMenu(open) {
    if (!burger || !menu) return;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    menu.hidden = !open;
    document.body.style.overflow = open ? 'hidden' : '';
  }
  if (burger && menu) {
    burger.addEventListener('click', function () { setMenu(menu.hidden); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); burger.focus(); } });
  }
  function updateHeader() {
    var y = window.pageYOffset, max = document.documentElement.scrollHeight - vh();
    var p = max > 0 ? clamp(y / max) : 0;
    if (hdr) hdr.classList.toggle('stuck', y > 24);
    if (progBar) progBar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    var pct = Math.round(p * 100) + ' %';
    if (meterFill) meterFill.style.transform = 'scaleY(' + p.toFixed(4) + ')';
    if (meterPct) meterPct.textContent = pct;
    if (chipPct) chipPct.textContent = pct;
  }

  /* ---------- Hero: canvas de circuitos ---------- */
  var heroEl = $('#inicio'), heroVisible = true;
  safe(function () {
    var cv = $('#hero-canvas');
    if (!cv || !cv.getContext) return;
    var ctx = cv.getContext('2d'), W = 0, H = 0, dpr = 1, paths = [], pulses = [], sparks = [], running = false, last = 0;
    var mobile = window.innerWidth < 700, G = 48;
    var dirs = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]];
    function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
    function build() {
      var r = cv.getBoundingClientRect(); W = r.width; H = r.height; dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      paths = []; pulses = [];
      var n = clamp(Math.round(W / 55), 10, 26);
      for (var i = 0; i < n; i++) {
        var x = Math.round(rand(0, W) / G) * G, y = Math.round(rand(0, H) / G) * G, pts = [[x, y]], dir = pick(dirs), cum = [0], tot = 0;
        for (var s = 0; s < rand(5, 9); s++) {
          if (Math.random() < .5) dir = pick(dirs);
          var len = G * Math.round(rand(1, 4)); x += dir[0] * len; y += dir[1] * len;
          var prev = pts[pts.length - 1]; tot += Math.hypot(x - prev[0], y - prev[1]); pts.push([x, y]); cum.push(tot);
        }
        paths.push({ pts: pts, cum: cum, len: tot });
      }
      for (var k = 0; k < 14; k++) pulses.push({ p: paths[k % paths.length], d: rand(0, paths[k % paths.length].len), v: rand(60, 140), c: k % 3 ? '255,200,26' : '76,147,255' });
    }
    function at(p, d) {
      var c = p.cum, i = 1; d = clamp(d, 0, p.len);
      while (i < c.length - 1 && c[i] < d) i++;
      var a = p.pts[i - 1], b = p.pts[i], t = (d - c[i - 1]) / ((c[i] - c[i - 1]) || 1);
      return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    }
    function draw(dt) {
      ctx.clearRect(0, 0, W, H);
      ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(31,107,255,.18)';
      paths.forEach(function (p) { ctx.beginPath(); p.pts.forEach(function (q, i) { i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }); ctx.stroke(); });
      pulses.forEach(function (u) {
        u.d += u.v * dt; if (u.d > u.p.len + 40) { u.d = -20; u.p = paths[Math.floor(Math.random() * paths.length)]; }
        for (var k = 0; k < 6; k++) {
          var pos = at(u.p, u.d - k * 7); ctx.fillStyle = 'rgba(' + u.c + ',' + (.9 - k * .14) + ')';
          ctx.beginPath(); ctx.arc(pos[0], pos[1], Math.max(.6, 2.6 - k * .35), 0, 6.283); ctx.fill();
        }
      });
      var max = mobile ? 16 : 36;
      if (sparks.length < max && Math.random() < .35) sparks.push({ x: rand(0, W), y: H + 6, vy: rand(25, 70), vx: rand(-10, 10), l: 1, r: rand(.8, 2.2) });
      for (var i = sparks.length - 1; i >= 0; i--) {
        var s = sparks[i]; s.y -= s.vy * dt; s.x += s.vx * dt; s.l -= dt * .22;
        if (s.l <= 0) { sparks.splice(i, 1); continue; }
        ctx.fillStyle = 'rgba(255,224,122,' + (s.l * .85) + ')'; ctx.shadowColor = '#FFC81A'; ctx.shadowBlur = 8;
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.283); ctx.fill(); ctx.shadowBlur = 0;
      }
    }
    function loop(now) {
      if (!running) return;
      var dt = Math.min(.05, (now - last) / 1000); last = now; draw(dt); requestAnimationFrame(loop);
    }
    function start() { if (RM || running) return; running = true; last = performance.now(); requestAnimationFrame(loop); }
    function stop() { running = false; }
    build();
    if (RM) { draw(.6); }
    var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { build(); if (RM) draw(.6); }, 200); });
    if ('IntersectionObserver' in window && heroEl) {
      new IntersectionObserver(function (es) { heroVisible = es[0].isIntersecting; heroVisible ? start() : stop(); }).observe(heroEl);
    } else start();
    document.addEventListener('visibilitychange', function () { document.hidden ? stop() : (heroVisible && start()); });
  });

  /* ---------- Hero: ciclo de carga (h1 + celular) ---------- */
  safe(function () {
    var cnt = $('#h-cnt'), hund = $('#hundred'), ring = $('#ph-ring'), pct = $('#ph-pct'), logs = $$('#ph-log li');
    if (!cnt) return;
    var T_COUNT = 2400, T_HOLD = 1400, T_GLITCH = 450, TOTAL = T_COUNT + T_HOLD + T_GLITCH, t0 = performance.now(), lastV = -1;
    function render(v) {
      if (v === lastV) return; lastV = v;
      cnt.textContent = v + ' %';
      if (pct) pct.textContent = v + ' %';
      if (ring) ring.style.strokeDashoffset = (390 * (1 - v / 100)).toFixed(1);
      logs.forEach(function (li, i) { li.classList.toggle('on', v >= [35, 65, 92][i]); });
    }
    if (RM) { render(100); return; }
    function frame(now) {
      if (heroVisible) {
        var ph = (now - t0) % TOTAL, v;
        if (ph < T_COUNT) v = Math.round(12 + 88 * ease(ph / T_COUNT)); else v = 100;
        render(v);
        if (hund) hund.classList.toggle('glitch', ph > T_COUNT + T_HOLD);
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  });

  /* ---------- Hero: parallax con puntero ---------- */
  var scenePar = $('#scene-par'), sceneWrap = $('#scene-wrap');
  safe(function () {
    if (!heroEl || !scenePar || RM) return;
    heroEl.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      var r = heroEl.getBoundingClientRect();
      scenePar.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 20 + 'deg');
      scenePar.style.setProperty('--rx', (.5 - (e.clientY - r.top) / r.height) * 20 + 'deg');
    });
    heroEl.addEventListener('pointerleave', function () { scenePar.style.setProperty('--rx', '0deg'); scenePar.style.setProperty('--ry', '0deg'); });
  });
  var cssTimeline = window.CSS && CSS.supports && CSS.supports('animation-timeline', 'view()');

  /* ---------- Cinta de energía (velocidad según scroll) ---------- */
  var scrollV = 0, lastY = window.pageYOffset;
  safe(function () {
    var runs = $$('.rib-run');
    if (!runs.length || RM) return;
    root.classList.add('js-drive');
    var st = runs.map(function (el) { return { el: el, dir: +el.getAttribute('data-dir'), base: +el.getAttribute('data-speed'), pos: 0, w: 0 }; });
    var lt = performance.now();
    function loop(now) {
      var dt = Math.min(.05, (now - lt) / 1000); lt = now;
      var y = window.pageYOffset; var inst = Math.abs(y - lastY) / Math.max(dt, .001); lastY = y;
      scrollV += (clamp(inst / 2500, 0, 4) - scrollV) * .08;
      st.forEach(function (s) {
        if (!s.w) s.w = s.el.firstElementChild.getBoundingClientRect().width || 1;
        s.pos = (s.pos + s.base * (1 + scrollV * 3) * dt) % s.w;
        s.el.style.transform = 'translateX(' + (s.dir < 0 ? -s.pos : s.pos - s.w) + 'px)';
      });
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
    window.addEventListener('resize', function () { st.forEach(function (s) { s.w = 0; }); });
  });

  /* ---------- Síntomas → solución ---------- */
  var symCards = $$('.sym-card');
  function updateSym() {
    if (!symCards.length) return;
    var H = vh();
    symCards.forEach(function (c) {
      var r = c.getBoundingClientRect();
      if (r.bottom < -200 || r.top > H + 200) return;
      var p = clamp((H * .82 - (r.top + r.height / 2)) / (H * .34));
      c.style.setProperty('--p', p.toFixed(3));
    });
  }
  if (!RM && root.classList.contains('js')) {
    // arrancan en estado "síntoma" solo cuando JS ya puede actualizarlos
    symCards.forEach(function (c) { c.style.setProperty('--p', '0'); });
  }

  /* ---------- Radiografía 3D ---------- */
  var radio = $('#radiografia'), stack = $('#stack'), layers = stack ? $$('.layer', stack) : [], steps = $$('#steps .step'), railDots = $$('#rail b'), doneEl = $('#radio-done'), lCracks = $('#l-cracks');
  function updateRadio() {
    if (!radio || !stack || RM) return;
    var r = radio.getBoundingClientRect(), H = vh();
    if (r.bottom < -100 || r.top > H + 100) return;
    var p = clamp(-r.top / Math.max(1, r.height - H));
    var t = ease(clamp(p / .08)), asm = clamp((p - .93) / .07), eff = t * (1 - ease(asm));
    var act = p > .95 ? -1 : Math.min(4, Math.floor(p / .95 * 5));
    var small = window.innerWidth < 1024, k = small ? .7 : 1;
    stack.style.transform = 'rotateX(' + (58 * eff).toFixed(1) + 'deg) rotateZ(' + (-28 * eff).toFixed(1) + 'deg)';
    layers.forEach(function (l, i) {
      var z = (4 - i) * 90 * k * eff + (act === i ? 60 * k : 0);
      l.style.transform = 'translateZ(' + z.toFixed(1) + 'px)';
      l.style.opacity = (act === -1 || act === i || eff < .3) ? 1 : .35;
      l.style.filter = act === i ? 'brightness(1.25) drop-shadow(0 0 18px rgba(255,200,26,.55))' : '';
    });
    if (lCracks) lCracks.style.opacity = act >= 1 || act === -1 ? 0 : 1;
    var cur = act === -1 ? 4 : act;
    steps.forEach(function (s, i) { s.classList.toggle('is-active', i === cur); });
    railDots.forEach(function (d, i) { d.classList.toggle('on', i <= cur); });
    if (doneEl) doneEl.classList.toggle('show', p > .95);
  }

  /* ---------- Bento: foco y tilt ---------- */
  safe(function () {
    if (RM) return;
    $$('.bc-in').forEach(function (c) {
      c.addEventListener('pointermove', function (e) {
        if (e.pointerType === 'touch') return;
        var r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
        c.style.setProperty('--mx', x + 'px'); c.style.setProperty('--my', y + 'px');
        c.style.setProperty('--ry', ((x / r.width - .5) * 12).toFixed(2) + 'deg');
        c.style.setProperty('--rx', ((.5 - y / r.height) * 12).toFixed(2) + 'deg');
      });
      c.addEventListener('pointerleave', function () { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); });
    });
  });

  /* ---------- Proceso: el cable ---------- */
  var procList = $('#proc-list'), procLis = procList ? $$('li', procList) : [];
  function updateProc() {
    if (!procList) return;
    var r = procList.getBoundingClientRect(), H = vh();
    if (r.bottom < -200 || r.top > H + 200) return;
    var p = clamp((H * .62 - r.top) / r.height);
    procList.style.setProperty('--cp', p.toFixed(4));
    var y = p * r.height;
    procLis.forEach(function (li) { li.classList.toggle('lit', y >= li.offsetTop + 8); });
  }

  /* ---------- Imagen que se abre ---------- */
  var openSec = $('#precision'), openFrame = $('#open-frame'), openImg = $('#open-img'), openTxt = $('#open-txt');
  function updateOpen() {
    if (!openSec || !openFrame || RM) return;
    var r = openSec.getBoundingClientRect(), H = vh();
    if (r.bottom < -100 || r.top > H + 100) return;
    var p = clamp(-r.top / Math.max(1, r.height - H)), e = ease(clamp(p / .85));
    var iv = (H * .24 * (1 - e)).toFixed(1), ih = (window.innerWidth * .11 * (1 - e)).toFixed(1), rad = (36 * (1 - e)).toFixed(1);
    openFrame.style.clipPath = 'inset(' + iv + 'px ' + ih + 'px ' + iv + 'px ' + ih + 'px round ' + rad + 'px)';
    if (openImg) openImg.style.scale = (1.25 - .25 * e).toFixed(3);
    if (openTxt) openTxt.classList.toggle('show', p > .55);
  }

  /* ---------- Taller: parallax de la foto ---------- */
  var archImg = $('#arch-img');
  function updateArch() {
    if (!archImg || RM) return;
    var r = archImg.parentNode.getBoundingClientRect(), H = vh();
    if (r.bottom < 0 || r.top > H) return;
    var p = clamp((H - r.top) / (H + r.height)) - .5;
    archImg.style.setProperty('--py', (p * -10).toFixed(2) + '%');
  }

  /* ---------- Accesorios: pista horizontal ---------- */
  var accSec = $('#accesorios'), accTrack = $('#acc-track'), accCards = accTrack ? $$('.acc-card', accTrack) : [], accCount = $('#acc-count'), accSegs = $$('#acc-segs i'), accDist = 0, accOn = false;
  var mqDesk = window.matchMedia ? window.matchMedia('(min-width:1024px)') : { matches: false };
  function measureAcc() {
    if (!accSec || !accTrack) return;
    var on = mqDesk.matches && !RM && root.classList.contains('js');
    if (!on) { accOn = false; accSec.style.height = ''; accTrack.style.transform = ''; return; }
    accOn = true;
    accDist = Math.max(0, accTrack.scrollWidth - window.innerWidth);
    accSec.style.height = (vh() + accDist) + 'px';
  }
  function updateAcc() {
    if (!accOn) return;
    var r = accSec.getBoundingClientRect(), H = vh();
    if (r.bottom < -100 || r.top > H + 100) return;
    var p = clamp(-r.top / Math.max(1, r.height - H));
    accTrack.style.transform = 'translate3d(' + (-p * accDist).toFixed(1) + 'px,0,0)';
    accCards.forEach(function (c, i) {
      var img = $('.acc-img:not(.acc-crop) img', c);
      if (img) img.style.setProperty('--ax', (p * 50 - 25).toFixed(1) + 'px');
    });
    var idx = Math.min(4, Math.round(p * 4));
    if (accCount) accCount.textContent = '0' + (idx + 1) + '/05';
    accSegs.forEach(function (s, i) { s.classList.toggle('on', i <= idx); });
  }
  if (mqDesk.addEventListener) mqDesk.addEventListener('change', function () { measureAcc(); schedule(); });

  /* ---------- Bucle de scroll unificado ---------- */
  var ticking = false;
  function updateAll() {
    ticking = false;
    safe(updateHeader); safe(updateSym); safe(updateRadio); safe(updateProc); safe(updateOpen); safe(updateArch); safe(updateAcc);
    safe(geoReveal);
    if (sceneWrap && !cssTimeline && heroEl) {
      var hp = clamp(window.pageYOffset / (heroEl.offsetHeight * .9));
      sceneWrap.style.setProperty('--hp', hp.toFixed(3));
    }
    safe(footerCheck);
  }
  function schedule() { if (!ticking) { ticking = true; requestAnimationFrame(updateAll); } }
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', function () { measureAcc(); schedule(); });
  window.addEventListener('load', function () { measureAcc(); schedule(); });
  measureAcc(); schedule();
  setTimeout(function () { measureAcc(); schedule(); }, 2000);

  /* ---------- Cotizador (3 pasos) ---------- */
  safe(function () {
    var form = $('#quote'); if (!form) return;
    var stepsQ = $$('.qstep', form), cur = 1, next = $('#q-next'), back = $('#q-back'), msg = $('#q-msg'), fill = $('#qbar-fill'), bolt = $('#qbar-bolt'), pctEl = $('#qbar-pct');
    function go(n) {
      cur = n;
      stepsQ.forEach(function (s, i) { s.classList.toggle('is-current', i + 1 === n); });
      var pc = Math.round(n * 100 / 3); pc = n === 3 ? 100 : pc;
      if (fill) fill.style.width = pc + '%';
      if (bolt) bolt.style.left = pc + '%';
      if (pctEl) pctEl.textContent = pc + ' %';
      back.hidden = n === 1; next.hidden = n === 3; msg.textContent = '';
      var f = $('input[type=text],input[type=radio]', stepsQ[n - 1]); if (f && n > 1) f.focus();
    }
    function valid(n) {
      if (n === 1 && !form.querySelector('input[name=servicio]:checked')) { msg.textContent = 'Elige qué necesita tu celular para continuar.'; return false; }
      if (n === 2 && !$('#q-modelo').value.trim()) { msg.textContent = 'Escribe la marca y el modelo de tu celular.'; $('#q-modelo').focus(); return false; }
      if (n === 3 && !$('#q-nombre').value.trim()) { msg.textContent = 'Dinos cómo te llamas para saludarte.'; $('#q-nombre').focus(); return false; }
      msg.textContent = ''; return true;
    }
    next.addEventListener('click', function () { if (valid(cur)) go(cur + 1); });
    back.addEventListener('click', function () { go(cur - 1); });
    form.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.tagName === 'INPUT' && e.target.type === 'text' && cur < 3) { e.preventDefault(); if (valid(cur)) go(cur + 1); } });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!valid(1) && (go(1), true)) return;
      if (!valid(2) && (go(2), true)) return;
      if (!valid(3)) return;
      if (!WHATSAPP_NUMERO) { msg.textContent = 'El envío por WhatsApp estará disponible muy pronto.'; return; }
      var sv = form.querySelector('input[name=servicio]:checked').value, mod = $('#q-modelo').value.trim(), det = $('#q-detalle').value.trim(), nom = $('#q-nombre').value.trim();
      var text = 'Hola, soy ' + nom + '. Quiero cotizar: ' + sv + '. Mi celular es ' + mod + '.' + (det ? ' ' + det : '');
      openWA(text);
      msg.textContent = '¡Listo! Abrimos WhatsApp con tu mensaje.';
    });
    if (WHATSAPP_NUMERO === '') { var n = $('#q-nowa'); if (n) n.hidden = false; }
    go(1);
  });

  /* ---------- Control deslizante «Desliza para cargar» ---------- */
  safe(function () {
    var sl = $('#slider'), h = $('#sl-handle'), lab = $('#sl-label'), pctEl = $('#sl-pct'); if (!sl || !h) return;
    var p = 0, drag = false, startX = 0, startP = 0, done = false, travel = 1;
    function set(v) {
      p = clamp(v); travel = Math.max(1, sl.clientWidth - 72);
      sl.style.setProperty('--sp', (p * travel).toFixed(1) + 'px');
      sl.style.setProperty('--sf', p > 0 ? 1 : 0);
      var n = Math.round(p * 100); h.setAttribute('aria-valuenow', n); if (pctEl) pctEl.textContent = n + ' %';
    }
    function complete() {
      if (done) return; done = true; set(1);
      lab.textContent = '¡Cargado! Abriendo WhatsApp…'; lab.classList.add('full');
      openWA('Hola, quiero cotizar la reparación de mi celular.');
      setTimeout(function () { done = false; lab.textContent = 'Desliza para cargar'; lab.classList.remove('full'); set(0); }, 2500);
    }
    h.addEventListener('pointerdown', function (e) {
      if (done) return; drag = true; startX = e.clientX; startP = p; sl.classList.add('drag'); travel = Math.max(1, sl.clientWidth - 72);
      try { h.setPointerCapture(e.pointerId); } catch (x) {} e.preventDefault();
    });
    h.addEventListener('pointermove', function (e) { if (drag) set(startP + (e.clientX - startX) / travel); });
    function end() { if (!drag) return; drag = false; sl.classList.remove('drag'); if (p >= .92) complete(); else set(0); }
    h.addEventListener('pointerup', end); h.addEventListener('pointercancel', end);
    h.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); set(p + .1); if (p >= .92) complete(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); set(p - .1); }
      else if (e.key === 'Home') { set(0); }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); complete(); }
    });
    window.addEventListener('resize', function () { set(p); });
    set(0);
  });

  /* ---------- WhatsApp flotante: etiqueta y posición ---------- */
  var fab = $('#wa-fab'), foot = $('.foot');
  function footerCheck() {
    if (!fab || !foot) return;
    var r = foot.getBoundingClientRect();
    fab.classList.toggle('up', r.top < vh() + 20 && !!$('#slider') && $('#contacto').getBoundingClientRect().bottom > 0 && r.top < vh());
  }
  safe(function () {
    var lab = $('#wa-label'); if (!lab) return;
    setTimeout(function () { lab.classList.add('show'); setTimeout(function () { lab.classList.remove('show'); }, 5000); }, 6000);
  });

  /* ---------- anime.js opcional: entrada escalonada ---------- */
  safe(function () {
    if (!window.anime || RM) return;
    window.anime({ targets: '.trust li', opacity: [0, 1], translateY: [14, 0], delay: window.anime.stagger(90, { start: 1900 }), duration: 700, easing: 'easeOutExpo' });
  });
})();
