# Převod svamistav.cz z WordPressu (Active24) na nový web

Postup pro výměnu webu na stejném hostingu Active24. Doména, DNS a e-maily (info@svamistav.cz) se **nemění**. Mění se jen soubory webu ve složce `/www`.

Celé přepnutí zabere zhruba 30–60 minut. Web bude nedostupný jen během nahrávání souborů, obvykle pár minut.

Body označené **(neověřeno)** jsem nemohl ověřit přímo u Active24 (jejich nápověda se mi nenačetla). Postupujte podle toho, co uvidíte v administraci.

---

## 1. Co nahradí jednotlivé pluginy

| Plugin ve WordPressu | Na novém webu |
|---|---|
| Elementor, Ultimate Addons for Elementor, Templately | Nejsou potřeba, vzhled je přímo v HTML a CSS. |
| WPForms Lite (poptávkový formulář) | `poptavka.php` – posílá poptávku e-mailem z vašeho hostingu. Když odeslání selže, formulář nabídne návštěvníkovi odeslání e-mailem nebo telefon. |
| SimplyBook.me (rezervace) | **Zatím nic.** Na úvodní stránce starého webu jsem rezervační widget nenašel. Pokud rezervace reálně používáte, napište mi to a doplním tlačítko na vaši rezervační stránku SimplyBook. Účet SimplyBook je samostatný, odstraněním WordPressu nezanikne. |
| Site Assistant | Nevím, co přesně dělá. Podívejte se do jeho nastavení. Pokud jde o chat nebo měření, dejte vědět. |
| Ostatní pluginy (celkem jich máte 15) | Projděte zbytek seznamu. Hlavně pokud některý vkládá **Google Analytics, Meta Pixel nebo ověření Search Console**, opište si jeho ID. Na novém webu se ID měření vkládají do `GA4_ID` a `META_PIXEL_ID` v `web/assets/js/main.js` a načtou se jen po souhlasu v cookie liště. |

---

## 2. Příprava (před přepnutím)

1. **Přístupy:** přihlášení do zákaznického centra Active24 a FTP údaje k webu svamistav.cz (FTP účty najdete v administraci hostingu).
2. **Kam chodí poptávky teď:** ve WordPressu otevřete WPForms → formulář → Nastavení → Oznámení a opište e-mail příjemce. Stejnou adresu zadejte do `web/poptavka.php` jako `$TO_EMAIL`. Nyní je tam `info@svamistav.cz`.
3. **Staré adresy stránek:** ve WordPressu otevřete Stránky a Příspěvky a opište adresy, které jsou veřejné. Starý web je jednostránkový. Přesměrování už je nastavené pro `/ochrana-osobnich-udaju/` a `/feed/`. Pokud najdete další adresy, pošlete mi je a přidám přesměrování do `web/.htaccess`.
4. **Soubory, které se nesmí smazat:** v `/www` si poznamenejte soubory typu `google….html` (ověření Google), složku `.well-known` a cokoliv, co není WordPress. Po přepnutí je tam nechte.

---

## 3. Záloha starého webu

Bez zálohy nepokračujte. Záloha je i váš plán B (bod 7).

