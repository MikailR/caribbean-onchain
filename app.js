(function () {
  "use strict";
  var D = window.CO;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var ARROW = '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var OUT = '<svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path d="M5 11 11 5M6 5h5v5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  // Tiles behind full-bleed app icons take the icon's own edge colour.
  var TILE = { guap: "#121212", naytive: "#050505", wam: "#b44dff", spotpay: "#8c52ff", opensea: "#ffffff" };

  function logo(o, tag, attrs) {
    var bg = TILE[o.logo] || o.color;
    return "<" + tag + ' class="logo" data-l="' + o.logo + '" style="background:' + bg + '"' + (attrs || "") + '><img src="assets/logos/' + o.logo + '.png" alt="" loading="lazy"></' + tag + ">";
  }
  function fund(c) { return '<span class="fund ' + (c.confirmed ? "yes" : "") + '"><i aria-hidden="true"></i>' + esc(c.funding) + "</span>"; }

  /* ---------- hero dock ---------- */
  $("#dock").innerHTML = D.companies.map(function (c) {
    return '<button class="dock-i" data-company="' + c.id + '" data-label="' + esc(c.name) + '" aria-label="View ' + esc(c.name) + ' profile">' + logo(c, "span") + "</button>";
  }).join("") + '<span class="sep" aria-hidden="true"></span>' + D.contributors.map(function (p) {
    return '<a class="dock-i" href="#' + p.id + '" data-label="' + esc(p.org) + '" aria-label="' + esc(p.name) + ", " + esc(p.org) + '">' + logo(p, "span") + "</a>";
  }).join("");

  /* ---------- directory ---------- */
  var grid = $("#companyGrid"), search = $("#search"), meta = $("#resultsMeta"), empty = $("#empty");
  var filter = "all", shown = D.companies.slice();

  function render() {
    var term = search.value.trim().toLowerCase();
    shown = D.companies.filter(function (c) {
      var hay = [c.name, c.sector, c.description, c.funding].concat(c.founders.reduce(function (a, f) { return a.concat([f.name, f.school, f.bio]); }, [])).join(" ").toLowerCase();
      return (filter === "all" || c.group === filter) && hay.indexOf(term) !== -1;
    });
    grid.innerHTML = shown.map(function (c, i) {
      return '<article class="card" style="--i:' + i + '">' +
        '<div class="card-top">' + logo(c, "a", ' href="' + c.website + '" target="_blank" rel="noopener" aria-label="Visit ' + esc(c.name) + ' website"') +
        '<span class="go" aria-hidden="true">' + ARROW + "</span></div>" +
        "<h3>" + esc(c.name) + '</h3><p class="sector">' + esc(c.sector) + "</p>" +
        '<p class="desc">' + esc(c.description) + "</p>" +
        '<ul class="founders">' + c.founders.map(function (f) {
          return '<li><span class="av" aria-hidden="true">' + f.initials + "</span><span><strong>" + esc(f.name) + "</strong><small>" + esc(f.school) + "</small></span></li>";
        }).join("") + "</ul>" +
        '<div class="card-foot">' + fund(c) + '<button class="open" data-company="' + c.id + '" aria-label="View ' + esc(c.name) + ' profile">View profile</button></div></article>';
    }).join("");
    meta.textContent = "Showing " + shown.length + " of " + D.companies.length + " companies";
    empty.hidden = shown.length > 0;
  }

  var seg = $("#filters"), thumb = $(".thumb", seg);
  function moveThumb() {
    var b = $(".filter.active", seg);
    thumb.style.width = b.offsetWidth + "px"; thumb.style.height = b.offsetHeight + "px";
    thumb.style.transform = "translate(" + b.offsetLeft + "px," + b.offsetTop + "px)";
  }
  seg.addEventListener("click", function (e) {
    var b = e.target.closest(".filter"); if (!b) return;
    filter = b.dataset.filter;
    $$(".filter").forEach(function (x) { x.classList.toggle("active", x === b); x.setAttribute("aria-pressed", String(x === b)); });
    moveThumb(); render();
  });
  search.addEventListener("input", render);
  $("#reset").addEventListener("click", function () { search.value = ""; $('.filter[data-filter="all"]').click(); search.focus(); });
  window.addEventListener("resize", moveThumb);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(moveThumb);
  grid.addEventListener("pointermove", function (e) {
    var c = e.target.closest(".card"); if (!c) return;
    var r = c.getBoundingClientRect();
    c.style.setProperty("--mx", e.clientX - r.left + "px"); c.style.setProperty("--my", e.clientY - r.top + "px");
  });

  /* ---------- contributors ---------- */
  $("#contributorsGrid").innerHTML = D.contributors.map(function (p, i) {
    return '<article class="person" id="' + p.id + '" data-reveal style="--i:' + i + '">' +
      '<div class="person-top">' + logo(p, "a", ' href="' + p.orgUrl + '" target="_blank" rel="noopener" aria-label="Visit ' + esc(p.org) + '"') + '<span class="org">' + esc(p.org) + "</span></div>" +
      "<h3>" + esc(p.name) + '</h3><p class="role">' + esc(p.role) + "</p>" +
      '<p class="bio">' + esc(p.bio) + "</p>" +
      "<dl><div><dt>Focus</dt><dd>" + esc(p.focus) + "</dd></div><div><dt>Education</dt><dd>" + esc(p.education) + "</dd></div></dl>" +
      '<a class="link" href="' + p.url + '" target="_blank" rel="noopener" aria-label="View ' + esc(p.name) + ' professional profile">View profile ' + OUT + "</a></article>";
  }).join("");

  /* ---------- universities ---------- */
  $("#universities").innerHTML = D.universities.map(function (u) {
    return '<div class="uni"><span class="sigil" aria-hidden="true">' + u[0] + "</span><div><strong>" + esc(u[1]) + "</strong><small>" + esc(u[2]) + '</small></div><span class="country">' + esc(u[3]) + "</span></div>";
  }).join("");

  /* ---------- capital bar <-> key ---------- */
  var bar = $("#fundBar"), key = $("#fundKey");
  function hl(k) {
    bar.classList.toggle("dim", k !== null);
    $$("i", bar).forEach(function (x) { x.classList.toggle("on", x.dataset.k === k); });
    $$("li", key).forEach(function (x) { x.classList.toggle("on", x.dataset.k === k); });
  }
  [bar, key].forEach(function (el) {
    el.addEventListener("pointerover", function (e) { var t = e.target.closest("[data-k]"); if (t) hl(t.dataset.k); });
    el.addEventListener("pointerleave", function () { hl(null); });
  });

  /* ---------- profile dialog ---------- */
  var dialog = $("#profileDialog"), body = $("#dialogContent"), current = null, opener = null;
  function fill(c) {
    current = c;
    var list = shown.indexOf(c) !== -1 ? shown : D.companies;
    $("#dlgCount").textContent = (list.indexOf(c) + 1) + " of " + list.length;
    body.innerHTML =
      '<div class="p-top">' + logo(c, "a", ' href="' + c.website + '" target="_blank" rel="noopener" aria-label="Visit ' + esc(c.name) + ' website"') +
      '<div><h2 id="dlgTitle">' + esc(c.name) + '</h2><p class="sector">' + esc(c.sector) + "</p></div></div>" +
      '<p class="p-desc">' + esc(c.description) + "</p>" +
      '<div class="p-facts">' + fund(c) + "<span>" + esc(D.groups[c.group]) + "</span></div>" +
      '<p class="p-extra">' + esc(c.extra) + "</p>" +
      '<h3 class="p-h">' + (c.founders.length > 1 ? "Founders" : "Founder") + "</h3>" +
      c.founders.map(function (f) {
        return '<div class="p-f"><span class="av" aria-hidden="true">' + f.initials + "</span><div><h3>" + esc(f.name) + '</h3><span class="school">' + esc(f.school) + "</span><p>" + esc(f.bio) + "</p>" +
          (f.source ? '<a class="link" href="' + f.source[1] + '" target="_blank" rel="noopener">' + esc(f.source[0]) + " " + OUT + "</a>" : "") + "</div></div>";
      }).join("") +
      '<div class="p-links"><a href="' + c.website + '" target="_blank" rel="noopener">Company website ' + OUT + "</a>" +
      c.sources.map(function (s) { return '<a href="' + s[1] + '" target="_blank" rel="noopener">' + esc(s[0]) + " " + OUT + "</a>"; }).join("") + "</div>";
    body.scrollTop = 0;
    body.classList.remove("swap"); void body.offsetWidth; body.classList.add("swap");
    try { history.replaceState(null, "", "#" + c.id); } catch (e) {}
  }
  function open(id, from) {
    var c = D.companies.filter(function (x) { return x.id === id; })[0]; if (!c) return;
    opener = from || null; fill(c);
    if (!dialog.open) dialog.showModal();
  }
  function step(n) {
    var list = shown.indexOf(current) !== -1 ? shown : D.companies;
    fill(list[(list.indexOf(current) + n + list.length) % list.length]);
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-company]"); if (b) open(b.dataset.company, b);
  });
  $("#dlgPrev").addEventListener("click", function () { step(-1); });
  $("#dlgNext").addEventListener("click", function () { step(1); });
  $(".close", dialog).addEventListener("click", function () { dialog.close(); });
  dialog.addEventListener("click", function (e) { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight") step(1); else if (e.key === "ArrowLeft") step(-1);
  });
  dialog.addEventListener("close", function () {
    try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {}
    if (opener && document.contains(opener)) opener.focus();
  });

  /* ---------- nav ---------- */
  var top = $("#bar"), menu = $("#menu"), nav = $("#nav");
  function onScroll() { top.classList.toggle("stuck", window.scrollY > 8); if (window.scrollY < 300) $$("a.on", nav).forEach(function (a) { a.classList.remove("on"); }); }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
  function setMenu(o) { top.classList.toggle("open", o); menu.setAttribute("aria-expanded", String(o)); }
  menu.addEventListener("click", function () { setMenu(!top.classList.contains("open")); });
  nav.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });

  render(); moveThumb();

  /* ---------- reveals + active section ---------- */
  var targets = $$("[data-reveal]");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    targets.forEach(function (t) { io.observe(t); });
    var links = $$("a", nav);
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (en.isIntersecting) links.forEach(function (a) { a.classList.toggle("on", a.getAttribute("href") === "#" + en.target.id); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    ["directory", "contributors", "talent", "capital", "about"].forEach(function (id) { so.observe(document.getElementById(id)); });
  } else targets.forEach(function (t) { t.classList.add("in"); });

  var h = location.hash.slice(1);
  if (h && D.companies.some(function (c) { return c.id === h; })) open(h);
})();
