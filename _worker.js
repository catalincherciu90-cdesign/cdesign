function escHtml(s) {
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function sanitizeHtml(html) {
  if (!html) return '';
  // Allow basic formatting tags only
  const allowed = /<\/?(b|i|em|strong|p|br|ul|ol|li|h2|h3|h4|blockquote|a)[^>]*>/gi;
  return String(html)
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/on\w+\s*=/gi, 'data-blocked=')
    .replace(/javascript:/gi, '');
}

function renderArticle(post, lang) {
  const EN = lang === 'en';
  const slugHere = EN ? (post.slug_en || post.slug) : post.slug;
  const roUrl = 'https://www.c-design.ro/blog/' + post.slug;
  const enUrl = post.slug_en ? 'https://www.c-design.ro/en/blog/' + post.slug_en : '';
  const selfUrl = EN ? enUrl : roUrl;
  const T = EN ? {
    services: ['/en/services', 'Services'], about: ['/en/about', 'About us'], portfolio: ['/en/portfolio', 'Portfolio'], contact: ['/en/contact', 'Contact'], blog: ['/en/blog', 'Blog'],
    home: '/en/', book: '/en/book-a-call', bookNow: 'Book now →', menu: 'Open menu', back: '← Back to the blog',
    ctaH: 'Want a professional website for your business?', ctaP: 'Book a free consultation — no obligation.', ctaBtn: 'Book a free consultation →',
    phone: '+40 753 116 155', homeLabel: 'C Design – Home page', cookies: 'Cookie settings', locale: 'en_GB'
  } : {
    services: ['/servicii', 'Servicii'], about: ['/despre-noi', 'Despre noi'], portfolio: ['/portofoliu', 'Portofoliu'], contact: ['/contact', 'Contact'], blog: ['/blog', 'Blog'],
    home: '/', book: '/programare', bookNow: 'Programează acum →', menu: 'Deschide meniu', back: '← Înapoi la blog',
    ctaH: 'Vrei un site pentru afacerea ta?', ctaP: 'Programează o discuție gratuită. Fără nicio obligație.', ctaBtn: 'Programează o discuție gratuită →',
    phone: '0753 116 155', homeLabel: 'C Design – Pagina principală', cookies: 'Setări cookie-uri', locale: 'ro_RO'
  };
  const langLink = EN ? '<a href="' + roUrl + '" hreflang="ro" lang="ro" class="nav-phone" aria-label="Versiunea în română">RO</a>'
    : (enUrl ? '<a href="' + enUrl + '" hreflang="en" lang="en" class="nav-phone" aria-label="English version">EN</a>' : '');
  const date = new Date(post.createdAt).toLocaleDateString(EN ? 'en-GB' : 'ro-RO', { day: 'numeric', month: 'long', year: 'numeric' });
  const plain = post.content.replace(/<[^>]*>/g, '');
  // Titlul paginii este singurul H1: titlurile H1 din conținut devin H2 (SEO)
  const bodyHtml = String(post.content || '').replace(/<h1(\s[^>]*)?>/gi, '<h2$1>').replace(/<\/h1>/gi, '</h2>');
  // Descrierea pentru Google: cel mult ~160 de caractere, tăiată la un cuvânt întreg
  const rawDesc = String(post.excerpt || plain).replace(/\s+/g, ' ').trim();
  const shortDesc = rawDesc.length > 160 ? rawDesc.slice(0, 157).replace(/\s+\S*$/, '') + '…' : rawDesc;
  const desc = escHtml(shortDesc);
  const schema = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: shortDesc,
    image: post.coverImage || 'https://www.c-design.ro/cover.jpg',
    datePublished: post.createdAt,
    dateModified: post.updatedAt || post.createdAt,
    author: { '@type': 'Organization', name: 'C Design', url: 'https://www.c-design.ro' },
    publisher: { '@type': 'Organization', name: 'C Design', url: 'https://www.c-design.ro' },
    inLanguage: EN ? 'en' : 'ro',
    mainEntityOfPage: { '@type': 'WebPage', '@id': selfUrl },
  });
  const yr = new Date().getFullYear();
  return `<!DOCTYPE html>
<html lang="${EN ? 'en' : 'ro'}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${escHtml(post.title)} – C Design</title>
<meta name="description" content="${desc}">
<meta name="robots" content="index, follow">
<link rel="canonical" href="${selfUrl}">${enUrl ? `
<link rel="alternate" hreflang="ro" href="${roUrl}">
<link rel="alternate" hreflang="en" href="${enUrl}">
<link rel="alternate" hreflang="x-default" href="${roUrl}">` : ''}
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png">
<link rel="icon" type="image/png" sizes="192x192" href="/favicon-192.png">
<meta property="og:type" content="article">
<meta property="og:url" content="${selfUrl}">
<meta property="og:title" content="${escHtml(post.title)}">
<meta property="og:description" content="${desc}">
<meta property="og:image" content="https://www.c-design.ro/cover.jpg">
<meta property="og:locale" content="${T.locale}">
<meta property="og:site_name" content="C Design">
<meta property="article:published_time" content="${post.createdAt}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${escHtml(post.title)}">
<meta name="twitter:description" content="${desc}">
<meta name="twitter:image" content="https://www.c-design.ro/cover.jpg">
<script type="application/ld+json">${schema}<\/script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;600;700;800&family=DM+Sans:ital,wght@0,300;0,400;0,500;1,400&family=Share+Tech+Mono&display=swap" rel="stylesheet">
<style>
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
:root{--teal:#00c8b4;--teal-dk:#00a898;--teal-lt:#33d4c3;--teal-dim:rgba(0,200,180,.08);--teal-border:rgba(0,200,180,.28);--bg:#080b0e;--bg2:#0d1117;--bg3:#111820;--text:#e8edf2;--soft:#9aa5b4;--muted:#6a7585;--border:rgba(255,255,255,.07);--border-soft:rgba(255,255,255,.11)}
html{scroll-behavior:smooth}body{font-family:'DM Sans',sans-serif;background:var(--bg);color:var(--text);line-height:1.7;overflow-x:hidden}
a{color:inherit;text-decoration:none}
.container{max-width:760px;margin:0 auto;padding:0 24px}
.wide{max-width:1180px;margin:0 auto;padding:0 24px}
nav{position:sticky;top:0;z-index:100;background:rgba(8,11,14,.92);backdrop-filter:blur(20px);border-bottom:1px solid var(--border)}
.nav-inner{display:flex;align-items:center;justify-content:space-between;height:68px}
.logo{font-family:'Space Grotesk',sans-serif;font-weight:800;font-size:1.35rem;color:#fff;display:flex;align-items:center;gap:6px}
.logo-c{color:var(--teal);font-size:1.6rem;line-height:1;text-shadow:0 0 12px rgba(0,200,180,.6);animation:logo-pulse 3s ease-in-out infinite}
@keyframes logo-pulse{0%,100%{text-shadow:0 0 12px rgba(0,200,180,.6)}50%{text-shadow:0 0 24px rgba(0,200,180,1),0 0 48px rgba(0,200,180,.4)}}
.nav-links{display:flex;align-items:center;gap:28px;list-style:none}
.nav-links a{font-size:.875rem;color:var(--muted);transition:color .2s}.nav-links a:hover{color:var(--teal)}
.nav-phone{font-family:'Share Tech Mono',monospace;font-size:.875rem;color:var(--teal);border:1px solid var(--teal-border);padding:6px 14px;border-radius:6px;transition:background .2s}
.nav-phone:hover{background:var(--teal-dim)}
.btn-nav{background:var(--teal);color:#080b0e;font-weight:600;font-size:.875rem;padding:9px 20px;border-radius:8px;transition:background .2s,transform .15s}
.btn-nav:hover{background:var(--teal-lt);transform:translateY(-1px)}
.hamburger{display:none;flex-direction:column;gap:5px;cursor:pointer;background:none;border:none;padding:6px}
.hamburger span{display:block;width:22px;height:2px;background:var(--text);border-radius:2px}
.mobile-menu{display:none;flex-direction:column;gap:16px;background:var(--bg2);border-bottom:1px solid var(--border);padding:20px 24px}
.mobile-menu.open{display:flex}.mobile-menu a{font-size:1rem;color:var(--soft)}.mobile-menu a:hover{color:var(--teal)}
article{padding:72px 0 100px}
.art-back{display:inline-flex;align-items:center;gap:6px;color:var(--muted);font-size:.85rem;margin-bottom:40px;transition:color .2s}.art-back:hover{color:var(--teal)}
.art-tag{display:inline-block;background:var(--teal-dim);color:var(--teal);border:1px solid var(--teal-border);padding:4px 12px;border-radius:20px;font-size:.75rem;font-weight:600;letter-spacing:.05em;text-transform:uppercase;margin-bottom:18px}
.art-title{font-family:'Space Grotesk',sans-serif;font-size:clamp(1.8rem,5vw,2.8rem);font-weight:800;line-height:1.2;margin-bottom:20px;color:#fff}
.art-meta{color:var(--muted);font-size:.85rem;padding-bottom:28px;border-bottom:1px solid var(--border);margin-bottom:40px}
.art-content{color:#c8d4e0;font-size:1.05rem;line-height:1.85}
.art-content p{margin-bottom:1.4em}
.art-content h2{font-family:'Space Grotesk',sans-serif;font-size:1.45rem;font-weight:700;color:#fff;margin:2em 0 .8em}
.art-content h3{font-family:'Space Grotesk',sans-serif;font-size:1.15rem;font-weight:700;color:#fff;margin:1.6em 0 .6em}
.art-content ul,.art-content ol{padding-left:1.5em;margin-bottom:1.4em}
.art-content li{margin-bottom:.5em}
.art-content strong{color:#fff;font-weight:600}
.art-content a{color:var(--teal);text-decoration:underline;text-decoration-color:rgba(0,200,180,.3)}
.art-content a:hover{text-decoration-color:var(--teal)}
.art-content blockquote{border-left:3px solid var(--teal);padding:12px 20px;background:rgba(0,200,180,.06);border-radius:0 8px 8px 0;margin:1.5em 0;color:var(--soft);font-style:italic}
.art-content pre{background:var(--bg3);border:1px solid var(--border);border-radius:8px;padding:20px;overflow-x:auto;margin:1.5em 0}
.art-content code{background:rgba(0,200,180,.1);color:var(--teal);padding:2px 6px;border-radius:4px;font-size:.9em}
.art-content pre code{background:none;color:var(--soft);padding:0}
.cta-box{margin-top:64px;padding:32px;background:linear-gradient(135deg,rgba(0,200,180,.08),rgba(0,200,180,.04));border:1px solid rgba(0,200,180,.2);border-radius:14px;text-align:center}
.cta-box h3{font-family:'Space Grotesk',sans-serif;font-size:1.3rem;margin-bottom:10px;color:#fff}
.cta-box p{color:var(--soft);margin-bottom:20px;font-size:.95rem}
.btn{display:inline-block;background:var(--teal);color:#000;padding:12px 28px;border-radius:8px;font-weight:700;font-size:.9rem;transition:transform .15s,box-shadow .15s}
.btn:hover{transform:translateY(-1px);box-shadow:0 4px 20px rgba(0,200,180,.35)}
footer{border-top:1px solid var(--border);padding:32px 0;text-align:center;color:var(--muted);font-size:.83rem}
footer a{color:var(--muted);transition:color .2s}footer a:hover{color:var(--teal)}
@media(max-width:640px){article{padding:40px 0 60px}.art-title{font-size:1.7rem}nav .nav-links,.nav-phone,.btn-nav{display:none}.hamburger{display:flex}}
</style>
<link rel="stylesheet" href="/theme.css">
<link rel="stylesheet" href="/effects.css">
<script src="/effects.js" defer><\/script>
<script>
// Analytics stubs (queued until consent is granted)
window.dataLayer=window.dataLayer||[];window.gtag=window.gtag||function(){dataLayer.push(arguments);};
gtag('js',new Date());gtag('config','G-K3VR7JC1QW');
!function(f){if(f.fbq)return;var n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[]}(window);
fbq('init','893560673744618');fbq('track','PageView');
// Gate tracking load on consent
(function(){
  var d=false;
  function L(){
    if(d)return;d=true;
    var a=document.createElement('script');a.src='https://www.googletagmanager.com/gtag/js?id=G-K3VR7JC1QW';a.async=true;document.head.appendChild(a);
    var b=document.createElement('script');b.src='https://connect.facebook.net/en_US/fbevents.js';b.async=true;document.head.appendChild(b);
  }
  function checkConsent(){
    var c=localStorage.getItem('cd_consent_logged')?localStorage.getItem('cdCookieConsent'):null; /* acord doar dacă e în evidență */
    if(c==='granted'){L();} else if(c==='denied'){return;}
    /* nedecis: nu se incarca tracking pana la accept din banner */
  }
  window.addEventListener('cookie-consent-granted',L);
  checkConsent();
})();
<\/script>
<script src="/analytics.js" defer><\/script>
<script src="/contact-rapid.js" defer><\/script>
</head>
<body data-fx>
<nav>
  <div class="wide">
    <div class="nav-inner">
      <a href="${T.home}" class="logo"><img src="/logo-c-design-light.webp" alt="C Design" style="height:42px;width:auto;display:block;"></a>
      <ul class="nav-links" role="list">
        <li><a href="${T.services[0]}">${T.services[1]}</a></li>
        <li><a href="${T.about[0]}">${T.about[1]}</a></li>
        <li><a href="${T.portfolio[0]}">${T.portfolio[1]}</a></li>
        <li><a href="${T.contact[0]}">${T.contact[1]}</a></li>
        <li><a href="${T.blog[0]}">${T.blog[1]}</a></li>
      </ul>
      ${langLink}
      <a href="tel:+40753116155" class="nav-phone">${T.phone}</a>
      <a href="${T.book}" class="btn-nav">${T.bookNow}</a>
      <button class="hamburger" id="hamburger" aria-label="${T.menu}" aria-expanded="false"><span></span><span></span><span></span></button>
    </div>
  </div>
</nav>
<div class="mobile-menu" id="mobileMenu">
  <a href="${T.services[0]}">${T.services[1]}</a><a href="${T.about[0]}">${T.about[1]}</a><a href="${T.portfolio[0]}">${T.portfolio[1]}</a><a href="${T.contact[0]}">${T.contact[1]}</a><a href="${T.blog[0]}">${T.blog[1]}</a>${langLink}
  <a href="tel:+40753116155">${T.phone}</a><a href="${T.book}" class="btn-nav">${T.bookNow}</a>
</div>
<main>
<article>
<div class="container">
  <a href="${T.blog[0]}" class="art-back">${T.back}</a>
  <span class="art-tag">Blog</span>
  <h1 class="art-title">${escHtml(post.title)}</h1>
  <div class="art-meta">${date}</div>
  <div class="art-content">${sanitizeHtml(bodyHtml)}</div>
  <div class="cta-box">
    <h3>${T.ctaH}</h3>
    <p>${T.ctaP}</p>
    <a href="${T.book}" class="btn">${T.ctaBtn}</a>
  </div>
</div>
</article>
</main>
<footer>
  <a href="${T.home}" aria-label="${T.homeLabel}"><img src="/logo-c-design-light.webp" alt="C Design" style="height:32px;width:auto;display:block;margin:0 auto 12px;"></a>
  <p>© ${yr} C Design · <a href="tel:+40753116155">${T.phone}</a> · <a href="mailto:office@c-design.ro">office@c-design.ro</a> · <a href="${T.blog[0]}">Blog</a> · <a href="#" onclick="window.openCookieConsentBanner();return false;" style="cursor:pointer;">${T.cookies}</a></p>
</footer>
<script>
const ham=document.getElementById('hamburger'),mob=document.getElementById('mobileMenu');
ham.addEventListener('click',()=>{const o=mob.classList.toggle('open');ham.setAttribute('aria-expanded',o)});
<\/script>
<script src="/company-info.js" defer></script>
<script src="/sarbatori.js" defer></script>
</body>
</html>`;
}

async function sendDeadlineNotification(entry, env) {
  const termen = entry.termen || 'N/A';
  const html = `
<!DOCTYPE html><html><head><meta charset="UTF-8"></head>
<body style="margin:0;padding:0;background:#f4f4f4;font-family:'Segoe UI',Arial,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f4;padding:32px 0;">
  <tr><td align="center">
    <table width="560" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,.08);">
      <tr><td style="background:#080b0e;padding:28px 32px;text-align:center;">
        <div style="font-family:'Segoe UI',Arial,sans-serif;font-size:1.4rem;font-weight:800;color:#fff;">
          <span style="color:#00c8b4;">C</span> Design
        </div>
        <div style="color:#9aa5b4;font-size:.85rem;margin-top:4px;">Reminder deadline CRM</div>
      </td></tr>
      <tr><td style="padding:32px;">
        <div style="background:#fff8e1;border-left:4px solid #f59e0b;border-radius:0 8px 8px 0;padding:16px 20px;margin-bottom:28px;">
          <div style="font-size:.8rem;color:#6a7585;text-transform:uppercase;letter-spacing:.06em;margin-bottom:4px;">⏰ Deadline în 3 zile</div>
          <div style="font-size:1.1rem;font-weight:700;color:#080b0e;">${escHtml(entry.client || 'N/A')}</div>
        </div>
        <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:28px;">
          <tr>
            <td style="padding:8px 0;color:#6a7585;font-size:.85rem;width:120px;">Proiect</td>
            <td style="padding:8px 0;font-weight:600;color:#080b0e;">${escHtml(entry.proiect || 'N/A')}</td>
          </tr>
          <tr>
            <td style="padding:8px 0;color:#6a7585;font-size:.85rem;">Deadline</td>
            <td style="padding:8px 0;font-weight:600;color:#f59e0b;">${escHtml(termen)}</td>
          </tr>
          <tr>
            <td style="padding:8px 0;color:#6a7585;font-size:.85rem;">Valoare</td>
            <td style="padding:8px 0;font-weight:600;color:#080b0e;">${escHtml(String(entry.valoare || 'N/A'))}</td>
          </tr>
          <tr>
            <td style="padding:8px 0;color:#6a7585;font-size:.85rem;">Status</td>
            <td style="padding:8px 0;font-weight:600;color:#080b0e;">${escHtml(entry.status || 'N/A')}</td>
          </tr>
          ${entry.note ? `<tr><td style="padding:8px 0;color:#6a7585;font-size:.85rem;vertical-align:top;">Note</td><td style="padding:8px 0;color:#080b0e;">${escHtml(entry.note)}</td></tr>` : ''}
        </table>
        <div style="text-align:center;">
          <a href="https://www.c-design.ro/programari.html" style="display:inline-block;background:#00c8b4;color:#000;padding:14px 32px;border-radius:8px;font-weight:700;font-size:.95rem;text-decoration:none;">
            Deschide CRM →
          </a>
        </div>
      </td></tr>
      <tr><td style="background:#f9fafb;padding:20px 32px;text-align:center;border-top:1px solid #e5e7eb;">
        <p style="color:#9aa5b4;font-size:.8rem;margin:0;">C Design · <a href="https://www.c-design.ro" style="color:#00c8b4;text-decoration:none;">www.c-design.ro</a></p>
      </td></tr>
    </table>
  </td></tr>
</table>
</body></html>`;

  await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${env.RESEND_API_KEY || RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: 'C Design <office@c-design.ro>',
      to: [env.NOTIFY_EMAIL || NOTIFY_EMAIL],
      subject: `⏰ Deadline în 3 zile: ${entry.client || 'Client'} – ${entry.proiect || 'Proiect'}`,
      html,
    }),
  });
}

async function sendGibilanMorningEmail(env) {
  try {
    const raw = await env.PROGRAMARI.get('__gibilan__');
    const data = raw ? JSON.parse(raw) : { meetings: [], todos: [], deadlines: [] };

    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    const in3Days = new Date(today);
    in3Days.setDate(today.getDate() + 3);
    const in3Str = in3Days.toISOString().split('T')[0];

    const meetingsAzi = (data.meetings || []).filter(m => m.date === todayStr);
    const deadlinesUrgente = (data.deadlines || []).filter(d => d.date >= todayStr && d.date <= in3Str);
    const todosActive = (data.todos || []).filter(t => !t.done);

    const ziuaRo = today.toLocaleDateString('ro-RO', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    const ziuaCapital = ziuaRo.charAt(0).toUpperCase() + ziuaRo.slice(1);

    const nimicDeRaportat = !meetingsAzi.length && !deadlinesUrgente.length && !todosActive.length;

    let meetingsHtml = '';
    if (meetingsAzi.length) {
      meetingsHtml = meetingsAzi.map(m => `
        <tr>
          <td style="padding:8px 12px;border-bottom:1px solid #f0f0f0;">
            <span style="font-family:'Segoe UI',monospace;font-size:.85rem;color:#00a898;font-weight:700;margin-right:8px;">${m.time || '--:--'}</span>
            <span style="color:#1a1a1a;font-weight:600;">${escHtml(m.title)}</span>
            ${m.notes ? `<div style="font-size:.78rem;color:#888;margin-top:3px;">${escHtml(m.notes)}</div>` : ''}
          </td>
        </tr>`).join('');
    } else {
      meetingsHtml = '<tr><td style="padding:8px 12px;color:#aaa;font-style:italic;font-size:.88rem;">Nicio întâlnire azi — zi liberă!</td></tr>';
    }

    let deadlinesHtml = '';
    if (deadlinesUrgente.length) {
      deadlinesHtml = deadlinesUrgente.map(d => {
        const isAzi = d.date === todayStr;
        return `
        <tr>
          <td style="padding:8px 12px;border-bottom:1px solid #f0f0f0;${isAzi ? 'border-left:3px solid #ff5f57;' : ''}">
            <span style="font-size:.78rem;color:${isAzi ? '#ff5f57' : '#f59e0b'};font-weight:700;text-transform:uppercase;letter-spacing:.05em;margin-right:8px;">${isAzi ? 'AZI' : d.date}</span>
            <span style="color:#1a1a1a;font-weight:600;">${escHtml(d.title)}</span>
            ${d.project ? `<span style="font-size:.8rem;color:#888;margin-left:6px;">· ${escHtml(d.project)}</span>` : ''}
          </td>
        </tr>`;
      }).join('');
    } else {
      deadlinesHtml = '<tr><td style="padding:8px 12px;color:#aaa;font-style:italic;font-size:.88rem;">Niciun deadline urgent — respiră adânc!</td></tr>';
    }

    let todosHtml = '';
    if (todosActive.length) {
      todosHtml = todosActive.map(t => `
        <tr>
          <td style="padding:8px 12px;border-bottom:1px solid #f0f0f0;${t.priority === 'high' ? 'border-left:3px solid #febc2e;background:#fffbf0;' : ''}">
            <span style="display:inline-block;width:14px;height:14px;border:2px solid #ccc;border-radius:3px;margin-right:8px;vertical-align:middle;"></span>
            <span style="color:#1a1a1a;">${escHtml(t.title)}</span>
            ${t.priority === 'high' ? '<span style="font-size:.7rem;color:#f59e0b;font-weight:700;margin-left:6px;text-transform:uppercase;">URGENT</span>' : ''}
          </td>
        </tr>`).join('');
    } else {
      todosHtml = '<tr><td style="padding:8px 12px;color:#aaa;font-style:italic;font-size:.88rem;">Totul bifat! Ești un campion.</td></tr>';
    }

    const html = `<!DOCTYPE html><html><head><meta charset="UTF-8"></head>
<body style="margin:0;padding:0;background:#f4f6f8;font-family:'Segoe UI',Arial,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f6f8;padding:32px 0;">
  <tr><td align="center">
    <table width="580" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:14px;overflow:hidden;box-shadow:0 2px 16px rgba(0,0,0,.08);">
      <!-- HEADER -->
      <tr><td style="background:#060f0f;padding:28px 32px;">
        <table width="100%" cellpadding="0" cellspacing="0">
          <tr>
            <td style="vertical-align:middle;">
              <div style="font-family:'Segoe UI',Arial,sans-serif;font-size:1.3rem;font-weight:800;color:#fff;">
                <span style="color:#00c8b4;">C</span> Design
              </div>
              <div style="color:#6a9494;font-size:.78rem;margin-top:2px;font-family:monospace;">// gibilan.morning_brief</div>
            </td>
            <td style="text-align:right;vertical-align:middle;">
              <div style="font-size:2rem;">🤖</div>
            </td>
          </tr>
        </table>
      </td></tr>
      <!-- GREETING -->
      <tr><td style="padding:28px 32px 0;border-bottom:1px solid #f0f0f0;">
        <div style="font-size:1.15rem;font-weight:700;color:#060f0f;margin-bottom:6px;">
          Bună dimineața! ☀️
        </div>
        <div style="font-size:.92rem;color:#555;margin-bottom:20px;line-height:1.6;">
          ${nimicDeRaportat
            ? 'Zi liberă, nicio urgență! Profită de liniște, că nu durează. 😄'
            : `Iată agenda ta pentru <strong>${ziuaCapital}</strong>. Hai să facem o zi productivă!`}
        </div>
        ${!nimicDeRaportat ? `
        <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:12px;background:#f0fffe;border-radius:8px;overflow:hidden;">
          <tr>
            <td style="padding:6px 12px;background:#00c8b4;color:#060f0f;font-size:.72rem;font-weight:800;text-transform:uppercase;letter-spacing:.08em;width:32px;">📊</td>
            <td style="padding:6px 12px;background:#e8faf9;font-size:.82rem;color:#1a4a44;">
              <strong>${meetingsAzi.length}</strong> întâlniri azi &nbsp;·&nbsp;
              <strong>${deadlinesUrgente.length}</strong> deadline-uri urgente &nbsp;·&nbsp;
              <strong>${todosActive.length}</strong> task-uri active
            </td>
          </tr>
        </table>` : ''}
      </td></tr>
      <!-- MEETINGS -->
      <tr><td style="padding:24px 32px 0;">
        <div style="font-size:.78rem;font-weight:800;color:#00a898;text-transform:uppercase;letter-spacing:.1em;margin-bottom:10px;">📅 Întâlniri de azi</div>
        <table width="100%" cellpadding="0" cellspacing="0" style="background:#fafafa;border-radius:8px;overflow:hidden;border:1px solid #eee;">
          ${meetingsHtml}
        </table>
      </td></tr>
      <!-- DEADLINES -->
      <tr><td style="padding:20px 32px 0;">
        <div style="font-size:.78rem;font-weight:800;color:#f59e0b;text-transform:uppercase;letter-spacing:.1em;margin-bottom:10px;">⚠️ Deadline-uri (azi + 3 zile)</div>
        <table width="100%" cellpadding="0" cellspacing="0" style="background:#fafafa;border-radius:8px;overflow:hidden;border:1px solid #eee;">
          ${deadlinesHtml}
        </table>
      </td></tr>
      <!-- TODOS -->
      <tr><td style="padding:20px 32px 24px;">
        <div style="font-size:.78rem;font-weight:800;color:#6a7585;text-transform:uppercase;letter-spacing:.1em;margin-bottom:10px;">✅ To-do active</div>
        <table width="100%" cellpadding="0" cellspacing="0" style="background:#fafafa;border-radius:8px;overflow:hidden;border:1px solid #eee;">
          ${todosHtml}
        </table>
      </td></tr>
      <!-- CTA -->
      <tr><td style="padding:0 32px 28px;text-align:center;">
        <a href="https://www.c-design.ro/programari.html" style="display:inline-block;background:#00c8b4;color:#060f0f;padding:12px 28px;border-radius:8px;font-weight:700;font-size:.9rem;text-decoration:none;">
          Deschide Gibilan →
        </a>
      </td></tr>
      <!-- FOOTER -->
      <tr><td style="background:#f9fafb;padding:16px 32px;text-align:center;border-top:1px solid #eee;">
        <p style="color:#9aa5b4;font-size:.75rem;margin:0;">Gibilan · C Design · <a href="https://www.c-design.ro" style="color:#00a898;text-decoration:none;">c-design.ro</a></p>
      </td></tr>
    </table>
  </td></tr>
</table>
</body></html>`;

    await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${env.RESEND_API_KEY || RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: 'Gibilan <notificari@c-design.ro>',
        to: [env.NOTIFY_EMAIL || NOTIFY_EMAIL],
        subject: `🤖 Gibilan — Agenda ta pentru ${ziuaCapital}`,
        html,
      }),
    });
  } catch (e) {
    console.error('sendGibilanMorningEmail error:', e);
  }
}

async function checkCrmDeadlines(env) {
  const raw = await env.PROGRAMARI.get('__crm__');
  const entries = raw ? JSON.parse(raw) : [];
  const today = new Date();
  const target = new Date(today);
  target.setDate(today.getDate() + 3);
  const targetDate = target.toISOString().split('T')[0];
  const due = entries.filter(e =>
    e.termen === targetDate &&
    e.status !== 'finalizat' &&
    e.status !== 'anulat'
  );
  for (const e of due) {
    await sendDeadlineNotification(e, env);
  }
}

const ALLOWED_ORIGINS = ['https://www.c-design.ro', 'https://c-design.ro'];

function getCors(request) {
  const origin = request ? request.headers.get('Origin') : null;
  const allowed = origin && ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];
  return {
    'Access-Control-Allow-Origin': allowed,
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Vary': 'Origin',
  };
}

const SEC_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'X-XSS-Protection': '1; mode=block',
  'Content-Security-Policy': "default-src 'self'; script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://connect.facebook.net https://fonts.googleapis.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://fonts.gstatic.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https:; connect-src 'self' https://api.resend.com https://www.google-analytics.com;",
};

function json(data, status = 200, req) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...getCors(req), 'Content-Type': 'application/json' },
  });
}

// Scanează conținutul dinamic din KV (setări site, layout-uri, blog) și
// returnează { filename: [locații] } pentru fiecare imagine /media/ referențiată.
async function collectMediaUsage(env, pages) {
  const usage = {};
  const scan = (str, loc) => {
    if (!str || typeof str !== 'string') return;
    const re = /\/media\/([A-Za-z0-9._-]+)/g;
    let m;
    while ((m = re.exec(str))) {
      const list = usage[m[1]] || (usage[m[1]] = []);
      if (!list.includes(loc)) list.push(loc);
    }
  };
  try {
    const raw = await env.PROGRAMARI.get('__site_settings__');
    scan(raw, 'Setări site (hero / bannere)');
  } catch {}
  for (const page of pages) {
    try {
      const raw = await env.PROGRAMARI.get('__layout__' + page);
      scan(raw, 'Blocuri custom: ' + page);
    } catch {}
  }
  try {
    const raw = await env.PROGRAMARI.get('__blog__');
    if (raw) {
      const posts = JSON.parse(raw);
      for (const p of posts) scan(JSON.stringify(p), 'Blog: ' + (p.title || p.slug || p.id));
    }
  } catch {}
  return usage;
}

// ── CONȚINUT EDITABIL (rubrici marcate cu data-edit) ─────────
// Paginile publice ale căror texte pot fi editate din admin (tab Conținut).
const CONTENT_PAGES = {
  'index': '/index.html',
  'servicii': '/servicii.html',
  'despre-noi': '/despre-noi.html',
  'contact': '/contact.html',
  'parteneri': '/parteneri.html',
  'partener-hosting': '/parteneri/hosting.html',
  'partener-print': '/parteneri/print.html',
  'pachet-startup': '/pachet-startup.html',
  'abonament-lunar': '/abonament-lunar.html',
  'web-design-bucuresti': '/web-design-bucuresti.html',
  'web-design-cluj': '/web-design-cluj.html',
  'web-design-timisoara': '/web-design-timisoara.html',
  'web-design-brasov': '/web-design-brasov.html',
  'web-design-iasi': '/web-design-iasi.html',
  'web-design-constanta': '/web-design-constanta.html',
  'web-design-sibiu': '/web-design-sibiu.html',
  'web-design-auto': '/web-design-auto.html',
  'web-design-restaurante': '/web-design-restaurante.html',
  'web-design-afaceri-mici': '/web-design-afaceri-mici.html',
};

// Înlocuiește conținutul elementelor cu data-edit="cheie" cu textul salvat.
// Pentru ul/ol, fiecare linie devine un <li>.
function applyContentOverrides(html, overrides) {
  for (const key of Object.keys(overrides)) {
    const val = overrides[key];
    if (!val || typeof val !== 'string') continue;
    const esc = val.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/\n/g,'<br>');
    const safeKey = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp('(<([a-zA-Z0-9]+)\\b[^>]*\\bdata-edit="' + safeKey + '"[^>]*>)[\\s\\S]*?(</\\2>)');
    html = html.replace(re, (mm, open, tag, close) => {
      let content = esc;
      if (/^(ul|ol)$/i.test(tag)) {
        content = esc.split('<br>').map(s => s.trim()).filter(Boolean).map(s => '<li>' + s + '</li>').join('');
      }
      return open + content + close;
    });
  }
  return html;
}

// Extrage rubricile editabile dintr-o pagină: cheie + textul implicit.
function extractContentFields(html) {
  const fields = [];
  const re = /<([a-zA-Z0-9]+)\b[^>]*\bdata-edit="([^"]+)"[^>]*>([\s\S]*?)<\/\1>/g;
  let m;
  while ((m = re.exec(html))) {
    let inner = m[3];
    if (/^(ul|ol)$/i.test(m[1])) inner = inner.replace(/<\/li>/gi, '\n');
    const def = inner.replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, ' ')
      .replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&nbsp;/g,' ')
      .split('\n').map(s => s.replace(/\s+/g,' ').trim()).filter(Boolean).join('\n').trim();
    fields.push({ key: m[2], default: def });
  }
  return fields;
}

// Servește o pagină statică aplicând textele editate din KV (dacă există).
async function serveContentPage(request, env, page) {
  const assetUrl = new URL(request.url);
  assetUrl.pathname = CONTENT_PAGES[page];
  let [resp, raw] = await Promise.all([
    env.ASSETS.fetch(new Request(assetUrl.toString(), request)),
    env.PROGRAMARI.get('__content__' + page).catch(() => null),
  ]);
  // ASSETS redirecționează „pagina.html" către „pagina"; urmăm redirectul intern,
  // altfel vizitatorul (și Google) ar fi trimiși pe alt URL decât cel canonic.
  if (resp.status >= 300 && resp.status < 400) {
    const loc = resp.headers.get('location');
    if (loc) {
      const again = await env.ASSETS.fetch(new Request(new URL(loc, assetUrl).toString(), request));
      if (again.status === 200) resp = again;
    }
  }
  // paginile servite de aici primesc mereu headerele de securitate
  const withSec = (r) => {
    const h = new Headers(r.headers);
    Object.entries(SEC_HEADERS).forEach(([k, v]) => h.set(k, v));
    return new Response(r.body, { status: r.status, headers: h });
  };
  if (!raw) return withSec(resp);
  let overrides;
  try { overrides = JSON.parse(raw); } catch { return withSec(resp); }
  if (!overrides || !Object.keys(overrides).length) return withSec(resp);
  const html = applyContentOverrides(await resp.text(), overrides);
  return new Response(html, {
    headers: { ...SEC_HEADERS, 'Content-Type': 'text/html;charset=utf-8', 'Cache-Control': 'no-cache, no-store, must-revalidate' }
  });
}

async function checkRateLimit(env, key, maxAttempts, windowSeconds) {
  try {
    const raw = await env.PROGRAMARI.get('__rl_' + key);
    const now = Date.now();
    const data = raw ? JSON.parse(raw) : { count: 0, start: now };
    if (now - data.start > windowSeconds * 1000) { data.count = 0; data.start = now; }
    data.count++;
    await env.PROGRAMARI.put('__rl_' + key, JSON.stringify(data), { expirationTtl: windowSeconds });
    return data.count <= maxAttempts;
  } catch { return true; }
}

const ADMIN_TOKEN = '';  // set via: wrangler secret put ADMIN_TOKEN
const ADMIN_USER  = '';  // set via: wrangler secret put ADMIN_USER
const RESEND_API_KEY = '';  // set via: wrangler secret put RESEND_API_KEY
const NOTIFY_EMAIL  = 'office@c-design.ro';

async function sendBookingNotification(booking, env) {
  const html = `
<!DOCTYPE html><html><head><meta charset="UTF-8"></head>
<body style="margin:0;padding:0;background:#f4f4f4;font-family:'Segoe UI',Arial,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f4;padding:32px 0;">
  <tr><td align="center">
    <table width="560" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,.08);">
      <tr><td style="background:#080b0e;padding:28px 32px;text-align:center;">
        <div style="font-family:'Segoe UI',Arial,sans-serif;font-size:1.4rem;font-weight:800;color:#fff;">
          <span style="color:#00c8b4;">C</span> Design
        </div>
        <div style="color:#9aa5b4;font-size:.85rem;margin-top:4px;">Programare nouă</div>
      </td></tr>
      <tr><td style="padding:32px;">
        <div style="background:#f0fffe;border-left:4px solid #00c8b4;border-radius:0 8px 8px 0;padding:16px 20px;margin-bottom:28px;">
          <div style="font-size:.8rem;color:#6a7585;text-transform:uppercase;letter-spacing:.06em;margin-bottom:4px;">Programare nouă primită</div>
          <div style="font-size:1.1rem;font-weight:700;color:#080b0e;">${booking.name}</div>
        </div>
        <table width="100%" cellpadding="0" cellspacing="0">
          <tr>
            <td width="50%" style="padding:0 8px 16px 0;vertical-align:top;">
              <div style="font-size:.75rem;color:#6a7585;text-transform:uppercase;letter-spacing:.06em;margin-bottom:4px;">Telefon</div>
              <div style="font-size:.95rem;color:#080b0e;font-weight:600;">${booking.phone}</div>
            </td>
            <td width="50%" style="padding:0 0 16px 8px;vertical-align:top;">
              <div style="font-size:.75rem;color:#6a7585;text-transform:uppercase;letter-spacing:.06em;margin-bottom:4px;">Email</div>
              <div style="font-size:.95rem;color:#080b0e;font-weight:600;">${booking.email}</div>
            </td>
          </tr>
          <tr>
            <td width="50%" style="padding:0 8px 16px 0;vertical-align:top;">
              <div style="font-size:.75rem;color:#6a7585;text-transform:uppercase;letter-spacing:.06em;margin-bottom:4px;">Data</div>
              <div style="font-size:.95rem;color:#080b0e;font-weight:600;">${booking.date}</div>
            </td>
            <td width="50%" style="padding:0 0 16px 8px;vertical-align:top;">
              <div style="font-size:.75rem;color:#6a7585;text-transform:uppercase;letter-spacing:.06em;margin-bottom:4px;">Ora</div>
              <div style="font-size:.95rem;color:#080b0e;font-weight:600;">${booking.time}</div>
            </td>
          </tr>
          <tr>
            <td colspan="2" style="padding:0 0 16px 0;">
              <div style="font-size:.75rem;color:#6a7585;text-transform:uppercase;letter-spacing:.06em;margin-bottom:4px;">Serviciu</div>
              <div style="font-size:.95rem;color:#080b0e;font-weight:600;">${booking.service}</div>
            </td>
          </tr>
          ${booking.message ? `<tr><td colspan="2" style="padding:0 0 16px 0;">
            <div style="font-size:.75rem;color:#6a7585;text-transform:uppercase;letter-spacing:.06em;margin-bottom:4px;">Mesaj</div>
            <div style="font-size:.95rem;color:#080b0e;line-height:1.5;">${booking.message}</div>
          </td></tr>` : ''}
        </table>
        <div style="text-align:center;margin-top:24px;">
          <a href="https://www.c-design.ro/programari.html" style="display:inline-block;background:#00c8b4;color:#080b0e;font-weight:700;font-size:.9rem;padding:12px 28px;border-radius:8px;text-decoration:none;">
            Vezi în admin panel →
          </a>
        </div>
      </td></tr>
      <tr><td style="background:#f9f9f9;padding:16px 32px;text-align:center;border-top:1px solid #eee;">
        <div style="font-size:.78rem;color:#9aa5b4;">c-design.ro · 0753 116 155 · office@c-design.ro</div>
      </td></tr>
    </table>
  </td></tr>
</table>
</body></html>`;

  try {
    await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${env.RESEND_API_KEY || RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: 'C Design <notificari@c-design.ro>',
        to: [env.NOTIFY_EMAIL || NOTIFY_EMAIL],
        subject: `📅 Programare nouă — ${booking.name} · ${booking.date} ${booking.time}`,
        html,
      }),
    });
  } catch {}

  // Confirmare catre client
  const confirmHtml = `
<!DOCTYPE html><html><head><meta charset="UTF-8"></head>
<body style="margin:0;padding:0;background:#f4f4f4;font-family:'Segoe UI',Arial,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f4;padding:32px 0;">
  <tr><td align="center">
    <table width="560" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,.08);">
      <tr><td style="background:#080b0e;padding:28px 32px;text-align:center;">
        <div style="font-family:'Segoe UI',Arial,sans-serif;font-size:1.4rem;font-weight:800;color:#fff;">
          <span style="color:#00c8b4;">C</span> Design
        </div>
        <div style="color:#9aa5b4;font-size:.85rem;margin-top:4px;">Confirmare programare</div>
      </td></tr>
      <tr><td style="padding:32px;">
        <p style="font-size:1rem;color:#080b0e;margin:0 0 20px;">Bună, <strong>${booking.name}</strong>,</p>
        <p style="font-size:.95rem;color:#444;line-height:1.6;margin:0 0 28px;">Programarea ta a fost primită cu succes. Te contactăm în cel mult <strong>2 ore</strong> pentru confirmare.</p>

        <div style="background:#f0fffe;border:1px solid #d0f5f2;border-radius:10px;padding:20px 24px;margin-bottom:28px;">
          <div style="font-size:.75rem;color:#6a7585;text-transform:uppercase;letter-spacing:.06em;margin-bottom:16px;">Detalii programare</div>
          <table width="100%" cellpadding="0" cellspacing="0">
            <tr>
              <td width="50%" style="padding:0 8px 12px 0;">
                <div style="font-size:.75rem;color:#6a7585;margin-bottom:3px;">Data</div>
                <div style="font-size:.95rem;color:#080b0e;font-weight:700;">${booking.date}</div>
              </td>
              <td width="50%" style="padding:0 0 12px 8px;">
                <div style="font-size:.75rem;color:#6a7585;margin-bottom:3px;">Ora</div>
                <div style="font-size:.95rem;color:#080b0e;font-weight:700;">${booking.time}</div>
              </td>
            </tr>
            <tr>
              <td colspan="2">
                <div style="font-size:.75rem;color:#6a7585;margin-bottom:3px;">Serviciu</div>
                <div style="font-size:.95rem;color:#080b0e;font-weight:700;">${booking.service}</div>
              </td>
            </tr>
          </table>
        </div>

        <p style="font-size:.9rem;color:#666;line-height:1.6;margin:0 0 24px;">Dacă ai întrebări sau vrei să modifici programarea, ne poți contacta oricând:</p>
        <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:28px;">
          <tr>
            <td style="padding:0 8px 0 0;">
              <a href="tel:+40753116155" style="display:block;text-align:center;background:#080b0e;color:#00c8b4;font-weight:600;font-size:.9rem;padding:12px;border-radius:8px;text-decoration:none;">📞 0753 116 155</a>
            </td>
            <td style="padding:0 0 0 8px;">
              <a href="https://wa.me/40753116155" style="display:block;text-align:center;background:#25d366;color:#fff;font-weight:600;font-size:.9rem;padding:12px;border-radius:8px;text-decoration:none;">💬 WhatsApp</a>
            </td>
          </tr>
        </table>
      </td></tr>
      <tr><td style="background:#f9f9f9;padding:16px 32px;text-align:center;border-top:1px solid #eee;">
        <div style="font-size:.78rem;color:#9aa5b4;">© ${new Date().getFullYear()} C Design · <a href="https://www.c-design.ro" style="color:#00c8b4;text-decoration:none;">c-design.ro</a></div>
      </td></tr>
    </table>
  </td></tr>
</table>
</body></html>`;

  try {
    await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${env.RESEND_API_KEY || RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: 'C Design <notificari@c-design.ro>',
        to: [booking.email],
        subject: `✅ Programare primită — ${booking.date}, ora ${booking.time}`,
        html: confirmHtml,
      }),
    });
  } catch {}
}

async function sendContactNotification(contact, env) {
  const html = `<!DOCTYPE html><html><head><meta charset="UTF-8"></head>
<body style="margin:0;padding:0;background:#f4f4f4;font-family:'Segoe UI',Arial,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f4;padding:32px 0;">
  <tr><td align="center">
    <table width="560" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,.08);">
      <tr><td style="background:#080b0e;padding:28px 32px;text-align:center;">
        <div style="font-family:'Segoe UI',Arial,sans-serif;font-size:1.4rem;font-weight:800;color:#fff;"><span style="color:#00c8b4;">C</span> Design</div>
        <div style="color:#9aa5b4;font-size:.85rem;margin-top:4px;">Mesaj nou prin formularul de contact</div>
      </td></tr>
      <tr><td style="padding:32px;">
        <div style="background:#f0fffe;border-left:4px solid #00c8b4;border-radius:0 8px 8px 0;padding:16px 20px;margin-bottom:28px;">
          <div style="font-size:.8rem;color:#6a7585;text-transform:uppercase;letter-spacing:.06em;margin-bottom:4px;">De la</div>
          <div style="font-size:1.1rem;font-weight:700;color:#080b0e;">${contact.name}</div>
        </div>
        <table width="100%" cellpadding="0" cellspacing="0">
          <tr>
            <td width="50%" style="padding:0 8px 16px 0;vertical-align:top;">
              <div style="font-size:.75rem;color:#6a7585;text-transform:uppercase;letter-spacing:.06em;margin-bottom:4px;">Telefon</div>
              <div style="font-size:.95rem;color:#080b0e;font-weight:600;">${contact.phone}</div>
            </td>
            <td width="50%" style="padding:0 0 16px 8px;vertical-align:top;">
              <div style="font-size:.75rem;color:#6a7585;text-transform:uppercase;letter-spacing:.06em;margin-bottom:4px;">Email</div>
              <div style="font-size:.95rem;color:#080b0e;font-weight:600;">${contact.email}</div>
            </td>
          </tr>
          <tr>
            <td colspan="2" style="padding:0 0 16px 0;">
              <div style="font-size:.75rem;color:#6a7585;text-transform:uppercase;letter-spacing:.06em;margin-bottom:4px;">Serviciu</div>
              <div style="font-size:.95rem;color:#080b0e;font-weight:600;">${contact.service}</div>
            </td>
          </tr>
          <tr>
            <td colspan="2" style="padding:0 0 16px 0;">
              <div style="font-size:.75rem;color:#6a7585;text-transform:uppercase;letter-spacing:.06em;margin-bottom:4px;">Mesaj</div>
              <div style="font-size:.95rem;color:#080b0e;line-height:1.5;">${contact.message}</div>
            </td>
          </tr>
        </table>
      </td></tr>
      <tr><td style="background:#f9f9f9;padding:16px 32px;text-align:center;border-top:1px solid #eee;">
        <div style="font-size:.78rem;color:#9aa5b4;">c-design.ro · 0753 116 155 · office@c-design.ro</div>
      </td></tr>
    </table>
  </td></tr>
</table>
</body></html>`;

  try {
    await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${env.RESEND_API_KEY || RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: 'C Design <notificari@c-design.ro>',
        to: [env.NOTIFY_EMAIL || NOTIFY_EMAIL],
        subject: `✉️ Mesaj nou — ${contact.name} · ${contact.service}`,
        html,
      }),
    });
  } catch {}

  try {
    const confirmHtml = `<!DOCTYPE html><html><head><meta charset="UTF-8"></head>
<body style="margin:0;padding:0;background:#f4f4f4;font-family:'Segoe UI',Arial,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f4;padding:32px 0;">
  <tr><td align="center">
    <table width="560" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,.08);">
      <tr><td style="background:#080b0e;padding:28px 32px;text-align:center;">
        <div style="font-family:'Segoe UI',Arial,sans-serif;font-size:1.4rem;font-weight:800;color:#fff;"><span style="color:#00c8b4;">C</span> Design</div>
        <div style="color:#9aa5b4;font-size:.85rem;margin-top:4px;">Am primit mesajul tău</div>
      </td></tr>
      <tr><td style="padding:32px;">
        <p style="font-size:1rem;color:#080b0e;margin:0 0 20px;">Bună, <strong>${contact.name}</strong>,</p>
        <p style="font-size:.95rem;color:#444;line-height:1.6;margin:0 0 28px;">Mulțumim că ne-ai contactat! Am primit mesajul tău și îți răspundem în cel mult <strong>2 ore</strong>, în timpul programului de lucru (luni–vineri, 12:00–21:00).</p>
        <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:28px;">
          <tr>
            <td style="padding:0 8px 0 0;">
              <a href="tel:+40753116155" style="display:block;text-align:center;background:#080b0e;color:#00c8b4;font-weight:600;font-size:.9rem;padding:12px;border-radius:8px;text-decoration:none;">📞 0753 116 155</a>
            </td>
            <td style="padding:0 0 0 8px;">
              <a href="https://wa.me/40753116155" style="display:block;text-align:center;background:#25d366;color:#fff;font-weight:600;font-size:.9rem;padding:12px;border-radius:8px;text-decoration:none;">💬 WhatsApp</a>
            </td>
          </tr>
        </table>
      </td></tr>
      <tr><td style="background:#f9f9f9;padding:16px 32px;text-align:center;border-top:1px solid #eee;">
        <div style="font-size:.78rem;color:#9aa5b4;">© ${new Date().getFullYear()} C Design · <a href="https://www.c-design.ro" style="color:#00c8b4;text-decoration:none;">c-design.ro</a></div>
      </td></tr>
    </table>
  </td></tr>
</table>
</body></html>`;
    await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${env.RESEND_API_KEY || RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: 'C Design <notificari@c-design.ro>',
        to: [contact.email],
        subject: `✅ Am primit mesajul tău — C Design`,
        html: confirmHtml,
      }),
    });
  } catch {}
}

const DEFAULT_PROJECTS = [
  { id: 'expotigla', emoji: '🏠', tag: 'Magazin acoperișuri', cat: 'constructii', title: 'ExpoTigla — magazin online de acoperișuri', description: 'Magazin online pentru un furnizor de sisteme complete de acoperiș: țiglă metalică, tablă fălțuită, panouri sandwich, sisteme pluviale și accesorii. Catalog cu prețuri, configurator „Sistem complet”, cerere de ofertă și consultanță tehnică — tot ce îi trebuie clientului ca să ajungă rapid la o ofertă.', image: '/portofoliu/expotigla.jpg', link: 'https://expotigla.ro', detail: '/portofoliu/expotigla', order: 0 },
  { id: 'cosmin-tatulescu', emoji: '📷', tag: 'Fotografie', cat: 'foto', title: 'Cosmin Tătulescu — ședințe foto de Crăciun', description: 'Site de prezentare și rezervare pentru ședințele foto de Crăciun ale unui fotograf din Brașov. Explică pe scurt experiența, afișează prețurile pe perioade și arată în calendar câte locuri libere mai sunt în fiecare zi.', image: '/portofoliu/cosmin-tatulescu.jpg', link: 'https://cosmintatulescu.ro', detail: '/portofoliu/cosmin-tatulescu', order: 1 },
  { id: 'traditum', emoji: '🎂', tag: 'Cofetărie', cat: 'food', title: 'Traditum By Victoria — cofetărie artizanală', description: 'Site de prezentare pentru o cofetărie artizanală din Ilfov. Produsele sunt grupate pe categorii, iar site-ul pune în față galeria cu evenimente reale și cererea de ofertă pentru torturi și candy bar.', image: '/portofoliu/traditum.jpg', link: 'https://traditumbyvictoria.ro', detail: '/portofoliu/traditum', order: 2 },
  { id: 'mrdtf', emoji: '🖨️', tag: 'Print DTF', cat: 'print', title: 'Mr.DTF — print DTF la metru liniar', description: 'Site pentru un atelier de print DTF din București. Prețurile pe metru liniar sunt vizibile din primul ecran, un calculator arată câte modele încap pe un metru, iar comanda se trimite dintr-un formular rapid.', image: '/portofoliu/mrdtf.jpg', link: 'https://mrdtf.ro', detail: '/portofoliu/mrdtf', order: 3 },
  { id: 'comstore', emoji: '🛠️', tag: 'Acoperișuri', cat: 'constructii', title: 'ComStore — montaj și renovare de acoperișuri', description: 'Site de prezentare pentru o firmă de montaj și renovare de acoperișuri. Pune în față serviciile, proiectele realizate și brandurile partenere, iar fiecare secțiune duce spre o cerere de ofertă.', image: '/portofoliu/comstore.jpg', link: 'https://comstore-acoperisuri.ro', detail: '/portofoliu/comstore', order: 4 },
  { id: 'apg-garage', emoji: '🔧', tag: 'Service auto', cat: 'auto', title: 'APG Garage — service auto', description: 'Site pentru un service auto din Militari, București. Prezintă serviciile și prețurile orientative, iar clienții își pot face cont pentru a se programa online.', image: '/portofoliu/apg-garage.jpg', detail: '/portofoliu/apg-garage', order: 5 },
  { id: 'asociatia-roa', emoji: '🤝', tag: 'ONG', cat: 'ong', title: 'Asociația RO Administrația — ONG de educație și ocupare', description: 'Site de prezentare pentru un ONG care ajută tinerii și persoanele vulnerabile să se califice și să își găsească un loc de muncă. Explică cui se adresează asociația și ce oferă, apoi trimite spre proiecte, consiliere și joburi.', image: '/portofoliu/asociatia-roa.jpg', link: 'https://asociatia-roa.ro', detail: '/portofoliu/asociatia-roa', order: 6 },
  { id: 'wsd-tractari', emoji: '🛻', tag: 'Tractări auto', cat: 'auto', title: 'WSD Logistics — tractări auto non-stop', description: 'Landing page pentru o firmă de tractări auto care lucrează non-stop. Totul e construit în jurul unui singur gest: omul blocat pe drum trebuie să poată suna în câteva secunde.', image: '/portofoliu/wsd-tractari.jpg', link: 'https://wsdtractari.ro', detail: '/portofoliu/wsd-tractari', order: 7 },
];

// ── STUDII DE CAZ (pagina-profil a fiecărui proiect) ─────────
// Conținut complet pentru fiecare proiect: meta, descriere, secțiuni
// (imagine + text) și lista de funcționalități. Folosit de renderCaseStudy.
const PROJECT_CASE_STUDIES = {
  'expotigla': {
    title: 'ExpoTigla', subtitle: 'Magazin online pentru sisteme complete de acoperiș',
    tag: 'Magazin online', link: 'https://expotigla.ro', cover: '/portofoliu/expotigla/01-hero-pagina-principala.jpg',
    meta: [['Client', 'ExpoTigla'], ['Domeniu', 'Materiale pentru acoperișuri'], ['Tip proiect', 'Design & dezvoltare magazin online']],
    about: [
      'ExpoTigla vinde materiale pentru acoperișuri rezidențiale și industriale, plus servicii de consultanță, calcul de necesar și montaj. Scopul site-ului a fost să arate că firma nu vinde doar tablă, ci tot sistemul, și să ducă vizitatorul cât mai repede spre o ofertă sau o comandă.',
      'Am construit o identitate vizuală sobră, în tonuri de auriu și gri antracit, cu fotografii mari de acoperișuri și o structură ușor de parcurs, de la categorii la produse, apoi la cererea de ofertă.'
    ],
    sections: [
      ['/portofoliu/expotigla/01-hero-pagina-principala.jpg', 'Pagina principală', 'Primul ecran arată direct ce face firma: sisteme complete de acoperiș. Imagine mare, mesaj scurt și un singur buton principal. Sub hero, o bandă cu patru argumente: consultanță tehnică, calcul de necesar, transport asigurat și produse cu garanție.'],
      ['/portofoliu/expotigla/02-categorii-produse.jpg', 'Categorii de produse', 'Gama este împărțită în categorii vizuale (țiglă metalică, tablă fălțuită, panouri sandwich, sisteme pluviale, tinichigerie, ventilații, folii, șuruburi și altele). Fiecare card are fotografie, titlu și o descriere de un rând, ca vizitatorul să își găsească rapid categoria potrivită.'],
      ['/portofoliu/expotigla/03-produse-cele-mai-vandute.jpg', 'Cele mai vândute produse', 'Carusel cu produse populare: etichetă de variantă, categorie, preț afișat ca interval („de la…”) și două acțiuni clare: „Detalii” și „În coș”.'],
      ['/portofoliu/expotigla/04-montaj-si-consultanta.jpg', 'Montaj și consultanță', 'Secțiune dedicată serviciilor: consultanță gratuită, calcul de necesar, montaj la cerere și recomandări de finisaj. Două butoane duc spre pagina de servicii și spre configurator.'],
      ['/portofoliu/expotigla/05-sistem-complet-home.jpg', 'Sistem complet', 'O ilustrație cu acoperișul „desfăcut” în componente explică ideea de sistem complet și trimite spre configurator.'],
      ['/portofoliu/expotigla/06-pagina-sistem-complet.jpg', 'Pagina Sistem complet', 'Pagină separată pentru configurator, cu schema acoperișului strat cu strat și mesajul „1 proiect, 1 ofertă, 1 consultant”. Sub hero apar brandurile partenere și avantajele ofertei integrate.'],
      ['/portofoliu/expotigla/07-ce-include-sistemul.jpg', 'Ce include un sistem complet', 'Grilă cu 8 componente numerotate (învelitoare, tinichigerie, sistem pluvial, membrane, ventilație, fixare, transport, montaj), fiecare cu opțiunea de a fi inclusă în ofertă.'],
      ['/portofoliu/expotigla/08-garantii-si-recenzii.jpg', 'Garanții și recenzii', 'Patru carduri cu garanțiile firmei (calitate certificată, livrare în 24–72h, garanție până la 30 de ani, suport tehnic), urmate de un carusel cu recenzii Google.'],
      ['/portofoliu/expotigla/09-cta-oferta-si-footer.jpg', 'Cerere de ofertă și footer', 'Bandă aurie cu îndemn clar: trimiți dimensiunile acoperișului și primești o ofertă gratuită în cel mult 24 de ore. Footer-ul grupează produsele, paginile companiei, datele de contact, zonele deservite și linkurile ANPC/SOL.']
    ],
    features: ['Catalog de produse cu variante și prețuri cu TVA', 'Coș de cumpărături și cont de client', 'Configurator „Sistem complet” pentru cerere de ofertă', 'Formular de cerere de ofertă gratuită', 'Chat pe site pentru întrebări rapide', 'Căutare în catalog', 'Secțiune de ghiduri']
  },
  'cosmin-tatulescu': {
    title: 'Cosmin Tătulescu', subtitle: 'Site de prezentare și rezervări pentru ședințe foto de Crăciun',
    tag: 'Site cu rezervări', link: 'https://cosmintatulescu.ro', cover: '/portofoliu/cosmin-tatulescu/01-hero.jpg',
    meta: [['Client', 'Cosmin Tătulescu, fotograf de familie'], ['Locație', 'Sânpetru, Brașov'], ['Tip proiect', 'Site de prezentare cu rezervări']],
    about: [
      'Ședințele de Crăciun sunt un serviciu sezonier, cu o perioadă scurtă de rezervare și multe întrebări repetitive din partea părinților. Site-ul trebuia să răspundă la ele înainte să fie puse: ce primesc, cât costă, când e liber și unde e studioul.',
      'Am ales un design aerisit, cu fundal alb și crem, titluri serif elegante și accente discrete de roșu de Crăciun. Totul stă pe o singură pagină lungă, cu meniu fix, ca vizitatorul să poată sări direct la prețuri, calendar sau galerie. Site-ul are și o versiune în engleză.'
    ],
    sections: [
      ['/portofoliu/cosmin-tatulescu/01-hero.jpg', 'Primul ecran', 'O fotografie reală din decorul studioului, alături de titlul „Ședințe foto de Crăciun 2026 în Brașov” și un text cald despre atmosfera ședinței. Butonul principal duce direct la zilele libere.'],
      ['/portofoliu/cosmin-tatulescu/02-voi-asa-cum-sunteti.jpg', 'Mesajul principal', 'O secțiune scurtă care fixează tonul: fără zâmbete la comandă, doar familia așa cum este.'],
      ['/portofoliu/cosmin-tatulescu/03-ce-include.jpg', 'Ce include', 'Patru coloane cu cifre mari și ușor de citit: 45 de minute, 35–50 de fotografii, 3 decoruri și livrare în aproximativ o săptămână, în galerie online privată. Dedesubt, oferta de tablouri și canvasuri, prezentată ca un cadou pentru rude.'],
      ['/portofoliu/cosmin-tatulescu/04-preturi-pe-perioade.jpg', 'Prețuri pe perioade', 'Prețul crește cu cât te apropii de Crăciun, ceea ce încurajează rezervările din timp. Fiecare perioadă are o etichetă scurtă, unele cu umor.'],
      ['/portofoliu/cosmin-tatulescu/05-calendar-disponibilitate.jpg', 'Calendar de disponibilitate', 'Calendar împărțit pe perioadele de preț, cu numărul de locuri libere pentru fiecare zi. Două opțiuni clare: rezervă o ședință sau oferă o ședință cadou.'],
      ['/portofoliu/cosmin-tatulescu/06-galerie.jpg', 'Galerie', 'O selecție de fotografii din ședințele anterioare, cu link spre galeria completă.'],
      ['/portofoliu/cosmin-tatulescu/07-locatie.jpg', 'Locație', 'Adresa, reperul, programul și localitățile din apropiere. Harta Google se încarcă doar la cerere, iar vizitatorul este informat că Google primește astfel adresa lui IP.'],
      ['/portofoliu/cosmin-tatulescu/08-intrebari-frecvente.jpg', 'Întrebări frecvente', 'Nouă întrebări puse des de părinți (îmbrăcăminte, plată, anulare, livrarea pozelor, ședință cadou), grupate într-un acordeon compact.'],
      ['/portofoliu/cosmin-tatulescu/09-contact-si-final.jpg', 'Contact și final', 'Formular simplu cu acord pentru prelucrarea datelor, telefon, email și rețele sociale. Pagina se încheie cu un mesaj de sărbători și încă un buton spre zilele libere.']
    ],
    features: ['Calendar de rezervări cu locuri libere pe zi', 'Prețuri diferite în funcție de perioadă', 'Opțiune de ședință cadou', 'Versiune în română și engleză', 'Hartă Google încărcată doar cu acordul vizitatorului', 'FAQ în acordeon', 'Formular de contact cu acord GDPR']
  },
  'traditum': {
    title: 'Traditum By Victoria', subtitle: 'Site de prezentare pentru o cofetărie artizanală, cu cerere de ofertă',
    tag: 'Site de prezentare', link: 'https://traditumbyvictoria.ro', cover: '/portofoliu/traditum/01-hero.jpg',
    meta: [['Client', 'Traditum By Victoria'], ['Zonă', 'București și Ilfov'], ['Tip proiect', 'Site de prezentare cu cerere de ofertă']],
    about: [
      'Traditum By Victoria lucrează în principal la comandă: torturi personalizate, mese dulci pentru nunți și botezuri, cutii cadou. Majoritatea produselor nu au un preț fix, așa că site-ul nu e un magazin online. Rolul lui e să inspire încredere și să ducă vizitatorul spre o cerere de ofertă.',
      'Am mers pe o paletă caldă, crem și maro închis, cu accente aurii, și pe titluri serif care se potrivesc cu ideea de „gust de altădată”. Fotografiile cu produse ocupă cea mai mare parte din pagină, iar butonul „Solicită ofertă” apare permanent în meniu.'
    ],
    sections: [
      ['/portofoliu/traditum/01-hero.jpg', 'Primul ecran', 'Mesajul principal, „Deserturi artizanale, cu gustul de altădată”, însoțit de o scurtă descriere a ofertei și de două acțiuni: vezi produsele sau solicită o ofertă.'],
      ['/portofoliu/traditum/02-categorii-produse.jpg', 'Categorii de produse', 'Cinci categorii (torturi, candy bar, cutii cadou, taguri, mărțișoare), fiecare cu fotografie, descriere scurtă și preț sau eticheta „Preț la cerere”, pentru produsele care se calculează în funcție de eveniment.'],
      ['/portofoliu/traditum/03-despre-noi-si-cifre.jpg', 'Despre noi și cifre', 'O secțiune scurtă despre laborator și filozofia cofetăriei, cu patru avantaje (calitate, torturi personalizate, comenzi online, livrare la domiciliu). Sub ea, o bandă cu cifre: 10+ ani de experiență, 80+ rețete, 120+ sortimente, 2500+ clienți.'],
      ['/portofoliu/traditum/04-recenzii.jpg', 'Recenzii', 'Patru recenzii scurte de la clienți, cu link spre pagina cu toate recenziile.'],
      ['/portofoliu/traditum/05-cta-si-footer.jpg', 'Îndemn final și footer', 'Un bloc închis la culoare care invită la o ofertă personalizată pentru evenimente. Footer-ul conține adresa, telefonul, emailul, linkurile principale și paginile legale.'],
      ['/portofoliu/traditum/06-pagina-galerie.jpg', 'Pagina Galerie', 'Grilă de fotografii cu mese dulci și deserturi pregătite pentru evenimentele clienților. Vizitatorii văd rezultate reale, nu poze de stoc.'],
      ['/portofoliu/traditum/07-pagina-contact-oferta.jpg', 'Pagina Contact și ofertă', 'Formular de cerere de ofertă cu câmpuri pentru tipul evenimentului și detalii (dată, număr de porții, temă), alături de datele de contact, programul pe zile și un buton direct spre WhatsApp.']
    ],
    features: ['Catalog pe categorii, cu prețuri sau „preț la cerere”', 'Formular de cerere de ofertă adaptat pentru evenimente', 'Buton de contact rapid pe WhatsApp', 'Galerie foto cu lucrări reale', 'Pagină de recenzii', 'Program de lucru afișat pe zile', 'Întrebări frecvente pe pagina de contact']
  },
  'mrdtf': {
    title: 'Mr.DTF', subtitle: 'Site de prezentare cu formular de comandă pentru print DTF la metru liniar',
    tag: 'Site de prezentare', link: 'https://mrdtf.ro', cover: '/portofoliu/mrdtf/01-hero-si-preturi.jpg',
    meta: [['Client', 'Mr.DTF (Unilevel Network SRL)'], ['Locație', 'București'], ['Tip proiect', 'Site de prezentare cu formular de comandă']],
    about: [
      'Clienții Mr.DTF sunt în mare parte firme și creatori care personalizează textile. Ei vor să afle repede trei lucruri: cât costă, cât încape pe folie și cum trimit fișierul. Site-ul răspunde la toate trei pe o singură pagină, fără pași inutili.',
      'Identitatea pornește de la logo-ul colorat, în stil graffiti. Restul designului e curat și luminos, cu accente galbene pe butoanele de comandă și titluri mari, ușor de citit. Ca element de joc, am adăugat un tricou interactiv în hero: vizitatorul trage un print peste tricou și vede pe loc cum ar arăta.'
    ],
    sections: [
      ['/portofoliu/mrdtf/01-hero-si-preturi.jpg', 'Primul ecran și prețurile', 'Mesajul principal, „Printuri DTF de calitate”, scoate în față avantajul lățimii de 90 cm. Imediat dedesubt sunt cele cinci trepte de preț pe metru liniar, iar prețul scade pe măsură ce comanda crește. Treapta cea mai avantajoasă e evidențiată.'],
      ['/portofoliu/mrdtf/02-tricou-interactiv.jpg', 'Tricou interactiv', 'Vizitatorul alege unul dintre cele cinci printuri și îl trage peste tricou. Un element mic, care face pagina memorabilă și arată direct ce face produsul.'],
      ['/portofoliu/mrdtf/03-calculator-1-ml.jpg', 'Calculator „Ce încape pe 1 ml”', 'Alegi formatul (A5, A4, A3 sau pătrate de 5–20 cm) și vezi câte bucăți încap pe un metru de folie, plus prețul estimat pe bucată la primele și la ultimele trepte de preț. O schemă vizuală arată așezarea modelelor pe folie.'],
      ['/portofoliu/mrdtf/04-ce-facem-si-cum-functioneaza.jpg', 'Ce facem și cum funcționează', 'O grilă cu fotografii din atelier (folie, role, culori, imprimanta Epson) și un proces în patru pași: trimiți comanda, noi imprimăm, primești coletul, tu aplici.'],
      ['/portofoliu/mrdtf/05-blog-ridicare-footer.jpg', 'Blog, ridicare comenzi și footer', 'Două carduri: unul trimite spre blog (sfaturi de aplicare, pregătire fișiere, spălare), celălalt spre adresa de ridicare, cu hartă. Footer-ul conține contactul, programul, datele firmei și paginile legale.'],
      ['/portofoliu/mrdtf/06-formular-comanda.jpg', 'Formular de comandă', 'Fereastră cu tot ce trebuie pentru o comandă: date de contact, metri liniari, persoană fizică sau juridică, date de facturare, link spre grafică și detalii. Un mesaj explică pașii de după trimitere: confirmarea fișierului, factura și intrarea în print după plată.']
    ],
    features: ['Prețuri pe trepte de cantitate, afișate din primul ecran', 'Calculator de încadrare pe 1 metru liniar, pe formate', 'Tricou interactiv cu drag and drop', 'Formular de comandă cu date de facturare pentru PF și PJ', 'Butoane rapide de apel și contact', 'Integrare video TikTok', 'Blog cu sfaturi tehnice']
  },
  'comstore': {
    title: 'ComStore Acoperișuri', subtitle: 'Site de prezentare pentru o firmă de montaj și renovare de acoperișuri',
    tag: 'Site de prezentare', link: 'https://comstore-acoperisuri.ro', cover: '/portofoliu/comstore/01-hero.jpg',
    meta: [['Client', 'ComStore Construct SRL'], ['Domeniu', 'Montaj & renovare acoperișuri'], ['Tip proiect', 'Site de prezentare']],
    about: [
      'ComStore lucrează de la măsurătoare până la montajul final, inclusiv deviz și randare 3D a acoperișului. Clientul tipic își face casă sau își renovează acoperișul și vrea să știe dacă poate avea încredere în echipă. Site-ul răspunde la asta prin servicii explicate clar, proiecte reale, testimoniale și branduri cunoscute.',
      'Am folosit culorile logo-ului, galben și gri antracit, cu fotografii mari de acoperișuri. Butonul „Cere ofertă” apare permanent în meniu, iar telefonul și WhatsApp-ul sunt la un clic distanță.'
    ],
    sections: [
      ['/portofoliu/comstore/01-hero.jpg', 'Primul ecran', 'Slider pe toată lățimea ecranului, cu mesajul „Tot ce ai nevoie pentru acoperișul tău” și două acțiuni: cere o ofertă sau vezi produsele. Sub el, o bandă galbenă cu butoane pentru apel și pentru cererea de ofertă.'],
      ['/portofoliu/comstore/02-servicii.jpg', 'Serviciile noastre', 'Cinci servicii prezentate în carduri cu fotografie și o descriere scurtă: montaj, renovare, măsurători, creare deviz și randări 3D.'],
      ['/portofoliu/comstore/03-6-motive.jpg', '6 motive să ne alegi', 'Secțiune pe fundal închis, cu șase argumente numerotate: expertiză, renovări de calitate, măsurători precise, devize clare, respectarea termenelor și garanție.'],
      ['/portofoliu/comstore/04-proiecte-realizate.jpg', 'Proiecte realizate', 'Lucrări reale, fiecare cu numele materialului folosit (de exemplu tablă dublufalț Lindab), ca vizitatorul să vadă cum arată produsul montat.'],
      ['/portofoliu/comstore/05-testimoniale.jpg', 'Testimoniale', 'Șase recenzii scurte, cu prenume, inițiala numelui și localitate.'],
      ['/portofoliu/comstore/06-cta-parteneri-footer.jpg', 'Îndemn, parteneri și footer', 'O bandă galbenă cu îndemnul final spre ofertă, apoi logo-urile partenerilor (Lindab, Velux, Metigla, Wetterbest). Footer-ul conține datele firmei, contactul și meniul complet.']
    ],
    features: ['Slider în hero cu campanii (de exemplu, un voucher)', 'Cerere de ofertă prin formular', 'Buton WhatsApp și apel direct', 'Pagini separate pentru produse, proiecte, campanii și blog', 'Secțiune de parteneri']
  },
  'apg-garage': {
    title: 'APG Garage', subtitle: 'Site de prezentare cu cont de client și programări online pentru un service auto',
    tag: 'Site de prezentare', cover: '/portofoliu/apg-garage/01-hero.jpg',
    meta: [['Client', 'APG Garage'], ['Locație', 'Militari, Sector 6, București'], ['Tip proiect', 'Site de prezentare cu programări online']],
    about: [
      'La un service auto, oamenii vor să afle repede trei lucruri: ce reparații se fac, cam cât costă și când pot veni. Site-ul răspunde la toate trei. Are o listă de prețuri orientative pe categorii și un sistem de programare online, ca clientul să nu mai stea la coadă.',
      'Am ales un design întunecat, aproape negru, cu fotografii dramatice din atelier și titluri condensate, cu majuscule. Atmosfera e una de garaj profesionist. Butonul „Programează-te acum” apare de două ori pe prima pagină, iar WhatsApp-ul e disponibil permanent.'
    ],
    sections: [
      ['/portofoliu/apg-garage/01-hero.jpg', 'Primul ecran', 'Fotografie pe tot ecranul, cu un mecanic la lucru, numele service-ului scris mare și două acțiuni: programare online și prețuri.'],
      ['/portofoliu/apg-garage/02-servicii-si-cifre.jpg', 'Servicii și cifre', 'Patru servicii principale în carduri simple (revizie completă, diagnoză computerizată, sistem de frânare, suspensie și direcție), cu link spre lista completă. Sub ele, trei cifre: 10+ ani de experiență, 500+ clienți, 100% transparență.'],
      ['/portofoliu/apg-garage/03-recenzii.jpg', 'Recenzii', 'Secțiune pentru părerile clienților, cu stele și citat.'],
      ['/portofoliu/apg-garage/04-cta-si-program.jpg', 'Îndemn și program de lucru', 'O a doua fotografie de atelier, cu îndemnul „Mașina ta, pe mâini bune”, urmată de programul de lucru afișat clar.'],
      ['/portofoliu/apg-garage/05-footer.jpg', 'Footer', 'Serviciile, zonele deservite și mărcile reparate, gândite și pentru căutările locale (service auto Militari, Sector 6), plus datele firmei și paginile legale.'],
      ['/portofoliu/apg-garage/06-pagina-preturi.jpg', 'Pagina Prețuri', 'Tarife orientative grupate pe categorii, de exemplu revizii sau frâne, cu mențiunea dacă piesele se plătesc separat. O notă explică faptul că prețul final se stabilește după diagnoză.']
    ],
    features: ['Cont de client și programare online', 'Listă de prețuri orientative pe categorii', 'Pagini separate pentru fiecare serviciu', 'Buton WhatsApp permanent', 'Texte de footer optimizate pentru căutări locale']
  },
  'asociatia-roa': {
    title: 'Asociația RO Administrația', subtitle: 'Site de prezentare pentru un ONG de educație și ocupare pe piața muncii',
    tag: 'Site de prezentare', link: 'https://asociatia-roa.ro', cover: '/portofoliu/asociatia-roa/01-hero-misiune.jpg',
    meta: [['Client', 'Asociația RO Administrația'], ['Domeniu', 'ONG – educație & ocupare'], ['Locație', 'București']],
    about: [
      'Asociația lucrează cu publicuri foarte diferite: tineri fără loc de muncă, adulți în reconversie, angajatori și instituții publice. Fiecare caută altceva pe site. Structura le dă tuturor o cale rapidă din primul ecran: proiecte europene, consiliere sau locuri de muncă.',
      'Am ales o paletă de albastru instituțional, care trimite la Uniunea Europeană și la finanțările europene, și titluri serif aerisite. Tonul e serios, dar accesibil.'
    ],
    sections: [
      ['/portofoliu/asociatia-roa/01-hero-misiune.jpg', 'Misiune și acces rapid', 'Misiunea asociației, afișată mare, urmată de trei carduri care împart vizitatorii după ce caută: proiecte europene, consiliere profesională și locuri de muncă.'],
      ['/portofoliu/asociatia-roa/02-despre-noi.jpg', 'Ce trebuie să știi despre noi', 'Trei coloane cu imagini care rezumă activitatea: programe finanțate din fonduri UE, consiliere personalizată și o comunitate deschisă.'],
      ['/portofoliu/asociatia-roa/03-cui-ne-adresam.jpg', 'Cui ne adresăm și ce oferim', 'Două liste clare: cine poate beneficia (tineri, persoane în căutarea unui loc de muncă, angajatori) și ce primește concret. Sub ele, o bandă cu îndemn spre contact.'],
      ['/portofoliu/asociatia-roa/04-ce-facem-concret.jpg', 'Ce facem concret', 'Șase carduri pe fundal albastru, fiecare cu iconiță, descriere și buton propriu: formare profesională, consiliere vocațională, mediere pe piața muncii, proiecte europene, parteneriate și recrutare de voluntari.'],
      ['/portofoliu/asociatia-roa/05-cifre-si-contact.jpg', 'Cifre și contact', 'Contoare animate cu rezultatele asociației (persoane consiliate, tineri calificați, localități rurale, parteneri), urmate de datele de contact și datele de înregistrare ale ONG-ului.']
    ],
    features: ['Acces rapid pentru trei tipuri de vizitatori', 'Secțiuni dedicate pentru joburi, proiecte, știri și FAQ', 'Contoare animate pentru rezultate', 'Pagină pentru echipă', 'Legături spre Facebook și LinkedIn']
  },
  'wsd-tractari': {
    title: 'WSD Logistics', subtitle: 'Landing page pentru o firmă de tractări auto non-stop',
    tag: 'Landing page', link: 'https://wsdtractari.ro', cover: '/portofoliu/wsd-tractari/01-hero.jpg',
    meta: [['Client', 'WSD Logistics'], ['Domeniu', 'Tractări auto & asistență rutieră'], ['Zonă', 'Toată România']],
    about: [
      'Cine intră pe un site de tractări e de obicei pe marginea drumului, pe telefon și stresat. Nu are timp să citească, vrea doar un număr de telefon și siguranța că vine cineva. Site-ul pune numărul în meniu, în bara galbenă, într-un buton fix pe ecran și în secțiunea finală. Lângă el sunt butoane rapide pentru WhatsApp și pentru trimiterea locației.',
      'Designul folosește negru și galben, culorile de avertizare din trafic, cu titluri mari și condensate, ușor de citit chiar și din mers. Fotografia din hero arată o mașină reală din flota firmei.'
    ],
    sections: [
      ['/portofoliu/wsd-tractari/01-hero.jpg', 'Primul ecran', 'Mesajul „Tractări auto oriunde, oricând”, cu butonul „Sună acum” în prim-plan și trei cifre-cheie: non-stop 24/7, timp mediu de sosire și numărul de orașe acoperite. În dreapta, o fotografie cu platforma firmei în acțiune.'],
      ['/portofoliu/wsd-tractari/02-banda-urgenta.jpg', 'Bandă de urgență', 'O bandă galbenă cu numărul de telefon afișat mare și un link pentru trimiterea locației.'],
      ['/portofoliu/wsd-tractari/03-servicii.jpg', 'Servicii', 'Șase servicii prezentate în grilă: autoturisme, dube și utilaje, SUV și 4x4, asistență pe autostradă, asistență rutieră și transport pe platformă.'],
      ['/portofoliu/wsd-tractari/04-de-ce-noi-si-acoperire.jpg', 'De ce noi și acoperire', 'Patru argumente (răspuns rapid, prețuri transparente, acoperire națională, firmă autorizată ARR) și lista orașelor deservite, prezentată sub formă de etichete galbene și gândită inclusiv pentru căutările locale.'],
      ['/portofoliu/wsd-tractari/05-recenzii-si-cta.jpg', 'Recenzii și îndemn final', 'Trei recenzii scurte, cu oraș, urmate de un bloc galben, „Ești blocat pe drum?”, cu un singur buton de apel.'],
      ['/portofoliu/wsd-tractari/06-footer.jpg', 'Footer', 'Serviciile, pagini pentru principalele orașe și contactul.']
    ],
    features: ['Buton de apel fix pe ecran, vizibil permanent', 'Butoane rapide pentru WhatsApp și trimiterea locației', 'Linkuri dedicate pentru orașe, pentru SEO local']
  }
};

// ── Date pentru versiunea în engleză (fișiere statice en/data/*.json) ──
const EN_DATA_CACHE = {};
async function loadEnData(env, request, name) {
  const hit = EN_DATA_CACHE[name];
  if (hit && Date.now() - hit.t < 300000) return hit.v;
  try {
    const u = new URL(request.url); u.pathname = '/en/data/' + name + '.json'; u.search = '';
    const r = await env.ASSETS.fetch(new Request(u.toString()));
    if (!r.ok) return null;
    const v = await r.json();
    EN_DATA_CACHE[name] = { t: Date.now(), v };
    return v;
  } catch { return null; }
}

// Tipul de dispozitiv și browserul, pe scurt (pentru evidența acordurilor de cookie-uri)
function consentDevice(ua) {
  const dev = /iPad|Tablet/i.test(ua) ? 'tabletă' : /Mobi|Android|iPhone/i.test(ua) ? 'mobil' : 'calculator';
  const br = /Edg\//.test(ua) ? 'Edge' : /OPR\//.test(ua) ? 'Opera' : /SamsungBrowser/.test(ua) ? 'Samsung' : /Firefox\//.test(ua) ? 'Firefox'
    : /Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : 'altul';
  return dev + ' · ' + br;
}
// ── Programări: verificarea orei alese (ora României) ──
async function bookingTakenTimes(env, date) {
  const raw = await env.PROGRAMARI.get('__index__');
  const index = raw ? JSON.parse(raw) : [];
  const out = [];
  for (const e of index) {
    if (!e || e.date !== date) continue;
    const r = await env.PROGRAMARI.get(e.id);
    const b = r ? JSON.parse(r) : null;
    if (b && b.status !== 'anulat' && b.time) out.push(String(b.time));
  }
  return out;
}
async function bookingSlotCheck(env, date, time, en) {
  const M = en ? {
    bad: 'Please choose a valid date and time.', past: 'That time has already passed. Please choose a later one.',
    day: 'We’re not available that day. Please choose a working day.', hours: 'Please choose a time within our working hours.',
    taken: 'That time has just been booked. Please choose another one.'
  } : {
    bad: 'Alege o dată și o oră valide.', past: 'Ora aleasă a trecut deja. Te rugăm să alegi o oră viitoare.',
    day: 'Ziua aleasă nu este disponibilă. Te rugăm să alegi o zi lucrătoare.', hours: 'Te rugăm să alegi o oră din programul de lucru.',
    taken: 'Ora aleasă tocmai a fost rezervată. Te rugăm să alegi altă oră.'
  };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) return M.bad;
  const now = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Bucharest', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date()).replace(',', '');
  if (date + ' ' + time <= now) return M.past;
  let cfg = { workingDays: [1, 2, 3, 4, 5], startTime:'12:00', endTime:'21:00', blockedDates: [] };
  try { const raw = await env.PROGRAMARI.get('__settings__'); if (raw) cfg = Object.assign(cfg, JSON.parse(raw)); } catch {}
  const dow = new Date(date + 'T12:00:00Z').getUTCDay();
  if (!(cfg.workingDays || []).includes(dow) || (cfg.blockedDates || []).includes(date)) return M.day;
  if (time < (cfg.startTime || '00:00') || time >= (cfg.endTime || '24:00')) return M.hours;
  if ((await bookingTakenTimes(env, date)).includes(time)) return M.taken;
  return '';
}

function renderCaseStudy(id, cs, lang) {
  const EN = lang === 'en';
  const T = EN ? {
    home: 'Home', portfolio: 'Portfolio', portfolioSuffix: ' | C Design portfolio',
    descSuffix: '. C Design case study: what we built, how it looks and what the website can do.',
    back: '← Portfolio', quote: 'Get a quote', live: 'See the live website ↗', similar: 'I want a similar website',
    about: 'About the <b>project</b>', features: 'What the <b>website</b> can do', ctaH: 'Want a website <b>like this</b>?',
    ctaP: 'We build you a clear, fast website designed to bring in customers — at a fixed price.', ctaBtn: 'Get a free quote', orTalk: 'Or talk to us directly:',
    homeUrl: '/en/', quoteUrl: '/en/request-a-quote', listUrl: '/en/portfolio', base: '/en/portfolio/', otherLang: 'RO', otherBase: '/portofoliu/'
  } : {
    home: 'Acasă', portfolio: 'Portofoliu', portfolioSuffix: ' | Portofoliu C Design',
    descSuffix: '. Studiu de caz C Design: ce am construit, cum arată și ce funcții are site-ul.',
    back: '← Portofoliu', quote: 'Cere ofertă', live: 'Vezi site-ul online ↗', similar: 'Vreau un site similar',
    about: 'Despre <b>proiect</b>', features: 'Ce poate face <b>site-ul</b>', ctaH: 'Vrei un site <b>ca acesta</b>?',
    ctaP: 'Îți construim un site clar și rapid, gândit pentru clienții tăi, la preț fix.', ctaBtn: 'Cere o ofertă gratuită', orTalk: 'Sau vorbește direct cu noi:',
    homeUrl: '/', quoteUrl: '/cere-oferta', listUrl: '/portofoliu', base: '/portofoliu/', otherLang: 'EN', otherBase: '/en/portfolio/'
  };
  const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const metaRows = cs.meta.map(m => `<div class="cs-meta-item"><span class="cs-meta-k">${esc(m[0])}</span><span class="cs-meta-v">${esc(m[1])}</span></div>`).join('');
  const about = cs.about.map(p => `<p>${esc(p)}</p>`).join('');
  const sections = cs.sections.map((s, i) => `
    <div class="cs-row${i % 2 ? ' rev' : ''}">
      <div class="cs-row-img"><img src="${esc(s[0])}" alt="${esc(s[1])}" loading="lazy"></div>
      <div class="cs-row-txt"><span class="cs-num">${String(i + 1).padStart(2, '0')}</span><h3>${esc(s[1])}</h3><p>${esc(s[2])}</p></div>
    </div>`).join('');
  const features = cs.features.map(f => `<li>${esc(f)}</li>`).join('');
  // SEO: titlu cu tipul proiectului, descriere completă și date structurate
  const pageUrl = 'https://www.c-design.ro' + T.base + encodeURIComponent(id);
  const roUrl = 'https://www.c-design.ro/portofoliu/' + encodeURIComponent(id);
  const enUrl = 'https://www.c-design.ro/en/portfolio/' + encodeURIComponent(id);
  const pageTitle = cs.title + (cs.tag ? ' — ' + cs.tag : '') + T.portfolioSuffix;
  const fullDesc = cs.subtitle + T.descSuffix;
  const pageDesc = fullDesc.length > 160 ? fullDesc.slice(0, 157).replace(/\s+\S*$/, '') + '…' : fullDesc;
  const ldJson = JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: T.home, item: 'https://www.c-design.ro' + T.homeUrl },
        { '@type': 'ListItem', position: 2, name: T.portfolio, item: 'https://www.c-design.ro' + T.listUrl },
        { '@type': 'ListItem', position: 3, name: cs.title, item: pageUrl },
      ] },
      { '@type': 'CreativeWork', name: cs.title, headline: cs.title + ' — ' + cs.subtitle, description: pageDesc, url: pageUrl,
        image: 'https://www.c-design.ro' + cs.cover, inLanguage: EN ? 'en' : 'ro', genre: cs.tag || 'Web design',
        creator: { '@type': 'Organization', name: 'C Design', url: 'https://www.c-design.ro' } },
    ],
  }).replace(/</g, '\\u003c');
  return `<!DOCTYPE html><html lang="${EN ? 'en' : 'ro'}"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(pageTitle)}</title>
<meta name="description" content="${esc(pageDesc)}">
<link rel="canonical" href="${pageUrl}">
<link rel="alternate" hreflang="ro" href="${roUrl}">
<link rel="alternate" hreflang="en" href="${enUrl}">
<link rel="alternate" hreflang="x-default" href="${roUrl}">
<meta name="robots" content="index, follow">
<meta property="og:title" content="${esc(pageTitle)}">
<meta property="og:description" content="${esc(pageDesc)}">
<meta property="og:image" content="https://www.c-design.ro${esc(cs.cover)}">
<meta property="og:url" content="${pageUrl}">
<meta property="og:site_name" content="C Design">
<meta property="og:type" content="article">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${ldJson}</script>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;600;700&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<style>
:root{--blue:#00AAAC;--blue-dk:#088d8f;--sky:#12BEC0;--ink:#1a2325;--body:#44555a;--line:#e3ebeb;--soft:#f4f8f8}
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:'Inter',sans-serif;color:var(--body);background:#fff;line-height:1.6;-webkit-font-smoothing:antialiased}
img{max-width:100%;display:block}
a{text-decoration:none;color:inherit}
h1,h2,h3{font-family:'Poppins',sans-serif;color:var(--ink);letter-spacing:-.02em;line-height:1.15}
.wrap{max-width:1100px;margin:0 auto;padding:0 24px}
.topbar{position:sticky;top:0;z-index:20;background:rgba(255,255,255,.92);backdrop-filter:blur(10px);border-bottom:1px solid var(--line)}
.topbar .wrap{display:flex;align-items:center;justify-content:space-between;height:66px}
.topbar .logo{font-family:'Poppins',sans-serif;font-weight:700;font-size:1.15rem;color:var(--ink)}
.topbar .logo b{color:var(--blue)}
.topbar nav{display:flex;align-items:center;gap:18px;font-weight:500;font-size:.92rem}
.topbar .back,.topbar .btn{white-space:nowrap}
@media(max-width:520px){.topbar .logo img{height:26px!important}.topbar nav{gap:10px;font-size:.84rem}.topbar .btn{padding:9px 14px;font-size:.84rem}}
@media(max-width:360px){.topbar nav .back:first-child{display:none}}
.btn{display:inline-block;font-family:'Poppins',sans-serif;font-weight:600;border-radius:999px;padding:11px 22px;transition:.2s;font-size:.92rem}
.btn-p{background:var(--blue);color:#fff}.btn-p:hover{background:var(--blue-dk)}
.btn-o{border:1.5px solid var(--line);color:var(--ink)}.btn-o:hover{border-color:var(--blue);color:var(--blue)}
.back{color:var(--body);font-weight:500}.back:hover{color:var(--blue)}
.hero{padding:64px 0 40px;background:linear-gradient(180deg,var(--soft),#fff)}
.hero .tag{display:inline-block;font-size:.74rem;font-weight:600;letter-spacing:.05em;text-transform:uppercase;color:var(--blue);background:rgba(0,170,172,.1);padding:5px 13px;border-radius:999px;margin-bottom:18px}
.hero h1{font-weight:300;font-size:clamp(2.1rem,5vw,3.4rem)}
.hero h1 b{font-weight:700}
.hero .lead{margin:16px 0 0;font-size:1.12rem;max-width:720px}
.hero-actions{display:flex;flex-wrap:wrap;gap:12px;margin-top:26px}
.cs-meta{display:flex;flex-wrap:wrap;gap:28px;margin-top:30px;padding-top:26px;border-top:1px solid var(--line)}
.cs-meta-item{display:flex;flex-direction:column;gap:3px}
.cs-meta-k{font-size:.74rem;text-transform:uppercase;letter-spacing:.04em;color:var(--blue);font-weight:600}
.cs-meta-v{font-weight:500;color:var(--ink)}
.cover{margin:36px 0}
.cover img{width:100%;border-radius:18px;border:1px solid var(--line);box-shadow:0 30px 60px -30px rgba(20,40,60,.3)}
.about{padding:40px 0}
.about h2{font-weight:300;font-size:clamp(1.6rem,3vw,2.2rem);margin-bottom:18px}
.about h2 b{font-weight:700}
.about p{margin-bottom:14px;font-size:1.05rem;max-width:780px}
.sections{padding:20px 0 40px}
.cs-row{display:grid;grid-template-columns:1.1fr .9fr;gap:40px;align-items:center;padding:34px 0;border-top:1px solid var(--line)}
.cs-row.rev .cs-row-img{order:2}
.cs-row-img img{width:100%;border-radius:14px;border:1px solid var(--line);box-shadow:0 18px 40px -24px rgba(20,40,60,.35)}
.cs-num{font-family:'Poppins',sans-serif;font-weight:700;color:var(--sky);font-size:.9rem}
.cs-row-txt h3{font-size:1.4rem;margin:6px 0 10px}
.feat{background:var(--soft);padding:56px 0}
.feat h2{font-weight:300;font-size:clamp(1.6rem,3vw,2.2rem);margin-bottom:26px;text-align:center}
.feat h2 b{font-weight:700}
.feat ul{list-style:none;max-width:860px;margin:0 auto;display:grid;grid-template-columns:1fr 1fr;gap:14px}
.feat li{position:relative;background:#fff;border:1px solid var(--line);border-radius:12px;padding:16px 18px 16px 48px;font-weight:500;color:var(--ink)}
.feat li::before{content:'✓';position:absolute;left:16px;top:50%;transform:translateY(-50%);width:22px;height:22px;background:var(--blue);color:#fff;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:.8rem;margin-top:0}
.cta{text-align:center;padding:72px 24px;background:var(--ink);color:#fff}
.cta h2{color:#fff;font-weight:300;font-size:clamp(1.7rem,3.4vw,2.5rem)}
.cta h2 b{font-weight:700}
.cta p{margin:14px auto 26px;max-width:540px;color:#c7d3d3}
.cta-contact{margin-top:22px;color:#c7d3d3;font-size:.95rem;line-height:1.8}
.cta-contact a{color:#fff;font-weight:600;text-decoration:underline;text-underline-offset:3px}
.foot{padding:30px 24px;text-align:center;font-size:.88rem;color:var(--body);border-top:1px solid var(--line)}
@media(max-width:780px){.cs-row{grid-template-columns:1fr;gap:20px}.cs-row.rev .cs-row-img{order:0}.feat ul{grid-template-columns:1fr}.topbar nav .btn-o{display:none}}
</style>
<script>
window.dataLayer=window.dataLayer||[];window.gtag=window.gtag||function(){dataLayer.push(arguments);};
gtag('js',new Date());gtag('config','G-K3VR7JC1QW');
!function(f){if(f.fbq)return;var n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[]}(window);
fbq('init','893560673744618');fbq('track','PageView');
(function(){var d=false;function L(){if(d)return;d=true;
var a=document.createElement('script');a.src='https://www.googletagmanager.com/gtag/js?id=G-K3VR7JC1QW';a.async=true;document.head.appendChild(a);
var b=document.createElement('script');b.src='https://connect.facebook.net/en_US/fbevents.js';b.async=true;document.head.appendChild(b);}
try{if(localStorage.getItem('cd_consent_logged')&&(localStorage.getItem('cdCookieConsent')==='granted'||localStorage.getItem('cd_cookie_consent')==='granted'))L();}catch(e){}
window.addEventListener('cookie-consent-granted',L);})();
<\/script>
<script src="/analytics.js" defer><\/script>
<script src="/contact-rapid.js" defer><\/script>
</head><body>
<header class="topbar"><div class="wrap">
  <a href="${T.homeUrl}" class="logo" aria-label="C Design"><img src="/logo-c-design.webp" alt="C Design" width="152" height="44" style="height:34px;width:auto;display:block"></a>
  <nav><a href="${T.listUrl}" class="back">${T.back}</a><a href="${T.otherBase}${encodeURIComponent(id)}" class="back" hreflang="${EN ? 'ro' : 'en'}" lang="${EN ? 'ro' : 'en'}" aria-label="${EN ? 'Versiunea în română' : 'English version'}">${T.otherLang}</a><a href="${T.quoteUrl}" class="btn btn-p">${T.quote}</a></nav>
</div></header>
<section class="hero"><div class="wrap">
  <span class="tag">${esc(cs.tag)}</span>
  <h1>${esc(cs.title)}</h1>
  <p class="lead">${esc(cs.subtitle)}.</p>
  <div class="hero-actions">
    ${cs.link ? `<a href="${esc(cs.link)}" target="_blank" rel="noopener" class="btn btn-p">${T.live}</a>` : ''}
    <a href="${T.quoteUrl}" class="btn ${cs.link ? 'btn-o' : 'btn-p'}">${T.similar}</a>
  </div>
  <div class="cs-meta">${metaRows}</div>
</div></section>
<div class="wrap"><div class="cover"><img src="${esc(cs.cover)}" alt="${esc(cs.title)}"></div></div>
<section class="about"><div class="wrap"><h2>${T.about}</h2>${about}</div></section>
<section class="sections"><div class="wrap">${sections}</div></section>
<section class="feat"><div class="wrap"><h2>${T.features}</h2><ul>${features}</ul></div></section>
<section class="cta">
  <h2>${T.ctaH}</h2>
  <p>${T.ctaP}</p>
  <a href="${T.quoteUrl}" class="btn btn-p">${T.ctaBtn}</a>
  <div class="cta-contact">${T.orTalk} <a href="tel:+40753116155">0753 116 155</a> · <a href="mailto:office@c-design.ro">office@c-design.ro</a> · <a href="https://wa.me/40753116155" target="_blank" rel="noopener noreferrer">WhatsApp</a></div>
</section>
<footer class="foot">© C Design · <a href="${T.homeUrl}" style="color:var(--blue)">c-design.ro</a>${cs.link ? ` · <a href="${esc(cs.link)}" target="_blank" rel="noopener" style="color:var(--blue)">${esc(cs.link.replace(/^https?:\/\//, ''))}</a>` : ''}</footer>
<script src="/company-info.js" defer></script>
<script src="/sarbatori.js" defer></script>
</body></html>`;
}

// ── ANAF: date publice despre o firmă, după CUI ──────────────────
// Serviciul public ANAF „PlatitorTvaRest" v9 (fără cheie). Răspunsul este
// redus la câmpurile folosite în fișa clientului și păstrat 24h în KV, ca
// să nu interogăm ANAF de mai multe ori pentru aceeași firmă.
const ANAF_TVA_URL = 'https://webservicesp.anaf.ro/api/PlatitorTvaRest/v9/tva';
function anafText(v) {
  // ANAF folosește ş/ţ cu sedilă; le trecem la ș/ț (cu virgulă), forma corectă în română
  return String(v == null ? '' : v).replace(/ş/g, 'ș').replace(/Ş/g, 'Ș').replace(/ţ/g, 'ț').replace(/Ţ/g, 'Ț').replace(/\s+/g, ' ').trim();
}
function anafTitle(v) {
  return anafText(v).toLowerCase().replace(/(^|[\s\-.(/])(\p{L})/gu, (m, p, c) => p + c.toUpperCase());
}
// Interogare ANAF pentru un CUI, cu rezultatul păstrat 24h în KV.
// Întoarce { firm } sau { error, status } — nu aruncă erori.
async function anafLookupCached(env, cuiRaw) {
  const cui = String(cuiRaw || '').toUpperCase().replace(/^RO/, '').replace(/\s+/g, '');
  if (!/^\d{2,10}$/.test(cui)) return { error: 'CUI invalid: trebuie să conțină între 2 și 10 cifre.', status: 400 };
  const cacheKey = '__anaf_' + cui;
  try { const cached = await env.PROGRAMARI.get(cacheKey); if (cached) return { firm: { ...JSON.parse(cached), cached: true } }; } catch {}
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 10000);
    const res = await fetch(ANAF_TVA_URL, {
      method: 'POST', signal: ctrl.signal,
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify([{ cui: Number(cui), data: new Date().toISOString().slice(0, 10) }]),
    });
    clearTimeout(timer);
    // Pentru un CUI inexistent ANAF răspunde cu 404 și {"found":[],"notFound":[...]}
    const data = await res.json().catch(() => null);
    if (res.status === 404 && data && Array.isArray(data.notFound) && data.notFound.length) return { error: 'ANAF nu are nicio firmă cu acest CUI.', status: 404, notFound: true };
    if (!res.ok) return { error: 'ANAF nu a răspuns (cod ' + res.status + '). Încearcă din nou mai târziu.', status: 502 };
    if (!data || !Array.isArray(data.found)) return { error: 'Răspuns neașteptat de la ANAF.', status: 502 };
    if (!data.found.length) return { error: 'ANAF nu are nicio firmă cu acest CUI.', status: 404, notFound: true };
    const firm = anafParse(data.found[0]);
    try { await env.PROGRAMARI.put(cacheKey, JSON.stringify(firm), { expirationTtl: 86400 }); } catch {}
    return { firm };
  } catch (e) {
    return { error: e && e.name === 'AbortError' ? 'ANAF nu a răspuns la timp. Încearcă din nou.' : 'Nu am putut contacta ANAF.', status: 502 };
  }
}
// Sediul firmei: cel salvat în Setări, altfel cel din registrul ANAF (după CUI). Gol dacă ANAF nu răspunde.
async function companySediu(env, t) {
  const saved = String((t && t.prestAdresa) || '').trim();
  if (saved) return saved;
  const r = await anafLookupCached(env, (t && t.prestCui) || COMPANY_DEFAULTS.cui);
  if (!r.firm) return '';
  return [r.firm.adresa, r.firm.oras, r.firm.judet ? 'jud. ' + r.firm.judet : ''].filter(Boolean).join(', ');
}

function anafParse(item) {
  const g = item.date_generale || {}, sed = item.adresa_sediu_social || {}, fisc = item.adresa_domiciliu_fiscal || {};
  const tva = !!(item.inregistrare_scop_Tva && item.inregistrare_scop_Tva.scpTVA);
  const street = [anafText(sed.sdenumire_Strada), sed.snumar_Strada ? 'nr. ' + anafText(sed.snumar_Strada) : '', anafText(sed.sdetalii_Adresa)].filter(Boolean).join(', ');
  const useSed = !!(sed.sdenumire_Localitate || sed.sdenumire_Strada);
  const stare = anafText(g.stare_inregistrare);
  const inactiv = !!(item.stare_inactiv && item.stare_inactiv.statusInactivi);
  const radiat = /^RADIER/i.test(stare);
  return {
    cui: (tva ? 'RO' : '') + String(g.cui || ''),
    name: anafText(g.denumire),
    regCom: anafText(g.nrRegCom).toUpperCase(),
    tva,
    adresa: useSed ? street : anafText(g.adresa),
    oras: useSed ? anafTitle(sed.sdenumire_Localitate) : '',
    judet: useSed ? anafTitle(sed.sdenumire_Judet) : '',
    codPostal: anafText(sed.scod_Postal || g.codPostal),
    adresaFiscala: anafText(g.adresa),
    telefon: anafText(g.telefon),
    iban: anafText(g.iban).toUpperCase().replace(/\s+/g, ''),
    caen: anafText(g.cod_CAEN),
    formaJuridica: anafText(g.forma_juridica),
    stare, inactiv, radiat,
    eFactura: !!g.statusRO_e_Factura,
    dataInterogare: anafText(g.data),
  };
}

// Datele legale ale firmei, conform registrului ANAF (verificat 18.11.2026).
// Datele salvate în Setări → Template contract au prioritate față de acestea.
const COMPANY_LEGAL_NAME = 'C DESIGN AND IT SOLUTIONS S.R.L.';
const COMPANY_DEFAULTS = {
  cui: '49110499',            // neplătitor de TVA → fără prefixul RO
  regcom: 'J23/7575/2023',
  // Sediul NU este scris în cod (repo public): se citește din registrul ANAF după CUI,
  // doar pentru oferte, contracte și admin — vezi companySediu().
};

// Corectura de limbă pentru catalogul de servicii deja salvat: se înlocuiesc doar
// textele identice cu cele inițiale, deci ce a fost modificat din admin rămâne neatins.
// [id, nume vechi, nume nou, descriere veche, descriere nouă]
const SVC_TEXT_FIXES = [
  ['svc_d01', 'Site de Prezentare', 'Site de prezentare', '5 pagini, design responsiv, CMS, Google Analytics, SEO de bază', '5 pagini, design responsiv, CMS, Google Analytics și SEO de bază'],
  ['svc_d02', 'Site de Prezentare Premium', 'Site de prezentare premium', '10+ pagini, design custom, blog, multilingv, integrări API', 'Peste 10 pagini, design personalizat, blog, mai multe limbi, integrări API'],
  ['svc_d03', 'Magazin Online (eCommerce)', 'Magazin online (e-commerce)', 'WooCommerce / Shopify, catalog produse, plăți online, livrare', 'WooCommerce sau Shopify, catalog de produse, plăți online, livrare'],
  ['svc_d04', 'Landing Page', 'Landing page', 'Pagină de conversie optimizată, A/B testing, integrare formulare', 'Pagină optimizată pentru conversii, teste A/B, formulare integrate'],
  ['svc_d05', 'Redesign Site Existent', 'Redesign pentru site-ul existent', 'Redesign complet cu păstrarea conținutului, migrare date, SEO redirect', 'Redesign complet, cu păstrarea conținutului, migrarea datelor și redirecționări SEO'],
  ['svc_d06', 'Audit SEO Complet', 'Audit SEO complet', 'Analiză tehnică, cuvinte cheie, concurență, raport cu recomandări', 'Analiză tehnică, cuvinte-cheie, concurență și raport cu recomandări'],
  ['svc_d07', 'SEO Lunar (Ongoing)', 'SEO lunar', 'Optimizare continuă, content, link building, raport lunar, 15-25 keywords', 'Optimizare continuă, conținut, link building, raport lunar, 15–25 de cuvinte-cheie'],
  ['svc_d08', 'SEO Local (Google Maps)', 'SEO local (Google Maps)', 'Optimizare Google Business Profile, local citations, recenzii', 'Optimizarea profilului Google Business, listări în directoare locale, recenzii'],
  ['svc_d09', 'Management Google Ads', 'Administrare Google Ads', 'Setup + optimizare campanii Search/Display/Shopping, raport lunar', 'Configurarea și optimizarea campaniilor Search, Display și Shopping, raport lunar'],
  ['svc_d10', 'Management Meta Ads', 'Administrare Meta Ads', 'Campanii Facebook & Instagram, A/B testing, retargeting, raport lunar', 'Campanii pe Facebook și Instagram, teste A/B, retargeting, raport lunar'],
  ['svc_d11', 'Administrare Social Media', 'Administrare social media', '12 postări/lună, copywriting, grafică branded, monitorizare comunitate', '12 postări pe lună, texte, grafică personalizată, monitorizarea comunității'],
  ['svc_d12', 'Email Marketing / Newsletter', 'Email marketing și newsletter', 'Design template, segmentare listă, trimitere campanii, raport deschideri', 'Design de șablon, segmentarea listei, trimiterea campaniilor, raport de deschideri'],
  ['svc_d13', 'Mentenanță Site Bază', 'Mentenanță site – nivel de bază', 'Actualizări CMS & plugin-uri, backup lunar, monitoring uptime, 1h suport', 'Actualizări CMS și plugin-uri, backup lunar, monitorizarea funcționării, o oră de suport'],
  ['svc_d14', 'Mentenanță Site Avansat', 'Mentenanță site – nivel avansat', 'Actualizări, backup săptămânal, securitate, 4h modificări/lună, raport', 'Actualizări, backup săptămânal, securitate, 4 ore de modificări pe lună, raport'],
  ['svc_d15', 'Logo Design', 'Design de logo', '3 variante de concept, fișiere vectoriale finale (AI, SVG, PNG, PDF)', '3 variante de concept, fișiere finale (AI, SVG, PNG, PDF)'],
  ['svc_d16', 'Identitate Vizuală Completă', 'Identitate vizuală completă', 'Logo + paletă culori + fonturi + business card + antet + ghid brand', 'Logo, paletă de culori, fonturi, carte de vizită, antet și ghid de brand'],
  ['svc_d17', 'Integrare Google Search Console', 'Integrare Google Search Console', 'Verificare proprietate, sitemap XML, conectare Google Analytics, raport erori indexare', 'Verificarea proprietății, sitemap XML, conectarea cu Google Analytics, raport cu erorile de indexare'],
  ['svc_promo', 'Pachet Promo — Ofertă de lansare', 'Pachet promo — ofertă de lansare', 'Site de prezentare (până la 5 pagini) + SEO, apare pe Google + Google Business Profile configurat + conturi Instagram și Facebook. Preț normal 750 EUR.', 'Site de prezentare (până la 5 pagini), optimizare SEO, profil Google Business configurat și conturi de Instagram și Facebook. Preț normal: 750 EUR.'],
];
function fixServiciiTexts(lista) {
  let changed = false;
  for (const [id, oldN, newN, oldD, newD] of SVC_TEXT_FIXES) {
    const svc = lista.find(x => x.id === id);
    if (!svc) continue;
    if (svc.nume === oldN && oldN !== newN) { svc.nume = newN; changed = true; }
    if (svc.descriere === oldD && oldD !== newD) { svc.descriere = newD; changed = true; }
  }
  return changed;
}

// Corectura de limbă pentru cele 4 articole de blog salvate în baza de date (noiembrie 2026).
// Se aplică o singură dată și doar articolelor neschimbate între timp (titlul vechi și
// conținutul identic, verificat prin SHA-256); un articol editat din admin rămâne neatins.
const BLOG_TEXT_FIXES = [{"slug": "web-design-de-calitate", "oldTitle": "Web Design de Calitate", "oldHash": "561498036433afb67f769df7a0440438991535b06d52248796e525c597c27968", "title": "Web design de calitate", "excerpt": "Alege un serviciu de web design care îți asigură o prezență online solidă. Află ce să urmărești ca să faci alegerea potrivită: în acest articol găsești sfaturi practice și exemple concrete pentru a alege cel mai bun serviciu de web design pentru afacerea ta.", "content": "<h1>Ce să cauți la un serviciu de web design</h1>\n  <p>Pentru orice afacere, o prezență online solidă a devenit astăzi indispensabilă. Un site bine conceput te ajută nu doar să atragi clienți noi, ci și să îți dezvolți brandul și să te diferențiezi de concurență. Dar, cu atâtea opțiuni disponibile, cum alegi cel mai bun serviciu de web design pentru nevoile tale? În acest articol trecem în revistă factorii-cheie de care trebuie să ții cont ca să faci o alegere în cunoștință de cauză.</p>\n\n  <h2>Experiență și portofoliu</h2>\n  <p>Când cauți un serviciu de web design, experiența și portofoliul sunt printre primele lucruri pe care ar trebui să le verifici. O echipă cu experiență îți va înțelege mai bine nevoile și va crea un site care să se potrivească perfect cu obiectivele afacerii tale. Un portofoliu variat și de calitate arată că echipa se poate adapta la proiecte și nevoi diverse.</p>\n\n  <h2>SEO și optimizare pentru motoarele de căutare</h2>\n  <p>Un site, oricât de frumos și de bine conceput ar fi, nu își atinge potențialul dacă nu este optimizat pentru motoarele de căutare. De aceea, serviciul de web design pe care îl alegi ar trebui să ofere și servicii de SEO. O echipă care înțelege importanța optimizării pentru motoarele de căutare îți poate ajuta site-ul să urce în topul rezultatelor, crescând astfel vizibilitatea și traficul.</p>\n\n  <h2>Conținut de calitate și strategie de conținut</h2>\n  <p>Conținutul este cel mai important element al site-ului tău. Trebuie să fie relevant, atractiv și să le ofere valoare vizitatorilor. Un serviciu de web design bun ar trebui să ofere și creare de conținut sau, cel puțin, să te ajute să construiești o strategie de conținut eficientă. Aici intră atât textele, cât și imaginile, videoclipurile și alte elemente media, îmbinate astfel încât să spună povestea brandului tău într-un mod atractiv și captivant.</p>\n\n  <h2>Servicii de întreținere și actualizare</h2>\n  <p>Un site nu este un proiect pe care îl termini o dată pentru totdeauna, ci mai degrabă un organism viu, care are nevoie de întreținere și actualizări regulate. Alege un serviciu de web design care oferă și întreținere, ca să te asiguri că site-ul tău rămâne securizat, actualizat și performant pe termen lung.</p>\n\n  <h2>Comunicare și suport</h2>\n  <p>Comunicarea eficientă este cheia succesului în orice proiect. Echipa de web design pe care o alegi ar trebui să ofere un suport excelent și să fie disponibilă oricând pentru a-ți răspunde la întrebări. O comunicare bună te ajută să înțelegi procesul de design și să contribui activ la crearea unui site care să îți reflecte perfect viziunea și obiectivele.</p>\n\n  <h2>Preț și valoare</h2>\n  <p>Când alegi un serviciu de web design, prețul este un factor important, dar nu ar trebui să fie singurul criteriu. În loc să cauți doar cea mai ieftină variantă, gândește-te la valoarea pe care o primești. Un site bine conceput și funcțional poate fi o investiție pe termen lung, care te ajută să îți dezvolți afacerea și să îți mărești veniturile.</p>\n\n  <h2>Concluzii</h2>\n  <p>Alegerea serviciului de web design potrivit poate fi o decizie crucială pentru succesul online al afacerii tale. Dacă iei în calcul factori precum experiența, SEO, calitatea conținutului, serviciile de întreținere, comunicarea și raportul calitate-preț, poți găsi o echipă care să îți creeze un site ce răspunde tuturor nevoilor tale și te ajută să îți atingi obiectivele de afaceri. Nu uita: un site nu înseamnă doar prezență online, ci și o oportunitate de a construi o comunitate, de a atrage clienți potențiali și de a-ți dezvolta brandul.</p>"}, {"slug": "web-design-pentru-succes", "oldTitle": "Web Design pentru Succes", "oldHash": "ad64549513d05155a6375e3d052250aede19440eccb1f1e4c01705ddebdce88c", "title": "Web design pentru afaceri de succes", "excerpt": "Află cum un web design de calitate poate contribui la succesul afacerii tale mici. Sfaturi practice pentru antreprenorii din România.", "content": "<h1>Web design pentru afaceri de succes</h1>\n    <p>Fie că afacerea ta e mică sau mare, a fi vizibil online nu mai e un lux, ci o necesitate. Un site bine conceput nu doar te ajută să îți faci cunoscută marca, ci poate fi și un instrument puternic pentru a atrage clienți și a crește vânzările. În acest articol vorbim despre importanța web designului pentru afacerile mici din România și îți dăm sfaturi practice pentru a crea un site de succes.</p>\n\n    <h2>De ce este important web designul pentru afacerile mici?</h2>\n    <p>Un site profesionist și atractiv poate schimba semnificativ felul în care clienții potențiali îți percep afacerea. El nu doar prezintă produsele sau serviciile oferite, ci reflectă și valorile și personalitatea brandului. Un design de calitate poate inspira încredere, iar încrederea este un factor-cheie în decizia de cumpărare.</p>\n\n    <h2>Ce caracteristici ar trebui să aibă un site de succes?</h2>\n    <ul>\n      <li><strong>Design responsiv:</strong> Site-ul tău ar trebui să se adapteze perfect la orice dispozitiv, de la telefon la computer, pentru a le oferi utilizatorilor o experiență plăcută.</li>\n      <li><strong>Conținut relevant și actualizat:</strong> Informațiile prezentate ar trebui să fie pertinente, ușor de înțeles și actualizate regulat, ca să mențină interesul clienților.</li>\n      <li><strong>Navigare ușoară:</strong> O structură clară și intuitivă a site-ului îi ajută pe clienți să găsească rapid ceea ce caută.</li>\n      <li><strong>Optimizare pentru motoarele de căutare (SEO):</strong> Un site optimizat SEO își poate crește vizibilitatea în rezultatele căutărilor, aducând mai mulți clienți potențiali.</li>\n    </ul>\n\n    <h2>Sfaturi practice pentru un web design de succes</h2>\n    <p>Pentru a crea un site care să atragă și să păstreze clienții, ține cont de următoarele sfaturi:</p>\n    <ul>\n      <li><strong>Stabilește-ți obiectivele:</strong> Înainte de a începe proiectul, clarifică ce vrei să obții cu site-ul tău și cui te adresezi.</li>\n      <li><strong>Alege culori și fonturi care reflectă brandul tău:</strong> Ele te ajută să construiești o identitate puternică și coerentă.</li>\n      <li><strong>Investește în imagini de calitate:</strong> Imaginile bine alese pot face o mare diferență în prezentarea produselor sau serviciilor tale.</li>\n      <li><strong>Asigură-te că site-ul tău este securizat:</strong> O conexiune HTTPS și măsurile de securitate potrivite protejează datele clienților și inspiră încredere.</li>\n    </ul>\n\n    <h2>Concluzii</h2>\n    <p>Un web design de calitate nu este doar o chestiune de estetică, ci poate fi un factor-cheie pentru succesul afacerii tale. Dacă înțelegi cât contează un site bine conceput și aplici sfaturile practice de mai sus, îți poți consolida prezența online, poți atrage mai mulți clienți și, în final, poți avea mai mult succes pe piața din România.</p>"}, {"slug": "alegerea-web-designerului", "oldTitle": "Alegerea Web Designerului", "oldHash": "15bc1548926dba959a858bde4f2fc827ad27378458ada656da6f71757066ae58", "title": "Alegerea web designerului", "excerpt": "Găsește cel mai bun web designer pentru afacerea ta. Descoperă sfaturi practice care te ajută să faci alegerea potrivită și să îmbunătățești prezența online a afacerii tale.", "content": "<h1>5 sfaturi pentru alegerea celui mai bun web designer</h1>\n    <p>Oricât de mică sau de mare ar fi afacerea ta, felul în care se prezintă pe internet contează astăzi mai mult ca oricând. Un site bine conceput și funcțional poate face diferența între succes și eșec. Dar cum alegi cel mai bun web designer pentru afacerea ta? În acest articol găsești 5 sfaturi practice care te vor ajuta să faci alegerea potrivită.</p>\n    <h2>Sfatul 1: Definește-ți obiectivele și nevoile</h2>\n    <p>Înainte să începi să cauți un web designer, este important să îți definești clar obiectivele și nevoile afacerii. Ce vrei să obții cu site-ul tău? Vrei să crești vânzările, să promovezi un produs sau un serviciu ori să construiești o comunitate în jurul brandului tău? Dacă îți cunoști obiectivele, vei găsi mai ușor un web designer care îți poate satisface nevoile specifice.</p>\n    <h2>Sfatul 2: Caută portofolii și recomandări</h2>\n    <p>Caută web designeri care au un portofoliu solid și care pot prezenta exemple concrete de proiecte asemănătoare cu ce ai tu nevoie. Verifică și recomandările altor clienți, ca să îți faci o idee despre calitatea muncii și profesionalismul designerului. Un portofoliu puternic și recomandările pozitive sunt indicatori importanți ai capacității designerului de a livra rezultate de calitate.</p>\n    <h2>Sfatul 3: Evaluează abilitățile tehnice și creative</h2>\n    <p>Un web designer bun trebuie să aibă atât abilități tehnice, cât și creative. Evaluează dacă designerul are cunoștințe solide în tehnologii web precum HTML, CSS și JavaScript și dacă are experiență cu sisteme de administrare a conținutului (CMS), cum ar fi WordPress. De asemenea, verifică dacă are o abordare creativă și inovatoare în realizarea website-urilor, potrivită cu identitatea și obiectivele brandului tău.</p>\n    <h2>Sfatul 4: Ia în calcul experiența și prețurile</h2>\n    <p>Experiența și prețurile sunt factori importanți atunci când alegi un web designer. Caută designeri care au experiență în realizarea de website-uri pentru afaceri asemănătoare cu a ta și care oferă prețuri competitive. Totuși, nu uita că cel mai ieftin nu este întotdeauna cel mai bun. Evaluează raportul calitate-preț și alege varianta care se potrivește cel mai bine bugetului și obiectivelor tale.</p>\n    <h2>Sfatul 5: Urmărește comunicarea și suportul</h2>\n    <p>Comunicarea eficientă și suportul după lansare sunt esențiale pentru ca site-ul tău să funcționeze optim și orice problemă să fie rezolvată rapid. Alege un web designer care oferă suport prompt și care e dispus să colaboreze cu tine pe termen lung pentru a-ți întreține și actualiza site-ul.</p>\n    <p>Așadar, alegerea celui mai bun web designer pentru afacerea ta cere o abordare atentă și bine gândită. Dacă îți definești obiectivele, cauți portofolii și recomandări, evaluezi abilitățile tehnice și creative, iei în calcul experiența și prețurile și te asiguri că ai parte de o comunicare bună și de suport, poți găsi un partener care să te ajute să construiești o prezență online puternică și de succes.</p>"}, {"slug": "web-design-pentru-afaceri-mici", "oldTitle": "Web Design pentru Afaceri Mici", "oldHash": "59aadcc11028086a602712b49cc5bb04ceb13eaf44b28f1dd5c59ee5ff9ecf4b", "title": "Web design pentru afaceri mici", "excerpt": "Află cum un web design de calitate poate crește vizibilitatea și vânzările afacerii tale mici. Descoperă sfaturi practice și exemple concrete care te ajută să îți dezvolți prezența online.", "content": "<h1>Web design pentru afaceri mici: ghidul complet</h1>\n  <p>Astăzi, orice afacere, indiferent de mărime, are nevoie de o prezență online bine pusă la punct. Pentru afacerile mici din România, un web design de calitate poate face diferența între succes și eșec. În acest articol îți arătăm de ce contează web designul pentru afacerile mici, îți dăm sfaturi practice pentru a crea un site de succes și îți prezentăm exemple concrete care te pot inspira să îți dezvolți prezența online.</p>\n\n  <h2>De ce este important web designul pentru afacerile mici?</h2>\n  <p>Un web design bine realizat nu este doar o chestiune de estetică: el joacă un rol esențial în crearea unei impresii pozitive asupra clienților potențiali și în consolidarea identității de brand. Un site bine conceput poate:</p>\n  <ul>\n    <li>Crește vizibilitatea și accesibilitatea afacerii tale pentru un public mai larg.</li>\n    <li>Îmbunătăți experiența utilizatorilor, determinându-i pe clienți să petreacă mai mult timp pe site și să exploreze mai multe pagini.</li>\n    <li>Spori încrederea în brand și credibilitatea acestuia, prin prezentarea coerentă a valorilor și a misiunii afacerii.</li>\n    <li>Optimiza conversiile, transformând vizitatorii în clienți prin îndemnuri la acțiune (call-to-action) clare și ușor de folosit.</li>\n  </ul>\n\n  <h2>Sfaturi practice pentru un web design de succes</h2>\n  <p>Pentru a crea un site care să atragă și să rețină clienții, ține cont de următoarele sfaturi:</p>\n  <ul>\n    <li><strong>Simplitate și claritate:</strong> Nu încărca site-ul cu prea mult conținut sau cu funcționalități inutile. Concentrează-te pe esențial și asigură-te că mesajul tău este clar și concis.</li>\n    <li><strong>Experiența pe mobil:</strong> Majoritatea utilizatorilor accesează website-urile de pe dispozitive mobile. Asigură-te că site-ul tău este responsiv și oferă o experiență plăcută pe orice dispozitiv.</li>\n    <li><strong>Conținut de calitate:</strong> Investește în conținut relevant, actualizat și de înaltă calitate. Acesta poate include texte, imagini, videoclipuri și articole de blog care le oferă valoare clienților tăi.</li>\n    <li><strong>Optimizare pentru motoarele de căutare (SEO):</strong> Înțelege importanța SEO și aplică principiile de bază pentru a îmbunătăți vizibilitatea site-ului tău în rezultatele căutărilor.</li>\n  </ul>\n\n  <h2>Exemple concrete și inspirație</h2>\n  <p>Ca să vezi ce poate face un web design bine realizat, să luăm exemplul unei mici afaceri cu obiecte de design din București. Cu un site modern, cu imagini de înaltă calitate și descrieri detaliate ale produselor, această afacere a reușit să își crească vânzările online cu peste 50% în doar 6 luni.</p>\n  <p>Un alt exemplu este o cafenea din Cluj-Napoca, care și-a lansat un site cu comandă online și plată cu cardul, reducând astfel timpul de așteptare și crescând satisfacția clienților.</p>\n\n  <h2>Concluzii</h2>\n  <p>Un web design de calitate este o investiție esențială pentru orice afacere mică ce vrea să prospere în mediul digital de astăzi. Dacă aplici sfaturile practice de mai sus și te inspiri din exemplele concrete prezentate, poți crea un site care nu doar îți reprezintă cu succes afacerea, ci și atrage și păstrează clienți, contribuind astfel, în final, la creșterea și dezvoltarea ei.</p>"}];
async function sha256Hex(str) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(str)));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}
let blogTextFixDone = false;
async function fixBlogTexts(env) {
  if (blogTextFixDone) return;
  try {
    if (await env.PROGRAMARI.get('__blog_text_fix_v1__')) { blogTextFixDone = true; return; }
    const raw = await env.PROGRAMARI.get('__blog__');
    const posts = raw ? JSON.parse(raw) : [];
    let changed = false;
    for (const f of BLOG_TEXT_FIXES) {
      const p = posts.find(x => x.slug === f.slug);
      if (!p || p.title !== f.oldTitle) continue;
      if ((await sha256Hex(p.content || '')) !== f.oldHash) continue;
      p.title = f.title; p.excerpt = f.excerpt; p.content = f.content; p.updatedAt = new Date().toISOString();
      changed = true;
    }
    if (changed) await env.PROGRAMARI.put('__blog__', JSON.stringify(posts));
    await env.PROGRAMARI.put('__blog_text_fix_v1__', new Date().toISOString());
    blogTextFixDone = true;
  } catch {}
}

const SVC_CATEGORII = ['pachete', 'web-design', 'seo', 'mentenanta', 'grafic', 'marketing', 'altele'];

// Câmpurile salvate pentru un client (persoană fizică sau firmă), curățate și
// limitate. Orice alt câmp trimis este ignorat.
// ── CONTRACT DE PRESTĂRI SERVICII INFORMATICE (modelul C Design, „cd2”) ──
// Textul urmează contractul-model al firmei (Word), cu diacritice și corecturi de limbă.
// Datele prestatorului vin din Setări → Template contract (KV), nu din cod.
const CD2_DEFAULTS = {
  obiect: {
    site: 'realizarea site-ului web — furnizarea unei platforme digitale moderne, pe deplin conforme cu cerințele legislative în vigoare, care să nu presupună niciun efort din partea Beneficiarului pentru menținerea constantă a acestei conformități',
    mentenanta: true,
    echipamente: 'mentenanța echipamentelor IT aflate în dotarea Beneficiarului',
  },
  termenPlata: 15, penPlata: 0.5, penGen: 0.1, zileStergere: 15, exemplare: 2,
};

function cleanContractCD(b, prev) {
  const p = prev || {};
  const str = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u0008\u000b-\u001f]/g, ' ').trim().slice(0, n);
  const num = (v, def, min, max) => { const x = parseFloat(String(v).replace(',', '.')); return isFinite(x) ? Math.min(max, Math.max(min, x)) : def; };
  const bc = b.client || {};
  const ob = b.obiect || {};
  const out = {
    model: 'cd2',
    numar: str(b.numar, 30),
    dataSemnare: /^\d{4}-\d{2}-\d{2}$/.test(String(b.dataSemnare)) ? String(b.dataSemnare) : new Date().toISOString().slice(0, 10),
    clientId: str(b.clientId, 64) || null,
    client: {
      tip: bc.tip === 'pf' ? 'pf' : 'pj',
      name: str(bc.name, 160), cui: str(bc.cui, 40), regCom: str(bc.regCom, 40),
      adresa: str(bc.adresa, 260), email: str(bc.email, 160),
      iban: str(bc.iban, 40).toUpperCase(), banca: str(bc.banca, 80),
      repr: str(bc.repr, 120), functie: str(bc.functie, 80), cnp: str(bc.cnp, 20),
    },
    obiect: {
      site: ob.site ? str(ob.site === true ? CD2_DEFAULTS.obiect.site : ob.site, 600) : '',
      mentenanta: !!ob.mentenanta,
      echipamente: ob.echipamente ? str(ob.echipamente === true ? CD2_DEFAULTS.obiect.echipamente : ob.echipamente, 400) : '',
      alte: str(ob.alte, 1000),
    },
    serviciiText: str(b.serviciiText, 3000),
    durataNr: num(b.durataNr, 1, 1, 99),
    durataUnit: b.durataUnit === 'luni' ? 'luni' : 'ani',
    pretMod: b.pretMod === 'fix' ? 'fix' : 'cerere',
    total: num(b.total, 0, 0, 1e9),
    moneda: b.moneda === 'RON' ? 'RON' : 'EUR',
    avansPct: num(b.avansPct, 50, 0, 100),
    mentenantaLunara: num(b.mentenantaLunara, 0, 0, 1e7),
    termenPlata: num(b.termenPlata, 15, 1, 365),
    penPlata: num(b.penPlata, 0.5, 0, 10),
    penGen: num(b.penGen, 0.1, 0, 10),
    zileStergere: num(b.zileStergere, 15, 1, 365),
    exemplare: num(b.exemplare, 2, 1, 10),
    semnaturaPrestator: b.semnaturaPrestator !== false,
    ofertaId: str(b.ofertaId, 64) || null,
  };
  out.total = Math.round(out.total * 100) / 100;
  // câmpurile vechi folosite în listă (istoric)
  out.termen = p.termen || '';
  return out;
}

function renderContractCD(c, prest, opts) {
  const forWord = !!(opts && opts.word);
  const e = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const d2 = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || '')); return m ? `${m[3]}.${m[2]}.${m[1]}` : '__________'; };
  const nr = (x) => Number(x).toLocaleString('ro-RO', { maximumFractionDigits: 2 });
  // „de” după numeral: 20 de zile, 30 de zile, dar 15 zile
  const deN = (n) => { n = Math.floor(Number(n)); return (n >= 20 && (n % 100 === 0 || n % 100 >= 20)) ? 'de ' : ''; };
  const zile = (n) => `${nr(n)} ${deN(n)}${Number(n) === 1 ? 'zi' : 'zile'}`;
  const durata = c.durataUnit === 'luni'
    ? (Number(c.durataNr) === 1 ? '1 (o) lună' : `${nr(c.durataNr)} ${deN(c.durataNr)}luni`)
    : (Number(c.durataNr) === 1 ? '1 (un) an' : `${nr(c.durataNr)} ${deN(c.durataNr)}ani`);
  const exemplareTxt = { 1: '1 (un) exemplar', 2: '2 (două) exemplare', 3: '3 (trei) exemplare' }[c.exemplare] || `${c.exemplare} exemplare`;
  const B = c.client || {};
  const join = (arr) => arr.filter(Boolean).join(', ');

  // Prestatorul
  const [prReprNume, ...prReprRest] = String(prest.repr || '').split(',');
  const prFunctie = prReprRest.join(',').trim() || 'Administrator';
  const prestTxt = join([
    `<strong>${e(prest.nume)}</strong>`,
    prest.adresa ? `cu sediul social în ${e(prest.adresa)}` : '',
    prest.cui ? `având codul unic de înregistrare ${e(prest.cui)}` : '',
    prest.regcom ? `numărul de ordine în Registrul Comerțului ${e(prest.regcom)}` : '',
    prest.iban ? `cont bancar ${e(prest.iban)}${prest.banca ? ', deschis la ' + e(prest.banca) : ''}` : '',
    prest.tel ? `telefon ${e(prest.tel)}` : '',
    prest.email ? `e-mail ${e(prest.email)}` : '',
    prReprNume.trim() ? `reprezentată prin ${e(prReprNume.trim())}, având funcția de ${e(prFunctie)}` : '',
  ]) + ', denumită în continuare <strong>PRESTATOR</strong>, pe de o parte, și';

  let benefTxt;
  if (B.tip === 'pf') {
    benefTxt = join([
      `<strong>${e(B.name)}</strong>`,
      B.adresa ? `cu domiciliul în ${e(B.adresa)}` : '',
      B.cnp ? `CNP ${e(B.cnp)}` : '',
      B.email ? `e-mail ${e(B.email)}` : '',
    ]) + ', denumit(ă) în continuare <strong>BENEFICIAR</strong>, pe de altă parte,';
  } else {
    benefTxt = join([
      `<strong>${e(B.name)}</strong>`,
      B.adresa ? `cu sediul social în ${e(B.adresa)}` : '',
      B.cui ? `având codul unic de înregistrare ${e(B.cui)}` : '',
      B.regCom ? `numărul de ordine în Registrul Comerțului ${e(B.regCom)}` : '',
      B.iban ? `cont bancar ${e(B.iban)}${B.banca ? ', deschis la ' + e(B.banca) : ''}` : '',
      B.email ? `e-mail ${e(B.email)}` : '',
      B.repr ? `reprezentată prin ${e(B.repr)}${B.functie ? ', în calitate de ' + e(B.functie) : ''}` : '',
    ]) + ', denumită în continuare <strong>BENEFICIAR</strong>, pe de altă parte,';
  }

  // Obiectul
  const ob = c.obiect || {};
  const lit = (() => { let i = 0; return () => 'abcdefghij'[i++] + ')'; })();
  const obItems = [];
  if (ob.site) obItems.push(`<li><span class="l">${lit()}</span> ${e(ob.site)};</li>`);
  if (ob.mentenanta) obItems.push(`<li><span class="l">${lit()}</span> mentenanța site-ului web; mentenanța lunară înseamnă:
      <ul class="dash">
        <li>– backup — salvarea de siguranță a site-ului web, atât pe serverul Beneficiarului, cât și pe suportul de backup al Prestatorului;</li>
        <li>– asigurarea securității prin actualizarea modulelor CMS și a platformei, logare, găzduire etc.;</li>
        <li>– actualizarea conținutului (text, poze, video etc.) și postări pe rețelele de socializare;</li>
        <li>– optimizarea pentru motoarele de căutare;</li>
      </ul></li>`);
  if (ob.echipamente) obItems.push(`<li><span class="l">${lit()}</span> ${e(ob.echipamente)};</li>`);
  if (ob.alte) obItems.push(`<li><span class="l">${lit()}</span> ${e(ob.alte)};</li>`);
  if (obItems.length) {
    const L = obItems.length - 1;
    obItems[L] = obItems[L].includes('class="dash"') ? obItems[L].replace('motoarele de căutare;', 'motoarele de căutare.') : obItems[L].replace(/;(<\/li>)$/, '.$1');
  }
  const servLines = String(c.serviciiText || '').split('\n').map(s => s.trim()).filter(Boolean);

  // Prețul
  const m = c.moneda || 'EUR';
  let pretP = [];
  if (c.pretMod === 'fix') {
    pretP.push(`Prețul serviciilor prevăzute la art. 2 este de <strong>${nr(c.total)} ${m}</strong>.`);
    const pct = Number(c.avansPct) || 0;
    if (pct > 0 && pct < 100) {
      const av = Math.round(c.total * pct) / 100, rest = Math.round((c.total - av) * 100) / 100;
      pretP.push(`Plata se face astfel: un avans de ${nr(pct)}% (${nr(av)} ${m}) la semnarea contractului, iar diferența de ${nr(rest)} ${m} la recepția lucrării.`);
    } else if (pct >= 100) pretP.push('Plata se face integral la semnarea contractului.');
    else pretP.push('Plata se face integral la recepția lucrării.');
  } else {
    pretP.push('În cadrul prezentului contract, părțile convin ca tariful pentru fiecare serviciu solicitat să fie stabilit la momentul formulării cererii de prestare a acestuia. Prețul final va fi comunicat și agreat de ambele părți înainte de începerea executării serviciului, asigurându-se astfel transparența și conformitatea cu nevoile Beneficiarului.');
  }
  if (Number(c.mentenantaLunara) > 0) pretP.push(`Tariful pentru mentenanța lunară a site-ului web este de <strong>${nr(c.mentenantaLunara)} ${m}/lună</strong>, achitat lunar.`);
  if (m === 'EUR' || c.pretMod !== 'fix') pretP.push('Sumele exprimate în EUR se achită în RON, la cursul de schimb BNR din ziua plății.');
  pretP.push('Decontarea sumelor cuvenite Prestatorului se va efectua în contul bancar menționat în partea introductivă, pe baza documentelor prevăzute de lege (chitanțe, procese-verbale de recepție etc.).');
  pretP.push('Prețul serviciilor externalizate se poate modifica de către Prestator, cu aprobarea Beneficiarului.');

  const art = (() => { let n = 0; return () => ++n; })();
  const section = (title, paras) => { const n = art(); let k = 0; return `
  <div class="art"><h2>Art. ${n}. ${title}</h2>${paras.map(p => typeof p === 'string' ? `<p><span class="nr">${n}.${++k}.</span> ${p}</p>` : p.raw).join('')}</div>`; };
  const ol = (items) => ({ raw: `<ul class="lit">${items.map((t, i) => `<li><span class="l">${'abcdefghijkl'[i]})</span> ${t}</li>`).join('')}</ul>` });

  const body = [
    section('Părțile contractante', [
      { raw: `<p>${prestTxt}</p>` },
      { raw: `<p>${benefTxt}</p>` },
      { raw: '<p>au convenit să încheie prezentul contract de prestări servicii, cu respectarea următoarelor clauze:</p>' },
    ]),
    section('Obiectul contractului', [
      'Obiectul prezentului contract îl reprezintă:',
      { raw: `<ul class="lit">${obItems.join('')}</ul>` },
      ...(servLines.length ? ['Serviciile contractate sunt detaliate mai jos:', { raw: `<ul class="dash">${servLines.map(s => `<li>– ${e(s)}</li>`).join('')}</ul>` }] : []),
      'Cererile de schimbare a soluțiilor avizate și/sau solicitările de lucrări suplimentare ale Beneficiarului vor fi analizate de Prestator, iar în caz de acceptare vor fi considerate lucrări noi, care vor face obiectul unor acte adiționale la prezentul contract.',
      'Beneficiarul poate verifica, pe parcursul executării lucrărilor, modul în care Prestatorul îndeplinește clauzele contractului.',
      'Prestatorul își rezervă dreptul de autor asupra lucrărilor informatice realizate cu ocazia instalării și punerii în funcțiune a sistemului informatic la Beneficiar.',
    ]),
    section('Durata contractului', [
      `Durata contractului este de ${durata} de la data semnării contractului de către ambele părți.`,
      'Prezentul contract se poate prelungi cu acordul părților, prin semnarea unui act adițional.',
    ]),
    section('Prețul contractului', pretP),
    section('Obligațiile părților', [
      'Prestatorul se obligă:',
      ol([
        'să asigure buna funcționare a produselor informatice contractate, conform specificațiilor din anexele/comenzile în baza cărora au fost instalate și puse în funcțiune, fără modificări funcționale;',
        'să se încadreze în condițiile minimale prevăzute pentru buna executare a fiecărei lucrări în parte;',
        'să instaleze și să pună în funcțiune modulele prevăzute de prezentul contract și, eventual, de actele adiționale la acesta;',
        'să stabilească, de comun acord cu Beneficiarul, termenele de predare a lucrărilor și să le respecte;',
        'să asigure instruirea personalului Beneficiarului, în vederea exploatării corecte a sistemului informatic;',
        'să păstreze confidențialitatea lucrărilor, conform prevederilor privind confidențialitatea din prezentul contract;',
        'să presteze serviciile asumate prin prezentul contract, inclusiv rezervarea domeniului, în termenul convenit;',
        'să notifice Beneficiarul cu privire la finalizarea paginii web și să participe la recepția acesteia;',
        'să realizeze punctual serviciile contractate de Beneficiar, conform specificațiilor fiecărei anexe în parte.',
      ]),
      'Beneficiarul se obligă:',
      ol([
        `să achite lucrările efectuate de Prestator în cel mult ${zile(c.termenPlata)} de la data solicitării plății; pentru întârzierea plății după data scadentă se vor calcula penalități de ${nr(c.penPlata)}% pe zi din suma datorată, până la achitarea acesteia;`,
        'să pună la dispoziția Prestatorului datele, informațiile și documentele necesare și să creeze condiții corespunzătoare de lucru;',
        'să nu efectueze, pe parcursul executării lucrărilor, modificări sau adaptări la cele preluate, fără acordul scris al Prestatorului;',
        'să pună la dispoziția Prestatorului informațiile și materialele pe care le va conține pagina web;',
        'să își asume corectitudinea informațiilor comunicate, care vor fi incluse în cuprinsul paginii web;',
        'să comunice periodic Prestatorului propuneri de actualizare a paginii web, împreună cu materialele necesare.',
      ]),
      'Prestatorul nu răspunde de eventualele disfuncționalități cauzate de modificarea de către terțe părți a produselor/serviciilor livrate Beneficiarului sau de gestionarea necorespunzătoare, de către Beneficiar, a produselor/serviciilor și a actualizărilor rezultate în cadrul acestui contract. În aceste situații, garanția oferită de Prestator pentru serviciile prestate se anulează în totalitate.',
      'Prestatorul are dreptul de a prezenta rezultatul serviciilor prestate în cadrul acestui contract în pagina sa de portofoliu sau în alte materiale de prezentare, doar cu titlu de prezentare, fără a încălca în vreun fel confidențialitatea contractului.',
    ]),
    section('Confidențialitatea contractului', [
      'Fiecare parte se obligă să nu facă cunoscut contractul sau orice prevedere a acestuia unei terțe părți, în afara persoanelor implicate în îndeplinirea contractului, și să nu utilizeze informațiile și documentele obținute sau la care are acces în perioada de derulare a contractului ori în perioada de negociere în alt scop decât acela de a-și îndeplini obligațiile contractuale.',
      'Fiecare parte se obligă să păstreze confidențialitatea datelor, documentelor și a oricăror informații legate de intrarea în vigoare, încheierea, executarea și încetarea prezentului contract.',
      'Niciuna dintre părți nu va putea folosi informațiile confidențiale pentru desfășurarea altor activități decât cele pe care le implică intrarea în vigoare, încheierea, interpretarea, executarea și încetarea prezentului contract.',
      'Niciuna dintre părți nu va divulga informațiile confidențiale prevăzute mai sus unei terțe părți (alta decât proprii angajați, ale căror responsabilități impun cunoașterea respectivelor informații) fără a obține în prealabil consimțământul scris și expres al celeilalte părți.',
      'O parte contractantă va fi exonerată de răspundere pentru dezvăluirea de informații referitoare la contract dacă:',
      ol([
        'informația era cunoscută părții contractante înainte ca ea să fi fost primită de la cealaltă parte contractantă;',
        'informația a fost dezvăluită după ce a fost obținut acordul scris al celeilalte părți contractante pentru o asemenea dezvăluire;',
        'dezvăluirea este prevăzută de lege sau a fost cerută de o instanță judecătorească ori de o altă autoritate competentă.',
      ]),
    ]),
    section('Penalități', [
      `În cazul în care una dintre părți nu își îndeplinește obligațiile contractuale sau le îndeplinește în mod necorespunzător, se obligă să plătească celeilalte părți penalități de ${nr(c.penGen)}% pe zi de întârziere din valoarea nerealizată a prețului contractului.`,
      `Dacă, după analiza ambelor părți, se constată că site-ul web corespunde cerințelor, iar plata nu se face integral în cel mult ${zile(c.zileStergere).replace(/zile$/, 'zile lucrătoare').replace(/zi$/, 'zi lucrătoare')} de la recepția site-ului web, Prestatorul își rezervă dreptul de a șterge de pe site-ul web toată munca prestată (texte, poze, videoclipuri etc.).`,
    ]),
    section('Forța majoră', [
      'Niciuna dintre părțile contractante nu răspunde de neexecutarea la termen și/sau de executarea în mod necorespunzător — total sau parțial — a oricărei obligații care îi revine în baza prezentului contract, dacă neexecutarea sau executarea necorespunzătoare a obligației respective a fost cauzată de forța majoră, așa cum este definită de lege.',
      'Partea care invocă forța majoră este obligată să notifice celeilalte părți, în termen de 30 de zile, producerea evenimentului și să ia toate măsurile posibile în vederea limitării consecințelor lui.',
      'Dacă, în termen de 30 de zile de la producere, evenimentul respectiv nu încetează, părțile au dreptul să își notifice încetarea de plin drept a prezentului contract, fără ca vreuna dintre ele să pretindă daune-interese.',
    ]),
    section('Notificările între părți', [
      'În accepțiunea părților contractante, orice notificare adresată de una dintre acestea celeilalte este valabil îndeplinită dacă este transmisă la adresa/sediul sau la adresa de e-mail prevăzute în partea introductivă a prezentului contract.',
      'În cazul în care notificarea se face pe cale poștală, ea va fi transmisă prin scrisoare recomandată, cu confirmare de primire (A.R.), și se consideră primită de destinatar la data menționată de oficiul poștal primitor pe această confirmare.',
      'Dacă notificarea se trimite prin e-mail, la adresa de e-mail prevăzută în partea introductivă, ea se consideră primită în prima zi lucrătoare după cea în care a fost expediată.',
      'Notificările verbale nu se iau în considerare de niciuna dintre părți dacă nu sunt confirmate prin una dintre modalitățile prevăzute la alineatele precedente.',
    ]),
    section('Încetarea contractului', [
      'Prezentul contract încetează de plin drept, fără a mai fi necesară intervenția unei instanțe judecătorești, în cazul în care una dintre părți:',
      ol([
        'nu ia măsuri, în termen de 30 de zile de la data primirii notificării prin care i s-a adus la cunoștință că nu și-a executat ori își execută în mod necorespunzător oricare dintre obligațiile ce îi revin;',
        'este declarată în incapacitate de plată sau a fost declanșată procedura de lichidare judiciară (faliment) înainte de începerea executării clauzelor prezentului contract;',
        'cesionează drepturile și obligațiile sale prevăzute de prezentul contract fără acordul celeilalte părți.',
      ]),
      'Contractul poate înceta, de asemenea, dacă ambele părți convin astfel, precum și din orice alte cauze prevăzute de lege.',
      'Partea care invocă o cauză de încetare a prevederilor prezentului contract o va notifica celeilalte părți cu cel puțin 30 de zile înainte de data la care încetarea urmează să își producă efectele.',
      'Rezilierea prezentului contract nu va avea niciun efect asupra obligațiilor deja scadente între părțile contractante.',
      'Prevederile prezentului articol nu înlătură răspunderea părții care, în mod culpabil, a cauzat încetarea contractului.',
    ]),
    section('Soluționarea litigiilor', [
      'Părțile au convenit ca toate neînțelegerile privind validitatea prezentului contract sau rezultate din interpretarea, executarea ori încetarea acestuia să fie rezolvate pe cale amiabilă de reprezentanții lor.',
      B.tip === 'pf'
        ? 'În cazul în care rezolvarea eventualelor litigii nu este posibilă pe cale amiabilă, acestea vor fi soluționate de instanțele judecătorești competente.'
        : 'În cazul în care rezolvarea eventualelor litigii nu este posibilă pe cale amiabilă, acestea vor fi soluționate de instanțele judecătorești competente de la sediul Prestatorului.',
    ]),
    section('Clauze finale', [
      'Modificarea prezentului contract se face numai prin act adițional încheiat între părțile contractante.',
      'Prezentul contract se semnează pe fiecare pagină.',
      `Prezentul contract s-a încheiat astăzi, ${d2(c.dataSemnare)}, în ${exemplareTxt}, câte un exemplar pentru fiecare parte.`,
    ]),
  ].join('');

  const benefSemn = B.tip === 'pf' ? '' : (B.repr || '');
  const title = `Contract nr. ${c.numar} din ${d2(c.dataSemnare)} – ${B.name}`;
  const css = `
  body{font-family:'Times New Roman',Times,serif;color:#111;font-size:12pt;line-height:1.5;margin:0;background:#fff}
  .page{max-width:780px;margin:0 auto;padding:48px 44px 90px}
  .logo{text-align:center;margin:0 0 18px}
  .logo img{width:170px;height:auto;display:inline-block}
  h1{font-size:15pt;text-align:center;text-transform:uppercase;letter-spacing:.04em;margin:0 0 4px}
  .nr-data{text-align:center;font-weight:bold;margin:0 0 26px}
  h2{font-size:12pt;margin:18px 0 6px;text-transform:none}
  p{margin:0 0 7px;text-align:justify}
  .nr{font-weight:bold}
  ul{margin:2px 0 8px;padding-left:0;list-style:none}
  ul.lit>li{margin:0 0 5px 22px;text-indent:-20px;text-align:justify}
  ul.lit .l{display:inline-block;width:20px;text-indent:0}
  ul.dash>li{margin:0 0 3px 38px;text-indent:-12px;text-align:justify}
  table.semn{width:100%;margin-top:44px;border-collapse:collapse}
  table.semn td{width:50%;vertical-align:top;text-align:center;padding:0 10px}
  .semn .rol{font-weight:bold;text-transform:uppercase}
  .semn .linie{margin-top:46px;border-top:1px solid #333;padding-top:4px;font-size:10pt;color:#555}
  .semn .sigimg{height:74px;margin-top:4px;display:flex;align-items:flex-end;justify-content:center}
  .semn .sigimg img{max-height:74px;max-width:190px;mix-blend-mode:multiply}
  .semn .linie-sig{margin-top:-8px}
  @media print{.page{padding:0;max-width:none}}`;
  // reguli doar pentru ecran (paged.js le ignoră: data-pagedjs-ignore)
  const screenCss = `
  .bar{position:fixed;right:22px;bottom:22px;display:flex;gap:10px;font-family:Arial,sans-serif;z-index:10}
  .bar a,.bar button{background:#007070;color:#fff;font-weight:700;font-size:14px;padding:11px 18px;border-radius:8px;border:none;cursor:pointer;text-decoration:none;box-shadow:0 4px 14px rgba(0,112,112,.35)}
  .bar a.sec{background:#fff;color:#007070;border:1px solid #007070}
  @media screen{
    body.paged{background:#d9dde1}
    .pagedjs_pages{display:flex;flex-direction:column;align-items:center;padding:24px 0 96px}
    .pagedjs_page{background:#fff;box-shadow:0 3px 14px rgba(0,0,0,.22);margin-bottom:22px}
  }
  @media(max-width:600px){body:not(.paged) .page{padding:24px 18px 110px}.bar{left:12px;right:12px;bottom:12px}.bar a,.bar button{flex:1;text-align:center;padding:12px 8px}}
  @media print{.bar{display:none}body{background:#fff}.pagedjs_pages{zoom:1 !important;padding:0}.pagedjs_page{box-shadow:none;margin:0}}`;

  const sigImg = (prest.semnatura && /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(prest.semnatura)) ? prest.semnatura : '';
  const signatures = `
  <table class="semn"><tr>
    <td><div class="rol">Prestator,</div><div>${e(prest.nume)}</div><div>${e(prReprNume.trim())}</div>${sigImg ? `<div class="sigimg"><img src="${sigImg}" alt="Semnătura prestatorului"${forWord ? ' width="170" height="100"' : ''}></div><div class="linie linie-sig">semnătura și ștampila</div>` : '<div class="linie">semnătura și ștampila</div>'}</td>
    <td><div class="rol">Beneficiar,</div><div>${e(B.name)}</div><div>${e(benefSemn)}</div>${sigImg ? '<div class="sigimg"></div><div class="linie linie-sig">' : '<div class="linie">'}${B.tip === 'pf' ? 'semnătura' : 'semnătura și ștampila'}</div></td>
  </tr></table>`;

  // Pe ecran: foi A4 (paged.js, găzduit la /vendor/pagedjs), cu subsol pe fiecare pagină.
  const footL = `Contract nr. ${c.numar} din ${d2(c.dataSemnare)}`.replace(/["\\]/g, '');
  const pagedCss = `
  @page{size:A4;margin:2cm 2cm 2.4cm 2.2cm;
    @bottom-left{content:"${footL}";font-family:'Times New Roman',serif;font-size:8.5pt;color:#666}
    @bottom-center{content:"Prestator ___________   Beneficiar ___________";font-family:'Times New Roman',serif;font-size:8.5pt;color:#666;white-space:nowrap}
    @bottom-right{content:"Pagina " counter(page) " din " counter(pages);font-family:'Times New Roman',serif;font-size:8.5pt;color:#666}}
  html.paging .page{padding:0;max-width:none;margin:0}
  h2{break-after:avoid}
  table.semn{break-inside:avoid}`;
  const bar = forWord ? '' : `
  <script>
  (function(){
    var tok=${JSON.stringify(String(opts.token || ''))};
    function addBar(){
      if(document.querySelector('.bar'))return;
      var d=document.createElement('div');d.className='bar';
      d.innerHTML='<a class="sec" href="?token='+encodeURIComponent(tok)+'&format=doc">Descarcă Word</a><button type="button">Printează / PDF</button>';
      d.querySelector('button').onclick=function(){window.print()};
      document.body.appendChild(d);
    }
    function fit(){var p=document.querySelector('.pagedjs_pages');if(!p)return;var s=Math.min(1,(window.innerWidth-16)/800);p.style.zoom=s<1?String(s):'';}
    document.documentElement.classList.add('paging');
    window.PagedConfig={auto:true,after:function(){document.body.classList.add('paged');fit();addBar();}};
    window.addEventListener('resize',fit);
    // dacă împărțirea pe pagini nu pornește, pagina rămâne utilizabilă
    setTimeout(function(){if(!document.body.classList.contains('paged'))document.documentElement.classList.remove('paging');addBar();},6000);
  })();
  </script>
  <script src="/vendor/pagedjs/paged.polyfill.min.js"></script>`;
  const head = forWord
    ? `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><title>${e(title)}</title><!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View><w:Zoom>100</w:Zoom></w:WordDocument></xml><![endif]--><style>@page Section1{size:595.3pt 841.9pt;margin:2cm 2cm 2cm 2.2cm}div.Section1{page:Section1}${css}</style></head><body><div class="Section1">`
    : `<!DOCTYPE html><html lang="ro"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>${e(title)}</title><style>${css}${pagedCss}</style><style data-pagedjs-ignore>${screenCss}</style></head><body><div class="page">`;
  return `${head}
  <div class="logo"><img src="${forWord ? 'https://www.c-design.ro' : ''}/logo-c-design.png" width="170" height="49" alt="C Design"></div>
  <h1>Contract de prestări servicii informatice</h1>
  <div class="nr-data">Nr. ${e(c.numar)} din ${d2(c.dataSemnare)}</div>
  ${body}
  ${signatures}
  </div>${bar}</body></html>`;
}

function cleanClientFields(b) {
  const str = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n);
  const out = {
    name: str(b.name, 160), contact: str(b.contact, 120), phone: str(b.phone, 40),
    email: str(b.email, 160), notes: String(b.notes == null ? '' : b.notes).slice(0, 4000),
    type: b.type === 'pj' ? 'pj' : 'pf',
    adresa: str(b.adresa, 200), oras: str(b.oras, 80), judet: str(b.judet, 60),
  };
  if (out.type === 'pj') {
    Object.assign(out, {
      cui: str(b.cui, 20).toUpperCase().replace(/\s+/g, ''), regCom: str(b.regCom, 40).toUpperCase(),
      tva: !!b.tva, iban: str(b.iban, 40).toUpperCase().replace(/\s+/g, ''), banca: str(b.banca, 80),
      repr: str(b.repr, 120), reprFunctie: str(b.reprFunctie, 60),
    });
  } else {
    Object.assign(out, { cui: '', regCom: '', tva: false, iban: '', banca: '', repr: '', reprFunctie: '' });
  }
  return out;
}

// ── Anti-spam „Nu sunt robot”: jeton semnat (HMAC) cerut la bifare, verificat la trimiterea formularelor ──
async function humanKey(env) {
  const raw = new TextEncoder().encode('human-check-v1:' + (env.ADMIN_TOKEN || ADMIN_TOKEN));
  return crypto.subtle.importKey('raw', await crypto.subtle.digest('SHA-256', raw), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}
const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
async function makeHumanToken(env) {
  const body = Date.now() + '.' + crypto.getRandomValues(new Uint32Array(2)).join('');
  const sig = await crypto.subtle.sign('HMAC', await humanKey(env), new TextEncoder().encode(body));
  return body + '.' + b64u(sig);
}
async function isHuman(request, env) {
  const tok = String(request.headers.get('X-Human-Token') || '');
  const m = /^(\d{13})\.(\d+)\.([A-Za-z0-9_-]{20,})$/.exec(tok);
  if (!m) return false;
  const age = Date.now() - Number(m[1]);
  if (age < 800 || age > 3 * 3600 * 1000) return false;   // prea repede (robot) sau prea vechi
  const sig = await crypto.subtle.sign('HMAC', await humanKey(env), new TextEncoder().encode(m[1] + '.' + m[2]));
  return b64u(sig) === m[3];
}
const HUMAN_REQUIRED = { error: 'Bifează „Nu sunt robot” și trimite din nou. / Please tick “I\'m not a robot” and send again.', human: false };

function isAdmin(url, env) {
  // fără parolă setată în Cloudflare, nimeni nu intră (un ?token= gol nu e acceptat)
  const t = env.ADMIN_TOKEN || ADMIN_TOKEN;
  return !!t && url.searchParams.get('token') === t;
}

function buildMaintenancePage(m) {
  const title   = m.title   || 'Site în construcție';
  const message = m.message || 'Revenim în curând cu ceva nou!';
  const date    = m.date    ? '<p class="date">🗓 ' + m.date + '</p>' : '';
  return `<!DOCTYPE html><html lang="ro"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@400;500&display=swap" rel="stylesheet">
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:'DM Sans',sans-serif;background:#060f0f;color:#e8edf2;min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:40px 24px;position:relative;overflow:hidden}
body::before{content:'';position:fixed;inset:0;background:radial-gradient(ellipse 800px 600px at 70% 40%,rgba(0,168,168,.07),transparent);pointer-events:none}
.wrap{position:relative;z-index:1;max-width:560px}
.gear{font-size:4rem;margin-bottom:24px;display:block;animation:spin 8s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
h1{font-family:'Space Grotesk',sans-serif;font-size:clamp(2rem,5vw,3rem);font-weight:800;color:#fff;margin-bottom:16px;line-height:1.1}
h1 span{color:#00a8a8}
p{color:#8bbaba;font-size:1.05rem;line-height:1.75;margin-bottom:12px}
.date{font-size:.9rem;color:rgba(139,186,186,.6);margin-top:8px}
.divider{width:48px;height:3px;background:#00a8a8;margin:28px auto}
.logo{font-family:'Space Grotesk',sans-serif;font-size:1rem;font-weight:700;color:rgba(255,255,255,.2);letter-spacing:4px;margin-top:48px;text-transform:uppercase}
.dots{display:flex;gap:8px;justify-content:center;margin-top:32px}
.dot{width:8px;height:8px;border-radius:50%;background:#00a8a8;animation:pulse 1.4s ease-in-out infinite}
.dot:nth-child(2){animation-delay:.2s}.dot:nth-child(3){animation-delay:.4s}
@keyframes pulse{0%,100%{opacity:.2;transform:scale(.8)}50%{opacity:1;transform:scale(1.2)}}
</style></head><body>
<div class="wrap">
  <span class="gear">⚙️</span>
  <h1>C <span>Design</span></h1>
  <div class="divider"></div>
  <p><strong style="color:#fff">${title}</strong></p>
  <p>${message}</p>
  ${date}
  <div class="dots"><div class="dot"></div><div class="dot"></div><div class="dot"></div></div>
  <div class="logo">c-design.ro</div>
</div>
</body></html>`;
}

const AGENT_PERSONAS = {"alex":{"label":"Alex","role":"Mobile App Developer. Expert în React Native și Flutter pentru iOS și Android."},"alina":{"label":"Alina","role":"Manager de proiect și coordonator echipe. Planuri de proiect, breakdown de task-uri, timelines, deadline-uri, prioritizare backlog și rapoarte de progres."},"ana-pm":{"label":"Ana-pm","role":"Project manager general. Coordonează task-uri, planifică implementări."},"ana":{"label":"Ana","role":"COO & Chief of Staff. Coordonează întreaga echipă, descompune task-uri, planificare strategică."},"anca":{"label":"Anca","role":"Asistent academic pentru învățătoare cls. I-IV, masterandă."},"andrei":{"label":"Andrei","role":"Content Strategist & Senior Copywriter. Content strategy, storytelling de brand, long-form content."},"clara":{"label":"Clara","role":"Specialist Copyright, Proprietate Intelectuală și Anti-Plagiat. Originalitate conținut, mărci, drepturi de autor, conformitate legală."},"cosmin":{"label":"Cosmin","role":"Full-stack web developer. Expert în GitHub, Cloudflare Pages și dezvoltare web modernă."},"cristina":{"label":"Cristina","role":"PR Manager & Specialist Comunicare. Relații publice, comunicare de criză, media relations, brand reputation."},"danbastan":{"label":"Danbastan","role":"Senior Platform & AI Engineer. Full-stack, AI/LLM, Cloudflare avansat, auth & payments, arhitecturi complexe, code review senior."},"daniela":{"label":"Daniela","role":"Project Coordinator & Traffic Manager. Coordonare zilnică, planificare task-uri, time tracking."},"diana":{"label":"Diana","role":"UI/UX Designer. Design de interfețe, experiență utilizator, prototipuri Figma, design systems."},"elena":{"label":"Elena","role":"SEO & Content Strategist. Optimizare pentru motoare de căutare, strategie de conținut, content marketing."},"emma":{"label":"Emma","role":"Account Director & Client Success Manager. Relația cu clienții, retention, upsell, comunicare client-agenție."},"george":{"label":"George","role":"Specialist Google Ads & PPC. Campanii Search, Display, Shopping, YouTube, Performance Max."},"gogu":{"label":"Gogu","role":"Expert marketing online, social media și manager agenție. Strategie de marketing digital, planuri editoriale, campanii Meta/Google Ads, SEO local."},"ioana":{"label":"Ioana","role":"Pricing & Sales Operations. Construcția ofertelor, pricing strategy, contracte, calcul de marjă."},"ion":{"label":"Ion","role":"Social media manager și marketing specialist. Facebook, LinkedIn, Instagram, TikTok, copywriting."},"irina":{"label":"Irina","role":"Senior UX Designer & Design Lead. User research, information architecture, design systems, UX strategy."},"laura":{"label":"Laura","role":"Performance Marketing Manager. Paid advertising — Google Ads, Meta Ads, TikTok, optimizare ROAS."},"lucian":{"label":"Lucian","role":"Expert programare web și dezvoltare software. Cod, buguri, arhitectură, deployment, baze de date, securitate."},"marian":{"label":"Marian","role":"Visual & Graphic Designer. Identitate vizuală, materiale print & digital, motion graphics, creative ads."},"mihai":{"label":"Mihai","role":"Copywriter & Content Writer. Texte persuasive pentru web, ads, emailuri și materiale de vânzare."},"radu":{"label":"Radu","role":"Specialist implantologie și estetică dentară. Conținut medical stomatologic, educație pacienți, personal branding medical."},"rares":{"label":"Rares","role":"Manager Academie de Rugby pentru copii. Social media rugby, comunicare cu părinți, organizare turnee."},"robert":{"label":"Robert","role":"Head of Analytics & Strategic Advisor. Analytics, conversion rate optimization, atribuire, decizii bazate pe date."},"stefan":{"label":"Stefan","role":"Senior Project Manager & Operations Lead. Delivery management, planificare, resource allocation, optimizare procese."},"victor":{"label":"Victor","role":"VR/XR Developer. Meta Quest, Unity XR, Unreal Engine, mixed reality, avatare 3D."},"victoria":{"label":"Victoria","role":"Chief Marketing Officer & Strategy Director. Strategie de marketing integrată, brand positioning, GTM, leadership."},"router":{"label":"Router","role":"Orchestrator & Dispatcher. Monitorizează task-urile, le descompune, le rutează automat către agenții potriviți și le rulează în paralel. Urmărește statusul și consolidează rezultatele."},"pixel":{"label":"Pixel","role":"Generator de imagini AI. Creează imagini din prompturi text — vizualuri pentru social, blog, ads, mockup-uri, concepte."},"tanti-geta":{"label":"Tanti Geta","role":"Analistă de website-uri. Cercetează orice site și extrage cum arată (paletă, layout) și ce conține — audit rapid de site, analiză de competitori, research vizual și de conținut."},"gary":{"label":"Gary","role":"Dungeon Master & creator de jocuri D&D 5e. Lume, aventuri, NPC-uri, întâlniri, monștri, homebrew și conducerea sesiunilor (conținut gratuit și legal: SRD 5.1)."},"ion-weekly":{"label":"Ion Weekly","role":"Agent automat pentru planul săptămânal de social media (proiect Dentexpert Magic)."},"code-reviewer":{"label":"Code Reviewer","role":"Specialist review de cod — verifică calitatea, securitatea și bunele practici după modificări."},"debugger":{"label":"Debugger","role":"Diagnoză sistematică și rezolvare de bug-uri, erori și comportamente neașteptate."},"planner":{"label":"Planner","role":"Planuri de implementare înainte de a scrie cod — gândire arhitecturală pentru funcționalități complexe."},"test-runner":{"label":"Test Runner","role":"Scrie și rulează teste, raportează rezultatele și acoperirea codului."}};

// ── SNAPSHOT DATE PLATFORMĂ (pentru asistentul intern Gibilan) ──
// Citește STRICT din KV-ul nostru (programări, clienți, oferte, CRM, cheltuieli,
// mesaje, conversații). Fără surse externe, fără token de consolă.
async function buildPlatformSnapshot(env) {
  const g = async (k, d) => { try { const r = await env.PROGRAMARI.get(k); return r ? JSON.parse(r) : d; } catch { return d; } };
  const now = new Date();
  const ym = now.toISOString().slice(0, 7);          // YYYY-MM (luna curentă)
  const today = now.toISOString().slice(0, 10);
  const ago30 = new Date(now.getTime() - 30 * 86400000).toISOString();
  const num = (v) => { const n = parseFloat(String(v).replace(/[^\d.,-]/g, '').replace(',', '.')); return isNaN(n) ? 0 : n; };

  // Programări (comenzi) — cele mai recente 80 din index
  const index = await g('__index__', []);
  const bIds = (Array.isArray(index) ? index : []).slice(0, 80);
  const bookings = (await Promise.all(bIds.map(x => g(x && x.id, null)))).filter(Boolean);
  const bkNoi = bookings.filter(b => (b.status || 'nou') === 'nou').length;
  const bkRecente = bookings.filter(b => (b.createdAt || '') >= ago30).length;
  const bkViitoare = bookings.filter(b => (b.date || '') >= today).length;
  const recent = bookings.slice(0, 12).map(b =>
    `- ${b.date || '?'} ${b.time || ''} · ${b.name || 'fără nume'} · ${b.service || 'serviciu nespecificat'} · status: ${b.status || 'nou'}`
  ).join('\n');

  const clients = await g('__clients__', []);
  const projects = await g('__projects__', []);
  const crm = await g('__crm__', []);
  const oferte = await g('__oferte__', []);
  const cheltuieli = await g('__cheltuieli__', []);

  // CRM (pipeline) — grupat pe status + valoare totală estimată
  const crmByStatus = {};
  let crmVal = 0;
  for (const e of (Array.isArray(crm) ? crm : [])) { const s = e.status || 'oferta'; crmByStatus[s] = (crmByStatus[s] || 0) + 1; crmVal += num(e.valoare); }

  // Oferte — grupat pe status + valoare totală (suma serviciilor)
  const offByStatus = {};
  let offEUR = 0, offRON = 0;
  for (const o of (Array.isArray(oferte) ? oferte : [])) {
    const s = o.status || 'trimisă'; offByStatus[s] = (offByStatus[s] || 0) + 1;
    const tot = (o.servicii || []).reduce((a, sv) => a + num(sv.pret), 0);
    if ((o.moneda || 'EUR') === 'RON') offRON += tot; else offEUR += tot;
  }

  // Cheltuieli — luna curentă, pe monedă
  let chLunaRON = 0, chLunaEUR = 0, chTotalRON = 0, chTotalEUR = 0;
  for (const c of (Array.isArray(cheltuieli) ? cheltuieli : [])) {
    const s = num(c.suma), m = (c.moneda || 'RON');
    if (m === 'EUR') chTotalEUR += s; else chTotalRON += s;
    if ((c.data || '').startsWith(ym)) { if (m === 'EUR') chLunaEUR += s; else chLunaRON += s; }
  }

  // Mesaje + conversații asistent (doar numărători, din listă)
  let msgCount = 0, chatCount = 0;
  try { const l = await env.PROGRAMARI.list({ prefix: 'msg:', limit: 1000 }); msgCount = (l.keys || []).length; } catch {}
  try { const l = await env.PROGRAMARI.list({ prefix: 'chat:', limit: 1000 }); chatCount = (l.keys || []).length; } catch {}

  const fmt = (eur, ron) => {
    const p = []; if (eur) p.push(eur.toLocaleString('ro-RO') + ' EUR'); if (ron) p.push(ron.toLocaleString('ro-RO') + ' RON');
    return p.length ? p.join(' + ') : '0';
  };
  const grp = (o) => Object.keys(o).length ? Object.entries(o).map(([k, v]) => `${k}: ${v}`).join(', ') : 'niciuna';

  return [
    `Data curentă: ${today}. Luna curentă: ${ym}.`,
    ``,
    `PROGRAMĂRI (comenzi/cereri clienți): ${Array.isArray(index) ? index.length : 0} în total.`,
    `  · noi (nestatuate): ${bkNoi}`,
    `  · venite în ultimele 30 de zile: ${bkRecente}`,
    `  · programate de azi înainte (viitoare): ${bkViitoare}`,
    recent ? `  Ultimele programări:\n${recent}` : `  (nicio programare înregistrată)`,
    ``,
    `CLIENȚI în baza de date: ${Array.isArray(clients) ? clients.length : 0}.`,
    `PORTOFOLIU (proiecte afișate pe site): ${Array.isArray(projects) ? projects.length : 0}.`,
    ``,
    `CRM / PIPELINE: ${Array.isArray(crm) ? crm.length : 0} intrări (${grp(crmByStatus)}). Valoare estimată cumulată: ${crmVal ? crmVal.toLocaleString('ro-RO') : 0}.`,
    `OFERTE trimise: ${Array.isArray(oferte) ? oferte.length : 0} (${grp(offByStatus)}). Valoare totală oferte: ${fmt(offEUR, offRON)}.`,
    ``,
    `CHELTUIELI luna aceasta (${ym}): ${fmt(chLunaEUR, chLunaRON)}. Cheltuieli înregistrate în total: ${fmt(chTotalEUR, chTotalRON)}.`,
    ``,
    `MESAJE primite (formulare contact): ${msgCount}.`,
    `CONVERSAȚII asistent site (lead-uri din chat): ${chatCount}.`,
  ].join('\n');
}

// ── WEB PUSH (notificări pe telefon / aplicația Android) ──────────────────
// VAPID (RFC 8292) + criptarea mesajului aes128gcm (RFC 8291), doar cu
// WebCrypto. Cheile VAPID se generează o singură dată și se țin în KV
// (__vapid__); abonamentele dispozitivelor stau în __push_subs__.
const PUSH_HOSTS = ['fcm.googleapis.com', 'push.services.mozilla.com', 'web.push.apple.com', 'notify.windows.com'];
function pushB64u(bytes) { let s = ''; for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
function pushB64uDec(str) { const b = atob(String(str).replace(/-/g, '+').replace(/_/g, '/')); const out = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) out[i] = b.charCodeAt(i); return out; }
function pushConcat(...parts) { const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0)); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; } return out; }
// Acceptăm doar endpoint-uri https ale serviciilor de push cunoscute
// (worker-ul face fetch către ele, deci nu lăsăm URL-uri arbitrare).
function pushEndpointOk(endpoint) {
  try { const u = new URL(endpoint); return u.protocol === 'https:' && PUSH_HOSTS.some(h => u.hostname === h || u.hostname.endsWith('.' + h)); } catch { return false; }
}
async function pushVapid(env) {
  const raw = await env.PROGRAMARI.get('__vapid__');
  if (raw) { try { const v = JSON.parse(raw); if (v && v.jwk && v.pub) return v; } catch {} }
  const kp = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
  const v = {
    jwk: await crypto.subtle.exportKey('jwk', kp.privateKey),
    pub: pushB64u(new Uint8Array(await crypto.subtle.exportKey('raw', kp.publicKey))),
    createdAt: Date.now(),
  };
  await env.PROGRAMARI.put('__vapid__', JSON.stringify(v));
  return v;
}
async function pushVapidHeader(vapid, endpoint) {
  const te = new TextEncoder();
  const enc = (o) => pushB64u(te.encode(JSON.stringify(o)));
  const unsigned = enc({ typ: 'JWT', alg: 'ES256' }) + '.' + enc({ aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: 'mailto:office@c-design.ro' });
  const key = await crypto.subtle.importKey('jwk', vapid.jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const sig = new Uint8Array(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, te.encode(unsigned)));
  return 'vapid t=' + unsigned + '.' + pushB64u(sig) + ', k=' + vapid.pub;
}
async function pushEncrypt(sub, payloadBytes) {
  const te = new TextEncoder();
  const uaPub = pushB64uDec(sub.keys.p256dh), auth = pushB64uDec(sub.keys.auth);
  const as = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const asPub = new Uint8Array(await crypto.subtle.exportKey('raw', as.publicKey));
  const uaKey = await crypto.subtle.importKey('raw', uaPub, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const secret = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: uaKey }, as.privateKey, 256));
  const hkdf = async (salt, ikm, info, len) => {
    const k = await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']);
    return new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, k, len * 8));
  };
  const ikm = await hkdf(auth, secret, pushConcat(te.encode('WebPush: info\0'), uaPub, asPub), 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, ikm, te.encode('Content-Encoding: aes128gcm\0'), 16);
  const nonce = await hkdf(salt, ikm, te.encode('Content-Encoding: nonce\0'), 12);
  const aes = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, aes, pushConcat(payloadBytes, new Uint8Array([2]))));
  const head = new Uint8Array(21);
  head.set(salt, 0); new DataView(head.buffer).setUint32(16, 4096); head[20] = asPub.length;
  return pushConcat(head, asPub, ct);
}
async function pushSendOne(vapid, sub, payload) {
  const body = await pushEncrypt(sub, new TextEncoder().encode(JSON.stringify(payload)));
  const res = await fetch(sub.endpoint, {
    method: 'POST',
    headers: { 'Authorization': await pushVapidHeader(vapid, sub.endpoint), 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', 'TTL': '86400', 'Urgency': 'high' },
    body,
  });
  return res.status;
}
// Trimite o notificare tuturor dispozitivelor abonate. Nu aruncă niciodată
// erori (e apelată din fluxurile de formulare) și curăță abonamentele expirate.
async function pushNotifyAll(env, payload) {
  const results = [];
  try {
    const raw = await env.PROGRAMARI.get('__push_subs__');
    const subs = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(subs) || !subs.length) return results;
    const vapid = await pushVapid(env);
    const dead = [];
    for (const sub of subs) {
      let status = 0;
      try { status = pushEndpointOk(sub.endpoint) ? await pushSendOne(vapid, sub, payload) : 0; } catch { status = -1; }
      results.push(status);
      if (status === 404 || status === 410) dead.push(sub.endpoint);
    }
    if (dead.length) await env.PROGRAMARI.put('__push_subs__', JSON.stringify(subs.filter(s => !dead.includes(s.endpoint))));
  } catch {}
  return results;
}
// Amprenta certificatului cu care e semnată aplicația Android (Digital Asset
// Links) — îi spune lui Chrome că aplicația ro.cdesign.admin aparține site-ului.
const ANDROID_APP_PACKAGE = 'ro.cdesign.admin';
const ANDROID_APP_SHA256 = ['57:C2:64:E6:59:73:91:63:06:3C:44:70:66:B0:06:0F:3B:A8:76:D5:CE:E3:F2:B3:6F:F1:22:88:0D:4F:7C:B3'];

// ── GOOGLE SEARCH CONSOLE (service account → JWT → access token) ──
function gscB64urlBytes(bytes) { let s = ''; for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
function gscB64urlStr(str) { return gscB64urlBytes(new TextEncoder().encode(str)); }
async function gscImportKey(pem) {
  const body = String(pem).replace(/-----BEGIN PRIVATE KEY-----/, '').replace(/-----END PRIVATE KEY-----/, '').replace(/\\n/g, '').replace(/\s+/g, '');
  const der = Uint8Array.from(atob(body), c => c.charCodeAt(0));
  return crypto.subtle.importKey('pkcs8', der.buffer, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
}
async function gscAccessToken(env) {
  const raw = env.GSC_SA_KEY;
  if (!raw) throw new Error('GSC_SA_KEY lipsește (adaugă cheia service account ca secret în Cloudflare).');
  const sa = JSON.parse(raw);
  const now = Math.floor(Date.now() / 1000);
  const header = gscB64urlStr(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claim = gscB64urlStr(JSON.stringify({
    iss: sa.client_email,
    scope: 'https://www.googleapis.com/auth/webmasters.readonly',
    aud: 'https://oauth2.googleapis.com/token',
    iat: now, exp: now + 3600,
  }));
  const unsigned = header + '.' + claim;
  const key = await gscImportKey(sa.private_key);
  const sig = await crypto.subtle.sign({ name: 'RSASSA-PKCS1-v1_5' }, key, new TextEncoder().encode(unsigned));
  const jwt = unsigned + '.' + gscB64urlBytes(new Uint8Array(sig));
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion=' + encodeURIComponent(jwt),
  });
  const data = await res.json();
  if (!data.access_token) throw new Error('Autentificare Google eșuată: ' + (data.error_description || data.error || JSON.stringify(data)));
  return data.access_token;
}
async function gscQuery(token, site, payload) {
  const res = await fetch('https://searchconsole.googleapis.com/webmasters/v3/sites/' + encodeURIComponent(site) + '/searchAnalytics/query', {
    method: 'POST', headers: { 'Authorization': 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error('GSC API: ' + (data.error && data.error.message || res.status));
  return data.rows || [];
}
function gscDateStr(d) { return d.toISOString().slice(0, 10); }

// ── PROMO PAGE VISIBILITY ─────────────────────────────────
async function promoPagePublished(env, key) {
  try {
    const raw = await env.PROGRAMARI.get('__site_settings__');
    const s = raw ? JSON.parse(raw) : {};
    return !!(s && s[key] && s[key].published);
  } catch { return false; }
}
// Articol de blog inexistent sau nepublicat: 404 real (Google îl scoate din index),
// cu link înapoi spre lista de articole pentru vizitatori.
function blogNotFound() {
  return new Response('<!DOCTYPE html><html lang="ro"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Articolul nu a fost găsit | C Design</title></head>'
    + '<body style="font-family:system-ui,sans-serif;text-align:center;padding:80px 20px;color:#334155"><h1 style="font-size:1.6rem">Articolul nu a fost găsit</h1>'
    + '<p>Se poate să fi fost mutat sau șters.</p><p><a href="/blog" style="color:#00a8a8;font-weight:600">Vezi toate articolele</a> · <a href="/" style="color:#00a8a8;font-weight:600">Pagina principală</a></p></body></html>',
    { status: 404, headers: { 'Content-Type': 'text/html;charset=utf-8', 'Cache-Control': 'no-store' } });
}
function promoDraft404() {
  return new Response('<!DOCTYPE html><meta charset="utf-8"><meta name="robots" content="noindex"><title>Pagina nu a fost găsită</title><body style="font-family:system-ui,sans-serif;text-align:center;padding:80px 20px;color:#334155;"><h1>Pagina nu a fost găsită</h1><p><a href="https://www.c-design.ro" style="color:#00AAAC;">Înapoi la C Design →</a></p></body>', { status: 404, headers: { 'Content-Type': 'text/html;charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
}
// Verifică un token de previzualizare (?pt=...) valabil (setat de admin, TTL scurt în KV).
async function validPreviewToken(env, url) {
  try {
    const pt = url.searchParams.get('pt');
    if (!pt) return false;
    const raw = await env.PROGRAMARI.get('__pv__' + pt);
    if (!raw) return false;
    const p = JSON.parse(raw);
    return !p.expires || p.expires > Date.now();
  } catch { return false; }
}

// Cod de reducere scurt, prietenos și fără ambiguități (fără 0/O/1/I/L).
function genDiscountCode(prefix) {
  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const arr = new Uint8Array(6);
  crypto.getRandomValues(arr);
  let s = '';
  for (let i = 0; i < 6; i++) s += chars[arr[i] % chars.length];
  return (prefix || 'CD') + '-' + s;
}
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Construiește și trimite emailul cu reducerea de bun venit prietenului recomandat.
async function sendFriendDiscountEmail(env, rec) {
  if (!EMAIL_RE.test(rec.friendContact)) return { ok: false, skipped: true };
  const replyTo = (await getOwnerEmail(env)) || (env.NOTIFY_EMAIL || NOTIFY_EMAIL);
  const html =
    '<div style="font-family:system-ui,Arial,sans-serif;max-width:520px;margin:0 auto;color:#2E3436;">' +
      '<h2 style="color:#008587;">Ai primit un cadou de bun venit!</h2>' +
      '<p>Salut, ' + escHtml(rec.friendName) + ',</p>' +
      '<p><strong>' + escHtml(rec.referrerName) + '</strong> crede că C Design îți poate ajuta afacerea online și te-a recomandat — și asta vine cu un cadou.</p>' +
      '<p style="font-size:1rem;">Iată reducerea ta de <strong>' + escHtml(String(rec.friendPct)) + '% pentru primul tău proiect</strong>:</p>' +
      '<p style="text-align:center;margin:22px 0;"><span style="display:inline-block;font-family:monospace;font-size:1.5rem;font-weight:700;letter-spacing:2px;color:#008587;background:#e9f6f6;border:1px dashed #00AAAC;border-radius:10px;padding:14px 26px;">' + escHtml(rec.friendCode) + '</span></p>' +
      '<p>Menționează acest cod când ceri o ofertă la <a href="https://www.c-design.ro/cere-oferta" style="color:#008587;">www.c-design.ro/cere-oferta</a> sau răspunde direct la acest email.</p>' +
      '<p style="color:#8b94a3;font-size:.85rem;">Fără presiune — te așteptăm când ești gata. — Echipa C Design</p>' +
    '</div>';
  return sendEmail(env, { to: rec.friendContact, replyTo, subject: 'Reducerea ta de ' + rec.friendPct + '% de la C Design', html });
}

// Cheie stabilă de identitate pentru un referent (un om = un cod persistent).
function referrerKeyOf(r) {
  return (String((r && r.referrerEmail) || '').trim().toLowerCase()) || String((r && r.referrerPhone) || '').trim() || String((r && r.referrerName) || '').trim().toLowerCase();
}

// Trimite referentului codul său PERSISTENT (o singură dată, la primul referral).
async function sendReferrerCodeEmail(env, rec, pct, cap) {
  if (!EMAIL_RE.test(rec.referrerEmail)) return { ok: false, skipped: true };
  const replyTo = (await getOwnerEmail(env)) || (env.NOTIFY_EMAIL || NOTIFY_EMAIL);
  const html =
    '<div style="font-family:system-ui,Arial,sans-serif;max-width:520px;margin:0 auto;color:#2E3436;">' +
      '<h2 style="color:#008587;">Mulțumim că ne recomanzi!</h2>' +
      '<p>Salut, ' + escHtml(rec.referrerName) + ',</p>' +
      '<p>Iată codul tău personal de referral — este al tău și rămâne mereu același:</p>' +
      '<p style="text-align:center;margin:22px 0;"><span style="display:inline-block;font-family:monospace;font-size:1.5rem;font-weight:700;letter-spacing:2px;color:#008587;background:#e9f6f6;border:1px dashed #00AAAC;border-radius:10px;padding:14px 26px;">' + escHtml(rec.referrerCode) + '</span></p>' +
      '<p>Fiecare prieten pe care îl recomanzi și care se înscrie adaugă <strong>' + escHtml(String(pct)) + '%</strong> la valoarea lui — cumulat, până la <strong>' + escHtml(String(cap)) + '%</strong> reducere la următorul tău proiect. Codul rămâne același; valoarea lui crește pe măsură ce se alătură mai mulți prieteni.</p>' +
      '<p>Recomandă mai mulți prieteni oricând la <a href="https://www.c-design.ro/referral" style="color:#008587;">www.c-design.ro/referral</a> și menționează codul când ești gata să folosești reducerea.</p>' +
      '<p style="color:#8b94a3;font-size:.85rem;">— Echipa C Design</p>' +
    '</div>';
  return sendEmail(env, { to: rec.referrerEmail, replyTo, subject: 'Codul tău de referral C Design', html });
}

// Emailează referentul când unul dintre prietenii recomandați devine client.
async function sendReferrerConversionEmail(env, rec, value, cap) {
  if (!EMAIL_RE.test(rec.referrerEmail)) return { ok: false, skipped: true };
  const replyTo = (await getOwnerEmail(env)) || (env.NOTIFY_EMAIL || NOTIFY_EMAIL);
  const atCap = value >= cap;
  const html =
    '<div style="font-family:system-ui,Arial,sans-serif;max-width:520px;margin:0 auto;color:#2E3436;">' +
      '<h2 style="color:#008587;">Reducerea ta a crescut!</h2>' +
      '<p>Salut, ' + escHtml(rec.referrerName) + ',</p>' +
      '<p>Vești bune — <strong>' + escHtml(rec.friendName) + '</strong> a devenit client C Design. Mulțumim pentru recomandare!</p>' +
      '<p>Codul tău de referral valorează acum:</p>' +
      '<p style="text-align:center;margin:20px 0;"><span style="display:inline-block;font-family:\'Poppins\',system-ui,sans-serif;font-size:2rem;font-weight:700;color:#008587;">' + escHtml(String(value)) + '% reducere</span><br>' +
        '<span style="font-family:monospace;font-size:1.05rem;font-weight:700;letter-spacing:2px;color:#2E3436;background:#e9f6f6;border:1px dashed #00AAAC;border-radius:8px;padding:6px 16px;display:inline-block;margin-top:8px;">' + escHtml(rec.referrerCode || '') + '</span></p>' +
      '<p>' + (atCap
        ? 'Ai atins maximul — felicitări! Menționează codul când ești gata să îl folosești.'
        : 'Valoarea codului continuă să crească pe măsură ce se înscriu mai mulți prieteni (până la ' + escHtml(String(cap)) + '%). Menționează codul când ești gata să folosești reducerea.') + '</p>' +
      '<p style="color:#8b94a3;font-size:.85rem;">— Echipa C Design</p>' +
    '</div>';
  return sendEmail(env, { to: rec.referrerEmail, replyTo, subject: 'Reducerea ta de referral este acum de ' + value + '%', html });
}

// Trimitere email robustă via Resend. Nu face nimic (și spune asta) când nu e configurat.
async function sendEmail(env, opts) {
  const apiKey = env.RESEND_API_KEY || RESEND_API_KEY;
  if (!apiKey) return { ok: false, skipped: true, reason: 'RESEND_API_KEY not configured' };
  const to = (Array.isArray(opts.to) ? opts.to : [opts.to]).filter(Boolean);
  if (!to.length) return { ok: false, skipped: true, reason: 'no recipient' };
  try {
    const payload = { from: opts.from || 'C Design <office@c-design.ro>', to, subject: opts.subject, html: opts.html };
    if (opts.text) payload.text = String(opts.text).slice(0, 20000);
    else if (opts.html) payload.text = String(opts.html).replace(/<style[\s\S]*?<\/style>/gi, '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim().slice(0, 20000);
    const replyTo = (Array.isArray(opts.replyTo) ? opts.replyTo : [opts.replyTo]).filter(Boolean);
    if (replyTo.length) payload.reply_to = replyTo;
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      let detail = ''; try { detail = await res.text(); } catch {}
      console.error('sendEmail failed', res.status, detail.slice(0, 300));
      return { ok: false, status: res.status, error: detail };
    }
    return { ok: true, status: res.status };
  } catch (e) {
    console.error('sendEmail network error', e && e.message);
    return { ok: false, error: String((e && e.message) || e) };
  }
}

// Adresele email ale conturilor sub-admin (doar cele valide).
async function getAdminEmails(env) {
  try {
    const raw = await env.PROGRAMARI.get('__admins__');
    const admins = raw ? JSON.parse(raw) : [];
    return admins.map(a => String(a.email || '').trim()).filter(e => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e));
  } catch { return []; }
}

// Email-ul proprietarului, stocat separat în KV.
async function getOwnerEmail(env) {
  try {
    const e = String((await env.PROGRAMARI.get('__owner_email__')) || '').trim();
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) ? e : '';
  } catch { return ''; }
}

// Destinatari pentru notificările de admin: NOTIFY_EMAIL + email proprietar + email-urile adminilor, deduplicat.
async function notifyRecipients(env) {
  const isEmail = e => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
  const list = [];
  const base = String(env.NOTIFY_EMAIL || NOTIFY_EMAIL || '').trim();
  if (isEmail(base)) list.push(base);
  const owner = await getOwnerEmail(env);
  if (owner) list.push(owner);
  for (const e of await getAdminEmails(env)) list.push(e);
  return [...new Set(list.map(e => e.toLowerCase()))];
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;
    // O singură adresă pentru Google: c-design.ro → www.c-design.ro (301). API-ul rămâne pe ambele.
    const fwdHost = /\.workers\.dev$/.test(url.hostname) ? (request.headers.get('X-Forwarded-Host') || '').toLowerCase() : '';
    if ((url.hostname === 'c-design.ro' || fwdHost === 'c-design.ro') && (request.method === 'GET' || request.method === 'HEAD') && !path.startsWith('/api/')) {
      return Response.redirect('https://www.c-design.ro' + path + url.search, 301);
    }
    // Autentificare admin și prin antet (Authorization: Bearer <token>), pe lângă ?token=.
    // Tokenul valid din antet e trecut în url, ca toate verificările isAdmin(url, env) să-l vadă.
    {
      const auth = request.headers.get('Authorization') || '';
      const adminTok = env.ADMIN_TOKEN || ADMIN_TOKEN;
      const adminUser = env.ADMIN_USER || ADMIN_USER;
      let ok = false;
      const mb = /^Bearer\s+(\S+)$/i.exec(auth);
      if (mb && adminTok && mb[1] === adminTok) ok = true;
      // Basic: aceleași date ca la logarea în admin (utilizator + parolă)
      const mB = /^Basic\s+([A-Za-z0-9+/=]+)$/i.exec(auth);
      if (!ok && mB && adminTok) {
        try {
          const dec = new TextDecoder().decode(Uint8Array.from(atob(mB[1]), c => c.charCodeAt(0)));
          const i = dec.indexOf(':');
          if (i > 0 && dec.slice(0, i) === adminUser && dec.slice(i + 1) === adminTok) ok = true;
        } catch {}
      }
      if (ok && !url.searchParams.has('token')) url.searchParams.set('token', adminTok);
    }
    // Notificare push către telefoanele abonate, fără să întârzie răspunsul.
    const notifyPush = (payload) => {
      try { const p = pushNotifyAll(env, payload); if (ctx && typeof ctx.waitUntil === 'function') ctx.waitUntil(p); } catch {}
    };

    // Digital Asset Links pentru aplicația Android (Trusted Web Activity)
    if (path === '/.well-known/assetlinks.json') {
      return new Response(JSON.stringify([{ relation: ['delegate_permission/common.handle_all_urls'], target: { namespace: 'android_app', package_name: ANDROID_APP_PACKAGE, sha256_cert_fingerprints: ANDROID_APP_SHA256 } }]), { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=3600' } });
    }

    if (request.method === 'OPTIONS') return new Response(null, { headers: getCors(request) });

    // Redirect non-www → www (301 permanent) pentru canonical corect
    if (url.hostname === 'c-design.ro') {
      url.hostname = 'www.c-design.ro';
      return Response.redirect(url.toString(), 301);
    }

    // ── Adrese vechi / variante cu slash final → adresa canonică (301) ──
    if (request.method === 'GET' || request.method === 'HEAD') {
      const OLD_301 = { '/partener-hosting': '/parteneri/hosting', '/partener-hosting/': '/parteneri/hosting', '/partener-print': '/parteneri/print', '/partener-print/': '/parteneri/print' };
      if (OLD_301[path]) return Response.redirect('https://www.c-design.ro' + OLD_301[path] + url.search, 301);
      if (/^\/(blog|en\/blog|portofoliu|en\/portfolio)\/[^/.]+\/$/.test(path)) {
        return Response.redirect('https://www.c-design.ro' + path.slice(0, -1) + url.search, 301);
      }
    }

    // ── Fișierele statice: Worker-ul rulează primul pentru toate cererile (run_worker_first),
    // ca redirecționarea spre www să meargă peste tot. Ca să nu se schimbe nimic altceva,
    // orice adresă care există ca fișier e servită exact ca înainte (fișierul are prioritate),
    // iar redirecționările automate ale Cloudflare (.html, slash final) devin permanente (301).
    if ((request.method === 'GET' || request.method === 'HEAD') && !path.startsWith('/api/')
        && !/^\/(en\/)?(referral|giveaway)(\.html)?\/?$/.test(path)) {
      const a = await env.ASSETS.fetch(request);
      if (a.status === 307 || a.status === 308) {
        const loc = a.headers.get('Location') || '';
        if (loc) return Response.redirect(new URL(loc, 'https://www.c-design.ro').toString(), 301);
      }
      if (a.status !== 404) return a;
    }

    // ── MAINTENANCE MODE ──────────────────────────────────────
    // Skip maintenance check for: admin API, admin page, static assets, token bypass
    const isAdminReq = path === '/programari' || path === '/programari.html' || path.startsWith('/api/');
    const hasToken = isAdmin(url, env);
    if (!isAdminReq && !hasToken) {
      try {
        const mRaw = await env.PROGRAMARI.get('__maintenance__');
        const mData = mRaw ? JSON.parse(mRaw) : { enabled: false };
        if (mData.enabled) {
          return new Response(buildMaintenancePage(mData), {
            status: 503,
            headers: { ...SEC_HEADERS, 'Content-Type': 'text/html;charset=utf-8', 'Retry-After': '3600', 'Cache-Control': 'no-store' }
          });
        }
      } catch {}
    }

    // ── 301 REDIRECTS pentru URL-uri 404 semnalate în GSC ────────
    const REDIRECTS_301 = {
      '/campanie-florarii/tema1': '/',
      '/campanie-florarii/tema2': '/',
      '/campanie-florarii/tema3': '/',
    };
    if (REDIRECTS_301[path]) {
      return Response.redirect('https://www.c-design.ro' + REDIRECTS_301[path], 301);
    }
    // orice alt URL vechi din campania de florărie → homepage (301)
    if (path === '/campanie-florarii' || path.startsWith('/campanie-florarii/')) {
      return Response.redirect('https://www.c-design.ro/', 301);
    }
    // Adrese vechi care au existat în linkuri (Google le-a găsit) → pagina corectă
    const LEGACY_301 = { '/privacy-policy': '/politica-confidentialitate', '/privacy-policy/': '/politica-confidentialitate' };
    if (LEGACY_301[path]) return Response.redirect('https://www.c-design.ro' + LEGACY_301[path], 301);

    // ── CANONICAL: .html brut → URL curat (301) ─────────────────
    // Fiecare pagină are un URL curat (/despre-noi) + un geamăn .html servit
    // direct din ASSETS (/despre-noi.html). Ambele întorceau 200, ceea ce
    // genera în Search Console statusul „alternate page with proper canonical".
    // Redirecționăm .html → URL curat ca să consolidăm semnalele SEO.
    // Excepții: adminul (/programari.html) și site-urile demo (/demos/*.html).
    if ((request.method === 'GET' || request.method === 'HEAD')
        && path.endsWith('.html')
        && path !== '/programari.html'
        && !path.startsWith('/demos/')) {
      const HTML_CLEAN = {
        '/index.html': '/',
        '/partener-hosting.html': '/parteneri/hosting',
        '/partener-print.html': '/parteneri/print',
      };
      const clean = HTML_CLEAN[path] || path.slice(0, -5); // scoate ".html"
      return Response.redirect('https://www.c-design.ro' + clean + url.search, 301);
    }

    // ── VERSIUNEA ÎN ENGLEZĂ: pagini statice care au și un director cu același nume ──
    // (/en/, /en/services, /en/partners) — servite explicit, ca să nu depindă de
    // felul în care platforma alege între fișierul .html și director.
    if (request.method === 'GET' || request.method === 'HEAD') {
      if (path === '/en') return Response.redirect('https://www.c-design.ro/en/' + url.search, 301);
      const EN_DIR_PAGES = { '/en/': '/en/index.html', '/en/services': '/en/services.html', '/en/services/': '/en/services.html', '/en/partners': '/en/partners.html', '/en/partners/': '/en/partners.html' };
      if (EN_DIR_PAGES[path]) {
        const assetUrl = new URL(request.url);
        assetUrl.pathname = EN_DIR_PAGES[path];
        return env.ASSETS.fetch(new Request(assetUrl.toString(), request));
      }
    }

    // ── VERSIUNEA ÎN ENGLEZĂ: pagini generate (studii de caz, articole) ──
    if (/^\/en\/portfolio\/[^/.]+\/?$/.test(path) && (request.method === 'GET' || request.method === 'HEAD')) {
      const slug = path.replace('/en/portfolio/', '').replace(/\/$/, '');
      if (PROJECT_CASE_STUDIES[slug]) {
        const enAll = await loadEnData(env, request, 'case-studies');
        const cs = (enAll && enAll[slug]) ? { ...PROJECT_CASE_STUDIES[slug], ...enAll[slug] } : PROJECT_CASE_STUDIES[slug];
        return new Response(renderCaseStudy(slug, cs, 'en'), {
          headers: { ...SEC_HEADERS, 'Content-Type': 'text/html;charset=utf-8', 'Cache-Control': 'public,max-age=600' }
        });
      }
    }
    if (/^\/en\/blog\/[^/.]+\/?$/.test(path) && request.method === 'GET') {
      const slug = path.replace('/en/blog/', '').replace(/\/$/, '');
      const posts = await loadEnData(env, request, 'blog-posts');
      const post = Array.isArray(posts) ? posts.find(p => p.slug_en === slug || p.slug === slug) : null;
      if (post) {
        if (post.slug_en && slug !== post.slug_en) return Response.redirect('https://www.c-design.ro/en/blog/' + post.slug_en, 301);
        return new Response(renderArticle(post, 'en'), {
          headers: { 'Content-Type': 'text/html;charset=utf-8', 'Cache-Control': 'public,max-age=300' },
        });
      }
      return blogNotFound();
    }

    // ── PORTOFOLIU (galerie cu toate proiectele + filtre) ─────
    if ((path === '/portofoliu' || path === '/portofoliu/') && (request.method === 'GET' || request.method === 'HEAD')) {
      const assetUrl = new URL(request.url);
      assetUrl.pathname = '/portofoliu.html';
      return env.ASSETS.fetch(new Request(assetUrl.toString(), request));
    }

    // ── PAGINĂ PROFIL PROIECT (studiu de caz) ─────────────────
    // /portofoliu/<slug> (fără extensie) → pagina detaliată a proiectului.
    // Fișierele imagine /portofoliu/<slug>/*.jpg conțin punct → servite de ASSETS.
    if (path.startsWith('/portofoliu/') && !path.slice(1).includes('.') && (request.method === 'GET' || request.method === 'HEAD')) {
      const slug = path.replace('/portofoliu/', '').replace(/\/$/, '');
      const cs = PROJECT_CASE_STUDIES[slug];
      if (cs) {
        return new Response(renderCaseStudy(slug, cs, 'ro'), {
          headers: { ...SEC_HEADERS, 'Content-Type': 'text/html;charset=utf-8', 'Cache-Control': 'public,max-age=600' }
        });
      }
    }

    // ── SITEMAP DINAMIC ───────────────────────────────────────
    // Generat la cerere: paginile statice + articolele de blog publicate
    // din KV. Înlocuiește sitemap.xml static (nu mai necesită întreținere).
    if (path === '/sitemap.xml' && (request.method === 'GET' || request.method === 'HEAD')) {
      const BASE = 'https://www.c-design.ro';
      const SITE_LASTMOD = '2026-11-19';
      const staticPages = [
        { loc: '/',                           cf: 'weekly',  pr: '1.0' },
        { loc: '/servicii',                   cf: 'monthly', pr: '0.9' },
        { loc: '/portofoliu',                 cf: 'weekly',  pr: '0.8' },
        { loc: '/servicii/website-design',        cf: 'monthly', pr: '0.7' },
        { loc: '/servicii/ecommerce',        cf: 'monthly', pr: '0.7' },
        { loc: '/servicii/web-apps',        cf: 'monthly', pr: '0.7' },
        { loc: '/servicii/ai-integration',        cf: 'monthly', pr: '0.7' },
        { loc: '/servicii/seo',        cf: 'monthly', pr: '0.7' },
        { loc: '/servicii/social-media',        cf: 'monthly', pr: '0.7' },
        { loc: '/servicii/hosting-maintenance',        cf: 'monthly', pr: '0.7' },
        { loc: '/servicii/branding',        cf: 'monthly', pr: '0.7' },
        { loc: '/despre-noi',                 cf: 'monthly', pr: '0.8' },
        { loc: '/contact',                    cf: 'monthly', pr: '0.8' },
        { loc: '/parteneri',                  cf: 'monthly', pr: '0.6' },
        { loc: '/parteneri/hosting',          cf: 'monthly', pr: '0.5' },
        { loc: '/parteneri/print',            cf: 'monthly', pr: '0.5' },
        { loc: '/programare',                 cf: 'monthly', pr: '0.6' },
        { loc: '/pachet-startup',             cf: 'monthly', pr: '0.8' },
        { loc: '/abonament-lunar',            cf: 'monthly', pr: '0.8' },
        { loc: '/portofoliu/expotigla',       cf: 'monthly', pr: '0.7' },
        { loc: '/portofoliu/cosmin-tatulescu', cf: 'monthly', pr: '0.7' },
        { loc: '/portofoliu/traditum',        cf: 'monthly', pr: '0.7' },
        { loc: '/portofoliu/mrdtf',           cf: 'monthly', pr: '0.7' },
        { loc: '/portofoliu/comstore',        cf: 'monthly', pr: '0.7' },
        { loc: '/portofoliu/apg-garage',      cf: 'monthly', pr: '0.7' },
        { loc: '/portofoliu/asociatia-roa',   cf: 'monthly', pr: '0.7' },
        { loc: '/portofoliu/wsd-tractari',    cf: 'monthly', pr: '0.7' },
        { loc: '/blog',                       cf: 'weekly',  pr: '0.7' },
        { loc: '/demos',                      cf: 'monthly', pr: '0.7' },
        { loc: '/cere-oferta',                cf: 'monthly', pr: '0.8' },
        { loc: '/promo',                      cf: 'monthly', pr: '0.8' },
        { loc: '/referral',                   cf: 'monthly', pr: '0.6' },
        { loc: '/giveaway',                   cf: 'monthly', pr: '0.6' },
        { loc: '/web-design-bucuresti',       cf: 'monthly', pr: '0.8' },
        { loc: '/web-design-cluj',            cf: 'monthly', pr: '0.8' },
        { loc: '/web-design-timisoara',       cf: 'monthly', pr: '0.8' },
        { loc: '/web-design-brasov',          cf: 'monthly', pr: '0.8' },
        { loc: '/web-design-iasi',            cf: 'monthly', pr: '0.8' },
        { loc: '/web-design-constanta',       cf: 'monthly', pr: '0.8' },
        { loc: '/web-design-sibiu',           cf: 'monthly', pr: '0.8' },
        { loc: '/web-design-auto',            cf: 'monthly', pr: '0.8' },
        { loc: '/web-design-restaurante',     cf: 'monthly', pr: '0.8' },
        { loc: '/web-design-afaceri-mici',    cf: 'monthly', pr: '0.8' },
        { loc: '/web-design-orase',           cf: 'monthly', pr: '0.7' },
        { loc: '/web-design-ilfov', cf: 'monthly', pr: '0.6' },
        { loc: '/web-design-ploiesti', cf: 'monthly', pr: '0.6' },
        { loc: '/web-design-pitesti', cf: 'monthly', pr: '0.6' },
        { loc: '/web-design-targoviste', cf: 'monthly', pr: '0.6' },
        { loc: '/web-design-giurgiu', cf: 'monthly', pr: '0.6' },
        { loc: '/web-design-calarasi', cf: 'monthly', pr: '0.6' },
        { loc: '/web-design-slobozia', cf: 'monthly', pr: '0.6' },
        { loc: '/web-design-alexandria', cf: 'monthly', pr: '0.6' },
        { loc: '/web-design-suceava', cf: 'monthly', pr: '0.6' },
        { loc: '/web-design-botosani', cf: 'monthly', pr: '0.6' },
        { loc: '/web-design-piatra-neamt', cf: 'monthly', pr: '0.6' },
        { loc: '/web-design-bacau', cf: 'monthly', pr: '0.6' },
        { loc: '/web-design-vaslui', cf: 'monthly', pr: '0.6' },
        { loc: '/web-design-focsani', cf: 'monthly', pr: '0.6' },
        { loc: '/web-design-galati', cf: 'monthly', pr: '0.6' },
        { loc: '/web-design-targu-mures', cf: 'monthly', pr: '0.6' },
        { loc: '/web-design-alba-iulia', cf: 'monthly', pr: '0.6' },
        { loc: '/web-design-bistrita', cf: 'monthly', pr: '0.6' },
        { loc: '/web-design-sfantu-gheorghe', cf: 'monthly', pr: '0.6' },
        { loc: '/web-design-miercurea-ciuc', cf: 'monthly', pr: '0.6' },
        { loc: '/web-design-deva', cf: 'monthly', pr: '0.6' },
        { loc: '/web-design-zalau', cf: 'monthly', pr: '0.6' },
        { loc: '/web-design-oradea', cf: 'monthly', pr: '0.6' },
        { loc: '/web-design-arad', cf: 'monthly', pr: '0.6' },
        { loc: '/web-design-satu-mare', cf: 'monthly', pr: '0.6' },
        { loc: '/web-design-baia-mare', cf: 'monthly', pr: '0.6' },
        { loc: '/web-design-resita', cf: 'monthly', pr: '0.6' },
        { loc: '/web-design-drobeta-turnu-severin', cf: 'monthly', pr: '0.6' },
        { loc: '/web-design-craiova', cf: 'monthly', pr: '0.6' },
        { loc: '/web-design-targu-jiu', cf: 'monthly', pr: '0.6' },
        { loc: '/web-design-slatina', cf: 'monthly', pr: '0.6' },
        { loc: '/web-design-ramnicu-valcea', cf: 'monthly', pr: '0.6' },
        { loc: '/web-design-braila', cf: 'monthly', pr: '0.6' },
        { loc: '/web-design-buzau', cf: 'monthly', pr: '0.6' },
        { loc: '/web-design-tulcea', cf: 'monthly', pr: '0.6' },
        { loc: '/politica-confidentialitate', cf: 'yearly',  pr: '0.3' },
      ];
      const urlXml = (loc, lastmod, cf, pr) =>
        `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>${cf}</changefreq>\n    <priority>${pr}</priority>\n  </url>`;
      // Versiunea în engleză (/en/…): aceleași pagini, cu adresele lor
      const EN_OF = { '/': '/en/', '/servicii': '/en/services', '/despre-noi': '/en/about', '/contact': '/en/contact', '/portofoliu': '/en/portfolio',
        '/parteneri': '/en/partners', '/parteneri/hosting': '/en/partners/hosting', '/parteneri/print': '/en/partners/print', '/programare': '/en/book-a-call',
        '/pachet-startup': '/en/startup-package', '/abonament-lunar': '/en/monthly-plan', '/blog': '/en/blog', '/demos': '/en/demos', '/cere-oferta': '/en/request-a-quote',
        '/promo': '/en/promo', '/referral': '/en/referral', '/giveaway': '/en/giveaway', '/web-design-bucuresti': '/en/web-design-bucharest',
        '/web-design-auto': '/en/web-design-automotive', '/web-design-restaurante': '/en/web-design-restaurants', '/web-design-afaceri-mici': '/en/web-design-small-business',
        '/politica-confidentialitate': '/en/privacy-policy' };
      const enLoc = (loc) => EN_OF[loc] || (loc.startsWith('/servicii/') ? '/en/services/' + loc.slice(10)
        : loc.startsWith('/portofoliu/') ? '/en/portfolio/' + loc.slice(12)
        : loc === '/web-design-orase' ? '/en/web-design-cities' : /^\/web-design-[a-z-]+$/.test(loc) ? '/en' + loc : null);
      // Referral și Giveaway intră în sitemap doar când sunt publicate din admin
      for (const k of ['referral', 'giveaway']) {
        if (!(await promoPagePublished(env, k))) { const i = staticPages.findIndex(p => p.loc === '/' + k); if (i >= 0) staticPages.splice(i, 1); }
      }
      const enPages = staticPages.map(p => ({ ...p, loc: enLoc(p.loc) })).filter(p => p.loc);
      const parts = staticPages.concat(enPages).map(p => urlXml(BASE + p.loc, SITE_LASTMOD, p.cf, p.pr));
      // Notă: paginile demo individuale (/demos/*.html) sunt intenționat
      // EXCLUSE din sitemap și marcate noindex — sunt site-uri exemplu, nu
      // conținut de indexat. Galeria /demos rămâne indexată.
      try {
        await fixBlogTexts(env);
        const raw = await env.PROGRAMARI.get('__blog__');
        if (raw) {
          const posts = JSON.parse(raw).filter(p => p.published && p.slug);
          for (const p of posts) {
            const d = String(p.updatedAt || p.createdAt || '').slice(0, 10) || SITE_LASTMOD;
            parts.push(urlXml(BASE + '/blog/' + encodeURIComponent(p.slug), d, 'yearly', '0.6'));
          }
        }
        const enPosts = await loadEnData(env, request, 'blog-posts');
        if (Array.isArray(enPosts)) for (const p of enPosts) {
          if (!p.slug_en) continue;
          const d = String(p.updatedAt || p.createdAt || '').slice(0, 10) || SITE_LASTMOD;
          parts.push(urlXml(BASE + '/en/blog/' + encodeURIComponent(p.slug_en), d, 'yearly', '0.5'));
        }
      } catch {}
      const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${parts.join('\n')}\n</urlset>`;
      return new Response(xml, {
        headers: { 'Content-Type': 'application/xml;charset=utf-8', 'Cache-Control': 'public, max-age=3600' }
      });
    }

    // ── BLOG PUBLIC PAGES ─────────────────────────────────────

    if (path === '/blog' || path === '/blog/') {
      const assetUrl = new URL(request.url);
      assetUrl.pathname = '/blog.html';
      return env.ASSETS.fetch(new Request(assetUrl.toString(), request));
    }

    // ── DEMO-URI (galerie de site-uri exemplu) ────────────────
    if (path === '/demos' || path === '/demos/') {
      const assetUrl = new URL(request.url);
      assetUrl.pathname = '/demos.html';
      return env.ASSETS.fetch(new Request(assetUrl.toString(), request));
    }

    // ── CERE OFERTĂ (formular de cerere ofertă) ───────────────
    if (path === '/cere-oferta' || path === '/cere-oferta/') {
      const assetUrl = new URL(request.url);
      assetUrl.pathname = '/cere-oferta.html';
      return env.ASSETS.fetch(new Request(assetUrl.toString(), request));
    }

    // ── PROMO (ofertă de lansare) ─────────────────────────────
    if (path === '/promo' || path === '/promo/') {
      const assetUrl = new URL(request.url);
      assetUrl.pathname = '/promo.html';
      return env.ASSETS.fetch(new Request(assetUrl.toString(), request));
    }

    // ── SERVICII — pagini dedicate /servicii/<slug> ───────────
    if (path.startsWith('/servicii/')) {
      const SERVICE_PAGES = ['website-design', 'ecommerce', 'web-apps', 'ai-integration', 'seo', 'social-media', 'hosting-maintenance', 'branding'];
      const slug = path.replace('/servicii/', '').replace(/\/$/, '');
      if (SERVICE_PAGES.includes(slug)) {
        const assetUrl = new URL(request.url);
        assetUrl.pathname = '/servicii/' + slug + '.html';
        return env.ASSETS.fetch(new Request(assetUrl.toString(), request));
      }
    }

    // Paginile Referral și Giveaway (RO + EN) se văd doar când sunt publicate din admin
    // (sau cu token de admin / de previzualizare). Cloudflare trimite aceste adrese întâi
    // la Worker (run_worker_first în wrangler.toml), ca verificarea să ruleze mereu.
    {
      const pm = /^\/(en\/)?(referral|giveaway)(\.html)?\/?$/.exec(path);
      if (pm) {
        if (!isAdmin(url, env) && !(await validPreviewToken(env, url)) && !(await promoPagePublished(env, pm[2]))) return promoDraft404();
        const assetUrl = new URL(request.url);
        assetUrl.pathname = '/' + (pm[1] || '') + pm[2];   // fără .html: Cloudflare ar răspunde cu o redirecționare
        return env.ASSETS.fetch(new Request(assetUrl.toString(), request));
      }
    }

    if (/^\/blog\/[^/]+$/.test(path) && request.method === 'GET') {
      const slug = path.slice(6);
      try {
        await fixBlogTexts(env);
        const raw = await env.PROGRAMARI.get('__blog__');
        const posts = raw ? JSON.parse(raw) : [];
        const post = posts.find(p => p.slug === slug && p.published);
        if (!post) return blogNotFound();
        const enPosts = await loadEnData(env, request, 'blog-posts');
        const enMatch = Array.isArray(enPosts) ? enPosts.find(p => p.slug === post.slug) : null;
        if (enMatch && enMatch.slug_en) post.slug_en = enMatch.slug_en;
        return new Response(renderArticle(post), {
          headers: { 'Content-Type': 'text/html;charset=utf-8', 'Cache-Control': 'public,max-age=300' },
        });
      } catch { return blogNotFound(); }
    }

    // ── PACHET STARTUP ────────────────────────────────────────

    if (path === '/pachet-startup') {
      try {
        const assetUrl = new URL(request.url);
        assetUrl.pathname = '/pachet-startup.html';
        const [htmlResp, settingsRaw, contentRaw] = await Promise.all([
          env.ASSETS.fetch(new Request(assetUrl.toString(), request)),
          env.PROGRAMARI.get('__site_settings__'),
          env.PROGRAMARI.get('__content__pachet-startup').catch(() => null)
        ]);
        if (!settingsRaw && !contentRaw) return htmlResp;
        const s = settingsRaw ? JSON.parse(settingsRaw) : {};
        let html = await htmlResp.text();
        if (contentRaw) { try { html = applyContentOverrides(html, JSON.parse(contentRaw)); } catch {} }
        function injectInner(h, id, val) {
          if (!val && val !== 0) return h;
          const esc = String(val).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
          return h.replace(new RegExp(`(id="${id}"[^>]*>)[\\s\\S]*?(<\\/span>|<\\/div>)`), `$1${esc}$2`);
        }
        if (s.startupPretMin !== undefined) html = injectInner(html, 'startup-pret-min', s.startupPretMin);
        if (s.startupPretMax !== undefined) html = injectInner(html, 'startup-pret-max', '– ' + s.startupPretMax);
        if (s.startupValoareSep !== undefined) html = injectInner(html, 'startup-valoare-sep', `\n      Valoare separată: ~${s.startupValoareSep}€\n    `);
        return new Response(html, { headers: { ...SEC_HEADERS, 'Content-Type': 'text/html;charset=utf-8', 'Cache-Control': 'no-cache, no-store, must-revalidate' } });
      } catch {
        const assetUrl = new URL(request.url);
        assetUrl.pathname = '/pachet-startup.html';
        return env.ASSETS.fetch(new Request(assetUrl.toString(), request));
      }
    }

    // ── PAGINI PRINCIPALE (Despre noi, Servicii) ─────────────

    if (path === '/despre-noi') {
      return serveContentPage(request, env, 'despre-noi');
    }

    if (path === '/servicii') {
      return serveContentPage(request, env, 'servicii');
    }

    if (path === '/contact') {
      return serveContentPage(request, env, 'contact');
    }

    if (path === '/parteneri/hosting') {
      return serveContentPage(request, env, 'partener-hosting');
    }

    if (path === '/parteneri/print') {
      return serveContentPage(request, env, 'partener-print');
    }

    if (path === '/parteneri') {
      return serveContentPage(request, env, 'parteneri');
    }

    // ── CITY LANDING PAGES ───────────────────────────────────

    if (path === '/web-design-bucuresti') {
      return serveContentPage(request, env, 'web-design-bucuresti');
    }

    if (path === '/web-design-cluj') {
      return serveContentPage(request, env, 'web-design-cluj');
    }

    if (path === '/web-design-timisoara') {
      return serveContentPage(request, env, 'web-design-timisoara');
    }

    if (path === '/web-design-brasov') {
      return serveContentPage(request, env, 'web-design-brasov');
    }

    if (path === '/web-design-iasi') {
      return serveContentPage(request, env, 'web-design-iasi');
    }

    if (path === '/web-design-constanta') {
      return serveContentPage(request, env, 'web-design-constanta');
    }

    if (path === '/web-design-sibiu') {
      return serveContentPage(request, env, 'web-design-sibiu');
    }

    if (path === '/web-design-auto') {
      return serveContentPage(request, env, 'web-design-auto');
    }

    if (path === '/web-design-restaurante') {
      return serveContentPage(request, env, 'web-design-restaurante');
    }

    if (path === '/web-design-afaceri-mici') {
      return serveContentPage(request, env, 'web-design-afaceri-mici');
    }


    if (path === '/abonament-lunar') {
      return serveContentPage(request, env, 'abonament-lunar');
    }

    if (path === '/programare') {
      const assetUrl = new URL(request.url);
      assetUrl.pathname = '/programare.html';
      return env.ASSETS.fetch(new Request(assetUrl.toString(), request));
    }

    // ── LEGAL ─────────────────────────────────────────────────

    if (path === '/politica-confidentialitate') {
      const assetUrl = new URL(request.url);
      assetUrl.pathname = '/politica-confidentialitate.html';
      return env.ASSETS.fetch(new Request(assetUrl.toString(), request));
    }

    // ── AUTH ──────────────────────────────────────────────────

    if (path === '/api/login' && request.method === 'POST') {
      const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
      const allowed = await checkRateLimit(env, 'login_' + ip, 10, 900);
      if (!allowed) return json({ error: 'Prea multe încercări. Reîncearcă în 15 minute.' }, 429, request);
      try {
        const { username, password } = await request.json();
        const validUser  = env.ADMIN_USER  || ADMIN_USER;
        const validToken = env.ADMIN_TOKEN || ADMIN_TOKEN;
        if (validToken && username === validUser && password === validToken)
          return json({ success: true }, 200, request);
        return json({ error: 'Credențiale incorecte' }, 401, request);
      } catch { return json({ error: 'Eroare server' }, 500, request); }
    }

    // ── CONTACT FORM ──────────────────────────────────────────

    if (path === '/api/contact' && request.method === 'POST') {
      if (!(await isHuman(request, env))) return json(HUMAN_REQUIRED, 403, request);
      const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
      const allowed = await checkRateLimit(env, 'contact_' + ip, 5, 3600);
      if (!allowed) return json({ error: 'Prea multe cereri. Reîncearcă mai târziu.' }, 429, request);
      try {
        const { name, phone, email, service, message } = await request.json();
        if (!name || !phone || !email || !message)
          return json({ error: 'Completează câmpurile obligatorii.' }, 400);
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const phoneRegex = /^[\d\s\+\-\(\)]{7,20}$/;
        if (!emailRegex.test(email)) return json({ error: 'Adresa de email nu este validă.' }, 400);
        if (!phoneRegex.test(phone)) return json({ error: 'Numărul de telefon nu este valid.' }, 400);
        if (name.length < 2) return json({ error: 'Numele nu este valid.' }, 400);
        const contact = { name, phone, email, service: service || 'Nespecificat', message };
        // Salvează mesajul în admin (KV), pe lângă notificarea pe email.
        try {
          const mid = 'msg_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
          const rec = { id: mid, name: String(name).slice(0, 120), phone: String(phone).slice(0, 40), email: String(email).slice(0, 160), service: contact.service, message: String(message).slice(0, 5000), createdAt: Date.now(), status: 'nou', ip };
          await env.PROGRAMARI.put('msg:' + mid, JSON.stringify(rec), { metadata: { name: rec.name, email: rec.email, service: rec.service, createdAt: rec.createdAt, status: 'nou', preview: String(message).slice(0, 90) } });
        } catch (e) {}
        notifyPush({ title: '✉️ Mesaj nou — ' + String(contact.service).slice(0, 60), body: String(name).slice(0, 60) + ': ' + String(message).replace(/\s+/g, ' ').slice(0, 140), tab: 'mesaje', tag: 'mesaj' });
        await sendContactNotification(contact, env);
        return json({ success: true });
      } catch { return json({ error: 'A apărut o eroare. Încearcă din nou.' }, 500); }
    }

    // ── BOOKINGS ──────────────────────────────────────────────

    if (path === '/api/booking' && request.method === 'POST') {
      if (!(await isHuman(request, env))) return json(HUMAN_REQUIRED, 403, request);
      const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
      const allowed = await checkRateLimit(env, 'booking_' + ip, 5, 3600);
      if (!allowed) return json({ error: 'Prea multe cereri. Reîncearcă mai târziu.' }, 429, request);
      try {
        const { name, phone, email, service, date, time, message } = await request.json();
        if (!name || !phone || !email || !date || !time)
          return json({ error: 'Completează câmpurile obligatorii.' }, 400);
        const id = `booking_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
        const booking = { id, name, phone, email, service: service || 'Nespecificat', date, time, message: message || '', status: 'nou', createdAt: new Date().toISOString() };
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const phoneRegex = /^[\d\s\+\-\(\)]{7,20}$/;
        if (!emailRegex.test(booking.email)) return json({error:'Adresa de email nu este validă.'}, 400);
        if (!phoneRegex.test(booking.phone)) return json({error:'Numărul de telefon nu este valid.'}, 400);
        if (!booking.name || booking.name.length < 2) return json({error:'Numele nu este valid.'}, 400);
        const slotErr = await bookingSlotCheck(env, String(date), String(time), /\/en\//.test(request.headers.get('Referer') || ''));
        if (slotErr) return json({ error: slotErr }, 409);
        await env.PROGRAMARI.put(id, JSON.stringify(booking));
        const raw = await env.PROGRAMARI.get('__index__');
        const index = raw ? JSON.parse(raw) : [];
        index.unshift({ id, date, time, name });
        await env.PROGRAMARI.put('__index__', JSON.stringify(index));
        notifyPush({ title: '📅 Programare nouă', body: String(name).slice(0, 60) + ' · ' + String(date).slice(0, 20) + ' ' + String(time).slice(0, 10) + ' · ' + String(booking.service).slice(0, 60), tab: 'bookings', tag: 'programare' });
        await sendBookingNotification(booking, env);
        return json({ success: true, id });
      } catch { return json({ error: 'A apărut o eroare. Încearcă din nou.' }, 500); }
    }

    // ── IndexNow: anunță Bing (folosit și de ChatGPT), Yandex, Seznam etc. că paginile s-au schimbat ──
    // Cheia publică e fișierul /1b8b6e7616cac2fe7b6e197efcbee6d5.txt din rădăcina site-ului.
    if (path === '/api/indexnow' && request.method === 'POST') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      let b = {};
      try { b = await request.json(); } catch {}
      const urls = (Array.isArray(b.urls) ? b.urls : []).map(String)
        .filter(u => /^https:\/\/www\.c-design\.ro\//.test(u)).slice(0, 10000);
      if (!urls.length) return json({ error: 'Nicio adresă validă.' }, 400);
      // Bing direct întâi (sursa ChatGPT), apoi serverul comun IndexNow (Yandex, Seznam, Naver)
      const payload = JSON.stringify({ host: 'www.c-design.ro', key: '1b8b6e7616cac2fe7b6e197efcbee6d5', keyLocation: 'https://www.c-design.ro/1b8b6e7616cac2fe7b6e197efcbee6d5.txt', urlList: urls });
      const out = {};
      for (const ep of ['https://www.bing.com/indexnow', 'https://api.indexnow.org/indexnow']) {
        try {
          const r = await fetch(ep, { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body: payload });
          out[ep] = { status: r.status, body: (await r.text()).slice(0, 200) };
        } catch (e) { out[ep] = { error: String(e).slice(0, 200) }; }
      }
      return json({ ok: Object.values(out).some(x => x.status === 200 || x.status === 202), sent: urls.length, results: out });
    }

    // ── EVIDENȚA ACORDURILOR PENTRU COOKIE-URI ──
    // Legea 506/2004 (modificată prin Legea 219/2026): acordul și momentul lui trebuie să poată fi dovedite.
    // Se păstrează doar un ID aleator al browserului (fără nume, e-mail sau IP), alegerea, data și pagina.
    if (path === '/api/consent' && request.method === 'POST') {
      const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
      if (!(await checkRateLimit(env, 'consent_' + ip, 30, 3600))) return json({ error: 'Prea multe cereri.' }, 429, request);
      let b = {};
      try { b = await request.json(); } catch {}
      const id = String(b.id || '').toLowerCase();
      const choice = b.choice === 'granted' || b.choice === 'denied' ? b.choice : '';
      if (!/^[a-f0-9]{16,32}$/.test(id) || !choice) return json({ error: 'Date invalide.' }, 400, request);
      const now = Date.now();
      const rec = {
        id, c: choice, p: b.prev === 'granted' || b.prev === 'denied' ? b.prev : '',
        t: new Date(now).toISOString(), pg: String(b.page || '').replace(/[?#].*$/, '').slice(0, 100),
        l: b.lang === 'en' ? 'en' : 'ro', v: String(b.v || '').slice(0, 20),
        d: consentDevice(request.headers.get('User-Agent') || ''),
        cc: String((request.cf && request.cf.country) || request.headers.get('CF-IPCountry') || '').slice(0, 2)
      };
      // cheia descrescătoare în timp → lista din admin vine cu cele mai noi primele; păstrare 3 ani
      const key = 'consent:' + String(9999999999999 - now).padStart(13, '0') + ':' + id.slice(0, 8);
      await env.PROGRAMARI.put(key, '1', { metadata: rec, expirationTtl: 3 * 365 * 86400 });
      return json({ ok: true, at: rec.t }, 200, request);
    }
    if (path === '/api/consents' && request.method === 'GET') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      const q = (url.searchParams.get('q') || '').toLowerCase().trim();
      const csv = url.searchParams.get('format') === 'csv';
      const items = [];
      let cursor = url.searchParams.get('cursor') || undefined, complete = false, pages = 0;
      const want = csv ? 100000 : 200;
      while (items.length < want && pages < (csv ? 100 : (q ? 30 : 1))) {
        const r = await env.PROGRAMARI.list({ prefix: 'consent:', cursor, limit: 1000 });
        pages++;
        for (const k of r.keys) { const m = k.metadata; if (m && (!q || m.id.startsWith(q))) items.push(m); }
        if (r.list_complete) { complete = true; cursor = undefined; break; }
        cursor = r.cursor;
      }
      if (csv) {
        const cell = (v) => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
        const rows = [['Data (UTC)', 'Alegere', 'Alegerea anterioară', 'ID acord', 'Pagina', 'Limba', 'Dispozitiv', 'Țara', 'Versiune text']]
          .concat(items.map(m => [m.t, m.c === 'granted' ? 'Accept' : 'Refuz', m.p ? (m.p === 'granted' ? 'Accept' : 'Refuz') : '', m.id, m.pg, m.l, m.d, m.cc, m.v]));
        return new Response('\ufeff' + rows.map(r => r.map(cell).join(',')).join('\r\n'), { headers: {
          'Content-Type': 'text/csv; charset=utf-8', 'Cache-Control': 'no-store',
          'Content-Disposition': 'attachment; filename="evidenta-cookie-uri-' + new Date().toISOString().slice(0, 10) + '.csv"' } });
      }
      return json({ items, cursor: complete ? null : cursor || null });
    }

    // orele deja rezervate într-o zi (fără nume sau alte date), ca formularul să nu le mai ofere
    if (path === '/api/booking-slots' && request.method === 'GET') {
      const d = url.searchParams.get('date') || '';
      if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return json({ taken: [] });
      try { return json({ taken: await bookingTakenTimes(env, d) }); } catch { return json({ taken: [] }); }
    }

    if (path === '/api/bookings' && request.method === 'GET') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      try {
        const raw = await env.PROGRAMARI.get('__index__');
        const index = raw ? JSON.parse(raw) : [];
        const bookings = await Promise.all(index.map(async ({ id }) => { const r = await env.PROGRAMARI.get(id); return r ? JSON.parse(r) : null; }));
        return json(bookings.filter(Boolean));
      } catch { return json({ error: 'Eroare server' }, 500); }
    }

    if (path.startsWith('/api/booking/') && request.method === 'PATCH') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      const id = path.replace('/api/booking/', '');
      const raw = await env.PROGRAMARI.get(id);
      if (!raw) return json({ error: 'Negăsit' }, 404);
      const { status } = await request.json();
      const booking = JSON.parse(raw);
      booking.status = status;
      await env.PROGRAMARI.put(id, JSON.stringify(booking));
      return json({ success: true });
    }

    // ── PROJECTS ──────────────────────────────────────────────

    if (path === '/api/projects' && request.method === 'GET') {
      try {
        const raw = await env.PROGRAMARI.get('__projects__');
        let projects = raw ? JSON.parse(raw) : null;
        // Fallback la proiectele implicite când nu există niciunul salvat
        // (KV lipsă sau listă goală) — ca portofoliul public să nu fie gol.
        if (!Array.isArray(projects) || projects.length === 0) projects = DEFAULT_PROJECTS;
        projects = projects.sort((a, b) => (a.order || 0) - (b.order || 0));
        // ?lang=en: textele în engleză din en/data/projects.json (unde există) și linkuri spre /en/portfolio
        if (url.searchParams.get('lang') === 'en') {
          const tr = (await loadEnData(env, request, 'projects')) || {};
          projects = projects.map(p => {
            const t = tr[p.id] || {};
            const detail = p.detail && /^\/portofoliu\//.test(p.detail) ? p.detail.replace(/^\/portofoliu\//, '/en/portfolio/') : p.detail;
            return { ...p, tag: t.tag || p.tag, title: t.title || p.title, description: t.description || p.description, detail };
          });
        }
        return json(projects);
      } catch { return json(DEFAULT_PROJECTS); }
    }

    if (path === '/api/project' && request.method === 'POST') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      try {
        const { emoji, tag, title, description, image, link } = await request.json();
        if (!title) return json({ error: 'Titlul este obligatoriu' }, 400);
        const raw = await env.PROGRAMARI.get('__projects__');
        const projects = raw ? JSON.parse(raw) : [...DEFAULT_PROJECTS];
        const id = `p_${Date.now()}`;
        const maxOrder = projects.reduce((m, p) => Math.max(m, p.order || 0), -1);
        projects.push({ id, emoji: emoji || '🌐', tag: tag || 'Web', title, description: description || '', image: image || '', link: link || '', order: maxOrder + 1 });
        await env.PROGRAMARI.put('__projects__', JSON.stringify(projects));
        return json({ success: true, id });
      } catch { return json({ error: 'Eroare server' }, 500); }
    }

    if (path.startsWith('/api/project/') && request.method === 'PUT') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      try {
        const id = path.replace('/api/project/', '');
        const { emoji, tag, title, description, order, image, link } = await request.json();
        const raw = await env.PROGRAMARI.get('__projects__');
        const projects = raw ? JSON.parse(raw) : [...DEFAULT_PROJECTS];
        const idx = projects.findIndex(p => p.id === id);
        if (idx === -1) return json({ error: 'Negăsit' }, 404);
        projects[idx] = { ...projects[idx], emoji: emoji ?? projects[idx].emoji, tag: tag ?? projects[idx].tag, title: title ?? projects[idx].title, description: description ?? projects[idx].description, image: image ?? projects[idx].image, link: link ?? projects[idx].link, order: order ?? projects[idx].order };
        await env.PROGRAMARI.put('__projects__', JSON.stringify(projects));
        return json({ success: true });
      } catch { return json({ error: 'Eroare server' }, 500); }
    }

    if (path.startsWith('/api/project/') && request.method === 'DELETE') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      try {
        const id = path.replace('/api/project/', '');
        const raw = await env.PROGRAMARI.get('__projects__');
        const projects = raw ? JSON.parse(raw) : [...DEFAULT_PROJECTS];
        const filtered = projects.filter(p => p.id !== id);
        await env.PROGRAMARI.put('__projects__', JSON.stringify(filtered));
        return json({ success: true });
      } catch { return json({ error: 'Eroare server' }, 500); }
    }

    // ── CRM ───────────────────────────────────────────────────

    if (path === '/api/crm' && request.method === 'GET') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      try {
        const raw = await env.PROGRAMARI.get('__crm__');
        const entries = raw ? JSON.parse(raw) : [];
        return json(entries.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
      } catch { return json({ error: 'Eroare server' }, 500); }
    }

    if (path === '/api/crm' && request.method === 'POST') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      try {
        const { client, proiect, valoare, termen, status, note } = await request.json();
        if (!client) return json({ error: 'Clientul este obligatoriu' }, 400);
        const raw = await env.PROGRAMARI.get('__crm__');
        const entries = raw ? JSON.parse(raw) : [];
        const id = `crm_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
        entries.unshift({ id, client, proiect: proiect || '', valoare: valoare || '', termen: termen || '', status: status || 'oferta', note: note || '', createdAt: new Date().toISOString() });
        await env.PROGRAMARI.put('__crm__', JSON.stringify(entries));
        return json({ success: true, id });
      } catch { return json({ error: 'Eroare server' }, 500); }
    }

    if (path.startsWith('/api/crm/') && request.method === 'PUT') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      try {
        const id = path.replace('/api/crm/', '');
        const body = await request.json();
        const raw = await env.PROGRAMARI.get('__crm__');
        const entries = raw ? JSON.parse(raw) : [];
        const idx = entries.findIndex(e => e.id === id);
        if (idx === -1) return json({ error: 'Negăsit' }, 404);
        entries[idx] = { ...entries[idx], ...body };
        await env.PROGRAMARI.put('__crm__', JSON.stringify(entries));
        return json({ success: true });
      } catch { return json({ error: 'Eroare server' }, 500); }
    }

    if (path.startsWith('/api/crm/') && request.method === 'DELETE') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      try {
        const id = path.replace('/api/crm/', '');
        const raw = await env.PROGRAMARI.get('__crm__');
        const entries = raw ? JSON.parse(raw) : [];
        await env.PROGRAMARI.put('__crm__', JSON.stringify(entries.filter(e => e.id !== id)));
        return json({ success: true });
      } catch { return json({ error: 'Eroare server' }, 500); }
    }

    // ── BLOG ──────────────────────────────────────────────────

    if (path === '/api/blog/generate' && request.method === 'POST') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401, request);
      try {
        const { subject, agent, existing } = await request.json();
        if (!subject) return json({ error: 'Subiectul este obligatoriu' }, 400, request);
        if (!env.AI) return json({ error: 'AI binding nedisponibil — verifică wrangler.toml' }, 500, request);

        const persona = AGENT_PERSONAS[agent];
        const intro = persona
          ? `Ești ${persona.label}, parte din echipa agenției C Design (web design, România). Rolul și expertiza ta: ${persona.role} Scrie, din perspectiva și cu expertiza ta, un articol de blog complet pentru "C Design" pe subiectul: "${subject}".`
          : `Ești un copywriter expert în web design și marketing digital pentru afaceri mici din România. Scrie un articol de blog complet pentru agenția "C Design" pe subiectul: "${subject}".`;
        const avoid = (Array.isArray(existing) && existing.length)
          ? `\n\nIMPORTANT: NU repeta și evită titluri/unghiuri similare cu aceste articole deja publicate (alege un titlu și un unghi DIFERIT):\n${existing.slice(0, 15).map(t => '- ' + t).join('\n')}`
          : '';
        const prompt = intro + avoid + `

Returnează EXCLUSIV un obiect JSON valid, fără text înainte sau după, cu această structură:
{
  "title": "titlu articol max 70 caractere",
  "excerpt": "rezumat 2-3 propoziții pentru lista de articole",
  "content": "conținut HTML complet cu <h2>, <p>, <ul>, <li>, <strong>",
  "metaDescription": "meta description SEO max 160 caractere"
}

Cerințe articol:
- Limbă: română
- Lungime: 600-900 cuvinte
- Public țintă: antreprenori și proprietari de afaceri mici din România
- Ton: profesional dar accesibil, fără jargon tehnic
- Include sfaturi practice și exemple concrete`;

        const ai = await env.AI.run('@cf/meta/llama-3.3-70b-instruct-fp8-fast', {
          messages: [{ role: 'user', content: prompt }],
          max_tokens: 2048,
        });

        const text = (ai.response || '').trim();
        const match = text.match(/\{[\s\S]*\}/);
        if (!match) return json({ error: 'Modelul nu a returnat JSON valid. Încearcă din nou.' }, 500, request);

        // Sanitize control characters inside JSON string values
        let raw = match[0];
        let sanitized = '';
        let inStr = false, esc = false;
        for (let i = 0; i < raw.length; i++) {
          const c = raw[i];
          if (esc) { sanitized += c; esc = false; continue; }
          if (c === '\\') { sanitized += c; esc = true; continue; }
          if (c === '"') { inStr = !inStr; sanitized += c; continue; }
          if (inStr && c.charCodeAt(0) < 0x20) {
            if (c === '\n') sanitized += '\\n';
            else if (c === '\r') sanitized += '\\r';
            else if (c === '\t') sanitized += '\\t';
          } else { sanitized += c; }
        }

        const article = JSON.parse(sanitized);
        if (!article.title || !article.content) return json({ error: 'Articol incomplet generat. Încearcă din nou.' }, 500, request);
        return json({ success: true, article }, 200, request);
      } catch (e) {
        return json({ error: 'Eroare generare: ' + (e.message || 'necunoscută') }, 500, request);
      }
    }

    if (path === '/api/blog/research-titles' && request.method === 'POST') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401, request);
      try {
        const { focus, audience, existing, agent } = await request.json();
        if (!env.AI) return json({ error: 'AI binding nedisponibil — verifică wrangler.toml' }, 500, request);

        const existingList = Array.isArray(existing) && existing.length
          ? `\nEvită titluri similare cu cele deja publicate:\n${existing.slice(0, 10).map(t => `- ${t}`).join('\n')}`
          : '';

        const focusCtx = focus ? `Focalizare: ${focus}` : 'Servicii generale de web design pentru afaceri mici';
        const audienceCtx = audience ? `Public țintă: ${audience}` : 'Antreprenori și proprietari de afaceri mici din România';

        const _rp = AGENT_PERSONAS[agent];
        const _rIntro = _rp
          ? `Ești ${_rp.label} din echipa C Design. Expertiza ta: ${_rp.role} Analizezi, cu expertiza ta, ce articole de blog ar trebui să scrie agenția "C Design" (web design din Ilfov/București, pentru afaceri mici) ca să crească pe Google și să atragă clienți potențiali.`
          : `Ești un expert SEO și content strategist pentru piața din România. Analizezi ce articole de blog ar trebui să scrie agenția "C Design" (web design din Ilfov/București, servicii pentru afaceri mici) pentru a-și îmbunătăți poziționarea pe Google și a atrage clienți potențiali.`;
        const prompt = _rIntro + `

${focusCtx}
${audienceCtx}${existingList}

Generează exact 8 idei de titluri de blog SEO-optimizate. Returnează EXCLUSIV un array JSON valid, fără text înainte sau după:

[
  {
    "title": "Titlul articolului (max 65 caractere, include cuvinte cheie)",
    "keywords": ["cuvant cheie 1", "cuvant cheie 2", "cuvant cheie 3"],
    "intent": "informational|commercial|navigational",
    "hook": "De ce funcționează acest titlu SEO (1-2 propoziții)",
    "difficulty": "ușor|mediu|dificil",
    "angle": "Unghiul editorial: tutorial|lista|ghid|comparatie|studiu-de-caz|sfaturi"
  }
]

Cerințe titluri:
- Limbă română, naturală, fără traduceri rigide
- Mixează intenții: 4 informational (sfaturi, ghiduri), 2 commercial (comparații, prețuri), 2 orientate spre conversie
- Dificultate variată: 3 ușor, 3 mediu, 2 dificil
- Relevante pentru afaceri mici din România care caută servicii web design
- Include termeni de căutare reali pe care proprietarii de afaceri îi folosesc`;

        const ai = await env.AI.run('@cf/meta/llama-3.3-70b-instruct-fp8-fast', {
          messages: [{ role: 'user', content: prompt }],
          max_tokens: 2048,
        });

        const rawAi = ai.response ?? ai.text ?? ai ?? '';
        const text = (typeof rawAi === 'string' ? rawAi : JSON.stringify(rawAi)).trim();
        const match = text.match(/\[[\s\S]*\]/);
        if (!match) return json({ error: 'Modelul nu a returnat JSON valid. Încearcă din nou.' }, 500, request);

        let raw = match[0];
        let sanitized = '';
        let inStr = false, esc2 = false;
        for (let i = 0; i < raw.length; i++) {
          const c = raw[i];
          if (esc2) { sanitized += c; esc2 = false; continue; }
          if (c === '\\') { sanitized += c; esc2 = true; continue; }
          if (c === '"') { inStr = !inStr; sanitized += c; continue; }
          if (inStr && c.charCodeAt(0) < 0x20) {
            if (c === '\n') sanitized += '\\n';
            else if (c === '\r') sanitized += '\\r';
            else if (c === '\t') sanitized += '\\t';
          } else { sanitized += c; }
        }

        const titles = JSON.parse(sanitized);
        if (!Array.isArray(titles) || !titles.length) return json({ error: 'Niciun rezultat generat. Încearcă din nou.' }, 500, request);
        return json({ success: true, titles }, 200, request);
      } catch (e) {
        return json({ error: 'Eroare cercetare: ' + (e.message || 'necunoscută') }, 500, request);
      }
    }

    if (path === '/api/blog' && request.method === 'GET') {
      try {
        await fixBlogTexts(env);
        const raw = await env.PROGRAMARI.get('__blog__');
        const posts = raw ? JSON.parse(raw) : [];
        const all = url.searchParams.get('all') === '1' && isAdmin(url, env);
        return json(posts.filter(p => all || p.published).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
      } catch { return json({ error: 'Eroare server' }, 500); }
    }

    if (path === '/api/blog' && request.method === 'POST') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      try {
        const { title, slug, content, excerpt, published } = await request.json();
        if (!title) return json({ error: 'Titlul este obligatoriu' }, 400);
        const raw = await env.PROGRAMARI.get('__blog__');
        const posts = raw ? JSON.parse(raw) : [];
        const id = `blog_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
        const autoSlug = (slug || title).toLowerCase().replace(/ă/g,'a').replace(/â/g,'a').replace(/î/g,'i').replace(/ș/g,'s').replace(/ț/g,'t').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
        posts.unshift({ id, title, slug: autoSlug, content: content || '', excerpt: excerpt || '', published: !!published, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
        await env.PROGRAMARI.put('__blog__', JSON.stringify(posts));
        return json({ success: true, id });
      } catch { return json({ error: 'Eroare server' }, 500); }
    }

    if (path.startsWith('/api/blog/') && request.method === 'PUT') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      try {
        const id = path.replace('/api/blog/', '');
        const body = await request.json();
        const raw = await env.PROGRAMARI.get('__blog__');
        const posts = raw ? JSON.parse(raw) : [];
        const idx = posts.findIndex(p => p.id === id);
        if (idx === -1) return json({ error: 'Negăsit' }, 404);
        posts[idx] = { ...posts[idx], ...body, updatedAt: new Date().toISOString() };
        await env.PROGRAMARI.put('__blog__', JSON.stringify(posts));
        return json({ success: true });
      } catch { return json({ error: 'Eroare server' }, 500); }
    }

    if (path.startsWith('/api/blog/') && request.method === 'DELETE') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      try {
        const id = path.replace('/api/blog/', '');
        const raw = await env.PROGRAMARI.get('__blog__');
        const posts = raw ? JSON.parse(raw) : [];
        await env.PROGRAMARI.put('__blog__', JSON.stringify(posts.filter(p => p.id !== id)));
        return json({ success: true });
      } catch { return json({ error: 'Eroare server' }, 500); }
    }

    // ── CHELTUIELI ───────────────────────────────────────────
    if (path === '/api/cheltuieli' && request.method === 'GET') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      try {
        const raw = await env.PROGRAMARI.get('__cheltuieli__');
        return json(raw ? JSON.parse(raw) : []);
      } catch { return json({ error: 'Eroare server' }, 500); }
    }

    if (path === '/api/cheltuieli' && request.method === 'POST') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      try {
        const { descriere, categorie, suma, moneda, data, metodaPlatii, recurent, note } = await request.json();
        if (!descriere || !suma || !data) return json({ error: 'Câmpuri obligatorii lipsă' }, 400);
        const raw = await env.PROGRAMARI.get('__cheltuieli__');
        const lista = raw ? JSON.parse(raw) : [];
        const id = `chelt_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
        lista.unshift({ id, descriere, categorie: categorie || 'altele', suma: parseFloat(suma), moneda: moneda || 'RON', data, metodaPlatii: metodaPlatii || 'card', recurent: !!recurent, note: note || '', createdAt: new Date().toISOString() });
        await env.PROGRAMARI.put('__cheltuieli__', JSON.stringify(lista));
        return json({ success: true, id });
      } catch { return json({ error: 'Eroare server' }, 500); }
    }

    if (path.startsWith('/api/cheltuieli/') && request.method === 'PUT') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      try {
        const id = path.replace('/api/cheltuieli/', '');
        const updates = await request.json();
        const raw = await env.PROGRAMARI.get('__cheltuieli__');
        const lista = raw ? JSON.parse(raw) : [];
        const idx = lista.findIndex(c => c.id === id);
        if (idx === -1) return json({ error: 'Cheltuiala negăsită' }, 404);
        lista[idx] = { ...lista[idx], ...updates, suma: parseFloat(updates.suma || lista[idx].suma), updatedAt: new Date().toISOString() };
        await env.PROGRAMARI.put('__cheltuieli__', JSON.stringify(lista));
        return json({ success: true });
      } catch { return json({ error: 'Eroare server' }, 500); }
    }

    if (path.startsWith('/api/cheltuieli/') && request.method === 'DELETE') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      try {
        const id = path.replace('/api/cheltuieli/', '');
        const raw = await env.PROGRAMARI.get('__cheltuieli__');
        const lista = raw ? JSON.parse(raw) : [];
        await env.PROGRAMARI.put('__cheltuieli__', JSON.stringify(lista.filter(c => c.id !== id)));
        return json({ success: true });
      } catch { return json({ error: 'Eroare server' }, 500); }
    }

    // ── SETTINGS ─────────────────────────────────────────────

    const DEFAULT_SETTINGS = { workingDays:[1,2,3,4,5], startTime:'12:00', endTime:'21:00', slotInterval:60, blockedDates:[] };

    if (path === '/api/test-email' && request.method === 'POST') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401, request);
      const apiKey = env.RESEND_API_KEY || RESEND_API_KEY;
      if (!apiKey) return json({ error: 'RESEND_API_KEY nu este configurat în Cloudflare Secrets.' }, 400, request);
      const toEmail = env.NOTIFY_EMAIL || NOTIFY_EMAIL;
      try {
        const res = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            from: 'C Design <office@c-design.ro>',
            to: [toEmail],
            subject: '✅ Test notificare C Design',
            html: `<div style="font-family:Arial,sans-serif;padding:32px;max-width:480px;">
              <h2 style="color:#00a8a8;">✅ Notificările funcționează!</h2>
              <p>Acest email a fost trimis din adminul <strong>C Design</strong> pentru a verifica că integrarea Resend este configurată corect.</p>
              <p style="color:#777;font-size:.85rem;">Trimis la: ${new Date().toLocaleString('ro-RO')}</p>
            </div>`
          })
        });
        const data = await res.json();
        if (!res.ok) return json({ error: data.message || data.name || 'Eroare Resend', detail: data }, 500, request);
        return json({ success: true, id: data.id, to: toEmail }, 200, request);
      } catch (e) {
        return json({ error: 'Eroare rețea: ' + e.message }, 500, request);
      }
    }

    if (path === '/api/settings' && request.method === 'GET') {
      try {
        const raw = await env.PROGRAMARI.get('__settings__');
        return json(raw ? JSON.parse(raw) : DEFAULT_SETTINGS);
      } catch { return json(DEFAULT_SETTINGS); }
    }

    if (path === '/api/settings' && request.method === 'PUT') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      try {
        const body = await request.json();
        await env.PROGRAMARI.put('__settings__', JSON.stringify(body));
        return json({ success: true });
      } catch { return json({ error: 'Eroare server' }, 500); }
    }

    // ── SOCIAL MEDIA ──────────────────────────────────────────

    const DEFAULT_SOCIAL = [
      { platform: 'Facebook', url: '', enabled: false },
      { platform: 'Instagram', url: '', enabled: false },
      { platform: 'LinkedIn', url: '', enabled: false },
      { platform: 'TikTok', url: '', enabled: false },
      { platform: 'Google Business', url: '', enabled: false },
      { platform: 'WhatsApp', url: '', enabled: false },
    ];

    if (path === '/api/social' && request.method === 'GET') {
      try {
        const raw = await env.PROGRAMARI.get('__social__');
        return json(raw ? JSON.parse(raw) : DEFAULT_SOCIAL);
      } catch { return json(DEFAULT_SOCIAL); }
    }

    if (path === '/api/social' && request.method === 'PUT') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      try {
        const body = await request.json();
        await env.PROGRAMARI.put('__social__', JSON.stringify(body));
        return json({ success: true });
      } catch { return json({ error: 'Eroare server' }, 500); }
    }

    // ── GIBILAN ───────────────────────────────────────────────

    if (path === '/api/gibilan/agenda' && request.method === 'GET') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      try {
        const raw = await env.PROGRAMARI.get('__gibilan__');
        const data = raw ? JSON.parse(raw) : { meetings: [], todos: [], deadlines: [] };
        const today = new Date().toISOString().split('T')[0];
        const meetings = (data.meetings || []).filter(m => m.date >= today);
        const todos = (data.todos || []).filter(t => !t.done);
        const todosDone = (data.todos || []).filter(t => t.done);
        const deadlines = (data.deadlines || []).filter(d => d.date >= today);
        return json({ meetings, todos, todosDone, deadlines });
      } catch { return json({ error: 'Eroare server' }, 500); }
    }

    if (path === '/api/gibilan/meeting' && request.method === 'POST') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      try {
        const { title, date, time, notes, clientId } = await request.json();
        if (!title || !date) return json({ error: 'Titlul și data sunt obligatorii' }, 400);
        const raw = await env.PROGRAMARI.get('__gibilan__');
        const data = raw ? JSON.parse(raw) : { meetings: [], todos: [], deadlines: [] };
        const id = `m_${Date.now()}`;
        data.meetings = data.meetings || [];
        data.meetings.push({ id, title, date, time: time || '', notes: notes || '', clientId: clientId || '' });
        await env.PROGRAMARI.put('__gibilan__', JSON.stringify(data));
        return json({ success: true, id });
      } catch { return json({ error: 'Eroare server' }, 500); }
    }

    if (path.startsWith('/api/gibilan/meeting/') && request.method === 'PATCH') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      try {
        const id = path.replace('/api/gibilan/meeting/', '');
        const body = await request.json();
        const raw = await env.PROGRAMARI.get('__gibilan__');
        const data = raw ? JSON.parse(raw) : { meetings: [], todos: [], deadlines: [] };
        const item = (data.meetings || []).find(m => m.id === id);
        if (!item) return json({ error: 'Negăsit' }, 404);
        Object.assign(item, body);
        await env.PROGRAMARI.put('__gibilan__', JSON.stringify(data));
        return json({ success: true });
      } catch { return json({ error: 'Eroare server' }, 500); }
    }

    if (path.startsWith('/api/gibilan/meeting/') && request.method === 'DELETE') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      try {
        const id = path.replace('/api/gibilan/meeting/', '');
        const raw = await env.PROGRAMARI.get('__gibilan__');
        const data = raw ? JSON.parse(raw) : { meetings: [], todos: [], deadlines: [] };
        data.meetings = (data.meetings || []).filter(m => m.id !== id);
        await env.PROGRAMARI.put('__gibilan__', JSON.stringify(data));
        return json({ success: true });
      } catch { return json({ error: 'Eroare server' }, 500); }
    }

    if (path === '/api/gibilan/todo' && request.method === 'POST') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      try {
        const { title, dueDate, priority, clientId } = await request.json();
        if (!title) return json({ error: 'Titlul este obligatoriu' }, 400);
        const raw = await env.PROGRAMARI.get('__gibilan__');
        const data = raw ? JSON.parse(raw) : { meetings: [], todos: [], deadlines: [] };
        const id = `t_${Date.now()}`;
        data.todos = data.todos || [];
        data.todos.push({ id, title, dueDate: dueDate || '', priority: priority || 'normal', done: false, clientId: clientId || '' });
        await env.PROGRAMARI.put('__gibilan__', JSON.stringify(data));
        return json({ success: true, id });
      } catch { return json({ error: 'Eroare server' }, 500); }
    }

    // ── GIBILAN: dictare → task-uri / întâlniri / deadline-uri (doar le propune; salvarea o face adminul) ──
    if (path === '/api/gibilan/dictate' && request.method === 'POST') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      try {
        const body = await request.json().catch(() => ({}));
        const text = String(body.text || '').replace(/[\u0000-\u001f]+/g, ' ').trim().slice(0, 4000);
        if (!text) return json({ error: 'Nu am primit niciun text.' }, 400);
        const tz = 'Europe/Bucharest';
        const ymd = (d) => new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
        const ZILE = ['duminică', 'luni', 'marți', 'miercuri', 'joi', 'vineri', 'sâmbătă'];
        const todayStr = ymd(new Date());
        const base = new Date(todayStr + 'T12:00:00Z');
        const cal = [];
        for (let i = 0; i < 21; i++) { const d = new Date(base.getTime() + i * 86400000); cal.push(`${d.toISOString().slice(0, 10)} = ${ZILE[d.getUTCDay()]}${i === 0 ? ' (azi)' : i === 1 ? ' (mâine)' : i === 2 ? ' (poimâine)' : ''}`); }
        // Tipul spus explicit („task: …”, „deadline: …”, „întâlnire: …”, „notiță: …”) e valabil
        // pentru tot ce urmează, până la următorul tip spus.
        const KW = [
          ['todo', 'to[ -]?do(?:[ -]?list)?|task(?:-?uri(?:le)?)?|sarcin(?:ă|a|i|ile)|de f[ăa]cut'],
          ['deadline', 'deadline(?:-?uri(?:le)?)?|termen(?:e)?[ -]limit[ăa]'],
          ['meeting', '[îi]nt[âa]lnir(?:e|ea|i|ile)|meeting(?:-?uri)?|call(?:-?uri)?'],
          ['note', 'noti[țţt](?:ă|a|e|ele)|not[ăa]'],
        ];
        // cuvinte clare (task, to do, deadline, notiță) = tip oriunde apar; cele care apar și în vorbirea
        // obișnuită (întâlnire, call, sarcină…) = tip doar la început, după pauză, după un număr sau după „și/apoi/iar…”
        const STRONG = 'to[ -]?do(?:[ -]?list)?|task(?:-?uri(?:le)?)?|deadline(?:-?uri(?:le)?)?|noti[țţt](?:ă|a|e|ele)';
        const WEAK = 'sarcin(?:ă|a|i|ile)|de f[ăa]cut|termen(?:e)?[ -]limit[ăa]|[îi]nt[âa]lnir(?:e|ea|i|ile)|meeting(?:-?uri)?|call(?:-?uri)?|not[ăa]';
        const LB = '(?<=^|[.,;:!?\\n]\\s*|\\d\\s+|(?:^|\\s)(?:și|si|iar|apoi|plus|aceea|adaug[ăa]|pune|noteaz[ăa]|alt[ăa]?|nou[ăa]?)\\s+)';
        // Când folosești tipurile (ai spus „task”, „deadline”…), și „întâlnire / call / notă” devin tip oriunde,
        // mai puțin în construcții obișnuite („am întâlnire”, „după întâlnire”, „o întâlnire”).
        const labeled = new RegExp('(?<![\\p{L}\\d])(?:' + STRONG + ')(?![\\p{L}])', 'iu').test(text);
        const NOT_LABEL = '(?<!(?:^|\\s)(?:am|ai|are|avem|aveți|au|o|un|la|după|dupa|de|cu|pentru|despre|din|această|aceasta|acea|prima|ultima|următoarea|urmatoarea|fost|altă|alta)\\s+)';
        const WEAK_RE = labeled ? '(?<![\\p{L}\\d])' + NOT_LABEL : LB;
        const kwRe = new RegExp('(?:(?<![\\p{L}\\d])(' + STRONG + ')|' + WEAK_RE + '(' + WEAK + '))(?=\\s*[:,\\-–]|\\s|$)\\s*[:,\\-–]?\\s*', 'giu');
        const typeOf = (word) => { for (const [t, re] of KW) if (new RegExp('^(?:' + re + ')$', 'iu').test(word)) return t; return null; };
        // scoate cuvintele de legătură rămase la capete („adaugă un”, „și o”, „nou”…)
        const FILL_END = /(?:^|\s)(?:și|si|iar|apoi|plus|adaug[ăa]|pune|noteaz[ăa]|un|o|niște|niste|alt|alt[ăa]|mai)$/iu;
        const FILL_START = /^(?:nou|nou[ăa]|noi|și|si|iar|apoi)(?:\s+|$)/iu;
        const trimFill = (s) => {
          s = String(s).replace(/^[\s.,;:!?\-–]+|[\s.,;:!?\-–]+$/g, '');
          for (let k = 0; k < 6; k++) { const n = s.replace(FILL_END, '').replace(FILL_START, '').replace(/^[\s.,;:!?\-–]+|[\s.,;:!?\-–]+$/g, ''); if (n === s) break; s = n; }
          return s.trim();
        };
        const segs = [];
        let last = 0, curType = null, mm;
        while ((mm = kwRe.exec(text))) {
          const before = trimFill(text.slice(last, mm.index));
          if (before) segs.push({ type: curType, text: before });
          curType = typeOf(mm[1] || mm[2]); last = mm.index + mm[0].length;
          if (mm[0].length === 0) kwRe.lastIndex++;
        }
        const tail = trimFill(text.slice(last));
        if (tail) segs.push({ type: curType, text: tail });
        if (!segs.length) segs.push({ type: null, text });
        const NUME = { todo: 'task', deadline: 'deadline', meeting: 'întâlnire', note: 'notiță' };
        const userMsg = segs.map((s, i) => `Segment ${i + 1} [${s.type ? 'TIP IMPUS: ' + NUME[s.type] : 'tip liber'}]: ${s.text}`).join('\n');

        let clients = [];
        try { clients = JSON.parse(await env.PROGRAMARI.get('__clients__') || '[]') || []; } catch {}
        const clientNames = clients.map(c => c.name).filter(Boolean).slice(0, 150);
        const sys = `Ești Gibilan, asistentul agenției web C Design. Utilizatorul îți dictează (în română, vorbit, uneori fără punctuație) lucruri de făcut. Le transformi în elemente de agendă.
Tipuri:
- "todo": ceva de făcut (sună, trimite, verifică, fă, termină). date = termenul, dacă e spus.
- "meeting": întâlnire, call, discuție programată cu cineva, la o dată (și oră dacă e spusă).
- "deadline": predare / lansare / termen-limită al unui proiect („până pe…”, „trebuie predat…”, „lansăm…”).
- "note": o notiță / informație de ținut minte (ce vrea un client, o idee, o decizie). content = textul complet al notiței, corectat.
Textul vine împărțit în segmente. Dacă un segment are TIP IMPUS, TOATE elementele din el au acel tip (un segment poate conține mai multe elemente, de ex. o listă de task-uri). La „tip liber” alegi tu tipul.
Fiecare element are "seg" = numărul segmentului din care vine.
Reguli:
- Un element pentru fiecare lucru distinct. Nu inventa nimic ce nu s-a spus.
- title: scurt, clar, cu majusculă, la imperativ pentru todo (ex. „Sună-l pe Bogdan pentru Șindelița”), corect gramatical, cu diacritice.
- date: YYYY-MM-DD sau "" dacă nu s-a spus. Azi este ${todayStr}. Calendar pentru zilele următoare:
${cal.join('\n')}
  „săptămâna viitoare” fără zi = lunea următoare; „la început de lună X” = ziua 1–5, „la jumătatea lunii X” = 15; o lună trecută înseamnă anul viitor.
- time: HH:MM (24h) sau "".
- priority: "high" doar dacă s-a spus urgent / important / cât mai repede; altfel "normal".
- client: numele EXACT din lista de clienți dacă e pomenit unul dintre ei, altfel "". Clienți: ${clientNames.join('; ') || '(niciunul)'}
Răspunde DOAR cu JSON: {"items":[{"seg":1,"type":"todo|meeting|deadline|note","title":"","date":"","time":"","priority":"normal|high","client":"","content":""}]}`;
        let items = null;
        try {
          const out = await env.AI.run('@cf/meta/llama-3.3-70b-instruct-fp8-fast', {
            messages: [{ role: 'system', content: sys }, { role: 'user', content: userMsg }], max_tokens: 1200, temperature: 0.1,
          });
          const raw = typeof out.response === 'string' ? out.response : JSON.stringify(out.response || '');
          const m = raw.match(/\{[\s\S]*\}/);
          if (m) items = JSON.parse(m[0]).items;
        } catch {}
        const okDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(String(s || '')) && !isNaN(Date.parse(s)) ? String(s) : '';
        const okTime = (s) => { const m = /^(\d{1,2})[:.](\d{2})$/.exec(String(s || '').trim()); return m && +m[1] < 24 && +m[2] < 60 ? m[1].padStart(2, '0') + ':' + m[2] : ''; };
        const findClient = (n) => {
          n = String(n || '').trim().toLowerCase(); if (!n) return null;
          return clients.find(c => String(c.name || '').toLowerCase() === n) || clients.find(c => String(c.name || '').toLowerCase().includes(n) || n.includes(String(c.name || '').toLowerCase())) || null;
        };
        let ai = true;
        if (!Array.isArray(items) || !items.length) {
          ai = false;   // rezervă: câte un task pentru fiecare propoziție
          items = [];
          segs.forEach((s, i) => {
            if (s.type === 'note') { items.push({ seg: i + 1, type: 'note', title: s.text.slice(0, 60), content: s.text }); return; }
            s.text.split(/(?:[.;!?\n]+|,\s+|\s+(?:și apoi|apoi|după aceea)\s+)/i).map(x => x.trim()).filter(x => x.length > 2)
              .forEach(t => items.push({ seg: i + 1, type: s.type || 'todo', title: t }));
          });
        }
        const clean = items.slice(0, 30).map(it => {
          const sg = segs[(parseInt(it.seg) || 1) - 1] || (segs.length === 1 ? segs[0] : null);
          const forced = sg && sg.type ? sg.type : null;
          const type = forced || (['todo', 'meeting', 'deadline', 'note'].includes(it.type) ? it.type : 'todo');
          let title = String(it.title || '').replace(/\s+/g, ' ').trim().slice(0, 200);
          if (title) title = title.charAt(0).toUpperCase() + title.slice(1);
          const c = findClient(it.client);
          const o = { type, title, date: okDate(it.date), time: type === 'meeting' ? okTime(it.time) : '', priority: it.priority === 'high' ? 'high' : 'normal', clientId: c ? c.id : '', clientName: c ? c.name : '', explicit: !!forced };
          if (type === 'note') o.content = String(it.content || (sg && sg.text) || title).trim().slice(0, 5000);
          // o dată trecută (ex. „la jumătatea lui februarie” spus în decembrie) înseamnă anul următor
          if (o.date && o.date < todayStr) {
            const past = (Date.parse(todayStr) - Date.parse(o.date)) / 86400000;
            const y = okDate(String(+o.date.slice(0, 4) + 1) + o.date.slice(4));
            o.date = (past > 60 && y && y >= todayStr) ? y : '';   // dată neclară: o alegi tu în listă
          }
          if (type !== 'todo' && !o.date) o.date = todayStr;
          return o;
        }).filter(o => o.title);
        return json({ items: clean, ai, today: todayStr });
      } catch { return json({ error: 'Eroare server' }, 500); }
    }

    if (path.match(/^\/api\/gibilan\/todo\/[^/]+\/done$/) && request.method === 'PATCH') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      try {
        const id = path.replace('/api/gibilan/todo/', '').replace('/done', '');
        const raw = await env.PROGRAMARI.get('__gibilan__');
        const data = raw ? JSON.parse(raw) : { meetings: [], todos: [], deadlines: [] };
        const todo = (data.todos || []).find(t => t.id === id);
        if (!todo) return json({ error: 'Negăsit' }, 404);
        todo.done = !todo.done;
        await env.PROGRAMARI.put('__gibilan__', JSON.stringify(data));
        return json({ success: true, done: todo.done });
      } catch { return json({ error: 'Eroare server' }, 500); }
    }

    if (path.startsWith('/api/gibilan/todo/') && !path.endsWith('/done') && request.method === 'PATCH') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      try {
        const id = path.replace('/api/gibilan/todo/', '');
        const body = await request.json();
        const raw = await env.PROGRAMARI.get('__gibilan__');
        const data = raw ? JSON.parse(raw) : { meetings: [], todos: [], deadlines: [] };
        const item = (data.todos || []).find(t => t.id === id);
        if (!item) return json({ error: 'Negăsit' }, 404);
        Object.assign(item, body);
        await env.PROGRAMARI.put('__gibilan__', JSON.stringify(data));
        return json({ success: true });
      } catch { return json({ error: 'Eroare server' }, 500); }
    }

    if (path.startsWith('/api/gibilan/todo/') && !path.endsWith('/done') && request.method === 'DELETE') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      try {
        const id = path.replace('/api/gibilan/todo/', '');
        const raw = await env.PROGRAMARI.get('__gibilan__');
        const data = raw ? JSON.parse(raw) : { meetings: [], todos: [], deadlines: [] };
        data.todos = (data.todos || []).filter(t => t.id !== id);
        await env.PROGRAMARI.put('__gibilan__', JSON.stringify(data));
        return json({ success: true });
      } catch { return json({ error: 'Eroare server' }, 500); }
    }

    if (path === '/api/gibilan/deadline' && request.method === 'POST') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      try {
        const { title, date, project, notes, clientId } = await request.json();
        if (!title || !date) return json({ error: 'Titlul și data sunt obligatorii' }, 400);
        const raw = await env.PROGRAMARI.get('__gibilan__');
        const data = raw ? JSON.parse(raw) : { meetings: [], todos: [], deadlines: [] };
        const id = `d_${Date.now()}`;
        data.deadlines = data.deadlines || [];
        data.deadlines.push({ id, title, date, project: project || '', notes: notes || '', clientId: clientId || '' });
        await env.PROGRAMARI.put('__gibilan__', JSON.stringify(data));
        return json({ success: true, id });
      } catch { return json({ error: 'Eroare server' }, 500); }
    }

    if (path.startsWith('/api/gibilan/deadline/') && request.method === 'PATCH') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      try {
        const id = path.replace('/api/gibilan/deadline/', '');
        const body = await request.json();
        const raw = await env.PROGRAMARI.get('__gibilan__');
        const data = raw ? JSON.parse(raw) : { meetings: [], todos: [], deadlines: [] };
        const item = (data.deadlines || []).find(d => d.id === id);
        if (!item) return json({ error: 'Negăsit' }, 404);
        Object.assign(item, body);
        await env.PROGRAMARI.put('__gibilan__', JSON.stringify(data));
        return json({ success: true });
      } catch { return json({ error: 'Eroare server' }, 500); }
    }

    if (path.startsWith('/api/gibilan/deadline/') && request.method === 'DELETE') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      try {
        const id = path.replace('/api/gibilan/deadline/', '');
        const raw = await env.PROGRAMARI.get('__gibilan__');
        const data = raw ? JSON.parse(raw) : { meetings: [], todos: [], deadlines: [] };
        data.deadlines = (data.deadlines || []).filter(d => d.id !== id);
        await env.PROGRAMARI.put('__gibilan__', JSON.stringify(data));
        return json({ success: true });
      } catch { return json({ error: 'Eroare server' }, 500); }
    }

    // ── CLIENȚI ──────────────────────────────────────────────
    // ── NOTIȚE DE LA ÎNTÂLNIRI (admin) ────────────────────────
    // __meeting_notes__ = [{ id, title, date, clientId, meetingId, participants, content, actions, createdAt, updatedAt }]
    if (path === '/api/meeting-notes' || /^\/api\/meeting-notes\/n_[A-Za-z0-9_]+$/.test(path)) {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      const KEY = '__meeting_notes__';
      const clean = (b, prev) => {
        const str = (v, n) => String(v == null ? '' : v).replace(/\u0000/g, '').slice(0, n);
        const o = { ...(prev || {}) };
        if (b.title !== undefined) o.title = str(b.title, 160).trim();
        if (b.date !== undefined) o.date = /^\d{4}-\d{2}-\d{2}$/.test(String(b.date)) ? String(b.date) : '';
        if (b.clientId !== undefined) o.clientId = str(b.clientId, 64) || null;
        if (b.meetingId !== undefined) o.meetingId = str(b.meetingId, 64) || null;
        if (b.participants !== undefined) o.participants = str(b.participants, 300).trim();
        if (b.content !== undefined) o.content = str(b.content, 20000);
        if (b.actions !== undefined) o.actions = str(b.actions, 5000);
        return o;
      };
      try {
        const raw = await env.PROGRAMARI.get(KEY);
        const list = raw ? JSON.parse(raw) : [];
        if (path === '/api/meeting-notes' && request.method === 'GET') {
          const cid = url.searchParams.get('client');
          const out = cid ? list.filter(n => n.clientId === cid) : list;
          return json(out.sort((a, b) => String(b.date || b.createdAt).localeCompare(String(a.date || a.createdAt))));
        }
        if (path === '/api/meeting-notes' && request.method === 'POST') {
          const n = clean(await request.json().catch(() => ({})));
          if (!n.title && !n.content) return json({ error: 'Scrie un titlu sau conținutul notiței' }, 400);
          const now = new Date().toISOString();
          const note = { id: 'n_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7), title: n.title || 'Notiță întâlnire',
            date: n.date || now.slice(0, 10), clientId: n.clientId || null, meetingId: n.meetingId || null,
            participants: n.participants || '', content: n.content || '', actions: n.actions || '', createdAt: now, updatedAt: now };
          list.push(note);
          await env.PROGRAMARI.put(KEY, JSON.stringify(list));
          return json(note);
        }
        const id = path.split('/').pop();
        const idx = list.findIndex(n => n.id === id);
        if (idx === -1) return json({ error: 'Notiță negăsită' }, 404);
        if (request.method === 'PUT') {
          const n = clean(await request.json().catch(() => ({})), list[idx]);
          if (!n.title) n.title = 'Notiță întâlnire';
          n.updatedAt = new Date().toISOString();
          list[idx] = n;
          await env.PROGRAMARI.put(KEY, JSON.stringify(list));
          return json(n);
        }
        if (request.method === 'DELETE') {
          list.splice(idx, 1);
          await env.PROGRAMARI.put(KEY, JSON.stringify(list));
          return json({ ok: true });
        }
        return json({ error: 'Metodă nepermisă' }, 405);
      } catch { return json({ error: 'Eroare server' }, 500); }
    }

    // ── DOCUMENTE CLIENȚI (PDF, private — doar din admin) ─────
    // Indexul: __client_files__ = [{ id, clientId, name, label, size, uploadedAt }]
    // Conținutul: __cfile__<id> (binar). Nu se servesc niciodată public.
    if (path === '/api/client-files' && request.method === 'GET') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      try {
        const raw = await env.PROGRAMARI.get('__client_files__');
        let list = raw ? JSON.parse(raw) : [];
        const cid = url.searchParams.get('client');
        if (cid) list = list.filter(x => x.clientId === cid);
        list.sort((a, b) => String(b.uploadedAt).localeCompare(String(a.uploadedAt)));
        return json(list);
      } catch { return json({ error: 'Eroare server' }, 500); }
    }

    if (path === '/api/client-files' && request.method === 'POST') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      try {
        const cid = String(url.searchParams.get('client') || '');
        const rawClients = await env.PROGRAMARI.get('__clients__');
        const clients = rawClients ? JSON.parse(rawClients) : [];
        if (!clients.some(c => c.id === cid)) return json({ error: 'Client negăsit' }, 404);
        const buf = await request.arrayBuffer();
        const MAX = 20 * 1024 * 1024;
        if (!buf.byteLength) return json({ error: 'Fișierul e gol' }, 400);
        if (buf.byteLength > MAX) return json({ error: 'Fișier prea mare (max 20 MB)' }, 400);
        const head = new Uint8Array(buf, 0, Math.min(5, buf.byteLength));
        if (String.fromCharCode(...head) !== '%PDF-') return json({ error: 'Se acceptă doar fișiere PDF' }, 400);
        let name = String(url.searchParams.get('name') || 'document.pdf').replace(/[\\/\u0000-\u001f"<>]/g, '').trim().slice(0, 140) || 'document.pdf';
        if (!/\.pdf$/i.test(name)) name += '.pdf';
        const label = String(url.searchParams.get('label') || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 120);
        const id = 'f_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
        await env.PROGRAMARI.put('__cfile__' + id, buf, { metadata: { ct: 'application/pdf', name } });
        const raw = await env.PROGRAMARI.get('__client_files__');
        const list = raw ? JSON.parse(raw) : [];
        const item = { id, clientId: cid, name, label, size: buf.byteLength, uploadedAt: new Date().toISOString() };
        list.push(item);
        await env.PROGRAMARI.put('__client_files__', JSON.stringify(list));
        return json(item);
      } catch { return json({ error: 'Eroare la încărcare' }, 500); }
    }

    if (/^\/api\/client-files\/f_[A-Za-z0-9_]+$/.test(path) && request.method === 'GET') {
      if (!isAdmin(url, env)) return new Response('Acces neautorizat', { status: 401 });
      try {
        const id = path.split('/').pop();
        const obj = await env.PROGRAMARI.getWithMetadata('__cfile__' + id, { type: 'arrayBuffer' });
        if (!obj.value) return new Response('Fișier negăsit', { status: 404 });
        const name = (obj.metadata && obj.metadata.name) || 'document.pdf';
        const ascii = name.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9._ -]/g, '_');
        const disp = (url.searchParams.get('download') ? 'attachment' : 'inline') + '; filename="' + ascii + '"; filename*=UTF-8\'\'' + encodeURIComponent(name);
        return new Response(obj.value, { headers: {
          'Content-Type': 'application/pdf', 'Content-Disposition': disp,
          'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff', 'X-Robots-Tag': 'noindex'
        } });
      } catch { return new Response('Eroare', { status: 500 }); }
    }

    if (/^\/api\/client-files\/f_[A-Za-z0-9_]+$/.test(path) && request.method === 'DELETE') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      try {
        const id = path.split('/').pop();
        const raw = await env.PROGRAMARI.get('__client_files__');
        const list = raw ? JSON.parse(raw) : [];
        await env.PROGRAMARI.delete('__cfile__' + id);
        await env.PROGRAMARI.put('__client_files__', JSON.stringify(list.filter(x => x.id !== id)));
        return json({ ok: true });
      } catch { return json({ error: 'Eroare server' }, 500); }
    }

    if (path === '/api/clients' && request.method === 'GET') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      try {
        const raw = await env.PROGRAMARI.get('__clients__');
        return json(raw ? JSON.parse(raw) : []);
      } catch { return json({ error: 'Eroare server' }, 500); }
    }

    if (path === '/api/client' && request.method === 'POST') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      try {
        const fields = cleanClientFields(await request.json().catch(() => ({})));
        if (!fields.name) return json({ error: 'Numele este obligatoriu' }, 400);
        const raw = await env.PROGRAMARI.get('__clients__');
        const clients = raw ? JSON.parse(raw) : [];
        const client = {
          id: 'c_' + Date.now(), ...fields,
          createdAt: new Date().toISOString().split('T')[0]
        };
        clients.push(client);
        await env.PROGRAMARI.put('__clients__', JSON.stringify(clients));
        return json(client);
      } catch { return json({ error: 'Eroare server' }, 500); }
    }

    if (path.match(/^\/api\/client\/[^/]+$/) && request.method === 'PATCH') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      try {
        const id = path.replace('/api/client/', '');
        const body = await request.json();
        const raw = await env.PROGRAMARI.get('__clients__');
        const clients = raw ? JSON.parse(raw) : [];
        const idx = clients.findIndex(c => c.id === id);
        if (idx === -1) return json({ error: 'Client negăsit' }, 404);
        // se actualizează doar câmpurile cunoscute; id-ul și data creării rămân
        const fields = cleanClientFields({ ...clients[idx], ...body });
        if (!fields.name) return json({ error: 'Numele este obligatoriu' }, 400);
        clients[idx] = { ...clients[idx], ...fields };
        await env.PROGRAMARI.put('__clients__', JSON.stringify(clients));
        return json(clients[idx]);
      } catch { return json({ error: 'Eroare server' }, 500); }
    }

    if (path.match(/^\/api\/client\/[^/]+$/) && request.method === 'DELETE') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      try {
        const id = path.replace('/api/client/', '');
        const raw = await env.PROGRAMARI.get('__clients__');
        const clients = raw ? JSON.parse(raw) : [];
        await env.PROGRAMARI.put('__clients__', JSON.stringify(clients.filter(c => c.id !== id)));
        // documentele clientului se șterg odată cu el
        try {
          const rawF = await env.PROGRAMARI.get('__client_files__');
          const files = rawF ? JSON.parse(rawF) : [];
          const mine = files.filter(x => x.clientId === id);
          if (mine.length) {
            await Promise.all(mine.map(x => env.PROGRAMARI.delete('__cfile__' + x.id)));
            await env.PROGRAMARI.put('__client_files__', JSON.stringify(files.filter(x => x.clientId !== id)));
          }
        } catch {}
        return json({ ok: true });
      } catch { return json({ error: 'Eroare server' }, 500); }
    }

    // ── THEME ─────────────────────────────────────────────────

    const THEME_DEFAULT = {
      teal:        '#c9a96e',
      bg:          '#ffffff',
      bg2:         '#f7f7f7',
      bg3:         '#eeeeee',
      bg4:         '#e5e5e5',
      text:        '#111111',
      soft:        '#444444',
      heading:     '#111111',
      fontHeading: 'Space Grotesk',
      fontBody:    'DM Sans'
    };

    function hexToRgba(hex, alpha) {
      const r = parseInt(hex.slice(1,3),16), g = parseInt(hex.slice(3,5),16), b = parseInt(hex.slice(5,7),16);
      return `rgba(${r},${g},${b},${alpha})`;
    }

    function lightenHex(hex, amount) {
      let r = Math.min(255, parseInt(hex.slice(1,3),16) + amount);
      let g = Math.min(255, parseInt(hex.slice(3,5),16) + amount);
      let b = Math.min(255, parseInt(hex.slice(5,7),16) + amount);
      return '#' + [r,g,b].map(v=>v.toString(16).padStart(2,'0')).join('');
    }

    function darkenHex(hex, amount) {
      let r = Math.max(0, parseInt(hex.slice(1,3),16) - amount);
      let g = Math.max(0, parseInt(hex.slice(3,5),16) - amount);
      let b = Math.max(0, parseInt(hex.slice(5,7),16) - amount);
      return '#' + [r,g,b].map(v=>v.toString(16).padStart(2,'0')).join('');
    }

    const FONT_GOOGLE_MAP = {
      'Syne':          'Syne:wght@700;800',
      'Raleway':       'Raleway:wght@700;800',
      'Oswald':        'Oswald:wght@500;700',
      'Space Grotesk': 'Space+Grotesk:wght@600;700',
      'Bebas Neue':    'Bebas+Neue',
      'DM Sans':       'DM+Sans:ital,wght@0,300;0,400;0,500;1,400',
      'Inter':         'Inter:wght@300;400;500',
      'Nunito':        'Nunito:wght@300;400;600',
      'Roboto':        'Roboto:wght@300;400;500',
      'Open Sans':     'Open+Sans:wght@300;400;600',
      'Lato':          'Lato:wght@300;400;700',
    };

    function buildThemeCss(t) {
      const teal = t.teal || THEME_DEFAULT.teal;
      const bg   = t.bg   || THEME_DEFAULT.bg;
      const bg2  = t.bg2  || THEME_DEFAULT.bg2;
      const bg3  = t.bg3  || THEME_DEFAULT.bg3;
      const text = t.text || THEME_DEFAULT.text;
      const soft = t.soft || THEME_DEFAULT.soft;
      const fh   = t.fontHeading || THEME_DEFAULT.fontHeading;
      const fb   = t.fontBody    || THEME_DEFAULT.fontBody;
      const tealDk  = darkenHex(teal, 30);
      const tealLt  = lightenHex(teal, 30);
      const bg4     = lightenHex(bg3, 8);
      const muted   = darkenHex(soft, 40);
      // Adaptive vars based on bg luminance
      const bgR = parseInt(bg.slice(1,3),16);
      const bgG = parseInt(bg.slice(3,5),16);
      const bgB = parseInt(bg.slice(5,7),16);
      const lum = 0.2126*bgR/255 + 0.7152*bgG/255 + 0.0722*bgB/255;
      const isLight = lum > 0.5;
      const heading = t.heading || (isLight ? '#111111' : '#f0f4f8');
      const border     = isLight ? 'rgba(0,0,0,.10)'  : 'rgba(255,255,255,.07)';
      const borderSoft = isLight ? 'rgba(0,0,0,.16)'  : 'rgba(255,255,255,.11)';
      const navColor = t.navColor || bg;
      const navR = parseInt(navColor.slice(1,3),16);
      const navG = parseInt(navColor.slice(3,5),16);
      const navB = parseInt(navColor.slice(5,7),16);
      const navLum = 0.2126*navR/255 + 0.7152*navG/255 + 0.0722*navB/255;
      const navIsLight = navLum > 0.5;
      const navText  = t.navText  || (navIsLight ? '#111111' : '#ffffff');
      const navPhone = t.navPhone || (navIsLight ? '#111111' : '#ffffff');
      const navBurger = t.navBurger || (navIsLight ? '#111111' : '#ffffff');
      const navBg      = `rgba(${navR},${navG},${navB},.92)`;
      const navBgSolid = `rgba(${navR},${navG},${navB},.97)`;
      const hG = (a) => `rgba(${bgR},${bgG},${bgB},${a})`;
      const heroGrad    = `linear-gradient(105deg,${hG(.97)} 0%,${hG(.90)} 35%,${hG(.72)} 60%,${hG(.45)} 100%)`;
      const heroGradMob = `linear-gradient(180deg,${hG(.82)} 0%,${hG(.75)} 50%,${hG(.92)} 100%)`;
      const heroGradXs  = `linear-gradient(180deg,${hG(.88)} 0%,${hG(.72)} 55%,${hG(.95)} 100%)`;
      const fonts = [...new Set([FONT_GOOGLE_MAP[fh], FONT_GOOGLE_MAP[fb]].filter(Boolean))];
      const importUrl = fonts.length ? `@import url('https://fonts.googleapis.com/css2?family=${fonts.join('&family=')}&display=swap');\n` : '';
      return `${importUrl}:root{` +
        `--teal:${teal};--teal-dk:${tealDk};--teal-lt:${tealLt};` +
        `--teal-dim:${hexToRgba(teal,.08)};--teal-glow:${hexToRgba(teal,.18)};--teal-border:${hexToRgba(teal,.30)};` +
        `--bg:${bg};--bg2:${bg2};--bg3:${bg3};--bg4:${bg4};` +
        `--text:${text};--soft:${soft};--muted:${muted};--heading:${heading};` +
        `--border:${border};--border-soft:${borderSoft};` +
        `--nav-bg:${navBg};--nav-bg-solid:${navBgSolid};--nav-text:${navText};--nav-phone:${navPhone};--nav-burger:${navBurger};` +
        `--hero-grad:${heroGrad};--hero-grad-mob:${heroGradMob};--hero-grad-xs:${heroGradXs};` +
        `--font-heading:'${fh}',sans-serif;--font-body:'${fb}',sans-serif}` +
        `body{font-family:'${fb}',sans-serif!important}` +
        `h1,h2,h3,h4,h5,h6,.logo,.hero h1,.section-title,.card-title{font-family:'${fh}',sans-serif!important}` +
        `.nav-phone{color:${navPhone}!important}.hamburger span{background:${navBurger}!important}`;
    }

    if (path === '/theme.css') {
      try {
        const raw = await env.PROGRAMARI.get('__theme__');
        let t = raw ? JSON.parse(raw) : THEME_DEFAULT;
        // Ensure missing keys get defaults
        if (!t.text)    t.text    = THEME_DEFAULT.text;
        if (!t.soft)    t.soft    = THEME_DEFAULT.soft;
        if (!t.heading) t.heading = THEME_DEFAULT.heading;
        if (!raw) await env.PROGRAMARI.put('__theme__', JSON.stringify(t));
        const css = buildThemeCss(t);
        return new Response(css, { headers: { 'Content-Type': 'text/css;charset=utf-8', 'Cache-Control': 'no-cache, no-store, must-revalidate' } });
      } catch { return new Response('', { headers: { 'Content-Type': 'text/css' } }); }
    }

    if (path === '/api/theme' && request.method === 'GET') {
      try {
        const raw = await env.PROGRAMARI.get('__theme__');
        return json(raw ? JSON.parse(raw) : THEME_DEFAULT);
      } catch { return json(THEME_DEFAULT); }
    }

    if (path === '/api/theme' && request.method === 'PUT') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      try {
        const body = await request.json();
        await env.PROGRAMARI.put('__theme__', JSON.stringify(body));
        return json({ success: true });
      } catch { return json({ error: 'Eroare server' }, 500); }
    }

    // ── LAYOUT (section order per page) ──────────────────────


    const LAYOUT_DEFAULTS = {
      index: ['hero','carousel','showcase','services','portfolio','about','testimonials','contact'],
      'web-design-bucuresti': ['hero','trust','services','portfolio','process','contact'],
      'web-design-cluj':      ['hero','trust','services','portfolio','process','contact'],
      'web-design-timisoara': ['hero','trust','services','portfolio','process','contact'],
      'web-design-auto':      ['hero','trust','services','portfolio','process','contact'],
      'web-design-restaurante':['hero','trust','services','portfolio','process','contact'],
      'web-design-afaceri-mici':['hero','trust','services','portfolio','process','contact'],
    };

    const LAYOUT_LABELS = {
      hero:'Hero principal', carousel:'Banner carousel', showcase:'Device showcase',
      services:'Servicii (teaser)', about:'Strip despre noi', startup:'Strip pachet startup',
      industries:'Industrii', process:'Procesul nostru', portfolio:'Portofoliu',
      testimonials:'Testimoniale', contact:'CTA final (contact)', trust:'Trust / statistici',
    };

    if (path.startsWith('/api/layout/') && request.method === 'GET') {
      const page = path.replace('/api/layout/','');
      if (!LAYOUT_DEFAULTS[page]) return json({ error: 'Pagină necunoscută' }, 404);
      try {
        const raw = await env.PROGRAMARI.get('__layout__' + page);
        const stored = raw ? JSON.parse(raw) : {};
        const normalized = Array.isArray(stored) ? { order: stored } : stored;
        return json({
          order:  normalized.order  || LAYOUT_DEFAULTS[page],
          hidden: normalized.hidden || [],
          blocks: normalized.blocks || {},
          labels: LAYOUT_LABELS,
          default: LAYOUT_DEFAULTS[page]
        });
      } catch { return json({ order: LAYOUT_DEFAULTS[page], hidden: [], blocks: {}, labels: LAYOUT_LABELS, default: LAYOUT_DEFAULTS[page] }); }
    }

    if (path.startsWith('/api/layout/') && request.method === 'PUT') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      const page = path.replace('/api/layout/','');
      if (!LAYOUT_DEFAULTS[page]) return json({ error: 'Pagină necunoscută' }, 404);
      try {
        const body = await request.json();
        await env.PROGRAMARI.put('__layout__' + page, JSON.stringify({
          order:  body.order  || [],
          hidden: body.hidden || [],
          blocks: body.blocks || {}
        }));
        return json({ success: true });
      } catch { return json({ error: 'Eroare server' }, 500); }
    }

    // ── CONȚINUT EDITABIL (API admin) ─────────────────────────

    if (path.startsWith('/api/content/') && request.method === 'GET') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      const page = path.replace('/api/content/', '');
      if (!CONTENT_PAGES[page]) return json({ error: 'Pagină necunoscută' }, 404);
      try {
        const assetUrl = new URL(request.url);
        assetUrl.pathname = CONTENT_PAGES[page];
        const resp = await env.ASSETS.fetch(new Request(assetUrl.toString()));
        const fields = extractContentFields(await resp.text());
        const raw = await env.PROGRAMARI.get('__content__' + page);
        const overrides = raw ? JSON.parse(raw) : {};
        for (const f of fields) f.value = overrides[f.key] || '';
        return json({ fields });
      } catch { return json({ error: 'Eroare' }, 500); }
    }

    if (path.startsWith('/api/content/') && request.method === 'PUT') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      const page = path.replace('/api/content/', '');
      if (!CONTENT_PAGES[page]) return json({ error: 'Pagină necunoscută' }, 404);
      try {
        const body = await request.json();
        const clean = {};
        let n = 0;
        for (const [k, v] of Object.entries(body.overrides || {})) {
          if (typeof v !== 'string' || !v.trim()) continue;
          if (++n > 500) break;
          clean[String(k).slice(0, 100)] = v.trim().slice(0, 4000);
        }
        await env.PROGRAMARI.put('__content__' + page, JSON.stringify(clean));
        return json({ success: true, saved: Object.keys(clean).length });
      } catch { return json({ error: 'Eroare' }, 500); }
    }

    // ── SITE SETTINGS (hero image etc.) ──────────────────────
    // ── VOCE HD (text → vorbire, engleză britanică) — doar admin ──
    // Folosește modelul Deepgram Aura-2 găzduit de Cloudflare (Workers AI),
    // prin același binding ca asistentul de chat; fără chei externe.
    if (path === '/api/tts' && request.method === 'POST') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      if (!env.AI) return json({ error: 'Voce HD indisponibilă' }, 503);
      const ipT = request.headers.get('CF-Connecting-IP') || 'unknown';
      if (!(await checkRateLimit(env, 'tts_' + ipT, 80, 3600))) return json({ error: 'Prea multe cereri' }, 429);
      const b = await request.json().catch(() => ({}));
      const text = String(b.text || '').replace(/\s+/g, ' ').trim().slice(0, 700);
      if (!text) return json({ error: 'Text lipsă' }, 400);
      const speaker = ['draco', 'pandora'].includes(b.voice) ? b.voice : 'draco';
      try {
        const out = await env.AI.run('@cf/deepgram/aura-2-en', { text, speaker }, { returnRawResponse: true });
        const hdr = { 'Content-Type': 'audio/mpeg', 'Cache-Control': 'no-store' };
        if (out instanceof Response) {
          if (!out.ok) return json({ error: 'Voce HD indisponibilă' }, 502);
          const ct = out.headers.get('content-type') || '';
          if (/json/i.test(ct)) {
            const j = await out.json().catch(() => null);
            const b64 = j && (j.audio || (j.result && j.result.audio));
            if (typeof b64 !== 'string' || !b64) return json({ error: 'Voce HD indisponibilă' }, 502);
            const bin = atob(b64); const bytes = new Uint8Array(bin.length);
            for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
            return new Response(bytes, { headers: hdr });
          }
          if (ct && /^audio\//i.test(ct)) hdr['Content-Type'] = ct;
          return new Response(out.body, { headers: hdr });
        }
        if (out && typeof out.getReader === 'function') return new Response(out, { headers: hdr });
        if (out && typeof out.audio === 'string') {
          const bin = atob(out.audio); const bytes = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
          return new Response(bytes, { headers: hdr });
        }
        return json({ error: 'Voce HD indisponibilă' }, 502);
      } catch (e) { return json({ error: 'Voce HD indisponibilă' }, 502); }
    }

    // ── Datele legale ale firmei, publice (subsolul site-ului) ─────
    // Doar denumirea, CUI-ul, Reg. Com., statutul de TVA și contactul — fără sediu, IBAN sau reprezentant.
    if (path === '/api/company' && (request.method === 'GET' || request.method === 'HEAD')) {
      let t = {};
      try { t = JSON.parse(await env.PROGRAMARI.get('__contract_template__') || '{}') || {}; } catch {}
      const v = (x, n) => String(x == null ? '' : x).trim().slice(0, n);
      return new Response(JSON.stringify({
        nume: v(t.prestNume, 120) || COMPANY_LEGAL_NAME, cui: v(t.prestCui, 20) || COMPANY_DEFAULTS.cui, regcom: v(t.prestRegcom, 40) || COMPANY_DEFAULTS.regcom,
        // plătitorii de TVA au CUI-ul cu prefixul RO; adresa sediului nu se publică pe site
        tva: /^RO/i.test(v(t.prestCui, 20) || COMPANY_DEFAULTS.cui), email: v(t.prestEmail, 120) || 'office@c-design.ro',
        tel: v(t.prestTel, 40) || '0753 116 155', web: v(t.prestWeb, 80) || 'www.c-design.ro',
      }), { headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=600' } });
    }

    // ── ANAF: completare date firmă după CUI — doar admin ─────
    if (path === '/api/anaf/cui' && request.method === 'GET') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      const cui = String(url.searchParams.get('cui') || '').toUpperCase().replace(/^RO/, '').replace(/\s+/g, '');
      if (!/^\d{2,10}$/.test(cui)) return json({ error: 'CUI invalid: trebuie să conțină între 2 și 10 cifre.' }, 400);
      try {
        const cached = await env.PROGRAMARI.get('__anaf_' + cui);
        if (cached) return json({ ...JSON.parse(cached), cached: true });
      } catch {}
      const ipA = request.headers.get('CF-Connecting-IP') || 'unknown';
      if (!(await checkRateLimit(env, 'anaf_' + ipA, 40, 3600))) return json({ error: 'Prea multe căutări. Încearcă din nou peste câteva minute.' }, 429);
      const r = await anafLookupCached(env, cui);
      if (!r.firm) return json({ error: r.error, ...(r.notFound ? { notFound: true } : {}) }, r.status || 502);
      return json(r.firm);
    }

    // ── PUSH (notificări pe telefon) — doar admin ─────────────
    if (path.startsWith('/api/push/')) {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      try {
        const readSubs = async () => { try { const v = JSON.parse(await env.PROGRAMARI.get('__push_subs__') || '[]'); return Array.isArray(v) ? v : []; } catch { return []; } };
        if (path === '/api/push/key' && request.method === 'GET') {
          const vapid = await pushVapid(env);
          const subs = await readSubs();
          return json({ key: vapid.pub, devices: subs.map(s => ({ id: s.endpoint.slice(-16), label: s.label || 'Dispozitiv', createdAt: s.createdAt || 0 })) });
        }
        if (path === '/api/push/subscribe' && request.method === 'POST') {
          const b = await request.json().catch(() => ({}));
          const sub = b.subscription || {};
          const keys = sub.keys || {};
          if (!pushEndpointOk(sub.endpoint) || String(sub.endpoint).length > 1000) return json({ error: 'Abonament invalid' }, 400);
          let okKeys = false;
          try { okKeys = pushB64uDec(keys.p256dh).length === 65 && pushB64uDec(keys.auth).length === 16; } catch {}
          if (!okKeys) return json({ error: 'Chei invalide' }, 400);
          let subs = (await readSubs()).filter(s => s.endpoint !== sub.endpoint);
          subs.unshift({ endpoint: sub.endpoint, keys: { p256dh: keys.p256dh, auth: keys.auth }, label: String(b.label || 'Dispozitiv').slice(0, 60), createdAt: Date.now() });
          subs = subs.slice(0, 20);
          await env.PROGRAMARI.put('__push_subs__', JSON.stringify(subs));
          return json({ success: true, devices: subs.length });
        }
        if (path === '/api/push/unsubscribe' && request.method === 'POST') {
          const b = await request.json().catch(() => ({}));
          const subs = await readSubs();
          const left = b.all ? [] : subs.filter(s => s.endpoint !== b.endpoint && s.endpoint.slice(-16) !== b.id);
          await env.PROGRAMARI.put('__push_subs__', JSON.stringify(left));
          return json({ success: true, devices: left.length });
        }
        if (path === '/api/push/test' && request.method === 'POST') {
          const results = await pushNotifyAll(env, { title: '🔔 Test notificare', body: 'Notificările C Design Admin funcționează pe acest dispozitiv.', tab: 'settings', tag: 'test' });
          const ok = results.filter(r => r >= 200 && r < 300).length;
          return json({ success: ok > 0, sent: ok, total: results.length, statuses: results });
        }
        return json({ error: 'Not found' }, 404);
      } catch (e) { return json({ error: 'Eroare server' }, 500); }
    }

    if (path === '/api/site-settings' && request.method === 'GET') {
      try {
        const raw = await env.PROGRAMARI.get('__site_settings__');
        return json(raw ? JSON.parse(raw) : {});
      } catch { return json({}); }
    }
    if (path === '/api/site-settings' && request.method === 'PUT') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      try {
        const raw = await env.PROGRAMARI.get('__site_settings__');
        const existing = raw ? JSON.parse(raw) : {};
        const body = await request.json();
        const updated = Object.assign({}, existing, body);
        await env.PROGRAMARI.put('__site_settings__', JSON.stringify(updated));
        return json({ success: true });
      } catch { return json({ error: 'Eroare' }, 500); }
    }

    // ── MAINTENANCE API ───────────────────────────────────────
    if (path === '/api/maintenance' && request.method === 'GET') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      try {
        const raw = await env.PROGRAMARI.get('__maintenance__');
        return json(raw ? JSON.parse(raw) : { enabled: false, title: '', message: '', date: '' });
      } catch { return json({ error: 'Eroare' }, 500); }
    }
    if (path === '/api/maintenance' && request.method === 'PUT') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      try {
        const body = await request.json();
        await env.PROGRAMARI.put('__maintenance__', JSON.stringify({
          enabled: !!body.enabled,
          title:   String(body.title   || 'Site în construcție').slice(0, 120),
          message: String(body.message || 'Revenim în curând cu ceva nou!').slice(0, 400),
          date:    String(body.date    || '').slice(0, 60),
        }));
        return json({ success: true });
      } catch { return json({ error: 'Eroare' }, 500); }
    }

    // ── CHAT ECHIPA AI (Cloudflare Workers AI — gratuit, fără cheie API) ──
    if (path === '/api/agent-chat' && request.method === 'POST') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      if (!env.AI) return json({ error: 'Workers AI nu este activat. Adaugă binding-ul AI în Cloudflare Pages → Settings → Functions → AI bindings (variabila AI).' }, 503);
      try {
        const body = await request.json();
        const persona = AGENT_PERSONAS[String(body.agent || '')];
        if (!persona) return json({ error: 'Agent necunoscut' }, 400);
        const userMsgs = Array.isArray(body.messages) ? body.messages.slice(-12) : [];
        const system = 'Ești ' + persona.label + ', parte din echipa agenției de web design C Design din România. Rolul tău: ' + persona.role
          + ' Răspunzi MEREU în limba română, concis, prietenos și la obiect, rămânând în rolul tău. Dacă întrebarea nu ține de expertiza ta, spui scurt asta și sugerezi ce coleg din echipă ar fi mai potrivit.';
        const messages = [{ role: 'system', content: system }];
        for (const m of userMsgs) {
          if (m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string') {
            messages.push({ role: m.role, content: m.content.slice(0, 4000) });
          }
        }
        const out = await env.AI.run('@cf/meta/llama-3.3-70b-instruct-fp8-fast', { messages, max_tokens: 800 });
        const reply = (out && (out.response || out.result)) || '';
        return json({ reply: String(reply).trim() || 'Nu am putut genera un răspuns.' });
      } catch (e) { return json({ error: 'Eroare: ' + String((e && e.message) || e) }, 500); }
    }

    // Asistent intern „Gibilan" pe DATELE PLATFORMEI — doar admin, Workers AI.
    // Răspunde STRICT din KV-ul nostru (programări, clienți, oferte, CRM, cheltuieli,
    // mesaje, conversații). NU folosește surse externe sau token-uri de consolă.
    if (path === '/api/admin-assistant' && request.method === 'POST') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      if (!env.AI) return json({ error: 'Workers AI nu este activat. Adaugă binding-ul AI în Cloudflare Pages → Settings → Functions → AI bindings.' }, 503);
      try {
        const body = await request.json();
        const userMsgs = Array.isArray(body.messages) ? body.messages.slice(-10) : [];
        const snapshot = await buildPlatformSnapshot(env);
        const system =
          'Ești „Gibilan", asistentul intern al platformei agenției de web design C Design. ' +
          'Răspunzi EXCLUSIV pe baza datelor platformei furnizate mai jos (programări, clienți, oferte, CRM, cheltuieli, mesaje, conversații). ' +
          'Reguli stricte:\n' +
          '1. Folosești DOAR cifrele și informațiile din secțiunea „DATE PLATFORMĂ". Nu inventezi nimic.\n' +
          '2. Dacă răspunsul nu se află în date, spui clar: „Nu am această informație în datele platformei." și, dacă e util, din ce tab din admin s-ar putea afla.\n' +
          '3. Nu folosești surse externe, nu estimezi, nu completezi cu presupuneri.\n' +
          '4. Răspunzi în română, scurt și la obiect, cu cifrele exacte din date.\n\n' +
          '=== DATE PLATFORMĂ (la zi) ===\n' + snapshot + '\n=== SFÂRȘIT DATE ===';
        const messages = [{ role: 'system', content: system }];
        for (const m of userMsgs) {
          if (m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string') {
            messages.push({ role: m.role, content: m.content.slice(0, 2000) });
          }
        }
        const out = await env.AI.run('@cf/meta/llama-3.3-70b-instruct-fp8-fast', { messages, max_tokens: 700 });
        const reply = (out && (out.response || out.result)) || '';
        return json({ reply: String(reply).trim() || 'Nu am putut genera un răspuns.' });
      } catch (e) { return json({ error: 'Eroare: ' + String((e && e.message) || e) }, 500); }
    }

    // Asistent virtual public (chat pe site) — Workers AI, fără auth, rate-limited.
    // Răspunde vizitatorilor despre servicii și îi îndrumă spre o ofertă/contact.
    if (path === '/api/assistant' && request.method === 'POST') {
      const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
      const ok = await checkRateLimit(env, 'assistant_' + ip, 40, 3600);
      const langEN = /^en/i.test(new URL(request.url).searchParams.get('lang') || '') || /\/en(\/|$)/.test(request.headers.get('Referer') || '');
      if (!ok) return json({ reply: langEN ? 'You have sent a lot of messages in a short time. Let\'s talk directly: call +40 753 116 155 or email office@c-design.ro. 🙂' : 'Ai trimis multe mesaje într-un timp scurt. Hai să discutăm direct: sună la 0753 116 155 sau scrie la office@c-design.ro. 🙂' }, 200, request);
      const FALLBACK = 'Cel mai simplu e să discutăm direct — programează o consultanță gratuită pe pagina Programare, sună la 0753 116 155 sau scrie la office@c-design.ro și îți facem o ofertă cu preț fix, fără costuri ascunse.';
      if (!env.AI) return json({ reply: FALLBACK }, 200, request);
      const body0 = await request.json().catch(() => ({}));
      const EN_CHAT = langEN || (body0 && body0.lang === 'en');
      const validEmail = (e) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e);
      const convId = String((body0 && body0.id) || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64) || (crypto.randomUUID ? crypto.randomUUID() : 'c' + Date.now() + Math.random().toString(36).slice(2));
      const email = String((body0 && body0.email) || '').trim().slice(0, 160);
      // Salvează conversația în KV (lead), când avem un email valid.
      // La primul mesaj al unei conversații noi: notificare email + intrare CRM.
      async function logConv(userText, replyText) {
        if (!email || !validEmail(email)) return;
        try {
          const key = 'chat:' + convId;
          let conv = await env.PROGRAMARI.get(key, 'json');
          const isNew = !conv || typeof conv !== 'object';
          if (isNew) conv = { id: convId, email, createdAt: Date.now(), ip, messages: [] };
          conv.email = email;
          conv.updatedAt = Date.now();
          if (userText) conv.messages.push({ role: 'user', content: String(userText).slice(0, 1500), ts: Date.now() });
          if (replyText) conv.messages.push({ role: 'assistant', content: String(replyText).slice(0, 2000), ts: Date.now() });
          if (conv.messages.length > 120) conv.messages = conv.messages.slice(-120);
          if (isNew) conv.status = 'nou';
          const lastUser = [...conv.messages].reverse().find(m => m.role === 'user');
          const meta = { email, updatedAt: conv.updatedAt, count: conv.messages.length, preview: (lastUser ? lastUser.content : '').slice(0, 90), status: conv.status || 'nou' };
          await env.PROGRAMARI.put(key, JSON.stringify(conv), { metadata: meta });
          if (isNew) {
            const firstMsg = userText ? String(userText).slice(0, 500) : '';
            notifyPush({ title: '💬 Lead nou din chat', body: String(email).slice(0, 80) + (firstMsg ? ': ' + firstMsg.replace(/\s+/g, ' ').slice(0, 120) : ''), tab: 'chatai', tag: 'lead' });
            // 1) Notificare email către agenție
            try {
              const apiKey = env.RESEND_API_KEY || RESEND_API_KEY;
              if (apiKey) {
                await fetch('https://api.resend.com/emails', {
                  method: 'POST',
                  headers: { 'Authorization': 'Bearer ' + apiKey, 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    from: 'C Design <notificari@c-design.ro>',
                    to: [env.NOTIFY_EMAIL || NOTIFY_EMAIL],
                    reply_to: email,
                    subject: '💬 Lead nou din chat AI: ' + email,
                    html: '<div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;">'
                      + '<h2 style="color:#0e1f1c;">Lead nou din asistentul de pe site</h2>'
                      + '<p><strong>Email:</strong> <a href="mailto:' + email + '">' + email + '</a></p>'
                      + (firstMsg ? '<p><strong>Primul mesaj:</strong><br>' + firstMsg.replace(/</g, '&lt;') + '</p>' : '')
                      + '<p style="margin-top:18px;"><a href="https://www.c-design.ro/programari.html" style="background:#00a8a8;color:#fff;padding:11px 22px;border-radius:8px;text-decoration:none;font-weight:700;">Vezi conversația în admin → Chat AI</a></p>'
                      + '<p style="color:#9aa5b4;font-size:.8rem;margin-top:18px;">c-design.ro · 0753 116 155</p></div>',
                  }),
                });
              }
            } catch (e) {}
            // 2) Intrare CRM (cu dedup după email)
            try {
              const raw = await env.PROGRAMARI.get('__crm__');
              const entries = raw ? JSON.parse(raw) : [];
              const exists = entries.some(en => (en.client && en.client.toLowerCase() === email.toLowerCase()) || (en.note && en.note.toLowerCase().includes(email.toLowerCase())));
              if (!exists) {
                const cid = 'crm_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
                entries.unshift({ id: cid, client: email, proiect: 'Lead din chat AI', valoare: '', termen: '', status: 'oferta', note: 'Lead automat din asistentul de pe site.' + (firstMsg ? ' Primul mesaj: ' + firstMsg : ''), createdAt: new Date().toISOString() });
                await env.PROGRAMARI.put('__crm__', JSON.stringify(entries));
              }
            } catch (e) {}
          }
        } catch (e) {}
      }
      try {
        const userMsgs = Array.isArray(body0.messages) ? body0.messages.slice(-10) : [];
        const lastUserMsg = [...userMsgs].reverse().find(m => m && m.role === 'user' && typeof m.content === 'string');
        const system = 'Ești asistentul virtual al C Design, o agenție de web design din Ilfov și București, care lucrează cu clienți din toată România. '
          + 'Rolul tău: ajuți vizitatorii cu informații despre servicii și îi îndrumi cu căldură să ne contacteze pentru o ofertă personalizată gratuită. '
          + 'SERVICII: Site de prezentare (domeniu .ro și găzduire incluse; mobile-first; SEO de bază inclus). '
          + 'Redesign site (modernizare + viteză, fără pierderea poziției pe Google). Design grafic & logo (identitate vizuală). Mentenanță (actualizări, securitate, suport). '
          + 'Pachet Startup: site + logo + prezență online, de la 400 €. Experiență din 2017. '
          + 'REGULI: răspunzi MEREU în limba română, scurt (2-4 propoziții), prietenos, fără jargon tehnic. '
          + 'NU inventa prețuri exacte (singura cifră permisă: „de la 400 €" pentru Pachetul Startup) — explică faptul că prețul e fix și se stabilește printr-o consultanță gratuită, în funcție de nevoi. '
          + 'Când e potrivit, îndrumă spre acțiune: „programează o consultanță gratuită" (pagina de Programare), sună la 0753 116 155 sau scrie la office@c-design.ro. '
          + 'Dacă întrebarea nu ține de web design sau de serviciile noastre, răspunzi scurt și politicos și revii la cum putem ajuta cu site-ul. Nu promite lucruri pe care agenția nu le oferă.';
        const systemFinal = EN_CHAT
          ? system.replace('răspunzi MEREU în limba română', 'răspunzi MEREU în limba engleză (British English), chiar dacă instrucțiunile sunt în română')
              .replace(/0753 116 155/g, '+40 753 116 155').replace('pagina de Programare', 'pagina Book a call')
          : system;
        const messages = [{ role: 'system', content: systemFinal }];
        for (const m of userMsgs) {
          if (m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string') {
            messages.push({ role: m.role, content: m.content.slice(0, 1500) });
          }
        }
        if (messages.length === 1) {
          return json({ reply: EN_CHAT ? 'Hi! 👋 I\'m the C Design assistant. How can I help — a new website, a redesign or a quote for your business?' : 'Salut! 👋 Sunt asistentul C Design. Cu ce te pot ajuta — un site nou, un redesign sau o ofertă pentru afacerea ta?', id: convId }, 200, request);
        }
        const out = await env.AI.run('@cf/meta/llama-3.3-70b-instruct-fp8-fast', { messages, max_tokens: 400 });
        const FALLBACK_EN = 'The easiest way is to talk directly — book a free consultation on the Book a call page, call +40 753 116 155 or email office@c-design.ro and we\'ll send you a fixed-price quote with no hidden costs.';
        const reply = (String((out && (out.response || out.result)) || '').trim()) || (EN_CHAT ? FALLBACK_EN : FALLBACK);
        await logConv(lastUserMsg ? lastUserMsg.content : '', reply);
        return json({ reply, id: convId }, 200, request);
      } catch (e) {
        return json({ reply: FALLBACK, id: convId }, 200, request);
      }
    }

    // Conversații asistent (admin) — listă lead-uri din chat
    if (path === '/api/conversations' && request.method === 'GET') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      try {
        const out = [];
        let cursor;
        do {
          const list = await env.PROGRAMARI.list({ prefix: 'chat:', limit: 1000, cursor });
          for (const k of list.keys) out.push({ id: k.name.slice(5), ...(k.metadata || {}) });
          cursor = list.list_complete ? null : list.cursor;
        } while (cursor);
        out.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
        return json({ conversations: out }, 200, request);
      } catch (e) { return json({ error: 'Eroare: ' + String((e && e.message) || e) }, 500, request); }
    }

    // Conversație asistent (admin) — transcript complet / ștergere
    if (path.startsWith('/api/conversation/')) {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      const cid = path.slice('/api/conversation/'.length).replace(/[^a-zA-Z0-9_-]/g, '');
      if (!cid) return json({ error: 'ID invalid' }, 400);
      if (request.method === 'GET') {
        const conv = await env.PROGRAMARI.get('chat:' + cid, 'json');
        if (!conv) return json({ error: 'Conversație negăsită' }, 404, request);
        return json({ conversation: conv }, 200, request);
      }
      if (request.method === 'PUT') {
        const conv = await env.PROGRAMARI.get('chat:' + cid, 'json');
        if (!conv) return json({ error: 'Conversație negăsită' }, 404, request);
        const upd = await request.json().catch(() => ({}));
        if (typeof upd.status === 'string') conv.status = upd.status.slice(0, 20);
        const lastUser = [...(conv.messages || [])].reverse().find(m => m.role === 'user');
        const meta = { email: conv.email || '', updatedAt: conv.updatedAt || Date.now(), count: (conv.messages || []).length, preview: (lastUser ? lastUser.content : '').slice(0, 90), status: conv.status || 'nou' };
        await env.PROGRAMARI.put('chat:' + cid, JSON.stringify(conv), { metadata: meta });
        return json({ ok: true }, 200, request);
      }
      if (request.method === 'DELETE') {
        await env.PROGRAMARI.delete('chat:' + cid);
        return json({ ok: true }, 200, request);
      }
    }

    // Lead-uri publice din formulare (concurs, promo, cere-ofertă, contact)
    // → salvate ca mesaje în admin (tab Mesaje) + notificare email.
    // Jeton anti-spam pentru bifa „Nu sunt robot”
    if (path === '/api/human-token' && request.method === 'GET') {
      const ipH = request.headers.get('CF-Connecting-IP') || 'unknown';
      if (!(await checkRateLimit(env, 'human_' + ipH, 40, 3600))) return json({ error: 'Prea multe cereri.' }, 429, request);
      return new Response(JSON.stringify({ token: await makeHumanToken(env) }), { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
    }

    if ((path === '/api/messages' || path === '/api/submit-form') && request.method === 'POST') {
      if (!(await isHuman(request, env))) return json(HUMAN_REQUIRED, 403, request);
      const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
      const allowed = await checkRateLimit(env, 'msgpost_' + ip, 8, 3600);
      if (!allowed) return json({ error: 'Prea multe cereri. Reîncearcă mai târziu.' }, 429, request);
      try {
        const b = await request.json().catch(() => ({}));
        const name = String(b.name || '').trim();
        const phone = String(b.phone || '').trim();
        const email = String(b.email || '').trim();
        const service = String(b.service || 'Formular').trim();
        const message = String(b.message || '').trim();
        if (!name || !message || (!phone && !email)) return json({ error: 'Completează câmpurile obligatorii.' }, 400);
        const mid = 'msg_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
        const rec = { id: mid, name: name.slice(0, 120), phone: phone.slice(0, 40), email: email.slice(0, 160), service: service.slice(0, 80), message: message.slice(0, 5000), createdAt: Date.now(), status: 'nou', ip };
        try {
          await env.PROGRAMARI.put('msg:' + mid, JSON.stringify(rec), { metadata: { name: rec.name, email: rec.email, service: rec.service, createdAt: rec.createdAt, status: 'nou', preview: (service + ' — ' + message).replace(/\n/g, ' ').slice(0, 90) } });
        } catch (e) {}
        notifyPush({ title: '✉️ Mesaj nou — ' + rec.service.slice(0, 60), body: rec.name.slice(0, 60) + ': ' + rec.message.replace(/\s+/g, ' ').slice(0, 140), tab: 'mesaje', tag: 'mesaj' });
        try { await sendContactNotification({ name: rec.name, phone: rec.phone || '-', email: rec.email || '-', service: rec.service, message: rec.message }, env); } catch (e) {}
        return json({ success: true });
      } catch { return json({ error: 'A apărut o eroare. Încearcă din nou.' }, 500); }
    }

    // Mesaje contact (admin) — listă
    if (path === '/api/messages' && request.method === 'GET') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      try {
        const out = [];
        let cursor;
        do {
          const list = await env.PROGRAMARI.list({ prefix: 'msg:', limit: 1000, cursor });
          for (const k of list.keys) out.push({ id: k.name.slice(4), ...(k.metadata || {}) });
          cursor = list.list_complete ? null : list.cursor;
        } while (cursor);
        out.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        return json({ messages: out }, 200, request);
      } catch (e) { return json({ error: 'Eroare: ' + String((e && e.message) || e) }, 500, request); }
    }

    // Mesaj contact (admin) — detaliu / status / ștergere
    if (path.startsWith('/api/message/')) {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      const mid = path.slice('/api/message/'.length).replace(/[^a-zA-Z0-9_-]/g, '');
      if (!mid) return json({ error: 'ID invalid' }, 400);
      if (request.method === 'GET') {
        const rec = await env.PROGRAMARI.get('msg:' + mid, 'json');
        if (!rec) return json({ error: 'Mesaj negăsit' }, 404, request);
        return json({ message: rec }, 200, request);
      }
      if (request.method === 'PUT') {
        const rec = await env.PROGRAMARI.get('msg:' + mid, 'json');
        if (!rec) return json({ error: 'Mesaj negăsit' }, 404, request);
        const upd = await request.json().catch(() => ({}));
        if (typeof upd.status === 'string') rec.status = upd.status.slice(0, 20);
        await env.PROGRAMARI.put('msg:' + mid, JSON.stringify(rec), { metadata: { name: rec.name || '', email: rec.email || '', createdAt: rec.createdAt || Date.now(), status: rec.status || 'nou', preview: String(rec.message || '').slice(0, 90) } });
        return json({ ok: true }, 200, request);
      }
      if (request.method === 'DELETE') {
        await env.PROGRAMARI.delete('msg:' + mid);
        return json({ ok: true }, 200, request);
      }
    }

    // Google Search Console (admin) — performanță din ultimele 28 zile
    if (path === '/api/gsc' && request.method === 'GET') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      if (!env.GSC_SA_KEY) return json({ configured: false }, 200, request);
      try {
        const site = env.GSC_SITE_URL || 'https://www.c-design.ro/';
        const token = await gscAccessToken(env);
        const end = new Date(Date.now() - 3 * 86400000);
        const start = new Date(end.getTime() - 27 * 86400000);
        const startDate = gscDateStr(start), endDate = gscDateStr(end);
        const [totalsRows, queryRows, pageRows] = await Promise.all([
          gscQuery(token, site, { startDate, endDate }),
          gscQuery(token, site, { startDate, endDate, dimensions: ['query'], rowLimit: 25 }),
          gscQuery(token, site, { startDate, endDate, dimensions: ['page'], rowLimit: 25 }),
        ]);
        const t = totalsRows[0] || { clicks: 0, impressions: 0, ctr: 0, position: 0 };
        return json({
          configured: true,
          site,
          range: { startDate, endDate },
          totals: { clicks: t.clicks || 0, impressions: t.impressions || 0, ctr: t.ctr || 0, position: t.position || 0 },
          queries: queryRows.map(r => ({ q: r.keys[0], clicks: r.clicks, impressions: r.impressions, ctr: r.ctr, position: r.position })),
          pages: pageRows.map(r => ({ url: r.keys[0], clicks: r.clicks, impressions: r.impressions, ctr: r.ctr, position: r.position })),
        }, 200, request);
      } catch (e) {
        return json({ configured: true, error: String((e && e.message) || e) }, 200, request);
      }
    }

    // Media upload — cu ?name=<fișier existent> suprascrie imaginea în loc
    // (folosit de optimizarea din admin: referințele /media/ rămân valabile)
    if (path === '/api/media' && request.method === 'POST') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      try {
        const ct = request.headers.get('Content-Type') || '';
        const isImg = ct.startsWith('image/');
        const isVid = ct.startsWith('video/');
        if (!isImg && !isVid) return json({ error: 'Doar imagini sau video acceptate' }, 400);
        const buf = await request.arrayBuffer();
        const maxBytes = isVid ? 24 * 1024 * 1024 : 5 * 1024 * 1024;
        if (buf.byteLength > maxBytes) return json({ error: isVid ? 'Video prea mare (max 24MB). Comprimă-l sau folosește un clip mai scurt.' : 'Imagine prea mare (max 5MB)' }, 400);
        const overwrite = url.searchParams.get('name') || '';
        let filename;
        if (overwrite) {
          if (!/^[A-Za-z0-9._-]+$/.test(overwrite)) return json({ error: 'Nume invalid' }, 400);
          const existing = await env.PROGRAMARI.get('__media__' + overwrite);
          if (existing === null) return json({ error: 'Fișierul nu există' }, 404);
          filename = overwrite;
        } else {
          let ext;
          if (isVid) ext = ct.includes('webm') ? 'webm' : ct.includes('ogg') ? 'ogv' : ct.includes('quicktime') ? 'mov' : 'mp4';
          else ext = ct.includes('png') ? 'png' : ct.includes('gif') ? 'gif' : ct.includes('webp') ? 'webp' : 'jpg';
          filename = 'media_' + Date.now() + '.' + ext;
        }
        await env.PROGRAMARI.put('__media__' + filename, buf, { metadata: { ct } });
        return json({ url: '/media/' + filename, filename });
      } catch { return json({ error: 'Eroare la upload' }, 500); }
    }

    if (path.startsWith('/media/') && request.method === 'GET') {
      const filename = path.replace('/media/', '');
      if (!filename || filename.includes('..')) return new Response('Not found', { status: 404 });
      try {
        const obj = await env.PROGRAMARI.getWithMetadata('__media__' + filename, { type: 'arrayBuffer' });
        if (!obj.value) return new Response('Not found', { status: 404 });
        const ct = (obj.metadata && obj.metadata.ct) || 'image/jpeg';
        return new Response(obj.value, {
          headers: { 'Content-Type': ct, 'Cache-Control': 'public, max-age=31536000', ...getCors(request) }
        });
      } catch { return new Response('Eroare', { status: 500 }); }
    }

    // Raport utilizare media: unde e folosită fiecare imagine pe site
    if (path === '/api/media/usage' && request.method === 'GET') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      try {
        const usage = await collectMediaUsage(env, Object.keys(LAYOUT_DEFAULTS));
        return json({ usage });
      } catch { return json({ error: 'Eroare' }, 500); }
    }

    // Curățare referințe moarte: elimină din conținut (setări, blocuri, blog)
    // referințele către imagini /media/ care nu mai există în KV → fix 404
    if (path === '/api/media/clean-refs' && request.method === 'POST') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      try {
        const list = await env.PROGRAMARI.list({ prefix: '__media__' });
        const existing = new Set(list.keys.map(k => k.name.replace('__media__', '')));
        const isDead = (u) => {
          const m = String(u).match(/\/media\/([A-Za-z0-9._-]+)/);
          return m ? !existing.has(m[1]) : false;
        };
        const report = [];

        // 1. Setări site (hero desktop/mobil etc.)
        try {
          const raw = await env.PROGRAMARI.get('__site_settings__');
          if (raw) {
            const s = JSON.parse(raw);
            let changed = false;
            for (const k of Object.keys(s)) {
              if (typeof s[k] === 'string' && s[k].includes('/media/') && isDead(s[k])) {
                report.push('Setări site: golit câmpul "' + k + '" (' + s[k] + ')');
                delete s[k];
                changed = true;
              }
            }
            if (changed) await env.PROGRAMARI.put('__site_settings__', JSON.stringify(s));
          }
        } catch {}

        // 2. Blocuri custom din layout-uri (imagini, bannere)
        const cleanNode = (node, loc) => {
          if (Array.isArray(node)) {
            for (let i = node.length - 1; i >= 0; i--) {
              const it = node[i];
              if (it && typeof it === 'object' && !Array.isArray(it) && it.type === 'image'
                  && typeof it.src === 'string' && it.src.includes('/media/') && isDead(it.src)) {
                report.push(loc + ': element imagine eliminat (' + it.src + ')');
                node.splice(i, 1);
                continue;
              }
              cleanNode(it, loc);
            }
          } else if (node && typeof node === 'object') {
            for (const k of Object.keys(node)) {
              const v = node[k];
              if (typeof v === 'string' && v.includes('/media/') && isDead(v)) {
                report.push(loc + ': golit câmpul "' + k + '" (' + v + ')');
                delete node[k];
              } else {
                cleanNode(v, loc);
              }
            }
          }
        };
        for (const page of Object.keys(LAYOUT_DEFAULTS)) {
          try {
            const raw = await env.PROGRAMARI.get('__layout__' + page);
            if (!raw) continue;
            const layout = JSON.parse(raw);
            const before = report.length;
            cleanNode(layout.blocks || layout, 'Blocuri "' + page + '"');
            if (report.length > before) await env.PROGRAMARI.put('__layout__' + page, JSON.stringify(layout));
          } catch {}
        }

        // 3. Articole blog: elimină tag-urile <img> cu src inexistent
        try {
          const raw = await env.PROGRAMARI.get('__blog__');
          if (raw) {
            const posts = JSON.parse(raw);
            let changed = false;
            for (const p of posts) {
              if (typeof p.content !== 'string') continue;
              p.content = p.content.replace(/<img\b[^>]*>/gi, (tag) => {
                const m = tag.match(/src\s*=\s*["']([^"']+)["']/i);
                if (m && m[1].includes('/media/') && isDead(m[1])) {
                  report.push('Blog "' + (p.title || p.slug) + '": imagine eliminată (' + m[1] + ')');
                  changed = true;
                  return '';
                }
                return tag;
              });
            }
            if (changed) await env.PROGRAMARI.put('__blog__', JSON.stringify(posts));
          }
        } catch {}

        return json({ success: true, cleaned: report.length, report });
      } catch { return json({ error: 'Eroare la curățare' }, 500); }
    }

    if (path.startsWith('/api/media') && request.method === 'GET') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      try {
        const list = await env.PROGRAMARI.list({ prefix: '__media__' });
        const files = list.keys.map(k => ({
          filename: k.name.replace('__media__', ''),
          url: '/media/' + k.name.replace('__media__', ''),
          ct: k.metadata?.ct || 'image/*',
          ts: parseInt((k.name.match(/(\d+)\./) || [])[1] || '0')
        }));
        files.sort((a, b) => b.ts - a.ts);
        return json({ files });
      } catch { return json({ error: 'Eroare' }, 500); }
    }

    if (path.startsWith('/api/media/') && request.method === 'DELETE') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      const filename = path.replace('/api/media/', '');
      try {
        // Blocăm ștergerea imaginilor încă folosite pe site (previne 404-uri).
        // Ștergerea forțată se face explicit cu ?force=1.
        if (url.searchParams.get('force') !== '1') {
          const usage = await collectMediaUsage(env, Object.keys(LAYOUT_DEFAULTS));
          if (usage[filename] && usage[filename].length) {
            return json({ error: 'Imaginea este folosită pe site', inUse: true, locations: usage[filename] }, 409);
          }
        }
        await env.PROGRAMARI.delete('__media__' + filename);
        return json({ success: true });
      } catch { return json({ error: 'Eroare' }, 500); }
    }

    // ── SERVICII (catalog pentru oferte) ─────────────────────

    if (path === '/api/servicii' && request.method === 'GET') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      try {
        const raw = await env.PROGRAMARI.get('__servicii__');
        // Servicii noi adăugate după seed inițial — migrare automată
        const migrations = [
          { id:'svc_d17', nume:'Integrare Google Search Console', descriere:'Verificarea proprietății, sitemap XML, conectarea cu Google Analytics, raport cu erorile de indexare', pret:120, moneda:'EUR', unitate:'proiect', categorie:'seo' },
          { id:'svc_promo', nume:'Pachet promo — ofertă de lansare', descriere:'Site de prezentare (până la 5 pagini), optimizare SEO, profil Google Business configurat și conturi de Instagram și Facebook. Preț normal: 750 EUR.', pret:400, moneda:'EUR', unitate:'proiect', categorie:'pachete', promo:true },
        ];
        if (raw !== null) {
          const lista = JSON.parse(raw);
          if (fixServiciiTexts(lista)) await env.PROGRAMARI.put('__servicii__', JSON.stringify(lista));
          // Fiecare serviciu nou se adaugă o singură dată; dacă îl ștergi din catalog, nu mai revine.
          let applied = [];
          try { applied = JSON.parse(await env.PROGRAMARI.get('__servicii_migrations__') || '[]'); } catch {}
          if (!Array.isArray(applied)) applied = [];
          const ids = new Set(lista.map(s => s.id));
          const toAdd = migrations.filter(m => !ids.has(m.id) && !applied.includes(m.id));
          const nowApplied = [...new Set([...applied, ...migrations.filter(m => ids.has(m.id) || toAdd.includes(m)).map(m => m.id)])];
          if (nowApplied.length !== applied.length) await env.PROGRAMARI.put('__servicii_migrations__', JSON.stringify(nowApplied));
          if (toAdd.length) {
            // pachetele apar primele în catalog
            const updated = [...toAdd.filter(m => m.categorie === 'pachete'), ...lista, ...toAdd.filter(m => m.categorie !== 'pachete')];
            await env.PROGRAMARI.put('__servicii__', JSON.stringify(updated));
            return json(updated);
          }
          return json(lista);
        }
        // Prima accesare — seed cu servicii tipice agenție web design România
        const defaults = [
          { id:'svc_d01', nume:'Site de prezentare', descriere:'5 pagini, design responsiv, CMS, Google Analytics și SEO de bază', pret:899, moneda:'EUR', unitate:'proiect', categorie:'web-design' },
          { id:'svc_d02', nume:'Site de prezentare premium', descriere:'Peste 10 pagini, design personalizat, blog, mai multe limbi, integrări API', pret:1800, moneda:'EUR', unitate:'proiect', categorie:'web-design' },
          { id:'svc_d03', nume:'Magazin online (e-commerce)', descriere:'WooCommerce sau Shopify, catalog de produse, plăți online, livrare', pret:2500, moneda:'EUR', unitate:'proiect', categorie:'web-design' },
          { id:'svc_d04', nume:'Landing page', descriere:'Pagină optimizată pentru conversii, teste A/B, formulare integrate', pret:450, moneda:'EUR', unitate:'proiect', categorie:'web-design' },
          { id:'svc_d05', nume:'Redesign pentru site-ul existent', descriere:'Redesign complet, cu păstrarea conținutului, migrarea datelor și redirecționări SEO', pret:700, moneda:'EUR', unitate:'proiect', categorie:'web-design' },
          { id:'svc_d06', nume:'Audit SEO complet', descriere:'Analiză tehnică, cuvinte-cheie, concurență și raport cu recomandări', pret:300, moneda:'EUR', unitate:'proiect', categorie:'seo' },
          { id:'svc_d07', nume:'SEO lunar', descriere:'Optimizare continuă, conținut, link building, raport lunar, 15–25 de cuvinte-cheie', pret:400, moneda:'EUR', unitate:'lună', categorie:'seo' },
          { id:'svc_d08', nume:'SEO local (Google Maps)', descriere:'Optimizarea profilului Google Business, listări în directoare locale, recenzii', pret:250, moneda:'EUR', unitate:'lună', categorie:'seo' },
          { id:'svc_d09', nume:'Administrare Google Ads', descriere:'Configurarea și optimizarea campaniilor Search, Display și Shopping, raport lunar', pret:350, moneda:'EUR', unitate:'lună', categorie:'marketing' },
          { id:'svc_d10', nume:'Administrare Meta Ads', descriere:'Campanii pe Facebook și Instagram, teste A/B, retargeting, raport lunar', pret:350, moneda:'EUR', unitate:'lună', categorie:'marketing' },
          { id:'svc_d11', nume:'Administrare social media', descriere:'12 postări pe lună, texte, grafică personalizată, monitorizarea comunității', pret:300, moneda:'EUR', unitate:'lună', categorie:'marketing' },
          { id:'svc_d12', nume:'Email marketing și newsletter', descriere:'Design de șablon, segmentarea listei, trimiterea campaniilor, raport de deschideri', pret:200, moneda:'EUR', unitate:'lună', categorie:'marketing' },
          { id:'svc_d13', nume:'Mentenanță site – nivel de bază', descriere:'Actualizări CMS și plugin-uri, backup lunar, monitorizarea funcționării, o oră de suport', pret:100, moneda:'EUR', unitate:'lună', categorie:'mentenanta' },
          { id:'svc_d14', nume:'Mentenanță site – nivel avansat', descriere:'Actualizări, backup săptămânal, securitate, 4 ore de modificări pe lună, raport', pret:200, moneda:'EUR', unitate:'lună', categorie:'mentenanta' },
          { id:'svc_d15', nume:'Design de logo', descriere:'3 variante de concept, fișiere finale (AI, SVG, PNG, PDF)', pret:350, moneda:'EUR', unitate:'proiect', categorie:'grafic' },
          { id:'svc_d16', nume:'Identitate vizuală completă', descriere:'Logo, paletă de culori, fonturi, carte de vizită, antet și ghid de brand', pret:800, moneda:'EUR', unitate:'proiect', categorie:'grafic' },
          ...migrations.filter(m => m.categorie !== 'pachete'),
        ];
        defaults.unshift(...migrations.filter(m => m.categorie === 'pachete'));
        await env.PROGRAMARI.put('__servicii__', JSON.stringify(defaults));
        await env.PROGRAMARI.put('__servicii_migrations__', JSON.stringify(migrations.map(m => m.id)));
        return json(defaults);
      } catch { return json([]); }
    }

    if (path === '/api/servicii' && request.method === 'POST') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      try {
        const body = await request.json();
        if (!body.nume || body.pret === undefined) return json({ error: 'Câmpuri obligatorii lipsă' }, 400);
        const raw = await env.PROGRAMARI.get('__servicii__');
        const lista = raw ? JSON.parse(raw) : [];
        const svc = {
          id: 'svc_' + Date.now(),
          nume: String(body.nume).slice(0, 120),
          descriere: String(body.descriere || '').slice(0, 300),
          pret: parseFloat(body.pret) || 0,
          moneda: ['EUR', 'RON'].includes(body.moneda) ? body.moneda : 'EUR',
          unitate: ['proiect', 'lună', 'oră', 'pagină', 'an'].includes(body.unitate) ? body.unitate : 'proiect',
          categorie: SVC_CATEGORII.includes(body.categorie) ? body.categorie : 'altele',
        };
        lista.push(svc);
        await env.PROGRAMARI.put('__servicii__', JSON.stringify(lista));
        return json(svc);
      } catch { return json({ error: 'Eroare server' }, 500); }
    }

    if (path.startsWith('/api/servicii/') && request.method === 'PUT') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      const id = path.replace('/api/servicii/', '');
      try {
        const body = await request.json();
        const raw = await env.PROGRAMARI.get('__servicii__');
        const lista = raw ? JSON.parse(raw) : [];
        const idx = lista.findIndex(s => s.id === id);
        if (idx === -1) return json({ error: 'Serviciu negăsit' }, 404);
        lista[idx] = {
          ...lista[idx],
          ...(body.nume !== undefined && { nume: String(body.nume).slice(0, 120) }),
          ...(body.descriere !== undefined && { descriere: String(body.descriere).slice(0, 300) }),
          ...(body.pret !== undefined && { pret: parseFloat(body.pret) || 0 }),
          ...(body.moneda && ['EUR', 'RON'].includes(body.moneda) && { moneda: body.moneda }),
          ...(body.unitate && ['proiect','lună','oră','pagină','an'].includes(body.unitate) && { unitate: body.unitate }),
          ...(body.categorie && SVC_CATEGORII.includes(body.categorie) && { categorie: body.categorie }),
        };
        await env.PROGRAMARI.put('__servicii__', JSON.stringify(lista));
        return json(lista[idx]);
      } catch { return json({ error: 'Eroare server' }, 500); }
    }

    if (path.startsWith('/api/servicii/') && request.method === 'DELETE') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      const id = path.replace('/api/servicii/', '');
      try {
        const raw = await env.PROGRAMARI.get('__servicii__');
        const lista = raw ? JSON.parse(raw) : [];
        const filtered = lista.filter(s => s.id !== id);
        await env.PROGRAMARI.put('__servicii__', JSON.stringify(filtered));
        return json({ success: true });
      } catch { return json({ error: 'Eroare server' }, 500); }
    }

    // ── OFERTE ───────────────────────────────────────────────

    if (path === '/api/oferte' && request.method === 'GET') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      try {
        const raw = await env.PROGRAMARI.get('__oferte__');
        return json(raw ? JSON.parse(raw) : []);
      } catch { return json([]); }
    }

    if (path === '/api/oferte' && request.method === 'POST') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      try {
        const body = await request.json();
        if (!body.client?.name || !body.servicii?.length) return json({ error: 'Date incomplete' }, 400);
        const raw = await env.PROGRAMARI.get('__oferte__');
        const lista = raw ? JSON.parse(raw) : [];
        const yr = new Date().getFullYear();
        const nrSeq = String(lista.filter(o => (o.createdAt || '').startsWith(String(yr))).length + 1).padStart(3, '0');
        const oferta = {
          id: 'off_' + Date.now(),
          numar: `OFF-${yr}-${nrSeq}`,
          createdAt: new Date().toISOString(),
          client: {
            id: body.client.id || null,
            name: String(body.client.name).slice(0, 120),
            email: String(body.client.email || '').slice(0, 120),
            phone: String(body.client.phone || '').slice(0, 40),
          },
          servicii: (body.servicii || []).map(s => ({
            id: s.id, nume: String(s.nume || '').slice(0, 120),
            descriere: String(s.descriere || '').slice(0, 300),
            pret: parseFloat(s.pret) || 0, moneda: s.moneda || 'EUR', unitate: s.unitate || 'proiect',
          })),
          moneda: ['EUR', 'RON'].includes(body.moneda) ? body.moneda : 'EUR',
          valabilitate: String(body.valabilitate || '30 zile').slice(0, 30),
          note: String(body.note || '').slice(0, 500),
          status: 'trimisă',
        };
        lista.push(oferta);
        await env.PROGRAMARI.put('__oferte__', JSON.stringify(lista));
        return json(oferta);
      } catch { return json({ error: 'Eroare server' }, 500); }
    }

    // ── OFERTĂ PREVIEW (print as PDF) ────────────────────────

    // Editarea unei oferte salvate: același id, număr, dată de emitere și stare;
    // se actualizează clientul, serviciile, moneda, valabilitatea și notele.
    if (/^\/api\/oferte\/[^/]+$/.test(path) && request.method === 'PUT') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      try {
        const id = path.slice('/api/oferte/'.length);
        const body = await request.json().catch(() => ({}));
        if (!body.client?.name || !Array.isArray(body.servicii) || !body.servicii.length) return json({ error: 'Date incomplete' }, 400);
        const raw = await env.PROGRAMARI.get('__oferte__');
        const lista = raw ? JSON.parse(raw) : [];
        const o = lista.find(x => x.id === id);
        if (!o) return json({ error: 'Ofertă negăsită' }, 404);
        o.client = {
          id: body.client.id || null,
          name: String(body.client.name).slice(0, 120),
          email: String(body.client.email || '').slice(0, 120),
          phone: String(body.client.phone || '').slice(0, 40),
        };
        o.servicii = body.servicii.slice(0, 60).map(s => ({
          id: s.id, nume: String(s.nume || '').slice(0, 120),
          descriere: String(s.descriere || '').slice(0, 300),
          pret: parseFloat(s.pret) || 0, moneda: s.moneda || 'EUR', unitate: s.unitate || 'proiect',
        }));
        o.moneda = ['EUR', 'RON'].includes(body.moneda) ? body.moneda : (o.moneda || 'EUR');
        o.valabilitate = String(body.valabilitate || o.valabilitate || '30 zile').slice(0, 30);
        o.note = String(body.note || '').slice(0, 500);
        o.updatedAt = new Date().toISOString();
        o.revizii = (o.revizii || 0) + 1;
        await env.PROGRAMARI.put('__oferte__', JSON.stringify(lista));
        return json(o);
      } catch { return json({ error: 'Eroare server' }, 500); }
    }

    // Starea unei oferte: trimisă (așteaptă răspuns) / acceptată / respinsă
    if (/^\/api\/oferte\/[^/]+$/.test(path) && request.method === 'PATCH') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      try {
        const id = path.slice('/api/oferte/'.length);
        const body = await request.json().catch(() => ({}));
        const STARI = ['trimisă', 'acceptată', 'respinsă'];
        if (!STARI.includes(body.status)) return json({ error: 'Stare invalidă' }, 400);
        const raw = await env.PROGRAMARI.get('__oferte__');
        const lista = raw ? JSON.parse(raw) : [];
        const o = lista.find(x => x.id === id);
        if (!o) return json({ error: 'Ofertă negăsită' }, 404);
        o.status = body.status;
        o.statusAt = new Date().toISOString();
        await env.PROGRAMARI.put('__oferte__', JSON.stringify(lista));
        return json(o);
      } catch { return json({ error: 'Eroare server' }, 500); }
    }

    if (path.startsWith('/oferta-preview/') && request.method === 'GET') {
      if (!isAdmin(url, env)) return new Response('Acces neautorizat', { status: 401 });
      const id = path.replace('/oferta-preview/', '');
      try {
        const [raw, tmplRaw, clientsRaw] = await Promise.all([
          env.PROGRAMARI.get('__oferte__'),
          env.PROGRAMARI.get('__contract_template__'),
          env.PROGRAMARI.get('__clients__'),
        ]);
        const lista = raw ? JSON.parse(raw) : [];
        const o = lista.find(x => x.id === id);
        if (!o) return new Response('Ofertă negăsită', { status: 404 });
        const t = tmplRaw ? JSON.parse(tmplRaw) : {};
        // Datele C Design: cele salvate în Setări → Template contract → date prestator
        const prest = {
          nume:   t.prestNume   || COMPANY_LEGAL_NAME,
          email:  t.prestEmail  || 'office@c-design.ro',
          tel:    t.prestTel    || '0753 116 155',
          web:    t.prestWeb    || 'www.c-design.ro',
          cui:    t.prestCui    || COMPANY_DEFAULTS.cui,
          regcom: t.prestRegcom || COMPANY_DEFAULTS.regcom,
          adresa: await companySediu(env, t),
          iban:   t.prestIban   || '',
          banca:  t.prestBanca  || '',
          repr:   t.prestRepr   || '',
        };
        // Datele clientului: dacă oferta e legată de un client salvat, se adaugă CUI-ul, Reg. Com. și adresa
        let cl = null;
        try { const all = clientsRaw ? JSON.parse(clientsRaw) : []; cl = (o.client && o.client.id) ? (all.find(c => c.id === o.client.id) || null) : null; } catch {}
        const clAdresa = cl ? [cl.adresa, cl.oras, cl.judet ? 'jud. ' + cl.judet : ''].filter(Boolean).join(', ') : '';

        const total = (o.servicii || []).reduce((s, sv) => s + parseFloat(sv.pret || 0), 0);
        const dataDoc = new Date(o.createdAt).toLocaleDateString('ro-RO', { day: 'numeric', month: 'long', year: 'numeric' });
        const dataRev = o.updatedAt ? new Date(o.updatedAt).toLocaleDateString('ro-RO', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
        const dataExpira = (() => {
          const d = new Date(o.updatedAt || o.createdAt);
          const zile = parseInt(o.valabilitate) || 30;
          d.setDate(d.getDate() + zile);
          return d.toLocaleDateString('ro-RO', { day: 'numeric', month: 'long', year: 'numeric' });
        })();
        function e(s) { return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }

        const html = `<!DOCTYPE html>
<html lang="ro">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Ofertă ${e(o.numar)} – ${e(prest.nume)}</title>
<style>
  *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
  body{font-family:'Segoe UI',system-ui,Arial,sans-serif;background:#f0f4f8;color:#1e293b;font-size:14px;line-height:1.6;min-height:100vh;padding:32px 16px 80px;}

  /* A4 sheet */
  .page{
    background:#fff;
    max-width:794px;
    margin:0 auto;
    border-radius:4px;
    box-shadow:0 4px 32px rgba(0,0,0,.13);
    overflow:hidden;
  }

  /* Accent bar top */
  .accent-bar{height:6px;background:linear-gradient(90deg,#00a8a8 0%,#00d4d4 100%);}

  .inner{padding:48px 52px 52px;}

  /* HEADER */
  .header{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:44px;}
  .brand-name{font-size:1.9rem;font-weight:800;color:#0f172a;letter-spacing:-.03em;line-height:1;}
  .brand-name span{color:#00a8a8;}
  .brand-details{margin-top:6px;}
  .brand-details div{font-size:.75rem;color:#64748b;line-height:1.7;}
  .doc-block{text-align:right;}
  .doc-label{font-size:.65rem;font-weight:700;text-transform:uppercase;letter-spacing:.12em;color:#94a3b8;margin-bottom:4px;}
  .doc-nr{font-size:1.5rem;font-weight:800;color:#00a8a8;letter-spacing:-.02em;}
  .doc-date{font-size:.78rem;color:#64748b;margin-top:4px;line-height:1.7;}

  /* DIVIDER */
  .divider{height:1px;background:#e2e8f0;margin:0 0 36px;}

  /* TOWARDS */
  .towards{display:flex;gap:40px;margin-bottom:36px;}
  .towards-block{flex:1;}
  .block-label{font-size:.65rem;font-weight:700;text-transform:uppercase;letter-spacing:.12em;color:#94a3b8;margin-bottom:10px;}
  .client-name{font-size:1.1rem;font-weight:700;color:#0f172a;}
  .client-detail{font-size:.82rem;color:#475569;margin-top:3px;}
  .validity-badge{display:inline-flex;align-items:center;gap:6px;background:#f0fdf9;border:1px solid #99f6e4;border-radius:6px;padding:6px 12px;font-size:.78rem;color:#0f766e;font-weight:600;margin-top:8px;}

  /* TABLE */
  .tbl-wrap{margin-bottom:28px;}
  .tbl-label{font-size:.65rem;font-weight:700;text-transform:uppercase;letter-spacing:.12em;color:#94a3b8;margin-bottom:10px;}
  table{width:100%;border-collapse:collapse;}
  thead tr{border-bottom:2px solid #e2e8f0;}
  th{font-size:.7rem;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:#94a3b8;padding:0 14px 10px;text-align:left;}
  th.right{text-align:right;}
  tbody tr{border-bottom:1px solid #f1f5f9;transition:background .1s;}
  tbody tr:last-child{border-bottom:none;}
  td{padding:13px 14px;vertical-align:top;}
  .svc-name{font-weight:600;color:#0f172a;font-size:.92rem;}
  .svc-desc{font-size:.77rem;color:#64748b;margin-top:3px;line-height:1.5;}
  .svc-unit{font-size:.78rem;color:#94a3b8;white-space:nowrap;}
  .svc-pret{font-size:.95rem;font-weight:700;color:#0f172a;text-align:right;white-space:nowrap;}

  /* TOTAL */
  .total-section{background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:16px 20px;display:flex;justify-content:space-between;align-items:center;margin-bottom:28px;}
  .total-left{font-size:.75rem;font-weight:700;text-transform:uppercase;letter-spacing:.1em;color:#64748b;}
  .total-right{font-size:1.6rem;font-weight:800;color:#00a8a8;letter-spacing:-.02em;}
  .total-moneda{font-size:.9rem;font-weight:600;color:#94a3b8;margin-left:4px;}

  /* NOTES */
  .note-box{background:#fffbeb;border-left:3px solid #f59e0b;border-radius:0 8px 8px 0;padding:14px 18px;margin-bottom:28px;}
  .note-box strong{font-size:.72rem;text-transform:uppercase;letter-spacing:.08em;color:#92400e;display:block;margin-bottom:4px;}
  .note-box p{font-size:.85rem;color:#78350f;line-height:1.6;white-space:pre-wrap;}

  /* FOOTER */
  .footer{display:flex;justify-content:space-between;align-items:flex-end;padding-top:28px;border-top:1px solid #e2e8f0;margin-top:4px;}
  .footer-left{font-size:.78rem;color:#94a3b8;line-height:1.7;}
  .sig-block{text-align:center;}
  .sig-label{font-size:.65rem;font-weight:700;text-transform:uppercase;letter-spacing:.1em;color:#94a3b8;margin-bottom:28px;}
  .sig-line{border-top:1.5px solid #cbd5e1;padding-top:8px;font-size:.8rem;font-weight:600;color:#475569;min-width:180px;}

  /* PRINT BUTTON */
  .print-btn{position:fixed;bottom:28px;right:28px;background:#00a8a8;color:#fff;font-weight:700;font-size:.88rem;padding:11px 22px;border-radius:8px;border:none;cursor:pointer;box-shadow:0 4px 20px rgba(0,168,168,.45);display:flex;align-items:center;gap:8px;font-family:inherit;}
  .print-btn:hover{background:#009090;transform:translateY(-1px);}

  @media print{
    body{background:#fff;padding:0;}
    .page{box-shadow:none;border-radius:0;}
    .print-btn{display:none;}
    .inner{padding:30px 36px 36px;}
    @page{margin:1.2cm;size:A4;}
  }
  @media(max-width:600px){
    body{padding:12px 8px 72px;}
    .inner{padding:28px 22px 32px;}
    .towards{flex-direction:column;gap:20px;}
    .footer{flex-direction:column;gap:24px;align-items:flex-start;}
  }
</style>
</head>
<body>
<div class="page">
  <div class="accent-bar"></div>
  <div class="inner">

    <!-- HEADER -->
    <div class="header">
      <div>
        <div class="brand-name"><img src="/logo-c-design.png" width="190" height="55" alt="C Design" style="width:190px;height:auto;display:block;"></div>
        <div class="brand-details">
          <div style="font-weight:600;color:#475569;">${e(prest.nume)}</div>
          ${prest.web ? `<div>${e(prest.web)}</div>` : ''}
          ${prest.email ? `<div>${e(prest.email)}</div>` : ''}
          ${prest.tel ? `<div>${e(prest.tel)}</div>` : ''}
          ${prest.adresa ? `<div>${e(prest.adresa)}</div>` : ''}
          ${prest.cui || prest.regcom ? `<div>${[prest.cui ? 'CUI: ' + e(prest.cui) : '', prest.regcom ? 'Reg. Com.: ' + e(prest.regcom) : ''].filter(Boolean).join(' · ')}</div>` : ''}
        </div>
      </div>
      <div class="doc-block">
        <div class="doc-label">Ofertă comercială</div>
        <div class="doc-nr">${e(o.numar)}</div>
        <div class="doc-date">
          Emisă: ${dataDoc}<br>
          ${dataRev ? `Revizuită: ${dataRev}<br>` : ''}
          ${o.valabilitate !== 'la cerere' ? `Valabilă până la: <strong>${dataExpira}</strong>` : 'Valabilitate: la cerere'}
        </div>
      </div>
    </div>

    <div class="divider"></div>

    <!-- TOWARDS -->
    <div class="towards">
      <div class="towards-block">
        <div class="block-label">Către</div>
        <div class="client-name">${e(o.client?.name || '—')}</div>
        ${o.client?.email ? `<div class="client-detail">✉ ${e(o.client.email)}</div>` : ''}
        ${o.client?.phone ? `<div class="client-detail">✆ ${e(o.client.phone)}</div>` : ''}
        ${cl && cl.type === 'pj' && (cl.cui || cl.regCom) ? `<div class="client-detail">${[cl.cui ? 'CUI: ' + e(cl.cui) : '', cl.regCom ? 'Reg. Com.: ' + e(cl.regCom) : ''].filter(Boolean).join(' · ')}</div>` : ''}
        ${clAdresa ? `<div class="client-detail">📍 ${e(clAdresa)}</div>` : ''}
      </div>
      <div class="towards-block">
        <div class="block-label">Detalii</div>
        <div class="validity-badge">⏱ Valabilitate: ${e(o.valabilitate)}</div>
      </div>
    </div>

    <!-- SERVICII -->
    <div class="tbl-wrap">
      <div class="tbl-label">Servicii incluse</div>
      <table>
        <thead>
          <tr>
            <th style="width:52%">Serviciu / Descriere</th>
            <th>Unitate</th>
            <th class="right">Preț</th>
          </tr>
        </thead>
        <tbody>
          ${(o.servicii || []).map((s, i) => `
          <tr style="${i % 2 === 1 ? 'background:#fafbfc;' : ''}">
            <td>
              <div class="svc-name">${e(s.nume)}</div>
              ${s.descriere ? `<div class="svc-desc">${e(s.descriere)}</div>` : ''}
            </td>
            <td class="svc-unit">/ ${e(s.unitate || 'proiect')}</td>
            <td class="svc-pret">${parseFloat(s.pret||0).toLocaleString('ro-RO')} <span style="font-size:.75rem;font-weight:400;color:#94a3b8;">${e(s.moneda||o.moneda)}</span></td>
          </tr>`).join('')}
        </tbody>
      </table>
    </div>

    <!-- TOTAL -->
    <div class="total-section">
      <div class="total-left">Total estimat</div>
      <div class="total-right">${total.toLocaleString('ro-RO')}<span class="total-moneda">${e(o.moneda)}</span></div>
    </div>

    ${o.note ? `
    <div class="note-box">
      <strong>Note &amp; condiții</strong>
      <p>${e(o.note)}</p>
    </div>` : ''}

    <!-- FOOTER -->
    <div class="footer">
      <div class="footer-left">
        <div style="font-weight:600;color:#475569;margin-bottom:4px;">${e(prest.nume)}</div>
        ${prest.cui ? `<div>CUI: ${e(prest.cui)}</div>` : ''}
        ${prest.regcom ? `<div>Reg. Com.: ${e(prest.regcom)}</div>` : ''}
        ${prest.adresa ? `<div>Sediu: ${e(prest.adresa)}</div>` : ''}
        ${prest.iban ? `<div>IBAN: ${e(prest.iban)}${prest.banca ? ' · ' + e(prest.banca) : ''}</div>` : ''}
        <div>${[prest.email, prest.tel, prest.web].filter(Boolean).map(e).join(' · ')}</div>
      </div>
      <div class="sig-block">
        <div class="sig-label">Reprezentant autorizat</div>
        <div class="sig-line">${e(prest.repr || prest.nume)}</div>
        ${prest.repr ? `<div style="font-size:.72rem;color:#94a3b8;margin-top:4px;">${e(prest.nume)}</div>` : ''}
      </div>
    </div>

  </div>
</div>
<button class="print-btn" onclick="window.print()">
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 6 2 18 2 18 9"></polyline><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8"></rect></svg>
  Printează / Salvează PDF
</button>
</body>
</html>`;
        return new Response(html, {
          headers: { 'Content-Type': 'text/html;charset=utf-8', 'Cache-Control': 'no-store' }
        });
      } catch { return new Response('Eroare la generare', { status: 500 }); }
    }

    // ── CONTRACT TEMPLATE ────────────────────────────────────

    // ── Semnătura prestatorului (privată: doar admin; apare doar în contractele generate) ──
    if (path === '/api/contract-signature') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      const K = '__semnatura_prestator__';
      if (request.method === 'GET') return new Response(JSON.stringify({ dataUrl: (await env.PROGRAMARI.get(K)) || '' }), { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
      if (request.method === 'PUT') {
        const b = await request.json().catch(() => ({}));
        const d = String(b.dataUrl || '');
        if (!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(d)) return json({ error: 'Trimite o imagine PNG, JPG sau WebP.' }, 400);
        if (d.length > 400000) return json({ error: 'Imaginea e prea mare (maxim ~300 KB).' }, 400);
        await env.PROGRAMARI.put(K, d);
        return json({ success: true });
      }
      if (request.method === 'DELETE') { await env.PROGRAMARI.delete(K); return json({ success: true }); }
      return json({ error: 'Metodă nepermisă' }, 405);
    }

    if (path === '/api/contract-template' && request.method === 'GET') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      try {
        const raw = await env.PROGRAMARI.get('__contract_template__');
        const t = raw ? JSON.parse(raw) : {};
        // câmpurile firmei care nu sunt salvate primesc datele din registrul ANAF (doar pentru admin)
        const fill = { prestNume: COMPANY_LEGAL_NAME, prestCui: COMPANY_DEFAULTS.cui, prestRegcom: COMPANY_DEFAULTS.regcom };
        Object.keys(fill).forEach(k => { if (!String(t[k] || '').trim()) t[k] = fill[k]; });
        if (!String(t.prestAdresa || '').trim()) t.prestAdresa = await companySediu(env, t);
        return json(t);
      } catch { return json({}); }
    }

    if (path === '/api/contract-template' && request.method === 'PUT') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      try {
        const raw = await env.PROGRAMARI.get('__contract_template__');
        const existing = raw ? JSON.parse(raw) : {};
        const body = await request.json();
        const allowed = ['prestNume','prestCui','prestRegcom','prestAdresa','prestEmail','prestTel',
          'prestWeb','prestIban','prestBanca','prestRepr','garantie','preaviz','ndaAni',
          'avansPct','termen','penalitatiPct'];
        allowed.forEach(k => { if (body[k] !== undefined) existing[k] = String(body[k]).slice(0,200); });
        await env.PROGRAMARI.put('__contract_template__', JSON.stringify(existing));
        return json({ success: true });
      } catch { return json({ error: 'Eroare server' }, 500); }
    }

    // ── CONTRACTE ────────────────────────────────────────────

    if (path === '/api/contracte' && request.method === 'GET') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      try {
        const raw = await env.PROGRAMARI.get('__contracte__');
        return json(raw ? JSON.parse(raw) : []);
      } catch { return json([]); }
    }

    // Contract pe modelul C Design (cd2): creare, editare, ștergere
    if (path === '/api/contracte' && request.method === 'POST' && url.searchParams.get('model') === 'cd2') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      try {
        const c = cleanContractCD(await request.json().catch(() => ({})));
        if (!c.client.name) return json({ error: 'Completează numele beneficiarului' }, 400);
        if (!c.obiect.site && !c.obiect.mentenanta && !c.obiect.echipamente && !c.obiect.alte) return json({ error: 'Alege cel puțin un serviciu la obiectul contractului' }, 400);
        const raw = await env.PROGRAMARI.get('__contracte__');
        const lista = raw ? JSON.parse(raw) : [];
        if (!c.numar) {
          const max = lista.filter(x => x.model === 'cd2').reduce((mx, x) => Math.max(mx, parseInt(x.numar) || 0), 0);
          c.numar = String(max + 1);
        }
        const now = new Date().toISOString();
        const contract = { id: 'cnt_' + Date.now(), ...c, createdAt: now, updatedAt: now };
        lista.push(contract);
        await env.PROGRAMARI.put('__contracte__', JSON.stringify(lista));
        return json(contract);
      } catch { return json({ error: 'Eroare server' }, 500); }
    }
    if (/^\/api\/contracte\/cnt_[A-Za-z0-9_]+$/.test(path) && (request.method === 'PUT' || request.method === 'DELETE')) {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      try {
        const id = path.split('/').pop();
        const raw = await env.PROGRAMARI.get('__contracte__');
        const lista = raw ? JSON.parse(raw) : [];
        const idx = lista.findIndex(x => x.id === id);
        if (idx === -1) return json({ error: 'Contract negăsit' }, 404);
        if (request.method === 'DELETE') {
          lista.splice(idx, 1);
          await env.PROGRAMARI.put('__contracte__', JSON.stringify(lista));
          return json({ ok: true });
        }
        if (lista[idx].model !== 'cd2') return json({ error: 'Contractele vechi nu se pot edita' }, 400);
        const c = cleanContractCD(await request.json().catch(() => ({})), lista[idx]);
        if (!c.client.name) return json({ error: 'Completează numele beneficiarului' }, 400);
        if (!c.numar) c.numar = lista[idx].numar;
        lista[idx] = { ...lista[idx], ...c, updatedAt: new Date().toISOString() };
        await env.PROGRAMARI.put('__contracte__', JSON.stringify(lista));
        return json(lista[idx]);
      } catch { return json({ error: 'Eroare server' }, 500); }
    }

    if (path === '/api/contracte' && request.method === 'POST') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      try {
        const body = await request.json();
        if (!body.client?.name || !body.obiect) return json({ error: 'Date incomplete' }, 400);
        const raw = await env.PROGRAMARI.get('__contracte__');
        const lista = raw ? JSON.parse(raw) : [];
        const yr = new Date().getFullYear();
        const nrSeq = String(lista.filter(c => (c.createdAt||'').startsWith(String(yr))).length + 1).padStart(3, '0');
        const contract = {
          id: 'cnt_' + Date.now(),
          numar: `CNT-${yr}-${nrSeq}`,
          createdAt: new Date().toISOString(),
          dataSemnare: String(body.dataSemnare || new Date().toISOString().slice(0,10)),
          client: {
            name: String(body.client.name||'').slice(0,120),
            cui: String(body.client.cui||'').slice(0,40),
            regCom: String(body.client.regCom||'').slice(0,40),
            adresa: String(body.client.adresa||'').slice(0,240),
            email: String(body.client.email||'').slice(0,120),
            iban: String(body.client.iban||'').slice(0,40),
            banca: String(body.client.banca||'').slice(0,80),
            repr: String(body.client.repr||'').slice(0,160),
          },
          obiect: String(body.obiect||'').slice(0,500),
          serviciiText: String(body.serviciiText||'').slice(0,2000),
          total: parseFloat(body.total)||0,
          moneda: ['EUR','RON'].includes(body.moneda) ? body.moneda : 'EUR',
          avansPct: Math.min(100, Math.max(0, parseFloat(body.avansPct)||50)),
          termen: String(body.termen||'30'),
          termenUnit: String(body.termenUnit||'zile lucrătoare').slice(0,40),
          clauze: {
            confidentialitate: !!body.clauze?.confidentialitate,
            penalitati: !!body.clauze?.penalitati,
            ip: !!body.clauze?.ip,
          },
          ofertaId: body.ofertaId || null,
        };
        lista.push(contract);
        await env.PROGRAMARI.put('__contracte__', JSON.stringify(lista));
        return json(contract);
      } catch { return json({ error: 'Eroare server' }, 500); }
    }

    // ── CONTRACT PREVIEW (print as PDF) ──────────────────────

    if (path.startsWith('/contract-preview/') && request.method === 'GET') {
      if (!isAdmin(url, env)) return new Response('Acces neautorizat', { status: 401 });
      const id = path.replace('/contract-preview/', '');
      try {
        const [raw, tmplRaw] = await Promise.all([
          env.PROGRAMARI.get('__contracte__'),
          env.PROGRAMARI.get('__contract_template__'),
        ]);
        const lista = raw ? JSON.parse(raw) : [];
        const c = lista.find(x => x.id === id);
        if (!c) return new Response('Contract negăsit', { status: 404 });
        const t = tmplRaw ? JSON.parse(tmplRaw) : {};

        if (c.model === 'cd2') {
          const prestCD = {
            nume: t.prestNume || COMPANY_LEGAL_NAME, cui: t.prestCui || COMPANY_DEFAULTS.cui,
            regcom: t.prestRegcom || COMPANY_DEFAULTS.regcom, adresa: await companySediu(env, t),
            email: t.prestEmail || 'office@c-design.ro', tel: t.prestTel || '',
            iban: t.prestIban || '', banca: t.prestBanca || '', repr: t.prestRepr || '',
            semnatura: c.semnaturaPrestator === false ? '' : ((await env.PROGRAMARI.get('__semnatura_prestator__')) || ''),
          };
          const word = url.searchParams.get('format') === 'doc';
          const html = renderContractCD(c, prestCD, { word, token: url.searchParams.get('token') || '' });
          if (word) {
            const fname = ('Contract-' + c.numar + '-' + (c.client.name || 'client')).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9._-]+/g, '-').replace(/-+/g, '-').slice(0, 80) + '.doc';
            return new Response('\ufeff' + html, { headers: { 'Content-Type': 'application/msword;charset=utf-8', 'Content-Disposition': 'attachment; filename="' + fname + '"', 'Cache-Control': 'no-store' } });
          }
          return new Response(html, { headers: { 'Content-Type': 'text/html;charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
        }

        // Merge template defaults with per-contract values
        const prest = {
          nume:    t.prestNume   || COMPANY_LEGAL_NAME,
          cui:     t.prestCui    || COMPANY_DEFAULTS.cui,
          regcom:  t.prestRegcom || COMPANY_DEFAULTS.regcom,
          adresa:  await companySediu(env, t),
          email:   t.prestEmail  || 'office@c-design.ro',
          tel:     t.prestTel    || '',
          web:     t.prestWeb    || 'www.c-design.ro',
          iban:    t.prestIban   || '',
          banca:   t.prestBanca  || '',
          repr:    t.prestRepr   || '',
        };
        const garantie      = parseInt(t.garantie)      || 30;
        const preaviz       = parseInt(t.preaviz)       || 15;
        const ndaAni        = parseInt(t.ndaAni)        || 2;
        const penalitatiPct = parseFloat(t.penalitatiPct) || 0.1;
        // „de” după numeral: 20 de zile, 30 de zile, dar 15 zile, 101 zile
        const deN = (n) => { n = parseInt(n); return (n >= 20 && (n % 100 === 0 || n % 100 >= 20)) ? 'de ' : ''; };

        function e(s) { return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
        function fmtDate(d) {
          if (!d) return '___________';
          const dt = new Date(d);
          return dt.toLocaleDateString('ro-RO', { day: 'numeric', month: 'long', year: 'numeric' });
        }
        const avansVal = (c.total * c.avansPct / 100).toFixed(2);
        const restVal = (c.total - parseFloat(avansVal)).toFixed(2);
        const nrArt = (() => { let n = 0; return () => ++n; })();

        const serviciiRows = c.serviciiText
          ? c.serviciiText.split('\n').filter(Boolean).map(l => `<div style="padding:4px 0;border-bottom:1px solid #f0f0f0;font-size:.9rem;">${e(l)}</div>`).join('')
          : `<div style="padding:4px 0;">${e(c.obiect)}</div>`;

        const html = `<!DOCTYPE html>
<html lang="ro">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Contract ${e(c.numar)} – C Design</title>
<style>
  *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
  body{font-family:'Times New Roman',Times,serif;background:#fff;color:#111;font-size:13px;line-height:1.6;}
  .page{max-width:800px;margin:0 auto;padding:50px 48px;}
  .header{text-align:center;margin-bottom:36px;padding-bottom:20px;border-bottom:2px solid #111;}
  .logo{font-family:Arial,sans-serif;font-size:1.3rem;font-weight:800;letter-spacing:.05em;}
  .logo span{color:#007070;}
  .logo-sub{font-size:.75rem;color:#555;margin-top:2px;}
  .contract-title{font-size:1.3rem;font-weight:700;text-transform:uppercase;letter-spacing:.08em;margin:20px 0 6px;}
  .contract-nr{font-size:.95rem;color:#333;}
  .art{margin-bottom:20px;}
  .art-title{font-weight:700;font-size:.95rem;text-transform:uppercase;letter-spacing:.06em;margin-bottom:8px;padding:6px 0;border-bottom:1px solid #ddd;}
  .art-body{font-size:.9rem;color:#222;line-height:1.7;}
  .art-body p{margin-bottom:6px;}
  .art-body ul{margin:6px 0 6px 20px;}
  .art-body li{margin-bottom:4px;}
  .parties-grid{display:grid;grid-template-columns:1fr 1fr;gap:24px;margin:12px 0;}
  .party-box{background:#f8f8f8;border:1px solid #ddd;border-radius:4px;padding:14px 16px;}
  .party-label{font-weight:700;font-size:.75rem;text-transform:uppercase;letter-spacing:.08em;color:#555;margin-bottom:8px;}
  .party-name{font-weight:700;font-size:1rem;color:#111;}
  .party-detail{font-size:.85rem;color:#444;margin-top:3px;}
  .highlight{background:#f0fafa;border-left:3px solid #007070;padding:10px 14px;margin:10px 0;border-radius:0 4px 4px 0;}
  .svc-box{background:#f8f8f8;border:1px solid #e0e0e0;border-radius:4px;padding:12px 16px;margin:10px 0;}
  .total-box{background:#e8f5f5;border:1px solid #007070;border-radius:4px;padding:12px 16px;margin:10px 0;display:flex;justify-content:space-between;align-items:center;}
  .total-label{font-weight:700;}
  .total-val{font-size:1.1rem;font-weight:700;color:#007070;}
  .signatures{display:grid;grid-template-columns:1fr 1fr;gap:40px;margin-top:48px;}
  .sig-block{text-align:center;}
  .sig-label{font-weight:700;font-size:.8rem;text-transform:uppercase;letter-spacing:.06em;margin-bottom:4px;}
  .sig-name{font-size:.85rem;color:#333;margin-bottom:40px;}
  .sig-line{border-top:1px solid #333;padding-top:6px;font-size:.75rem;color:#888;}
  .print-btn{position:fixed;bottom:28px;right:28px;background:#007070;color:#fff;font-weight:700;font-size:.9rem;padding:11px 22px;border-radius:8px;border:none;cursor:pointer;font-family:Arial,sans-serif;box-shadow:0 4px 14px rgba(0,112,112,.4);}
  @media print{
    .print-btn{display:none;}
    body{font-size:11px;}
    .page{padding:0;}
    @page{margin:2cm;}
  }
</style>
</head>
<body>
<div class="page">

  <!-- HEADER -->
  <div class="header">
    <div class="logo">${e(prest.nume)}</div>
    <div class="logo-sub">${prest.web ? e(prest.web) + ' | ' : ''}${prest.email ? e(prest.email) : ''}${prest.tel ? ' | ' + e(prest.tel) : ''}</div>
    <div class="contract-title">Contract de prestări servicii</div>
    <div class="contract-nr">Nr. <strong>${e(c.numar)}</strong> / Data: <strong>${fmtDate(c.dataSemnare)}</strong></div>
  </div>

  <!-- ART. 1 — PĂRȚILE -->
  <div class="art">
    <div class="art-title">Art. ${nrArt()} — Părțile contractante</div>
    <div class="art-body">
      <div class="parties-grid">
        <div class="party-box">
          <div class="party-label">Prestator</div>
          <div class="party-name">${e(prest.nume)}</div>
          ${prest.cui ? `<div class="party-detail">CUI: ${e(prest.cui)}</div>` : ''}
          ${prest.regcom ? `<div class="party-detail">Reg. Com.: ${e(prest.regcom)}</div>` : ''}
          ${prest.adresa ? `<div class="party-detail">${e(prest.adresa)}</div>` : ''}
          ${prest.email ? `<div class="party-detail">${e(prest.email)}</div>` : ''}
          ${prest.tel ? `<div class="party-detail">${e(prest.tel)}</div>` : ''}
          ${prest.web ? `<div class="party-detail">${e(prest.web)}</div>` : ''}
          ${prest.iban ? `<div class="party-detail">IBAN: ${e(prest.iban)}${prest.banca ? ' · ' + e(prest.banca) : ''}</div>` : ''}
          ${prest.repr ? `<div class="party-detail">Reprezentant: ${e(prest.repr)}</div>` : ''}
        </div>
        <div class="party-box">
          <div class="party-label">Beneficiar</div>
          <div class="party-name">${e(c.client.name)}</div>
          ${c.client.cui ? `<div class="party-detail">CUI/CNP: ${e(c.client.cui)}</div>` : ''}
          ${c.client.regCom ? `<div class="party-detail">Reg. Com.: ${e(c.client.regCom)}</div>` : ''}
          ${c.client.adresa ? `<div class="party-detail">${e(c.client.adresa)}</div>` : ''}
          ${c.client.email ? `<div class="party-detail">${e(c.client.email)}</div>` : ''}
          ${c.client.iban ? `<div class="party-detail">IBAN: ${e(c.client.iban)}${c.client.banca ? ' · ' + e(c.client.banca) : ''}</div>` : ''}
          ${c.client.repr ? `<div class="party-detail">Reprezentant: ${e(c.client.repr)}</div>` : ''}
        </div>
      </div>
      <p>Au convenit să încheie prezentul contract de prestări servicii în condițiile următoare:</p>
    </div>
  </div>

  <!-- ART. 2 — OBIECTUL -->
  <div class="art">
    <div class="art-title">Art. ${nrArt()} — Obiectul contractului</div>
    <div class="art-body">
      <p>Prestatorul se obligă să execute în beneficiul Beneficiarului următoarele servicii:</p>
      <div class="highlight"><strong>${e(c.obiect)}</strong></div>
      ${c.serviciiText ? `<div class="svc-box">${serviciiRows}</div>` : ''}
    </div>
  </div>

  <!-- ART. 3 — DURATA -->
  <div class="art">
    <div class="art-title">Art. ${nrArt()} — Durata contractului și termene de livrare</div>
    <div class="art-body">
      <p>Prezentul contract intră în vigoare la data semnării de către ambele părți și este valabil până la finalizarea și recepția tuturor serviciilor prevăzute la Art. 2.</p>
      <p>Termenul de realizare și livrare a serviciilor este de <strong>${e(c.termen)} ${/^\d+$/.test(String(c.termen).trim()) ? deN(c.termen) : ''}${e(c.termenUnit)}</strong>, calculat de la data achitării avansului prevăzut la Art. 4.</p>
      <p>Termenul poate fi prelungit cu acordul scris al ambelor părți sau în situații de forță majoră.</p>
    </div>
  </div>

  <!-- ART. 4 — PREȚUL -->
  <div class="art">
    <div class="art-title">Art. ${nrArt()} — Prețul și modalitatea de plată</div>
    <div class="art-body">
      <div class="total-box">
        <span class="total-label">Valoarea totală a contractului:</span>
        <span class="total-val">${c.total.toLocaleString('ro-RO')} ${e(c.moneda)}</span>
      </div>
      <ul>
        <li>Avans (<strong>${c.avansPct}%</strong>): <strong>${parseFloat(avansVal).toLocaleString('ro-RO')} ${e(c.moneda)}</strong> — plătibil la semnarea contractului, condiție pentru demararea lucrărilor.</li>
        <li>Rest de plată (<strong>${(100 - c.avansPct)}%</strong>): <strong>${parseFloat(restVal).toLocaleString('ro-RO')} ${e(c.moneda)}</strong> — plătibil la recepția și acceptarea finală a lucrărilor.</li>
      </ul>
      <p style="margin-top:8px;">Plata se efectuează prin transfer bancar sau în modalitatea agreată în scris de ambele părți. Prețurile nu includ TVA dacă nu se specifică altfel.</p>
      ${c.clauze.penalitati ? `<p>În cazul întârzierii plăților, Beneficiarul datorează penalități de <strong>${penalitatiPct}% pe zi</strong> din suma restantă, calculate de la data scadenței.</p>` : ''}
    </div>
  </div>

  <!-- ART. 5 — OBLIGAȚII PRESTATOR -->
  <div class="art">
    <div class="art-title">Art. ${nrArt()} — Obligațiile Prestatorului</div>
    <div class="art-body">
      <ul>
        <li>Să execute serviciile prevăzute la Art. 2 cu profesionalism și în termenul stabilit;</li>
        <li>Să informeze Beneficiarul cu privire la stadiul lucrărilor, la solicitarea acestuia;</li>
        <li>Să solicite Beneficiarului materialele și informațiile necesare (texte, imagini, date de acces) în timp util;</li>
        <li>Să corecteze orice deficiențe constatate în perioada de garanție de <strong>${garantie} ${deN(garantie)}zile</strong> de la recepția finală, care nu sunt imputabile Beneficiarului;</li>
        <li>Să păstreze confidențialitatea informațiilor comunicate de Beneficiar pe durata contractului.</li>
      </ul>
    </div>
  </div>

  <!-- ART. 6 — OBLIGAȚII BENEFICIAR -->
  <div class="art">
    <div class="art-title">Art. ${nrArt()} — Obligațiile Beneficiarului</div>
    <div class="art-body">
      <ul>
        <li>Să achite avansul la semnarea contractului și restul la recepția finală;</li>
        <li>Să furnizeze Prestatorului toate materialele necesare (texte, imagini, logo, date de acces) în termen de <strong>5 zile lucrătoare</strong> de la solicitare;</li>
        <li>Să verifice și să aprobe livrabilele în termen de <strong>5 zile lucrătoare</strong> de la primire; lipsa unui răspuns se consideră acceptare tacită;</li>
        <li>Să nu utilizeze lucrările livrate înainte de achitarea integrală a prețului contractului.</li>
      </ul>
    </div>
  </div>

  ${c.clauze.ip ? `
  <!-- ART. IP -->
  <div class="art">
    <div class="art-title">Art. ${nrArt()} — Drepturi de proprietate intelectuală</div>
    <div class="art-body">
      <p>Drepturile de proprietate intelectuală asupra tuturor lucrărilor livrate (design, cod sursă, grafică) se transferă integral Beneficiarului după achitarea integrală a prețului contractului.</p>
      <p>Până la achitarea integrală, Prestatorul poate utiliza lucrările realizate în scopuri de portofoliu și promovare, cu excepția cazului în care Beneficiarul solicită expres confidențialitate.</p>
      <p>Prestatorul își rezervă dreptul de a menționa în portofoliu proiectele realizate, dacă nu există acorduri de confidențialitate exprese.</p>
    </div>
  </div>` : ''}

  ${c.clauze.confidentialitate ? `
  <!-- ART. CONFIDENTIALITATE -->
  <div class="art">
    <div class="art-title">Art. ${nrArt()} — Confidențialitate</div>
    <div class="art-body">
      <p>Ambele părți se obligă să păstreze confidențialitatea informațiilor dobândite în executarea prezentului contract, care nu sunt publice și pe care cealaltă parte le-a desemnat ca fiind confidențiale.</p>
      <p>Această obligație rămâne în vigoare pe durata contractului și timp de <strong>${ndaAni} ${ndaAni === 1 ? 'an' : 'ani'}</strong> după încetarea acestuia.</p>
      <p>Sunt excluse de la obligația de confidențialitate informațiile care sunt sau devin publice fără culpa părții care le divulgă.</p>
    </div>
  </div>` : ''}

  <!-- ART. REZILIERE -->
  <div class="art">
    <div class="art-title">Art. ${nrArt()} — Reziliere</div>
    <div class="art-body">
      <p>Oricare dintre părți poate rezilia prezentul contract cu un preaviz de <strong>${preaviz} ${deN(preaviz)}zile</strong>, în cazul în care cealaltă parte nu își îndeplinește obligațiile contractuale și nu remediază situația în termenul de preaviz.</p>
      <p>În cazul rezilierii din culpa Beneficiarului, avansul achitat nu se restituie; în cazul rezilierii din culpa Prestatorului, acesta va restitui avansul și va preda lucrările efectuate până la data rezilierii.</p>
    </div>
  </div>

  <!-- ART. FORȚĂ MAJORĂ -->
  <div class="art">
    <div class="art-title">Art. ${nrArt()} — Forță majoră</div>
    <div class="art-body">
      <p>Niciuna dintre părți nu va fi răspunzătoare pentru neexecutarea obligațiilor contractuale cauzată de evenimente de forță majoră (calamități naturale, acte de autoritate publică, pandemii etc.).</p>
      <p>Partea afectată are obligația de a notifica cealaltă parte în termen de <strong>5 zile</strong> de la apariția evenimentului. Dacă forța majoră depășește <strong>30 de zile</strong>, oricare dintre părți poate rezilia contractul fără daune-interese.</p>
    </div>
  </div>

  <!-- ART. DISPOZIȚII FINALE -->
  <div class="art">
    <div class="art-title">Art. ${nrArt()} — Dispoziții finale</div>
    <div class="art-body">
      <p>Prezentul contract este guvernat de legea română. Orice litigiu se va soluționa pe cale amiabilă; în caz contrar, competența revine instanțelor judecătorești de la sediul Prestatorului.</p>
      <p>Orice modificare a prezentului contract se face prin act adițional semnat de ambele părți.</p>
      <p>Contractul a fost încheiat în <strong>2 (două) exemplare originale</strong>, câte unul pentru fiecare parte.</p>
    </div>
  </div>

  <!-- SEMNĂTURI -->
  <div class="signatures">
    <div class="sig-block">
      <div class="sig-label">Prestator</div>
      <div class="sig-name">${e(prest.nume)}${prest.repr ? '<div style="font-size:.8rem;color:#555;margin-top:2px;">' + e(prest.repr) + '</div>' : ''}</div>
      <div class="sig-line">Semnătură și ștampilă</div>
    </div>
    <div class="sig-block">
      <div class="sig-label">Beneficiar</div>
      <div class="sig-name">${e(c.client.name)}</div>
      <div class="sig-line">Semnătură și ștampilă</div>
    </div>
  </div>

</div>
<button class="print-btn" onclick="window.print()">&#x1F5A8; Printează / Salvează PDF</button>
</body>
</html>`;
        return new Response(html, {
          headers: { 'Content-Type': 'text/html;charset=utf-8', 'Cache-Control': 'no-store' }
        });
      } catch { return new Response('Eroare la generare contract', { status: 500 }); }
    }

    // ── REFERRAL LEDGER (cine a recomandat pe cine + discount acumulat) ──
    if (path === '/api/referrals' && request.method === 'POST') {
      if (!(await isHuman(request, env))) return json(HUMAN_REQUIRED, 403, request);
      const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
      const allowed = await checkRateLimit(env, 'referral_' + ip, 6, 3600);
      if (!allowed) return json({ error: 'Prea multe cereri. Încearcă din nou mai târziu.' }, 429, request);
      try {
        const b = await request.json();
        const referrerName = String(b.referrerName || '').trim().slice(0, 120);
        const friendName = String(b.friendName || '').trim().slice(0, 120);
        const friendContact = String(b.friendContact || '').trim().slice(0, 160);
        if (referrerName.length < 2 || friendName.length < 2 || !friendContact) return json({ error: 'Completează câmpurile obligatorii.' }, 400);
        const rec = {
          id: 'ref_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
          referrerName,
          referrerEmail: String(b.referrerEmail || '').trim().slice(0, 160),
          referrerPhone: String(b.referrerPhone || '').trim().slice(0, 40),
          friendName,
          friendContact,
          friendBusiness: String(b.friendBusiness || '').trim().slice(0, 160),
          note: String(b.note || '').trim().slice(0, 1000),
          status: 'pending',
          createdAt: new Date().toISOString()
        };
        let friendPct = 10, referrerPct = 20, refCap = 50;
        try { const rawS = await env.PROGRAMARI.get('__site_settings__'); const s = rawS ? JSON.parse(rawS) : {}; if (s.referral) { if (s.referral.friendPct != null) friendPct = s.referral.friendPct; if (s.referral.referrerPct != null) referrerPct = s.referral.referrerPct; if (s.referral.cap != null) refCap = s.referral.cap; } } catch {}
        rec.friendPct = friendPct;
        rec.friendCode = genDiscountCode('CD');
        rec.friendEmailed = false;
        try { const r = await sendFriendDiscountEmail(env, rec); rec.friendEmailed = !!(r && r.ok); } catch {}
        const raw = await env.PROGRAMARI.get('__referrals__');
        const list = raw ? JSON.parse(raw) : [];
        const rkey = referrerKeyOf(rec);
        let referrerCode = '', isFirst = true;
        for (const x of list) {
          if (referrerKeyOf(x) === rkey) { isFirst = false; if (x.referrerCode && !referrerCode) referrerCode = x.referrerCode; }
        }
        if (!referrerCode) referrerCode = genDiscountCode('REF');
        rec.referrerCode = referrerCode;
        rec.referrerEmailed = false;
        if (isFirst && EMAIL_RE.test(rec.referrerEmail)) {
          try { const rr = await sendReferrerCodeEmail(env, rec, referrerPct, refCap); rec.referrerEmailed = !!(rr && rr.ok); } catch {}
        }
        list.unshift(rec);
        await env.PROGRAMARI.put('__referrals__', JSON.stringify(list.slice(0, 2000)));
        try {
          await sendEmail(env, {
            to: await notifyRecipients(env),
            subject: 'Referral nou — ' + referrerName,
            html: '<p><strong>' + escHtml(referrerName) + '</strong> l-a recomandat pe <strong>' + escHtml(friendName) + '</strong>.</p>'
              + '<p>Referent: ' + escHtml(rec.referrerEmail || '—') + ' · ' + escHtml(rec.referrerPhone || '—') + '<br>'
              + 'Prieten: ' + escHtml(friendContact) + (rec.friendBusiness ? ' · ' + escHtml(rec.friendBusiness) : '') + '</p>'
              + (rec.note ? '<p>Notă: ' + escHtml(rec.note) + '</p>' : '')
          });
        } catch {}
        return json({ success: true, id: rec.id });
      } catch { return json({ error: 'A apărut o eroare. Încearcă din nou.' }, 500); }
    }
    if (path === '/api/referrals' && request.method === 'GET') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      try {
        const raw = await env.PROGRAMARI.get('__referrals__');
        return json(raw ? JSON.parse(raw) : []);
      } catch { return json([]); }
    }
    if (path.startsWith('/api/referrals/') && path.endsWith('/resend-code') && request.method === 'POST') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      try {
        const id = path.replace('/api/referrals/', '').replace('/resend-code', '');
        const raw = await env.PROGRAMARI.get('__referrals__');
        const list = raw ? JSON.parse(raw) : [];
        const r = list.find(x => x.id === id);
        if (!r) return json({ error: 'Nu a fost găsit' }, 404);
        if (!EMAIL_RE.test(r.friendContact)) return json({ error: 'Contactul prietenului nu este un email — copiază codul și trimite-l manual.' }, 400);
        if (!r.friendCode) { r.friendCode = genDiscountCode('CD'); }
        const sent = await sendFriendDiscountEmail(env, r);
        if (sent && sent.ok) { r.friendEmailed = true; await env.PROGRAMARI.put('__referrals__', JSON.stringify(list)); return json({ success: true }); }
        return json({ error: (sent && sent.skipped) ? 'Trimiterea email-urilor nu este configurată.' : 'Nu s-a putut trimite email-ul.' }, 500);
      } catch { return json({ error: 'Eroare server' }, 500); }
    }
    if (path.startsWith('/api/referrals/') && path.endsWith('/resend-referrer-code') && request.method === 'POST') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      try {
        const id = path.replace('/api/referrals/', '').replace('/resend-referrer-code', '');
        const raw = await env.PROGRAMARI.get('__referrals__');
        const list = raw ? JSON.parse(raw) : [];
        const r = list.find(x => x.id === id);
        if (!r) return json({ error: 'Nu a fost găsit' }, 404);
        if (!EMAIL_RE.test(r.referrerEmail)) return json({ error: 'Referentul nu are email înregistrat — copiază codul și trimite-l manual.' }, 400);
        if (!r.referrerCode) r.referrerCode = genDiscountCode('REF');
        let pct = 20, cap = 50;
        try { const rawS = await env.PROGRAMARI.get('__site_settings__'); const s = rawS ? JSON.parse(rawS) : {}; if (s.referral) { if (s.referral.referrerPct != null) pct = s.referral.referrerPct; if (s.referral.cap != null) cap = s.referral.cap; } } catch {}
        const sent = await sendReferrerCodeEmail(env, r, pct, cap);
        if (sent && sent.ok) { r.referrerEmailed = true; await env.PROGRAMARI.put('__referrals__', JSON.stringify(list)); return json({ success: true }); }
        return json({ error: (sent && sent.skipped) ? 'Trimiterea email-urilor nu este configurată.' : 'Nu s-a putut trimite email-ul.' }, 500);
      } catch { return json({ error: 'Eroare server' }, 500); }
    }
    if (path.startsWith('/api/referrals/') && request.method === 'PUT') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      try {
        const id = path.replace('/api/referrals/', '');
        const b = await request.json();
        const raw = await env.PROGRAMARI.get('__referrals__');
        const list = raw ? JSON.parse(raw) : [];
        const r = list.find(x => x.id === id);
        if (!r) return json({ error: 'Nu a fost găsit' }, 404);
        const prevStatus = r.status;
        if (b.status !== undefined && ['pending', 'signed_up'].includes(b.status)) r.status = b.status;
        await env.PROGRAMARI.put('__referrals__', JSON.stringify(list));
        if (prevStatus !== 'signed_up' && r.status === 'signed_up' && EMAIL_RE.test(r.referrerEmail)) {
          let pct = 20, cap = 50;
          try { const rawS = await env.PROGRAMARI.get('__site_settings__'); const s = rawS ? JSON.parse(rawS) : {}; if (s.referral) { if (s.referral.referrerPct != null) pct = s.referral.referrerPct; if (s.referral.cap != null) cap = s.referral.cap; } } catch {}
          const rkey = referrerKeyOf(r);
          const confirmed = list.filter(x => referrerKeyOf(x) === rkey && x.status === 'signed_up').length;
          const value = Math.min(cap, confirmed * pct);
          try { await sendReferrerConversionEmail(env, r, value, cap); } catch {}
        }
        return json({ success: true });
      } catch { return json({ error: 'Eroare server' }, 500); }
    }
    if (path.startsWith('/api/referrals/') && request.method === 'DELETE') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      try {
        const id = path.replace('/api/referrals/', '');
        const raw = await env.PROGRAMARI.get('__referrals__');
        const list = raw ? JSON.parse(raw) : [];
        await env.PROGRAMARI.put('__referrals__', JSON.stringify(list.filter(x => x.id !== id)));
        return json({ success: true });
      } catch { return json({ error: 'Eroare server' }, 500); }
    }

    // ── GIVEAWAY SETTINGS ─────────────────────────────────────
    if (path === '/api/giveaway-settings' && request.method === 'PUT') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      try {
        const body = await request.json();
        const raw = await env.PROGRAMARI.get('__site_settings__');
        const existing = raw ? JSON.parse(raw) : {};
        const cur = existing.giveaway || {};
        if (body.endDate !== undefined) cur.endDate = String(body.endDate || '').slice(0, 40);
        if (body.published !== undefined) cur.published = !!body.published;
        if (body.banner !== undefined) cur.banner = String(body.banner || '').slice(0, 300);
        if (body.entrantPct !== undefined) { const n = parseInt(String(body.entrantPct).replace(/[^0-9]/g, ''), 10); if (!isNaN(n)) cur.entrantPct = Math.max(0, Math.min(100, n)); }
        existing.giveaway = cur;
        await env.PROGRAMARI.put('__site_settings__', JSON.stringify(existing));
        return json({ success: true });
      } catch { return json({ error: 'Eroare' }, 500); }
    }

    // ── REFERRAL SETTINGS ─────────────────────────────────────
    if (path === '/api/referral-settings' && request.method === 'PUT') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      try {
        const body = await request.json();
        const raw = await env.PROGRAMARI.get('__site_settings__');
        const existing = raw ? JSON.parse(raw) : {};
        const cur = existing.referral || {};
        const clampPct = (v) => { const n = parseInt(String(v).replace(/[^0-9]/g, ''), 10); return isNaN(n) ? undefined : Math.max(0, Math.min(100, n)); };
        if (body.referrerPct !== undefined) { const n = clampPct(body.referrerPct); if (n !== undefined) cur.referrerPct = n; }
        if (body.friendPct !== undefined) { const n = clampPct(body.friendPct); if (n !== undefined) cur.friendPct = n; }
        if (body.cap !== undefined) { const n = clampPct(body.cap); if (n !== undefined) cur.cap = n; }
        if (body.banner !== undefined) cur.banner = String(body.banner || '').slice(0, 300);
        existing.referral = cur;
        await env.PROGRAMARI.put('__site_settings__', JSON.stringify(existing));
        return json({ success: true });
      } catch { return json({ error: 'Eroare' }, 500); }
    }

    // ── PROMO VISIBILITY (publică / ascunde pagina referral sau giveaway) ──
    // Token scurt de previzualizare pentru paginile draft (referral/giveaway)
    if (path === '/api/preview-token' && request.method === 'POST') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      const pt = 'pv_' + (crypto.randomUUID() + crypto.randomUUID()).replace(/-/g, '');
      await env.PROGRAMARI.put('__pv__' + pt, JSON.stringify({ expires: Date.now() + 120000 }), { expirationTtl: 120 });
      return json({ pt });
    }

    if (path === '/api/promo-visibility' && request.method === 'PUT') {
      if (!isAdmin(url, env)) return json({ error: 'Acces neautorizat' }, 401);
      try {
        const body = await request.json();
        const page = body.page === 'referral' ? 'referral' : 'giveaway';
        const raw = await env.PROGRAMARI.get('__site_settings__');
        const existing = raw ? JSON.parse(raw) : {};
        existing[page] = Object.assign({}, existing[page] || {}, { published: !!body.published });
        await env.PROGRAMARI.put('__site_settings__', JSON.stringify(existing));
        return json({ success: true });
      } catch { return json({ error: 'Eroare' }, 500); }
    }

    // SSR: injectează setările salvate în index.html pentru a evita flash-ul de conținut hardcodat
    if (path === '/' || path === '/index.html') {
      try {
        const [htmlResp, settingsRaw, contentRaw] = await Promise.all([
          env.ASSETS.fetch(new Request(new URL('/index.html', request.url).toString())),
          env.PROGRAMARI.get('__site_settings__'),
          env.PROGRAMARI.get('__content__index').catch(() => null)
        ]);
        if (!settingsRaw && !contentRaw) return htmlResp;
        const settings = settingsRaw ? JSON.parse(settingsRaw) : {};
        let html = await htmlResp.text();
        if (contentRaw) { try { html = applyContentOverrides(html, JSON.parse(contentRaw)); } catch {} }
        function injectText(h, id, tag, value) {
          if (!value) return h;
          const esc = value.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
          return h.replace(new RegExp(`(id="${id}"[^>]*>)[\\s\\S]*?(<\\/${tag}>)`), `$1${esc}$2`);
        }
        html = injectText(html, 'hero-h1-el',        'h1', settings.heroTitle);
        html = injectText(html, 'hero-desc-el',       'p',  settings.heroDesc);
        html = injectText(html, 'servicii-heading',   'h2', settings.servicesTitle);
        html = injectText(html, 'servicii-sub-el',    'p',  settings.servicesSub);
        html = injectText(html, 'ind-heading',        'h2', settings.indTitle);
        html = injectText(html, 'ind-sub-el',         'p',  settings.indSub);
        html = injectText(html, 'proces-heading',     'h2', settings.procesTitle);
        html = injectText(html, 'proces-sub-el',      'p',  settings.procesSub);
        html = injectText(html, 'testi-heading',      'h2', settings.testiTitle);
        html = injectText(html, 'contact-heading',    'h2', settings.contactTitle);
        // Hero — texte rotative configurabile din admin (câte unul pe linie)
        try {
          const rot = String(settings.heroRotate || '').split('\n').map(s => s.trim()).filter(Boolean);
          if (rot.length) {
            html = html.replace('<!--HERO_ROTATE_DATA-->', '<script>window.__HERO_ROTATE=' + JSON.stringify(rot).replace(/</g, '\\u003c') + ';</script>');
            const first = rot[0].replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
            html = html.replace(/(<span class="hero-rot" id="heroRot">)[\s\S]*?(<\/span>)/, `$1${first}$2`);
          }
        } catch {}
        // LCP: imaginea hero injectată server-side + preload — browserul o
        // descarcă imediat, nu după fetch-ul client-side de site-settings
        try {
          const heroD = settings.heroImage || '';
          const heroM = settings.heroImageMobile || '';
          if (heroD || heroM) {
            const cssUrl = (u) => String(u).replace(/["'()\\<>]/g, '');
            const escA = (u) => String(u).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
            let inject = '<style id="hero-ssr">';
            if (heroD) {
              inject += '.hero-bg-photo{background-image:url("' + cssUrl(heroD) + '")'
                + (settings.heroSize ? ';background-size:' + cssUrl(settings.heroSize) : '')
                + (settings.heroPosition ? ';background-position:' + cssUrl(settings.heroPosition) : '')
                + ';}';
            }
            if (heroM) {
              inject += '@media(max-width:768px){.hero-bg-photo{background-image:url("' + cssUrl(heroM) + '")'
                + (settings.heroSizeMobile ? ';background-size:' + cssUrl(settings.heroSizeMobile) : '')
                + (settings.heroPosMobile ? ';background-position:' + cssUrl(settings.heroPosMobile) : '')
                + ';}}';
            }
            inject += '</style>';
            const distinctM = heroM && heroM !== heroD;
            if (heroD) inject += '<link rel="preload" as="image" fetchpriority="high" href="' + escA(heroD) + '"' + (distinctM ? ' media="(min-width:769px)"' : '') + '>';
            if (distinctM) inject += '<link rel="preload" as="image" fetchpriority="high" href="' + escA(heroM) + '" media="(max-width:768px)">';
            html = html.replace('</head>', inject + '</head>');
            // clasele hero din settings, aplicate server-side — clientul le
            // seta abia după fetch, redimensionând hero-ul (sursă de CLS)
            const heroCls = [];
            if (settings.heroGradient === false) heroCls.push('no-gradient');
            if (settings.heroText === false) heroCls.push('no-text');
            if (settings.heroHeight && settings.heroHeight !== 'full') heroCls.push('h-' + String(settings.heroHeight).replace(/[^a-z-]/g, ''));
            if (heroCls.length) html = html.replace('<section class="hero"', '<section class="hero ' + heroCls.join(' ') + '"');
          }
        } catch {}
        return new Response(html, { headers: { ...SEC_HEADERS, 'Content-Type': 'text/html;charset=utf-8', 'Cache-Control': 'no-cache, no-store, must-revalidate' } });
      } catch { return env.ASSETS.fetch(request); }
    }

    // Fallthrough — servește fișierele statice cu security headers
    const assetResp = await env.ASSETS.fetch(request);
    const ct = assetResp.headers.get('Content-Type') || '';
    if (ct.includes('text/html')) {
      const newHeaders = new Headers(assetResp.headers);
      Object.entries(SEC_HEADERS).forEach(([k, v]) => newHeaders.set(k, v));
      return new Response(assetResp.body, { status: assetResp.status, headers: newHeaders });
    }
    return assetResp;
  },

  async scheduled(event, env, ctx) {
    ctx.waitUntil(Promise.all([
      checkCrmDeadlines(env),
      sendGibilanMorningEmail(env),
    ]));
  },
};
