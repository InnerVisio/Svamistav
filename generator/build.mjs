// ============================================================================
// Generátor statického webu SváMi Stav
// Spuštění (Node 18+, bez závislostí):   node generator/build.mjs
// Vygeneruje HTML stránky, sitemap.xml a robots.txt do složky web/.
// Texty a kontakty se mění v generator/content.mjs.
// ============================================================================
import { writeFileSync, mkdirSync, readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { site, services, projects, estates, steps, homeFaq, formServices } from "./content.mjs";
import { legalPrivacy, legalCookies } from "./legal.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "web");
const IMG = JSON.parse(readFileSync(join(ROOT, "generator", "images.json"), "utf8"));
const VERSION = Date.now().toString(36); // cache-busting CSS/JS
const pagesForSitemap = [];
let FORM = "#poptavka"; // kam vedou tlačítka Poptávka (na stránkách bez formuláře na /kontakt/)

// ---------------------------------------------------------------------------
// Pomocné funkce
// ---------------------------------------------------------------------------
const esc = (s = "") =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const stripTags = (s = "") => String(s).replace(/<[^>]+>/g, "");
const abs = (path) => site.url + path;
const hasAddress = () => site.address.street && site.address.city;
const addressLine = () =>
  hasAddress() ? `${site.address.street}, ${site.address.zip} ${site.address.city}`.replace(/ ,/g, ",") : "";

/** Responzivní obrázek z manifestu generator/images.json */
function img(name, { alt, sizes = "100vw", cls = "", eager = false, max } = {}) {
  const m = IMG[name];
  if (!m) throw new Error(`Chybí obrázek v manifestu: ${name}`);
  const widths = m.widths.filter((w) => !max || w <= max);
  const srcset = widths.map((w) => `/assets/img/${name}-${w}.webp ${w}w`).join(", ");
  const largest = widths[widths.length - 1];
  const h = Math.round((m.height / m.width) * largest);
  return `<img src="/assets/img/${name}-${largest}.webp" srcset="${srcset}" sizes="${sizes}" width="${largest}" height="${h}" alt="${esc(alt ?? m.alt)}"${cls ? ` class="${cls}"` : ""}${eager ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'}>`;
}
const imgUrl = (name, w) => {
  const m = IMG[name];
  const width = w && m.widths.includes(w) ? w : m.widths[m.widths.length - 1];
  return `/assets/img/${name}-${width}.webp`;
};

// ---------------------------------------------------------------------------
// Ikony (inline SVG)
// ---------------------------------------------------------------------------
const ICONS = {
  phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 6-10 7L2 6"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  ext: '<path d="M7 17 17 7M8 7h9v9"/>',
  hammer: '<path d="m15 12-8.4 8.4a2.1 2.1 0 0 1-3-3L12 9"/><path d="M17.6 15 22 10.6 19.4 8l-1-1L15 3.6l-3.4 3.4L15 10.4"/>',
  house: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9v12h14V9"/><path d="M10 21v-6h4v6"/>',
  chart: '<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 6-7"/>',
  truck: '<path d="M1 4h14v11H1z"/><path d="M15 8h4l3 3v4h-7z"/><circle cx="5.5" cy="18" r="2"/><circle cx="18.5" cy="18" r="2"/>',
  key: '<circle cx="7.5" cy="15.5" r="4.5"/><path d="m10.7 12.3 9.8-9.8M17 6l3 3M14.5 8.5l2 2"/>',
  pen: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  facebook: '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>',
  instagram: '<rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/>',
};
const icon = (n, cls = "") =>
  `<svg${cls ? ` class="${cls}"` : ""} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[n]}</svg>`;
const arrow = `<span class="arrow" aria-hidden="true">→</span>`;

// ---------------------------------------------------------------------------
// Navigace
// ---------------------------------------------------------------------------
const NAV = [
  { href: "/sluzby/", label: "Služby", key: "sluzby" },
  { href: "/realizace/", label: "Realizace", key: "realizace" },
  { href: "/o-nas/", label: "O nás", key: "o-nas" },
  { href: "/kontakt/", label: "Kontakt", key: "kontakt" },
];

function header(active) {
  const links = NAV.map(
    (n) => `<li><a href="${n.href}"${active === n.key ? ' aria-current="page"' : ""}>${n.label}</a></li>`
  ).join("");
  const mobileLinks = NAV.map((n) => {
    const sub =
      n.key === "sluzby"
        ? `<ul class="mobile-nav__sub">${services.map((s) => `<li><a href="/sluzby/${s.slug}/">${s.name}</a></li>`).join("")}</ul>`
        : "";
    return `<li><a class="mobile-nav__link" href="${n.href}"${active === n.key ? ' aria-current="page"' : ""}>${n.label} ${arrow}</a>${sub}</li>`;
  }).join("");
  return `
<a class="skip-link" href="#obsah">Přeskočit na obsah</a>
<header class="site-header${active === "home" ? "" : " is-solid"}">
  <div class="wrap site-header__inner">
    <a class="logo" href="/" aria-label="${site.name} – úvodní stránka">
      <img src="/assets/img/logo.svg" width="210" height="34" alt="${site.name}">
    </a>
    <nav class="nav" aria-label="Hlavní navigace"><ul>${links}</ul></nav>
    <div class="header-cta">
      <a class="header-phone" href="tel:${site.phoneLink}">${site.phoneDisplay}</a>
      <a class="btn btn--gold btn--sm" href="${FORM}">Nezávazná poptávka</a>
    </div>
    <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="mobile-nav" aria-label="Otevřít menu"><span></span></button>
  </div>
</header>
<div class="mobile-nav" id="mobile-nav">
  <nav aria-label="Mobilní navigace"><ul>${mobileLinks}</ul></nav>
  <div class="mobile-nav__contact">
    <a class="btn btn--gold btn--block" href="${FORM}">Nezávazná poptávka</a>
    <a class="btn btn--block" href="tel:${site.phoneLink}">${icon("phone")} ${site.phoneDisplay}</a>
    <a class="btn btn--block" href="mailto:${site.email}">${icon("mail")} ${site.email}</a>
  </div>
</div>`;
}

function footer() {
  const social = Object.entries(site.social)
    .filter(([, url]) => url)
    .map(([k, url]) => `<li><a href="${esc(url)}" rel="noopener" target="_blank">${k === "facebook" ? "Facebook" : "Instagram"}</a></li>`)
    .join("");
  const company = [site.companyName, site.ico ? `IČO ${site.ico}` : "", addressLine()].filter(Boolean).join(" · ");
  return `
<footer class="site-footer">
  <div class="wrap">
    <div class="footer-grid">
      <div class="footer-brand">
        <a class="logo" href="/" aria-label="${site.name} – úvodní stránka"><img src="/assets/img/logo.svg" width="210" height="34" alt="${site.name}" loading="lazy"></a>
        <p>Stavební partner z Ostravy. Rekonstrukce, stavby a služby kolem nemovitostí v Moravskoslezském kraji – ve spojení s realitní kanceláří ${site.realityName}.</p>
      </div>
      <div>
        <p class="footer-title">Služby</p>
        <ul class="footer-links">${services.map((s) => `<li><a href="/sluzby/${s.slug}/">${s.name}</a></li>`).join("")}</ul>
      </div>
      <div>
        <p class="footer-title">Web</p>
        <ul class="footer-links">
          <li><a href="/realizace/">Realizace</a></li>
          <li><a href="/o-nas/">O nás</a></li>
          <li><a href="/kontakt/">Kontakt</a></li>
          <li><a href="${site.realityUrl}" rel="noopener" target="_blank">${site.realityName}</a></li>
          ${social}
        </ul>
      </div>
      <div class="footer-contact">
        <p class="footer-title">Kontakt</p>
        <ul class="footer-links">
          <li><a href="tel:${site.phoneLink}">${site.phoneDisplay}</a></li>
          <li><a href="mailto:${site.email}">${site.email}</a></li>
          ${hasAddress() ? `<li><span class="muted small">${esc(addressLine())}</span></li>` : "<!-- TODO: adresa sídla/provozovny (generator/content.mjs) -->"}
        </ul>
      </div>
    </div>
    <p class="footer-word" aria-hidden="true">SváMi Stav</p>
    <div class="footer-bottom">
      <p class="mb-0">© <span data-year>${new Date().getFullYear()}</span> ${site.name}${company ? ` · ${esc(company)}` : ""}<!-- TODO: název firmy a IČO --></p>
      <ul class="footer-links" style="display:flex;flex-wrap:wrap;gap:0.5rem 1.5rem">
        <li><a href="/zasady-ochrany-osobnich-udaju/">Zásady ochrany osobních údajů</a></li>
        <li><a href="/cookies/">Cookies</a></li>
        <li><button type="button" data-open-cookies>Nastavení cookies</button></li>
      </ul>
    </div>
  </div>
</footer>
<nav class="mobile-bar" aria-label="Rychlý kontakt">
  <a class="btn" href="tel:${site.phoneLink}">${icon("phone")} Zavolat</a>
  <a class="btn btn--gold" href="${FORM}">Poptávka</a>
</nav>
${cookieBanner()}
<dialog class="lightbox" id="lightbox" aria-label="Zvětšená fotografie">
  <div class="lightbox__inner"><img alt=""></div>
  <button class="lightbox__close" type="button" aria-label="Zavřít">×</button>
</dialog>`;
}

function cookieBanner() {
  return `
<div class="cookie" id="cookie" role="dialog" aria-modal="false" aria-labelledby="cookie-title" hidden>
  <h2 id="cookie-title">Cookies a soukromí</h2>
  <p>Web používá nezbytné úložiště pro své fungování. Mapy a případné měření návštěvnosti spustíme jen s vaším souhlasem. <a href="/cookies/">Více o cookies</a></p>
  <div class="cookie__prefs" hidden>
    <label class="cookie__pref"><span>Nezbytné<small>Uložení vaší volby. Nelze vypnout.</small></span><input type="checkbox" checked disabled></label>
    <label class="cookie__pref"><span>Externí obsah<small>Mapa Google na stránce Kontakt.</small></span><input type="checkbox" data-consent="media"></label>
    <label class="cookie__pref"><span>Analytické<small>Anonymní statistika návštěvnosti (Google Analytics).</small></span><input type="checkbox" data-consent="analytics"></label>
    <label class="cookie__pref"><span>Marketingové<small>Měření reklam (Meta Pixel).</small></span><input type="checkbox" data-consent="marketing"></label>
  </div>
  <div class="cookie__actions">
    <button class="btn btn--gold" type="button" data-cookie="accept">Přijmout vše</button>
    <button class="btn" type="button" data-cookie="reject">Odmítnout</button>
    <button class="btn" type="button" data-cookie="prefs">Nastavení</button>
    <button class="btn" type="button" data-cookie="save" hidden>Uložit výběr</button>
  </div>
</div>`;
}

// ---------------------------------------------------------------------------
// Strukturovaná data
// ---------------------------------------------------------------------------
function businessSchema() {
  const data = {
    "@context": "https://schema.org",
    "@type": "GeneralContractor",
    "@id": site.url + "/#firma",
    name: site.name,
    url: site.url + "/",
    telephone: site.phoneLink,
    email: site.email,
    logo: abs("/assets/img/logo.svg"),
    image: abs(imgUrl("havirov-po-kuchyne")),
    description: "Stavební partner z Ostravy – rekonstrukce, stavby, cenové odhady, stěhování, přímý odkup nemovitostí a grafické návrhy.",
    areaServed: [{ "@type": "City", name: "Ostrava" }, { "@type": "AdministrativeArea", name: "Moravskoslezský kraj" }],
    parentOrganization: { "@type": "RealEstateAgent", name: "Reality SváMi s.r.o.", url: site.realityUrl },
  };
  if (site.companyName) data.legalName = site.companyName;
  if (site.ico) data.identifier = { "@type": "PropertyValue", name: "IČO", value: site.ico };
  if (hasAddress())
    data.address = { "@type": "PostalAddress", streetAddress: site.address.street, addressLocality: site.address.city, postalCode: site.address.zip, addressCountry: "CZ" };
  const sameAs = Object.values(site.social).filter(Boolean);
  if (sameAs.length) data.sameAs = sameAs;
  return data;
}
const breadcrumbSchema = (crumbs) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.label, item: abs(c.href) })),
});
const faqSchema = (faq) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: stripTags(a) } })),
});
const jsonLd = (obj) => `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, "\\u003c")}</script>`;

