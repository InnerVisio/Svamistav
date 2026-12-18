// ============================================================================
// NÁVRHY PRÁVNÍCH TEXTŮ – před spuštěním webu je MUSÍ zkontrolovat právník.
// Údaje o správci (název, IČO, adresa) se berou z content.mjs.
// ============================================================================

const todo = (label) => `<strong>[DOPLNIT: ${label}]</strong><!-- TODO: ${label} -->`;

function controller(site) {
  const name = site.companyName || todo("přesný název firmy");
  const ico = site.ico || todo("IČO");
  const addr =
    site.address.street && site.address.city
      ? `${site.address.street}, ${site.address.zip} ${site.address.city}`
      : todo("adresa sídla");
  return { name, ico, addr };
}

export function legalPrivacy(site) {
  const c = controller(site);
  return `
<p class="legal-note"><strong>Návrh textu.</strong> Tyto zásady jsou pracovní návrh a před spuštěním webu je musí zkontrolovat a doplnit právník. Údaje v hranatých závorkách je nutné doplnit.</p>

<p>Ochrana vašich osobních údajů je pro nás důležitá. V těchto zásadách vysvětlujeme, jaké údaje zpracováváme, proč, jak dlouho a jaká máte práva. Řídíme se nařízením Evropského parlamentu a Rady (EU) 2016/679 (GDPR) a zákonem č. 110/2019 Sb., o zpracování osobních údajů.</p>

<h2>1. Kdo je správcem osobních údajů</h2>
<p>Správcem je ${c.name}, IČO ${c.ico}, se sídlem ${c.addr} (dále jen „SváMi Stav“ nebo „my“).</p>
<p>Kontakt pro otázky ochrany osobních údajů: e-mail <a href="mailto:${site.email}">${site.email}</a>, telefon <a href="tel:${site.phoneLink}">${site.phoneDisplay}</a>.</p>

<h2>2. Jaké údaje zpracováváme</h2>
<ul>
  <li><strong>Údaje z poptávkového formuláře:</strong> jméno a příjmení, telefon, e-mail, vybraná služba, lokalita a text vaší zprávy.</li>
  <li><strong>Údaje z komunikace:</strong> obsah e-mailů, telefonátů a zpráv, které si s námi vyměníte.</li>
  <li><strong>Údaje ze smluvního vztahu:</strong> pokud s námi uzavřete smlouvu, také fakturační údaje a údaje o nemovitosti a zakázce.</li>
  <li><strong>Technické údaje:</strong> údaje o vašem zařízení a chování na webu, ale jen pokud k tomu udělíte souhlas v cookie liště (viz <a href="/cookies/">Cookies</a>).</li>
</ul>

<h2>3. Proč údaje zpracováváme a na jakém právním základě</h2>
<table>
  <thead><tr><th>Účel</th><th>Právní základ</th><th>Doba uložení</th></tr></thead>
  <tbody>
    <tr><td>Vyřízení poptávky, příprava nabídky a komunikace s vámi</td><td>Opatření přijatá před uzavřením smlouvy na vaši žádost (čl. 6 odst. 1 písm. b) GDPR)</td><td>Po dobu jednání a ${todo("např. 12 měsíců")} po jeho skončení, pokud smlouva nevznikne</td></tr>
    <tr><td>Plnění uzavřené smlouvy (realizace zakázky)</td><td>Plnění smlouvy (čl. 6 odst. 1 písm. b) GDPR)</td><td>Po dobu trvání smlouvy a promlčecí lhůty nároků</td></tr>
    <tr><td>Vedení účetnictví a daňové evidence</td><td>Plnění právní povinnosti (čl. 6 odst. 1 písm. c) GDPR)</td><td>Po dobu stanovenou zákonem (zpravidla 10 let)</td></tr>
    <tr><td>Ochrana našich právních nároků</td><td>Oprávněný zájem (čl. 6 odst. 1 písm. f) GDPR)</td><td>Po dobu promlčecí lhůty</td></tr>
    <tr><td>Měření návštěvnosti a marketing na webu</td><td>Váš souhlas (čl. 6 odst. 1 písm. a) GDPR)</td><td>Do odvolání souhlasu, nejdéle po dobu uvedenou v <a href="/cookies/">zásadách cookies</a></td></tr>
  </tbody>
</table>
<p>Zaškrtnutí políčka u formuláře slouží k potvrzení, že jste se se zásadami seznámili. ${todo("právník posoudí, zda souhlas ve formuláři ponechat, nebo nahradit informační větou, protože zpracování probíhá na základě přípravy smlouvy")}</p>

<h2>4. Komu údaje předáváme</h2>
<p>Vaše údaje neprodáváme. Předat je můžeme jen v nezbytném rozsahu:</p>
<ul>
  <li>poskytovateli webhostingu a e-mailových služeb ${todo("název poskytovatele hostingu")};</li>
  <li>poskytovateli služby pro odesílání formuláře, pokud je využíván ${todo("např. Formspree – pokud ano, uvést i předání do USA a záruky")};</li>
  <li>realitní kanceláři Reality SváMi s.r.o., pokud se vaše poptávka týká realitních služeb (odhad, prodej, výkup) ${todo("ověřit vztah a právní základ")};</li>
  <li>našim subdodavatelům, pokud je to nutné pro realizaci zakázky;</li>
  <li>účetním a daňovým poradcům a orgánům veřejné moci, pokud to vyžaduje zákon;</li>
  <li>poskytovatelům analytických a marketingových nástrojů (Google, Meta) – pouze s vaším souhlasem.</li>
</ul>
<p>Pokud dochází k předání údajů mimo Evropský hospodářský prostor (např. do USA), děje se tak jen na základě rozhodnutí Evropské komise o odpovídající ochraně nebo standardních smluvních doložek.</p>

<h2>5. Vaše práva</h2>
<p>Máte právo:</p>
<ul>
  <li>na přístup ke svým osobním údajům a na jejich kopii,</li>
  <li>na opravu nepřesných údajů,</li>
  <li>na výmaz („právo být zapomenut“), pokud pro zpracování nemáme jiný zákonný důvod,</li>
  <li>na omezení zpracování,</li>
  <li>na přenositelnost údajů,</li>
  <li>vznést námitku proti zpracování na základě oprávněného zájmu,</li>
  <li>kdykoli odvolat udělený souhlas – například v <button type="button" class="text-link" style="background:none;border:0;padding:0;cursor:pointer;font:inherit" data-open-cookies>nastavení cookies</button>, aniž by tím byla dotčena zákonnost předchozího zpracování,</li>
  <li>podat stížnost u dozorového úřadu – Úřadu pro ochranu osobních údajů, Pplk. Sochora 27, 170 00 Praha 7, <a href="https://uoou.gov.cz/" rel="noopener" target="_blank">www.uoou.gov.cz</a>.</li>
</ul>
<p>Svá práva můžete uplatnit e-mailem na <a href="mailto:${site.email}">${site.email}</a>. Odpovíme vám bez zbytečného odkladu, nejpozději do jednoho měsíce.</p>

<h2>6. Zabezpečení</h2>
<p>Přijali jsme technická a organizační opatření, aby byly vaše údaje chráněny před ztrátou, zneužitím a neoprávněným přístupem. Web je provozován přes zabezpečené spojení HTTPS.</p>

<h2>7. Změny zásad</h2>
<p>Tyto zásady můžeme aktualizovat. Aktuální znění najdete vždy na této stránce.</p>
<p>Účinnost od: ${todo("datum účinnosti")}</p>
`;
}

