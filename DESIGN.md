# Pravidla vzhledu

Web má působit moderně a prémiově, s grafikou a pohybem, ale bez levných efektů.
Inspirace: visioprodukce.cz (teplá tmavá, záře, zaoblené karty, pilulková tlačítka, časová osa, rotující slova)
a lepshee.com (neonová záře, text s přechodem, skleněné prvky). Pravidla vycházejí z doporučení pro web design 2026
a pro animace (zdroje dole).

## Základ
- **Barvy:** teplá tmavá (#0b0a08), zlatá jako značka (přechod #f8e2a6 → #e2b85c → #b47a2a). Text #f7f2ea, doplňkový #bdb4a6 (kontrast min. 4,5 : 1).
- **Písmo:** Geist (hostované lokálně), nadpisy těžší a těsnější (letter-spacing −0,04 em). **Žádné kurzivy.**
- **Tvary:** zaoblení 14 / 22 / 32 px, tlačítka ve tvaru pilulky se šipkou v kroužku.
- **Hloubka:** ambientní zlaté záře na pozadí (2–3 rozmazané kruhy, nízká průhlednost), jemné zrno, skleněná plovoucí hlavička.
- **Nadpisy:** jemný svislý přechod bílá → krémová přes celý nadpis. Nezvýrazňovat jedno slovo jinou barvou ani kurzívou.

## Komponenty
- Úvod: velká fotka realizace v zaobleném rámu, nadpis, který naskočí po slovech, dlaždice s čísly (počítadla).
- Služby: bento mřížka. Rekonstrukce s fotkou přes dvě pole, ostatní s ikonou ve zlatém čtverci, poslední karta jako výzva.
- Běžící pás služeb, věta rozsvěcovaná při scrollu, rotující slova („Postaráme se o …“).
- Realizace: posuvník před/po + dlaždice s fakty. Jen skutečné údaje.
- Postup: časová osa, která se při scrollu vyplňuje zlatou.
- Formulář v kartě se zlatým okrajem.

## Pohyb
- Animovat jen `transform` a `opacity` (a krátce `filter` u nástupu nadpisu). Rychlé interakce 0,2–0,3 s, nástupy 0,6–0,9 s, křivka `cubic-bezier(0.22, 1, 0.36, 1)`.
- Ne všechno se hýbe stejně: hlavní pohyb má úvod, časová osa a rotující slova. Ostatní jen jemný nástup.
- Vše respektuje `prefers-reduced-motion`: animace se vypnou a obsah je hned vidět.
- Obsah, který se rozsvěcuje nebo střídá (věta, rotující slova), má pro čtečky obrazovky textovou kopii.

## Obsah
- Jen vlastní fotky z realizací, žádná fotobanka. Kde fotka chybí, je velká ikona služby.
- Konkrétní texty, ověřená čísla (50+ zakázek, 5+ let, 10+ partnerů). Nevymýšlet recenze ani údaje.

## Zdroje
- [Muzli: Landing page design trends 2026](https://store.muz.li/articles/landing-page-design-trends-2026)
- [DesignRush: Web design trends 2026](https://www.designrush.com/trends/web-design-trends)
- [DEV: Build premium scroll animations with GSAP](https://dev.to/uianimation/build-premium-scroll-animations-with-gsap-3kf7)
- [Chrome: Motion guidance](https://developer.chrome.com/docs/modern-web-guidance/guides/ui-behaviors/motion)
- [web.dev: Animation and motion](https://web.dev/learn/accessibility/motion)
- [NN/g: Animation duration](https://nngroup.com/articles/animation-duration)