// ---------------------------------------------------------------------------
// Layout stránky
// ---------------------------------------------------------------------------
function layout({ path, title, description, active, body, schema = [], ogImage = "og-image", noindex = false, robotsInSitemap = true }) {
  FORM = body.includes('id="poptavka"') ? "#poptavka" : "/kontakt/#poptavka";
  const fullTitle = title.includes(site.name) ? title : `${title} | ${site.name}`;
  const canonical = abs(path);
  if (!noindex && robotsInSitemap) pagesForSitemap.push(path);
  const og = ogImage === "og-image" ? "/assets/img/og-image.jpg" : imgUrl(ogImage);
  return `<!DOCTYPE html>
<html lang="cs">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(description)}">
${noindex ? '<meta name="robots" content="noindex, follow">' : `<link rel="canonical" href="${canonical}">`}
<meta name="theme-color" content="#0c0c0d">
<meta property="og:type" content="website">
<meta property="og:locale" content="cs_CZ">
<meta property="og:site_name" content="${site.name}">
<meta property="og:title" content="${esc(fullTitle)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${abs(og)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon.png" type="image/png" sizes="192x192">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preload" href="/assets/fonts/bricolage-grotesque-normal-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/manrope-normal-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/css/style.css?v=${VERSION}">
${[businessSchema(), ...schema].map(jsonLd).join("\n")}
</head>
<body>
${header(active)}
<main id="obsah">
${body}
</main>
${footer()}
<script src="/assets/js/main.js?v=${VERSION}" defer></script>
</body>
</html>
`;
}

