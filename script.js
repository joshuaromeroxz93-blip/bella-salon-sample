/* Bella Salon – sample site
   Reads the SITE settings at the top of index.html and fills in the page.
   You normally do NOT need to edit this file. */
(function () {
  "use strict";

  var S = window.SITE || {};
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };

  /* ---------- 1. Fill in text from SITE settings ---------- */
  $$("[data-site]").forEach(function (el) {
    var key = el.getAttribute("data-site");
    if (S[key] != null) el.textContent = S[key];
  });

  /* ---------- 2. Links ---------- */
  var links = {
    messenger: S.messengerLink,
    facebook: S.facebookLink,
    call: S.phoneDial ? "tel:" + S.phoneDial : null
  };
  $$("[data-link]").forEach(function (el) {
    var url = links[el.getAttribute("data-link")];
    if (url) el.setAttribute("href", url);
  });

  /* ---------- 3. Page/brand name pieces ---------- */
  if (S.name) {
    var logo = $(".logo");
    var mark = $(".logo-mark");
    if (logo) logo.setAttribute("aria-label", S.name + " – home");
    if (mark) mark.textContent = S.name.charAt(0).toUpperCase();
  }

  /* ---------- 4. Services ---------- */
  var grid = $("#serviceGrid");
  if (grid && Array.isArray(S.services)) {
    grid.innerHTML = S.services.map(function (s) {
      return (
        '<article class="service-card">' +
          '<div class="service-icon"><svg class="icon" aria-hidden="true"><use href="#i-' + esc(s.icon || "sparkle") + '"/></svg></div>' +
          '<div><h3>' + esc(s.name) + '</h3><p>' + esc(s.desc || "") + '</p></div>' +
          '<div class="price">' + esc(s.price) + '</div>' +
        '</article>'
      );
    }).join("");
  }
  var pn = $("#pricesNote");
  if (pn) pn.textContent = S.pricesNote || "";

  /* ---------- 5. Opening hours ---------- */
  var hoursEl = $("#hoursList");
  if (hoursEl && Array.isArray(S.hours)) {
    hoursEl.innerHTML = S.hours.map(function (h) {
      return "<div><dt>" + esc(h.label) + "</dt><dd>" + esc(h.time) + "</dd></div>";
    }).join("");
  }

  /* ---------- 6. Google Map ---------- */
  var map = $("#mapFrame");
  if (map && S.mapsQuery) {
    map.src = "https://www.google.com/maps?q=" + encodeURIComponent(S.mapsQuery) + "&output=embed";
    map.title = "Map of " + S.mapsQuery;
  }

  /* ---------- 7. "Open now" badge (uses Philippine time) ---------- */
  var badge = $("#openBadge");
  if (badge && Array.isArray(S.hours)) {
    try {
      var parts = new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Manila", weekday: "short", hour: "numeric", hour12: false
      }).formatToParts(new Date());
      var wd = parts.filter(function (p) { return p.type === "weekday"; })[0].value;
      var hr = parseInt(parts.filter(function (p) { return p.type === "hour"; })[0].value, 10) % 24;
      var dayNum = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[wd];
      var today = S.hours.filter(function (h) { return h.days.indexOf(dayNum) !== -1; })[0];
      var open = today && hr >= today.open && hr < today.close;
      badge.textContent = open
        ? "Open now · until " + fmt(today.close)
        : "Closed now" + (today && hr < today.open ? " · opens " + fmt(today.open) + " today" : "");
      badge.classList.toggle("is-open", !!open);
      badge.hidden = false;
    } catch (e) { /* older browser: just leave the badge hidden */ }
  }
  function fmt(h) { return (h % 12 || 12) + (h < 12 ? " AM" : " PM"); }

  /* ---------- 8. Footer year ---------- */
  var yr = $("#year");
  if (yr) yr.textContent = new Date().getFullYear();

  /* ---------- 9. Mobile menu (hamburger) ---------- */
  var toggle = $("#navToggle");
  var nav = $("#siteNav");
  function setMenu(open) {
    nav.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }
  toggle.addEventListener("click", function () {
    setMenu(toggle.getAttribute("aria-expanded") !== "true");
  });
  $$("a", nav).forEach(function (a) {
    a.addEventListener("click", function () { setMenu(false); });   // close after tapping a link
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { setMenu(false); toggle.focus(); }
  });
  document.addEventListener("click", function (e) {                 // tap outside closes menu
    if (!nav.contains(e.target) && !toggle.contains(e.target)) setMenu(false);
  });

  /* ---------- 10. Highlight current section in the menu ---------- */
  if ("IntersectionObserver" in window) {
    var map2 = {};
    $$(".site-nav a").forEach(function (a) { map2[a.getAttribute("href").slice(1)] = a; });
    var targets = { home: "home", services: "services", gallery: "gallery", reviews: "reviews", location: "contact", contact: "contact" };
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        $$(".site-nav a").forEach(function (a) { a.classList.remove("active"); });
        var link = map2[targets[en.target.id]];
        if (link) link.classList.add("active");
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(targets).forEach(function (id) { var s = document.getElementById(id); if (s) io.observe(s); });
  }
})();
