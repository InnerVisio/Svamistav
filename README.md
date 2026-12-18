# SváMi Stav – web svamistav.cz

Statický firemní web (HTML, CSS, vanilla JavaScript) bez frameworku. Na hosting se nahrává **obsah složky `web/`** – žádný build na serveru není potřeba.

## Struktura

```
web/                      ← TOTO se nahrává na hosting
  index.html              úvodní stránka
  sluzby/…/index.html     přehled a 6 stránek služeb (vstupní stránky pro kampaně)
  realizace/…/index.html  přehled a detaily realizací
  o-nas/, kontakt/        podstránky
  zasady-ochrany-osobnich-udaju/, cookies/   právní stránky (NÁVRH – zkontroluje právník)
  dekujeme/               děkovací stránka po odeslání formuláře (noindex)
  404.html                vlastní chybová stránka
  assets/css/style.css    styly (generuje se z base.css + fonts.css)
  assets/js/main.js       skripty + NASTAVENÍ formuláře a měření
  assets/img/             fotky ve WebP (480–1920 px), logo, OG obrázek
  assets/fonts/           písmo Geist hostované lokálně (žádné volání Google Fonts)
  poptavka.php            PHP skript, který odesílá poptávky e-mailem
  .htaccess               404, HTTPS, přesměrování starých adres, cache (Apache)
  sitemap.xml, robots.txt, favicon.*
DESIGN.md                 pravidla vzhledu, animací a obsahu
generator/                ← zdroj, na hosting NEPATŘÍ
  content.mjs             kontakty, texty služeb, realizace, FAQ
  legal.mjs               texty zásad ochrany údajů a cookies
  build.mjs               generátor HTML stránek
  images.py               převod fotek do WebP + images.json
  foto/                   originální fotky ze starého webu
  og/og.html              šablona náhledového obrázku pro sdílení
```

## Vzhled

Pravidla jsou v **DESIGN.md**: teplá tmavá se zlatou, písmo Geist, zaoblené karty, ambientní záře a animace (nástup nadpisu po slovech, počítadla, běžící pás, rotující slova, vyplňující se časová osa, světlo pod kurzorem na kartách). Bez kurzív. Všechny animace se vypínají při `prefers-reduced-motion`. Barvy a zaoblení se mění v `:root` v `web/assets/css/base.css`, animace v `web/assets/js/main.js`.

## Spuštění lokálně

Stačí jakýkoli statický server ve složce `web/` (otevření souboru přímo z disku nebude fungovat kvůli absolutním cestám `/assets/...`):

```bash
cd web
python3 -m http.server 8080
# otevřít http://localhost:8080
```

## Nahrání na hosting

**Převod ze stávajícího WordPressu na Active24 krok za krokem: [MIGRACE.md](MIGRACE.md)** (záloha, náhrada pluginů, přepnutí, kontrola, návrat zpět).

Stručně:

1. Přes FTP / správce souborů nahrajte **celý obsah složky `web/`** do kořene webu (obvykle `www/` nebo `public_html/`), včetně skrytého souboru `.htaccess`.
2. Starý WordPress předem zazálohujte a odstraňte (nebo přesuňte do podsložky), aby se nepletl s novými soubory.
3. Zkontrolujte, že funguje `https://svamistav.cz/`, nějaká neexistující adresa (má ukázat vlastní 404) a stará adresa `https://svamistav.cz/ochrana-osobnich-udaju` (přesměruje na nové zásady).
4. V Google Search Console odešlete `https://svamistav.cz/sitemap.xml`.

> Pozor: hosting starého webu má firewall a přísný limit požadavků (vrací chybu 429). Pokud bude web na stejném hostingu, je dobré limit u poskytovatele zkontrolovat, aby neblokoval běžné návštěvníky.

## Jak upravovat web

Jsou dvě cesty – **vyberte si jednu**:

**A) Doporučeno – přes generátor (potřebujete Node.js 18+).**
Upravíte data na jednom místě a všechny stránky se přegenerují (kontakty, menu i patička zůstanou všude stejné).

```bash
# 1. upravit generator/content.mjs (kontakty, texty, FAQ, realizace)
# 2. vygenerovat stránky
node generator/build.mjs
```

**B) Přímo v HTML.** Jde to, ale stejný údaj (např. telefon) je v každé stránce, takže použijte hledat a nahradit přes všechny soubory. Pozor: pokud potom spustíte generátor, ruční změny v HTML přepíše.