function write(path, html) {
  const file = path.endsWith(".html") ? join(OUT, path) : join(OUT, path, "index.html");
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
}

// ---------------------------------------------------------------------------
// Sdílené sekce
// ---------------------------------------------------------------------------
function eyebrow(num, text) {
  return `<p class="eyebrow">${num ? `<span class="eyebrow__num">${num}</span> ` : ""}${text}</p>`;
}

function breadcrumbs(crumbs) {
  return `<nav class="breadcrumbs" aria-label="Drobečková navigace"><ol>${crumbs
    .map((c, i) => (i === crumbs.length - 1 ? `<li aria-current="page">${c.label}</li>` : `<li><a href="${c.href}">${c.label}</a></li>`))
    .join("")}</ol></nav>`;
}

function serviceCards(headingLevel = "h3") {
  return `<div class="services">${services
    .map(
      (s, i) => `
    <a class="service-card reveal" style="--d:${(i % 3) * 0.08}s" href="/sluzby/${s.slug}/">
      <div class="service-card__img">${img(s.image, { alt: "", sizes: "(min-width: 1080px) 400px, (min-width: 700px) 50vw, 100vw", max: 960 })}</div>
      <div class="service-card__top"><${headingLevel}>${s.name}</${headingLevel}><span class="service-card__num">0${i + 1}</span></div>
      <p>${s.short}</p>
      <span class="service-card__more">Více o službě ${arrow}</span>
    </a>`
    )
    .join("")}</div>`;
}

function projectCards() {
  return `<div class="projects">${projects
    .map(
      (p, i) => `
    <a class="project-card reveal" style="--d:${i * 0.1}s" href="/realizace/${p.slug}/">
      <div class="project-card__img">${img(p.cover, { alt: `${p.name} – hotová rekonstrukce`, sizes: "(min-width: 800px) 50vw, 100vw" })}</div>
      ${p.before ? '<span class="project-card__badge">Před / po</span>' : ""}
      <div class="project-card__body">
        <span class="project-card__meta">${p.type} · ${p.location}</span>
        <h3>${p.name}</h3>
      </div>
    </a>`
    )
    .join("")}</div>`;
}

function stepsSection(num = "04", alt = true) {
  return `
<section class="section${alt ? " section--alt" : ""}" aria-labelledby="postup-title">
  <div class="wrap">
    <div class="section-head section-head--split">
      <div>${eyebrow(num, "Jak spolupráce probíhá")}<h2 id="postup-title">Čtyři kroky k <span class="accent">hotovému</span> dílu</h2></div>
      <p class="lead">Od prvního telefonátu až po předání víte, co se děje, kdo za co odpovídá a kolik to bude stát.</p>
    </div>
    <ol class="steps">${steps
      .map(([t, d], i) => `<li class="step reveal" style="--d:${i * 0.1}s"><span class="step__num" aria-hidden="true">${i + 1}</span><h3>${t}</h3><p>${d}</p></li>`)
      .join("")}</ol>
  </div>
</section>`;
}

function faqList(faq) {
  return `<div class="faq">${faq
    .map(([q, a]) => `<details class="reveal"><summary>${q}</summary><div class="faq__answer"><p>${a}</p></div></details>`)
    .join("")}</div>`;
}

function leadForm({ preselect = "", heading = "Nezávazná poptávka", intro = "" } = {}) {
  const options = formServices
    .map((o) => `<option value="${o.value}"${o.value === preselect ? " selected" : ""}>${o.label}</option>`)
    .join("");
  return `
<div class="form-card" id="poptavka">
  <h3>${heading}</h3>
  <p>${intro || "Vyplňte pár údajů a ozveme se vám. Spěcháte? Volejte <a class=\"text-link\" href=\"tel:" + site.phoneLink + "\">" + site.phoneDisplay + "</a>."}</p>
  <form class="form" data-lead-form action="#" method="post">
    <div class="form__row form__row--2">
      <div class="field">
        <label for="f-jmeno">Jméno a příjmení <span class="req" aria-hidden="true">*</span></label>
        <input id="f-jmeno" name="jmeno" type="text" autocomplete="name" required aria-describedby="e-jmeno">
        <p class="field__error" id="e-jmeno" data-error-for="jmeno" aria-live="polite"></p>
      </div>
      <div class="field">
        <label for="f-sluzba">Služba <span class="req" aria-hidden="true">*</span></label>
        <select id="f-sluzba" name="sluzba" required aria-describedby="e-sluzba">
          <option value=""${preselect ? "" : " selected"}>Vyberte službu</option>
          ${options}
        </select>
        <p class="field__error" id="e-sluzba" data-error-for="sluzba" aria-live="polite"></p>
      </div>
    </div>
    <div class="form__row form__row--2">
      <div class="field">
        <label for="f-telefon">Telefon <span class="hint">(nebo e-mail)</span></label>
        <input id="f-telefon" name="telefon" type="tel" autocomplete="tel" inputmode="tel" placeholder="777 123 456" aria-describedby="e-telefon">
        <p class="field__error" id="e-telefon" data-error-for="telefon" aria-live="polite"></p>
      </div>
      <div class="field">
        <label for="f-email">E-mail <span class="hint">(nebo telefon)</span></label>
        <input id="f-email" name="email" type="email" autocomplete="email" placeholder="vas@email.cz" aria-describedby="e-email">
        <p class="field__error" id="e-email" data-error-for="email" aria-live="polite"></p>
      </div>
    </div>
    <div class="field">
      <label for="f-lokalita">Lokalita <span class="hint">(obec, část města)</span></label>
      <input id="f-lokalita" name="lokalita" type="text" autocomplete="address-level2" placeholder="např. Ostrava-Poruba">
    </div>
    <div class="field">
      <label for="f-zprava">Stručný popis</label>
      <textarea id="f-zprava" name="zprava" rows="4" placeholder="Co plánujete, jak velký je prostor, kdy byste chtěli začít…"></textarea>
    </div>
    <div class="hp" aria-hidden="true">
      <label for="f-web">Nevyplňujte toto pole</label>
      <input id="f-web" name="web" type="text" tabindex="-1" autocomplete="off">
    </div>
    <div class="check field">
      <input id="f-souhlas" name="souhlas" type="checkbox" value="ano" required aria-describedby="e-souhlas">
      <label for="f-souhlas">Souhlasím se zpracováním osobních údajů za účelem vyřízení poptávky podle <a href="/zasady-ochrany-osobnich-udaju/">zásad ochrany osobních údajů</a>. <span class="req" aria-hidden="true">*</span></label>
    </div>
    <p class="field__error" id="e-souhlas" data-error-for="souhlas" aria-live="polite"></p>
    <div class="form__status" role="status" aria-live="polite"></div>
    <button class="btn btn--gold btn--block" type="submit">Odeslat poptávku ${arrow}</button>
    <p class="form__note">Pole označená <span class="req">*</span> jsou povinná. Poptávka je nezávazná.</p>
  </form>
</div>`;
}

