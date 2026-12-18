/* Contact rapid + măsurare în Google Analytics, pe toate paginile publice.
   1. Buton plutitor WhatsApp (dreapta jos, deasupra butonului de chat, dacă există).
   2. Evenimente GA la clic pe telefon, e-mail și WhatsApp (phone_click / email_click / whatsapp_click).
   3. Eveniment GA „generate_lead” la fiecare formular trimis cu succes.
   Evenimentele pleacă doar dacă vizitatorul a acceptat cookie-urile (altfel gtag nu există). */
(function () {
  if (window.__cdContactRapid) return;
  window.__cdContactRapid = true;
  var EN = /^en\b/i.test(document.documentElement.lang || '');
  var PHONE = '40753116155';

  function track(name, params) {
    try { if (typeof window.gtag === 'function') window.gtag('event', name, params || {}); } catch (e) {}
  }

  // ── 2. Clicuri pe telefon / e-mail / WhatsApp ──
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var href = a.getAttribute('href') || '';
    var where = a.getAttribute('data-track') || (a.id === 'cd-wa-float' ? 'buton_plutitor' : location.pathname);
    if (/^tel:/i.test(href)) track('phone_click', { event_category: 'contact', link_location: where });
    else if (/^mailto:/i.test(href)) track('email_click', { event_category: 'contact', link_location: where });
    else if (/(wa\.me|api\.whatsapp\.com|whatsapp:)/i.test(href)) track('whatsapp_click', { event_category: 'contact', link_location: where });
  }, true);

  // ── 3. Formular trimis cu succes → generate_lead ──
  var LEAD = /^\/api\/(messages|contact|booking|referrals|submit-form|offer-request|quote|partners?)\/?$/;
  var origFetch = window.fetch;
  if (origFetch) {
    window.fetch = function (input, init) {
      var res = origFetch.apply(this, arguments);
      try {
        var url = typeof input === 'string' ? input : (input && input.url) || '';
        var method = ((init && init.method) || (input && input.method) || 'GET').toUpperCase();
        var path = new URL(url, location.href).pathname;
        if (method === 'POST' && LEAD.test(path)) {
          var form = path.replace(/^\/api\/|\/$/g, '');
          res.then(function (r) {
            if (r && r.ok) track('generate_lead', { value: 400, currency: 'EUR', event_category: form === 'booking' ? 'booking' : 'contact', form_name: form, page_path: location.pathname });
          }).catch(function () {});
        }
      } catch (x) {}
      return res;
    };
  }

  // ── iPhone: câmpurile sub 16px fac zoom la atingere; pe ecrane tactile le aducem la 16px ──
  var fix = document.createElement('style');
  fix.textContent = '@media (hover:none) and (pointer:coarse){input:not([type=checkbox]):not([type=radio]):not([type=range]),select,textarea{font-size:16px!important}}';
  (document.head || document.documentElement).appendChild(fix);

  // ── 1. Buton plutitor WhatsApp ──
  if (/^\/(admin|contract|oferta|offer|demos)/.test(location.pathname)) return;
  var text = EN ? "Hello! I'm writing from the C Design website." : 'Bună ziua! Vă scriu de pe site-ul C Design.';
  var css = document.createElement('style');
  css.textContent =
    '#cd-wa-float{position:fixed;right:22px;bottom:18px;z-index:8990;width:52px;height:52px;border-radius:50%;background:#25d366;' +
      'display:flex;align-items:center;justify-content:center;box-shadow:0 6px 20px rgba(0,0,0,.25);transition:transform .2s,box-shadow .2s;text-decoration:none}' +
    '#cd-wa-float:hover{transform:scale(1.07);box-shadow:0 8px 26px rgba(0,0,0,.32)}' +
    '#cd-wa-float:focus-visible{outline:3px solid #0e1f1c;outline-offset:3px}' +
    '#cd-wa-float svg{width:28px;height:28px;fill:#fff}' +
    '#cd-wa-float .cd-wa-tip{position:absolute;right:62px;top:50%;transform:translateY(-50%);background:#0e1f1c;color:#fff;font:600 .8rem/1.2 system-ui,sans-serif;' +
      'padding:7px 10px;border-radius:8px;white-space:nowrap;opacity:0;pointer-events:none;transition:opacity .2s}' +
    '#cd-wa-float:hover .cd-wa-tip{opacity:1}' +
    '@media(max-width:640px){#cd-wa-float{right:22px;width:50px;height:50px}#cd-wa-float .cd-wa-tip{display:none}}' +
    '@media print{#cd-wa-float{display:none}}';
  document.head.appendChild(css);

  var a = document.createElement('a');
  a.id = 'cd-wa-float';
  a.href = 'https://wa.me/' + PHONE + '?text=' + encodeURIComponent(text);
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  a.setAttribute('aria-label', EN ? 'Message us on WhatsApp' : 'Scrie-ne pe WhatsApp');
  a.innerHTML = '<span class="cd-wa-tip">' + (EN ? 'Message us on WhatsApp' : 'Scrie-ne pe WhatsApp') + '</span>' +
    '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16.04 3C8.86 3 3.03 8.82 3.03 16c0 2.29.6 4.53 1.74 6.5L3 29l6.68-1.75A12.95 12.95 0 0 0 16.04 29C23.2 29 29 23.18 29 16S23.2 3 16.04 3zm0 23.62c-1.98 0-3.92-.53-5.61-1.54l-.4-.24-3.97 1.04 1.06-3.87-.26-.4A10.6 10.6 0 0 1 5.4 16c0-5.86 4.77-10.63 10.64-10.63S26.65 10.14 26.65 16s-4.76 10.62-10.61 10.62zm5.83-7.96c-.32-.16-1.88-.93-2.17-1.03-.29-.11-.5-.16-.71.16-.21.32-.82 1.03-1 1.24-.19.21-.37.24-.69.08-.32-.16-1.35-.5-2.57-1.58-.95-.85-1.59-1.9-1.78-2.22-.19-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.19.21-.32.32-.53.11-.21.05-.4-.03-.56-.08-.16-.71-1.71-.98-2.34-.26-.62-.52-.53-.71-.54h-.61c-.21 0-.56.08-.85.4-.29.32-1.11 1.09-1.11 2.65s1.14 3.07 1.3 3.29c.16.21 2.24 3.42 5.43 4.8.76.33 1.35.52 1.81.67.76.24 1.45.21 2 .13.61-.09 1.88-.77 2.14-1.51.27-.74.27-1.38.19-1.51-.08-.13-.29-.21-.61-.37z"/></svg>';

  // poziție: deasupra butonului de chat; fără chat, deasupra barei fixe de jos (dacă există)
  function place() {
    var bottom = 18;
    var chat = document.getElementById('cda-btn');
    if (chat && chat.getBoundingClientRect().height > 0 && getComputedStyle(chat).display !== 'none') {
      bottom = Math.round(window.innerHeight - chat.getBoundingClientRect().top + 12);
    } else {
      var f = document.querySelector('footer');
      if (f && getComputedStyle(f).position === 'fixed') {
        var r = f.getBoundingClientRect();
        if (r.height > 0 && r.top < window.innerHeight) bottom = Math.round(window.innerHeight - r.top + 12);
      }
    }
    a.style.bottom = bottom + 'px';
  }
  function mount() {
    if (document.getElementById('cd-wa-float')) return;
    document.body.appendChild(a);
    place();
    [400, 1500, 4000].forEach(function (t) { setTimeout(place, t); });
    window.addEventListener('resize', place);
    window.addEventListener('load', place);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
