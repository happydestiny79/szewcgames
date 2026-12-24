/* Postcard Patrol — game engine (Chapter 1, Chapter 2: The Southeast, Chapter 3: The Northeast).
   Plain JavaScript, no build step, works from a file:// link or any web folder. All saves use "ppat_" keys. */
var PP = (function () {
  "use strict";
  var app, S = { scene: "title", turn: 0, name: null };
  var CHAPTERS = { 1: CHAPTER1, 2: CHAPTER2, 3: CHAPTER3 };
  var CUR = 1;                                   /* chapter on screen (1 = Map Room, 2 = Southeast Trail, 3 = Northeast Trail) */
  function chap() { return CHAPTERS[CUR]; }
  function sts() { return chap().stations; }
  function cp(p) { p = p || prog(); return CUR === 2 ? p.ch2 : CUR === 3 ? p.ch3 : p; }   /* the progress record for the current chapter */
  function isCh2() { return CUR === 2; }
  function isCh3() { return CUR === 3; }
  function isTrail() { return CUR >= 2; }          /* Chapters 2 and 3 use "stops" on a trail */
  var PC_ALL = 27;                                 /* 9 postcards per chapter × 3 chapters */
  function hubName() { return CUR === 1 ? "Map Room" : chap().hubName; }

  /* ---------------- storage ---------------- */
  function jget(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function jset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function saves() { return jget(SAVES_KEY, {}); }
  function keyOf(n) { return String(n || "").trim().toLowerCase(); }
  /* v1.2 migration: Chapter 1 data stays exactly where v1.1 wrote it (top level of the save).
     Chapter 2 lives in an added "ch2" object; bonus-game plays and the Write Back Home entry are added too.
     Nothing from v1.1 is moved, renamed, or deleted. */
  function blankCh2() { return { intro: 0, introDone: false, done: {}, postcards: {}, pos: null, ending: 0, complete: false }; }
  function migrate(p) {
    if (!p || typeof p !== "object") return p;
    if (!p.done) p.done = {};
    if (!p.postcards) p.postcards = {};
    if (!p.ch2 || typeof p.ch2 !== "object") p.ch2 = blankCh2();
    var c = p.ch2;
    if (!c.done) c.done = {}; if (!c.postcards) c.postcards = {};
    if (!p.ch3 || typeof p.ch3 !== "object") p.ch3 = blankCh2();
    var c3 = p.ch3;
    if (!c3.done) c3.done = {}; if (!c3.postcards) c3.postcards = {};
    if (!p.bonus || typeof p.bonus !== "object") p.bonus = {};
    if (!p.bonus.airboat || typeof p.bonus.airboat !== "object") p.bonus.airboat = { used: 0, best: 0, runs: 0 };
    return p;
  }
  function prog(name) {
    var all = saves(), k = keyOf(name || S.name);
    return all[k] ? migrate(all[k]) : null;
  }
  function ch1Done(p) { p = p || prog(); return !!(p && (p.complete || CHAPTER1.stations.every(function (s) { return p.done && p.done[s.id]; }))); }
  function ch2Unlocked(p) { return ch1Done(p); }
  function ch2Done(p) { p = p || prog(); return !!(p && p.ch2 && (p.ch2.complete || CHAPTER2.stations.every(function (s) { return p.ch2.done && p.ch2.done[s.id]; }))); }
  function ch3Unlocked(p) { return ch2Done(p); }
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
    else { it.plays = 1; it.chapter = it.chapter || CUR; all[k].items[it.id] = it; }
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
  function stationById(id) { var L = sts(); for (var i = 0; i < L.length; i++) if (L[i].id === id) return L[i]; return null; }
  function doneIn(rec, list) { return rec && rec.done ? list.filter(function (s) { return rec.done[s.id]; }).length : 0; }
  function doneCount(p) { p = p || prog(); var c = cp(p); return c ? doneIn(c, sts()) : 0; }
  function done1(p) { p = p || prog(); return doneIn(p, CHAPTER1.stations); }
  function done2(p) { p = p || prog(); return p && p.ch2 ? doneIn(p.ch2, CHAPTER2.stations) : 0; }
  function pcCount(p) { p = p || prog(); if (!p) return 0; var c = cp(p); return c && c.postcards ? Object.keys(c.postcards).length : 0; }
  function done3(p) { p = p || prog(); return p && p.ch3 ? doneIn(p.ch3, CHAPTER3.stations) : 0; }
  function pcTotal(p) { p = p || prog(); if (!p) return 0; return Object.keys(p.postcards || {}).length + (p.ch2 ? Object.keys(p.ch2.postcards || {}).length : 0) + (p.ch3 ? Object.keys(p.ch3.postcards || {}).length : 0); }
  function unlocked(p, idx) { if (cls().unlockAll) return true; if (idx === 0) return true; var c = cp(p); return !!c.done[sts()[idx - 1].id]; }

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
    try { if (typeof AIRBOAT !== "undefined") AIRBOAT.stop(); } catch (e) {}
    try { if (typeof FOODTRUCK !== "undefined") FOODTRUCK.stop(); } catch (e) {}
    S.scene = scene; S.turn++;
    try { READALOUD.cancel(); } catch (e) {}
    app.innerHTML = html;
    app.scrollTop = 0; window.scrollTo(0, 0);
    try { SFX.refreshHud(); } catch (e) {}
    wireHud();
    if (opts.after) opts.after();
    try { vocabify(app); } catch (e) {}
    try { READALOUD.afterScreen(app); } catch (e) {}
  }
  /* Clickable vocabulary (Chapter 2): bold words that are in the glossary become tap-for-meaning buttons. */
  var VOCAB_KEYS = null;
  function vocabify(root) {
    if (!isTrail() || !root) return;
    var GL = isCh3() ? (typeof GLOSSARY3 !== "undefined" ? GLOSSARY3 : null) : (typeof GLOSSARY2 !== "undefined" ? GLOSSARY2 : null);
    if (!GL) return;
    if (!VOCAB_KEYS || VOCAB_KEYS.gl !== GL) { VOCAB_KEYS = Object.keys(GL).sort(function (a, b) { return b.length - a.length; }); VOCAB_KEYS.gl = GL; }
    $$("section.panel b, section.panel .vocab-demo", root).forEach(function (b) {
      if (b.closest("button, .choice, .wordbank, .hud")) return;
      var w = b.textContent.trim().toLowerCase().replace(/[.,!?:;“”"]/g, "");
      var key = GL[w] ? w : null;
      if (!key) return;
      b.classList.add("vocab"); b.setAttribute("tabindex", "0"); b.setAttribute("role", "button"); b.setAttribute("data-def", GL[key]);
      b.setAttribute("aria-label", b.textContent + ": tap to see what it means");
    });
  }
  function showVocab(el) {
    var old = $("#vocab-pop"); if (old) old.remove();
    var d = document.createElement("div"); d.id = "vocab-pop"; d.className = "vocab-pop"; d.setAttribute("role", "tooltip");
    d.innerHTML = "<b>" + esc(el.textContent.trim()) + "</b>: " + esc(el.getAttribute("data-def"));
    document.body.appendChild(d);
    var r = el.getBoundingClientRect(), w = Math.min(300, window.innerWidth - 16);
    d.style.width = w + "px";
    var left = Math.max(8, Math.min(window.innerWidth - w - 8, r.left + r.width / 2 - w / 2));
    d.style.left = left + "px"; d.style.top = (r.bottom + window.scrollY + 8) + "px";
    sfx("pop");
    clearTimeout(showVocab._t); showVocab._t = setTimeout(function () { if (d.parentNode) d.remove(); }, 5000);
  }
  document.addEventListener("click", function (e) {
    var v = e.target.closest && e.target.closest(".vocab");
    if (v) { e.stopPropagation(); showVocab(v); return; }
    var old = $("#vocab-pop"); if (old && !(e.target.closest && e.target.closest("#vocab-pop"))) old.remove();
  }, true);
  document.addEventListener("keydown", function (e) { var v = e.target.closest && e.target.closest(".vocab"); if (v && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); showVocab(v); } });
  function hud() {
    var p = prog();
    return '<header class="hud"><button class="hud-btn" id="menu" type="button" aria-label="Menu">☰ <span>Menu</span></button>' +
      '<div class="hud-title"><b>Chapter ' + CUR + '</b><span>' + esc(CUR === 1 ? "The Map Room Mystery" : chap().short) + '</span></div>' +
      '<button class="hud-btn hud-pc" id="hud-album" type="button" aria-label="Postcard Album, ' + pcTotal(p) + ' of ' + PC_ALL + ' postcards"><img src="assets/img/icons/icon_album.webp" alt=""> <b>' + pcTotal(p) + '/' + PC_ALL + '</b></button>' +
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
    var p0 = prog();
    var chBtn = function (n, icon, label) { return CUR === n ? "" : '<button class="btn wide" id="mn-ch' + n + '" type="button">' + icon + " " + label + '</button>'; };
    var html = '<div class="menu-list">' +
      '<button class="btn wide" id="mn-hub" type="button">🗺️ ' + hubName() + '</button>' +
      chBtn(1, "🏛️", "Chapter 1: Map Room") +
      (ch2Unlocked(p0) ? chBtn(2, "🌴", "Chapter 2: Southeast Trail") : "") +
      (ch3Unlocked(p0) ? chBtn(3, "🍂", "Chapter 3: Northeast Trail") : "") +
      (airboatUnlocked(p0) ? '<button class="btn wide" id="mn-boat" type="button">🚤 Everglades Airboat Mail Run</button>' : '') +
      '<button class="btn wide" id="mn-album" type="button">📬 Postcard Album</button>' +
      (READALOUD.available() ? '<button class="btn wide" id="mn-ra" type="button">🔊 Read to me settings</button>' : "") +
      '<button class="btn wide" id="mn-snd" type="button">🎵 Sound settings</button>' +
      '<button class="btn wide" id="mn-title" type="button">🏠 Title screen (saves your spot)</button></div>' +
      '<p class="small">Playing as <b>' + esc(S.name) + '</b>. Your progress saves on this device automatically.</p>';
    modal("Menu", html, [{ label: "Close" }]);
    $("#mn-hub").onclick = function () { closeModal(); hub(); };
    if ($("#mn-ch1")) $("#mn-ch1").onclick = function () { closeModal(); enterCh1(); };
    if ($("#mn-ch2")) $("#mn-ch2").onclick = function () { closeModal(); enterCh2(); };
    if ($("#mn-ch3")) $("#mn-ch3").onclick = function () { closeModal(); enterCh3(); };
    if ($("#mn-boat")) $("#mn-boat").onclick = function () { closeModal(); airboatLobby("hub"); };
    $("#mn-album").onclick = function () { closeModal(); album("hub"); };
    if ($("#mn-ra")) $("#mn-ra").onclick = function () { closeModal(); READALOUD.openSettings(); };
    $("#mn-snd").onclick = function () { closeModal(); SFX.openSettings(); };
    $("#mn-title").onclick = function () { closeModal(); title(); };
  }

  /* ---------------- title ---------------- */
  function title() {
    S.music = "title"; music("title");
    var last = jget(LAST_KEY, null), p = last ? prog(last) : null, names = Object.keys(saves());
    var cont = p ? '<button class="btn big title-cont" id="cont" type="button">▶ Continue as <b>' + esc(p.name) + '</b><small>' + pcTotal(p) + ' of ' + PC_ALL + ' postcards found</small></button>' : "";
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
        '<div class="chapter-strip"><span class="chip on">Ch 1 · Map Room Mystery</span>' + (p && ch2Unlocked(p) ? '<span class="chip on">Ch 2 · Southeast</span>' : '<span class="chip off">Ch 2 · Southeast ' + (p ? "🔒 finish Chapter 1" : "") + '</span>') + (p && ch3Unlocked(p) ? '<span class="chip on">Ch 3 · Northeast</span>' : '<span class="chip off">Ch 3 · Northeast ' + (p ? "🔒 finish Chapter 2" : "") + '</span>') + '</div>' +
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
    if (p.lastCh === 3 && ch3Unlocked(p)) return resumeCh3();
    if (p.lastCh === 2 && ch2Unlocked(p)) return resumeCh2();
    CUR = 1;
    if (!p.introDone) return story(CHAPTER1.intro, "intro", p.intro || 0);
    if (p.pos && p.pos.st && stationById(p.pos.st)) return station(p.pos.st, p.pos.i || 0, p.pos.r || 0);
    if (p.complete || doneCount(p) === CHAPTER1.stations.length) { if (!p.complete) return story(CHAPTER1.ending, "ending", p.ending || 0); }
    hub();
  }
  function resumeCh2() {
    var p = prog(), c = p.ch2; CUR = 2;
    if (!c.introDone) return story(CHAPTER2.intro, "intro", c.intro || 0);
    if (c.pos && c.pos.st && stationById(c.pos.st)) return station(c.pos.st, c.pos.i || 0, c.pos.r || 0);
    if (!c.complete && doneIn(c, CHAPTER2.stations) === CHAPTER2.stations.length) return story(CHAPTER2.ending, "ending", c.ending || 0);
    hub();
  }
  function enterCh2() {
    var p = prog();
    if (!ch2Unlocked(p)) { toast("Finish Chapter 1 to open Chapter 2."); return; }
    p.lastCh = 2; putProg(p); resumeCh2();
  }
  function resumeCh3() {
    var p = prog(), c = p.ch3; CUR = 3;
    if (!c.introDone) return story(CHAPTER3.intro, "intro", c.intro || 0);
    if (c.pos && c.pos.st && stationById(c.pos.st)) return station(c.pos.st, c.pos.i || 0, c.pos.r || 0);
    if (!c.complete && doneIn(c, CHAPTER3.stations) === CHAPTER3.stations.length) return story(CHAPTER3.ending, "ending", c.ending || 0);
    hub();
  }
  function enterCh3() {
    var p = prog();
    if (!ch3Unlocked(p)) { toast("Finish Chapter 2 to open Chapter 3."); return; }
    p.lastCh = 3; putProg(p); resumeCh3();
  }
  function enterCh1() { var p = prog(); p.lastCh = 1; putProg(p); CUR = 1; resume(); }

  /* ---------------- story scenes ---------------- */
  function story(steps, kind, idx) {
    var p = prog(), rec = cp(p), s = steps[idx], ch = CHARS[s.speaker], a = ART[s.art];
    if (kind === "intro") { rec.intro = idx; putProg(p); }
    if (kind === "ending") { rec.ending = idx; putProg(p); }
    S.music = kind === "ending" ? "capture" : "investigate"; music(S.music);
    render(kind + ":" + idx, hud() + '<main><section class="panel story">' +
      '<figure class="scene-art"><img src="' + a.src + '" alt="' + esc(a.alt) + '"></figure>' +
      '<div class="speaker"><img class="portrait" src="' + ch.img[s.mood] + '" alt="' + esc(ch.name) + '"><div><b>' + esc(ch.name) + '</b><small>' + esc(ch.role) + '</small></div></div>' +
      '<h2>' + esc(s.title) + '</h2>' +
      s.text.map(function (t) { return '<p class="bubble-p">' + fill(t) + '</p>'; }).join("") +
      '<div class="step-nav">' + (idx > 0 ? '<button class="btn ghost" id="prev" type="button">← Back</button>' : '<span></span>') +
      '<button class="btn primary big" id="next" type="button">' + (idx < steps.length - 1 ? "Next ▶" : (kind === "intro" ? (isTrail() ? "Start the " + chap().hubName + " ▶" : "Enter the Map Room ▶") : "See my badge ▶")) + '</button></div>' +
      dots(steps.length, idx) + '</section></main>');
    $("#next").onclick = function () {
      sfx("tap");
      if (idx < steps.length - 1) return story(steps, kind, idx + 1);
      var q = prog();
      var qr = cp(q);
      if (kind === "intro") { qr.introDone = true; putProg(q); hub(); }
      else { qr.complete = true; putProg(q); complete(); }
    };
    if ($("#prev")) $("#prev").onclick = function () { story(steps, kind, idx - 1); };
  }
  function dots(n, i) { var s = '<div class="dots" aria-hidden="true">'; for (var k = 0; k < n; k++) s += '<i class="' + (k === i ? "on" : k < i ? "past" : "") + '"></i>'; return s + '</div>'; }

  /* ---------------- hub: the Map Room (Ch 1) / Southeast Trail (Ch 2) / Northeast Trail (Ch 3) ---------------- */
  var TRAIL_PTS = ["TLH", "GROVE", "STAUG", "KSC", "OKEE", "EVER", "MIA", "KW", "STAUG"];
  function trailMap(c) {
    var list = CHAPTER2.stations, nextIdx = -1;
    for (var i = 0; i < list.length; i++) if (!c.done[list[i].id]) { nextIdx = i; break; }
    var route = [];
    for (var k = 0; k < list.length; k++) {
      if (!c.done[list[k].id] && k !== nextIdx) break;
      route.push({ pt: TRAIL_PTS[k], state: c.done[list[k].id] ? "done" : "next" });
    }
    if (!route.length) route.push({ pt: TRAIL_PTS[0], state: "next" });
    return MAPSVG.se({ labels: 1, route: route, aria: "Map of the Southeast Trail. Green pins are stops you finished." });
  }
  var TRAIL3_PTS = ["PHL", "PHL", "DC", "BOS", "PHL", "DC", "NIAG", "PHL", "BOS"];
  function trailMap3(c) {
    var list = CHAPTER3.stations, nextIdx = -1, M = MAPS.ne;
    for (var i = 0; i < list.length; i++) if (!c.done[list[i].id]) { nextIdx = i; break; }
    var route = [], seen = {};
    for (var k = 0; k < list.length; k++) {
      if (!c.done[list[k].id] && k !== nextIdx) break;
      var key = TRAIL3_PTS[k], xy = M.pts[key].slice(), n = seen[key] || 0; seen[key] = n + 1;
      if (n) { xy = [xy[0] + 30 * n, xy[1] + 24 * n]; }
      route.push({ xy: xy, state: c.done[list[k].id] ? "done" : "next" });
    }
    if (!route.length) route.push({ xy: M.pts[TRAIL3_PTS[0]], state: "next" });
    return MAPSVG.ne({ labels: 1, route: route, aria: "Map of the Northeast Trail. Green pins are stops you finished." });
  }
  function hub() {
    var p = prog(), c = cp(p), L = sts(), N = L.length; c.pos = null; putProg(p);
    S.music = "map"; music("map");
    var n = doneCount(p), nextIdx = -1;
    for (var i = 0; i < N; i++) if (!c.done[L[i].id]) { nextIdx = i; break; }
    var word = isTrail() ? "Stop" : "Station", back = hubName();
    var line = n === 0 ? "Start at " + word + " 1. Each " + word.toLowerCase() + " hides one of my postcards!" :
      n < N ? "You found " + n + " of " + N + " postcards! " + word + " " + (nextIdx + 1) + " is next." : "All nine postcards found! You can replay any " + word.toLowerCase() + ".";
    var cards = L.map(function (s, i) {
      var d = !!c.done[s.id], open = unlocked(p, i), nx = i === nextIdx;
      return '<button class="station' + (d ? " done" : "") + (nx ? " next" : "") + (open ? "" : " locked") + '" type="button" data-st="' + s.id + '"' + (open ? "" : ' aria-disabled="true"') + '>' +
        '<span class="st-n">' + s.n + '</span><span class="st-ic" aria-hidden="true">' + s.icon + '</span>' +
        '<span class="st-txt"><b>' + esc(s.title) + '</b><small>' + (d ? "✔ Postcard found · tap to replay" : open ? "At " + esc(s.where) : "🔒 Finish " + word.toLowerCase() + " " + (i) + " first") + '</small></span>' +
        '<span class="st-go" aria-hidden="true">' + (d ? "✉" : open ? "▶" : "🔒") + '</span></button>';
    }).join("");
    var artFig = isCh3() ?
      '<figure class="hub-art ch2-hub-art ch3-hub-art"><img src="' + ART.ch3hub.src + '" alt="' + esc(ART.ch3hub.alt) + '"><figcaption><span class="pcbar"><i style="width:' + Math.round(n / N * 100) + '%"></i></span><b>' + n + ' / ' + N + '</b> postcards</figcaption></figure>' +
      '<div class="trail-map map-wrap">' + trailMap3(c) + '<p class="small trail-cap">The Northeast Trail: green pins are stops you finished. The red pin is next.</p></div>' : isCh2() ?
      '<figure class="hub-art ch2-hub-art"><img src="' + ART.ch2hub.src + '" alt="' + esc(ART.ch2hub.alt) + '"><figcaption><span class="pcbar"><i style="width:' + Math.round(n / N * 100) + '%"></i></span><b>' + n + ' / ' + N + '</b> postcards</figcaption></figure>' +
      '<div class="trail-map map-wrap">' + trailMap(c) + '<p class="small trail-cap">The Southeast Trail: green pins are stops you finished. The red pin is next.</p></div>' :
      '<figure class="hub-art"><img src="' + ART.maproom.src + '" alt="' + esc(ART.maproom.alt) + '"><figcaption><span class="pcbar"><i style="width:' + Math.round(n / N * 100) + '%"></i></span><b>' + n + ' / ' + N + '</b> postcards</figcaption></figure>';
    var extra = "";
    if (CUR === 1 && ch2Unlocked(p)) extra += '<button class="btn wide chapter-go" id="go-ch2" type="button">🌴 ' + (p.ch2.complete ? "Replay Chapter 2: The Southeast ▶" : done2(p) || p.ch2.introDone ? "Continue Chapter 2: The Southeast ▶" : "Start Chapter 2: The Southeast ▶") + '</button>';
    if (CUR === 2 && ch3Unlocked(p)) extra += '<button class="btn wide chapter-go" id="go-ch3" type="button">🍂 ' + (p.ch3.complete ? "Replay Chapter 3: The Northeast ▶" : done3(p) || p.ch3.introDone ? "Continue Chapter 3: The Northeast ▶" : "Start Chapter 3: The Northeast ▶") + '</button>';
    if (CUR === 2) extra += '<button class="btn wide ghost chapter-go" id="go-ch1" type="button">🏛️ Back to Chapter 1: Map Room</button>';
    if (CUR === 3) extra += '<button class="btn wide ghost chapter-go" id="go-ch2b" type="button">🌴 Back to Chapter 2: Southeast Trail</button>';
    if (airboatUnlocked(p)) extra += airboatCard();
    render("hub", hud() + '<main><section class="panel hub' + (isTrail() ? " hub2" : "") + '">' + artFig +
      '<div class="speaker small-speaker"><img class="portrait" src="' + CHARS.pip.img[n === N ? "happy" : "worried"] + '" alt="Pip"><p class="ra-read bubble">' + esc(line) + '</p></div>' +
      '<h2>' + (isTrail() ? "The " + chap().hubName : "The Map Room") + '</h2><div class="stations">' + cards + '</div>' +
      (n === N && c.complete ? '<button class="btn primary wide" id="badge" type="button">🏅 See my ' + esc(CUR === 1 ? "Map Master" : chap().badge) + ' badge</button>' : n === N ? '<button class="btn primary wide" id="finish" type="button">Finish Chapter ' + CUR + ' ▶</button>' : "") +
      extra + '</section></main>');
    $$(".station").forEach(function (b) {
      b.onclick = function () {
        var id = b.getAttribute("data-st"), idx = sts().indexOf(stationById(id));
        if (!unlocked(prog(), idx)) { sfx("hint"); toast("Finish " + word + " " + idx + " first. " + word + "s go in order."); return; }
        sfx("pop"); station(id, 0, 0);
      };
    });
    if ($("#badge")) $("#badge").onclick = complete;
    if ($("#finish")) $("#finish").onclick = function () { story(chap().ending, "ending", 0); };
    if ($("#go-ch2")) $("#go-ch2").onclick = function () { sfx("travel"); enterCh2(); };
    if ($("#go-ch1")) $("#go-ch1").onclick = function () { sfx("tap"); enterCh1(); };
    if ($("#go-ch3")) $("#go-ch3").onclick = function () { sfx("travel"); enterCh3(); };
    if ($("#go-ch2b")) $("#go-ch2b").onclick = function () { sfx("tap"); enterCh2(); };
    wireAirboatCard();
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
      case "se": { var so = { labels: a.labels, phys: a.phys, rivers: a.rivers, blank: a.blank, caps: a.caps, hl: a.hl }; inner = MAPSVG.se(so); cap = a.phys ? "Physical features of the Southeast. See the map key." : ""; break; }
      case "fl2": { var fo = {}; ["water", "landforms", "arrows", "grid", "bar", "cities", "hl", "capStar", "pop"].forEach(function (k) { if (a[k] !== undefined) fo[k] = a[k]; }); inner = MAPSVG.fl2(fo); cap = a.pop ? "Bigger circle = more people." : ""; break; }
      case "chart": inner = MAPSVG.rainChart({ seasons: a.seasons, values: a.values }); break;
      case "ne": { var no = { labels: a.labels, phys: a.phys, blank: a.blank, cities: a.cities, hl: a.hl }; inner = MAPSVG.ne(no); cap = a.phys ? "Physical features of the Northeast. See the map key." : ""; break; }
      case "seasons": inner = MAPSVG.seasonsChart({}); break;
      case "branches": inner = MINI.branchesArt(); break;
      case "temp": inner = MAPSVG.tempTable(); break;
      case "symbols": inner = MINI.symbolsArt(); break;
      case "photo": inner = '<img class="photo" src="' + a.src + '" alt="' + esc(a.cap || "Photo") + '">'; cap = a.cap || ""; break;
      case "photos": inner = '<div class="photo-grid">' + a.list.map(function (x) { return '<figure><img class="photo" src="' + x.src + '" alt="' + esc(x.cap) + '"><figcaption>' + esc(x.cap) + '</figcaption></figure>'; }).join("") + '</div>'; break;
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
    cp(p).pos = { st: id, i: i, r: r || 0 }; putProg(p);
    S.music = "investigate"; music("investigate");
    var head = '<div class="st-head"><span class="st-badge">' + st.icon + (isTrail() ? ' Stop ' : ' Station ') + st.n + '</span><b>' + esc(st.title) + '</b>' +
      '<span class="st-prog" aria-label="Step ' + (i + 1) + ' of ' + st.steps.length + '">' + (i + 1) + '/' + st.steps.length + '</span></div>' + dots(st.steps.length, i);
    var next = function () {
      if (i < st.steps.length - 1) station(id, i + 1, 0);
      else foundPostcard(st);
    };
    if (step.t === "teach") return teach(st, step, i, head, next);
    if (step.t === "q") return question(st, step, i, head, next);
    if (step.t === "mini") return mini(st, step, i, head, next, r || 0);
    if (step.t === "story") return storyStep(st, step, i, head, next);
  }
  /* a story scene inside a station (Chapter 2: "Pip and the Storm") */
  function storyStep(st, step, i, head, next) {
    var ch = CHARS[step.speaker], a = ART[step.art];
    render("st:" + st.id + ":" + i, hud() + '<main><section class="panel story">' + head +
      '<figure class="scene-art story-step-art"><img src="' + a.src + '" alt="' + esc(a.alt) + '"></figure>' +
      '<div class="speaker"><img class="portrait" src="' + ch.img[step.mood] + '" alt="' + esc(ch.name) + '"><div><b>' + esc(ch.name) + '</b><small>' + esc(ch.role) + '</small></div></div>' +
      '<h2>' + esc(step.title) + '</h2>' + step.text.map(function (t) { return '<p class="bubble-p">' + fill(t) + '</p>'; }).join("") +
      '<div class="step-nav"><button class="btn ghost" id="prev" type="button">← Back</button><button class="btn primary big" id="next" type="button">Next ▶</button></div></section></main>');
    $("#next").onclick = function () { sfx("tap"); next(); };
    $("#prev").onclick = function () { station(st.id, i - 1, 0); };
  }

  function teach(st, step, i, head, next) {
    var words = step.words ? '<div class="wordbank"><h3>Word Bank</h3>' + step.words.map(function (w) { return '<div class="word"><b>' + esc(w[0]) + '</b> <span>' + esc(w[1]) + '</span></div>'; }).join("") + '</div>' : "";
    render("st:" + st.id + ":" + i, hud() + '<main><section class="panel teach">' + head +
      '<h2>' + (step.label ? '🔎 ' : '📖 ') + esc(step.title) + subjPill(step) + '</h2>' + artHtml(step.art) +
      step.text.map(function (t) { return '<p>' + fill(t) + '</p>'; }).join("") + words +
      '<div class="step-nav">' + (i > 0 ? '<button class="btn ghost" id="prev" type="button">← Back</button>' : '<button class="btn ghost" id="tohub" type="button">← ' + hubName() + '</button>') +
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
      setRound: function (k) { var p = prog(), c = cp(p); if (c.pos) { c.pos.r = k; putProg(p); } S.scene = "st:" + st.id + ":" + i + ":r" + k; S.turn++; api.round = k; },
      getEntry: function () { var p = prog(), k = CUR === 3 ? "ch3" : "ch2"; return p.entries && p.entries[k] ? p.entries[k] : null; },
      saveEntry: function (text) { return saveEntry(text); },
      exitToHub: function () { hub(); },
      exitToNext: function () { var n = $("#next"); if (n && !n.hidden) n.click(); },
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
    var A2 = "assets/img/";
    var m2 = { everglades: A2 + "archive/everglades_sawgrass.webp", castillo: A2 + "archive/castillo.webp", grove: A2 + "art/ch2_grove.webp", smokies: A2 + "archive/smokies.webp", ch2hub: A2 + "art/ch2_hub.webp" };
    if (m2[key]) return '<img src="' + m2[key] + '" alt="">';
    if (key === "symbols" && MINI.symbolsArt) return MINI.symbolsArt();
    var m3 = { niagara: "archive/niagara.webp", independence: "archive/independence_hall.webp", vermont: "archive/vermont_fall.webp", constitution: "archive/constitution_p1.webp",
      capitol: "archive/us_capitol.webp", tuskegee: "archive/tuskegee_airmen.webp", ch3truck: "art/ch3_foodtruck_bg.webp", ch3hub: "art/ch3_hub.webp" };
    if (m3[key]) return '<img src="' + A2 + m3[key] + '" alt="">';
    if (key === "ne") { MAPSVG.lite = true; var s4 = MAPSVG.ne({ labels: 1 }); MAPSVG.lite = false; return s4; }
    MAPSVG.lite = true;
    if (key === "se") { var s2 = MAPSVG.se({ labels: 1 }); MAPSVG.lite = false; return s2; }
    if (key === "fl2" || key === "fl2pop") { var s3 = key === "fl2" ? MAPSVG.fl2({ cities: ["Tallahassee", "Jacksonville"], hl: ["Tallahassee", "Jacksonville"] }) : MAPSVG.fl2({ pop: 1 }); MAPSVG.lite = false; return s3; }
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
    var p = prog(), c = cp(p), first = !c.done[st.id], N = sts().length;
    c.done[st.id] = true; c.postcards[st.postcard] = c.postcards[st.postcard] || Date.now(); c.pos = null; putProg(p);
    sfx(first ? "badge" : "stamp");
    var n = doneCount(p), pc = POSTCARDS[st.postcard];
    render("found:" + st.id, hud() + '<main><section class="panel found">' +
      '<h2>' + (first ? "📬 You found a postcard!" : (isTrail() ? "📬 Stop replayed!" : "📬 Station replayed!")) + '</h2>' +
      '<div class="found-card">' + postcardHtml(st.postcard, st.n, true, false) + '</div>' +
      '<p class="ra-read"><b>' + esc(pc.title) + '</b> ' + esc(pc.fact) + '</p>' +
      '<p class="small">Tap the postcard to flip it. It is saved in your <b>Postcard Album</b>.</p>' +
      '<div class="speaker small-speaker"><img class="portrait" src="' + CHARS.pip.img.happy + '" alt="Pip"><p class="bubble">' + (n < N ? "Thank you! That's " + n + " of " + N + "!" : "That's all nine! You found every postcard!") + '</p></div>' +
      '<div class="step-nav"><button class="btn ghost" id="toalbum" type="button">📬 Album</button><button class="btn primary big" id="next" type="button">' + (n === N && !c.complete ? "Finish Chapter " + CUR + " ▶" : "Back to the " + hubName() + " ▶") + '</button></div></section></main>',
      { after: wirePostcards });
    $("#next").onclick = function () { sfx("tap"); var q = prog(), qc = cp(q); if (n === N && !qc.complete) story(chap().ending, "ending", 0); else hub(); };
    $("#toalbum").onclick = function () { album("hub"); };
  }
  function wirePostcards() {
    $$("button.postcard").forEach(function (b) { b.onclick = function () { sfx("pop"); b.classList.toggle("flipped"); }; });
  }

  function album(back) {
    var p = prog();
    var cards = CHAPTER1.stations.map(function (s) { return postcardHtml(s.postcard, s.n, p && p.postcards[s.postcard], false); }).join("");
    var cards2 = CHAPTER2.stations.map(function (s) { return postcardHtml(s.postcard, s.n, p && p.ch2 && p.ch2.postcards[s.postcard], false).replace("<small>Station ", "<small>Stop "); }).join("");
    var cards3 = CHAPTER3.stations.map(function (s) { return postcardHtml(s.postcard, s.n, p && p.ch3 && p.ch3.postcards[s.postcard], false).replace("<small>Station ", "<small>Stop "); }).join("");
    var n3 = p && p.ch3 ? Object.keys(p.ch3.postcards).length : 0;
    var n2 = p && p.ch2 ? Object.keys(p.ch2.postcards).length : 0, n1 = p ? Object.keys(p.postcards).length : 0;
    var entry = p && p.entries && p.entries.ch2;
    var entryHtml = entry ? '<div class="home-entry" id="home-entry"><div class="he-stamp" aria-hidden="true">✉</div><h3>My Write Back Home Postcard</h3><p class="he-dear">Dear Tampa,</p><p class="he-text ra-read">' + esc(entry.text).replace(/\n/g, "<br>") + '</p><p class="he-sign">From, ' + esc(p.name) + '</p><p class="small">Saved ' + new Date(entry.ts).toLocaleDateString([], { month: "short", day: "numeric" }) + ' · Chapter 2</p></div>' : "";
    var entry3 = p && p.entries && p.entries.ch3;
    if (entry3) entryHtml += '<div class="home-entry" id="home-entry3"><div class="he-stamp" aria-hidden="true">✉</div><h3>My Northeast Write Back Home Postcard</h3><p class="he-dear">Dear Tampa,</p><p class="he-text ra-read">' + esc(entry3.text).replace(/\n/g, "<br>") + '</p><p class="he-sign">From, ' + esc(p.name) + '</p><p class="small">Saved ' + new Date(entry3.ts).toLocaleDateString([], { month: "short", day: "numeric" }) + ' · Chapter 3</p></div>';
    render("album", (back === "title" ? "" : hud()) + '<main><section class="panel album">' +
      '<div class="album-head"><img src="assets/img/icons/icon_album.webp" alt=""><div><h2>Postcard Album</h2><p class="small">' + esc(p ? p.name : "") + ' · ' + pcTotal(p) + ' of ' + PC_ALL + ' postcards. Tap a postcard to flip it.</p></div></div>' +
      '<h3 class="album-ch">Chapter 1 · Map Room Mystery <small>' + n1 + ' of 9</small></h3><div class="album-grid">' + cards + '</div>' +
      '<h3 class="album-ch">Chapter 2 · The Southeast <small>' + n2 + ' of 9</small></h3><div class="album-grid album-grid2">' + cards2 + '</div>' +
      '<h3 class="album-ch">Chapter 3 · The Northeast <small>' + n3 + ' of 9</small></h3><div class="album-grid album-grid2 album-grid3">' + cards3 + '</div>' + entryHtml +
      '<div class="step-nav"><span></span><button class="btn primary big" id="back" type="button">' + (back === "title" ? "← Title screen" : "← Back to the " + hubName()) + '</button></div></section></main>', { after: wirePostcards });
    $("#back").onclick = function () { sfx("tap"); if (back === "title") title(); else resumeOrHub(); };
  }
  function resumeOrHub() { var p = prog(); if (isCh3()) { if (!p.ch3.introDone) return resumeCh3(); return hub(); } if (isCh2()) { if (!p.ch2.introDone) return resumeCh2(); return hub(); } if (!p.introDone) return resume(); hub(); }

  function complete() {
    music("capture");
    var p = prog();
    if (isCh2()) {
      render("complete", hud() + '<main><section class="panel complete complete2">' +
        '<div class="medal"><img src="assets/img/icons/icon_badge.webp" alt="Southeast Explorer badge"><span>' + esc(CHAPTER2.badge) + '</span></div>' +
        '<h2>Chapter 2 complete!</h2>' +
        '<p>Great work, ' + esc(p.name) + '! You earned the <b>' + esc(CHAPTER2.badge) + '</b> badge and found all nine Southeast postcards.</p>' +
        airboatCard(true) +
        (ch3Unlocked(p) ? '<div class="coming open"><b>Chapter 3: The Northeast</b><p>Follow the sandy feather north to Philadelphia and the Northeast.</p><button class="btn primary big" id="start-ch3" type="button">🍂 ' + (p.ch3.introDone ? "Continue" : "Start") + ' Chapter 3 ▶</button></div>' : '<div class="coming"><b>Chapter 3: The Northeast</b><p>Follow the sandy feather north. Coming soon!</p></div>') +
        '<div class="step-nav"><button class="btn ghost" id="toalbum" type="button">📬 Album</button><button class="btn primary big" id="tohub" type="button">🌴 Southeast Trail</button></div></section></main>');
      $("#tohub").onclick = hub;
      if ($("#start-ch3")) $("#start-ch3").onclick = function () { sfx("travel"); enterCh3(); };
      wireAirboatCard();
    } else if (isCh3()) {
      render("complete", hud() + '<main><section class="panel complete complete2 complete3">' +
        '<div class="medal"><img src="assets/img/icons/icon_badge.webp" alt="Northeast Explorer badge"><span>' + esc(CHAPTER3.badge) + '</span></div>' +
        '<h2>Chapter 3 complete!</h2>' +
        '<p>Great work, ' + esc(p.name) + '! You earned the <b>' + esc(CHAPTER3.badge) + '</b> badge and found all nine Northeast postcards.</p>' +
        '<div class="coming"><b>Chapter 4: The Midwest</b><p>Follow the wheat clue to the plains, lakes, and prairies. Coming soon!</p></div>' +
        '<div class="step-nav"><button class="btn ghost" id="toalbum" type="button">📬 Album</button><button class="btn primary big" id="tohub" type="button">🍂 Northeast Trail</button></div></section></main>');
      $("#tohub").onclick = hub;
    } else {
      render("complete", hud() + '<main><section class="panel complete">' +
        '<div class="medal"><img src="assets/img/icons/icon_badge.webp" alt="Map Master badge"><span>Map Master</span></div>' +
        '<h2>Chapter 1 complete!</h2>' +
        '<p>Great work, ' + esc(p.name) + '! You earned the <b>Map Master</b> badge and found all nine postcards.</p>' +
        '<div class="coming open"><b>Chapter 2: The Southeast</b><p>Follow the sandy feather across the Southeast region.</p><button class="btn primary big" id="start-ch2" type="button">🌴 Start Chapter 2 ▶</button></div>' +
        '<div class="step-nav"><button class="btn ghost" id="toalbum" type="button">📬 Album</button><button class="btn primary big" id="tohub" type="button">🗺️ Map Room</button></div></section></main>');
      $("#start-ch2").onclick = function () { sfx("travel"); enterCh2(); };
      $("#tohub").onclick = hub;
    }
    $("#toalbum").onclick = function () { album("hub"); };
  }

  /* ---------------- Write Back Home entry (Chapter 2) ---------------- */
  var ENTRY_MIN = 25;
  function saveEntry(text) {
    var p = prog(); text = String(text || "").trim();
    p.entries = p.entries || {};
    if (CUR === 3) {
      p.entries.ch3 = { text: text, ts: Date.now(), chars: text.length };
      var granted3 = false;
      /* Chapter 3: a real entry (25+ letters) earns 1 extra Airboat bonus play, once per chapter. */
      if (text.length >= ENTRY_MIN && !p.ch3.entryBonus) { p.ch3.entryBonus = true; granted3 = airboatUnlocked(p) && bonusState(p).used >= AIRBOAT_FREE; }
      putProg(p);
      return { bonusGranted: granted3, real: text.length >= ENTRY_MIN };
    }
    var prev = p.entries.ch2;
    p.entries.ch2 = { text: text, ts: Date.now(), chars: text.length };
    var granted = false;
    /* A real entry (25+ letters) earns 1 extra bonus play, once per chapter, and only helps once the free plays are used. */
    if (text.length >= ENTRY_MIN && !p.ch2.entryBonus) { p.ch2.entryBonus = true; granted = airboatLeft(p) >= 0 && bonusState(p).used >= AIRBOAT_FREE; }
    putProg(p);
    return { bonusGranted: granted, real: text.length >= ENTRY_MIN, prev: prev };
  }

  /* ---------------- Milestone reward: Everglades Airboat Mail Run ---------------- */
  var AIRBOAT_FREE = 2;
  function bonusState(p) { p = p || prog(); return p.bonus.airboat; }
  function airboatUnlocked(p) { p = p || prog(); return !!(p && p.ch2 && p.ch2.complete); }
  function airboatAllowed(p) { p = p || prog(); return AIRBOAT_FREE + (p.ch2 && p.ch2.entryBonus ? 1 : 0) + (p.ch3 && p.ch3.entryBonus ? 1 : 0); }
  function airboatLeft(p) { p = p || prog(); return Math.max(0, airboatAllowed(p) - bonusState(p).used); }
  var USED_MSG = "Bonus plays used for this chapter — finish the next chapter or write a Postcard Entry to earn 1 more play!";
  function airboatCard(big) {
    var p = prog(), b = bonusState(p), left = airboatLeft(p);
    return '<div class="reward-card' + (big ? " big" : "") + '" id="reward-card"><div class="rc-ic" aria-hidden="true">🚤</div><div class="rc-txt"><b>Milestone Reward: Everglades Airboat Mail Run</b>' +
      '<small>35-second bonus ride · plays left: <b id="rc-left">' + left + '</b> · personal best: <b>' + (b.best || 0) + '</b> · just for fun, not graded</small></div>' +
      '<button class="btn primary" id="rc-play" type="button">🚤 Play</button></div>';
  }
  function wireAirboatCard() { var b = $("#rc-play"); if (b) b.onclick = function () { sfx("tap"); airboatLobby(S.scene === "complete" ? "complete" : "hub"); }; }
  function airboatLobby(back) {
    var p = prog();
    if (!airboatUnlocked(p)) { toast("Finish Chapter 2 to unlock the Airboat Mail Run."); return; }
    AIRBOAT.stop();
    S.music = "map"; music("map");
    var b = bonusState(p), left = airboatLeft(p);
    render("airboat-lobby", hud() + '<main><section class="panel airboat-lobby">' +
      '<div class="ab-hero" aria-hidden="true"><canvas id="ab-preview" width="960" height="420"></canvas></div>' +
      '<h2>🚤 Everglades Airboat Mail Run</h2>' +
      '<p class="ra-read">Steer the airboat across the river of grass! Scoop up lost <b>postcards</b> (+15) and <b>oranges</b> (+10). Dodge <b>cypress logs</b> and <b>gators</b> (-10). Each ride lasts <b>35 seconds</b>.</p>' +
      '<p class="small ra-read">Move with the <b>arrow keys</b> or <b>A / D</b>, or drag with your mouse or finger.</p>' +
      '<div class="ab-stats"><span>Plays left: <b id="ab-left">' + left + '</b> of ' + airboatAllowed(p) + '</span><span>Personal best: <b id="ab-best">' + (b.best || 0) + '</b></span></div>' +
      (left > 0 ? '<button class="btn primary big wide ab-start" id="ab-go" type="button">▶ Start the Mail Run</button>' :
        '<div class="ab-used" id="ab-used"><p class="ra-read">' + USED_MSG + '</p>' + (!(p.ch2 && p.ch2.entryBonus) || (ch3Unlocked(p) && !(p.ch3 && p.ch3.entryBonus)) ? '<button class="btn" id="ab-write" type="button">✉️ Write my Postcard Entry</button>' : '') + '</div>') +
      '<div class="step-nav"><button class="btn ghost" id="ab-back" type="button">← Back to the learning game</button><span></span></div>' +
      '<p class="small">This bonus game is just for fun. It does not change your standards scores or grades.</p></section></main>');
    if ($("#ab-go")) $("#ab-go").onclick = function () { sfx("tap"); airboatPlay(back); };
    if ($("#ab-write")) $("#ab-write").onclick = function () { sfx("tap"); var w = prog(); if (w.ch2 && w.ch2.entryBonus && ch3Unlocked(w)) { CUR = 3; station("ne_writehome", CHAPTER3.stations[8].steps.length - 1, 0); } else { CUR = 2; station("writehome", CHAPTER2.stations[8].steps.length - 1, 0); } };
    $("#ab-back").onclick = function () { sfx("tap"); if (back === "complete" && isCh2()) complete(); else hub(); };
  }
  function airboatPlay(back) {
    var p = prog(), b = bonusState(p);
    if (!airboatUnlocked(p) || airboatLeft(p) <= 0) return airboatLobby(back);
    b.used++; b.runs = (b.runs || 0) + 1; putProg(p);          /* a play counts when the ride starts */
    music("off");
    render("airboat", '<main class="ab-stage"><div class="ab-hud"><span class="ab-h"><small>Time</small><b id="ab-time">35</b></span><span class="ab-h"><small>Score</small><b id="ab-score">0</b></span>' +
      '<span class="ab-h"><small>Best</small><b id="ab-best2">' + (b.best || 0) + '</b></span><button class="btn ghost sm" id="ab-quit" type="button">✕ Back</button></div>' +
      '<div class="ab-wrap"><canvas id="ab-canvas" aria-label="Everglades Airboat Mail Run game"></canvas>' +
      '<div class="ab-ready" id="ab-ready"><b>Ready?</b><span>Steer with ← →, A / D, or drag</span><button class="btn primary big" id="ab-start" type="button">▶ Go!</button></div>' +
      '<div class="ab-over" id="ab-over" hidden></div></div>' +
      '<div class="ab-touch" aria-hidden="true"><button class="btn ab-btn" id="ab-l" type="button">◀</button><button class="btn ab-btn" id="ab-r" type="button">▶</button></div></main>');
    var canvas = $("#ab-canvas");
    var G = AIRBOAT.start({ canvas: canvas, timeScale: window.PP_AIRBOAT_TIMESCALE || 1,
      onTick: function (left, score, phase) {
        var t = $("#ab-time"); if (t) { var v = Math.ceil(left); if (t.textContent !== String(v)) t.textContent = String(v); t.classList.toggle("low", v <= 5 && phase === "play"); }
      },
      onScore: function (score) { var s = $("#ab-score"); if (s) { s.textContent = String(score); s.classList.remove("bump"); void s.offsetWidth; s.classList.add("bump"); } },
      onEnd: function (score) { showOver(score); }
    });
    function beginIfReady() { if (G.phase === "ready") { G.begin(); var r = $("#ab-ready"); if (r) r.hidden = true; } }
    $("#ab-start").onclick = function (e) { e.stopPropagation(); beginIfReady(); };
    $("#ab-ready").onclick = beginIfReady;
    $("#ab-quit").onclick = function () { sfx("tap"); AIRBOAT.stop(); airboatLobby(back); };
    function kd(e) {
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") { G.keys.left = true; G.target = null; beginIfReady(); e.preventDefault(); }
      if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") { G.keys.right = true; G.target = null; beginIfReady(); e.preventDefault(); }
      if ((e.key === " " || e.key === "Enter") && G.phase === "ready") { beginIfReady(); e.preventDefault(); }
    }
    function ku(e) { if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") G.keys.left = false; if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") G.keys.right = false; }
    window.addEventListener("keydown", kd); window.addEventListener("keyup", ku);
    function px(e) { var r = canvas.getBoundingClientRect(); return (e.clientX - r.left) / r.width * 480; }
    var dragging = false;
    canvas.addEventListener("pointerdown", function (e) { dragging = true; G.target = px(e); G.keys.left = G.keys.right = false; beginIfReady(); try { canvas.setPointerCapture(e.pointerId); } catch (x) {} e.preventDefault(); });
    canvas.addEventListener("pointermove", function (e) { if (dragging) G.target = px(e); });
    canvas.addEventListener("pointerup", function () { dragging = false; });
    canvas.addEventListener("pointercancel", function () { dragging = false; });
    [["#ab-l", "left"], ["#ab-r", "right"]].forEach(function (pair) {
      var btn = $(pair[0]);
      btn.addEventListener("pointerdown", function (e) { G.keys[pair[1]] = true; G.target = null; beginIfReady(); e.preventDefault(); });
      ["pointerup", "pointerleave", "pointercancel"].forEach(function (ev) { btn.addEventListener(ev, function () { G.keys[pair[1]] = false; }); });
    });
    G.unbind = function () { window.removeEventListener("keydown", kd); window.removeEventListener("keyup", ku); };
    function showOver(score) {
      var q = prog(), bs = bonusState(q), isBest = score > (bs.best || 0);
      if (isBest) bs.best = score;
      putProg(q);
      var left = airboatLeft(q), o = $("#ab-over"); if (!o) return;
      o.hidden = false;
      o.innerHTML = '<div class="ab-over-card"><h2>🏁 Time\'s up!</h2><p class="ab-final">Score: <b>' + score + '</b></p>' +
        '<p>' + (isBest ? "🌟 New personal best!" : "Personal best: <b>" + (bs.best || 0) + "</b>") + '</p>' +
        '<p class="small">Plays left: <b id="ab-left-over">' + left + '</b></p>' +
        (left > 0 ? '<button class="btn primary big" id="ab-again" type="button">↻ Play Again</button>' : '<button class="btn big" id="ab-again" type="button" disabled>↻ Play Again</button><p class="ab-used-msg ra-read" id="ab-used-msg">' + USED_MSG + '</p>') +
        '<button class="btn ghost wide" id="ab-done" type="button">← Back to the learning game</button></div>';
      if (left > 0) $("#ab-again").onclick = function () { sfx("tap"); airboatPlay(back); };
      $("#ab-done").onclick = function () { sfx("tap"); AIRBOAT.stop(); if (back === "complete" && isCh2()) complete(); else hub(); };
      try { READALOUD.afterScreen(o); } catch (e) {}
    }
  }

  /* ---------------- Teacher view ---------------- */
  function teacherGate() {
    modal("Teacher view", '<p>This area is for teachers and grown-ups. It shows class progress and settings for this device.</p>', [
      { label: "Not now", cls: "ghost" }, { label: "I'm a teacher ▶", cls: "primary", id: "gate-ok", onClick: function () { teacher(); } }]);
  }
  function inCh(s, n) { return (s.chs || (s.ch ? [s.ch] : [])).indexOf(n) >= 0; }
  var SS_BY_CH = { 1: STANDARDS.filter(function (s) { return inCh(s, 1); }).map(function (s) { return s.code; }), 2: STANDARDS.filter(function (s) { return inCh(s, 2); }).map(function (s) { return s.code; }), 3: STANDARDS.filter(function (s) { return inCh(s, 3); }).map(function (s) { return s.code; }) };
  var ELA_BY_CH = { 1: ELA_STANDARDS.filter(function (s) { return inCh(s, 1); }).map(function (s) { return s.code; }), 2: ELA_STANDARDS.filter(function (s) { return inCh(s, 2); }).map(function (s) { return s.code; }), 3: ELA_STANDARDS.filter(function (s) { return inCh(s, 3); }).map(function (s) { return s.code; }) };
  function uniq(a) { var o = []; a.forEach(function (x) { if (o.indexOf(x) < 0) o.push(x); }); return o; }
  function ssCodes(tc) { return tc === "all" ? uniq(SS_BY_CH[1].concat(SS_BY_CH[2], SS_BY_CH[3])) : SS_BY_CH[tc]; }
  function elaCodes(tc) { return tc === "all" ? uniq(ELA_BY_CH[1].concat(ELA_BY_CH[2], ELA_BY_CH[3])) : ELA_BY_CH[tc]; }
  /* kept for Chapter 1 tools/tests */
  var CH1 = SS_BY_CH[1], ELA_CH1 = ELA_BY_CH[1];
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
  function benchStats(filter, tc) {
    tc = tc || S.tchap || 1;
    var st = {};
    ssCodes(tc).concat(elaCodes(tc)).forEach(function (c) { st[c] = { n: 0, first: 0, hints: 0, shown: 0, samples: 0 }; });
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
  function entriesCsv() {
    function q(v) { v = String(v == null ? "" : v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
    var all = saves(), rows = [["student", "chapter", "activity", "letters", "saved", "text"]];
    Object.keys(all).forEach(function (k) { var p = migrate(all[k]), e = p.entries && p.entries.ch2; if (e) rows.push([p.name, 2, "Write Back Home postcard", e.text.length, new Date(e.ts).toISOString(), e.text]); });
    Object.keys(all).forEach(function (k) { var p = migrate(all[k]), e = p.entries && p.entries.ch3; if (e) rows.push([p.name, 3, "Write Back Home postcard", e.text.length, new Date(e.ts).toISOString(), e.text]); });
    return rows.map(function (r) { return r.map(q).join(","); }).join("\n");
  }
  function csv(kind) {
    function q(v) { v = String(v == null ? "" : v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
    var rows;
    if (kind === "bench") {
      rows = [["student", "subject", "benchmark", "items", "first_try_correct", "percent_first_try", "hints", "answers_shown", "level"]];
      var names = ["__all"].concat(Object.keys(reports()));
      names.forEach(function (k) {
        var s = benchStats(k, "all"), who = k === "__all" ? "ALL STUDENTS" : reports()[k].name;
        uniq(ALL_CH1.concat(SS_BY_CH[2], ELA_BY_CH[2], SS_BY_CH[3], ELA_BY_CH[3])).forEach(function (c) { var x = s[c]; rows.push([who, subjectOf(c), c, x.n, x.first, x.n ? Math.round(x.first / x.n * 100) : "", x.hints, x.shown, level(x)[0]]); });
      });
    } else {
      rows = [["student", "item_id", "benchmarks", "ss_benchmarks", "ela_benchmarks", "prompt", "tries", "hints", "first_try_correct", "answer_shown", "times_played", "first_played", "writing_sample", "chapter"]];
      allItems().forEach(function (x) { var it = x.it; rows.push([x.student, it.id, (it.bench || []).join(" "), (it.bench || []).filter(function (c) { return !isEla(c); }).join(" "), (it.bench || []).filter(isEla).join(" "), it.prompt, it.tries, it.hints, it.firstTry ? "yes" : "no", it.shown ? "yes" : "no", it.plays || 1, it.ts, it.sample || "", it.chapter || (/^c3_/.test(it.id) ? 3 : /^c2_/.test(it.id) ? 2 : 1)]); });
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
    var tc = S.tchap || 1;
    S.music = null; music("off");
    var all = saves(), R = reports(), keys = Object.keys(all);
    var students = keys.length ? '<table class="t-table"><thead><tr><th>Student</th><th>Stations</th><th>Postcards</th><th>Answers</th><th>Last played</th></tr></thead><tbody>' +
      keys.map(function (k) {
        var p = all[k], items = R[k] ? Object.keys(R[k].items).length : 0;
        migrate(p);
        return '<tr><td><b>' + esc(p.name) + '</b>' + (p.complete ? ' 🏅' : '') + (p.ch2.complete ? ' 🌴' : '') + (p.ch3.complete ? ' 🍂' : '') + '</td><td>Ch 1: ' + done1(p) + '/9<br>Ch 2: ' + done2(p) + '/9<br>Ch 3: ' + done3(p) + '/9</td><td>' + pcTotal(p) + '/' + PC_ALL + '</td><td>' + items + '</td><td>' + new Date(p.updated).toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) + '</td></tr>';
      }).join("") + '</tbody></table>' : '<p class="small"><i>No students have played on this device yet.</i></p>';
    var stats = benchStats(filter, tc);
    var opts = '<option value="__all">All students</option>' + Object.keys(R).map(function (k) { return '<option value="' + esc(k) + '"' + (k === filter ? " selected" : "") + '>' + esc(R[k].name) + '</option>'; }).join("");
    function benchTable(codes) {
      return '<table class="t-table bench"><thead><tr><th>Benchmark</th><th>Answers</th><th>First try</th><th>Hints</th><th>Level</th></tr></thead><tbody>' +
        codes.map(function (c) {
          var s = stats[c], L = level(s);
          return '<tr data-bench="' + c + '" data-subject="' + subjectOf(c) + '"><td><b>' + c.replace("ELA.K12.", "ELA ") + '</b><small>' + esc(stdOf(c).text) + '</small></td><td>' + s.n + '</td><td>' + (s.n && s.samples !== s.n ? Math.round(s.first / s.n * 100) + "%" : "–") + '</td><td>' + s.hints + (s.shown ? '<small>' + s.shown + ' shown</small>' : '') + '</td><td><span class="lv ' + L[1] + '">' + L[0] + '</span></td></tr>';
        }).join("") + '</tbody></table>';
    }
    var ctabs = '<div class="t-tabs t-chtabs" role="tablist" aria-label="Chapter"><button type="button" role="tab" id="t-ch-1" class="t-tab' + (tc === 1 ? " on" : "") + '">Chapter 1</button><button type="button" role="tab" id="t-ch-2" class="t-tab' + (tc === 2 ? " on" : "") + '">Chapter 2</button><button type="button" role="tab" id="t-ch-3" class="t-tab' + (tc === 3 ? " on" : "") + '">Chapter 3</button><button type="button" role="tab" id="t-ch-all" class="t-tab' + (tc === "all" ? " on" : "") + '">All chapters</button></div>';
    var tabs = '<div class="t-tabs" role="tablist" aria-label="Benchmark group"><button type="button" role="tab" id="t-tab-ss" class="t-tab' + (group === "ss" ? " on" : "") + '" aria-selected="' + (group === "ss") + '">Social Studies <small>' + ssCodes(tc).length + '</small></button>' +
      '<button type="button" role="tab" id="t-tab-ela" class="t-tab' + (group === "ela" ? " on" : "") + '" aria-selected="' + (group === "ela") + '">ELA (B.E.S.T.) <small>' + elaCodes(tc).length + '</small></button></div>';
    var bench = group === "ela" ? benchTable(elaCodes(tc)) : benchTable(ssCodes(tc));
    var samples = [];
    allItems(filter).forEach(function (x) { if (x.it.sample) samples.push('<li><b>' + esc(x.student) + '</b> <small>(Ch ' + (x.it.chapter || (/^c2_/.test(x.it.id) ? 2 : 1)) + ')</small><b>:</b> “' + esc(x.it.sample) + '”</li>'); });
    var sv = saves();
    Object.keys(sv).forEach(function (k) { var p = migrate(sv[k]), e = p.entries && p.entries.ch2; if (e && (filter === "__all" || keyOf(p.name) === filter) && !samples.some(function (h) { return h.indexOf(esc(e.text)) >= 0; })) samples.push('<li><b>' + esc(p.name) + '</b> <small>(Ch 2 Write Back Home)</small><b>:</b> “' + esc(e.text) + '”</li>');
      var e3 = p.entries && p.entries.ch3; if (e3 && (filter === "__all" || keyOf(p.name) === filter) && !samples.some(function (h) { return h.indexOf(esc(e3.text)) >= 0; })) samples.push('<li><b>' + esc(p.name) + '</b> <small>(Ch 3 Write Back Home)</small><b>:</b> “' + esc(e3.text) + '”</li>'); });
    var sampleHtml = group === "ela" ? '<details class="t-details" id="t-samples"' + (samples.length ? " open" : "") + '><summary>Writing samples (' + samples.length + ')</summary>' + (samples.length ? '<ul class="samples">' + samples.join("") + '</ul>' : '<p class="small">No writing yet. Students write a short postcard to Pip at the end of Chapter 1, Station 9, and a Write Back Home postcard in Chapter 2, Stop 9, and in Chapter 3, Stop 9.</p>') + '<p class="small">Writing is not scored by the game. Use it for teacher review of ELA.3.C.1.4 and ELA.3.V.1.1.</p></details>' : "";
    var ela26 = '<details class="t-details" id="t-ela-list"><summary>Grade 3 ELA benchmarks Postcard Patrol targets (' + ELA_STANDARDS.length + ')</summary><ul class="std-list">' +
      ELA_STANDARDS.map(function (s) {
        var chs = s.chs || [];
        var tag = chs.length ? [chs.map(function (n) { return "Chapter " + n; }).join(" & ") + " (scored)", "lv-strong"] : s.status === "support" ? ["Supported, not scored", "lv-grow"] : ["Later chapters", "lv-none"];
        return '<li class="' + (chs.length ? "in" : "") + '"><b>' + s.code.replace("ELA.K12.", "ELA ") + '</b> ' + esc(s.text) + ' <span class="lv ' + tag[1] + '">' + tag[0] + '</span> <small>' + esc(s.when) + '</small></li>';
      }).join("") + '</ul><p class="small">Source: ' + esc(ELA_SOURCE) + '. Benchmarks the game does not target (for example cursive handwriting) are left out.</p></details>';
    var std35 = '<details class="t-details"><summary>All ' + STANDARDS.length + ' Grade 3 Social Studies benchmarks</summary><ul class="std-list">' +
      STANDARDS.map(function (s) { var chs = s.chs || []; return '<li class="' + (chs.length ? "in" : "") + '"><b>' + s.code + '</b> ' + esc(s.text) + ' <span class="lv ' + (chs.length ? "lv-strong" : "lv-none") + '">' + (chs.length ? chs.map(function (n) { return "Chapter " + n; }).join(" & ") + " (playable)" : "Later chapter (planned)") + '</span></li>'; }).join("") +
      '</ul><p class="small">Source: ' + esc(STANDARDS_SOURCE) + '.</p></details>';
    function keyFor(list, word) { return list.map(function (s) {
      return '<h4>Station ' + s.n + ': ' + esc(s.title) + '</h4><ul>' + s.steps.filter(function (x) { return x.t === "q" || x.t === "mini"; }).map(function (x) {
        if (x.t === "q") { var c = x.choices.filter(function (y) { return y.correct; })[0]; return '<li>' + esc(String(x.prompt).replace(/<[^>]+>/g, '')) + ' <b>' + esc(String(c.label).replace(/<[^>]+>/g, '')) + '</b> <small>' + x.bench.join(", ") + '</small></li>'; }
        return '<li>Mini-game <b>' + esc(x.title) + '</b>: ' + esc(MINI.keyText(x)) + ' <small>' + x.bench.join(", ") + '</small></li>';
      }).join("") + '</ul>';
    }).join(""); }
    var key = '<details class="t-details"><summary>Answer key (Chapter 1)</summary>' + keyFor(CHAPTER1.stations) + '</details>' +
      '<details class="t-details"><summary>Answer key (Chapter 2)</summary>' + keyFor(CHAPTER2.stations).replace(/Station /g, "Stop ") + '</details>' +
      '<details class="t-details"><summary>Answer key (Chapter 3)</summary>' + keyFor(CHAPTER3.stations).replace(/Station /g, "Stop ") + '</details>';
    var c = cls();
    app.innerHTML = "";
    S.scene = "teacher"; S.turn++;
    app.innerHTML = '<div class="teacher">' +
      '<header class="t-head"><button class="btn ghost" id="t-back" type="button">← Title</button><h1>Teacher view</h1><span class="small">v' + esc(GAME_VERSION) + '</span></header>' +
      '<section class="t-sec"><h2>Students on this device</h2>' + students + '</section>' +
      '<section class="t-sec" id="t-bench"><h2>Benchmark report: ' + (tc === "all" ? "Chapters 1, 2 & 3" : "Chapter " + tc) + '</h2>' + ctabs + tabs + '<label class="t-filter">Show <select id="t-filter">' + opts + '</select></label>' + bench + sampleHtml +
        '<p class="small">Level uses first-try answers: Strong is 80% or more, Growing is 50–79%, Needs support is below 50%. Every question lets students try again, so look at hints and “shown” answers too.</p>' +
        '<div class="t-btns"><button class="btn primary" id="t-csv" type="button">⬇ Answers CSV</button><button class="btn" id="t-csv2" type="button">⬇ Benchmark CSV</button><button class="btn" id="t-csv3" type="button">⬇ Postcard Entries CSV</button></div></section>' +
      '<section class="t-sec"><h2>Standards</h2>' + std35 + ela26 + key + '</section>' +
      '<section class="t-sec"><h2>Settings</h2>' +
        '<label class="switch"><input type="checkbox" id="t-unlock"' + (c.unlockAll ? " checked" : "") + '> <span><b>Open all stations</b>: students can play stations in any order.</span></label>' +
        READALOUD.teacherHtml() + SFX.teacherHtml() + '</section>' +
      '<section class="t-sec"><h2>Device data</h2><p class="small">Saves stay in this browser only (keys start with <code>ppat_</code>). Nothing is sent anywhere.</p>' +
        '<button class="btn danger" id="t-reset" type="button">Erase all Postcard Patrol data on this device</button></section></div>';
    try { READALOUD.wireTeacher(); SFX.wireTeacher(); READALOUD.afterScreen(app); } catch (e) {}
    $("#t-back").onclick = title;
    $("#t-csv3").onclick = function () { download("postcard-patrol-entries.csv", entriesCsv()); toast("Postcard Entries CSV downloaded"); };
    ["1", "2", "3", "all"].forEach(function (n) { $("#t-ch-" + n).onclick = function () { S.tchap = n === "all" ? "all" : +n; teacher($("#t-filter").value, group); var b = $("#t-bench"); if (b) b.scrollIntoView(); }; });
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
    chapter: function () { return CUR; }, setChapter: function (n) { CUR = n; },
    airboat: { unlocked: airboatUnlocked, left: airboatLeft, allowed: airboatAllowed, state: bonusState, free: AIRBOAT_FREE },
    entriesCsv: entriesCsv, saveEntry: saveEntry,
    go: { title: title, hub: hub, album: album, teacher: teacher, station: station, complete: complete, ch2: enterCh2, ch3: enterCh3, ch1: enterCh1, airboat: airboatLobby },
    _esc: esc
  };
})();
