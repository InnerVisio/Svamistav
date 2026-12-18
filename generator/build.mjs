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
  ne: '<path d="M7 17 17 7M8 7h9v9"/>',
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

/** Tlačítko ve tvaru pilulky se šipkou v kroužku */
function btn(label, href, { gold = false, sm = false, plain = false, ext = false, ico = "ne", cls = "" } = {}) {
  const classes = ["btn", gold && "btn--gold", sm && "btn--sm", plain && "btn--plain", cls].filter(Boolean).join(" ");
  const attrs = ext ? ' rel="noopener" target="_blank"' : "";
  return `<a class="${classes}" href="${href}"${attrs}>${plain && ico !== "ne" ? icon(ico) : ""}<span>${label}</span>${plain ? "" : `<span class="btn__ico">${icon(ico)}</span>`}</a>`;
}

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
<div class="progress" aria-hidden="true"></div>
<div class="ambient" aria-hidden="true"><span></span><span></span><span></span></div>
<header class="site-header">
  <div class="wrap site-header__inner">
    <a class="logo" href="/" aria-label="${site.name}, úvodní stránka">
      <img src="/assets/img/logo.svg" width="210" height="34" alt="${site.name}">
    </a>
    <nav class="nav" aria-label="Hlavní navigace"><ul>${links}</ul></nav>
    <div class="header-cta">
      <a class="header-phone" href="tel:${site.phoneLink}">${site.phoneDisplay}</a>
      ${btn("Nezávazná poptávka", FORM, { gold: true, sm: true })}
    </div>
    <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="mobile-nav" aria-label="Otevřít menu"><span></span></button>
  </div>
</header>
<div class="mobile-nav" id="mobile-nav">
  <nav aria-label="Mobilní navigace"><ul>${mobileLinks}</ul></nav>
  <div class="mobile-nav__contact">
    ${btn("Nezávazná poptávka", FORM, { gold: true, cls: "btn--block" })}
    ${btn(site.phoneDisplay, `tel:${site.phoneLink}`, { plain: true, ico: "phone", cls: "btn--block" })}
    ${btn(site.email, `mailto:${site.email}`, { plain: true, ico: "mail", cls: "btn--block" })}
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
  <span class="orb" aria-hidden="true"></span>
  <div class="wrap">
    <div class="footer-cta">
      <p class="grad">Plánujete rekonstrukci nebo stavbu?</p>
      <div class="btn-row">
        ${btn("Nezávazná poptávka", FORM, { gold: true })}
        ${btn(site.phoneDisplay, `tel:${site.phoneLink}`, { plain: true, ico: "phone" })}
      </div>
    </div>
    <div class="footer-grid">
      <div class="footer-brand">
        <a class="logo" href="/" aria-label="${site.name}, úvodní stránka"><img src="/assets/img/logo.svg" width="210" height="34" alt="${site.name}" loading="lazy"></a>
        <p>Stavební partner z Ostravy. Rekonstrukce, stavby a služby kolem nemovitostí v Moravskoslezském kraji, ve spojení s realitní kanceláří ${site.realityName}.</p>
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
    <div class="footer-bottom">
      <p class="mb-0">© <span data-year>${new Date().getFullYear()}</span> ${site.name}${company ? ` · ${esc(company)}` : ""}<!-- TODO: název firmy a IČO --></p>
      <ul class="footer-links">
        <li><a href="/zasady-ochrany-osobnich-udaju/">Zásady ochrany osobních údajů</a></li>
        <li><a href="/cookies/">Cookies</a></li>
        <li><button type="button" data-open-cookies>Nastavení cookies</button></li>
      </ul>
    </div>
  </div>
</footer>
<nav class="mobile-bar" aria-label="Rychlý kontakt">
  <a class="btn btn--plain" href="tel:${site.phoneLink}">${icon("phone")} Zavolat</a>
  <a class="btn btn--gold btn--plain" href="${FORM}">Poptávka</a>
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
    description: "Stavební partner z Ostravy: rekonstrukce, stavby, cenové odhady, stěhování, přímý odkup nemovitostí a grafické návrhy.",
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
<link rel="preload" href="/assets/fonts/geist-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/geist-latin-ext.woff2" as="font" type="font/woff2" crossorigin>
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

