// ============================================================================
// OBSAH WEBU SváMi Stav
// Tady se mění kontakty, texty služeb, realizace a FAQ.
// Po úpravě spusťte:  node generator/build.mjs   (vygeneruje složku web/)
// Položky označené TODO je potřeba doplnit nebo ověřit – nic z nich se
// nevymýšlelo. Prázdné hodnoty ("") se na webu nezobrazí.
// ============================================================================

export const site = {
  name: "SváMi Stav",
  url: "https://svamistav.cz", // bez lomítka na konci
  tagline: "Váš stavební partner z Ostravy",

  phoneDisplay: "774 242 502",
  phoneLink: "+420774242502",
  email: "info@svamistav.cz",

  // TODO: přesný název firmy a IČO (zobrazí se v patičce, zásadách a strukturovaných datech).
  companyName: "",
  ico: "",

  // TODO: adresa sídla / provozovny. Na starém webu je v kontaktu Frýdek-Místek,
  // mapa ukazovala Ostravu. Reality SváMi s.r.o. uvádí sídlo V Zátiší 810/1,
  // 709 00 Ostrava a kontaktní místo U Staré pošty 2176, 738 02 Frýdek-Místek –
  // který údaj patří SváMi Stavu, musí potvrdit majitel.
  address: {
    street: "",
    city: "",
    zip: "",
  },
  // Co se vyhledá v mapě na stránce Kontakt (po doplnění adresy dejte sem adresu).
  mapQuery: "Ostrava",

  areaServed: "Ostrava a Moravskoslezský kraj",

  // TODO: odkazy na sociální sítě. V metadatech starého webu jsou profily
  // Reality SváMi: https://www.facebook.com/realitysvami/ a
  // https://www.instagram.com/realitysvami – pokud mají platit i pro SváMi Stav,
  // vložte je sem. Prázdné odkazy se nezobrazí.
  social: {
    facebook: "",
    instagram: "",
  },

  // TODO: kontaktní osoba (jméno, role, fotka v web/assets/img/). Prázdné = nezobrazí se.
  contactPerson: {
    name: "",
    role: "",
    photo: "",
  },

  realityUrl: "https://www.realitysvami.cz/",
  realityName: "Reality SváMi",

  stats: [
    { value: 50, suffix: "+", label: "hotových zakázek" },
    { value: 5, suffix: "+", label: "let zkušeností v realitách a stavebnictví" },
    { value: 10, suffix: "+", label: "stálých partnerů" },
    { value: 6, suffix: "", label: "služeb pod jednou střechou" },
  ],
};