function contactList() {
  return `
<ul class="contact-list">
  <li><a href="tel:${site.phoneLink}"><span class="contact-list__icon">${icon("phone")}</span><span><small>Telefon</small><strong>${site.phoneDisplay}</strong></span></a></li>
  <li><a href="mailto:${site.email}"><span class="contact-list__icon">${icon("mail")}</span><span><small>E-mail</small><strong>${site.email}</strong></span></a></li>
  ${
    hasAddress()
      ? `<li><span class="contact-list__static"><span class="contact-list__icon">${icon("pin")}</span><span><small>Adresa</small><strong>${esc(addressLine())}</strong></span></span></li>`
      : `<!-- TODO: adresa (generator/content.mjs → site.address) -->
  <li><span class="contact-list__static"><span class="contact-list__icon">${icon("pin")}</span><span><small>Působíme</small><strong>${site.areaServed}</strong></span></span></li>`
  }
</ul>
${
  site.contactPerson.name
    ? `<p class="muted">Vaše kontaktní osoba: <strong>${esc(site.contactPerson.name)}</strong>${site.contactPerson.role ? `, ${esc(site.contactPerson.role)}` : ""}</p>`
    : "<!-- TODO: kontaktní osoba (jméno, fotka) – volitelné -->"
}`;
}

function contactSection({ num = "", preselect = "", title = "Pojďme probrat váš <span class=\"accent\">projekt</span>", id = "kontakt" } = {}) {
  return `
<section class="section section--line grid-bg" id="${id}" aria-labelledby="${id}-title">
  <div class="wrap contact">
    <div class="reveal">
      ${eyebrow(num, "Kontakt")}
      <h2 id="${id}-title">${title}</h2>
      <p class="lead">Napište nám, co plánujete, nebo rovnou zavolejte. Prohlídku i cenovou nabídku domluvíme nezávazně.</p>
      ${contactList()}
    </div>
    <div class="reveal" style="--d:.1s">${leadForm({ preselect })}</div>
  </div>
</section>`;
}

function ctaBand(text = "Máte nemovitost, se kterou chcete pohnout?", sub = "Zavolejte nám nebo pošlete nezávaznou poptávku. Poradíme, co dává smysl.") {
  return `
<section class="section section--tight">
  <div class="wrap">
    <div class="cta-band reveal">
      <div><h2>${text}</h2><p>${sub}</p></div>
      <div class="btn-row">
        <a class="btn btn--gold" href="#poptavka">Nezávazná poptávka ${arrow}</a>
        <a class="btn" href="tel:${site.phoneLink}">${icon("phone")} ${site.phoneDisplay}</a>
      </div>
    </div>
  </div>
</section>`;
}

function realitySection(num = "05") {
  return `
<section class="section section--alt" aria-labelledby="reality-title">
  <div class="wrap reality">
    <div class="reveal">
      ${eyebrow(num, site.realityName)}
      <h2 id="reality-title">Stavba a reality <span class="accent">pod jednou střechou</span></h2>
      <p class="lead">Součástí SváMi Stavu je také naše realitní kancelář ${site.realityName}. Díky tomu vám pomůžeme s celou cestou – od odhadu ceny a koupě či prodeje přes rekonstrukci až po stěhování.</p>
      <ul class="ticks">
        <li>Odhad ceny nemovitosti i nákladů na rekonstrukci</li>
        <li>Prodej, pronájem nebo přímý odkup nemovitosti</li>
        <li>Rekonstrukce před prodejem pro vyšší hodnotu</li>
        <li>Jeden partner místo několika firem</li>
      </ul>
      <a class="btn" href="${site.realityUrl}" rel="noopener" target="_blank">Web ${site.realityName} ${icon("ext")}</a>
    </div>
    <div class="reveal" style="--d:.1s">
      <p class="dimension">Vybrané nemovitosti ${site.realityName}</p>
      <!-- TODO: ověřit, zda jsou nabídky stále aktuální -->
      <div class="estates mt-0" style="margin-top:1.25rem">${estates
        .map((e) => `<figure class="estate">${img(e.image, { alt: `${e.title}, ${e.place}`, sizes: "(min-width: 960px) 320px, 50vw", max: 640 })}<figcaption><strong>${e.title}</strong><span>${e.place}</span></figcaption></figure>`)
        .join("")}</div>
    </div>
  </div>
</section>`;
}

// ---------------------------------------------------------------------------
// STRÁNKY
// ---------------------------------------------------------------------------

