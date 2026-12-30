// Sidskal för sidor som renderas av servern (inloggningssidan). Samma meny och
// sidfot som de statiska sidorna. Ändras menyn där, ändra även här.

export function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export function renderPage({ title, description = '', crumb, h1, lede, body, noindex = true }) {
  return `<!DOCTYPE html>
<html lang="sv">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} – Brf Demobacken</title>
<meta name="description" content="${esc(description)}">
<meta name="theme-color" content="#0d1015">
${noindex ? '<meta name="robots" content="noindex, nofollow">\n' : ''}<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/typsnitt/schibsted-grotesk-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/styles.css">
</head>
<body>
<a class="hoppa" href="#innehall">Hoppa till innehållet</a>
<header class="topp">
  <p class="demo">Exempelwebbplats med en påhittad förening. <a href="https://danielssongentry.se">Byggd av Danielsson &amp; Gentry</a></p>
  <nav class="nav-inner" aria-label="Huvudmeny">
    <a href="/" class="brand">Brf Demobacken</a>
    <button class="nav-toggle" id="navToggle" aria-expanded="false" aria-controls="navLinks">Meny</button>
    <ul class="nav-links" id="navLinks">
      <li><a href="/om">Om föreningen</a></li>
      <li><a href="/nyheter">Nyheter</a></li>
      <li><a href="/boende">För boende</a></li>
      <li><a href="/kopare">Köpare &amp; mäklare</a></li>
      <li><a href="/styrelsen">Styrelsen</a></li>
      <li><a href="/kontakt">Kontakt</a></li>
      <li><a class="btn" href="/boende/felanmalan">Anmäl ett fel</a></li>
    </ul>
  </nav>
</header>

<div class="under">
  <picture><source srcset="/bilder/rum-dokument.avif" type="image/avif"><img src="/bilder/rum-dokument.jpg" alt="Föreningens arkiv med pärmar i hyllor." width="1600" height="900" fetchpriority=high></picture>
  <div class="ytter">
    <nav class="smulor" aria-label="Du är här">${crumb}</nav>
    <h1>${h1}</h1>
    <p class="lede">${lede}</p>
  </div>
</div>

<main id="innehall" class="ytter innehall">
${body}
</main>

<footer>
  <div class="ytter">
    <div class="fot">
      <div>
        <p class="namn">Brf Demobacken</p>
        <p>Demovägen 12, 123 45 Demostad<br>Organisationsnummer 769600-0000</p>
      </div>
      <div>
        <h2>För boende</h2>
        <ul>
          <li><a href="/boende/felanmalan">Felanmälan</a></li>
          <li><a href="/boende/tvattstuga">Boka tvättstugan</a></li>
          <li><a href="/boende/ordningsregler">Ordningsregler</a></li>
          <li><a href="/boende/renovering">Renovering</a></li>
          <li><a href="/boende/dokument/">Dokument</a></li>
        </ul>
      </div>
      <div>
        <h2>Föreningen</h2>
        <ul>
          <li><a href="/om">Om föreningen</a></li>
          <li><a href="/nyheter">Nyheter</a></li>
          <li><a href="/styrelsen">Styrelsen</a></li>
          <li><a href="/kopare">Köpare &amp; mäklare</a></li>
          <li><a href="/kontakt">Kontakt</a></li>
        </ul>
      </div>
    </div>
    <div class="fot-botten">
      <span>© <span id="year">2026</span> Brf Demobacken</span>
      <span>Hemsida av <a href="https://danielssongentry.se">Danielsson &amp; Gentry</a></span>
    </div>
  </div>
</footer>
<script src="/script.js" defer></script>
</body>
</html>
`;
}
