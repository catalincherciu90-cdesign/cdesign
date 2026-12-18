/* C Design — cookie consent UI for Google Analytics 4 (Consent Mode v2).
   The Google tag itself (gtag.js) is loaded INLINE in the <head> of each page
   with analytics_storage defaulting to 'denied'. This file only shows the
   consent banner, updates consent after the visitor chooses, records every
   choice in the consent log (/api/consent → admin, tab „Cookie-uri”) and adds a
   "Cookie settings" link to the footer. */
(function () {
  var GA_ID = 'G-TB9SZT1PVZ';
  var STORE_KEY = 'cd_cookie_consent'; // 'granted' | 'denied'
  var EN = /^en\b/i.test(document.documentElement.lang || '');
  var PRIVACY_URL = EN ? '/en/privacy-policy' : '/politica-confidentialitate';
  var T = EN ? {
    aria: 'Cookie consent', title: 'We respect your privacy 🍪',
    body: 'We use cookies (Google Analytics and Meta Pixel) to understand how the site is used and to improve it. You can accept or reject them. See our <a href="' + PRIVACY_URL + '">Privacy policy</a>.',
    reject: 'Reject', accept: 'Accept', settings: 'Cookie settings',
    current: 'Your current choice', yes: 'accepted', no: 'rejected', on: 'on', idLabel: 'Consent ID',
    change: 'You can change your choice at any time from the “Cookie settings” link at the bottom of the page.'
  } : {
    aria: 'Consimțământ pentru cookie-uri', title: 'Îți respectăm confidențialitatea 🍪',
    body: 'Folosim cookie-uri (Google Analytics și Meta Pixel) ca să înțelegem cum este folosit site-ul și să îl putem îmbunătăți. Le poți accepta sau refuza. Vezi <a href="' + PRIVACY_URL + '">Politica de confidențialitate</a>.',
    reject: 'Refuz', accept: 'Accept', settings: 'Setări cookie-uri',
    current: 'Alegerea ta de acum', yes: 'acceptat', no: 'refuzat', on: 'pe', idLabel: 'ID acord',
    change: 'Îți poți schimba alegerea oricând, din linkul „Setări cookie-uri” din josul paginii.'
  };
  // Versiunea textului din banner: se schimbă când se schimbă textul sau lista de cookie-uri,
  // ca evidența să arate la ce text a răspuns vizitatorul.
  var CONSENT_VERSION = '2026-12-18';
  var ID_KEY = 'cd_consent_id', LOG_KEY = 'cd_consent_logged', AT_KEY = 'cd_consent_at';

  // gtag is defined by the inline snippet; define a fallback just in case.
  window.dataLayer = window.dataLayer || [];
  var gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  window.gtag = gtag;

  // Un singur sistem de cookie-uri pe tot site-ul. Alegerea făcută în bannerul vechi
  // (cookie-consent.js, cheia cdCookieConsent) e preluată, ca vizitatorul să nu fie întrebat din nou.
  var OLD_KEY = 'cdCookieConsent';
  function readChoice() {
    try {
      var v = localStorage.getItem(STORE_KEY);
      if (v === 'granted' || v === 'denied') return v;
      var o = localStorage.getItem(OLD_KEY);
      if (o === 'granted' || o === 'denied') { localStorage.setItem(STORE_KEY, o); return o; }
      return v;
    } catch (e) { return null; }
  }
  function saveChoice(v) { try { localStorage.setItem(STORE_KEY, v); localStorage.setItem(OLD_KEY, v); } catch (e) {} }
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  // ---- Evidența acordurilor: un ID aleator al browserului (fără date personale), trimis la fiecare alegere ----
  function consentId() {
    var id = lsGet(ID_KEY);
    if (id && /^[a-f0-9]{16,32}$/.test(id)) return id;
    var a = new Uint8Array(12);
    try { crypto.getRandomValues(a); } catch (e) { for (var i = 0; i < a.length; i++) a[i] = Math.floor(Math.random() * 256); }
    id = Array.prototype.map.call(a, function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
    lsSet(ID_KEY, id);
    return id;
  }
  function logChoice(choice, prev) {
    lsSet(AT_KEY, new Date().toISOString());
    try {
      fetch('/api/consent', {
        method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: consentId(), choice: choice, prev: prev || '', page: location.pathname, lang: EN ? 'en' : 'ro', v: CONSENT_VERSION })
      }).then(function (r) { if (r.ok) lsSet(LOG_KEY, CONSENT_VERSION); }).catch(function () {});
    } catch (e) {}
  }
  // Retragerea acordului: ștergem cookie-urile de statistică și oprim Meta Pixel.
  function revoke() {
    try { if (typeof window.fbq === 'function') window.fbq('consent', 'revoke'); } catch (e) {}
    try {
      var host = location.hostname.replace(/^www\./, '');
      document.cookie.split(';').forEach(function (c) {
        var n = c.split('=')[0].trim();
        if (/^(_ga|_gid|_gat|_fbp|_fbc)/.test(n)) {
          ['', '; domain=' + host, '; domain=.' + host].forEach(function (d) {
            document.cookie = n + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + d;
          });
        }
      });
    } catch (e) {}
  }
  var signalled = false;
  function apply(granted) {
    gtag('consent', 'update', { analytics_storage: granted ? 'granted' : 'denied' });
    // paginile care încarcă Google Analytics + Meta Pixel abia după acord ascultă acest eveniment
    if (granted && !signalled) { signalled = true; try { window.dispatchEvent(new CustomEvent('cookie-consent-granted')); } catch (e) {} }
  }

  // ---- Consent banner (re-openable via window.cdCookieSettings) ----
  var stylesAdded = false;
  function addStyles() {
    if (stylesAdded) return; stylesAdded = true;
    var css = document.createElement('style');
    css.textContent =
      '.cd-cc{position:fixed;left:16px;right:16px;bottom:16px;z-index:99999;max-width:460px;' +
      'background:#fff;color:#2E3436;border:1px solid #e6ecec;border-radius:16px;' +
      'box-shadow:0 20px 60px -20px rgba(20,40,60,.35);padding:20px 22px;' +
      "font-family:'Inter',system-ui,sans-serif;animation:cdccIn .35s ease}" +
      '@keyframes cdccIn{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}' +
      '.cd-cc h4{margin:0 0 6px;font-size:1.02rem;font-weight:700;color:#2E3436;' +
      "font-family:'Poppins','Inter',sans-serif}" +
      '.cd-cc p{margin:0 0 14px;font-size:.9rem;line-height:1.55;color:#5b6472}' +
      '.cd-cc a{color:#008587;text-decoration:underline}' +
      '.cd-cc-row{display:flex;gap:10px;flex-wrap:wrap}' +
      '.cd-cc-btn{flex:1;min-width:120px;border:0;cursor:pointer;border-radius:10px;padding:11px 16px;' +
      "font-family:'Poppins','Inter',sans-serif;font-weight:600;font-size:.92rem;transition:transform .12s,background .2s}" +
      '.cd-cc-btn:hover{transform:translateY(-1px)}' +
      '.cd-cc-accept{background:#00AAAC;color:#fff}.cd-cc-accept:hover{background:#008587}' +
      '.cd-cc-reject{background:#f2f7f7;color:#2E3436;border:1px solid #e6ecec}' +
      '.cd-cc-reject:hover{background:#e9f1f1}' +
      '.cd-cc-settings{cursor:pointer}' +
      '.cd-cc-now{margin:-4px 0 14px;padding:9px 12px;border-radius:10px;background:#f2f7f7;font-size:.8rem;line-height:1.5;color:#5b6472}' +
      '.cd-cc-now b{color:#2E3436}.cd-cc-now code{font-size:.78rem;word-break:break-all}' +
      '@media(max-width:520px){.cd-cc{left:12px;right:12px;bottom:12px;padding:18px}}';
    document.head.appendChild(css);
  }

  function showBanner() {
    if (document.querySelector('.cd-cc')) return; // already open
    var old = document.getElementById('cookie-consent-banner'); if (old) old.remove();   // bannerul vechi, dacă a rămas în cache
    addStyles();
    var box = document.createElement('div');
    box.className = 'cd-cc';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', T.aria);
    var cur = readChoice(), at = lsGet(AT_KEY), now = '';
    if ((cur === 'granted' || cur === 'denied') && lsGet(ID_KEY)) {
      var when = '';
      try { if (at) when = ' ' + T.on + ' ' + new Date(at).toLocaleString(EN ? 'en-GB' : 'ro-RO', { dateStyle: 'short', timeStyle: 'short' }); } catch (e) {}
      now = '<div class="cd-cc-now">' + T.current + ': <b>' + (cur === 'granted' ? T.yes : T.no) + '</b>' + when +
        '<br>' + T.idLabel + ': <code>' + lsGet(ID_KEY) + '</code><br>' + T.change + '</div>';
    }
    box.innerHTML =
      '<h4>' + T.title + '</h4>' +
      '<p>' + T.body + '</p>' + now +
      '<div class="cd-cc-row">' +
      '<button class="cd-cc-btn cd-cc-reject" type="button">' + T.reject + '</button>' +
      '<button class="cd-cc-btn cd-cc-accept" type="button">' + T.accept + '</button>' +
      '</div>';
    document.body.appendChild(box);

    function decide(granted) {
      var prev = readChoice();
      saveChoice(granted ? 'granted' : 'denied');
      if (!granted && prev === 'granted') revoke();
      apply(granted);
      logChoice(granted ? 'granted' : 'denied', prev === 'granted' || prev === 'denied' ? prev : '');
      box.style.transition = 'opacity .25s, transform .25s';
      box.style.opacity = '0';
      box.style.transform = 'translateY(14px)';
      setTimeout(function () { if (box.parentNode) box.parentNode.removeChild(box); }, 260);
    }
    box.querySelector('.cd-cc-accept').addEventListener('click', function () { decide(true); });
    box.querySelector('.cd-cc-reject').addEventListener('click', function () { decide(false); });
  }

  // Public API — used by the footer "Cookie settings" link.
  window.cdCookieSettings = function () { showBanner(); };

  function injectFooterLink() {
    var bars = document.querySelectorAll('.footer-bottom');
    // pagini fără bara de jos standard (ex. studiile de caz): linkul merge în ultimul subsol
    if (!bars.length) { var fs = document.querySelectorAll('footer'); if (fs.length) bars = [fs[fs.length - 1]]; }
    for (var i = 0; i < bars.length; i++) {
      var bar = bars[i];
      if (bar.querySelector('.cd-cc-settings')) continue;
      var span = document.createElement('span');
      var a = document.createElement('a');
      a.href = '#';
      a.className = 'cd-cc-settings';
      a.textContent = T.settings;
      a.addEventListener('click', function (e) { e.preventDefault(); showBanner(); });
      if (bar.tagName === 'FOOTER') span.appendChild(document.createTextNode(' · '));
      span.appendChild(a);
      bar.appendChild(span);
    }
  }

  function onReady(fn) {
    if (document.body) fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }

  // Honour any prior choice; then wire up footer link and (if needed) show banner.
  var existing = readChoice();
  // Acordurile date înainte de evidență (sau pe un text vechi al bannerului) nu pot fi dovedite:
  // statistica rămâne oprită și întrebăm din nou.
  if (existing === 'granted' && lsGet(LOG_KEY) !== CONSENT_VERSION) {
    existing = null;
    try { localStorage.removeItem(STORE_KEY); localStorage.removeItem(OLD_KEY); localStorage.removeItem(LOG_KEY); } catch (e) {}
  }
  if (existing === 'denied') apply(false);
  // acordul dat: evenimentul pornește după ce pagina și-a înregistrat încărcătorul de scripturi
  else if (existing === 'granted') { gtag('consent', 'update', { analytics_storage: 'granted' }); onReady(function () { apply(true); }); }

  onReady(function () {
    injectFooterLink();
    if (existing !== 'granted' && existing !== 'denied') showBanner();
  });
})();
