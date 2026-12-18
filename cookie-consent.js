/* Bannerul vechi de cookie-uri a fost înlocuit de /analytics.js (un singur sistem pe tot site-ul).
   Fișierul rămâne doar pentru paginile vechi din cache: încarcă /analytics.js dacă lipsește. */
(function () {
  if (window.cdCookieSettings || document.querySelector('script[src*="/analytics.js"]')) return;
  var s = document.createElement('script'); s.src = '/analytics.js'; s.defer = true; document.head.appendChild(s);
})();
