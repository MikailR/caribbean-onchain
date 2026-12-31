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

  /* ---------- calendar ---------- */
  var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  var STAR = '<svg viewBox="0 0 16 16" width="12" height="12" role="img" aria-label="In my itinerary"><path d="m8 1.6 1.9 4.1 4.5.5-3.3 3 .9 4.4L8 11.4l-4 2.2.9-4.4-3.3-3 4.5-.5z" fill="currentColor"/></svg>';
  var now = new Date(), today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  var toDate = function (s) { var p = s.split("-").map(Number); return new Date(p[0], p[1] - 1, p[2]); }; // local time, not UTC
  var prepare = function (e) {
    var o = Object.assign({}, e), p;
    if (e.month) { p = e.month.split("-").map(Number); o.from = new Date(p[0], p[1] - 1, 1); o.to = new Date(p[0], p[1], 0); }
    else { o.from = toDate(e.start); o.to = toDate(e.end || e.start); }
    o.long = o.from.getMonth() !== o.to.getMonth();
    return o;
  };
  var byDate = function (a, b) { return a.from - b.from; };
  var publicEvents = D.events.map(prepare).sort(byDate), events = publicEvents; // events also holds private entries once a member signs in
  var LOCK = '<svg viewBox="0 0 12 14" width="10" height="12" role="img" aria-label="Members only"><path d="M3 6V4a3 3 0 0 1 6 0v2" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="1" y="6" width="10" height="7" rx="1.5" fill="currentColor"/></svg>';
  var SAVE_KEY = "co-itinerary-2027", saved = [];
  try { saved = JSON.parse(localStorage.getItem(SAVE_KEY)) || []; } catch (e) {}
  var isSaved = function (e) { return saved.indexOf(e.id) !== -1; };
  var year = $("#year"), detail = $("#calDetail"), calSeg = $("#calFilters"), calThumb = $(".thumb", calSeg), calType = "all";
  var upNext = function () { return events.filter(function (e) { return e.to >= today && (!e.request || e.request === "approved"); })[0]; };
  var picked = upNext() || events[events.length - 1];
  var mon = function (d) { return MONTHS[d.getMonth()].slice(0, 3); };

  function dates(e) {
    if (e.month) return "TBA";
    if (e.long) return e.from.getDate() + "\u00a0" + mon(e.from) + " – " + e.to.getDate() + "\u00a0" + mon(e.to);
    return e.end ? e.from.getDate() + "–" + e.to.getDate() : String(e.from.getDate());
  }
  function countdown(e) {
    if (e.to < today) return "Finished";
    if (e.month) return "";
    var n = Math.round((e.from - today) / 864e5);
    return n <= 0 ? "Happening now" : n === 1 ? "Tomorrow" : "In " + n + " days";
  }
  function calList() {
    return events.filter(function (e) { return calType === "all" || (calType === "saved" ? isSaved(e) : e.type === calType); });
  }
  function googleLink(e) {
    var stamp = function (d) { return d.getFullYear() + ("0" + (d.getMonth() + 1)).slice(-2) + ("0" + d.getDate()).slice(-2); };
    var end = new Date(e.to.getFullYear(), e.to.getMonth(), e.to.getDate() + 1); // Google's end date is exclusive
    return "https://calendar.google.com/calendar/render?action=TEMPLATE&text=" + encodeURIComponent(e.name) + "&dates=" + stamp(e.from) + "/" + stamp(end) +
      "&location=" + encodeURIComponent(e.place) + "&details=" + encodeURIComponent(e.url || e.about);
  }
  function renderDetail() {
    var e = picked, on;
    $("#calPrev").disabled = $("#calNext").disabled = calList().length < 2;
    if (!e) { detail.innerHTML = '<p class="stop-none">Your itinerary is empty. Choose “All events”, pick one and select “Add to my itinerary”.</p>'; return; }
    on = isSaved(e);
    detail.innerHTML =
      '<div class="stop-date' + (e.long || e.month ? " long" : "") + '"><strong>' + (e.month ? MONTHS[e.from.getMonth()] : dates(e)) + "</strong><span>" +
      (e.long || e.month ? "" : MONTHS[e.from.getMonth()] + " ") + e.from.getFullYear() + (countdown(e) ? "<br>" + countdown(e) : "") + "</span></div>" +
      "<div>" + (e.access && !e.request ? '<span class="stop-flag lock">' + LOCK + " Members only</span>" : "") + (e.flag ? '<span class="stop-flag">' + esc(e.flag) + "</span>" : "") + "<h3>" + esc(e.name) + '</h3><p class="sector">' + esc(e.place) + '</p><p class="desc">' + esc(e.about) + "</p></div>" +
      '<div class="stop-act">' + (e.cancel ? '<button class="quiet" data-cancel="' + esc(e.cancel) + '">Cancel request</button>' : "") + '<button id="calSave" aria-pressed="' + on + '">' + (on ? STAR + " In my itinerary" : "Add to my itinerary") + "</button>" +
      (e.month || e.flag ? "" : '<a href="' + esc(googleLink(e)) + '" target="_blank" rel="noopener">Add to Google Calendar</a>') +
      (e.url ? '<a href="' + esc(e.url) + '" target="_blank" rel="noopener">More about this event ' + OUT + "</a>" : "") + "</div>";
  }
  function renderCalendar() {
    var list = calList();
    if (list.indexOf(picked) === -1) picked = list.filter(function (e) { return e.to >= today; })[0] || list[0] || null;
    $("#calCount").textContent = events.filter(isSaved).length;
    year.innerHTML = MONTHS.map(function (m, i) {
      var here = list.filter(function (e) { return e.from.getMonth() <= i && e.to.getMonth() >= i; });
      return '<div class="month' + (here.length ? "" : " none") + (today.getFullYear() === 2027 && today.getMonth() === i ? " now" : "") + '"><h3 aria-label="' + m + '">' + m.slice(0, 3) + "</h3>" +
        here.map(function (e) {
          var when = !e.long ? dates(e) : i === e.from.getMonth() ? "From " + e.from.getDate() : i === e.to.getMonth() ? "Until " + e.to.getDate() : "All month";
          return '<button class="ev t-' + e.type + (e.to < today ? " past" : "") + (e.request === "pending" ? " pending" : "") + '" data-event="' + esc(e.id) + '" aria-pressed="' + (e === picked) + '"><span><i aria-hidden="true"></i>' + when + (isSaved(e) ? STAR : "") + (e.access ? LOCK : "") + "</span>" + esc(e.short) + "</button>";
        }).join("") + "</div>";
    }).join("");
    renderDetail(); moveCalThumb();
  }
  function moveCalThumb() {
    var b = $(".active", calSeg);
    calThumb.style.width = b.offsetWidth + "px"; calThumb.style.height = b.offsetHeight + "px";
    calThumb.style.transform = "translate(" + b.offsetLeft + "px," + b.offsetTop + "px)";
  }
  function showPicked(smooth) {
    var b = $("[aria-pressed=true]", year); if (!b) return;
    var c = b.parentElement, left = c.getBoundingClientRect().left - year.getBoundingClientRect().left + year.scrollLeft - (year.clientWidth - c.offsetWidth) / 2;
    year.scrollTo({ left: left, behavior: smooth && !matchMedia("(prefers-reduced-motion:reduce)").matches ? "smooth" : "auto" });
  }
  function pick(e) {
    picked = e;
    $$(".ev", year).forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.event === e.id)); });
    renderDetail(); showPicked(true);
  }
  function calStep(n) { var l = calList(); if (l.length) pick(l[(l.indexOf(picked) + n + l.length) % l.length]); }
  calSeg.addEventListener("click", function (e) {
    var b = e.target.closest(".cal-filter"); if (!b) return;
    calType = b.dataset.type;
    $$(".cal-filter", calSeg).forEach(function (x) { x.classList.toggle("active", x === b); x.setAttribute("aria-pressed", String(x === b)); });
    renderCalendar(); showPicked();
  });
  year.addEventListener("click", function (e) {
    var b = e.target.closest("[data-event]"); if (!b) return;
    pick(events.filter(function (x) { return x.id === b.dataset.event; })[0]);
  });
  $("#calPrev").addEventListener("click", function () { calStep(-1); });
  $("#calNext").addEventListener("click", function () { calStep(1); });
  detail.addEventListener("click", function (e) {
    if (!e.target.closest("#calSave")) return;
    if (isSaved(picked)) saved.splice(saved.indexOf(picked.id), 1); else saved.push(picked.id);
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(saved)); } catch (err) {}
    var x = year.scrollLeft; renderCalendar(); year.scrollLeft = x;
    var s = $("#calSave"); if (s) s.focus({ preventScroll: true });
  });
  window.addEventListener("resize", moveCalThumb);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(moveCalThumb);
  var dated = function (e) { return e.month ? MONTHS[e.from.getMonth()] : dates(e) + (e.long ? "" : " " + mon(e.from)); };
  function renderNext() {
    var n = upNext(), el = $("#nextUp");
    el.hidden = !n;
    if (n) el.innerHTML = "<span>Next up: <b>" + esc(n.short) + "</b>, " + dated(n) + "</span>" + ARROW;
  }
  renderNext(); renderCalendar(); showPicked();
  // Used by members.js
  D.calendar = {
    setPrivate: function (list) {
      var keep = picked && picked.id;
      events = publicEvents.concat(list.map(prepare)).sort(byDate);
      picked = events.filter(function (e) { return e.id === keep; })[0] || upNext() || events[events.length - 1];
      var x = year.scrollLeft; renderNext(); renderCalendar(); year.scrollLeft = x;
    },
    show: function (id) {
      var e = events.filter(function (x) { return x.id === id; })[0]; if (!e) return;
      if (calList().indexOf(e) === -1) $('[data-type="all"]', calSeg).click();
      pick(e); detail.scrollIntoView({ block: "nearest" });
    },
    between: function (a, b) {
      var from = toDate(a), to = toDate(b);
      return events.filter(function (e) { return !e.month && e.request !== "declined" && e.from <= to && e.to >= from; }).map(function (e) { return e.short + " (" + dated(e) + ")"; });
    }
  };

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
    ["calendar", "directory", "contributors", "talent", "capital", "about"].forEach(function (id) { so.observe(document.getElementById(id)); });
  } else targets.forEach(function (t) { t.classList.add("in"); });

  var h = location.hash.slice(1);
  if (h && D.companies.some(function (c) { return c.id === h; })) open(h);
})();
