/* Postcard Patrol — game engine (Chapter 1 first playable).
   Plain JavaScript, no build step, works from a file:// link or any web folder. All saves use "ppat_" keys. */
var PP = (function () {
  "use strict";
  var app, S = { scene: "title", turn: 0, name: null };
  var STATIONS = CHAPTER1.stations, NST = STATIONS.length;

  /* ---------------- storage ---------------- */
  function jget(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function jset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function saves() { return jget(SAVES_KEY, {}); }
  function keyOf(n) { return String(n || "").trim().toLowerCase(); }
  function prog(name) {
    var all = saves(), k = keyOf(name || S.name);
    return all[k] || null;
  }
  function putProg(p) { var all = saves(); p.updated = Date.now(); all[keyOf(p.name)] = p; jset(SAVES_KEY, all); }
  function newProg(name) {
    return { name: name, created: Date.now(), updated: Date.now(), intro: 0, introDone: false, done: {}, postcards: {}, pos: null, ending: 0, complete: false, version: GAME_VERSION };
  }
  function reports() { return jget(REPORT_KEY, {}); }
  function record(it) {
    if (!S.name) return;
    var all = reports(), k = keyOf(S.name);
    all[k] = all[k] || { name: S.name, items: {} };
    var prev = all[k].items[it.id];
    it.ts = new Date().toISOString();
    if (prev) { prev.plays = (prev.plays || 1) + 1; prev.lastTs = it.ts; prev.lastFirstTry = it.firstTry; }
    else { it.plays = 1; all[k].items[it.id] = it; }
    jset(REPORT_KEY, all);
  }
  function cls() {
    var c = jget(CLASS_KEY, null) || {};
    c.roster = c.roster || []; c.studentQuiet = c.studentQuiet || {};
    return c;
  }
  function saveCls(c) { jset(CLASS_KEY, c); }
  function profile(name) {
    if (!name) return null;
    var all = jget(PROFILES_KEY, {}), k = keyOf(name);
    return all[k] || { name: name };
  }
  function saveProfile(p) { if (!p || !p.name) return; var all = jget(PROFILES_KEY, {}); all[keyOf(p.name)] = p; jset(PROFILES_KEY, all); }

  /* ---------------- small helpers ---------------- */
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function fill(t) { return String(t).replace(/\{name\}/g, esc(S.name || "detective")); }
  function $(sel, r) { return (r || document).querySelector(sel); }
  function $$(sel, r) { return Array.prototype.slice.call((r || document).querySelectorAll(sel)); }
  function sfx(n) { try { SFX.play(n); } catch (e) {} }
  function music(m) { try { SFX.setMode(m); } catch (e) {} }
  function seeded(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return function () { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 10000) / 10000; }; }
  function shuffle(arr, seed) { var a = arr.slice(), r = seeded(seed); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function stationById(id) { for (var i = 0; i < NST; i++) if (STATIONS[i].id === id) return STATIONS[i]; return null; }
  function doneCount(p) { p = p || prog(); return p ? STATIONS.filter(function (s) { return p.done[s.id]; }).length : 0; }
  function pcCount(p) { p = p || prog(); return p ? Object.keys(p.postcards).length : 0; }
  function unlocked(p, idx) { if (cls().unlockAll) return true; if (idx === 0) return true; return !!p.done[STATIONS[idx - 1].id]; }

  function toast(msg) {
    var t = $("#toast"); if (!t) return;
    t.textContent = String(msg).replace(/<[^>]+>/g, "");
    t.classList.add("show");
    clearTimeout(toast._t); toast._t = setTimeout(function () { t.classList.remove("show"); }, 2600);
  }

  /* ---------------- modal ---------------- */
  function modal(title, html, buttons, opts) {
    opts = opts || {};
    var m = $("#modal");
    m.innerHTML = '<div class="modal ' + (opts.cls || "") + '" role="dialog" aria-modal="true" aria-labelledby="modal-title"><h2 id="modal-title">' + esc(title) + '</h2><div class="modal-body">' + html + '</div><div class="modal-btns"></div></div>';
    var bar = $(".modal-btns", m);
    (buttons && buttons.length ? buttons : [{ label: "OK" }]).forEach(function (b) {
      var el = document.createElement("button");
      el.type = "button"; el.className = "btn " + (b.cls || ""); el.innerHTML = b.label;
      if (b.id) el.id = b.id;
      el.onclick = function () { sfx("tap"); if (!b.keep) closeModal(); if (b.onClick) b.onClick(); };
      bar.appendChild(el);
    });
    m.hidden = false; m.style.display = "flex";
    m.onclick = function (e) { if (e.target === m && opts.escClose !== false) closeModal(); };
    modal._esc = opts.escClose !== false;
    var first = $(".modal-btns .btn", m); if (first) try { first.focus({ preventScroll: true }); } catch (e) {}
    try { READALOUD.afterScreen(m); } catch (e) {}
    return m;
  }
  function closeModal() {
    var m = $("#modal"); if (!m) return;
    m.hidden = true; m.style.display = "none"; m.innerHTML = "";
    try { READALOUD.cancel(); READALOUD.refreshChrome(); } catch (e) {}
  }
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && modal._esc && $("#modal") && !$("#modal").hidden) closeModal(); });

  /* ---------------- rendering frame ---------------- */
  function render(scene, html, opts) {
    opts = opts || {};
    S.scene = scene; S.turn++;
    try { READALOUD.cancel(); } catch (e) {}
    app.innerHTML = html;
    app.scrollTop = 0; window.scrollTo(0, 0);
    try { SFX.refreshHud(); } catch (e) {}
    wireHud();
    if (opts.after) opts.after();
    try { READALOUD.afterScreen(app); } catch (e) {}
  }
  function hud() {
    var p = prog();
    return '<header class="hud"><button class="hud-btn" id="menu" type="button" aria-label="Menu">☰ <span>Menu</span></button>' +
      '<div class="hud-title"><b>Chapter 1</b><span>The Map Room Mystery</span></div>' +
      '<button class="hud-btn hud-pc" id="hud-album" type="button" aria-label="Postcard Album, ' + pcCount(p) + ' of ' + NST + ' postcards"><img src="assets/img/icons/icon_album.webp" alt=""> <b>' + pcCount(p) + '/' + NST + '</b></button>' +
      '<button class="hud-btn" id="snd" type="button" aria-label="Sound">🔇</button></header>';
  }
  function wireHud() {
    var m = $("#menu"); if (m) m.onclick = openMenu;
    var a = $("#hud-album"); if (a) a.onclick = function () { sfx("tap"); album("hub"); };
    var s = $("#snd"); if (s) s.onclick = function () { SFX.toggle(); SFX.refreshHud(); toast(SFX.isOn() ? "🔊 Sound on" : "🔇 Sound off"); if (SFX.isOn()) music(S.music || "map"); };
    try { SFX.refreshHud(); } catch (e) {}
  }
  function openMenu() {
    sfx("tap");
    var html = '<div class="menu-list">' +
      '<button class="btn wide" id="mn-hub" type="button">🗺️ Map Room</button>' +
      '<button class="btn wide" id="mn-album" type="button">📬 Postcard Album</button>' +
      (READALOUD.available() ? '<button class="btn wide" id="mn-ra" type="button">🔊 Read to me settings</button>' : "") +
      '<button class="btn wide" id="mn-snd" type="button">🎵 Sound settings</button>' +
      '<button class="btn wide" id="mn-title" type="button">🏠 Title screen (saves your spot)</button></div>' +
      '<p class="small">Playing as <b>' + esc(S.name) + '</b>. Your progress saves on this device automatically.</p>';
    modal("Menu", html, [{ label: "Close" }]);
    $("#mn-hub").onclick = function () { closeModal(); hub(); };
    $("#mn-album").onclick = function () { closeModal(); album("hub"); };
    if ($("#mn-ra")) $("#mn-ra").onclick = function () { closeModal(); READALOUD.openSettings(); };
    $("#mn-snd").onclick = function () { closeModal(); SFX.openSettings(); };
    $("#mn-title").onclick = function () { closeModal(); title(); };
  }

  /* ---------------- title ---------------- */
  function title() {
    S.music = "title"; music("title");
    var last = jget(LAST_KEY, null), p = last ? prog(last) : null, names = Object.keys(saves());
    var cont = p ? '<button class="btn big title-cont" id="cont" type="button">▶ Continue as <b>' + esc(p.name) + '</b><small>' + pcCount(p) + ' of ' + NST + ' postcards found</small></button>' : "";
    var sw = names.length > (p ? 1 : 0) ? '<button class="btn link" id="switch" type="button">Someone else? Pick your name</button>' : "";
    render("title", '<div class="title-screen">' +
      '<div class="title-topbar">' +
        '<button class="title-iconbtn" id="teacher" type="button"><img src="assets/img/icons/icon_teacher.webp" alt=""><span>Teacher</span></button>' +
        (READALOUD.available() ? '<button class="title-iconbtn" id="ra-open" type="button"><img src="assets/img/icons/icon_readaloud.webp" alt=""><span>Read to me</span></button>' : "") +
        '<button class="title-iconbtn" id="snd" type="button" aria-label="Sound">🔇</button>' +
      '</div>' +
      '<div class="title-card">' +
        '<div class="title-hero"><img src="assets/img/art/title_hero.webp" alt="Pip the mail carrier, Detective Sam, a young detective, and Professor Pelican in the Map Room as postcards swirl through the air.">' +
          '<div class="title-hero-copy"><p class="title-kicker">Florida Grade 3 Social Studies</p><h1>Postcard Patrol</h1><p class="title-sub">The Great Mailbag Mystery</p></div></div>' +
        '<p class="title-blurb">Pip the mail carrier lost a whole bag of postcards! Learn to read maps and sources to track them down.</p>' +
        '<div class="title-actions">' +
          '<button class="btn big title-new title-glow" id="new" type="button"><img src="assets/img/icons/icon_mailbag.webp" alt=""> New case</button>' + cont + sw +
          '<button class="btn title-album" id="talbum" type="button"><img src="assets/img/icons/icon_album.webp" alt=""> Postcard Album</button>' +
        '</div>' +
        '<div class="chapter-strip"><span class="chip on">Ch 1 · Map Room Mystery</span><span class="chip off">Ch 2 · Southeast — coming soon</span></div>' +
        '<p class="title-foot">Version ' + esc(GAME_VERSION) + ' · <button class="btn link" id="credits" type="button">Credits</button></p>' +
      '</div></div>');
    $("#new").onclick = function () { sfx("tap"); nameEntry(); };
    if ($("#cont")) $("#cont").onclick = function () { sfx("tap"); startAs(p.name); };
    if ($("#switch")) $("#switch").onclick = function () { sfx("tap"); nameEntry(true); };
    $("#talbum").onclick = function () {
      sfx("tap");
      if (p) { S.name = p.name; album("title"); } else toast("Start a new case to collect postcards!");
    };
    $("#teacher").onclick = function () { sfx("tap"); teacherGate(); };
    if ($("#ra-open")) $("#ra-open").onclick = function () { READALOUD.openSettings(); };
    $("#snd").onclick = function () { SFX.toggle(); SFX.refreshHud(); if (SFX.isOn()) music("title"); toast(SFX.isOn() ? "🔊 Sound on" : "🔇 Sound off"); };
    $("#credits").onclick = function () {
      modal("Credits", '<p>Story, puzzles, and painted art were made for Postcard Patrol. Professor Pelican, Detective Sam, and the icons come from Florida Trailblazers by the same team.</p>' +
        '<p>Map shapes: Natural Earth (public domain). Old pictures: Library of Congress and the Newberry Library (public domain).</p><p class="small">Full list: CREDITS.md in the game folder.</p>');
    };
  }

  function nameEntry(pickOnly) {
    var names = Object.keys(saves()).map(function (k) { return saves()[k].name; });
    var chips = names.length ? '<p class="small">Already playing? Tap your name:</p><div class="name-chips">' + names.map(function (n) { return '<button class="chip-btn" type="button" data-name="' + esc(n) + '">' + esc(n) + '</button>'; }).join("") + '</div>' : "";
    render("name", '<div class="title-screen name-screen"><div class="title-card">' +
      '<div class="badge-art"><img src="assets/img/chars/pip_happy.webp" alt="Pip the mail carrier"></div>' +
      '<h2 class="ra-read">' + (pickOnly ? "Who is playing?" : "Welcome, new detective! What is your first name?") + '</h2>' +
      '<form id="nameform" autocomplete="off"><label class="sr-only" for="name">First name</label>' +
      '<input id="name" maxlength="20" placeholder="Type your first name" autocomplete="off" autocapitalize="words" spellcheck="false">' +
      '<button class="btn big primary" id="start" type="submit">Start the case ▶</button></form>' + chips +
      '<p class="small">Use your first name only. Your progress stays on this device.</p>' +
      '<button class="btn link" id="back" type="button">← Back</button></div></div>');
    $("#nameform").onsubmit = function (e) {
      e.preventDefault();
      var n = $("#name").value.replace(/[<>"]/g, "").replace(/\s+/g, " ").trim();
      if (!n) { toast("Type your first name first."); $("#name").focus(); return; }
      startAs(n, true);
    };
    $$(".chip-btn").forEach(function (b) { b.onclick = function () { startAs(b.getAttribute("data-name")); }; });
    $("#back").onclick = title;
    if (!pickOnly) setTimeout(function () { try { $("#name").focus({ preventScroll: true }); } catch (e) {} }, 60);
  }

  function startAs(name, isNew) {
    var p = prog(name);
    if (!p) { p = newProg(name); putProg(p); }
    S.name = p.name;
    jset(LAST_KEY, p.name);
    var c = cls();
    if (c.roster.map(keyOf).indexOf(keyOf(p.name)) < 0) { c.roster.push(p.name); saveCls(c); }
    try { READALOUD.applyToNewPlayer(p.name); READALOUD.refreshChrome(); } catch (e) {}
    if (isNew && p.introDone) toast("Welcome back, " + p.name + "!");
    resume();
  }
  function resume() {
    var p = prog();
    if (!p.introDone) return story(CHAPTER1.intro, "intro", p.intro || 0);
    if (p.pos && p.pos.st && stationById(p.pos.st)) return station(p.pos.st, p.pos.i || 0, p.pos.r || 0);
    if (p.complete || doneCount(p) === NST) { if (!p.complete) return story(CHAPTER1.ending, "ending", p.ending || 0); }
    hub();
  }

  /* ---------------- story scenes ---------------- */
  function story(steps, kind, idx) {
    var p = prog(), s = steps[idx], ch = CHARS[s.speaker], a = ART[s.art];
    if (kind === "intro") { p.intro = idx; putProg(p); }
    if (kind === "ending") { p.ending = idx; putProg(p); }
    S.music = kind === "ending" ? "capture" : "investigate"; music(S.music);
    render(kind + ":" + idx, hud() + '<main><section class="panel story">' +
      '<figure class="scene-art"><img src="' + a.src + '" alt="' + esc(a.alt) + '"></figure>' +
      '<div class="speaker"><img class="portrait" src="' + ch.img[s.mood] + '" alt="' + esc(ch.name) + '"><div><b>' + esc(ch.name) + '</b><small>' + esc(ch.role) + '</small></div></div>' +
      '<h2>' + esc(s.title) + '</h2>' +
      s.text.map(function (t) { return '<p class="bubble-p">' + fill(t) + '</p>'; }).join("") +
      '<div class="step-nav">' + (idx > 0 ? '<button class="btn ghost" id="prev" type="button">← Back</button>' : '<span></span>') +
      '<button class="btn primary big" id="next" type="button">' + (idx < steps.length - 1 ? "Next ▶" : (kind === "intro" ? "Enter the Map Room ▶" : "See my badge ▶")) + '</button></div>' +
      dots(steps.length, idx) + '</section></main>');
    $("#next").onclick = function () {
      sfx("tap");
      if (idx < steps.length - 1) return story(steps, kind, idx + 1);
      var q = prog();
      if (kind === "intro") { q.introDone = true; putProg(q); hub(); }
      else { q.complete = true; putProg(q); complete(); }
    };
    if ($("#prev")) $("#prev").onclick = function () { story(steps, kind, idx - 1); };
  }
  function dots(n, i) { var s = '<div class="dots" aria-hidden="true">'; for (var k = 0; k < n; k++) s += '<i class="' + (k === i ? "on" : k < i ? "past" : "") + '"></i>'; return s + '</div>'; }

  /* ---------------- hub: the Map Room ---------------- */
  function hub() {
    var p = prog(); p.pos = null; putProg(p);
    S.music = "map"; music("map");
    var n = doneCount(p), nextIdx = -1;
    for (var i = 0; i < NST; i++) if (!p.done[STATIONS[i].id]) { nextIdx = i; break; }
    var line = n === 0 ? "Start at Station 1. Each station hides one of my postcards!" :
      n < NST ? "You found " + n + " of " + NST + " postcards! Station " + (nextIdx + 1) + " is next." : "All nine postcards found! You can replay any station.";
    var cards = STATIONS.map(function (s, i) {
      var d = !!p.done[s.id], open = unlocked(p, i), nx = i === nextIdx;
      return '<button class="station' + (d ? " done" : "") + (nx ? " next" : "") + (open ? "" : " locked") + '" type="button" data-st="' + s.id + '"' + (open ? "" : ' aria-disabled="true"') + '>' +
        '<span class="st-n">' + s.n + '</span><span class="st-ic" aria-hidden="true">' + s.icon + '</span>' +
        '<span class="st-txt"><b>' + esc(s.title) + '</b><small>' + (d ? "✔ Postcard found · tap to replay" : open ? "At " + esc(s.where) : "🔒 Finish station " + (i) + " first") + '</small></span>' +
        '<span class="st-go" aria-hidden="true">' + (d ? "✉" : open ? "▶" : "🔒") + '</span></button>';
    }).join("");
    render("hub", hud() + '<main><section class="panel hub">' +
      '<figure class="hub-art"><img src="' + ART.maproom.src + '" alt="' + esc(ART.maproom.alt) + '"><figcaption><span class="pcbar"><i style="width:' + Math.round(n / NST * 100) + '%"></i></span><b>' + n + ' / ' + NST + '</b> postcards</figcaption></figure>' +
      '<div class="speaker small-speaker"><img class="portrait" src="' + CHARS.pip.img[n === NST ? "happy" : "worried"] + '" alt="Pip"><p class="ra-read bubble">' + esc(line) + '</p></div>' +
      '<h2>The Map Room</h2><div class="stations">' + cards + '</div>' +
      (n === NST && p.complete ? '<button class="btn primary wide" id="badge" type="button">🏅 See my Map Master badge</button>' : n === NST ? '<button class="btn primary wide" id="finish" type="button">Finish Chapter 1 ▶</button>' : "") +
      '</section></main>');
    $$(".station").forEach(function (b) {
      b.onclick = function () {
        var id = b.getAttribute("data-st"), idx = STATIONS.indexOf(stationById(id));
        if (!unlocked(prog(), idx)) { sfx("hint"); toast("Finish Station " + idx + " first. Stations go in order."); return; }
        sfx("pop"); station(id, 0, 0);
      };
    });
    if ($("#badge")) $("#badge").onclick = complete;
    if ($("#finish")) $("#finish").onclick = function () { story(CHAPTER1.ending, "ending", 0); };
  }

  /* ---------------- art ---------------- */
  function artHtml(a, ctx) {
    if (!a) return "";
    var inner = "", cap = "";
    switch (a.kind) {
      case "town": inner = MAPSVG.town({ callouts: a.callouts, grid: a.grid }); cap = "Pelican Bay is a made-up town."; break;
      case "compass": inner = MAPSVG.compass(); break;
      case "world": inner = MAPSVG.world({ labels: a.labels }); break;
      case "globe": inner = '<div class="duo"><div><b>Flat map</b>' + MAPSVG.merc() + '</div><div><b>Globe</b><img src="assets/img/maps/globe_grl_afr.webp" alt="A globe showing Greenland in white and Africa in orange. Africa is much bigger."></div></div>'; cap = "Greenland is white. Africa is orange."; break;
      case "types": inner = '<div class="quad">' + ["physical", "political", "elevation", "population"].map(function (k) { return MAPSVG.island(k, { title: a.titles }); }).join("") + '</div>'; cap = "Pelican Isle is a made-up island."; break;
      case "florida": inner = MAPSVG.scalemap("florida", { bar: 50, hl: ["Tampa", "Miami"] }); break;
      case "na": inner = MAPSVG.na({ labels: a.labels, tampa: true, box: true, states: true }); cap = "The red box shows the Caribbean."; break;
      case "carib": inner = MAPSVG.carib({ labels: a.labels }); break;
      case "regions": inner = MAPSVG.regions({ labels: a.labels }); cap = "★ = Tampa"; break;
      case "img": inner = '<img src="' + ART[a.key].src + '" alt="' + esc(ART[a.key].alt) + '">'; break;
    }
    return '<figure class="art art-' + a.kind + '">' + inner + (cap ? '<figcaption>' + cap + '</figcaption>' : "") +
      '<button class="zoom-btn" type="button" aria-label="Make the picture bigger">🔍</button></figure>';
  }
  function wireZoom(root) {
    $$(".zoom-btn", root).forEach(function (b) {
      b.onclick = function (e) {
        e.stopPropagation();
        var fig = b.closest("figure"), clone = fig.cloneNode(true);
        $$(".zoom-btn", clone).forEach(function (z) { z.remove(); });
        modal("Take a closer look", '<div class="zoomed">' + clone.innerHTML + '</div><p class="small">Spread two fingers to zoom in more.</p>', [{ label: "Done" }], { cls: "wide-modal" });
      };
    });
  }

  /* ---------------- station steps ---------------- */
  function station(id, i, r) {
    var st = stationById(id), step = st.steps[i], p = prog();
    p.pos = { st: id, i: i, r: r || 0 }; putProg(p);
    S.music = "investigate"; music("investigate");
    var head = '<div class="st-head"><span class="st-badge">' + st.icon + ' Station ' + st.n + '</span><b>' + esc(st.title) + '</b>' +
      '<span class="st-prog" aria-label="Step ' + (i + 1) + ' of ' + st.steps.length + '">' + (i + 1) + '/' + st.steps.length + '</span></div>' + dots(st.steps.length, i);
    var next = function () {
      if (i < st.steps.length - 1) station(id, i + 1, 0);
      else foundPostcard(st);
    };
    if (step.t === "teach") return teach(st, step, i, head, next);
    if (step.t === "q") return question(st, step, i, head, next);
    if (step.t === "mini") return mini(st, step, i, head, next, r || 0);
  }

  function teach(st, step, i, head, next) {
    var words = step.words ? '<div class="wordbank"><h3>Word Bank</h3>' + step.words.map(function (w) { return '<div class="word"><b>' + esc(w[0]) + '</b> <span>' + esc(w[1]) + '</span></div>'; }).join("") + '</div>' : "";
    render("st:" + st.id + ":" + i, hud() + '<main><section class="panel teach">' + head +
      '<h2>' + (step.label ? '🔎 ' : '📖 ') + esc(step.title) + subjPill(step) + '</h2>' + artHtml(step.art) +
      step.text.map(function (t) { return '<p>' + fill(t) + '</p>'; }).join("") + words +
      '<div class="step-nav">' + (i > 0 ? '<button class="btn ghost" id="prev" type="button">← Back</button>' : '<button class="btn ghost" id="tohub" type="button">← Map Room</button>') +
      '<button class="btn primary big" id="next" type="button">Got it! ▶</button></div></section></main>', { after: function () { wireZoom(app); } });
    $("#next").onclick = function () { sfx("tap"); next(); };
    if ($("#prev")) $("#prev").onclick = function () { station(st.id, i - 1, 0); };
    if ($("#tohub")) $("#tohub").onclick = hub;
  }

  /* shared multiple-choice engine: used by "q" steps and inside mini-games */
  function choiceBlock(host, q, onDone) {
    // q: { id, bench, prompt, choices[{label,correct,fb}], hint, seed }
    var tries = 0, hints = 0, wrong = 0, finished = false;
    var opts = shuffle(q.choices, q.seed || q.id);
    host.innerHTML = '<p class="prompt">' + q.prompt + '</p><div class="pp-opts" id="ch">' +
      opts.map(function (c, k) { return '<button class="choice" type="button" data-k="' + k + '"><span class="letter" aria-hidden="true">' + "ABCD"[k] + '</span><span class="ctext">' + c.label + '</span></button>'; }).join("") + '</div>' +
      '<div class="fb" aria-live="polite"></div><div class="q-tools">' + (q.hint ? '<button class="btn ghost sm hint-btn" type="button">💡 Hint</button>' : "") + '</div>';
    var fb = $(".fb", host), tools = $(".q-tools", host);
    function showHint() { if (!q.hint) return; hints++; sfx("hint"); var h = $(".hint-box", host); if (!h) { h = document.createElement("p"); h.className = "hint-box ra-read"; tools.parentNode.insertBefore(h, tools); } h.innerHTML = "💡 " + q.hint; var hb = $(".hint-btn", host); if (hb) hb.remove(); }
    if ($(".hint-btn", host)) $(".hint-btn", host).onclick = showHint;
    function finish(shown) {
      finished = true;
      $$(".choice", host).forEach(function (b) { b.disabled = true; });
      record({ id: q.id, bench: q.bench, prompt: String(q.prompt).replace(/<[^>]+>/g, ""), tries: tries, hints: hints, firstTry: tries === 1 && !shown, correct: !shown, shown: !!shown });
      if (onDone) onDone({ firstTry: tries === 1 && !shown, shown: !!shown });
    }
    $$(".choice", host).forEach(function (b) {
      b.onclick = function () {
        if (finished || b.disabled) return;
        var c = opts[+b.getAttribute("data-k")]; tries++;
        if (c.correct) {
          sfx("correct"); b.classList.add("right");
          fb.className = "fb good"; fb.innerHTML = "⭐ " + (c.fb || "Correct!");
          finish(false);
        } else {
          sfx("wrong"); wrong++; b.classList.add("wrong"); b.disabled = true;
          fb.className = "fb try"; fb.innerHTML = "🤔 " + (c.fb || "Not quite. Try again!") + " <b>Try again!</b>";
          if (wrong === 1 && q.hint && !$(".hint-box", host)) { showHint(); hints--; }
          if (wrong >= 2 && !$(".show-btn", host)) {
            var sb = document.createElement("button"); sb.type = "button"; sb.className = "btn ghost sm show-btn"; sb.textContent = "👀 Show me";
            sb.onclick = function () {
              if (finished) return;
              var k = opts.findIndex(function (o) { return o.correct; }), rb = $$(".choice", host)[k];
              rb.classList.add("right", "shown");
              fb.className = "fb good"; fb.innerHTML = "👀 Here's the answer: <b>" + opts[k].label + "</b>. " + (opts[k].fb || "") + " You'll get it next time!";
              sb.remove(); finish(true);
            };
            tools.appendChild(sb);
          }
        }
      };
    });
  }

  function isEla(c) { return String(c).indexOf("ELA.") === 0; }
  function subjPill(step) { return (step.bench || []).some(isEla) ? ' <span class="subj ela" title="Also practices English Language Arts">ELA</span>' : ""; }
  function question(st, step, i, head, next) {
    render("st:" + st.id + ":" + i, hud() + '<main><section class="panel qstep">' + head +
      '<h2>' + (step.label ? '🔎 ' + esc(step.label) : '❓ Question') + subjPill(step) + '</h2>' + (step.tip ? '<p class="tip-box ra-read">💡 <b>Reading tip:</b> ' + step.tip + '</p>' : '') + artHtml(step.art) +
      (step.accounts ? '<div class="accounts">' + step.accounts.map(function (a) { return '<div class="account"><h3>' + a.h + '</h3><p class="ra-read">' + a.t + '</p></div>'; }).join("") + '</div>' : "") +
      (step.passage ? '<div class="pp-passage">' + step.passage.map(function (t) { return '<p class="ra-read">' + t + '</p>'; }).join("") + '</div>' : "") + '<div class="qhost"></div>' +
      '<div class="step-nav"><button class="btn ghost" id="prev" type="button">← Back</button><button class="btn primary big" id="next" type="button" hidden>Next ▶</button></div></section></main>',
      { after: function () { wireZoom(app); } });
    choiceBlock($(".qhost"), { id: step.id, bench: step.bench, prompt: step.prompt, choices: step.choices, hint: step.hint }, function () {
      var n = $("#next"); n.hidden = false; try { n.focus({ preventScroll: true }); } catch (e) {}
      n.scrollIntoView && n.scrollIntoView({ block: "nearest", behavior: "smooth" });
    });
    $("#next").onclick = function () { sfx("tap"); next(); };
    $("#prev").onclick = function () { station(st.id, i - 1, 0); };
  }

  function mini(st, step, i, head, next, r) {
    var g = MINI[step.game];
    render("st:" + st.id + ":" + i + ":r" + r, hud() + '<main><section class="panel mini mini-' + step.game + '">' + head +
      '<h2>🎮 ' + esc(step.title) + subjPill(step) + '</h2><div class="minihost"></div>' +
      '<div class="step-nav"><button class="btn ghost" id="prev" type="button">← Back</button><button class="btn primary big" id="next" type="button" hidden>Continue ▶</button></div></section></main>');
    var api = {
      step: step, round: r, name: S.name,
      record: function (it) { it.bench = it.bench || step.bench; record(it); },
      setRound: function (k) { var p = prog(); if (p.pos) { p.pos.r = k; putProg(p); } S.scene = "st:" + st.id + ":" + i + ":r" + k; S.turn++; api.round = k; },
      choice: choiceBlock, sfx: sfx, toast: toast, esc: esc, shuffle: shuffle,
      reread: function () { try { READALOUD.afterScreen(app); } catch (e) {} },
      done: function (msg) {
        sfx("clue");
        var n = $("#next"); n.hidden = false;
        var d = document.createElement("p"); d.className = "mini-done ra-read"; d.innerHTML = "🎉 " + (msg || "Challenge complete!"); n.parentNode.parentNode.insertBefore(d, n.parentNode);
        try { n.focus({ preventScroll: true }); } catch (e) {}
        n.scrollIntoView && n.scrollIntoView({ block: "nearest", behavior: "smooth" });
        try { READALOUD.afterScreen(app); } catch (e) {}
      }
    };
    g($(".minihost"), step, api, r);
    $("#next").onclick = function () { sfx("tap"); next(); };
    $("#prev").onclick = function () { station(st.id, i - 1, 0); };
    try { READALOUD.afterScreen(app); } catch (e) {}
  }

  /* ---------------- postcards ---------------- */
  function postcardArt(key) {
    var m = {
      compass: '<img src="assets/img/art/compass.webp" alt="">', grid: '<img src="assets/img/art/townmap.webp" alt="">',
      globe: '<img src="assets/img/maps/globe_grl_afr.webp" alt="">', types: '<img src="assets/img/maps/island_physical.webp" alt="">',
      archive: '<img src="assets/img/archive/fort_brooke_oaks.webp" alt="">'
    };
    if (m[key]) return m[key];
    MAPSVG.lite = true;
    var s = key === "world" ? MAPSVG.world({}) : key === "florida" ? MAPSVG.scalemap("florida", { hl: ["Tampa", "Miami"] }) : key === "na" ? MAPSVG.na({ tampa: true }) : key === "regions" ? MAPSVG.regions({ labels: false }) : "";
    MAPSVG.lite = false;
    return s;
  }
  function postcardHtml(id, n, found, flip) {
    var pc = POSTCARDS[id];
    if (!found) return '<div class="postcard locked" aria-label="Postcard ' + n + ', not found yet"><div class="pc-front"><span class="pc-q">?</span><small>Station ' + n + '</small></div></div>';
    return '<button class="postcard' + (flip ? " flipped" : "") + '" type="button" data-pc="' + id + '" aria-label="Postcard: ' + esc(pc.title) + '. Tap to flip.">' +
      '<span class="pc-inner"><span class="pc-front"><span class="pc-art">' + postcardArt(pc.art) + '</span><span class="pc-title">' + esc(pc.title) + '</span><span class="pc-stamp" aria-hidden="true">✉</span></span>' +
      '<span class="pc-back"><span class="pc-fact">' + esc(pc.fact) + '</span><span class="pc-src">Source: ' + esc(pc.src) + '</span><span class="pc-bench">' + esc(pc.bench) + '</span></span></span></button>';
  }
  function foundPostcard(st) {
    var p = prog(), first = !p.done[st.id];
    p.done[st.id] = true; p.postcards[st.postcard] = p.postcards[st.postcard] || Date.now(); p.pos = null; putProg(p);
    sfx(first ? "badge" : "stamp");
    var n = doneCount(p), pc = POSTCARDS[st.postcard];
    render("found:" + st.id, hud() + '<main><section class="panel found">' +
      '<h2>' + (first ? "📬 You found a postcard!" : "📬 Station replayed!") + '</h2>' +
      '<div class="found-card">' + postcardHtml(st.postcard, st.n, true, false) + '</div>' +
      '<p class="ra-read"><b>' + esc(pc.title) + '</b> ' + esc(pc.fact) + '</p>' +
      '<p class="small">Tap the postcard to flip it. It is saved in your <b>Postcard Album</b>.</p>' +
      '<div class="speaker small-speaker"><img class="portrait" src="' + CHARS.pip.img.happy + '" alt="Pip"><p class="bubble">' + (n < NST ? "Thank you! That's " + n + " of " + NST + "!" : "That's all nine! You found every postcard!") + '</p></div>' +
      '<div class="step-nav"><button class="btn ghost" id="toalbum" type="button">📬 Album</button><button class="btn primary big" id="next" type="button">' + (n === NST && !p.complete ? "Finish Chapter 1 ▶" : "Back to the Map Room ▶") + '</button></div></section></main>',
      { after: wirePostcards });
    $("#next").onclick = function () { sfx("tap"); if (n === NST && !prog().complete) story(CHAPTER1.ending, "ending", 0); else hub(); };
    $("#toalbum").onclick = function () { album("hub"); };
  }
  function wirePostcards() {
    $$("button.postcard").forEach(function (b) { b.onclick = function () { sfx("pop"); b.classList.toggle("flipped"); }; });
  }

  function album(back) {
    var p = prog();
    var cards = STATIONS.map(function (s) { return postcardHtml(s.postcard, s.n, p && p.postcards[s.postcard], false); }).join("");
    render("album", (back === "title" ? "" : hud()) + '<main><section class="panel album">' +
      '<div class="album-head"><img src="assets/img/icons/icon_album.webp" alt=""><div><h2>Postcard Album</h2><p class="small">' + esc(p ? p.name : "") + ' · ' + pcCount(p) + ' of ' + NST + ' postcards. Tap a postcard to flip it.</p></div></div>' +
      '<div class="album-grid">' + cards + '</div>' +
      '<div class="step-nav"><span></span><button class="btn primary big" id="back" type="button">' + (back === "title" ? "← Title screen" : "← Back to the Map Room") + '</button></div></section></main>', { after: wirePostcards });
    $("#back").onclick = function () { sfx("tap"); if (back === "title") title(); else resumeOrHub(); };
  }
  function resumeOrHub() { var p = prog(); if (!p.introDone) return resume(); hub(); }

  function complete() {
    music("capture");
    var p = prog();
    render("complete", hud() + '<main><section class="panel complete">' +
      '<div class="medal"><img src="assets/img/icons/icon_badge.webp" alt="Map Master badge"><span>Map Master</span></div>' +
      '<h2>Chapter 1 complete!</h2>' +
      '<p>Great work, ' + esc(p.name) + '! You earned the <b>Map Master</b> badge and found all nine postcards.</p>' +
      '<div class="coming"><b>Chapter 2: The Southeast</b><p>Follow the sandy feather across the Southeast region. Coming soon!</p></div>' +
      '<div class="step-nav"><button class="btn ghost" id="toalbum" type="button">📬 Album</button><button class="btn primary big" id="tohub" type="button">🗺️ Map Room</button></div></section></main>');
    $("#toalbum").onclick = function () { album("hub"); };
    $("#tohub").onclick = hub;
  }

  /* ---------------- Teacher view ---------------- */
  function teacherGate() {
    modal("Teacher view", '<p>This area is for teachers and grown-ups. It shows class progress and settings for this device.</p>', [
      { label: "Not now", cls: "ghost" }, { label: "I'm a teacher ▶", cls: "primary", id: "gate-ok", onClick: function () { teacher(); } }]);
  }
  var CH1 = STANDARDS.filter(function (s) { return s.ch === 1; }).map(function (s) { return s.code; });
  var ELA_CH1 = ELA_STANDARDS.filter(function (s) { return s.status === "ch1"; }).map(function (s) { return s.code; });
  var ALL_CH1 = CH1.concat(ELA_CH1);
  function stdOf(c) { return STD[c] || ELA[c]; }
  function subjectOf(c) { return isEla(c) ? "ELA" : "Social Studies"; }
  function allItems(filter) {
    var R = reports(), out = [];
    Object.keys(R).forEach(function (k) {
      if (filter && filter !== "__all" && k !== filter) return;
      var it = R[k].items;
      Object.keys(it).forEach(function (id) { out.push({ student: R[k].name, it: it[id] }); });
    });
    return out;
  }
  function benchStats(filter) {
    var st = {};
    ALL_CH1.forEach(function (c) { st[c] = { n: 0, first: 0, hints: 0, shown: 0, samples: 0 }; });
    allItems(filter).forEach(function (x) {
      (x.it.bench || []).forEach(function (c) {
        if (!st[c]) return;
        st[c].n++; if (x.it.firstTry) st[c].first++; st[c].hints += x.it.hints || 0; if (x.it.shown) st[c].shown++; if (x.it.sample) st[c].samples++;
      });
    });
    return st;
  }
  function level(s) {
    if (!s.n) return ["Not started", "lv-none"];
    if (s.samples === s.n) return ["Teacher review", "lv-grow"];
    var pct = s.first / s.n;
    if (pct >= 0.8) return ["Strong", "lv-strong"];
    if (pct >= 0.5) return ["Growing", "lv-grow"];
    return ["Needs support", "lv-need"];
  }
  function csv(kind) {
    function q(v) { v = String(v == null ? "" : v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
    var rows;
    if (kind === "bench") {
      rows = [["student", "subject", "benchmark", "items", "first_try_correct", "percent_first_try", "hints", "answers_shown", "level"]];
      var names = ["__all"].concat(Object.keys(reports()));
      names.forEach(function (k) {
        var s = benchStats(k), who = k === "__all" ? "ALL STUDENTS" : reports()[k].name;
        ALL_CH1.forEach(function (c) { var x = s[c]; rows.push([who, subjectOf(c), c, x.n, x.first, x.n ? Math.round(x.first / x.n * 100) : "", x.hints, x.shown, level(x)[0]]); });
      });
    } else {
      rows = [["student", "item_id", "benchmarks", "ss_benchmarks", "ela_benchmarks", "prompt", "tries", "hints", "first_try_correct", "answer_shown", "times_played", "first_played", "writing_sample"]];
      allItems().forEach(function (x) { var it = x.it; rows.push([x.student, it.id, (it.bench || []).join(" "), (it.bench || []).filter(function (c) { return !isEla(c); }).join(" "), (it.bench || []).filter(isEla).join(" "), it.prompt, it.tries, it.hints, it.firstTry ? "yes" : "no", it.shown ? "yes" : "no", it.plays || 1, it.ts, it.sample || ""]); });
    }
    return rows.map(function (r) { return r.map(q).join(","); }).join("\n");
  }
  function download(name, text) {
    var blob = new Blob(["\ufeff" + text], { type: "text/csv;charset=utf-8" }), a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function teacher(filter, group) {
    filter = filter || "__all"; group = group || S.tgroup || "ss"; S.tgroup = group;
    S.music = null; music("off");
    var all = saves(), R = reports(), keys = Object.keys(all);
    var students = keys.length ? '<table class="t-table"><thead><tr><th>Student</th><th>Stations</th><th>Postcards</th><th>Answers</th><th>Last played</th></tr></thead><tbody>' +
      keys.map(function (k) {
        var p = all[k], items = R[k] ? Object.keys(R[k].items).length : 0;
        return '<tr><td><b>' + esc(p.name) + '</b>' + (p.complete ? ' 🏅' : '') + '</td><td>' + doneCount(p) + '/' + NST + '</td><td>' + pcCount(p) + '</td><td>' + items + '</td><td>' + new Date(p.updated).toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) + '</td></tr>';
      }).join("") + '</tbody></table>' : '<p class="small"><i>No students have played on this device yet.</i></p>';
    var stats = benchStats(filter);
    var opts = '<option value="__all">All students</option>' + Object.keys(R).map(function (k) { return '<option value="' + esc(k) + '"' + (k === filter ? " selected" : "") + '>' + esc(R[k].name) + '</option>'; }).join("");
    function benchTable(codes) {
      return '<table class="t-table bench"><thead><tr><th>Benchmark</th><th>Answers</th><th>First try</th><th>Hints</th><th>Level</th></tr></thead><tbody>' +
        codes.map(function (c) {
          var s = stats[c], L = level(s);
          return '<tr data-bench="' + c + '" data-subject="' + subjectOf(c) + '"><td><b>' + c.replace("ELA.K12.", "ELA ") + '</b><small>' + esc(stdOf(c).text) + '</small></td><td>' + s.n + '</td><td>' + (s.n && s.samples !== s.n ? Math.round(s.first / s.n * 100) + "%" : "–") + '</td><td>' + s.hints + (s.shown ? '<small>' + s.shown + ' shown</small>' : '') + '</td><td><span class="lv ' + L[1] + '">' + L[0] + '</span></td></tr>';
        }).join("") + '</tbody></table>';
    }
    var tabs = '<div class="t-tabs" role="tablist" aria-label="Benchmark group"><button type="button" role="tab" id="t-tab-ss" class="t-tab' + (group === "ss" ? " on" : "") + '" aria-selected="' + (group === "ss") + '">Social Studies <small>' + CH1.length + '</small></button>' +
      '<button type="button" role="tab" id="t-tab-ela" class="t-tab' + (group === "ela" ? " on" : "") + '" aria-selected="' + (group === "ela") + '">ELA (B.E.S.T.) <small>' + ELA_CH1.length + '</small></button></div>';
    var bench = group === "ela" ? benchTable(ELA_CH1) : benchTable(CH1);
    var samples = [];
    allItems(filter).forEach(function (x) { if (x.it.sample) samples.push('<li><b>' + esc(x.student) + ':</b> “' + esc(x.it.sample) + '”</li>'); });
    var sampleHtml = group === "ela" ? '<details class="t-details" id="t-samples"' + (samples.length ? " open" : "") + '><summary>Writing samples (' + samples.length + ')</summary>' + (samples.length ? '<ul class="samples">' + samples.join("") + '</ul>' : '<p class="small">No writing yet. Students write a short postcard to Pip at the end of Station 9.</p>') + '<p class="small">Writing is not scored by the game. Use it for teacher review of ELA.3.C.1.4 and ELA.3.V.1.1.</p></details>' : "";
    var ela26 = '<details class="t-details" id="t-ela-list"><summary>Grade 3 ELA benchmarks Postcard Patrol targets (' + ELA_STANDARDS.length + ')</summary><ul class="std-list">' +
      ELA_STANDARDS.map(function (s) {
        var tag = s.status === "ch1" ? ["Chapter 1 (scored)", "lv-strong"] : s.status === "support" ? ["Supported, not scored", "lv-grow"] : ["Later chapters", "lv-none"];
        return '<li class="' + (s.status === "ch1" ? "in" : "") + '"><b>' + s.code.replace("ELA.K12.", "ELA ") + '</b> ' + esc(s.text) + ' <span class="lv ' + tag[1] + '">' + tag[0] + '</span> <small>' + esc(s.when) + '</small></li>';
      }).join("") + '</ul><p class="small">Source: ' + esc(ELA_SOURCE) + '. Benchmarks the game does not target (for example cursive handwriting) are left out.</p></details>';
    var std35 = '<details class="t-details"><summary>All ' + STANDARDS.length + ' Grade 3 Social Studies benchmarks</summary><ul class="std-list">' +
      STANDARDS.map(function (s) { return '<li class="' + (s.ch === 1 ? "in" : "") + '"><b>' + s.code + '</b> ' + esc(s.text) + ' <span class="lv ' + (s.ch === 1 ? "lv-strong" : "lv-none") + '">' + (s.ch === 1 ? "Chapter 1 (playable)" : "Later chapter (planned)") + '</span></li>'; }).join("") +
      '</ul><p class="small">Source: ' + esc(STANDARDS_SOURCE) + '.</p></details>';
    var key = '<details class="t-details"><summary>Answer key (Chapter 1)</summary>' + STATIONS.map(function (s) {
      return '<h4>Station ' + s.n + ': ' + esc(s.title) + '</h4><ul>' + s.steps.filter(function (x) { return x.t !== "teach"; }).map(function (x) {
        if (x.t === "q") { var c = x.choices.filter(function (y) { return y.correct; })[0]; return '<li>' + esc(String(x.prompt).replace(/<[^>]+>/g, '')) + ' <b>' + esc(String(c.label).replace(/<[^>]+>/g, '')) + '</b> <small>' + x.bench.join(", ") + '</small></li>'; }
        return '<li>Mini-game <b>' + esc(x.title) + '</b>: ' + esc(MINI.keyText(x)) + ' <small>' + x.bench.join(", ") + '</small></li>';
      }).join("") + '</ul>';
    }).join("") + '</details>';
    var c = cls();
    app.innerHTML = "";
    S.scene = "teacher"; S.turn++;
    app.innerHTML = '<div class="teacher">' +
      '<header class="t-head"><button class="btn ghost" id="t-back" type="button">← Title</button><h1>Teacher view</h1><span class="small">v' + esc(GAME_VERSION) + '</span></header>' +
      '<section class="t-sec"><h2>Students on this device</h2>' + students + '</section>' +
      '<section class="t-sec" id="t-bench"><h2>Benchmark report: Chapter 1</h2>' + tabs + '<label class="t-filter">Show <select id="t-filter">' + opts + '</select></label>' + bench + sampleHtml +
        '<p class="small">Level uses first-try answers: Strong is 80% or more, Growing is 50–79%, Needs support is below 50%. Every question lets students try again, so look at hints and “shown” answers too.</p>' +
        '<div class="t-btns"><button class="btn primary" id="t-csv" type="button">⬇ Answers CSV</button><button class="btn" id="t-csv2" type="button">⬇ Benchmark CSV</button></div></section>' +
      '<section class="t-sec"><h2>Standards</h2>' + std35 + ela26 + key + '</section>' +
      '<section class="t-sec"><h2>Settings</h2>' +
        '<label class="switch"><input type="checkbox" id="t-unlock"' + (c.unlockAll ? " checked" : "") + '> <span><b>Open all stations</b>: students can play stations in any order.</span></label>' +
        READALOUD.teacherHtml() + SFX.teacherHtml() + '</section>' +
      '<section class="t-sec"><h2>Device data</h2><p class="small">Saves stay in this browser only (keys start with <code>ppat_</code>). Nothing is sent anywhere.</p>' +
        '<button class="btn danger" id="t-reset" type="button">Erase all Postcard Patrol data on this device</button></section></div>';
    try { READALOUD.wireTeacher(); SFX.wireTeacher(); READALOUD.afterScreen(app); } catch (e) {}
    $("#t-back").onclick = title;
    $("#t-tab-ss").onclick = function () { teacher($("#t-filter").value, "ss"); var b = $("#t-bench"); if (b) b.scrollIntoView(); };
    $("#t-tab-ela").onclick = function () { teacher($("#t-filter").value, "ela"); var b = $("#t-bench"); if (b) b.scrollIntoView(); };
    $("#t-filter").onchange = function () { teacher($("#t-filter").value, group); var b = $("#t-bench"); if (b) b.scrollIntoView(); };
    $("#t-csv").onclick = function () { download("postcard-patrol-answers.csv", csv("items")); toast("Answers CSV downloaded"); };
    $("#t-csv2").onclick = function () { download("postcard-patrol-benchmarks.csv", csv("bench")); toast("Benchmark CSV downloaded"); };
    $("#t-unlock").onchange = function () { var k = cls(); k.unlockAll = $("#t-unlock").checked; saveCls(k); toast(k.unlockAll ? "All stations are open" : "Stations go in order"); };
    $("#t-reset").onclick = function () {
      modal("Erase everything?", "<p>This erases every student's progress, answers, and settings for Postcard Patrol on this device. It cannot be undone.</p>", [
        { label: "Keep data", cls: "ghost" },
        { label: "Erase", cls: "danger", id: "t-reset-ok", onClick: function () {
          Object.keys(localStorage).filter(function (k) { return k.indexOf("ppat_") === 0; }).forEach(function (k) { localStorage.removeItem(k); });
          S.name = null; toast("Postcard Patrol data erased"); teacher();
        } }]);
    };
  }

  /* ---------------- boot ---------------- */
  function boot() {
    app = document.getElementById("app");
    title();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else setTimeout(boot, 0);

  return {
    player: function () { return S.name; },
    state: function () { return S; },
    save: function () { if (S.name) { var p = prog(); if (p) { if (S.readAloud) p.readAloud = S.readAloud; putProg(p); } } },
    profile: profile, saveProfile: saveProfile, cls: cls, saveCls: saveCls,
    toast: toast, modal: modal, closeModal: closeModal, csv: csv,
    progress: function () { return prog(); }, reports: reports, benchStats: benchStats,
    go: { title: title, hub: hub, album: album, teacher: teacher, station: station, complete: complete },
    _esc: esc
  };
})();