// ---------------------------------------------------------------------------
// SLUŽBY – pořadí = pořadí na webu. "slug" je adresa podstránky.
// ---------------------------------------------------------------------------
export const services = [
  {
    slug: "rekonstrukce",
    nameAcc: "rekonstrukci", // 4. pád pro nadpis „Poptejte …“
    name: "Rekonstrukce",
    title: "Rekonstrukce bytů a domů v Ostravě a okolí",
    h1: "Rekonstrukce bytů a domů <span class=\"accent\">bez starostí</span>",
    metaDescription:
      "Rekonstrukce bytů a domů v Ostravě a Moravskoslezském kraji. Od prohlídky přes návrh a cenovou nabídku až po předání hotového bydlení. Nezávazná poptávka.",
    short:
      "Proměníme váš stávající prostor v moderní a funkční místo, které odpovídá vašim představám i současným standardům.",
    intro:
      "Rekonstrukci převezmeme od první prohlídky až po předání klíčů. Vy schvalujete návrh a rozpočet, my koordinujeme řemesla, materiál i termíny – a průběžně vás informujeme.",
    image: "havirov-koupelna",
    icon: "hammer",
    // TODO: ověřit, které práce firma dělá vlastními silami a které přes partnery.
    includes: [
      ["Prohlídka a zaměření", "Projdeme byt nebo dům, probereme vaše představy a zjistíme technický stav."],
      ["Bourací a přípravné práce", "Demontáže, vybourání příček a jádra, odvoz suti a příprava stavby."],
      ["Rozvody a instalace", "Nové rozvody elektřiny, vody a odpadů podle současných norem."],
      ["Zednické a sádrokartonové práce", "Příčky, omítky, podhledy, stěrky a příprava povrchů."],
      ["Koupelny a kuchyně", "Obklady, dlažby, sanita a příprava pro kuchyňskou linku."],
      ["Podlahy, malby a dokončení", "Podlahy, malování, dveře, úklid a předání hotového prostoru."],
    ],
    forWhom: [
      "Majitelé starších bytů a domů, kteří chtějí moderní a úsporné bydlení",
      "Kupující, kteří chtějí nemovitost upravit ještě před nastěhováním",
      "Investoři, kteří připravují byt k pronájmu nebo dalšímu prodeji",
      "Všichni, kdo nechtějí sami shánět a koordinovat řemeslníky",
    ],
    priceFactors: [
      ["Rozsah prací", "Výměna koupelny je jiná zakázka než kompletní rekonstrukce včetně rozvodů."],
      ["Stav nemovitosti", "Stáří rozvodů, rovinnost zdí a podlah nebo skryté vady, které se objeví při bourání."],
      ["Materiály a vybavení", "Obklady, podlahy, sanita a dveře mají velké cenové rozpětí – vybíráte vy."],
      ["Přístup a logistika", "Patro, výtah, parkování a odvoz suti."],
      ["Termín", "Požadovaný termín zahájení a dokončení."],
    ],
    faq: [
      ["Jak dlouho trvá rekonstrukce bytu?",
        "Záleží hlavně na rozsahu. Jiný čas zabere výměna koupelny, jiný kompletní rekonstrukce bytu včetně rozvodů. Konkrétní harmonogram dostanete spolu s cenovou nabídkou, ještě než se rozhodnete."],
      ["Musím řemeslníky koordinovat sám?",
        "Ne. Návaznost jednotlivých profesí, objednávky materiálu a kontrolu kvality zajišťujeme my. Vy máte jednu kontaktní osobu, která vás průběžně informuje."],
      ["Potřebuji k rekonstrukci povolení?",
        "Běžné úpravy interiéru povolení obvykle nevyžadují. Zásahy do nosných konstrukcí, společných rozvodů nebo změna dispozice ale mohou vyžadovat souhlas společenství vlastníků či stavebního úřadu. Při prohlídce vám řekneme, co bude potřeba ve vašem případě."],
      ["Pomůžete i s návrhem, jak má byt vypadat?",
        "Ano. Náš interní tým připraví <a class=\"text-link\" href=\"/sluzby/graficke-navrhy/\">grafický návrh a vizualizace</a>, takže výsledek uvidíte ještě před začátkem prací."],
    ],
  },
  {
    slug: "stavby",
    nameAcc: "stavbu", // 4. pád pro nadpis „Poptejte …“
    name: "Stavby",
    title: "Stavba rodinných domů – Ostrava a Moravskoslezský kraj",
    h1: "Stavby <span class=\"accent\">od základů</span> po finální dokončení",
    metaDescription:
      "Stavba rodinných domů a menších projektů v Moravskoslezském kraji. Kompletní výstavba od základů po dokončení s důrazem na kvalitu, detail a termíny.",
    short:
      "Zajistíme kompletní výstavbu od základů až po finální dokončení, s důrazem na kvalitu, detail a termíny.",
    intro:
      "Stavíte dům nebo menší projekt? Postaráme se o výstavbu od základů až po dokončení a celou dobu budete mít jednoho partnera, který za výsledek odpovídá.",
    image: "sluzba-stavby",
    icon: "house",
    // TODO: ověřit, zda firma zajišťuje i projektovou dokumentaci a stavební povolení.
    includes: [
      ["Konzultace záměru", "Probereme váš záměr, pozemek, rozpočet a reálný harmonogram."],
      ["Příprava stavby", "Vytyčení, zemní práce, přípojky a zařízení staveniště."],
      ["Hrubá stavba", "Základy, zdivo, stropy a střecha."],
      ["Technické vybavení", "Rozvody elektřiny, vody, kanalizace a vytápění."],
      ["Dokončovací práce", "Omítky, podlahy, obklady, malby a finální úpravy."],
      ["Koordinace a předání", "Řízení subdodavatelů, kontrola kvality a předání stavby."],
    ],
    forWhom: [
      "Stavebníci, kteří chtějí jednoho partnera od základů až po dokončení",
      "Majitelé pozemků, kteří teprve zvažují, co a jak postavit",
      "Investoři a menší developerské projekty",
    ],
    priceFactors: [
      ["Velikost a složitost stavby", "Zastavěná plocha, počet podlaží a tvar domu."],
      ["Pozemek a založení", "Geologie, svah, přístup na pozemek a vzdálenost přípojek."],
      ["Technologie a materiály", "Typ zdiva, střechy, oken a vytápění."],
      ["Míra dokončení", "Hrubá stavba, stavba s dokončenými rozvody, nebo dům k nastěhování."],
      ["Harmonogram", "Požadovaný termín a roční období realizace."],
    ],
    faq: [
      ["Můžete stavět podle hotového projektu?",
        "Ano. Pokud projektovou dokumentaci máte, připravíme cenovou nabídku přímo podle ní. Pokud ji teprve řešíte, probereme s vámi další postup."],
      ["Kolik stojí stavba rodinného domu?",
        "Férovou cenu nelze určit bez projektu a znalosti pozemku – paušální cena za metr čtvereční bývá zavádějící. Nabídku připravíme na míru podle konkrétního zadání."],
      ["Pomůžete i s hledáním pozemku?",
        "Díky propojení s realitní kanceláří <a class=\"text-link\" href=\"https://www.realitysvami.cz/\" rel=\"noopener\">Reality SváMi</a> vám můžeme pomoci i s hledáním vhodného pozemku."],
      ["Jak se dozvím, jak stavba postupuje?",
        "Máte jednu kontaktní osobu, která vás průběžně informuje o tom, jak stavba postupuje."],
    ],
  },
  {
    slug: "cenovy-odhad",
    nameAcc: "cenový odhad", // 4. pád pro nadpis „Poptejte …“
    name: "Cenový odhad",
    title: "Cenový odhad nemovitosti – Ostrava a okolí",
    h1: "Cenový odhad nemovitosti <span class=\"accent\">podle trhu</span>",
    metaDescription:
      "Cenový odhad bytu, domu nebo pozemku v Ostravě a Moravskoslezském kraji podle aktuálního trhu. Na přání i odhad nákladů na rekonstrukci.",
    short:
      "Připravíme cenový odhad vaší nemovitosti či projektu na základě aktuálního trhu a odborných analýz.",
    intro:
      "Chcete vědět, kolik vaše nemovitost reálně stojí, nebo kolik bude stát a jakou hodnotu bude mít po rekonstrukci? Díky propojení stavby a realit vidíme obě strany.",
    image: "sluzba-cenovy-odhad",
    icon: "chart",
    // TODO: je cenový odhad zdarma? (Reality SváMi na svém webu nabízí ocenění zdarma.)
    // Pokud ano, uveďte to – je to silný argument pro poptávku.
    includes: [
      ["Prohlídka nemovitosti", "Posoudíme stav, dispozici, lokalitu a technické vybavení."],
      ["Srovnání s trhem", "Porovnání s aktuální nabídkou a realizovanými prodeji v okolí."],
      ["Technický pohled", "Upozorníme na vady a investice, které cenu ovlivňují."],
      ["Odhad nákladů na rekonstrukci", "Na přání spočítáme i orientační náklady na úpravy."],
      ["Doporučení dalšího postupu", "Prodej, pronájem, rekonstrukce, nebo přímý odkup – co dává smysl."],
    ],
    forWhom: [
      "Majitelé, kteří zvažují prodej nebo pronájem",
      "Dědicové a spoluvlastníci, kteří potřebují znát orientační hodnotu",
      "Kupující, kteří chtějí ověřit cenu před koupí",
      "Investoři, kteří posuzují, zda se rekonstrukce vyplatí",
    ],
    priceFactorsTitle: "Co ovlivňuje odhad",
    priceFactors: [
      ["Typ a velikost nemovitosti", "Byt, dům, pozemek nebo komerční prostor."],
      ["Lokalita", "Poptávka v dané části města či obce a občanská vybavenost."],
      ["Technický stav", "Stáří, provedené rekonstrukce a nutné investice."],
      ["Právní stav", "Vlastnictví, věcná břemena, zástavy nebo spoluvlastnické podíly."],
      ["Rozsah zadání", "Zda chcete jen tržní odhad, nebo i rozpočet rekonstrukce."],
    ],
    faq: [
      ["Jaký je rozdíl mezi cenovým odhadem a znaleckým posudkem?",
        "Cenový odhad vychází z aktuálního trhu a slouží k rozhodnutí, za kolik prodávat či kupovat. Znalecký posudek vypracovává soudní znalec a vyžadují ho třeba úřady, soudy nebo banky. Pokud potřebujete posudek, poradíme vám s dalším postupem."],
      ["Co si mám připravit?",
        "Stačí základní informace o nemovitosti. Pokud máte, připravte list vlastnictví, půdorys, průkaz energetické náročnosti a informace o provedených rekonstrukcích."],
      ["Můžete odhadnout i cenu po rekonstrukci?",
        "Ano. Protože se věnujeme rekonstrukcím i realitám, umíme odhadnout náklady na úpravy i hodnotu nemovitosti po jejich dokončení."],
    ],
  },
  {
    slug: "stehovani",
    nameAcc: "stěhování", // 4. pád pro nadpis „Poptejte …“
    name: "Stěhování",
    title: "Stěhování bytů, domů a firem – Ostrava a okolí",
    h1: "Stěhování <span class=\"accent\">bez stresu</span> a ztrát",
    metaDescription:
      "Stěhování bytů, domů a firem v Ostravě a Moravskoslezském kraji včetně manipulace, demontáže nábytku a dopravy. Nezávazná poptávka.",
    short:
      "Postaráme se o bezpečné a bezstarostné přestěhování vašeho domova či firmy, včetně veškeré manipulace a dopravy.",
    intro:
      "Stěhování domova nebo kanceláře zvládneme za vás – od naplánování přes manipulaci s nábytkem až po dopravu na nové místo.",
    image: "sluzba-stehovani",
    icon: "truck",
    // TODO: ověřit, zda firma dodává balicí materiál a nabízí i vyklízení.
    includes: [
      ["Plán stěhování", "Domluvíme rozsah, termín a vše, co je potřeba připravit."],
      ["Demontáž a montáž nábytku", "Rozebereme, převezeme a na novém místě znovu sestavíme."],
      ["Ochrana věcí", "Šetrná manipulace a ochrana nábytku i křehkých předmětů."],
      ["Nakládka, doprava a vykládka", "Vše přesuneme bezpečně a v domluveném čase."],
      ["Byty, domy i firmy", "Stěhujeme domácnosti, kanceláře i menší provozovny."],
    ],
    forWhom: [
      "Rodiny a jednotlivci, kteří se stěhují do nového bydlení",
      "Klienti po koupi nemovitosti nebo dokončené rekonstrukci",
      "Firmy, které mění kancelář nebo provozovnu",
    ],
    priceFactors: [
      ["Objem věcí", "Počet místností a množství nábytku."],
      ["Vzdálenost", "Stěhování v rámci města, nebo na delší vzdálenost."],
      ["Přístup", "Patro, výtah, šířka schodiště a možnost parkování u domu."],
      ["Doplňkové práce", "Demontáž a montáž nábytku, balení, manipulace s těžkými předměty."],
      ["Termín", "Konec měsíce a víkendy bývají nejžádanější."],
    ],
    faq: [
      ["Jak dlouho dopředu se mám ozvat?",
        "Čím dříve, tím lépe – zájem bývá největší na konci měsíce a o víkendech. Volný termín vám potvrdíme hned při domluvě."],
      ["Rozeberete a smontujete i nábytek?",
        "Ano, demontáž a montáž nábytku může být součástí stěhování. Uveďte ji prosím v poptávce, ať s ní počítáme v nabídce."],
      ["Stěhujete i mimo Ostravu?",
        "Působíme hlavně v Ostravě a Moravskoslezském kraji. Pokud se stěhujete dál, napište nám a domluvíme se."],
    ],
  },
  {
    slug: "primy-odkup-nemovitosti",
    nameAcc: "přímý odkup", // 4. pád pro nadpis „Poptejte …“
    ctaTitle: "Nabídněte nám <span class=\"accent\">nemovitost</span>",
    name: "Přímý odkup nemovitostí",
    title: "Přímý odkup nemovitostí – rychle a férově",
    h1: "Přímý odkup nemovitostí <span class=\"accent\">rychle</span> a férově",
    metaDescription:
      "Přímý odkup bytů, domů a pozemků v Moravskoslezském kraji. Rychlé a férové řešení bez inzerce, prohlídek a zdlouhavého vyřizování.",
    short:
      "Rychlý a férový odkup nemovitostí bez starostí a zdlouhavého vyřizování.",
    intro:
      "Potřebujete prodat rychle a bez inzerce, prohlídek a vyjednávání? Nemovitost posoudíme a nabídneme vám kupní cenu. Rozhodnutí je jen na vás.",
    image: "sluzba-odkup",
    icon: "key",
    // TODO: ověřit, zda firma vykupuje i nemovitosti se zástavou, exekucí či v podílovém spoluvlastnictví.
    includes: [
      ["Nezávazné posouzení", "Prohlédneme nemovitost a posoudíme její stav i právní situaci."],
      ["Nabídka kupní ceny", "Dostanete konkrétní nabídku, kterou můžete v klidu zvážit."],
      ["Nemovitosti v jakémkoli stavu", "I byty a domy, které potřebují rekonstrukci."],
      ["Smlouvy a převod", "Postaráme se o přípravu smluv a vyřízení převodu."],
      ["Navazující služby", "S vystěhováním vám můžeme pomoci naší službou stěhování."],
    ],
    forWhom: [
      "Potřebujete prodat rychle – kvůli stěhování, dědictví nebo financím",
      "Nemovitost potřebuje rekonstrukci a nechcete do ní investovat",
      "Nechcete řešit inzerci, prohlídky a vyjednávání s kupujícími",
    ],
    priceFactorsTitle: "Co ovlivňuje výkupní cenu",
    priceFactors: [
      ["Lokalita a typ nemovitosti", "Byt, dům nebo pozemek a poptávka v dané lokalitě."],
      ["Technický stav", "Odhad nákladů na rekonstrukci, kterou bude nemovitost potřebovat."],
      ["Právní stav", "Zástavy, věcná břemena, nájemníci nebo spoluvlastnictví."],
      ["Rychlost", "Jak rychle potřebujete prodej uzavřít a nemovitost předat."],
    ],
    note:
      "Férově předem: výkupní cena obvykle bývá nižší než cena při klasickém prodeji přes realitní kancelář – platíte za rychlost a jistotu. Rádi vám obě varianty porovnáme, prodej s makléřem zajistí naše realitní kancelář Reality SváMi.",
    faq: [
      ["Jak rychle můžu prodej uzavřít?",
        "Rychlost je hlavní výhodou přímého odkupu. Přesný termín závisí hlavně na právním stavu nemovitosti a domluvíme ho s vámi v nabídce."],
      ["Je posouzení a nabídka závazná?",
        "Ne. Poptávka i nabídka jsou nezávazné a rozhodnutí je jen na vás."],
      ["Vykupujete i nemovitosti, které potřebují rekonstrukci?",
        "Ano. Rekonstrukce jsou naše hlavní práce, takže umíme stav nemovitosti realisticky posoudit."],
    ],
  },
  {
    slug: "graficke-navrhy",
    nameAcc: "grafický návrh", // 4. pád pro nadpis „Poptejte …“
    name: "Grafické návrhy",
    title: "Grafické návrhy a vizualizace interiérů",
    h1: "Grafické návrhy a <span class=\"accent\">vizualizace</span>",
    metaDescription:
      "Realistické vizualizace a grafické návrhy interiérů. Uvidíte výsledek rekonstrukce ještě před začátkem prací. SváMi Stav, Ostrava.",
    short:
      "Vlastní interní tým vytvoří realistické vizualizace a návrhy, díky nimž si výsledek snadno představíte ještě před samotnou realizací.",
    intro:
      "Rozhodovat se podle vzorníků je těžké. Náš interní tým připraví realistické vizualizace, ve kterých uvidíte dispozici, materiály i barvy dřív, než se začne bourat.",
    image: "sluzba-graficke-navrhy",
    icon: "pen",
    includes: [
      ["Návrh dispozice", "Uspořádání místností a nábytku tak, aby prostor dával smysl."],
      ["Realistické vizualizace", "Obrazy interiéru, ve kterých si výsledek představíte bez fantazie."],
      ["Materiály a barvy", "Kombinace podlah, obkladů, povrchů a osvětlení."],
      ["Varianty k porovnání", "Můžete si porovnat více řešení a vybrat to pravé."],
      ["Podklad pro realizaci", "Návrh přímo navazuje na rekonstrukci, takže se nic neztratí v překladu."],
    ],
    forWhom: [
      "Ti, kdo plánují rekonstrukci a chtějí vidět výsledek předem",
      "Majitelé, kteří chtějí ukázat potenciál nemovitosti při prodeji",
      "Investoři, kteří potřebují rychle porovnat varianty",
    ],
    priceFactors: [
      ["Počet místností", "Návrh jedné koupelny, nebo celého bytu či domu."],
      ["Počet variant", "Jedno řešení, nebo více alternativ k porovnání."],
      ["Míra detailu", "Orientační návrh, nebo detailní vizualizace s konkrétními materiály."],
      ["Navazující realizace", "Zda návrh slouží jako podklad pro naši rekonstrukci."],
    ],
    faq: [
      ["K čemu je vizualizace dobrá?",
        "Pomůže vám rozhodnout se předem a vyhnout se drahým změnám během stavby. Uvidíte, jak spolu ladí materiály, barvy i nábytek."],
      ["Co od vás potřebujeme?",
        "Půdorys nebo rozměry místností, fotografie současného stavu a vaši představu – klidně i obrázky interiérů, které se vám líbí."],
      ["Lze návrh upravit?",
        "Ano. Návrh s vámi ladíme, dokud nebude odpovídat vašim představám."],
    ],
  },
];