/** Česká typografie: jednopísmenné předložky a spojky nezůstanou na konci řádku. */
function nbsp(html) {
  return html.replace(/(<script[\s\S]*?<\/script>|<[^>]+>)|([^<]+)/g, (m, tag, text) =>
    tag ? tag : text.replace(/(^|[\s(])([kKsSvVzZoOuUaAiI]) /g, "$1$2\u00a0")
  );
}

function write(path, html) {
  html = nbsp(html);
  const file = path.endsWith(".html") ? join(OUT, path) : join(OUT, path, "index.html");
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
}

// ---------------------------------------------------------------------------
// Sdílené sekce
// Pravidla vzhledu: DESIGN.md (bez kurzív, pohyb s ohledem na prefers-reduced-motion).
// ---------------------------------------------------------------------------
function breadcrumbs(crumbs) {
  return `<nav class="breadcrumbs" aria-label="Drobečková navigace"><ol>${crumbs
    .map((c, i) => (i === crumbs.length - 1 ? `<li aria-current="page">${c.label}</li>` : `<li><a href="${c.href}">${c.label}</a></li>`))
    .join("")}</ol></nav>`;
}

/** Rozdělí text na slova; jednopísmenná slova drží s následujícím (česká typografie). */
function tokens(text) {
  const parts = text.split(/\s+/);
  const out = [];
  for (let i = 0; i < parts.length; i++) {
    if (/^[\p{L}]$/u.test(parts[i]) && i < parts.length - 1) {
      parts[i + 1] = `${parts[i]}\u00a0${parts[i + 1]}`;
      continue;
    }
    out.push(parts[i]);
  }
  return out;
}
const words = (text) => tokens(text).map((w, i) => `<span class="w" style="--i:${i}">${w}</span>`).join(" ");

const kicker = (text) => `<p class="kicker">${text}</p>`;
const reveal = (i = 0, kind = "") => ` data-reveal${kind ? `="${kind}"` : ""} style="--i:${i}"`;

function serviceBento() {
  const cards = services.map((s, i) => {
    const num = String(i + 1).padStart(2, "0");
    const top = `<div class="card__top"><span class="card__num">${num}</span><span class="card__go">${icon("ne")}</span></div>`;
    if (i === 0 && s.image) {
      return `
  <a class="card card--photo" href="/sluzby/${s.slug}/"${reveal(0)}>
    <div class="card__img">${img(s.image, { alt: "", sizes: "(min-width: 1080px) 640px, 100vw" })}</div>
    ${top}
    <h3>${s.name}</h3>
    <p>${s.short}</p>
    <ul class="chips">${s.includes.slice(0, 4).map(([t]) => `<li>${t}</li>`).join("")}</ul>
  </a>`;
    }
    return `
  <a class="card" href="/sluzby/${s.slug}/"${reveal(i % 3)}>
    ${top}
    <div class="card__body">
      <span class="card__icon">${icon(s.icon)}</span>
      <h3>${s.name}</h3>
      <p>${s.short}</p>
    </div>
  </a>`;
  });
  cards.push(`
  <div class="card card--cta"${reveal(1)}>
    <div>
      <h3>Nevíte, kterou službu potřebujete?</h3>
      <p>Popište nám situaci. Poradíme, co dává smysl, a domluvíme nezávaznou prohlídku.</p>
    </div>
    <div class="btn-row">
      ${btn("Nezávazná poptávka", "#poptavka", { gold: true, sm: true })}
      ${btn(site.phoneDisplay, `tel:${site.phoneLink}`, { plain: true, sm: true, ico: "phone" })}
    </div>
  </div>`);
  return `<div class="bento">${cards.join("")}</div>`;
}

function projectGrid(list = projects) {
  return `<div class="projects">${list
    .map(
      (p, i) => `
  <a class="project" href="/realizace/${p.slug}/"${reveal(i)}>
    <div class="media">${img(p.cover, { alt: `${p.name}, hotová rekonstrukce`, sizes: "(min-width: 760px) 50vw, 100vw" })}${p.before ? '<span class="media__tag">Před a po</span>' : ""}</div>
    <h3>${p.name}</h3>
    <p>${p.type} · ${p.location}</p>
  </a>`
    )
    .join("")}
</div>`;
}

function stepsSection() {
  return `
<section class="section" aria-labelledby="postup-title">
  <span class="orb" style="left:-260px;top:10%" aria-hidden="true"></span>
  <div class="wrap">
    <div class="section-head section-head--center"${reveal()}>
      ${kicker("Postup")}
      <h2 id="postup-title" class="grad">Jak to probíhá</h2>
      <p>Od prvního telefonátu po předání víte, co se děje, kdo za co odpovídá a kolik to bude stát.</p>
    </div>
    <div class="timeline" data-timeline>
      <span class="timeline__fill" aria-hidden="true"></span>
      <ol>${steps.map(([t, d], i) => `<li><span class="timeline__num" aria-hidden="true">${String(i + 1).padStart(2, "0")}</span><div><h3>${t}</h3><p>${d}</p></div></li>`).join("")}</ol>
    </div>
  </div>
</section>`;
}

function faqSection(faq, id, intro) {
  return `
<section class="section" aria-labelledby="${id}">
  <div class="wrap split">
    <div${reveal()}>
      ${kicker("FAQ")}
      <h2 id="${id}" class="grad">Časté otázky</h2>
      <p class="muted">${intro}</p>
    </div>
    <div class="faq">${faq.map(([q, a], i) => `<details${reveal(i)}><summary>${q}</summary><div class="faq__answer"><p>${a}</p></div></details>`).join("")}</div>
  </div>
</section>`;
}

function leadForm({ preselect = "", heading = "Nezávazná poptávka", level = "h2" } = {}) {
  const options = formServices
    .map((o) => `<option value="${o.value}"${o.value === preselect ? " selected" : ""}>${o.label}</option>`)
    .join("");
  return `
<div class="form-card" id="poptavka">
  <${level}>${heading}</${level}>
  <p>Vyplňte pár údajů a ozveme se vám. Spěcháte? Volejte <a class="text-link" href="tel:${site.phoneLink}">${site.phoneDisplay}</a>.</p>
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
      <textarea id="f-zprava" name="zprava" rows="4" placeholder="Co plánujete, jak velký je prostor, kdy byste chtěli začít"></textarea>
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
    <button class="btn btn--gold btn--block" type="submit"><span>Odeslat poptávku</span><span class="btn__ico">${icon("ne")}</span></button>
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
      ? `<li><span><span class="contact-list__icon">${icon("pin")}</span><span><small>Adresa</small><strong>${esc(addressLine())}</strong></span></span></li>`
      : `<!-- TODO: adresa (generator/content.mjs → site.address) -->
  <li><span><span class="contact-list__icon">${icon("pin")}</span><span><small>Působíme</small><strong>${site.areaServed}</strong></span></span></li>`
  }
</ul>
${
  site.contactPerson.name
    ? `<p class="muted">Kontaktní osoba: <strong>${esc(site.contactPerson.name)}</strong>${site.contactPerson.role ? `, ${esc(site.contactPerson.role)}` : ""}</p>`
    : "<!-- TODO: kontaktní osoba (jméno, fotka), volitelné -->"
}`;
}

function contactSection({ preselect = "", title = "Napište nám, nebo zavolejte", id = "kontakt" } = {}) {
  return `
<section class="section" id="${id}" aria-labelledby="${id}-title">
  <span class="orb" style="right:-200px;top:20%" aria-hidden="true"></span>
  <div class="wrap contact">
    <div${reveal()}>
      ${kicker("Kontakt")}
      <h2 id="${id}-title" class="grad">${title}</h2>
      <p class="lead">Popište, co plánujete. Prohlídku i cenovou nabídku domluvíme nezávazně.</p>
      ${contactList()}
    </div>
    <div${reveal(1, "scale")}>${leadForm({ preselect, level: "h3" })}</div>
  </div>
</section>`;
}

function realitySection() {
  return `
<section class="section" aria-labelledby="reality-title">
  <div class="wrap">
    <div class="panel reality"${reveal(0, "scale")}>
      <span class="orb" aria-hidden="true"></span>
      <div>
        ${kicker("Naše realitní kancelář")}
        <h2 id="reality-title" class="grad">${site.realityName}</h2>
        <p class="lead">Součástí SváMi Stavu je také realitní kancelář ${site.realityName}. Pomůžeme s odhadem ceny, koupí nebo prodejem, rekonstrukcí i stěhováním.</p>
        <ul class="checks mt-2">
          <li>Odhad ceny nemovitosti i nákladů na rekonstrukci</li>
          <li>Prodej, pronájem nebo přímý odkup nemovitosti</li>
          <li>Rekonstrukce před prodejem</li>
          <li>Jeden partner místo několika firem</li>
        </ul>
        <div class="btn-row mt-2">${btn(`Web ${site.realityName}`, site.realityUrl, { ext: true })}</div>
      </div>
      <div>
        <!-- TODO: ověřit, zda jsou nabídky stále aktuální -->
        <div class="estates">${estates
          .map((e, i) => `<figure class="estate"${reveal(i)}>${img(e.image, { alt: `${e.title}, ${e.place}`, sizes: "(min-width: 960px) 300px, 50vw", max: 640 })}<figcaption><strong>${e.title}</strong><span>${e.place}</span></figcaption></figure>`)
          .join("")}</div>
      </div>
    </div>
  </div>
</section>`;
}

function beforeAfter(p, { eager = false, wide = false, sizes = "(min-width: 960px) 60vw, 100vw" } = {}) {
  return `
<div class="ba${wide ? " ba--wide" : ""}" style="--pos:50%">
  ${img(p.before, { alt: `${p.name}, stav během rekonstrukce`, sizes, eager })}
  ${img(p.after, { alt: `${p.name}, stav po rekonstrukci`, sizes, cls: "ba__after", eager })}
  <span class="ba__label ba__label--before" aria-hidden="true">Před</span>
  <span class="ba__label ba__label--after" aria-hidden="true">Po</span>
  <input class="ba__range" type="range" min="0" max="100" value="50" aria-label="Porovnání před a po rekonstrukci, posuňte jezdec">
  <span class="ba__handle" aria-hidden="true"></span>
</div>`;
}

function pageHero({ crumbs, title, lead = "", kick = "", side = "", extra = "" }) {
  return `
<section class="page-hero">
  <div class="wrap">
    <div class="page-hero__frame${side ? " page-hero__frame--media" : ""}">
      <span class="orb" aria-hidden="true"></span>
      <div>
        ${breadcrumbs(crumbs)}
        ${kick ? kicker(kick) : ""}
        <h1 class="grad words">${words(title)}</h1>
        ${lead ? `<p class="lead">${lead}</p>` : ""}
        ${extra}
      </div>
      ${side}
    </div>
  </div>
</section>`;
}
const art = (ic) => `<div class="page-hero__art" aria-hidden="true"><div class="art"><span class="art__core">${icon(ic)}</span></div></div>`;

// ---------------------------------------------------------------------------
// STRÁNKY
// ---------------------------------------------------------------------------

// ---- Úvod ----
function pageHome() {
  const havirov = projects.find((p) => p.before);
  const orlova = projects.find((p) => !p.before);
  const statement = `${site.name} je stavební partner z Ostravy. Rekonstruujeme byty a domy, stavíme a díky naší realitní kanceláři víme, které úpravy nemovitosti opravdu přidají hodnotu.`;
  const brand = new Set(["SváMi", "Stav"]);
  const rot = ["rekonstrukci bytu", "stavbu domu", "odhad ceny", "stěhování", "prodej nemovitosti", "návrh interiéru"];
  const tileCls = ["tile--gold", "", "tile--light"];
  const body = `
<section class="hero" aria-labelledby="hero-title">
  <div class="wrap">
    <div class="hero__frame">
      <div class="hero__bg">${img("havirov-po-kuchyne", { alt: "", sizes: "(min-width: 1280px) 1280px, 100vw", eager: true })}</div>
      <a class="hero__badge" href="/realizace/${havirov.slug}/" data-hero style="--d:1.1s">${img(havirov.before, { alt: "", sizes: "44px", max: 480 })}<span><small>Realizace před a po</small>${havirov.name}</span></a>
      <div class="hero__content">
        <div data-hero style="--d:.05s">${kicker(site.tagline)}</div>
        <h1 id="hero-title" class="grad words">${words("Rekonstrukce a stavby v Ostravě a okolí")}</h1>
        <p class="lead" data-hero style="--d:.55s">Rekonstruujeme byty a domy, stavíme a pomáháme s tím, co k nemovitosti patří: cenový odhad, návrh, stěhování nebo prodej přes naši realitní kancelář ${site.realityName}.</p>
        <div class="btn-row" data-hero style="--d:.7s">
          ${btn("Nezávazná poptávka", "#poptavka", { gold: true })}
          ${btn(site.phoneDisplay, `tel:${site.phoneLink}`, { plain: true, ico: "phone" })}
        </div>
        <div class="hero__tiles" data-hero style="--d:.85s">
          ${site.stats.map((s, i) => `<div class="tile ${tileCls[i] || ""}"><strong><span data-count="${s.value}">${s.value}</span>${s.suffix}</strong><span>${s.label}</span></div>`).join("")}
        </div>
      </div>
    </div>
  </div>
</section>

<div class="section--tight" aria-hidden="true">
  <div class="marquee"><div class="marquee__track">${[0, 1].map(() => `<ul>${services.map((s) => `<li>${s.name}</li>`).join("")}</ul>`).join("")}</div></div>
</div>

<section class="section" aria-label="Kdo jsme">
  <div class="wrap">
    <p class="sr-only">${statement}</p>
    <p class="statement" data-statement aria-hidden="true">${tokens(statement).map((w) => `<span class="s${brand.has(w.replace(/[.,]/g, "")) ? " s--brand" : ""}">${w}</span>`).join(" ")}</p>
  </div>
</section>

<section class="section" id="sluzby" aria-labelledby="sluzby-title">
  <span class="orb" style="right:-300px;top:-100px" aria-hidden="true"></span>
  <div class="wrap">
    <div class="section-head"${reveal()}>
      <div>${kicker("Služby")}<h2 id="sluzby-title" class="grad">Co pro vás uděláme</h2></div>
      <p>Každá služba má vlastní stránku s rozsahem prací, tím, co ovlivňuje cenu, a odpověďmi na časté otázky.</p>
    </div>
    ${serviceBento()}
  </div>
</section>

<section class="section section--tight" aria-label="S čím pomůžeme">
  <p class="sr-only">Postaráme se o ${rot.join(", ")}.</p>
  <div class="wrap rotator" data-rotator aria-hidden="true">
    <p class="rotator__lead grad"${reveal()}>Postaráme se o</p>
    <ul class="rotator__list"${reveal(1)}>${rot.map((r, i) => `<li${i === 0 ? ' class="is-active"' : ""}>${r}</li>`).join("")}</ul>
  </div>
</section>

<section class="section" id="portfolio" aria-labelledby="realizace-title">
  <div class="wrap">
    <div class="section-head"${reveal()}>
      <div>${kicker("Realizace")}<h2 id="realizace-title" class="grad">Hotová práce</h2></div>
      <p>Posuňte jezdcem a porovnejte byt v Havířově během rekonstrukce a po dokončení.</p>
    </div>
    <div class="showcase">
      <div${reveal(0, "scale")}>${beforeAfter(havirov)}</div>
      <div${reveal(1)}>
        <h3>${havirov.name}</h3>
        <p class="showcase__sub">${havirov.type} z rozestavěného stavu do hotového bydlení.</p>
        <div class="showcase__tiles">
          <div class="tile tile--gold"><strong>${havirov.disposition}</strong><span>dispozice</span></div>
          <div class="tile"><strong>${havirov.gallery.length}</strong><span>fotografií v galerii</span></div>
          <div class="tile tile--light"><strong>Před a po</strong><span>porovnání</span></div>
        </div>
        ${btn("Detail realizace", `/realizace/${havirov.slug}/`, { sm: true })}
      </div>
    </div>
    ${
      orlova
        ? `<div class="showcase showcase--rev">
      <a class="media media--43" href="/realizace/${orlova.slug}/"${reveal(0, "scale")}>${img(orlova.cover, { alt: `${orlova.name}, hotová kuchyně`, sizes: "(min-width: 960px) 55vw, 100vw" })}</a>
      <div${reveal(1)}>
        <h3>${orlova.name}</h3>
        <p class="showcase__sub">${orlova.type}, ${orlova.location}.</p>
        <div class="showcase__tiles">
          <div class="tile tile--gold"><strong>${orlova.disposition}</strong><span>dispozice</span></div>
          <div class="tile"><strong>${orlova.location}</strong><span>lokalita</span></div>
        </div>
        ${btn("Detail realizace", `/realizace/${orlova.slug}/`, { sm: true })}
      </div>
    </div>`
        : ""
    }
    <div class="btn-row mt-3" style="justify-content:center">${btn("Všechny realizace", "/realizace/")}</div>
  </div>
</section>

${stepsSection()}
${realitySection()}

<!--
  TODO: Reference a recenze klientů.
  Sekce zatím chybí, dokud nebudou k dispozici skutečné recenze (se souhlasem
  klientů). Doplňte je do generator/build.mjs (funkce pageHome). Recenze si nevymýšlejte.
-->

${faqSection(homeFaq, "faq-title", `Nenašli jste odpověď? Zavolejte na <a class="text-link" href="tel:${site.phoneLink}">${site.phoneDisplay}</a>.`)}
${contactSection({})}`;
  write(
    "/",
    layout({
      path: "/",
      title: "SváMi Stav: rekonstrukce a stavby v Ostravě a okolí",
      description:
        "Stavební partner z Ostravy: rekonstrukce bytů a domů, stavby, cenové odhady, stěhování, přímý odkup nemovitostí a vizualizace. 50+ hotových zakázek. Nezávazná poptávka.",
      active: "home",
      body,
      schema: [faqSchema(homeFaq)],
    })
  );
}

// ---- Přehled služeb ----
function pageServices() {
  const crumbs = [{ href: "/", label: "Úvod" }, { href: "/sluzby/", label: "Služby" }];
  const body = `
${pageHero({ crumbs, title: "Služby", kick: site.areaServed, lead: "Rekonstrukce, stavby a to, co s nemovitostí souvisí. Vyberte službu a podívejte se, co přesně zahrnuje.", side: art("hammer") })}
<section class="section" aria-labelledby="seznam-sluzeb"><div class="wrap"><h2 id="seznam-sluzeb" class="sr-only">Seznam služeb</h2>${serviceBento()}</div></section>
${stepsSection()}
${contactSection({})}`;
  write(
    "/sluzby/",
    layout({
      path: "/sluzby/",
      title: "Služby: rekonstrukce, stavby, odhady, stěhování a odkup",
      description:
        "Přehled služeb SváMi Stav: rekonstrukce, stavby, cenový odhad nemovitosti, stěhování, přímý odkup nemovitostí a grafické návrhy. Ostrava a Moravskoslezský kraj.",
      active: "sluzby",
      body,
      schema: [breadcrumbSchema(crumbs)],
    })
  );
}

// ---- Detail služby ----
function pageService(s) {
  const crumbs = [{ href: "/", label: "Úvod" }, { href: "/sluzby/", label: "Služby" }, { href: `/sluzby/${s.slug}/`, label: s.name }];
  const others = services.filter((o) => o.slug !== s.slug);
  const related = projects.length && (s.slug === "rekonstrukce" || s.slug === "graficke-navrhy");
  const side = s.image
    ? `<div class="page-hero__img">${img(s.image, { sizes: "(min-width: 960px) 45vw, 100vw", eager: true })}</div>`
    : art(s.icon);
  const body = `
${pageHero({
  crumbs,
  title: stripTags(s.h1),
  kick: site.areaServed,
  lead: s.intro,
  side,
  extra: `<div class="btn-row">${btn("Nezávazná poptávka", "#poptavka", { gold: true })}${btn(site.phoneDisplay, `tel:${site.phoneLink}`, { plain: true, ico: "phone" })}</div>`,
})}
${s.image ? "" : "<!-- TODO: vlastní fotka k této službě (generator/images.py, content.mjs → image) -->"}

<section class="section" aria-labelledby="co-zahrnuje">
  <div class="wrap">
    <div class="section-head"${reveal()}>
      <div>${kicker("Rozsah")}<h2 id="co-zahrnuje" class="grad">Co služba zahrnuje</h2></div>
      <p>${s.short}</p>
    </div>
    <div class="grid-3">
      ${s.includes.map(([t, d], i) => `<div class="card feature"${reveal(i % 3)}><span class="card__icon">${icon("check")}</span><h3>${t}</h3><p>${d}</p></div>`).join("")}
    </div>
  </div>
</section>

<section class="section section--tight" aria-label="Pro koho a cena">
  <div class="wrap duo">
    <div class="panel"${reveal(0)}>
      <h2 id="pro-koho" style="font-size:var(--fs-h3)">Pro koho</h2>
      <ul class="checks mt-2">${s.forWhom.map((f) => `<li>${f}</li>`).join("")}</ul>
    </div>
    <div class="panel"${reveal(1)}>
      <span class="orb" aria-hidden="true"></span>
      <h2 id="cena" style="font-size:var(--fs-h3)">${s.priceFactorsTitle || "Co ovlivňuje cenu"}</h2>
      <dl class="factors">${s.priceFactors.map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join("")}</dl>
      ${s.note ? `<p class="note small">${s.note}</p>` : ""}
    </div>
  </div>
</section>

${stepsSection()}

${
  related
    ? `<section class="section" aria-labelledby="ukazky"><div class="wrap">
  <div class="section-head"${reveal()}><div>${kicker("Realizace")}<h2 id="ukazky" class="grad">Ukázky práce</h2></div><p>Dokončené rekonstrukce s fotografiemi a popisem prací.</p></div>
  ${projectGrid()}
</div></section>`
    : ""
}

${faqSection(s.faq, "faq-sluzba", "Další otázky rádi zodpovíme po telefonu.")}
${contactSection({ preselect: s.slug, title: s.ctaTitle || `Poptejte ${s.nameAcc}` })}

<section class="section section--tight" aria-labelledby="dalsi-sluzby">
  <div class="wrap">
    <h2 id="dalsi-sluzby" style="font-size:var(--fs-h3)">Další služby</h2>
    <ul class="pills mt-2">${others.map((o) => `<li>${btn(o.name, `/sluzby/${o.slug}/`, { sm: true })}</li>`).join("")}</ul>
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
      ogImage: s.image || "og-image",
      schema: [
        breadcrumbSchema(crumbs),
        faqSchema(s.faq),
        { "@context": "https://schema.org", "@type": "Service", name: s.name, serviceType: s.name, description: s.metaDescription, provider: { "@id": site.url + "/#firma" }, areaServed: site.areaServed, url: abs(`/sluzby/${s.slug}/`) },
      ],
    })
  );
}

// ---- Realizace: přehled ----
function pageProjects() {
  const crumbs = [{ href: "/", label: "Úvod" }, { href: "/realizace/", label: "Realizace" }];
  const havirov = projects.find((p) => p.before);
  const body = `
${pageHero({ crumbs, title: "Realizace", kick: "Hotová práce", lead: "Výběr z dokončených zakázek. Každý projekt má vlastní stránku s fotografiemi a popisem prací." })}
<!-- TODO: doplnit další realizace (generator/content.mjs → projects) a fotky -->
<section class="section" aria-labelledby="prehled-realizaci"><div class="wrap">
  <h2 id="prehled-realizaci" class="sr-only">Přehled realizací</h2>
  ${projectGrid()}
</div></section>
${
  havirov
    ? `<section class="section section--tight" aria-labelledby="ba-title"><div class="wrap">
  <div class="section-head"${reveal()}><div>${kicker("Před a po")}<h2 id="ba-title" class="grad">${havirov.name}</h2></div><p>Posuňte jezdcem a porovnejte stav během rekonstrukce a po dokončení.</p></div>
  <div class="ba-wrap"${reveal(0, "scale")}>${beforeAfter(havirov, { wide: true, sizes: "(min-width: 1100px) 1060px, 100vw" })}</div>
</div></section>`
    : ""
}
${contactSection({ preselect: "rekonstrukce", title: "Chcete podobnou rekonstrukci?" })}`;
  write(
    "/realizace/",
    layout({
      path: "/realizace/",
      title: "Realizace: rekonstrukce bytů v Havířově a Orlové",
      description: "Ukázky realizací SváMi Stav: rekonstrukce bytu 3+kk v Havířově s porovnáním před a po a rekonstrukce bytu 1+kk v Orlové.",
      active: "realizace",
      body,
      schema: [breadcrumbSchema(crumbs)],
    })
  );
}

// ---- Realizace: detail ----
function pageProject(p) {
  const crumbs = [{ href: "/", label: "Úvod" }, { href: "/realizace/", label: "Realizace" }, { href: `/realizace/${p.slug}/`, label: p.name }];
  const fact = (label, value) =>
    value ? `<div><dt>${label}</dt><dd>${esc(value)}</dd></div>` : `<!-- TODO: ${label} (generator/content.mjs → projects) -->`;
  const others = projects.filter((o) => o.slug !== p.slug);
  const facts = `<dl class="facts">
      ${fact("Lokalita", p.location)}
      ${fact("Typ", `${p.type}, ${p.disposition}`)}
      ${fact("Rozsah prací", p.scope)}
      ${fact("Rok", p.year)}
    </dl>`;
  const body = `
${pageHero({ crumbs, title: p.name, kick: `${p.type} · ${p.location}`, lead: p.summary, extra: facts, side: `<div class="page-hero__img">${img(p.cover, { alt: `${p.name}, hotová rekonstrukce`, sizes: "(min-width: 960px) 45vw, 100vw", eager: true })}</div>` })}
${
  p.before
    ? `<section class="section" aria-labelledby="ba-title"><div class="wrap">
  <div class="section-head"${reveal()}><div>${kicker("Před a po")}<h2 id="ba-title" class="grad">Porovnání</h2></div><p>Posuňte jezdcem doleva a doprava. Na klávesnici použijte šipky. Úhel záběru se liší.</p></div>
  <div class="ba-wrap"${reveal(0, "scale")}>${beforeAfter(p, { wide: true, sizes: "(min-width: 1100px) 1060px, 100vw" })}</div>
</div></section>`
    : ""
}
<section class="section section--tight" aria-labelledby="foto-title">
  <div class="wrap">
    <h2 id="foto-title" class="grad"${reveal()}>Fotografie</h2>
    <!-- TODO: doplnit více fotografií z realizace (ideálně stejné záběry před/po) -->
    <div class="gallery mt-2">
      ${p.gallery
        .map((g, i) => {
          const m = IMG[g];
          return `<button class="gallery__item" type="button" data-lightbox="${imgUrl(g)}" aria-label="Zvětšit fotografii: ${esc(m.alt)}"${reveal(i % 3)}>${img(g, { sizes: i === 0 ? "(min-width: 900px) 66vw, 100vw" : "(min-width: 900px) 33vw, 50vw", max: i === 0 ? 1440 : 960 })}${(p.beforeImages || []).includes(g) ? "<figcaption>Před</figcaption>" : ""}</button>`;
        })
        .join("")}
    </div>
  </div>
</section>
${
  others.length
    ? `<section class="section section--tight" aria-labelledby="dalsi-title"><div class="wrap"><h2 id="dalsi-title" class="grad">Další realizace</h2><div class="mt-2">${projectGrid(others)}</div></div></section>`
    : ""
}
${contactSection({ preselect: "rekonstrukce", title: "Chcete podobnou rekonstrukci?" })}`;
  write(
    `/realizace/${p.slug}/`,
    layout({
      path: `/realizace/${p.slug}/`,
      title: `${p.name}: ${p.type.toLowerCase()}`,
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
  const tileCls = ["tile--gold", "", "tile--light"];
  const body = `
${pageHero({ crumbs, title: "Stavební firma z Ostravy, která zná realitní trh", kick: "O nás", lead: "SváMi Stav propojuje řemeslo se zkušenostmi z realit. Za námi je více než 5 let v oboru a přes 50 dokončených zakázek.", side: art("house") })}

<section class="section" aria-labelledby="pribeh">
  <div class="wrap split">
    <div${reveal()}>${kicker("Kdo jsme")}<h2 id="pribeh" class="grad">Stavba a reality v jedné firmě</h2></div>
    <div${reveal(1)}>
      <!-- TODO: doplnit skutečný příběh firmy (kdy a jak vznikla, kdo za ní stojí). Text níže vychází jen z ověřených údajů. -->
      <p class="lead">Majitelé nemovitostí často řeší víc věcí najednou: kolik byt stojí, co se vyplatí opravit, kdo to udělá a jak se pak přestěhovat. Proto jsme stavbu a reality spojili.</p>
      <p class="muted">SváMi Stav zajišťuje rekonstrukce, stavby a navazující služby. Realitní kancelář ${site.realityName} se stará o odhady, prodej, pronájem a výkup nemovitostí. Stavební tým tak ví, co nemovitosti přidá hodnotu, a makléři vědí, kolik úpravy stojí a jak dlouho trvají.</p>
      <p class="muted">Máme vlastní tým pro grafické návrhy a vizualizace a spolupracujeme s více než deseti stálými partnery z řad řemeslníků a dodavatelů.</p>
      <div class="hero__tiles" style="max-width:none">
        ${site.stats.map((s, i) => `<div class="tile ${tileCls[i] || ""}"><strong><span data-count="${s.value}">${s.value}</span>${s.suffix}</strong><span>${s.label}</span></div>`).join("")}
      </div>
    </div>
  </div>
</section>

<section class="section" aria-labelledby="jak-pracujeme">
  <span class="orb" style="left:-260px;top:0" aria-hidden="true"></span>
  <div class="wrap">
    <div class="section-head"${reveal()}>
      <div>${kicker("Přístup")}<h2 id="jak-pracujeme" class="grad">Jak pracujeme</h2></div>
      <p>Chceme, aby spolupráce byla přehledná od prvního telefonátu až po předání.</p>
    </div>
    <div class="grid-3">
      ${[
        ["phone", "Jedna kontaktní osoba", "Nemusíte obvolávat řemeslníky. Víte, komu zavolat, a máte přehled o průběhu."],
        ["chart", "Nabídka předem", "Před zahájením prací dostanete cenovou nabídku a harmonogram."],
        ["pen", "Vizualizace před stavbou", "Rozhodujete se podle obrázků, ne podle odhadu."],
        ["key", "Stavba i reality", "Poradíme, které úpravy se vyplatí, a pomůžeme s prodejem, koupí i stěhováním."],
        ["check", "Domluvené termíny", "Termíny a rozsah prací máte předem na papíře."],
        ["pin", "Místní znalost", "Pracujeme v Ostravě a okolí a známe místní trh i dodavatele."],
      ]
        .map(([ic, t, d], i) => `<div class="card feature"${reveal(i % 3)}><span class="card__icon">${icon(ic)}</span><h3>${t}</h3><p>${d}</p></div>`)
        .join("")}
    </div>
  </div>
</section>

<section class="section section--tight" aria-labelledby="oblast">
  <div class="wrap">
    <div class="panel"${reveal(0, "scale")}>
      <span class="orb" aria-hidden="true"></span>
      ${kicker("Oblast působení")}
      <h2 id="oblast" class="grad">Ostrava a Moravskoslezský kraj</h2>
      <p class="lead">Realizovali jsme například zakázky v Havířově a Orlové. Nevidíte svou obec? Napište nám, rádi se domluvíme.</p>
      <!-- TODO: případně doplnit seznam obcí podle skutečné oblasti působení -->
    </div>
  </div>
</section>
${realitySection()}
${contactSection({})}`;
  write(
    "/o-nas/",
    layout({
      path: "/o-nas/",
      title: "O nás: stavební partner z Ostravy propojený s realitami",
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
${pageHero({ crumbs, title: "Kontakt", kick: "Ozvěte se", lead: "Zavolejte, napište e-mail nebo vyplňte formulář. Prohlídku i cenovou nabídku domluvíme nezávazně.", side: art("phone") })}
<section class="section" aria-label="Kontaktní údaje a formulář">
  <div class="wrap contact">
    <div${reveal()}>
      <h2 class="grad" style="font-size:var(--fs-h3)">Kontaktní údaje</h2>
      ${contactList()}
      ${site.companyName || site.ico ? `<p class="muted small">${esc(site.companyName)}${site.ico ? `<br>IČO: ${esc(site.ico)}` : ""}</p>` : "<!-- TODO: název firmy a IČO -->"}
      <p class="muted small">Realitní služby zajišťuje <a class="text-link" href="${site.realityUrl}" rel="noopener" target="_blank">${site.realityName}</a>.</p>
    </div>
    <div${reveal(1, "scale")}>${leadForm({})}</div>
  </div>
</section>
<section class="section section--tight" aria-labelledby="mapa-title">
  <div class="wrap">
    <h2 id="mapa-title" class="grad" style="font-size:var(--fs-h3)">Mapa</h2>
    <!-- TODO: po doplnění adresy v generator/content.mjs se mapa zaměří na ni -->
    <div class="map mt-2" data-map="${esc(mapSrc)}" data-map-title="Mapa: ${esc(hasAddress() ? addressLine() : site.areaServed)}">
      <div class="map__placeholder">
        <span class="card__icon">${icon("pin")}</span>
        <p>Mapa se načítá ze služby Google Maps, která může ukládat cookies. Zobrazíme ji až s vaším souhlasem.</p>
        <p><button class="btn btn--gold btn--sm btn--plain" type="button" data-map-consent>Zobrazit mapu</button></p>
      </div>
    </div>
  </div>
</section>`;
  write(
    "/kontakt/",
    layout({
      path: "/kontakt/",
      title: "Kontakt: telefon 774 242 502, info@svamistav.cz",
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
${pageHero({ crumbs, title })}
<section class="section section--tight"><div class="wrap"><div class="prose">${html}</div></div></section>`;
  write(path, layout({ path, title, description, active: "", body, schema: [breadcrumbSchema(crumbs)] }));
}

// ---- Děkujeme ----
function pageThanks() {
  const body = `
<section class="notice">
  <div class="wrap">
    <div class="page-hero__frame">
      <span class="orb" aria-hidden="true"></span>
      <div class="art" style="margin:0 auto 2rem;width:220px;height:220px" aria-hidden="true"><span class="art__core" style="width:110px;height:110px">${icon("check")}</span></div>
      <h1 class="grad words">${words("Děkujeme, poptávku jsme přijali")}</h1>
      <p class="lead">Ozveme se vám co nejdříve. Pokud spěcháte, zavolejte nám na <a class="text-link" href="tel:${site.phoneLink}">${site.phoneDisplay}</a>.</p>
      <div class="btn-row mt-2">${btn("Zpět na úvod", "/", { gold: true })}${btn("Prohlédnout realizace", "/realizace/")}</div>
    </div>
  </div>
</section>`;
  write("/dekujeme/", layout({ path: "/dekujeme/", title: "Děkujeme za poptávku", description: "Poptávka byla odeslána. Ozveme se vám co nejdříve.", active: "", body, noindex: true }));
}

// ---- 404 ----
function page404() {
  const body = `
<section class="notice">
  <div class="wrap">
    <div class="page-hero__frame">
      <span class="orb" aria-hidden="true"></span>
      <p class="notice__code grad" aria-hidden="true">404</p>
      <h1 style="font-size:var(--fs-h2)">Tahle stránka neexistuje</h1>
      <p class="lead">Možná byla přesunuta, nebo je v adrese překlep.</p>
      <ul class="pills mt-2">
        <li>${btn("Úvodní stránka", "/", { gold: true, sm: true })}</li>
        <li>${btn("Služby", "/sluzby/", { sm: true })}</li>
        <li>${btn("Realizace", "/realizace/", { sm: true })}</li>
        <li>${btn("Kontakt", "/kontakt/", { sm: true })}</li>
      </ul>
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
services.forEach((s) => pageService(s));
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