// ---- Úvod ----
function pageHome() {
  const havirov = projects.find((p) => p.before);
  const body = `
<section class="hero grid-bg" id="uvod">
  <div class="wrap hero__grid">
    <div>
      <p class="eyebrow reveal">${site.tagline}</p>
      <h1 class="reveal" style="--d:.05s">Rekonstrukce a stavby <span class="accent">bez starostí</span></h1>
      <p class="lead reveal" style="--d:.12s">Opravíme, postavíme a postaráme se o vše kolem nemovitosti – od cenového odhadu přes návrh a realizaci až po stěhování. Pro majitele bytů, domů i investory v Ostravě a Moravskoslezském kraji.</p>
      <div class="btn-row reveal" style="--d:.18s">
        <a class="btn btn--gold" href="#poptavka">Nezávazná poptávka ${arrow}</a>
        <a class="btn" href="tel:${site.phoneLink}">${icon("phone")} Zavolat ${site.phoneDisplay}</a>
      </div>
    </div>
    <div class="hero__media reveal" style="--d:.15s">
      <span class="corners" aria-hidden="true"></span>
      <div class="hero__photo">
        ${img("havirov-po-kuchyne", { alt: "Hotová rekonstrukce bytu 3+kk v Havířově – bílá kuchyně a velkoformátová dlažba", sizes: "(min-width: 960px) 46vw, 100vw", eager: true })}
        <p class="hero__tag"><span class="gold">Realizace</span><strong>Byt 3+kk, Havířov</strong></p>
      </div>
      <div class="hero__inset">
        ${img("havirov-pred", { alt: "Stejný byt v Havířově během rekonstrukce", sizes: "220px", max: 640 })}
        <span class="hero__inset-label">Před</span>
      </div>
    </div>
  </div>
</section>

<section class="proof" aria-label="SváMi Stav v číslech">
  <div class="wrap proof__grid">
    ${site.stats
      .map((s) => `<div class="proof__item"><p class="proof__num mb-0"><span data-count="${s.value}">${s.value}</span>${s.suffix ? `<sup>${s.suffix}</sup>` : ""}</p><p class="proof__label mb-0">${s.label}</p></div>`)
      .join("")}
  </div>
</section>

<section class="section" id="sluzby" aria-labelledby="sluzby-title">
  <div class="wrap">
    <div class="section-head section-head--split">
      <div>${eyebrow("01", "Služby")}<h2 id="sluzby-title">Vše kolem nemovitosti <span class="accent">na jednom místě</span></h2></div>
      <p class="lead">Ať už řešíte rekonstrukci, stavbu nebo reality – jsme SváMi. Vyberte si službu a podívejte se, co přesně zahrnuje.</p>
    </div>
    ${serviceCards()}
  </div>
</section>

<section class="section section--alt" id="portfolio" aria-labelledby="realizace-title">
  <div class="wrap">
    <div class="section-head section-head--split">
      <div>${eyebrow("02", "Realizace")}<h2 id="realizace-title">Projekty, které jsme <span class="accent">dokončili</span></h2></div>
      <p class="lead">Výběr z našich realizací. Posuňte jezdcem a porovnejte stav před rekonstrukcí a po ní.</p>
    </div>
    <div class="split split--even" style="align-items:center">
      <div class="reveal">${beforeAfter(havirov)}</div>
      <div class="reveal" style="--d:.1s">
        <p class="eyebrow">${havirov.type} · ${havirov.location}</p>
        <h3>${havirov.name}</h3>
        <p class="muted">${havirov.summary}</p>
        <a class="link-arrow" href="/realizace/${havirov.slug}/">Detail realizace ${arrow}</a>
      </div>
    </div>
    <div class="mt-3">${projectCards()}</div>
    <p class="center mt-2"><a class="btn" href="/realizace/">Všechny realizace ${arrow}</a></p>
  </div>
</section>

<section class="section" aria-labelledby="proc-title">
  <div class="wrap">
    <div class="section-head section-head--split">
      <div>${eyebrow("03", "Proč SváMi Stav")}<h2 id="proc-title">Bezstarostný průběh, <span class="accent">profesionální</span> provedení</h2></div>
      <p class="lead">Máme přes 5 let zkušeností v oboru realit a stavebnictví. Víme, co nemovitosti přidá hodnotu – a co jen zbytečně prodraží stavbu.</p>
    </div>
    <div class="card-grid card-grid--3">
      ${[
        ["hammer", "Jeden partner na vše", "Rekonstrukci, stavbu, odhad i stěhování řešíte s jednou firmou a jednou kontaktní osobou."],
        ["pen", "Výsledek uvidíte předem", "Vlastní interní tým připraví návrhy a realistické vizualizace ještě před začátkem prací."],
        ["chart", "Pohled realitního trhu", "Díky Reality SváMi víme, které úpravy nemovitosti skutečně přidají na hodnotě."],
      ]
        .map(([ic, t, d], i) => `<div class="card reveal" style="--d:${i * 0.08}s">${icon(ic, "card__icon")}<h3>${t}</h3><p>${d}</p></div>`)
        .join("")}
    </div>
  </div>
</section>

${stepsSection("04")}
${realitySection("05")}

<!--
  TODO: Reference a recenze klientů.
  Sekce je připravená, ale skrytá, dokud nebudou k dispozici skutečné recenze
  (se souhlasem klientů). Doplňte je do generator/build.mjs (funkce pageHome,
  proměnná reviews) a sekci zobrazte. Recenze si nevymýšlejte.
-->

<section class="section" aria-labelledby="faq-title">
  <div class="wrap split">
    <div class="split__sticky">
      ${eyebrow("06", "Časté otázky")}
      <h2 id="faq-title">Na co se nás <span class="accent">ptáte</span></h2>
      <p class="lead">Nenašli jste odpověď? Zavolejte nám na <a class="text-link" href="tel:${site.phoneLink}">${site.phoneDisplay}</a>.</p>
    </div>
    ${faqList(homeFaq)}
  </div>
</section>

${contactSection({ num: "07" })}`;
  write(
    "/",
    layout({
      path: "/",
      title: "SváMi Stav – rekonstrukce a stavby v Ostravě bez starostí",
      description:
        "Stavební partner z Ostravy: rekonstrukce bytů a domů, stavby, cenové odhady, stěhování, přímý odkup nemovitostí a vizualizace. 50+ hotových zakázek. Nezávazná poptávka.",
      active: "home",
      body,
      schema: [faqSchema(homeFaq)],
    })
  );
}

function beforeAfter(p) {
  return `
<div class="ba" style="--pos:50%">
  ${img(p.before, { alt: `${p.name} – stav před rekonstrukcí`, sizes: "(min-width: 960px) 50vw, 100vw" })}
  ${img(p.after, { alt: `${p.name} – stav po rekonstrukci`, sizes: "(min-width: 960px) 50vw, 100vw", cls: "ba__after" })}
  <span class="ba__label ba__label--before" aria-hidden="true">Před</span>
  <span class="ba__label ba__label--after" aria-hidden="true">Po</span>
  <input class="ba__range" type="range" min="0" max="100" value="50" aria-label="Porovnání před a po rekonstrukci – posuňte jezdec">
  <span class="ba__handle" aria-hidden="true"></span>
</div>`;
}

// ---- Přehled služeb ----
function pageServices() {
  const crumbs = [{ href: "/", label: "Úvod" }, { href: "/sluzby/", label: "Služby" }];
  const body = `
<section class="page-hero grid-bg">
  <div class="wrap">
    ${breadcrumbs(crumbs)}
    ${eyebrow("", "Služby")}
    <h1>Šest služeb, <span class="accent">jeden partner</span></h1>
    <p class="lead">Rekonstrukce, stavby a vše, co s nemovitostí souvisí. Vyberte si, s čím vám můžeme pomoci.</p>
  </div>
</section>
<section class="section"><div class="wrap">${serviceCards("h2")}</div></section>
${stepsSection("", true)}
${contactSection({})}`;
  write(
    "/sluzby/",
    layout({
      path: "/sluzby/",
      title: "Služby – rekonstrukce, stavby, odhady, stěhování a odkup",
      description:
        "Přehled služeb SváMi Stav: rekonstrukce, stavby, cenový odhad nemovitosti, stěhování, přímý odkup nemovitostí a grafické návrhy. Ostrava a Moravskoslezský kraj.",
      active: "sluzby",
      body,
      schema: [breadcrumbSchema(crumbs)],
    })
  );
}