// ---------------------------------------------------------------------------
// REALIZACE
// ---------------------------------------------------------------------------
export const projects = [
  {
    slug: "byt-3kk-havirov",
    name: "Byt 3+kk Havířov",
    location: "Havířov",
    type: "Rekonstrukce bytu",
    disposition: "3+kk",
    // TODO: doplnit rok realizace, délku a přesný rozsah prací.
    year: "",
    duration: "",
    scope: "",
    summary:
      "Rekonstrukce bytu 3+kk v Havířově – z rozestavěného stavu s novými příčkami a podhledy do světlého bydlení s bílou kuchyní a velkoformátovou dlažbou.",
    cover: "havirov-po-kuchyne",
    before: "havirov-pred",
    after: "havirov-po-kuchyne",
    gallery: ["havirov-po-kuchyne", "havirov-koupelna", "havirov-pokoj", "havirov-pred", "havirov-pred-2"],
    beforeImages: ["havirov-pred", "havirov-pred-2"],
  },
  {
    slug: "byt-1kk-orlova",
    name: "Byt 1+kk Orlová",
    location: "Orlová",
    type: "Rekonstrukce bytu",
    disposition: "1+kk",
    year: "",
    duration: "",
    scope: "",
    summary:
      "Rekonstrukce bytu 1+kk v Orlové s novou kuchyňskou linkou v kombinaci bílé a dřevodekoru a LED podsvícením pracovní desky.",
    cover: "orlova-kuchyne",
    gallery: ["orlova-kuchyne"],
  },
];

