/* ==========================================================================
   SváMi Stav – skripty webu (bez knihoven)
   ========================================================================== */

/* ---------------------------------------------------------------------------
   NASTAVENÍ – tady měníte chování webu
   --------------------------------------------------------------------------- */
var SVAMI_CONFIG = {
  // Adresa, kam se odesílá poptávkový formulář (POST, FormData).
  // Prázdné = formulář nabídne odeslání přes e-mailový klient návštěvníka.
  // Příklady: "https://formspree.io/f/abcdwxyz" nebo "/poptavka.php"
  FORM_ENDPOINT: "/poptavka.php",

  // Kam formulář posílá poptávky, když není nastaven FORM_ENDPOINT.
  FALLBACK_EMAIL: "info@svamistav.cz",
  PHONE_DISPLAY: "774 242 502",
  PHONE_LINK: "+420774242502",

  // Měření – načte se jen po souhlasu v cookie liště. TODO: doplnit ID.
  GA4_ID: "",          // např. "G-XXXXXXXXXX"
  META_PIXEL_ID: "",   // např. "123456789012345"

  // Po úspěšném odeslání přes endpoint přesměrovat na děkovací stránku.
  THANK_YOU_URL: "/dekujeme/"
};

(function () {
  "use strict";
  var doc = document.documentElement;
  doc.classList.add("js");

  /* ---------- Hlavička a mobilní menu ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var mobileNav = document.getElementById("mobile-nav");
  var mobileBar = document.querySelector(".mobile-bar");

  function setNav(open) {
    if (!toggle || !mobileNav) return;
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.setAttribute("aria-label", open ? "Zavřít menu" : "Otevřít menu");
    document.body.classList.toggle("nav-open", open);
    if (open) {
      mobileNav.removeAttribute("inert");
      var first = mobileNav.querySelector("a");
      if (first) first.focus();
    } else {
      mobileNav.setAttribute("inert", "");
    }
  }
  if (toggle && mobileNav) {
    mobileNav.setAttribute("inert", "");
    toggle.addEventListener("click", function () {
      setNav(toggle.getAttribute("aria-expanded") !== "true");
    });
    mobileNav.addEventListener("click", function (e) {
      if (e.target.closest("a")) setNav(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && document.body.classList.contains("nav-open")) {
        setNav(false);
        toggle.focus();
      }
    });
    window.matchMedia("(min-width: 1080px)").addEventListener("change", function (m) {
      if (m.matches) setNav(false);
    });
  }

  /* ---------- Scroll: lišta, ukazatel postupu, časová osa, rozsvěcovaný text ---------- */
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var header = document.querySelector(".site-header");
  var progress = document.querySelector(".progress");
  var timeline = document.querySelector("[data-timeline]");
  var steps = timeline ? timeline.querySelectorAll("li") : [];
  var statement = document.querySelector("[data-statement]");
  var words = statement ? statement.querySelectorAll(".s") : [];
  var ticking = false;

  function clamp(v) { return Math.max(0, Math.min(1, v)); }

  function onScroll() {
    ticking = false;
    var y = window.scrollY;
    var vh = window.innerHeight;
    if (header) header.classList.toggle("is-scrolled", y > 20);
    if (progress) {
      var max = document.documentElement.scrollHeight - vh;
      progress.style.transform = "scaleX(" + (max > 0 ? clamp(y / max) : 0) + ")";
    }
    if (mobileBar) {
      // Lišta se schová u formuláře, aby nepřekrývala tlačítko Odeslat.
      var nearForm = false;
      var form = document.querySelector(".form-card");
      if (form) {
        var r = form.getBoundingClientRect();
        nearForm = r.top < vh && r.bottom > 0;
      }
      mobileBar.classList.toggle("is-hidden", nearForm);
    }
    if (timeline) {
      var t = timeline.getBoundingClientRect();
      var p = reduce ? 1 : clamp((vh * 0.6 - t.top) / t.height);
      timeline.style.setProperty("--p", p.toFixed(3));
      steps.forEach(function (li) {
        li.classList.toggle("is-in", reduce || li.getBoundingClientRect().top < vh * 0.6);
      });
    }
    if (words.length) {
      var sr = statement.getBoundingClientRect();
      var sp = reduce ? 1 : clamp((vh * 0.85 - sr.top) / (sr.height + vh * 0.35));
      var lit = Math.round(sp * words.length);
      words.forEach(function (w, i) { w.classList.toggle("is-lit", i < lit); });
    }
  }
  window.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  /* ---------- Nástup obsahu při scrollu ---------- */
  var reveals = document.querySelectorAll("[data-reveal]");
  if (!reduce && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ---------- Počítadla ---------- */
  var counters = document.querySelectorAll("[data-count]");
  if (counters.length && !reduce && "IntersectionObserver" in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target, target = parseInt(el.getAttribute("data-count"), 10), start = null;
        cio.unobserve(el);
        function step(ts) {
          if (!start) start = ts;
          var k = Math.min((ts - start) / 1600, 1);
          el.textContent = String(Math.round(target * (1 - Math.pow(1 - k, 3))));
          if (k < 1) requestAnimationFrame(step);
        }
        el.textContent = "0";
        requestAnimationFrame(step);
      });
    }, { threshold: 0.5 });
    counters.forEach(function (el) { cio.observe(el); });
  }

  /* ---------- Rotující slova ---------- */
  document.querySelectorAll("[data-rotator]").forEach(function (box) {
    var items = box.querySelectorAll(".rotator__list li");
    if (reduce || items.length < 2) { box.classList.add("rotator--static"); items.forEach(function (li) { li.classList.remove("is-active"); }); return; }
    var i = 0, timer = null;
    function tick() {
      items[i].classList.remove("is-active");
      i = (i + 1) % items.length;
      items[i].classList.add("is-active");
    }
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (en) {
        if (en[0].isIntersecting) { if (!timer) timer = setInterval(tick, 2000); }
        else { clearInterval(timer); timer = null; }
      }).observe(box);
    } else { timer = setInterval(tick, 2000); }
  });

  /* ---------- Světlo pod kurzorem na kartách ---------- */
  if (!reduce && window.matchMedia("(hover: hover)").matches) {
    document.querySelectorAll(".card").forEach(function (card) {
      card.addEventListener("pointermove", function (e) {
        var r = card.getBoundingClientRect();
        card.style.setProperty("--mx", (e.clientX - r.left) + "px");
        card.style.setProperty("--my", (e.clientY - r.top) + "px");
      });
    });
  }

  /* ---------- Posuvník před/po ---------- */
  document.querySelectorAll(".ba").forEach(function (ba) {
    var range = ba.querySelector(".ba__range");
    if (!range) return;
    function update() {
      ba.style.setProperty("--pos", range.value + "%");
      range.setAttribute("aria-valuetext", "Před " + range.value + " %, po " + (100 - range.value) + " %");
    }
    range.addEventListener("input", update);
    update();
  });

  /* ---------- Lightbox galerie ---------- */
  var lightbox = document.getElementById("lightbox");
  if (lightbox && typeof lightbox.showModal === "function") {
    var lbImg = lightbox.querySelector("img");
    var lastTrigger = null;
    document.querySelectorAll("[data-lightbox]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        lastTrigger = btn;
        lbImg.src = btn.getAttribute("data-lightbox");
        lbImg.alt = btn.querySelector("img") ? btn.querySelector("img").alt : "";
        lightbox.showModal();
      });
    });
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox || e.target.classList.contains("lightbox__inner") || e.target.closest(".lightbox__close")) lightbox.close();
    });
    lightbox.addEventListener("close", function () {
      lbImg.removeAttribute("src");
      if (lastTrigger) lastTrigger.focus();
    });
  }

  /* ---------- Poptávkový formulář ---------- */
  var MESSAGES = {
    name: "Vyplňte prosím své jméno.",
    phone: "Zadejte prosím telefonní číslo (alespoň 9 číslic).",
    email: "Zadejte prosím platný e-mail, například jan.novak@email.cz.",
    contactAny: "Vyplňte prosím telefon nebo e-mail, abychom se vám mohli ozvat.",
    service: "Vyberte prosím, o jakou službu máte zájem.",
    consent: "Bez souhlasu se zpracováním údajů vám bohužel nemůžeme odpovědět."
  };

  function setError(form, name, msg) {
    var input = form.elements[name];
    if (!input) return;
    var field = input.closest(".field") || input.closest(".check");
    var err = form.querySelector('[data-error-for="' + name + '"]');
    if (field) field.classList.toggle("is-invalid", !!msg);
    input.setAttribute("aria-invalid", msg ? "true" : "false");
    if (err) err.textContent = msg || "";
  }

  function validate(form) {
    var errors = {};
    var name = form.elements.jmeno.value.trim();
    var phone = form.elements.telefon.value.trim();
    var email = form.elements.email.value.trim();
    var digits = phone.replace(/\D/g, "");

    if (name.length < 2) errors.jmeno = MESSAGES.name;
    if (!phone && !email) {
      errors.telefon = MESSAGES.contactAny;
    } else {
      if (phone && (digits.length < 9 || digits.length > 15 || /[^\d\s+()\-/]/.test(phone))) errors.telefon = MESSAGES.phone;
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errors.email = MESSAGES.email;
    }
    if (!form.elements.sluzba.value) errors.sluzba = MESSAGES.service;
    if (!form.elements.souhlas.checked) errors.souhlas = MESSAGES.consent;

    ["jmeno", "telefon", "email", "sluzba", "souhlas"].forEach(function (k) { setError(form, k, errors[k]); });
    return errors;
  }

  function buildMailto(form) {
    var f = form.elements;
    var serviceText = f.sluzba.options[f.sluzba.selectedIndex] ? f.sluzba.options[f.sluzba.selectedIndex].text : "";
    var subject = "Poptávka z webu – " + serviceText;
    var body = [
      "Jméno: " + f.jmeno.value.trim(),
      "Telefon: " + f.telefon.value.trim(),
      "E-mail: " + f.email.value.trim(),
      "Služba: " + serviceText,
      "Lokalita: " + f.lokalita.value.trim(),
      "",
      "Popis:",
      f.zprava.value.trim(),
      "",
      "Odesláno ze stránky: " + window.location.href
    ].join("\n");
    return "mailto:" + SVAMI_CONFIG.FALLBACK_EMAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
  }

  function showStatus(form, type, html) {
    var box = form.querySelector(".form__status");
    if (!box) return;
    box.className = "form__status form__status--" + type;
    box.innerHTML = html;
    box.setAttribute("tabindex", "-1");
    box.focus({ preventScroll: false });
  }

  var phoneLink = '<a href="tel:' + SVAMI_CONFIG.PHONE_LINK + '">' + SVAMI_CONFIG.PHONE_DISPLAY + "</a>";
  var mailLink = '<a href="mailto:' + SVAMI_CONFIG.FALLBACK_EMAIL + '">' + SVAMI_CONFIG.FALLBACK_EMAIL + "</a>";

  function trackLead(service) {
    try {
      if (typeof window.gtag === "function") window.gtag("event", "generate_lead", { service: service });
      if (typeof window.fbq === "function") window.fbq("track", "Lead");
    } catch (e) { /* měření nesmí rozbít formulář */ }
  }

  document.querySelectorAll("form[data-lead-form]").forEach(function (form) {
    form.setAttribute("novalidate", "");

    form.addEventListener("input", function (e) {
      var n = e.target.name;
      if (n && e.target.getAttribute("aria-invalid") === "true") setError(form, n, "");
      if ((n === "telefon" || n === "email") && form.elements.telefon.getAttribute("aria-invalid") === "true") setError(form, "telefon", "");
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();

      // Honeypot – boti vyplní skryté pole, lidé ne.
      if (form.elements.web && form.elements.web.value) return;

      var errors = validate(form);
      var keys = Object.keys(errors);
      if (keys.length) {
        showStatus(form, "error", "Formulář obsahuje chyby. Opravte prosím zvýrazněná pole.");
        var firstInvalid = form.elements[keys[0]];
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      var service = form.elements.sluzba.value;
      var mailto = buildMailto(form);

      if (!SVAMI_CONFIG.FORM_ENDPOINT) {
        // Endpoint zatím není nastaven – poptávku pošleme přes e-mailového klienta.
        trackLead(service);
        showStatus(form, "ok",
          "<strong>Děkujeme!</strong> Otevírá se váš e-mailový program s předvyplněnou poptávkou – stačí ji odeslat. " +
          'Pokud se neotevřel, <a href="' + mailto + '">klikněte sem</a>, napište nám na ' + mailLink + " nebo zavolejte na " + phoneLink + ".");
        window.location.href = mailto;
        return;
      }

      var btn = form.querySelector('[type="submit"]');
      var btnText = btn ? btn.innerHTML : "";
      if (btn) { btn.disabled = true; btn.textContent = "Odesílám…"; }

      var data = new FormData(form);
      data.append("stranka", window.location.href);

      fetch(SVAMI_CONFIG.FORM_ENDPOINT, { method: "POST", body: data, headers: { Accept: "application/json" } })
        .then(function (res) {
          if (!res.ok) throw new Error("HTTP " + res.status);
          trackLead(service);
          form.reset();
          if (SVAMI_CONFIG.THANK_YOU_URL) {
            window.location.href = SVAMI_CONFIG.THANK_YOU_URL;
          } else {
            showStatus(form, "ok", "<strong>Děkujeme, poptávku jsme přijali.</strong> Ozveme se vám co nejdříve.");
          }
        })
        .catch(function () {
          showStatus(form, "error",
            "Poptávku se nepodařilo odeslat. Prosím <a href=\"" + mailto + "\">odešlete ji e-mailem</a> (otevře se předvyplněná), " +
            "nebo nám zavolejte na " + phoneLink + ".");
        })
        .finally(function () {
          if (btn) { btn.disabled = false; btn.innerHTML = btnText; }
        });
    });
  });

  /* ---------- Cookies a souhlas ---------- */
  var CONSENT_KEY = "svami-consent-v1";
  var banner = document.getElementById("cookie");

  function readConsent() {
    try { return JSON.parse(localStorage.getItem(CONSENT_KEY)); } catch (e) { return null; }
  }
  function saveConsent(c) {
    c.date = new Date().toISOString();
    try { localStorage.setItem(CONSENT_KEY, JSON.stringify(c)); } catch (e) { /* soukromý režim */ }
    applyConsent(c);
  }

  function loadScript(src) {
    var s = document.createElement("script");
    s.async = true;
    s.src = src;
    document.head.appendChild(s);
  }

  var analyticsLoaded = false;
  var marketingLoaded = false;
  function applyConsent(c) {
    if (!c) return;
    if (c.analytics && SVAMI_CONFIG.GA4_ID && !analyticsLoaded) {
      analyticsLoaded = true;
      loadScript("https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(SVAMI_CONFIG.GA4_ID));
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag("js", new Date());
      window.gtag("config", SVAMI_CONFIG.GA4_ID, { anonymize_ip: true });
    }
    if (c.marketing && SVAMI_CONFIG.META_PIXEL_ID && !marketingLoaded) {
      marketingLoaded = true;
      /* Meta Pixel – standardní inicializační kód */
      (function (f, b, e, v, n, t, s) {
        if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
        if (!f._fbq) f._fbq = n; n.push = n; n.loaded = true; n.version = "2.0"; n.queue = [];
        t = b.createElement(e); t.async = true; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
      })(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
      window.fbq("init", SVAMI_CONFIG.META_PIXEL_ID);
      window.fbq("track", "PageView");
    }
    if (c.media) document.querySelectorAll("[data-map]").forEach(loadMap);
  }

  function loadMap(box) {
    if (box.querySelector("iframe")) return;
    var iframe = document.createElement("iframe");
    iframe.src = box.getAttribute("data-map");
    iframe.title = box.getAttribute("data-map-title") || "Mapa";
    iframe.loading = "lazy";
    iframe.referrerPolicy = "no-referrer-when-downgrade";
    iframe.setAttribute("allowfullscreen", "");
    var ph = box.querySelector(".map__placeholder");
    if (ph) ph.remove();
    box.appendChild(iframe);
  }

  function openBanner(showPrefs) {
    if (!banner) return;
    var c = readConsent() || {};
    banner.querySelectorAll("[data-consent]").forEach(function (inp) {
      inp.checked = !!c[inp.getAttribute("data-consent")];
    });
    var prefs = banner.querySelector(".cookie__prefs");
    if (prefs) prefs.hidden = !showPrefs;
    var saveBtn = banner.querySelector('[data-cookie="save"]');
    var prefsBtn = banner.querySelector('[data-cookie="prefs"]');
    if (saveBtn) saveBtn.hidden = !showPrefs;
    if (prefsBtn) prefsBtn.hidden = !!showPrefs;
    banner.hidden = false;
  }
  function closeBanner() { if (banner) banner.hidden = true; }

  if (banner) {
    banner.addEventListener("click", function (e) {
      var b = e.target.closest("[data-cookie]");
      if (!b) return;
      var action = b.getAttribute("data-cookie");
      if (action === "accept") { saveConsent({ necessary: true, analytics: true, marketing: true, media: true }); closeBanner(); }
      if (action === "reject") { saveConsent({ necessary: true, analytics: false, marketing: false, media: false }); closeBanner(); }
      if (action === "prefs") { openBanner(true); }
      if (action === "save") {
        var c = { necessary: true };
        banner.querySelectorAll("[data-consent]").forEach(function (inp) { c[inp.getAttribute("data-consent")] = inp.checked; });
        saveConsent(c);
        closeBanner();
      }
    });
    var existing = readConsent();
    if (existing) applyConsent(existing); else openBanner(false);
  }

  document.querySelectorAll("[data-open-cookies]").forEach(function (b) {
    b.addEventListener("click", function () { openBanner(true); });
  });

  // Tlačítko „Zobrazit mapu“ = souhlas s externím obsahem (mapy).
  document.querySelectorAll("[data-map-consent]").forEach(function (b) {
    b.addEventListener("click", function () {
      var c = readConsent() || { necessary: true, analytics: false, marketing: false };
      c.media = true;
      saveConsent(c);
      closeBanner();
    });
  });

  /* ---------- Rok v patičce ---------- */
  document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
