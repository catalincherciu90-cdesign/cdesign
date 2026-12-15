/* Bifa anti-spam „Nu sunt robot” pentru toate formularele de pe site.
   La bifare, browserul cere serverului un jeton semnat (/api/human-token); jetonul se trimite
   automat (antetul X-Human-Token) cu mesajul, iar serverul respinge mesajele fără jeton valid.
   Formularul nu pleacă până nu e bifată căsuța. */
(function () {
  var EN = /^en\b/i.test(document.documentElement.lang || '');
  var T = EN
    ? { label: "I'm not a robot", sub: 'Anti-spam check', wait: 'Checking…', ok: 'Verified', need: 'Please tick “I\'m not a robot” before sending.', fail: 'Check failed. Please tick again.' }
    : { label: 'Nu sunt robot', sub: 'Protecție anti-spam', wait: 'Se verifică…', ok: 'Verificat', need: 'Bifează „Nu sunt robot” înainte să trimiți.', fail: 'Verificarea nu a mers. Bifează din nou.' };
  var PROTECTED = /^\/api\/(messages|contact|booking|referrals|submit-form)\/?$/;
  var lastToken = '', sentForm = null;

  var css = document.createElement('style');
  css.textContent =
    '.hv-box{grid-column:1/-1;display:flex;align-items:center;gap:12px;width:100%;box-sizing:border-box;margin:4px 0 12px;padding:11px 14px;' +
      'border:1px solid #d5dadd;border-radius:10px;background:#f8fafb;color:#2e3436;font-family:inherit;font-size:.95rem;line-height:1.3;text-align:left;cursor:pointer;user-select:none}' +
    '.hv-box:hover{border-color:#9fb6bb}' +
    '.hv-box.hv-err{border-color:#e53935;box-shadow:0 0 0 3px rgba(229,57,53,.15)}' +
    '.hv-cb{position:relative;flex:0 0 26px;width:26px;height:26px;border:2px solid #9aa5a8;border-radius:5px;background:#fff;box-sizing:border-box;transition:border-color .2s}' +
    '.hv-box.hv-wait .hv-cb{border-color:#00a8ab;border-right-color:transparent;border-radius:50%;animation:hvSpin .8s linear infinite}' +
    '.hv-box.hv-ok .hv-cb{border-color:#16a34a;background:#16a34a}' +
    '.hv-box.hv-ok .hv-cb:after{content:"";position:absolute;left:7px;top:2px;width:7px;height:13px;border:solid #fff;border-width:0 3px 3px 0;transform:rotate(45deg)}' +
    '.hv-txt{display:flex;flex-direction:column;min-width:0}' +
    '.hv-lab{font-weight:600}' +
    '.hv-sub{font-size:.76rem;color:#6b7678;margin-top:2px}' +
    '.hv-box.hv-err .hv-sub{color:#c62828}' +
    '.hv-shield{margin-left:auto;font-size:1.25rem;opacity:.65}' +
    '@keyframes hvSpin{to{transform:rotate(360deg)}}';
  document.head.appendChild(css);

  function submitBtn(form) {
    return form.querySelector('button[type="submit"], input[type="submit"]') ||
      [].filter.call(form.querySelectorAll('button'), function (b) { return !b.type || b.type === 'submit'; }).pop() || null;
  }

  function setState(box, st, msg) {
    box.classList.remove('hv-wait', 'hv-ok', 'hv-err');
    if (st) box.classList.add('hv-' + st);
    box.setAttribute('aria-checked', st === 'ok' ? 'true' : 'false');
    box.querySelector('.hv-sub').textContent = msg || T.sub;
  }

  function verify(form, box) {
    if (box.classList.contains('hv-wait')) return;
    if (form.__hvToken) { form.__hvToken = ''; setState(box, ''); return; }   // a doua apăsare debifează
    setState(box, 'wait', T.wait);
    fetch('/api/human-token', { credentials: 'same-origin', cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : Promise.reject(); })
      .then(function (d) {
        if (!d || !d.token) throw 0;
        form.__hvToken = d.token; lastToken = d.token;
        setState(box, 'ok', T.ok);
      })
      .catch(function () { form.__hvToken = ''; setState(box, 'err', T.fail); });
  }

  function addBox(form) {
    if (form.__hvBox || form.hasAttribute('data-no-human')) return;
    if (!form.querySelector('input:not([type=hidden]), textarea')) return;
    var btn = submitBtn(form);
    if (!btn) return;
    var box = document.createElement('div');
    box.className = 'hv-box';
    box.setAttribute('role', 'checkbox');
    box.setAttribute('tabindex', '0');
    box.setAttribute('aria-checked', 'false');
    box.innerHTML = '<span class="hv-cb" aria-hidden="true"></span><span class="hv-txt"><span class="hv-lab">' + T.label +
      '</span><span class="hv-sub">' + T.sub + '</span></span><span class="hv-shield" aria-hidden="true">🛡️</span>';
    box.addEventListener('click', function () { verify(form, box); });
    box.addEventListener('keydown', function (e) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); verify(form, box); } });
    btn.parentNode.insertBefore(box, btn);
    form.__hvBox = box;
  }

  // Formularul nu pleacă fără bifă (rulează înaintea codului paginii).
  window.addEventListener('submit', function (e) {
    var form = e.target;
    if (!form || !form.__hvBox) return;
    if (form.__hvToken) { lastToken = form.__hvToken; sentForm = form; return; }
    e.preventDefault(); e.stopImmediatePropagation();
    setState(form.__hvBox, 'err', T.need);
    try { form.__hvBox.scrollIntoView({ behavior: 'smooth', block: 'center' }); form.__hvBox.focus({ preventScroll: true }); } catch (x) {}
  }, true);

  // Jetonul se atașează automat la trimiterea mesajului.
  var origFetch = window.fetch;
  if (origFetch) {
    window.fetch = function (input, init) {
      try {
        var url = typeof input === 'string' ? input : (input && input.url) || '';
        var method = ((init && init.method) || (input && input.method) || 'GET').toUpperCase();
        var path = new URL(url, location.href).pathname;
        if (method === 'POST' && PROTECTED.test(path) && lastToken) {
          init = init || {};
          var h = new Headers(init.headers || (input && input.headers) || {});
          h.set('X-Human-Token', lastToken);
          init.headers = h;
        }
      } catch (x) {}
      var res = origFetch.call(this, input, init);
      if (sentForm && init && init.headers instanceof Headers && init.headers.get('X-Human-Token')) {
        var f = sentForm;
        res.then(function (r) {
          if (!r.ok || !f.__hvBox) return;
          // după trimitere: dacă formularul a fost ascuns (mesaj de mulțumire), ascundem și căsuța; altfel o resetăm
          setTimeout(function () {
            var b = submitBtn(f);
            f.__hvToken = ''; setState(f.__hvBox, '');
            if (!b || b.offsetParent === null) f.__hvBox.style.display = 'none';
          }, 80);
        }).catch(function () {});
      }
      return res;
    };
  }

  function scan() { [].forEach.call(document.querySelectorAll('form'), addBox); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', scan); else scan();
  // formulare adăugate mai târziu (ferestre, conținut încărcat din JS)
  var pending = false;
  try { new MutationObserver(function () { if (pending) return; pending = true; setTimeout(function () { pending = false; scan(); }, 300); }).observe(document.body || document.documentElement, { childList: true, subtree: true }); } catch (x) {}
})();