// Vybrané nemovitosti Reality SváMi (ze starého webu). Údaje pocházejí z názvů
// fotografií inzerátů. TODO: ověřit, zda jsou nabídky stále aktuální.
export const estates = [
  { image: "rs-horni-bludovice", title: "Rodinný dům 320 m²", place: "Horní Bludovice" },
  { image: "rs-lysuvky", title: "Stavební pozemek 2 803 m²", place: "Frýdek-Místek – Lysůvky" },
  { image: "rs-zbyslavice", title: "Rodinný dům 180 m²", place: "Zbyslavice" },
  { image: "rs-orlova", title: "Rodinný dům 140 m²", place: "Orlová" },
];

// ---------------------------------------------------------------------------
// SPOLUPRÁCE – 4 kroky
// ---------------------------------------------------------------------------
export const steps = [
  ["Poptávka a prohlídka", "Ozvete se nám telefonicky nebo přes formulář. Domluvíme si prohlídku a probereme vaše představy, termíny i rozpočet."],
  ["Návrh a cenová nabídka", "Připravíme řešení a přehlednou cenovou nabídku. Na přání i vizualizaci, abyste věděli, do čeho jdete."],
  ["Realizace", "Koordinujeme řemesla, materiál i termíny. Máte jednu kontaktní osobu, která vás průběžně informuje."],
  ["Předání", "Společně projdeme hotové dílo, předáme vám ho uklizené a připravené k užívání."],
];