// ---- Detail služby ----
function pageService(s, idx) {
  const crumbs = [{ href: "/", label: "Úvod" }, { href: "/sluzby/", label: "Služby" }, { href: `/sluzby/${s.slug}/`, label: s.name }];
  const others = services.filter((o) => o.slug !== s.slug);
  const related = projects.length && (s.slug === "rekonstrukce" || s.slug === "graficke-navrhy");
  const body = `
<section class="page-hero grid-bg">
  <div class="wrap page-hero__grid page-hero__grid--media">
    <div>
      ${breadcrumbs(crumbs)}
      ${eyebrow(`0${idx + 1}`, s.name)}
      <h1>${s.h1}</h1>
      <p class="lead">${s.intro}</p>
      <div class="btn-row">
        <a class="btn btn--gold" href="#poptavka">Nezávazná poptávka ${arrow}</a>
        <a class="btn" href="tel:${site.phoneLink}">${icon("phone")} ${site.phoneDisplay}</a>
      </div>
    </div>
    <div class="hero__media">
      <span class="corners" aria-hidden="true"></span>
      <div class="page-hero__img">${img(s.image, { alt: "", sizes: "(min-width: 960px) 45vw, 100vw", eager: true })}</div>
    </div>
  </div>
</section>

<section class="section" aria-labelledby="co-zahrnuje">
  <div class="wrap">
    <div class="section-head section-head--split">
      <div>${eyebrow("", "Co služba zahrnuje")}<h2 id="co-zahrnuje">Co pro vás <span class="accent">uděláme</span></h2></div>
      <p class="lead">${s.short}</p>
    </div>
    <div class="card-grid card-grid--3">
      ${s.includes.map(([t, d], i) => `<div class="card reveal" style="--d:${(i % 3) * 0.08}s"><h3>${t}</h3><p>${d}</p></div>`).join("")}
    </div>
  </div>
</section>

<section class="section section--alt" aria-labelledby="pro-koho">
  <div class="wrap split split--even">
    <div class="reveal">
      ${eyebrow("", "Pro koho")}
      <h2 id="pro-koho">Pro koho se služba <span class="accent">hodí</span></h2>
      <ul class="ticks mt-2">${s.forWhom.map((f) => `<li>${f}</li>`).join("")}</ul>
    </div>
    <div class="reveal" style="--d:.1s">
      ${eyebrow("", "Cena")}
      <h2>${s.priceFactorsTitle ? s.priceFactorsTitle : "Co ovlivňuje <span class=\"accent\">cenu</span>"}</h2>
      <ol class="factors mt-2">${s.priceFactors.map(([t, d]) => `<li><div><strong>${t}</strong><span>${d}</span></div></li>`).join("")}</ol>
      ${s.note ? `<p class="legal-note mt-2 mb-0">${s.note}</p>` : ""}
    </div>
  </div>
</section>

${stepsSection("", false)}

${
  related
    ? `<section class="section section--alt" aria-labelledby="ukazky"><div class="wrap">
    <div class="section-head section-head--split"><div>${eyebrow("", "Realizace")}<h2 id="ukazky">Ukázky naší <span class="accent">práce</span></h2></div><p class="lead">Podívejte se, jak vypadají naše dokončené rekonstrukce.</p></div>
    ${projectCards()}</div></section>`
    : ""
}

<section class="section" aria-labelledby="faq-sluzba">
  <div class="wrap split">
    <div class="split__sticky">
      ${eyebrow("", "Časté otázky")}
      <h2 id="faq-sluzba">Na co se <span class="accent">ptáte</span></h2>
      <p class="lead">${s.name} – odpovědi na nejčastější otázky. Další rádi zodpovíme po telefonu.</p>
    </div>
    ${faqList(s.faq)}
  </div>
</section>

${contactSection({ preselect: s.slug, title: s.ctaTitle || `Poptejte <span class="accent">${s.nameAcc}</span>` })}

<section class="section section--tight section--line" aria-labelledby="dalsi-sluzby">
  <div class="wrap">
    <h2 id="dalsi-sluzby" class="h4" style="font-size:var(--fs-h3)">Další služby</h2>
    <ul class="btn-row" style="list-style:none;padding:0;margin:1.25rem 0 0">
      ${others.map((o) => `<li><a class="btn btn--sm" href="/sluzby/${o.slug}/">${o.name} ${arrow}</a></li>`).join("")}
    </ul>
  </div>
</section>`;
  write(
    `/sluzby/${s.slug}/`,
    layout({
      path: `/sluzby/${s.slug}/`,
      title: s.title,
      description: s.metaDescription,
      active: "sluzby",
      body,
      ogImage: s.image,
      schema: [
        breadcrumbSchema(crumbs),
        faqSchema(s.faq),
        { "@context": "https://schema.org", "@type": "Service", name: s.name, serviceType: s.name, description: s.metaDescription, provider: { "@id": site.url + "/#firma" }, areaServed: site.areaServed, url: abs(`/sluzby/${s.slug}/`) },
      ],
    })
  );
}

// ---- Realizace – přehled ----
function pageProjects() {
  const crumbs = [{ href: "/", label: "Úvod" }, { href: "/realizace/", label: "Realizace" }];
  const body = `
<section class="page-hero grid-bg">
  <div class="wrap">
    ${breadcrumbs(crumbs)}
    ${eyebrow("", "Realizace")}
    <h1>Naše <span class="accent">realizace</span></h1>
    <p class="lead">Výběr z více než 50 dokončených zakázek. Každý projekt má vlastní stránku s fotografiemi a popisem prací.</p>
    <!-- TODO: doplnit další realizace (generator/content.mjs → projects) a fotky -->
  </div>
</section>
<section class="section" aria-labelledby="prehled-realizaci"><div class="wrap"><h2 id="prehled-realizaci" class="sr-only">Přehled realizací</h2>${projectCards()}</div></section>
${realitySection("")}
${ctaBand("Chcete podobnou proměnu?", "Pošlete nám pár informací o své nemovitosti a připravíme nezávaznou nabídku.")}
${contactSection({ preselect: "rekonstrukce" })}`;
  write(
    "/realizace/",
    layout({
      path: "/realizace/",
      title: "Realizace – rekonstrukce bytů v Havířově a Orlové",
      description: "Ukázky realizací SváMi Stav: rekonstrukce bytu 3+kk v Havířově s porovnáním před a po a rekonstrukce bytu 1+kk v Orlové.",
      active: "realizace",
      body,
      schema: [breadcrumbSchema(crumbs)],
    })
  );
}

// ---- Realizace – detail ----
function pageProject(p) {
  const crumbs = [{ href: "/", label: "Úvod" }, { href: "/realizace/", label: "Realizace" }, { href: `/realizace/${p.slug}/`, label: p.name }];
  const fact = (label, value) =>
    value ? `<div><dt>${label}</dt><dd>${esc(value)}</dd></div>` : `<!-- TODO: ${label} (generator/content.mjs → projects) -->`;
  const others = projects.filter((o) => o.slug !== p.slug);
  const body = `
<section class="page-hero grid-bg">
  <div class="wrap">
    ${breadcrumbs(crumbs)}
    ${eyebrow("", `${p.type} · ${p.location}`)}
    <h1>${p.name}</h1>
    <p class="lead">${p.summary}</p>
  </div>
</section>
<section class="section section--tight">
  <div class="wrap">
    <dl class="facts reveal">
      ${fact("Lokalita", p.location)}
      ${fact("Typ", `${p.type}, ${p.disposition}`)}
      ${fact("Rozsah prací", p.scope)}
      ${fact("Rok", p.year)}
    </dl>
  </div>
</section>
${
  p.before
    ? `<section class="section section--alt" aria-labelledby="ba-title"><div class="wrap">
  <div class="section-head section-head--split"><div>${eyebrow("", "Před a po")}<h2 id="ba-title">Porovnejte <span class="accent">proměnu</span></h2></div><p class="lead">Posuňte jezdcem doleva a doprava. Na klávesnici použijte šipky.</p></div>
  <div class="reveal ba-wrap">${beforeAfter(p)}</div>
  <p class="ba-note ba-wrap">Fotografie z průběhu rekonstrukce a po jejím dokončení. Úhel záběru se může mírně lišit.</p>
</div></section>`
    : ""
}
<section class="section" aria-labelledby="foto-title">
  <div class="wrap">
    <h2 id="foto-title">Fotografie</h2>
    <!-- TODO: doplnit více fotografií z realizace (ideálně stejné záběry před/po) -->
    <div class="gallery mt-2">
      ${p.gallery
        .map((g) => {
          const m = IMG[g];
          return `<button class="gallery__item reveal" type="button" data-lightbox="${imgUrl(g)}" aria-label="Zvětšit fotografii: ${esc(m.alt)}">${img(g, { sizes: "(min-width: 900px) 33vw, 50vw", max: 960 })}${(p.beforeImages || []).includes(g) ? "<figcaption>Před</figcaption>" : ""}</button>`;
        })
        .join("")}
    </div>
  </div>
</section>
${
  others.length
    ? `<section class="section section--alt" aria-labelledby="dalsi-title"><div class="wrap"><h2 id="dalsi-title">Další realizace</h2><div class="projects mt-2">${others
        .map((o) => `<a class="project-card" href="/realizace/${o.slug}/"><div class="project-card__img">${img(o.cover, { alt: o.name, sizes: "(min-width: 800px) 50vw, 100vw" })}</div><div class="project-card__body"><span class="project-card__meta">${o.type} · ${o.location}</span><h3>${o.name}</h3></div></a>`)
        .join("")}</div></div></section>`
    : ""
}
${contactSection({ preselect: "rekonstrukce", title: "Chcete podobnou <span class=\"accent\">proměnu</span>?" })}`;
  write(
    `/realizace/${p.slug}/`,
    layout({
      path: `/realizace/${p.slug}/`,
      title: `${p.name} – ${p.type.toLowerCase()}`,
      description: `${p.summary} Realizace SváMi Stav.`.slice(0, 300),
      active: "realizace",
      body,
      ogImage: p.cover,
      schema: [breadcrumbSchema(crumbs)],
    })
  );
}