1. **Soubory:** připojte se přes FTP (doporučuji program [FileZilla](https://filezilla-project.org/)) nebo přes webového správce souborů Active24 (webftp.active24.com). Stáhněte celou složku `/www` do počítače.
   - Ve FileZille nejdřív zapněte Server → „Vynutit zobrazení skrytých souborů“, jinak se nestáhne `.htaccess`.
2. **Databáze:** v administraci Active24 najděte databázi webu a vyexportujte ji přes phpMyAdmin (záložka Export → Rychlý → SQL) **(neověřeno, kde přesně v administraci to je)**. Název databáze najdete v souboru `/www/wp-config.php` (řádek `DB_NAME`).
   - Jednodušší alternativa: ve WordPressu nainstalujte zálohovací plugin (např. UpdraftPlus) a stáhněte zálohu souborů i databáze.
3. Zkontrolujte, že stažená záloha opravdu obsahuje soubory, včetně `wp-config.php` a složky `wp-content`.

---

## 4. Volitelně: test odesílání e-mailu ještě před přepnutím

Ověří, že hosting umí poslat poptávku funkcí PHP `mail()` **(neověřeno, že ji Active24 povoluje)**.

1. Nahrajte jen soubor `web/poptavka.php` do `/www`, vedle WordPressu. WordPress existující soubory nechá být.
2. V počítači otevřete příkazový řádek (Windows: `cmd`) a spusťte:

```
curl -A "Mozilla/5.0" -X POST -F "jmeno=Test Webu" -F "telefon=774242502" -F "sluzba=jine" -F "souhlas=ano" -F "zprava=Zkouska" https://svamistav.cz/poptavka.php
```

3. Odpověď `{"ok":true}` znamená, že server e-mail předal k odeslání. Zkontrolujte schránku příjemce **i složku spam**.
   - `{"ok":false,...}` nebo nic nedorazí: dejte vědět. Řešením je odesílání přes SMTP schránku Active24 nebo služba Formspree (popsáno v README).
   - Hláška „Příliš mnoho požadavků“: počkejte 30 sekund. Jde o ochranu proti spamu.

---

## 5. Přepnutí na nový web

1. Připojte se přes FTP a otevřete `/www`.
2. **Odstraňte soubory WordPressu** z `/www`: `wp-admin`, `wp-content`, `wp-includes`, všechny `wp-*.php`, `index.php`, `xmlrpc.php`, `license.txt`, `readme.html` a starý `.htaccess`. Nechte to, co jste si poznamenali v bodě 2.4.
   - Starý web nepřesouvejte do podsložky v `/www`. Byl by dál veřejně dostupný a neaktualizovaný WordPress je bezpečnostní riziko. Pokud chcete mít kopii na serveru, dejte ji do složky mimo `/www` (pokud ji FTP vedle `www` zobrazuje).
3. **Nahrajte celý obsah složky `web/`** do `/www`, tedy ne složku `web` samotnou. Ve `/www` musí být přímo `index.html`, `.htaccess`, `assets/`, `sluzby/` atd.
   - Skrytý `.htaccess` musí být nahraný (FileZilla: Vynutit zobrazení skrytých souborů).
   - Složky `generator/`, soubory `README.md`, `DESIGN.md` a `MIGRACE.md` na server **nepatří**.
4. Pro jistotu vymažte cache, pokud ji Active24 v administraci nabízí **(neověřeno)**.

---

## 6. Kontrola po přepnutí

Projděte v anonymním okně prohlížeče:

- [ ] `https://svamistav.cz/` se načte s novým vzhledem.
- [ ] `http://svamistav.cz/` a `https://www.svamistav.cz/` přesměrují na `https://svamistav.cz/`.
- [ ] `https://svamistav.cz/neexistuje` ukáže vlastní stránku 404.
- [ ] `https://svamistav.cz/ochrana-osobnich-udaju/` přesměruje na nové zásady.
- [ ] **Formulář:** odešlete zkušební poptávku. Musíte skončit na stránce „Děkujeme“ a e-mail musí dorazit (zkontrolujte i spam). Odpověď na e-mail má jít na adresu, kterou jste vyplnili ve formuláři.
- [ ] Kontakt: mapa se načte až po kliknutí na „Zobrazit mapu“.
- [ ] Telefon na mobilu: lišta dole „Zavolat“ vytočí 774 242 502.
- [ ] Google Search Console: odešlete sitemapu `https://svamistav.cz/sitemap.xml`.
- [ ] Profil na Google Mapách, Facebooku apod.: odkaz na web funguje.

Pokud se některá adresa nepřesměruje nebo 404 ukazuje obecnou chybu serveru, hosting nečte `.htaccess` **(neověřeno, ale pravděpodobné, že čte, protože WordPress s hezkými adresami na něm fungoval)**. Dejte vědět.

---

## 7. Když se něco pokazí (návrat zpět)

1. Smažte nové soubory z `/www`.
2. Nahrajte zpět zálohu souborů z bodu 3.
3. Databázi neobnovujte, pokud jste ji nesmazali. WordPress ji používá dál a starý web hned zase funguje.

Proto **databázi WordPressu nemažte hned**. Nechte ji aspoň měsíc, než se ujistíte, že vše běží.

---

## 8. Úklid po měsíci

- Smažte databázi WordPressu v administraci Active24. Zálohu si nechte v počítači.
- Zrušte placené licence nebo účty, pokud nějaké máte: Elementor Pro, Templately, Ultimate Addons a SimplyBook.me, pokud rezervace nevyužíváte.
- Ochrana serveru (firewall, limit požadavků): starý hosting odpovídal při rychlejším procházení chybou 429. Pokud by si návštěvníci stěžovali na nenačítání webu, zeptejte se podpory Active24 na nastavení tohoto limitu.

---

## Zdroje

- Active24 – správa FTP účtů a přihlášení: <https://faq.active24.com/eng/069935-FTP-accounts---manage-and-login>
- Active24 – přesun webu na Active24: <https://faq.active24.com/eng/732540-How-to-move-your-web-to-Active24--100--hostingextra-for-free>