// ---------------------------------------------------------------------------
// FAQ na úvodní stránce
// ---------------------------------------------------------------------------
export const homeFaq = [
  ["V jaké oblasti působíte?",
    "Působíme v Ostravě a v celém Moravskoslezském kraji – například v Havířově, Orlové, Frýdku-Místku a okolí."],
  ["Je poptávka nezávazná?",
    "Ano. Poptávka, prohlídka i cenová nabídka jsou nezávazné. O tom, zda budeme spolupracovat, rozhodujete vy."],
  ["Co mám uvést v poptávce?",
    "Stačí typ nemovitosti, lokalita a stručný popis, co chcete udělat. Pokud máte fotky, půdorys nebo představu o termínu, o to přesnější nabídku připravíme."],
  ["Zvládnete celou zakázku od koupě po nastěhování?",
    "Ano, to je naše silná stránka. Díky propojení s realitní kanceláří Reality SváMi vám pomůžeme s odhadem ceny, koupí či prodejem, návrhem, rekonstrukcí i stěhováním."],
  ["Jak rychle se ozvete?",
    "Na poptávky reagujeme co nejdříve. Pokud spěcháte, zavolejte nám rovnou na <a class=\"text-link\" href=\"tel:+420774242502\">774 242 502</a>."],
];

// Možnosti ve výběru služby ve formuláři (value = slug služby).
export const formServices = [
  ...services.map((s) => ({ value: s.slug, label: s.name === "Grafické návrhy" ? "Grafické návrhy a vizualizace" : s.name })),
  { value: "jine", label: "Jiné / nevím" },
];