### Kde co změnit

| Co | Kde |
|---|---|
| Telefon, e-mail, adresa, IČO, sociální sítě, kontaktní osoba | `generator/content.mjs` → `site` (a telefon/e-mail i v `web/assets/js/main.js` → `SVAMI_CONFIG`) |
| Statistiky (50+, 5+, …) | `generator/content.mjs` → `site.stats` |
| Texty služeb, FAQ ke službám | `generator/content.mjs` → `services` |
| Realizace | `generator/content.mjs` → `projects` |
| FAQ na úvodní stránce, kroky spolupráce | `generator/content.mjs` → `homeFaq`, `steps` |
| Zásady ochrany údajů, cookies | `generator/legal.mjs` |
| Barvy, písma, rozestupy | `web/assets/css/base.css` (proměnné v `:root`), pak `node generator/build.mjs` |
| Odesílání formuláře, Google Analytics, Meta Pixel | `web/assets/js/main.js` → `SVAMI_CONFIG` |

### Fotky

1. Originál vložte do `generator/foto/`.
2. Přidejte řádek do `IMAGES` v `generator/images.py` (název, soubor, alt text – popis fotky pro nevidomé a vyhledávače).
3. Spusťte `python3 generator/images.py` (potřebuje Python 3 a knihovnu Pillow: `pip install pillow`) a potom `node generator/build.mjs`.
4. Fotku použijte v `content.mjs` jejím názvem (např. `cover: "nova-fotka"`).

## Poptávkový formulář

Formulář má validaci v prohlížeči, honeypot proti spamu a česká chybová hlášení. Kam se odešle, určuje jedna konstanta v `web/assets/js/main.js`:

```js
FORM_ENDPOINT: "/poptavka.php",
```

- **`/poptavka.php` (nastaveno):** poptávku odešle e-mailem PHP skript na hostingu. V souboru `web/poptavka.php` zkontrolujte `$TO_EMAIL` a `$FROM_EMAIL` (odesílatel musí být na doméně svamistav.cz). Skript jsem otestoval lokálně včetně sestavení e-mailu, samotné doručení funkcí `mail()` záleží na hostingu – po nasazení pošlete zkušební poptávku (postup v MIGRACE.md). Pokud nedorazí, použijte Formspree.
- **Prázdné:** po odeslání se návštěvníkovi otevře e-mailový program s předvyplněnou poptávkou na info@svamistav.cz a zobrazí se i odkaz a telefon. Návštěvník musí e-mail ještě sám odeslat, proto je to jen nouzová varianta.
- **Formspree (nejjednodušší, bez programování):** založte formulář na formspree.io, jako cílový e-mail zadejte info@svamistav.cz a adresu formuláře vložte: `FORM_ENDPOINT: "https://formspree.io/f/VASE_ID"`. Doplňte Formspree do zásad ochrany osobních údajů (předání do USA).

Po úspěšném odeslání přes endpoint se návštěvník přesměruje na `/dekujeme/` (vhodné pro měření konverzí). Pokud odeslání selže, formulář nabídne odeslání e-mailem nebo telefon.

## Cookies, mapa a měření

- Cookie lišta ukládá volbu do `localStorage` (`svami-consent-v1`). Bez souhlasu se nenačítá mapa, Google Analytics ani Meta Pixel.
- Mapa Google na stránce Kontakt se načte až po kliknutí na „Zobrazit mapu“ nebo po souhlasu s externím obsahem.
- Google Analytics 4 a Meta Pixel jsou připravené, ale vypnuté. Zapnete je doplněním `GA4_ID` a `META_PIXEL_ID` v `SVAMI_CONFIG` – pak aktualizujte stránku Cookies a zásady (právník).
- Odeslání poptávky posílá do GA4 událost `generate_lead` a do Meta Pixelu `Lead` (jen po souhlasu).

## Náhledový obrázek pro sdílení (OG)

Soubor `web/assets/img/og-image.jpg` (1200 × 630) je vykreslený ze šablony `generator/og/og.html`. Pro úpravu: zkopírujte šablonu do `web/`, spusťte lokální server, otevřete ji v prohlížeči na 1200 × 630 a uložte screenshot jako `og-image.jpg`. Stránky služeb a realizací používají jako náhled svou hlavní fotku.

## Jak web otestovat

