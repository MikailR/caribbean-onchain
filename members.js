/* Members area: Google sign-in, private calendar entries and hosting requests.
   Talks to Supabase with plain fetch, so there are no outside scripts. */
(function () {
  "use strict";
  var C = window.CO_MEMBERS || {};
  if (!C.url || !C.key) return; // not set up yet: the public site works as usual

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var cal = window.CO.calendar;
  var SESSION = "co-member-session", VERIFIER = "co-member-verifier", DRAFT = "co-host-draft";
  var session = null, me = null, state = "out", notice = "", refreshing = null;

  var read = function (store, k) { try { return JSON.parse(store.getItem(k)); } catch (e) { return null; } };
  var write = function (store, k, v) { try { if (v === null) store.removeItem(k); else store.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };

  /* ---------- talking to Supabase ---------- */
  function call(path, opt) {
    opt = opt || {};
    var h = { apikey: C.key, "Content-Type": "application/json" };
    if (opt.token) h.Authorization = "Bearer " + opt.token;
    if (opt.prefer) h.Prefer = opt.prefer;
    return fetch(C.url + path, { method: opt.method || "GET", headers: h, body: opt.body ? JSON.stringify(opt.body) : undefined }).then(function (r) {
      return r.text().then(function (t) {
        var data = null; try { data = t ? JSON.parse(t) : null; } catch (e) {}
        if (!r.ok) { var err = new Error("Request failed"); err.status = r.status; throw err; }
        return data;
      });
    });
  }
  function keep(s) {
    session = s && s.access_token ? { access_token: s.access_token, refresh_token: s.refresh_token, expires_at: s.expires_at || Math.floor(Date.now() / 1000) + s.expires_in, user: { id: s.user.id, email: s.user.email } } : null;
    write(localStorage, SESSION, session);
  }
  function token() {
    if (session.expires_at - 60 > Date.now() / 1000) return Promise.resolve(session.access_token);
    if (!refreshing) refreshing = call("/auth/v1/token?grant_type=refresh_token", { method: "POST", body: { refresh_token: session.refresh_token } })
      .then(function (s) { keep(s); return s.access_token; })
      .finally(function () { refreshing = null; });
    return refreshing;
  }
  function rest(path, opt) {
    return token().then(function (t) { return call("/rest/v1/" + path, Object.assign({ token: t }, opt)); });
  }

  /* ---------- Google sign-in (PKCE: the browser proves it started the sign-in) ---------- */
  function startGoogle() {
    var bytes = crypto.getRandomValues(new Uint8Array(48));
    var verifier = Array.prototype.map.call(bytes, function (b) { return ("0" + b.toString(16)).slice(-2); }).join("");
    if (!write(sessionStorage, VERIFIER, verifier)) return Promise.reject(new Error("storage"));
    return crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier)).then(function (d) {
      var challenge = btoa(String.fromCharCode.apply(null, new Uint8Array(d))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
      location.assign(C.url + "/auth/v1/authorize?provider=google&prompt=select_account&code_challenge_method=s256&code_challenge=" + challenge +
        "&redirect_to=" + encodeURIComponent(location.origin + location.pathname));
    });
  }
  function finishGoogle() {
    var q = new URLSearchParams(location.search), h = new URLSearchParams(location.hash.slice(1));
    var code = q.get("code"), failed = q.get("error") || h.get("error"), verifier = read(sessionStorage, VERIFIER);
    if (!failed && !(code && verifier)) return Promise.resolve(false);
    write(sessionStorage, VERIFIER, null);
    try { history.replaceState(null, "", location.pathname + "#calendar"); } catch (e) {}
    if (failed) return Promise.reject(new Error("cancelled"));
    return call("/auth/v1/token?grant_type=pkce", { method: "POST", body: { auth_code: code, code_verifier: verifier } }).then(function (s) { keep(s); return true; });
  }
  function signOut() {
    var t = session && session.access_token;
    if (t) call("/auth/v1/logout?scope=local", { method: "POST", token: t }).catch(function () {});
    write(sessionStorage, DRAFT, null);
    clear("");
  }
  function clear(msg) { keep(null); me = null; state = "out"; notice = msg; cal.setPrivate([]); paint(); }

  /* ---------- load what this person may see ---------- */
  function load() {
    if (!session) { clear(notice); return Promise.resolve(); }
    var who = session.user.id;
    if (state !== "member") { state = "loading"; paint(); }
    return rest("members?select=name,email").then(function (rows) {
      if (!session || session.user.id !== who) return;
      if (!rows.length) { me = null; state = "unlisted"; cal.setPrivate([]); paint(); return; }
      return Promise.all([
        rest("member_events?select=id,name,starts_on,ends_on,place,about,url"),
        rest("hosting_requests?select=id,created_by,status,name,starts_on,ends_on,place,guests,audience,about")
      ]).then(function (r) {
        if (!session || session.user.id !== who) return;
        me = rows[0]; state = "member"; notice = "";
        cal.setPrivate(r[0].map(privateEvent).concat(r[1].map(requestEvent)));
        paint();
      });
    }).catch(function (e) {
      if (e.status === 400 || e.status === 401 || e.status === 403) clear("Your sign-in has expired. Please sign in again.");
      else { state = "error"; paint(); }
    });
  }
  function privateEvent(e) {
    return { id: "m-" + e.id, type: "community", access: "members", start: e.starts_on, end: e.ends_on || undefined, name: e.name, short: e.name, place: e.place, about: e.about, url: /^https:\/\//.test(e.url || "") ? e.url : undefined };
  }
  function requestEvent(e) {
    var mine = e.created_by === session.user.id;
    var flag = { pending: mine ? "Your request: waiting for approval" : "Requested by a member: waiting for approval", approved: mine ? "Your request: approved" : "Hosted by a member", declined: "Your request: declined" }[e.status];
    return { id: "h-" + e.id, type: "community", access: "members", request: e.status, cancel: mine && e.status === "pending" ? e.id : undefined, flag: flag, start: e.starts_on, end: e.ends_on || undefined, name: e.name, short: e.name, place: e.place,
      about: (e.about ? e.about + " " : "") + "Up to " + e.guests + " guests. " + (e.audience === "everyone" ? "Open to everyone" : "Members only") + (e.status === "pending" ? " once approved." : ".") };
  }

  /* ---------- what the page shows ---------- */
  var band = $("#memberBand"), entry = $("#memberEntry"), signDlg = $("#signInDialog"), acctDlg = $("#accountDialog"), hostDlg = $("#hostDialog");
  var initials = function (n) { return n.split(/\s+/).map(function (w) { return w[0]; }).slice(0, 2).join("").toUpperCase(); };
  function paint() {
    var signedIn = state !== "out";
    entry.hidden = false;
    entry.className = signedIn ? "av member-av" : "btn btn-soft btn-sm";
    entry.textContent = !signedIn ? "Sign in" : me ? initials(me.name) : session.user.email[0].toUpperCase();
    entry.setAttribute("aria-label", signedIn ? "Your account" : "Member sign in");
    var v = {
      out: [notice || "Community member?", notice ? "" : "Sign in to see private arrivals and reserve dates to host.", '<button class="btn btn-ink btn-sm" data-do="signin">Member sign in</button>'],
      loading: ["Signing you in…", "", ""],
      member: ["Welcome, " + (me ? me.name.split(" ")[0] : "") + ".", "Entries with a lock are only visible to members.", '<button class="btn btn-ink btn-sm" data-do="host">Reserve a date to host</button>'],
      unlisted: ["You’re signed in, but not on the member list yet.", "Ask an organizer to add " + (session ? session.user.email : "") + ", then check again.", '<button class="btn btn-soft btn-sm" data-do="reload">Check again</button><button class="btn btn-soft btn-sm" data-do="signout">Sign out</button>'],
      error: ["We couldn’t load the members calendar.", "Check your connection and try again. Public events are still below.", '<button class="btn btn-soft btn-sm" data-do="reload">Try again</button>']
    }[state];
    band.hidden = false;
    band.innerHTML = "<p><strong>" + esc(v[0]) + "</strong> " + esc(v[1]) + '</p><div class="band-act">' + v[2] + "</div>";
    band.classList.toggle("in", state === "member");
    if (signedIn) {
      $("#acctName").textContent = me ? me.name : "Not on the member list yet";
      $("#acctEmail").textContent = session.user.email;
      $("#acctAv").textContent = entry.textContent;
    }
  }
  function openSignIn() { $("#signInError").hidden = true; $("#googleBtn").disabled = false; signDlg.showModal(); }
  function reload() { if (state === "error" && !session) return clear(""); state = "loading"; paint(); load(); }

  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-do]");
    if (b) ({ signin: openSignIn, host: openHost, reload: reload, signout: function () { if (acctDlg.open) acctDlg.close(); signOut(); }, close: function () { b.closest("dialog").close(); } })[b.dataset.do]();
    else if (e.target === signDlg || e.target === acctDlg) e.target.close();
  });
  entry.addEventListener("click", function () { if (state === "out") openSignIn(); else acctDlg.showModal(); });
  $("#googleBtn").addEventListener("click", function () {
    var b = this; b.disabled = true;
    startGoogle().catch(function () { b.disabled = false; $("#signInError").hidden = false; });
  });

  /* ---------- reserve a date to host ---------- */
  var form = $("#hostForm"), f = form.elements;
  var now = new Date(), pad = function (n) { return ("0" + n).slice(-2); };
  var first = now.getFullYear() < 2027 ? "2027-01-01" : now.getFullYear() + "-" + pad(now.getMonth() + 1) + "-" + pad(now.getDate());
  f.hostStart.min = f.hostEnd.min = first; f.hostStart.max = f.hostEnd.max = "2027-12-31";
  function clash() {
    var a = f.hostStart.value, b = f.hostEnd.value || a, box = $("#hostClash"), hit;
    f.hostEnd.min = a || first;
    if (!a || b < a) { box.className = "clash"; box.textContent = "Choose a date to see what else is on."; return; }
    hit = cal.between(a, b);
    box.className = "clash " + (hit.length ? "busy" : "free");
    box.textContent = hit.length ? "Also on: " + hit.join(", ") + ". You can still send your request." : "Nothing else is on the calendar for these dates.";
  }
  function openHost() {
    var d = read(sessionStorage, DRAFT) || {};
    Object.keys(d).forEach(function (k) { if (f[k]) f[k].value = d[k]; });
    $("#hostError").hidden = true; clash(); hostDlg.showModal();
  }
  form.addEventListener("input", function () { clash(); write(sessionStorage, DRAFT, Object.fromEntries(new FormData(form))); });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var v = function (k) { return f[k].value.trim(); }, send = $("#hostSend"), err = $("#hostError");
    var fail = function (m) { err.textContent = m; err.hidden = false; };
    if (!v("hostName") || !v("hostPlace")) return fail("Please fill in the event name and venue.");
    send.disabled = true; err.hidden = true;
    rest("hosting_requests?select=id", { method: "POST", prefer: "return=representation", body: { name: v("hostName"), starts_on: v("hostStart"), ends_on: v("hostEnd") || null, place: v("hostPlace"), guests: Number(v("hostGuests")), audience: v("hostAudience"), about: v("hostAbout") } })
      .then(function (r) {
        form.reset(); write(sessionStorage, DRAFT, null); hostDlg.close();
        return load().then(function () { cal.show("h-" + r[0].id); });
      })
      .catch(function () { fail("Your request wasn’t sent. Check your connection and try again. What you typed is saved."); })
      .finally(function () { send.disabled = false; });
  });
  $("#calDetail").addEventListener("click", function (e) {
    var b = e.target.closest("[data-cancel]"); if (!b) return;
    b.disabled = true;
    rest("hosting_requests?id=eq." + encodeURIComponent(b.dataset.cancel), { method: "DELETE" }).then(load).catch(function () { b.disabled = false; b.textContent = "Couldn’t cancel. Try again"; });
  });

  /* ---------- start, and stay in step with other tabs ---------- */
  window.addEventListener("storage", function (e) {
    if (e.key !== SESSION) return;
    var next = read(localStorage, SESSION), same = next && session && next.user.id === session.user.id;
    session = next; if (same) return;
    if (session) { state = "loading"; notice = ""; } load();
  });
  session = read(localStorage, SESSION);
  finishGoogle().then(load, function (e) {
    if (session) return load();
    clear(e.message === "cancelled" ? "Sign-in was cancelled." : "Sign-in didn’t finish. Please try again.");
  });
})();