export function legalCookies(site) {
  return `
<p class="legal-note"><strong>Návrh textu.</strong> Před spuštěním webu jej musí zkontrolovat právník. Po zapnutí Google Analytics nebo Meta Pixelu je nutné seznam cookies aktualizovat.</p>

<p>Cookies jsou malé textové soubory, které web ukládá do vašeho prohlížeče. Podobně funguje i místní úložiště prohlížeče (localStorage). Na tomto webu je používáme jen v nezbytném rozsahu – vše ostatní až s vaším souhlasem.</p>

<p><button class="btn btn--gold btn--sm" type="button" data-open-cookies>Změnit nastavení cookies</button></p>

<h2>Jaké kategorie používáme</h2>
<table>
  <thead><tr><th>Kategorie</th><th>K čemu slouží</th><th>Výchozí stav</th></tr></thead>
  <tbody>
    <tr><td><strong>Nezbytné</strong></td><td>Uložení vaší volby v cookie liště. Bez nich web nemůže správně fungovat.</td><td>Vždy aktivní</td></tr>
    <tr><td><strong>Externí obsah</strong></td><td>Zobrazení mapy Google na stránce Kontakt. Google při tom může ukládat vlastní cookies.</td><td>Vypnuto, dokud nedáte souhlas</td></tr>
    <tr><td><strong>Analytické</strong></td><td>Anonymní statistika návštěvnosti, abychom věděli, co na webu funguje (Google Analytics 4).</td><td>Vypnuto, dokud nedáte souhlas</td></tr>
    <tr><td><strong>Marketingové</strong></td><td>Měření úspěšnosti reklam na Facebooku a Instagramu (Meta Pixel).</td><td>Vypnuto, dokud nedáte souhlas</td></tr>
  </tbody>
</table>

<h2>Přehled úložišť</h2>
<table>
  <thead><tr><th>Název</th><th>Poskytovatel</th><th>Kategorie</th><th>Doba uložení</th></tr></thead>
  <tbody>
    <tr><td>svami-consent-v1 (localStorage)</td><td>svamistav.cz</td><td>Nezbytné</td><td>Do smazání v prohlížeči</td></tr>
    <tr><td>Cookies Google Maps (např. NID)</td><td>Google Ireland Ltd.</td><td>Externí obsah</td><td>Podle zásad Google, obvykle až 6 měsíců</td></tr>
    <tr><td>_ga, _ga_*</td><td>Google Ireland Ltd.</td><td>Analytické</td><td>Až 2 roky ${"<!-- TODO: platí jen po doplnění GA4_ID v main.js -->"}</td></tr>
    <tr><td>_fbp</td><td>Meta Platforms Ireland Ltd.</td><td>Marketingové</td><td>3 měsíce ${"<!-- TODO: platí jen po doplnění META_PIXEL_ID v main.js -->"}</td></tr>
  </tbody>
</table>
<p>Analytické a marketingové nástroje jsou na webu připraveny, ale v tuto chvíli nejsou aktivní. ${todo("aktualizovat po jejich zapnutí")}</p>

<h2>Jak souhlas změnit nebo odvolat</h2>
<p>Souhlas můžete kdykoli změnit tlačítkem <button type="button" class="text-link" style="background:none;border:0;padding:0;cursor:pointer;font:inherit" data-open-cookies>Nastavení cookies</button> v patičce webu. Cookies můžete také smazat nebo zablokovat v nastavení svého prohlížeče.</p>
<p>Více o zpracování osobních údajů najdete v <a href="/zasady-ochrany-osobnich-udaju/">zásadách ochrany osobních údajů</a>.</p>
`;
}