- Spusťte lokální server (viz výše) a projděte stránky na mobilu i počítači (v prohlížeči F12 → režim zařízení).
- Formulář: odešlete prázdný (musí ukázat chyby), pak vyplněný (otevře se e-mail / proběhne odeslání).
- Cookie lišta: „Odmítnout“ → na stránce Kontakt se mapa nenačte; „Nastavení cookies“ v patičce lištu znovu otevře.
- Posuvník před/po na stránce Byt 3+kk Havířov – myší, prstem i šipkami na klávesnici.
- Klávesnice: Tab musí procházet odkazy s viditelným zlatým rámečkem, „Přeskočit na obsah“ se objeví jako první.
- Po nasazení: [PageSpeed Insights](https://pagespeed.web.dev/), [Rich Results Test](https://search.google.com/test/rich-results) a náhled sdílení na Facebooku.

## TODO – co je potřeba doplnit nebo ověřit

Nic z toho jsem si nevymýšlel – údaje buď chybí, nebo nejsou na starém webu jednoznačné.

**Údaje o firmě (`generator/content.mjs` → `site`)**
- [ ] Přesný název firmy a IČO (patička, Kontakt, zásady, strukturovaná data).
- [ ] Adresa sídla / provozovny. Starý web má rozporné údaje (kontakt Frýdek-Místek, mapa Ostrava). Reality SváMi s.r.o. uvádí sídlo V Zátiší 810/1, 709 00 Ostrava a kontaktní místo U Staré pošty 2176, 738 02 Frýdek-Místek – potvrďte, co platí pro SváMi Stav. Po doplnění se adresa sama zobrazí v kontaktech, patičce, mapě a datech pro Google.
- [ ] Odkazy na Facebook a Instagram. V metadatech starého webu jsou profily Reality SváMi (`facebook.com/realitysvami`, `instagram.com/realitysvami`) – pokud mají platit, vložte je do `site.social`.
- [ ] Kontaktní osoba (jméno, role, fotka) – volitelné.
- [ ] Ověřit statistiku „10+ stálých partnerů“ (je na starém webu). Údaj „100 % spokojených klientů“ ze starého webu jsem záměrně nepoužil – nedá se doložit a působí nevěrohodně.

**Obsah**
- [ ] Skutečný příběh firmy na stránce O nás (kdy a jak vznikla, kdo za ní stojí).
- [ ] Rozsah služeb: které práce děláte vlastními silami (rekonstrukce, stavby), zda zajišťujete projekt a stavební povolení, balicí materiál a vyklízení u stěhování, výkup nemovitostí se zástavou/exekucí.
- [ ] Je cenový odhad zdarma? (Reality SváMi nabízí ocenění zdarma.) Pokud ano, uveďte to – silný argument.
- [ ] Případně seznam obcí v sekci Kde působíme (O nás).
- [ ] Recenze a reference klientů – sekce je připravená, ale skrytá, dokud nebudou skutečné recenze se souhlasem klientů.
- [ ] Ověřit, zda jsou „Vybrané nemovitosti Reality SváMi“ stále v nabídce (údaje pocházejí z názvů fotek na starém webu).

**Realizace (`projects`)**
- [ ] U obou bytů doplnit rok, délku a rozsah prací.
- [ ] Více fotek, ideálně stejné záběry před a po (u Havířova je „před“ a „po“ z různých úhlů – posuvník funguje, ale dva stejné záběry by působily mnohem silněji).
- [ ] U Orlové je jen jedna fotka – doplnit další, případně fotku před.
- [ ] Další realizace z více než 50 hotových zakázek.

**Fotky služeb**
- [ ] Ilustrační/fotobankové fotky ze starého webu jsou vyřazené (viz DESIGN.md). Stavby, Cenový odhad, Stěhování, Přímý odkup a Grafické návrhy mají zatím místo fotky velkou ikonu. Doplnit vlastní fotky a skutečné vizualizace vašeho týmu: originál do `generator/foto/`, záznam do `generator/images.py`, název do `image` v `content.mjs`.

**Technika a právo**
- [ ] Zásady ochrany osobních údajů a Cookies – nechat zkontrolovat právníkem a doplnit pole `[DOPLNIT: …]`.
- [ ] Po nasazení poslat zkušební poptávku přes `poptavka.php` (zkontrolovat i spam).
- [ ] Doplnit `GA4_ID` / `META_PIXEL_ID`, pokud chcete měřit (a aktualizovat stránku Cookies).
- [ ] Po nasazení odeslat sitemapu do Google Search Console.
