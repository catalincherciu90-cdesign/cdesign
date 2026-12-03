/* Efect de sărbători: zăpadă, ghirlandă de beculețe sub meniu, căciulă pe logo
   și decorațiuni pe butoane (zăpadă pe margine + crenguță de ilex).
   Activ automat între 1 decembrie și 7 ianuarie (după ceasul vizitatorului).
   Test: ?iarna=1 îl pornește oricând, ?iarna=0 îl oprește.
   Vizitatorul poate opri zăpada din butonul ❄ (se ține minte în browser).
   Nu blochează click-urile, se oprește când tab-ul nu e vizibil și respectă
   setarea „reducere animații” din sistem. */
(function () {
  var q = location.search;
  if (/[?&]iarna=0\b/.test(q)) return;
  var now = new Date(), m = now.getMonth(), d = now.getDate();
  var season = (m === 11) || (m === 0 && d <= 7);
  if (!season && !/[?&]iarna=1\b/.test(q)) return;

  var EN = /^en\b/i.test(document.documentElement.lang || '');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var KEY = 'cd-zapada';
  var store = { get: function () { try { return localStorage.getItem(KEY); } catch (e) { return null; } },
                set: function (v) { try { localStorage.setItem(KEY, v); } catch (e) {} } };

  var css = document.createElement('style');
  css.textContent =
    '.xmas-lights{position:absolute;left:0;right:0;bottom:-9px;height:16px;pointer-events:none;overflow:hidden;z-index:1}' +
    '.xmas-lights:before{content:"";position:absolute;left:-2%;right:-2%;top:-7px;height:12px;border-bottom:1.5px solid rgba(46,52,54,.55);border-radius:0 0 50% 50%/0 0 100% 100%}' +
    '.xmas-lights i{position:absolute;top:2px;width:7px;height:10px;border-radius:50% 50% 50% 50%/40% 40% 60% 60%;animation:xmasTw 2.4s ease-in-out infinite}' +
    '.xmas-lights i:before{content:"";position:absolute;left:1px;top:-3px;width:5px;height:4px;border-radius:1px;background:#3a4144}' +
    '@keyframes xmasTw{0%,100%{opacity:1;filter:brightness(1.15)}50%{opacity:.35;filter:brightness(.8)}}' +
    '.xmas-snow{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9990}' +
    '.xmas-toggle{position:fixed;left:14px;bottom:14px;z-index:9991;width:38px;height:38px;border-radius:50%;border:1px solid rgba(0,133,135,.35);' +
      'background:rgba(255,255,255,.92);color:#008587;font-size:18px;line-height:1;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.12);display:flex;align-items:center;justify-content:center;padding:0}' +
    '.xmas-toggle.off{opacity:.55}' +
    '.xmas-toggle:focus-visible{outline:2px solid #008587;outline-offset:2px}' +
    '@media print{.xmas-snow,.xmas-toggle,.xmas-lights,.xmas-hat{display:none!important}}' +
    (reduce ? '.xmas-lights i{animation:none}' : '');
  document.head.appendChild(css);

  // ── Ghirlanda de beculețe sub meniul de sus ──
  function lights() {
    var lg = document.querySelector('header .logo, nav .logo');
    var nav = document.querySelector('header.nav') || (lg && lg.closest('header, nav')) || document.querySelector('header');
    if (!nav || nav.querySelector('.xmas-lights')) return;
    if (getComputedStyle(nav).position === 'static') nav.style.position = 'relative';
    var g = document.createElement('div');
    g.className = 'xmas-lights';
    g.setAttribute('aria-hidden', 'true');
    var cols = ['#e53935', '#fbc02d', '#43a047', '#00a8ab', '#ff7043', '#ab47bc'];
    var n = Math.max(8, Math.round(window.innerWidth / 34)), html = '';
    for (var i = 0; i < n; i++) {
      var x = (i + 0.5) / n * 100;
      var y = 2 + Math.round(4 * Math.sin(Math.PI * ((x % (100 / 3)) / (100 / 3))));
      var c = cols[i % cols.length];
      html += '<i style="left:calc(' + x.toFixed(2) + '% - 3px);top:' + y + 'px;background:' + c +
        ';box-shadow:0 0 6px ' + c + ';animation-delay:' + ((i * 0.37) % 2.4).toFixed(2) + 's"></i>';
    }
    g.innerHTML = html;
    nav.appendChild(g);
  }

  // ── Zăpada ──
  var canvas, ctx, flakes = [], raf = 0, W = 0, H = 0, dpr = 1, running = false;
  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var want = Math.round(Math.min(90, Math.max(28, W / 14)));
    while (flakes.length < want) flakes.push(flake(true));
    flakes.length = want;
  }
  function flake(anyY) {
    var crystal = Math.random() < 0.3;
    var r = crystal ? 4 + Math.random() * 3.5 : 1.8 + Math.random() * 2.8;
    return { x: Math.random() * W, y: anyY ? Math.random() * H : -12, r: r, c: crystal,
             vy: 0.35 + (crystal ? 2.2 : r) * 0.22 + Math.random() * 0.3, vx: -0.25 + Math.random() * 0.5,
             a: Math.random() * Math.PI * 2, va: 0.004 + Math.random() * 0.012,
             rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.02, o: 0.7 + Math.random() * 0.3 };
  }
  // Fulgii au contur albastru-turcoaz, ca să se vadă și pe fundal alb, și miez alb pe fundal închis.
  function crystal(f) {
    ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.rot);
    ctx.globalAlpha = f.o;
    for (var pass = 0; pass < 2; pass++) {
      ctx.strokeStyle = pass ? '#ffffff' : 'rgba(0,120,140,.75)';
      ctx.lineWidth = pass ? 1.1 : 2.6; ctx.lineCap = 'round';
      ctx.beginPath();
      for (var k = 0; k < 6; k++) {
        var ang = k * Math.PI / 3, cx = Math.cos(ang), sy = Math.sin(ang), R = f.r;
        ctx.moveTo(0, 0); ctx.lineTo(cx * R, sy * R);
        var bx = cx * R * 0.6, by = sy * R * 0.6, bl = R * 0.35;
        ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(ang + 0.7) * bl, by + Math.sin(ang + 0.7) * bl);
        ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(ang - 0.7) * bl, by + Math.sin(ang - 0.7) * bl);
      }
      ctx.stroke();
    }
    ctx.restore();
  }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.a += f.va; f.y += f.vy; f.x += f.vx + Math.sin(f.a) * 0.35; f.rot += f.vr;
      if (f.y > H + 12) { flakes[i] = flake(false); continue; }
      if (f.x > W + 12) f.x = -12; else if (f.x < -12) f.x = W + 12;
      if (f.c) { crystal(f); continue; }
      ctx.globalAlpha = f.o;
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff'; ctx.fill();
      ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(0,120,140,.6)'; ctx.stroke();
    }
    ctx.globalAlpha = 1;
    raf = requestAnimationFrame(draw);
  }
  function start() {
    if (running || reduce) return;
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.className = 'xmas-snow'; canvas.setAttribute('aria-hidden', 'true');
      ctx = canvas.getContext('2d');
      document.body.appendChild(canvas);
      window.addEventListener('resize', function () { if (running) size(); });
    }
    canvas.style.display = ''; size(); running = true; raf = requestAnimationFrame(draw);
  }
  function stop() {
    running = false; cancelAnimationFrame(raf);
    if (canvas) { ctx.clearRect(0, 0, W, H); canvas.style.display = 'none'; }
  }
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { if (running) { cancelAnimationFrame(raf); raf = 0; } }
    else if (running) raf = requestAnimationFrame(draw);
  });

  function toggleBtn() {
    if (reduce) return;
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'xmas-toggle'; b.textContent = '❄';
    function label() {
      var on = store.get() !== 'off';
      b.classList.toggle('off', !on);
      var t = on ? (EN ? 'Turn off the snow' : 'Oprește zăpada') : (EN ? 'Turn on the snow' : 'Pornește zăpada');
      b.title = t; b.setAttribute('aria-label', t); b.setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    b.onclick = function () {
      if (store.get() === 'off') { store.set('on'); start(); } else { store.set('off'); stop(); }
      label();
    };
    label();
    document.body.appendChild(b);
  }

  // ── Căciula de Moș Crăciun pe logo (pe colțul din dreapta al „C”-ului) ──
  function hat() {
    var a = document.querySelector('header.nav .logo') || document.querySelector('header .logo, nav .logo');
    var img = a && a.querySelector('img');
    if (!img || a.querySelector('.xmas-hat')) return;
    if (getComputedStyle(a).position === 'static') a.style.position = 'relative';
    var h = document.createElement('img');
    h.className = 'xmas-hat'; h.src = '/sarbatori-caciula.svg'; h.alt = ''; h.setAttribute('aria-hidden', 'true');
    function place() {
      var lh = img.getBoundingClientRect().height || 44, k = lh / 44;
      h.style.cssText = 'position:absolute;pointer-events:none;height:auto;z-index:2;width:' + (30 * k) + 'px;left:' +
        (img.offsetLeft + 9 * k) + 'px;top:' + (img.offsetTop - 16 * k) + 'px;transform:rotate(12deg)';
    }
    a.appendChild(h); place();
    if (!img.complete) img.addEventListener('load', place);
    window.addEventListener('resize', place);
  }

  // ── Decorațiuni pe butoane: zăpadă pe margine + crenguță de vâsc (ilex) ──
  var SNOW_SVG = "data:image/svg+xml," + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 16" preserveAspectRatio="none">' +
    '<path d="M0 9 C6 2 14 2 20 6 C26 1 36 1 42 6 C48 3 56 2 62 7 C70 1 80 2 86 6 C92 2 102 1 108 6 C116 2 124 3 130 7 C136 2 146 1 152 6 C158 2 168 3 174 7 C180 2 192 2 200 8 L200 10 C194 12 190 11 186 13 C182 16 178 16 176 12 C168 13 160 11 152 12 C146 14 142 15 140 12 C130 13 120 11 110 12 C104 13 98 16 95 12 C86 13 76 11 66 12 C60 14 56 15 53 12 C44 13 34 11 24 12 C18 13 12 15 9 12 C6 12 2 12 0 11 Z" fill="#fff" stroke="#cfe3e8" stroke-width=".8"/></svg>');
  var HOLLY_SVG = "data:image/svg+xml," + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 28">' +
    '<path d="M19 15 C14 6 6 4 1 6 C4 8 3 10 6 11 C4 13 5 15 8 15 C7 17 9 19 12 18 C14 19 17 18 19 15 Z" fill="#2e7d32" stroke="#1b5e20" stroke-width=".8"/>' +
    '<path d="M21 15 C26 6 34 4 39 6 C36 8 37 10 34 11 C36 13 35 15 32 15 C33 17 31 19 28 18 C26 19 23 18 21 15 Z" fill="#388e3c" stroke="#1b5e20" stroke-width=".8"/>' +
    '<circle cx="17" cy="18" r="4" fill="#e53935"/><circle cx="23" cy="18" r="4" fill="#d32f2f"/><circle cx="20" cy="23" r="4" fill="#c62828"/>' +
    '<circle cx="16" cy="17" r="1.2" fill="#fff" fill-opacity=".7"/><circle cx="22" cy="17" r="1.2" fill="#fff" fill-opacity=".7"/></svg>');
  function buttons() {
    var css2 = document.createElement('style');
    css2.textContent =
      '.xmas-btn-snow{position:absolute;left:14px;right:14px;top:-5px;height:10px;pointer-events:none;z-index:2;background:url("' + SNOW_SVG + '") center/100% 100% no-repeat;filter:drop-shadow(0 1px 1px rgba(0,60,70,.18))}' +
      '.xmas-btn-holly{position:absolute;left:6px;top:-12px;width:30px;height:21px;pointer-events:none;z-index:3;background:url("' + HOLLY_SVG + '") center/contain no-repeat;transform:rotate(-12deg)}' +
      'header .xmas-btn-holly,nav .xmas-btn-holly{top:-7px;left:4px;width:24px;height:17px}' +
      '@media print{.xmas-btn-snow,.xmas-btn-holly{display:none!important}}';
    document.head.appendChild(css2);
    var list = document.querySelectorAll('.btn-primary,.btn-quote,.btn-ghost,.btn-outline,.btn-secondary,a.btn,.btn-p,.btn-o,.btn-nav');
    for (var i = 0; i < list.length; i++) {
      var b = list[i];
      if (b.querySelector('.xmas-btn-snow') || b.closest('.mobile-menu')) continue;
      var cs = getComputedStyle(b);
      if (cs.position === 'static') b.style.position = 'relative';
      if (cs.overflow === 'hidden') b.style.overflow = 'visible';
      var s1 = document.createElement('span'); s1.className = 'xmas-btn-snow'; s1.setAttribute('aria-hidden', 'true');
      b.appendChild(s1);
      if (/\bbtn-(primary|quote|p|nav)\b/.test(b.className) || b.className === 'btn') {
        var s2 = document.createElement('span'); s2.className = 'xmas-btn-holly'; s2.setAttribute('aria-hidden', 'true');
        b.appendChild(s2);
      }
    }
  }

  function init() {
    hat();
    buttons();
    lights();
    toggleBtn();
    if (store.get() !== 'off') start();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