// ---- O nás ----
function pageAbout() {
  const crumbs = [{ href: "/", label: "Úvod" }, { href: "/o-nas/", label: "O nás" }];
  const body = `
<section class="page-hero grid-bg">
  <div class="wrap page-hero__grid page-hero__grid--media">
    <div>
      ${breadcrumbs(crumbs)}
      ${eyebrow("", "O nás")}
      <h1>Stavíme s <span class="accent">pohledem</span> realitního trhu</h1>
      <p class="lead">SváMi Stav je stavební partner z Ostravy, který propojuje řemeslo se zkušenostmi z realit. Za námi stojí více než 5 let v oboru a přes 50 dokončených zakázek.</p>
    </div>
    <div class="hero__media">
      <span class="corners" aria-hidden="true"></span>
      <div class="page-hero__img">${img("havirov-pred", { alt: "Rekonstrukce bytu v průběhu prací", sizes: "(min-width: 960px) 45vw, 100vw", eager: true })}</div>
    </div>
  </div>
</section>

<section class="section" aria-labelledby="pribeh">
  <div class="wrap split">
    <div class="split__sticky">${eyebrow("", "Kdo jsme")}<h2 id="pribeh">Proč <span class="accent">SváMi</span> Stav</h2></div>
    <div class="reveal">
      <!-- TODO: doplnit skutečný příběh firmy (kdy a jak vznikla, kdo za ní stojí). Text níže vychází jen z ověřených údajů. -->
      <p class="lead">Majitelé nemovitostí často řeší víc věcí najednou: kolik byt stojí, co se vyplatí opravit, kdo to udělá a jak se pak přestěhovat. Proto jsme stavbu a reality spojili pod jednu střechu.</p>
      <p class="muted">SváMi Stav zajišťuje rekonstrukce, stavby a navazující služby. Realitní kancelář ${site.realityName} se stará o odhady, prodej, pronájem a výkup nemovitostí. Díky tomu se navzájem doplňujeme – stavební tým ví, co nemovitosti přidá hodnotu, a makléři vědí, kolik úpravy stojí a jak dlouho trvají.</p>
      <p class="muted">Máme vlastní interní tým pro grafické návrhy a vizualizace a spolupracujeme s více než deseti stálými partnery z řad řemeslníků a dodavatelů.</p>
      <dl class="facts mt-2">
        ${site.stats.map((s) => `<div><dt>${s.label}</dt><dd>${s.value}${s.suffix}</dd></div>`).join("")}
      </dl>
    </div>
  </div>
</section>

<section class="section section--alt" aria-labelledby="proc">
  <div class="wrap">
    <div class="section-head section-head--split">
      <div>${eyebrow("", "Proč si vybrat nás")}<h2 id="proc">Na čem si <span class="accent">zakládáme</span></h2></div>
      <p class="lead">Chceme, aby spolupráce s námi byla přehledná od prvního telefonátu až po předání.</p>
    </div>
    <div class="card-grid card-grid--3">
      ${[
        ["Jedna kontaktní osoba", "Nemusíte obvolávat řemeslníky. Víte, komu zavolat, a máte přehled o průběhu."],
        ["Jasná nabídka předem", "Před zahájením prací dostanete přehlednou cenovou nabídku a harmonogram."],
        ["Výsledek uvidíte předem", "Díky vizualizacím se rozhodujete podle obrázků, ne podle odhadu."],
        ["Stavba i reality", "Poradíme, které úpravy se vyplatí, a pomůžeme s prodejem, koupí i stěhováním."],
        ["Kvalita a detail", "Důraz na kvalitu, detail a dodržení domluvených termínů."],
        ["Místní znalost", "Pracujeme v Ostravě a okolí a známe místní trh i dodavatele."],
      ]
        .map(([t, d], i) => `<div class="card reveal" style="--d:${(i % 3) * 0.08}s"><h3>${t}</h3><p>${d}</p></div>`)
        .join("")}
    </div>
  </div>
</section>

<section class="section" aria-labelledby="oblast">
  <div class="wrap split split--even">
    <div class="reveal">
      ${eyebrow("", "Oblast působení")}
      <h2 id="oblast">Ostrava a <span class="accent">Moravskoslezský</span> kraj</h2>
      <p class="lead">Působíme v Ostravě a v celém Moravskoslezském kraji. Realizovali jsme například zakázky v Havířově a Orlové.</p>
    </div>
    <div class="reveal" style="--d:.1s">
      <ul class="ticks ticks--2 mt-2">
        ${["Ostrava", "Havířov", "Orlová", "Frýdek-Místek"].map((c) => `<li>${c} a okolí</li>`).join("")}
      </ul>
      <!-- TODO: upravit seznam měst podle skutečné oblasti působení -->
      <p class="muted small">Nevidíte svou obec? Napište nám – rádi se domluvíme.</p>
    </div>
  </div>
</section>
${realitySection("")}
${contactSection({})}`;
  write(
    "/o-nas/",
    layout({
      path: "/o-nas/",
      title: "O nás – stavební partner z Ostravy propojený s realitami",
      description:
        "SváMi Stav propojuje stavební řemeslo a realitní kancelář Reality SváMi. 5+ let zkušeností, 50+ hotových zakázek, Ostrava a Moravskoslezský kraj.",
      active: "o-nas",
      body,
      schema: [breadcrumbSchema(crumbs)],
    })
  );
}

