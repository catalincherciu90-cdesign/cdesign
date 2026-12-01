/* Efect de sărbători: zăpadă, ghirlandă de beculețe sub meniu și căciulă pe logo.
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
    var nav = document.querySelector('header.nav') || document.querySelector('header');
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
    var r = 1.2 + Math.random() * 2.6;
    return { x: Math.random() * W, y: anyY ? Math.random() * H : -10, r: r,
             vy: 0.35 + r * 0.22 + Math.random() * 0.3, vx: -0.25 + Math.random() * 0.5,
             a: Math.random() * Math.PI * 2, va: 0.004 + Math.random() * 0.012, o: 0.55 + Math.random() * 0.4 };
  }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.a += f.va; f.y += f.vy; f.x += f.vx + Math.sin(f.a) * 0.35;
      if (f.y > H + 6) { flakes[i] = flake(false); continue; }
      if (f.x > W + 6) f.x = -6; else if (f.x < -6) f.x = W + 6;
      // fulgi albi cu contur discret, ca să se vadă și pe fundal alb
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,' + f.o + ')';
      ctx.shadowColor = 'rgba(0,110,125,.45)'; ctx.shadowBlur = 3;
      ctx.fill();
    }
    ctx.shadowBlur = 0;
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
    var a = document.querySelector('header.nav .logo') || document.querySelector('header .logo');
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

  function init() {
    hat();
    lights();
    toggleBtn();
    if (store.get() !== 'off') start();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