// ---- Kontakt ----
function pageContact() {
  const crumbs = [{ href: "/", label: "Úvod" }, { href: "/kontakt/", label: "Kontakt" }];
  const mapSrc = `https://maps.google.com/maps?q=${encodeURIComponent(hasAddress() ? addressLine() : site.mapQuery)}&t=m&z=${hasAddress() ? 15 : 10}&output=embed`;
  const body = `
<section class="page-hero grid-bg">
  <div class="wrap">
    ${breadcrumbs(crumbs)}
    ${eyebrow("", "Kontakt")}
    <h1>Ozvěte se, <span class="accent">rádi poradíme</span></h1>
    <p class="lead">Zavolejte, napište e-mail nebo vyplňte formulář. Prohlídku i cenovou nabídku domluvíme nezávazně.</p>
  </div>
</section>
<section class="section" aria-label="Kontaktní údaje a formulář">
  <div class="wrap contact">
    <div>
      <h2 style="font-size:var(--fs-h3)">Kontaktní údaje</h2>
      ${contactList()}
      ${site.companyName || site.ico ? `<p class="muted small">${esc(site.companyName)}${site.ico ? `<br>IČO: ${esc(site.ico)}` : ""}</p>` : "<!-- TODO: název firmy a IČO -->"}
      <p class="muted small">Realitní služby zajišťuje <a class="text-link" href="${site.realityUrl}" rel="noopener" target="_blank">${site.realityName}</a>.</p>
    </div>
    ${leadForm({})}
  </div>
</section>
<section class="section section--alt" aria-labelledby="mapa-title">
  <div class="wrap">
    <h2 id="mapa-title" style="font-size:var(--fs-h3)">Mapa</h2>
    <!-- TODO: po doplnění adresy v generator/content.mjs se mapa zaměří na ni -->
    <div class="map mt-2" data-map="${esc(mapSrc)}" data-map-title="Mapa – ${esc(hasAddress() ? addressLine() : site.areaServed)}">
      <div class="map__placeholder">
        ${icon("pin", "card__icon")}
        <p>Mapa se načítá ze služby Google Maps, která může ukládat cookies. Zobrazíme ji až s vaším souhlasem.</p>
        <p><button class="btn btn--gold btn--sm" type="button" data-map-consent>Zobrazit mapu</button></p>
      </div>
    </div>
  </div>
</section>`;
  write(
    "/kontakt/",
    layout({
      path: "/kontakt/",
      title: "Kontakt – telefon 774 242 502, info@svamistav.cz",
      description: "Kontaktujte SváMi Stav: telefon 774 242 502, e-mail info@svamistav.cz. Nezávazná poptávka rekonstrukce, stavby, odhadu či stěhování v Ostravě a okolí.",
      active: "kontakt",
      body,
      schema: [breadcrumbSchema(crumbs)],
    })
  );
}

// ---- Právní stránky ----
function pageLegal(path, title, description, html, crumbLabel) {
  const crumbs = [{ href: "/", label: "Úvod" }, { href: path, label: crumbLabel }];
  const body = `
<section class="page-hero">
  <div class="wrap">${breadcrumbs(crumbs)}<h1>${title}</h1></div>
</section>
<section class="section"><div class="wrap"><div class="prose">${html}</div></div></section>`;
  write(path, layout({ path, title, description, active: "", body, schema: [breadcrumbSchema(crumbs)] }));
}

// ---- Děkujeme ----
function pageThanks() {
  const body = `
<section class="notfound grid-bg">
  <div class="wrap wrap--narrow">
    <p class="eyebrow" style="justify-content:center">Poptávka odeslána</p>
    <h1>Děkujeme, <span class="accent">ozveme se</span></h1>
    <p class="lead" style="margin-inline:auto">Vaši poptávku jsme přijali a co nejdříve se vám ozveme. Pokud spěcháte, zavolejte nám na <a class="text-link" href="tel:${site.phoneLink}">${site.phoneDisplay}</a>.</p>
    <div class="btn-row" style="justify-content:center;margin-top:2rem"><a class="btn btn--gold" href="/">Zpět na úvod</a><a class="btn" href="/realizace/">Prohlédnout realizace</a></div>
  </div>
</section>`;
  write("/dekujeme/", layout({ path: "/dekujeme/", title: "Děkujeme za poptávku", description: "Poptávka byla odeslána. Ozveme se vám co nejdříve.", active: "", body, noindex: true }));
}

// ---- 404 ----
function page404() {
  const body = `
<section class="notfound grid-bg">
  <div class="wrap wrap--narrow">
    <p class="notfound__code" aria-hidden="true">404</p>
    <h1 style="font-size:var(--fs-h2)">Tahle stránka <span class="accent">neexistuje</span></h1>
    <p class="lead" style="margin-inline:auto">Možná byla přesunuta, nebo je v adrese překlep. Zkuste některý z odkazů níže.</p>
    <div class="btn-row" style="justify-content:center;margin-top:2rem">
      <a class="btn btn--gold" href="/">Úvodní stránka</a>
      <a class="btn" href="/sluzby/">Služby</a>
      <a class="btn" href="/kontakt/">Kontakt</a>
    </div>
  </div>
</section>`;
  write("/404.html", layout({ path: "/404.html", title: "Stránka nenalezena (404)", description: "Požadovaná stránka neexistuje.", active: "", body, noindex: true }));
}

// ---------------------------------------------------------------------------
// Sestavení
// ---------------------------------------------------------------------------
pageHome();
pageServices();
services.forEach(pageService);
pageProjects();
projects.forEach(pageProject);
pageAbout();
pageContact();
pageLegal(
  "/zasady-ochrany-osobnich-udaju/",
  "Zásady ochrany osobních údajů",
  "Jak SváMi Stav zpracovává osobní údaje z poptávkového formuláře a komunikace a jaká máte práva.",
  legalPrivacy(site),
  "Zásady ochrany osobních údajů"
);
pageLegal("/cookies/", "Cookies", "Jaké cookies a úložiště web svamistav.cz používá a jak změnit souhlas.", legalCookies(site), "Cookies");
pageThanks();
page404();

// Sitemap a robots
const today = new Date().toISOString().slice(0, 10);
writeFileSync(
  join(OUT, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pagesForSitemap.map((p) => `  <url><loc>${abs(p)}</loc><lastmod>${today}</lastmod></url>`).join("\n")}
</urlset>
`
);
writeFileSync(join(OUT, "robots.txt"), `User-agent: *\nAllow: /\nDisallow: /dekujeme/\n\nSitemap: ${site.url}/sitemap.xml\n`);

// CSS: fonty + základní styly do jednoho souboru (méně požadavků)
const css = readFileSync(join(OUT, "assets/css/fonts.css"), "utf8") + "\n" + readFileSync(join(OUT, "assets/css/base.css"), "utf8");
writeFileSync(join(OUT, "assets/css/style.css"), "/* Vygenerováno z fonts.css + base.css – upravujte base.css a spusťte node generator/build.mjs */\n" + css);

console.log(`Hotovo: ${pagesForSitemap.length} stránek v sitemapě + 404 + děkovací stránka → ${OUT}`);
