/* Florida Trailblazers v13 — Case 2 Chapter 3 extras.
   1) Detective Field Journal Entry (guided writing, saved per detective, shown in the Field Journal and Teacher View).
   2) Milestone reward game "Plant Express: Silver Minaret Run" (35-second runs, 2 plays per milestone,
      +1 play for a real journal entry). Bonus only: never affects standards, scores, ranks, or grades.
   3) Save migration: a v12 Case 2 save parked on the old "Coming soon" end screen (c2playable_end) now
      continues into Chapter 3 from that same scene. Save keys are unchanged. */
window.CH3 = (function () {
  "use strict";
  var KEY = "ftb_ch3_bonus_v13";
  var RUN_SECONDS = 35;
  var BASE_PLAYS = 2;
  var MIN_ENTRY = 25;
  var ENTRY_ID = "case2_ch3";

  function X() { return window.FTBX; }
  function esc(s) { return X() ? X().esc(String(s == null ? "" : s)) : String(s == null ? "" : s); }
  function sfx(n) { try { if (window.SFX) SFX.play(n); } catch (e) {} }
  function load() { try { var v = JSON.parse(localStorage.getItem(KEY) || "null"); if (v && typeof v === "object") { v.players = v.players || {}; return v; } } catch (e) {} return { players: {} }; }
  function store(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} }
  function nameKey(n) { return String(n || "Guest").trim().toLowerCase() || "guest"; }
  function playerName() {
    var st = X() && X().S ? X().S() : null;
    if (st && st.name) { try { if (window.V3 && V3.current) return V3.current() || st.name; } catch (e) {} return st.name; }
    try { var sv = window.CASE && CASE.readSave ? CASE.readSave("case2") : null; if (sv && sv.name) return sv.name; } catch (e) {}
    return "Guest";
  }
  function slot(d, name) {
    var k = nameKey(name);
    if (!d.players[k]) d.players[k] = { name: name || "Guest", entries: {}, express: { unlocked: false, playsUsed: 0, bonus: false, best: 0, runs: 0 } };
    var p = d.players[k];
    p.entries = p.entries || {};
    p.express = p.express || { unlocked: false, playsUsed: 0, bonus: false, best: 0, runs: 0 };
    return p;
  }

  /* ---------- migration (same keys, additive only) ---------- */
  function migrate() {
    try {
      var sv = window.CASE && CASE.readSave ? CASE.readSave("case2") : null;
      if (!sv || sv.scene !== "c2playable_end" || sv.v13migrated) return false;
      sv.v13migrated = true; /* scene id kept: c2playable_end is now the Chapter 3 bridge */
      localStorage.setItem(CASE.saveKey("case2"), JSON.stringify(sv));
      return true;
    } catch (e) { return false; }
  }

  /* ---------- journal entry ---------- */
  var STEMS = [
    "Case Note: Henry Plant's railroad changed Tampa by...",
    "At the Tampa Bay Hotel, I noticed...",
    "I think the Cigar Box Code clue means..."
  ];
  var GUIDES = [
    "How did Henry Plant's railroad change Tampa? Give one detail.",
    "What did you notice about the Tampa Bay Hotel, its silver minarets, or 1898?",
    "What do you think Penny's clue about \"three countries\" means, and where does it lead?"
  ];
  function entryOf(name) { var d = load(); var p = d.players[nameKey(name || playerName())]; return p && p.entries ? p.entries[ENTRY_ID] || null : null; }
  function isReal(text) { return String(text || "").trim().length >= MIN_ENTRY; }

  function saveEntry(text) {
    var d = load(), p = slot(d, playerName());
    var t = String(text || "").slice(0, 1200);
    p.entries[ENTRY_ID] = { text: t, updated: Date.now(), chapter: 3, caseId: "case2", title: "Chapter 3: Henry Plant and the Tampa Bay Hotel" };
    var granted = false;
    if (isReal(t) && !p.express.bonus) { p.express.bonus = true; granted = true; }
    store(d);
    /* mirror into the Case 2 save (additive field) */
    try {
      var st = X().S();
      if (st && window.CASE && CASE.id() === "case2") { st.journalEntries = st.journalEntries || {}; st.journalEntries[ENTRY_ID] = p.entries[ENTRY_ID]; X().save(); }
    } catch (e) {}
    return granted;
  }

  function entryFormHtml(inScene) {
    var e = entryOf();
    return '<div class="ch3-entry" id="ch3-entry">' +
      '<p class="ch3-lead">Write <b>2–3 sentences</b> in your own words. Tap a sentence starter to drop it into your note.</p>' +
      '<ol class="ch3-guides">' + GUIDES.map(function (g) { return "<li>" + esc(g) + "</li>"; }).join("") + "</ol>" +
      '<div class="ch3-stems" role="group" aria-label="Sentence starters">' + STEMS.map(function (s, i) { return '<button type="button" class="btn sm ch3-stem" data-stem="' + i + '">' + esc(s) + "</button>"; }).join("") + "</div>" +
      '<label class="typed-lbl" for="ch3-text">My Field Journal entry</label>' +
      '<textarea id="ch3-text" class="ch3-text" rows="6" maxlength="1200" spellcheck="true" placeholder="Start typing your case note here...">' + esc(e ? e.text : "") + "</textarea>" +
      '<div class="ch3-count small" id="ch3-count"></div>' +
      '<div class="btn-row left"><button type="button" class="btn primary" id="ch3-save">💾 Save my entry</button>' +
      (inScene ? '<button type="button" class="btn" id="ch3-continue">Continue to the lawn ➜</button>' : "") + "</div>" +
      '<p class="feedback" id="ch3-msg" aria-live="polite"></p>' +
      '<p class="small">Saved on this device only. Writing practice is not graded and does not change your case score.</p></div>';
  }
  function wireEntry(root, inScene) {
    var ta = root.querySelector("#ch3-text"); if (!ta) return;
    var count = root.querySelector("#ch3-count"), msg = root.querySelector("#ch3-msg");
    function upd() { var n = ta.value.trim().length; count.textContent = n + " characters" + (n >= MIN_ENTRY ? " ✓" : " (write at least " + MIN_ENTRY + " to earn 1 extra bonus play)"); }
    ta.addEventListener("input", upd); upd();
    root.querySelectorAll(".ch3-stem").forEach(function (b) {
      b.onclick = function () {
        sfx("click");
        var s = STEMS[+b.getAttribute("data-stem")];
        var v = ta.value;
        if (v.indexOf(s) >= 0) { ta.focus(); return; }
        ta.value = (v.trim() ? v.replace(/\s*$/, "") + "\n" : "") + s + " ";
        ta.focus(); try { ta.setSelectionRange(ta.value.length, ta.value.length); } catch (e) {}
        upd();
      };
    });
    root.querySelector("#ch3-save").onclick = function () {
      var granted = saveEntry(ta.value);
      sfx(granted ? "badge" : "pop");
      msg.textContent = "✓ Saved in your Field Journal." + (granted ? " 🚂 You earned 1 extra Plant Express bonus play!" : (isReal(ta.value) ? "" : " Write a little more (at least " + MIN_ENTRY + " characters) to earn an extra bonus play."));
      upd();
    };
    var c = root.querySelector("#ch3-continue");
    if (c) c.onclick = function () {
      if (ta.value.trim() && (!entryOf() || entryOf().text !== ta.value)) saveEntry(ta.value);
      sfx("click"); X().go("ph5clue");
    };
  }
  function openEntry(from) {
    var inScene = from === "scene" && X().S() && X().S().scene === "phjournal";
    X().modal("✍️ Detective Field Journal Entry", entryFormHtml(inScene), [{ label: "Back to the case", cls: "ghost" }], { cls: "wide ch3-entry-modal", escClose: true });
    wireEntry(document.getElementById("modal"), false);
  }

  /* ---------- unlock + plays ---------- */
  function markUnlocked() { var d = load(), p = slot(d, playerName()); if (!p.express.unlocked) { p.express.unlocked = true; store(d); } }
  function isUnlocked(name) {
    var d = load(), p = d.players[nameKey(name || playerName())];
    if (p && p.express && p.express.unlocked) return true;
    try { var sv = window.CASE && CASE.readSave ? CASE.readSave("case2") : null; var ch4ids = ["c2ch3_end","yc1","yc1casitas","yc2","yc3","yc3word","yc4","yc4cart","yc4order","ycjournal","yc5clue","yc5map","c2ch4_end"]; if (sv && (ch4ids.indexOf(sv.scene) >= 0 || (sv.visitedScenes && ch4ids.some(function(id){ return sv.visitedScenes[id]; })))) return true; } catch (e) {}
    return false;
  }
  function playsLeft() { var d = load(), p = slot(d, playerName()), ex = p.express; return Math.max(0, BASE_PLAYS + (ex.bonus ? 1 : 0) - (ex.playsUsed || 0)); }
  function bestOf() { var d = load(), p = slot(d, playerName()); return p.express.best || 0; }

  /* ---------- reward game ---------- */
  var root = null, raf = 0, G = null, lastFrom = "scene", keyHandler = null;
  function closeExpress() {
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    if (keyHandler) { window.removeEventListener("keydown", keyHandler, true); keyHandler = null; }
    if (root && root.parentNode) root.remove();
    root = null; G = null;
  }
  function backToLearning() {
    var from = lastFrom; closeExpress();
    if (from === "journal" && window.JOURNAL) { JOURNAL.open({ from: "game", caseId: "case2" }); return; }
    if (X() && X().render) X().render();
  }
  function openExpress(from) {
    lastFrom = from || "scene";
    closeExpress();
    if (!isUnlocked()) {
      X().modal("🚂 Plant Express: Silver Minaret Run", "<p>Finish <b>Case 2, Chapter 3: Henry Plant and the Tampa Bay Hotel</b> to unlock this bonus game.</p>", [{ label: "Back" }]);
      return;
    }
    root = document.createElement("div");
    root.id = "express-root"; root.className = "express-root";
    root.setAttribute("role", "dialog"); root.setAttribute("aria-modal", "true"); root.setAttribute("aria-label", "Plant Express: Silver Minaret Run bonus game");
    document.body.appendChild(root);
    keyHandler = function (e) {
      if (!G) return;
      var k = e.key;
      if (k === "Escape") { e.preventDefault(); backToLearning(); return; }
      if (!G.running) return;
      if (k === "ArrowUp" || k === "w" || k === "W") { e.preventDefault(); moveLane(-1); }
      else if (k === "ArrowDown" || k === "s" || k === "S") { e.preventDefault(); moveLane(1); }
    };
    window.addEventListener("keydown", keyHandler, true);
    showStart();
  }
  function playsLine() {
    var left = playsLeft(), d = load(), p = slot(d, playerName());
    return '<p class="ex-plays" id="ex-plays">Bonus plays left: <b>' + left + "</b> of " + (BASE_PLAYS + (p.express.bonus ? 1 : 0)) + " · Personal best: <b>" + bestOf() + "</b></p>";
  }
  function usedMessage() {
    var d = load(), p = slot(d, playerName());
    return p.express.bonus
      ? "Bonus plays used for this chapter — keep investigating!"
      : "Bonus plays used for this chapter — keep investigating or write a Field Journal entry to earn 1 more play!";
  }
  function showStart() {
    var left = playsLeft();
    root.innerHTML = '<div class="ex-panel">' +
      '<h2>🚂 Plant Express: Silver Minaret Run</h2>' +
      '<p class="ex-sub">Milestone reward · Case 2, Chapter 3</p>' +
      "<p>Run Henry Plant's steam train into Tampa! Switch tracks to dodge <b>fallen timber</b> 🪵 and <b>cattle</b> 🐄. Collect <b>brass hotel trunks</b> 🧳 (+10) and <b>golden tickets</b> 🎫 (+25).</p>" +
      '<p class="small"><b>Controls:</b> ↑ ↓ arrow keys or W / S · tap the ▲ ▼ buttons · or tap a track. Each run lasts <b>35 seconds</b>.</p>' +
      playsLine() +
      (left > 0 ? '<div class="btn-row"><button type="button" class="btn primary big" id="ex-start">🚂 Start the run</button></div>'
                : '<p class="ex-used" id="ex-used">' + esc(usedMessage()) + "</p>" + (!slot(load(), playerName()).express.bonus ? '<div class="btn-row"><button type="button" class="btn" id="ex-write">✍️ Write a Field Journal entry</button></div>' : "")) +
      '<div class="btn-row"><button type="button" class="btn" id="ex-back">← Back to the learning game</button></div>' +
      '<p class="small">Bonus fun only — it does not change your standards, scores, or grades.</p></div>';
    var s = root.querySelector("#ex-start"); if (s) s.onclick = function () { startRun(); };
    var w = root.querySelector("#ex-write"); if (w) w.onclick = function () { closeExpress(); openEntry("express"); };
    root.querySelector("#ex-back").onclick = backToLearning;
    var f = s || root.querySelector("#ex-back"); if (f) f.focus({ preventScroll: true });
  }

  function startRun() {
    if (playsLeft() <= 0) { showStart(); return; }
    var d = load(), p = slot(d, playerName());
    p.express.playsUsed = (p.express.playsUsed || 0) + 1; p.express.runs = (p.express.runs || 0) + 1; store(d);
    root.innerHTML = '<div class="ex-hud"><div class="ex-title" aria-hidden="true">🚂 Silver Minaret Run</div>' +
      '<div class="ex-stat"><span class="ex-lbl">⏱ Time</span><b id="ex-time">' + RUN_SECONDS + '</b></div>' +
      '<div class="ex-stat"><span class="ex-lbl">Score</span><b id="ex-score">0</b></div>' +
      '<div class="ex-stat"><span class="ex-lbl">Best</span><b id="ex-best">' + bestOf() + '</b></div>' +
      '<button type="button" class="ex-leave" id="ex-quit" aria-label="Leave the bonus game">× Leave</button></div>' +
      '<div class="ex-stage"><canvas id="ex-canvas" width="900" height="480" aria-label="Plant Express game area"></canvas></div>' +
      '<div class="ex-controls"><button type="button" class="btn ex-up" id="ex-up" aria-label="Move up one track"><span class="ex-arrow" aria-hidden="true">▲</span> Up</button>' +
      '<button type="button" class="btn ex-down" id="ex-down" aria-label="Move down one track"><span class="ex-arrow" aria-hidden="true">▼</span> Down</button></div>';
    root.querySelector("#ex-quit").onclick = backToLearning;
    root.querySelector("#ex-up").onclick = function () { moveLane(-1); };
    root.querySelector("#ex-down").onclick = function () { moveLane(1); };
    var cv = root.querySelector("#ex-canvas");
    cv.addEventListener("pointerdown", function (e) {
      if (!G || !G.running) return;
      var r = cv.getBoundingClientRect(), y = (e.clientY - r.top) / r.height * 3;
      var target = Math.max(0, Math.min(2, Math.floor(y)));
      if (target !== G.lane) { G.lane = target; sfx("tap"); puff(G.tx, laneY(G.lane) + 10, 3); }
    });
    G = { cv: cv, ctx: cv.getContext("2d"), lane: 1, y: laneY(1), tx: 150, items: [], puffs: [], pops: [], score: 0, t0: performance.now(), last: performance.now(), spawn: 0, running: true, shake: 0, scroll: 0, chuff: 0, ended: false };
    sfx("travel");
    puff(G.tx, laneY(1) - 40, 6);
    raf = requestAnimationFrame(loop);
  }
  function laneY(i) { return 214 + i * 112; }
  function moveLane(d) { if (!G || !G.running) return; var n = Math.max(0, Math.min(2, G.lane + d)); if (n !== G.lane) { G.lane = n; sfx("tap"); } }
  function puff(x, y, n) { if (!G) return; for (var i = 0; i < n; i++) G.puffs.push({ x: x + (Math.random() - 0.5) * 20, y: y, r: 6 + Math.random() * 8, vx: -30 - Math.random() * 40, vy: -30 - Math.random() * 30, life: 0.9 }); }

  var TYPES = [
    { kind: "timber", bad: true, pts: 0 }, { kind: "cattle", bad: true, pts: 0 },
    { kind: "trunk", bad: false, pts: 10 }, { kind: "trunk", bad: false, pts: 10 },
    { kind: "ticket", bad: false, pts: 25 }
  ];
  function spawnItem() {
    var t = TYPES[Math.floor(Math.random() * TYPES.length)];
    var lane = Math.floor(Math.random() * 3);
    G.items.push({ kind: t.kind, bad: t.bad, pts: t.pts, lane: lane, x: 960, hit: false });
  }
  function loop(now) {
    if (!G || !root) return;
    var dt = Math.min(0.05, (now - G.last) / 1000); G.last = now;
    var el = (now - G.t0) / 1000, left = Math.max(0, RUN_SECONDS - el);
    var speed = 260 + el * 6;
    G.scroll += speed * dt;
    G.spawn -= dt;
    if (G.spawn <= 0 && left > 1.2) { spawnItem(); G.spawn = Math.max(0.55, 1.05 - el * 0.012); }
    G.y += (laneY(G.lane) - G.y) * Math.min(1, dt * 14);
    G.chuff -= dt; if (G.chuff <= 0) { puff(G.tx - 10, G.y - 62, 1); G.chuff = 0.22; }
    G.items.forEach(function (it) { it.x -= speed * dt; });
    G.items = G.items.filter(function (it) { return it.x > -80; });
    G.items.forEach(function (it) {
      if (it.hit || it.lane !== G.lane) return;
      if (Math.abs(it.x - G.tx) < 58) {
        it.hit = true;
        if (it.bad) { G.score = Math.max(0, G.score - 5); G.shake = 0.35; sfx("wrong"); G.pops.push({ x: it.x, y: laneY(it.lane) - 30, text: it.kind === "cattle" ? "Moo! −5" : "Bump! −5", life: 0.9, bad: true }); puff(G.tx + 40, G.y - 10, 8); }
        else { G.score += it.pts; sfx("pickup"); G.pops.push({ x: it.x, y: laneY(it.lane) - 30, text: "+" + it.pts, life: 0.9 }); }
      }
    });
    G.puffs.forEach(function (p) { p.x += p.vx * dt; p.y += p.vy * dt; p.r += 12 * dt; p.life -= dt; });
    G.puffs = G.puffs.filter(function (p) { return p.life > 0; });
    G.pops.forEach(function (p) { p.y -= 40 * dt; p.life -= dt; });
    G.pops = G.pops.filter(function (p) { return p.life > 0; });
    if (G.shake > 0) G.shake -= dt;
    draw();
    var tEl = root.querySelector("#ex-time"), sEl = root.querySelector("#ex-score");
    if (tEl) tEl.textContent = Math.ceil(left);
    if (sEl) sEl.textContent = G.score;
    if (left <= 0) { endRun(); return; }
    raf = requestAnimationFrame(loop);
  }
  /* ---------- illustrated art (visual only) ---------- */
  function rr(c, x, y, w, h, r) { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }
  function hash(n) { var x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  function circ(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); }
  function ell(c, x, y, rx, ry, rot) { c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2); }
  function shadow(c, x, y, rx, ry, a) { c.fillStyle = "rgba(40,30,10," + (a == null ? .28 : a) + ")"; ell(c, x, y, rx, ry); c.fill(); }
  function lg(c, x0, y0, x1, y1, stops) { var g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(function (s) { g.addColorStop(s[0], s[1]); }); return g; }

  function drawCloud(c, x, y, s, a) {
    c.save(); c.globalAlpha = a;
    c.fillStyle = "#f6b27a";
    [[0, 4, 22, 11], [20, -4, 26, 15], [46, 2, 22, 12], [24, 8, 34, 9]].forEach(function (p) { ell(c, x + p[0] * s, y + (p[1] + 3) * s, p[2] * s, p[3] * s); c.fill(); });
    c.fillStyle = "#fff1d6";
    [[0, 4, 21, 10], [20, -4, 25, 14], [46, 2, 21, 11], [24, 8, 33, 8]].forEach(function (p) { ell(c, x + p[0] * s, y + p[1] * s, p[2] * s, p[3] * s); c.fill(); });
    c.fillStyle = "rgba(255,255,255,.75)";
    ell(c, x + 18 * s, y - 7 * s, 14 * s, 6 * s); c.fill();
    c.restore();
  }

  function palm(c, x, base, h, col, lite) {
    c.save();
    c.strokeStyle = col; c.lineWidth = Math.max(2, h * 0.07); c.lineCap = "round";
    c.beginPath(); c.moveTo(x, base); c.quadraticCurveTo(x + h * 0.05, base - h * 0.55, x + h * 0.02, base - h); c.stroke();
    var tx = x + h * 0.02, ty = base - h;
    for (var i = 0; i < 9; i++) {
      var a = -Math.PI + i * (Math.PI / 8) + (i > 4 ? 0.25 : -0.05);
      var len = h * (0.42 + 0.08 * Math.sin(i * 1.7));
      var ex = tx + Math.cos(a) * len, ey = ty + Math.sin(a) * len * 0.75 + len * 0.28;
      c.strokeStyle = i % 2 ? col : lite; c.lineWidth = Math.max(1.5, h * 0.055);
      c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo(tx + Math.cos(a) * len * 0.6, ty + Math.sin(a) * len * 0.5 - len * 0.18, ex, ey); c.stroke();
    }
    c.fillStyle = lite; circ(c, tx, ty + 2, h * 0.07); c.fill();
    c.restore();
  }
  function oak(c, x, base, w, col, lite) {
    c.save();
    c.fillStyle = "#4a3322"; c.fillRect(x - w * 0.05, base - w * 0.35, w * 0.1, w * 0.36);
    c.fillStyle = col;
    [[0, -0.55, 0.34], [-0.3, -0.42, 0.27], [0.3, -0.42, 0.27], [-0.15, -0.62, 0.25], [0.18, -0.64, 0.24]].forEach(function (p) { circ(c, x + p[0] * w, base + p[1] * w, p[2] * w); c.fill(); });
    c.fillStyle = lite;
    [[-0.08, -0.66, 0.16], [0.16, -0.56, 0.12]].forEach(function (p) { circ(c, x + p[0] * w, base + p[1] * w, p[2] * w); c.fill(); });
    c.strokeStyle = "rgba(170,175,150,.55)"; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(x - w * 0.42, base - w * 0.3); c.quadraticCurveTo(x - w * 0.5, base - w * 0.1, x - w * 0.46, base + w * 0.02); c.stroke();
    c.restore();
  }

  /* Tampa Bay Hotel tile (640 wide), drawn with its ground line at y=0 */
  function hotelTile(c) {
    var base = 0;
    /* far wings */
    c.fillStyle = lg(c, 0, -70, 0, 0, [[0, "#b4523a"], [1, "#8e3a28"]]);
    c.fillRect(8, -62, 120, 62); c.fillRect(512, -62, 120, 62);
    c.fillStyle = "#6e2a1d"; c.fillRect(8, -66, 120, 5); c.fillRect(512, -66, 120, 5);
    /* main block */
    c.fillStyle = lg(c, 0, -96, 0, 0, [[0, "#c85a3e"], [0.5, "#ad4430"], [1, "#8c3624"]]);
    c.fillRect(120, -92, 400, 92);
    /* brick courses */
    c.strokeStyle = "rgba(90,30,20,.22)"; c.lineWidth = 1;
    for (var by = -86; by < -2; by += 7) { c.beginPath(); c.moveTo(120, by); c.lineTo(520, by); c.stroke(); }
    /* cornice */
    c.fillStyle = "#f1e2c4"; c.fillRect(116, -98, 408, 7);
    c.fillStyle = "#c9b28a"; c.fillRect(116, -92, 408, 2);
    c.fillStyle = "#efe0c0"; c.fillRect(6, -70, 124, 5); c.fillRect(510, -70, 124, 5);
    /* veranda arches */
    function arch(x, y, w, h, fill) {
      c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - h + w / 2); c.arc(x + w / 2, y - h + w / 2, w / 2, Math.PI, 0); c.lineTo(x + w, y); c.closePath();
      c.fillStyle = fill; c.fill();
    }
    for (var i = 0; i < 13; i++) {
      var ax = 128 + i * 30;
      arch(ax, -4, 22, 34, "#5e2418");
      arch(ax + 2, -4, 18, 31, lg(c, 0, -34, 0, -4, [[0, "#ffd98a"], [1, "#f2a64e"]]));
    }
    c.fillStyle = "#f1e2c4"; c.fillRect(124, -40, 392, 3);
    /* upper windows, two rows */
    for (var r = 0; r < 2; r++) for (var j = 0; j < 14; j++) {
      var wx = 132 + j * 27.5, wy = r ? -50 : -80;
      arch(wx, wy, 14, 22, "#f0dfbf");
      arch(wx + 2, wy, 10, 19, (j + r) % 3 === 0 ? "#ffe6a0" : "#ffcf78");
    }
    /* wing windows */
    for (var k = 0; k < 4; k++) { arch(20 + k * 28, -14, 14, 26, "#f0dfbf"); arch(22 + k * 28, -14, 10, 23, "#ffd27a"); arch(524 + k * 26, -14, 14, 26, "#f0dfbf"); arch(526 + k * 26, -14, 10, 23, "#ffd27a"); }
    /* towers with silver onion domes */
    function tower(x, top, w) {
      c.fillStyle = lg(c, x - w / 2, 0, x + w / 2, 0, [[0, "#a8402c"], [0.45, "#c65a3e"], [1, "#8a3322"]]);
      c.fillRect(x - w / 2, top, w, -top);
      c.fillStyle = "#f1e2c4"; c.fillRect(x - w / 2 - 3, top - 4, w + 6, 5);
      arch(x - 5, top + 30, 10, 20, "#ffe2a0");
      arch(x - 5, top + 60, 10, 18, "#ffd27a");
      /* dome */
      var dy = top - 6, dw = w * 0.62;
      c.fillStyle = lg(c, x - dw, 0, x + dw, 0, [[0, "#8f9aa6"], [0.3, "#f4f7fa"], [0.55, "#d3dbe2"], [1, "#7d8894"]]);
      c.beginPath(); c.moveTo(x - dw, dy);
      c.bezierCurveTo(x - dw * 1.15, dy - dw * 0.9, x - dw * 0.75, dy - dw * 1.55, x, dy - dw * 2.25);
      c.bezierCurveTo(x + dw * 0.75, dy - dw * 1.55, x + dw * 1.15, dy - dw * 0.9, x + dw, dy);
      c.closePath(); c.fill();
      c.strokeStyle = "rgba(70,80,95,.45)"; c.lineWidth = 1; c.stroke();
      c.fillStyle = "rgba(255,255,255,.8)"; ell(c, x - dw * 0.35, dy - dw * 1.1, dw * 0.16, dw * 0.5, 0.2); c.fill();
      c.fillStyle = "#e9c766"; c.fillRect(x - dw - 1, dy - 2, dw * 2 + 2, 3);
      /* finial + crescent */
      var fy = dy - dw * 2.25;
      c.strokeStyle = "#e9c766"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x, fy); c.lineTo(x, fy - 12); c.stroke();
      c.fillStyle = "#f6dc86"; circ(c, x, fy - 5, 1.8); c.fill();
      c.strokeStyle = "#f6dc86"; c.lineWidth = 1.8; c.beginPath(); c.arc(x + 0.4, fy - 14.5, 3.6, Math.PI * 0.42, Math.PI * 1.58); c.stroke();
    }
    tower(150, -128, 30); tower(320, -142, 36); tower(490, -128, 30);
    tower(60, -96, 22); tower(580, -96, 22);
    /* central gable */
    c.fillStyle = "#b84a32"; c.beginPath(); c.moveTo(280, -98); c.lineTo(320, -118); c.lineTo(360, -98); c.closePath(); c.fill();
    c.strokeStyle = "#f1e2c4"; c.lineWidth = 2; c.stroke();
  }

  var bgCache = null;
  function buildBg() {
    var cv = document.createElement("canvas"); cv.width = 900; cv.height = 480;
    var c = cv.getContext("2d"), W = 900, H = 480, HOR = 176;
    /* golden-hour sky */
    c.fillStyle = lg(c, 0, 0, 0, HOR, [[0, "#4f6fa8"], [0.28, "#9a7fb0"], [0.55, "#ef9a78"], [0.8, "#f9c27a"], [1, "#ffe2a0"]]);
    c.fillRect(0, 0, W, HOR + 2);
    /* sun low over the bay */
    var sx = 690, sy = 118;
    var glow = c.createRadialGradient(sx, sy, 10, sx, sy, 150);
    glow.addColorStop(0, "rgba(255,240,190,.95)"); glow.addColorStop(0.25, "rgba(255,210,130,.55)"); glow.addColorStop(1, "rgba(255,190,120,0)");
    c.fillStyle = glow; c.fillRect(sx - 160, sy - 160, 320, 320);
    c.fillStyle = lg(c, 0, sy - 30, 0, sy + 30, [[0, "#fff6d0"], [1, "#ffc46a"]]); circ(c, sx, sy, 30); c.fill();
    /* clouds */
    [[40, 34, 1.1, .9], [250, 22, .8, .8], [430, 48, 1.25, .85], [790, 30, .9, .85], [150, 70, .6, .6], [600, 62, .7, .65]].forEach(function (p) { drawCloud(c, p[0], p[1], p[2], p[3]); });
    /* birds */
    c.strokeStyle = "rgba(70,40,40,.6)"; c.lineWidth = 1.6;
    [[330, 40], [352, 30], [372, 44], [560, 34]].forEach(function (b) { c.beginPath(); c.moveTo(b[0] - 6, b[1]); c.quadraticCurveTo(b[0] - 3, b[1] - 4, b[0], b[1]); c.quadraticCurveTo(b[0] + 3, b[1] - 4, b[0] + 6, b[1]); c.stroke(); });
    /* bay / river band */
    c.fillStyle = lg(c, 0, 128, 0, HOR, [[0, "#f7c98a"], [0.4, "#d9a27e"], [1, "#9fb0b8"]]);
    c.fillRect(0, 128, W, HOR - 128);
    c.fillStyle = "rgba(255,236,180,.75)";
    for (var i = 0; i < 46; i++) { var yy = 134 + hash(i) * 38; c.fillRect(sx - 40 + (hash(i + 90) - 0.5) * (30 + (yy - 130) * 2.2), yy, 6 + hash(i + 5) * 22, 1.6); }
    c.strokeStyle = "rgba(255,245,215,.35)"; c.lineWidth = 1;
    for (var w2 = 0; w2 < 22; w2++) { var wx = hash(w2 + 40) * W, wy = 140 + hash(w2 + 70) * 30; c.beginPath(); c.moveTo(wx, wy); c.lineTo(wx + 14 + hash(w2) * 16, wy); c.stroke(); }
    /* far shore line of trees */
    c.fillStyle = "#7d7a6a";
    c.beginPath(); c.moveTo(0, 134);
    for (var t = 0; t <= W; t += 10) c.lineTo(t, 128 + Math.sin(t * 0.07) * 1.5 + hash(t) * 2);
    c.lineTo(W, 134); c.closePath(); c.fill();
    c.fillStyle = "rgba(255,220,160,.35)"; c.fillRect(0, 133, W, 1.5);
    /* distant palms + oaks silhouettes */
    for (var p1 = 0; p1 < 14; p1++) { var px = p1 * 68 + hash(p1 + 3) * 30; if (p1 % 3 === 1) oak(c, px, 150, 70 + hash(p1) * 20, "#4f5a45", "#6a7456"); else palm(c, px, 152, 50 + hash(p1 + 8) * 26, "#4a5240", "#5d664c"); }
    bgCache = cv;
  }

  function drawBackground(c, W, H, scroll) {
    if (!bgCache) buildBg();
    c.drawImage(bgCache, 0, 0);
    /* far palms along the shore, behind the hotel */
    for (var x3 = -((scroll * 0.08) % 300) - 300; x3 < W + 300; x3 += 300) { palm(c, x3 + 40, 172, 62, "#3d4a38", "#52604a"); palm(c, x3 + 190, 172, 50, "#3d4a38", "#52604a"); }
    /* hotel parallax: hotel groups with water/park gaps between them */
    var TW = 900, off = -((scroll * 0.14) % TW);
    c.save(); c.translate(0, 180); c.scale(0.66, 0.66);
    for (var x = off - TW; x < W + TW; x += TW) {
      c.save(); c.translate(x / 0.66, 0);
      c.save(); c.translate(-30, 0); hotelTile(c); c.restore();
      c.restore();
    }
    c.restore();
    /* palms and oaks in the gaps, in front */
    for (var x2 = -((scroll * 0.14) % TW) - TW; x2 < W + TW; x2 += TW) {
      oak(c, x2 + 470, 184, 86, "#33502e", "#4a6c3a");
      palm(c, x2 + 530, 184, 92, "#2f4a2c", "#45683a");
      palm(c, x2 + 575, 184, 70, "#2a4428", "#3f6036");
      oak(c, x2 + 850, 184, 70, "#33502e", "#4a6c3a");
      palm(c, x2 + 815, 184, 80, "#2f4a2c", "#45683a");
    }
    /* warm haze at the horizon */
    c.fillStyle = lg(c, 0, 150, 0, 186, [[0, "rgba(255,205,140,0)"], [1, "rgba(255,200,130,.22)"]]); c.fillRect(0, 150, W, 36);
  }

  function sawPalmetto(c, x, y, s, col) {
    c.strokeStyle = col; c.lineWidth = 1.6 * s; c.lineCap = "round";
    for (var i = 0; i < 6; i++) {
      var a = -Math.PI * 0.95 + i * (Math.PI * 0.9 / 5);
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 11 * s, y + Math.sin(a) * 9 * s); c.stroke();
      c.fillStyle = col;
      c.beginPath(); c.moveTo(x + Math.cos(a) * 5 * s, y + Math.sin(a) * 4 * s);
      c.lineTo(x + Math.cos(a - 0.25) * 12 * s, y + Math.sin(a - 0.25) * 10 * s);
      c.lineTo(x + Math.cos(a + 0.25) * 12 * s, y + Math.sin(a + 0.25) * 10 * s); c.closePath(); c.fill();
    }
  }
  function flower(c, x, y, col) {
    c.fillStyle = col;
    for (var i = 0; i < 5; i++) { var a = i * Math.PI * 2 / 5; circ(c, x + Math.cos(a) * 2.6, y + Math.sin(a) * 2.6, 2.1); c.fill(); }
    c.fillStyle = "#ffe27a"; circ(c, x, y, 1.6); c.fill();
  }

  function drawGround(c, W, H, scroll) {
    var top = 176;
    c.fillStyle = lg(c, 0, top, 0, H, [[0, "#8fae55"], [0.35, "#7aa248"], [1, "#5f8a3c"]]);
    c.fillRect(-10, top, W + 20, H - top + 10);
    /* grass texture flecks */
    for (var i = 0; i < 260; i++) {
      var gx = ((hash(i) * 1200 - scroll * 0.85) % 1200 + 1200) % 1200 - 150, gy = top + 6 + hash(i + 500) * (H - top - 6);
      c.strokeStyle = hash(i + 9) > 0.5 ? "rgba(210,225,130,.35)" : "rgba(50,85,30,.28)"; c.lineWidth = 1.4;
      c.beginPath(); c.moveTo(gx, gy); c.lineTo(gx + 1.5, gy - 4 - hash(i + 3) * 3); c.stroke();
    }
    /* soft grass patches */
    var per = 1400;
    for (var q = 0; q < 26; q++) {
      var qx = ((hash(q + 300) * per - scroll * 0.85) % per + per) % per - 200, qy = 190 + hash(q + 320) * 285;
      c.fillStyle = hash(q) > 0.5 ? "rgba(190,210,110,.16)" : "rgba(60,95,35,.14)";
      ell(c, qx, qy, 40 + hash(q + 7) * 50, 8 + hash(q + 8) * 8); c.fill();
    }
    /* saw palmetto + wildflowers + grass tufts, scrolling with the ground, between lanes */
    var bands = [187, 264, 382, 470];
    for (var b = 0; b < bands.length; b++) {
      var span = 150, total = span * 10;
      for (var k = 0; k < 10; k++) {
        var wx = ((k * span + b * 53 + hash(k * 3 + b) * 40 - scroll * 0.85) % total + total) % total - 80;
        var wy = bands[b] + (hash(k + b * 10) - 0.5) * (b === 0 ? 4 : 9);
        var m = (k + b) % 3;
        if (m === 0) sawPalmetto(c, wx, wy, b === 0 ? 0.75 : 1.15, b === 0 ? "#5d7f3a" : "#4a7030");
        else if (m === 1) { flower(c, wx, wy - 3, (k % 3 === 0) ? "#f7f2e2" : (k % 3 === 1 ? "#f2c23a" : "#e58aa8")); flower(c, wx + 10, wy + 3, "#f6e7b0"); flower(c, wx - 8, wy + 4, (k % 2) ? "#f2c23a" : "#f7f2e2"); }
        else {
          c.strokeStyle = "rgba(55,90,32,.55)"; c.lineWidth = 1.6; c.lineCap = "round";
          for (var g2 = -2; g2 <= 2; g2++) { c.beginPath(); c.moveTo(wx, wy + 4); c.quadraticCurveTo(wx + g2 * 3, wy - 3, wx + g2 * 5.5, wy - 8 - Math.abs(g2)); c.stroke(); }
        }
      }
    }
  }

  function drawTracks(c, W, scroll) {
    for (var i = 0; i < 3; i++) {
      var y = laneY(i);
      /* ballast bed */
      c.fillStyle = "rgba(40,30,15,.22)"; rr(c, -10, y + 20, W + 20, 40, 10); c.fill();
      c.fillStyle = lg(c, 0, y + 16, 0, y + 56, [[0, "#b9ad9a"], [0.5, "#a3967f"], [1, "#847863"]]);
      rr(c, -10, y + 16, W + 20, 40, 8); c.fill();
      var bo = (scroll % 24);
      for (var g = 0; g < 120; g++) {
        var bx = ((hash(g + i * 200) * (W + 40) - bo * 1) % (W + 40) + W + 40) % (W + 40) - 20;
        var byy = y + 18 + hash(g + 77 + i) * 36;
        c.fillStyle = hash(g + i) > 0.5 ? "rgba(230,222,205,.55)" : "rgba(80,70,55,.45)";
        ell(c, bx, byy, 2.2, 1.5, hash(g) * 3); c.fill();
      }
      /* ties */
      var step = 42, off = scroll % step;
      for (var sx = -off - step; sx < W + step; sx += step) {
        c.fillStyle = "rgba(30,20,10,.35)"; rr(c, sx + 2, y + 23, 24, 30, 3); c.fill();
        c.fillStyle = lg(c, sx, 0, sx + 24, 0, [[0, "#7a5636"], [0.5, "#8e6742"], [1, "#5e4026"]]);
        rr(c, sx, y + 20, 24, 30, 3); c.fill();
        c.strokeStyle = "rgba(45,28,14,.45)"; c.lineWidth = 1;
        c.beginPath(); c.moveTo(sx + 6, y + 22); c.lineTo(sx + 7, y + 48); c.moveTo(sx + 16, y + 22); c.lineTo(sx + 15, y + 48); c.stroke();
        c.fillStyle = "#3a3a3e"; c.fillRect(sx + 4, y + 26, 3, 3); c.fillRect(sx + 17, y + 43, 3, 3);
      }
      /* rails */
      [y + 28, y + 44].forEach(function (ry, n) {
        c.fillStyle = "#3b3f46"; c.fillRect(-10, ry - 1, W + 20, 5);
        c.fillStyle = lg(c, 0, ry - 2, 0, ry + 3, [[0, "#e3e7ec"], [0.45, "#aab1ba"], [1, "#5d646d"]]);
        c.fillRect(-10, ry - 2, W + 20, 3.5);
        c.fillStyle = "rgba(255,255,255,.75)"; c.fillRect(-10, ry - 2, W + 20, 1);
      });
      if (i === G.lane) {
        c.fillStyle = lg(c, 0, y - 60, 0, y + 56, [[0, "rgba(255,226,140,0)"], [0.5, "rgba(255,226,140,.16)"], [1, "rgba(255,226,140,0)"]]);
        c.fillRect(-10, y - 62, W + 20, 120);
      }
    }
  }

  function drawWheel(c, x, y, r, ang, driver) {
    c.fillStyle = "#1b1c20"; circ(c, x, y, r); c.fill();
    c.fillStyle = lg(c, x - r, y - r, x + r, y + r, [[0, "#6b7078"], [1, "#2c2f35"]]); circ(c, x, y, r - 2.5); c.fill();
    c.fillStyle = "#23252a"; circ(c, x, y, r - 4.5); c.fill();
    c.strokeStyle = "#8d939b"; c.lineWidth = 1.6;
    var n = driver ? 8 : 6;
    for (var s = 0; s < n; s++) { var a = ang + s * Math.PI * 2 / n; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * (r - 4), y + Math.sin(a) * (r - 4)); c.stroke(); }
    c.fillStyle = "#c9a24a"; circ(c, x, y, 3.2); c.fill();
    c.fillStyle = "#3a2a10"; circ(c, x, y, 1.4); c.fill();
  }

  function drawTrain(c, tx, ty, t, scroll) {
    var ang = scroll / 15;
    /* shadow */
    shadow(c, tx + 5, ty + 50, 118, 8, .32);
    /* tender behind */
    c.fillStyle = lg(c, 0, ty - 34, 0, ty + 24, [[0, "#3b3f47"], [1, "#1d1f24"]]);
    rr(c, tx - 128, ty - 30, 52, 54, 4); c.fill();
    c.fillStyle = "#2a2c31"; c.fillRect(tx - 124, ty - 36, 44, 8);
    c.fillStyle = "#1a1b1f"; for (var q = 0; q < 5; q++) { ell(c, tx - 120 + q * 9, ty - 36, 5, 3.5); c.fill(); }
    c.strokeStyle = "#b8913f"; c.lineWidth = 2; c.strokeRect(tx - 126, ty - 28, 48, 50);
    c.fillStyle = "#d9b45a"; c.font = "bold 9px Georgia, serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("PLANT", tx - 102, ty - 2);
    drawWheel(c, tx - 116, ty + 32, 9, ang, false); drawWheel(c, tx - 90, ty + 32, 9, ang, false);
    /* cowcatcher */
    c.fillStyle = lg(c, tx + 60, 0, tx + 100, 0, [[0, "#8e2a24"], [1, "#5e1a16"]]);
    c.beginPath(); c.moveTo(tx + 58, ty + 4); c.lineTo(tx + 100, ty + 42); c.lineTo(tx + 58, ty + 42); c.closePath(); c.fill();
    c.strokeStyle = "#e0c27a"; c.lineWidth = 1.4;
    for (var b = 1; b < 6; b++) { c.beginPath(); c.moveTo(tx + 58 + b * 6.5, ty + 6 + b * 5.6); c.lineTo(tx + 58 + b * 6.5, ty + 42); c.stroke(); }
    c.fillStyle = "#d9b45a"; c.fillRect(tx + 58, ty + 40, 44, 3);
    /* frame */
    c.fillStyle = "#7a1f1c"; rr(c, tx - 80, ty + 20, 142, 8, 2); c.fill();
    /* boiler */
    c.fillStyle = lg(c, 0, ty - 40, 0, ty + 22, [[0, "#5a606a"], [0.25, "#3a3f48"], [0.7, "#23262c"], [1, "#15171b"]]);
    rr(c, tx - 70, ty - 38, 118, 60, 10); c.fill();
    c.fillStyle = "rgba(255,235,200,.22)"; rr(c, tx - 64, ty - 35, 104, 6, 3); c.fill();
    /* brass bands */
    c.fillStyle = lg(c, 0, ty - 38, 0, ty + 22, [[0, "#f3d98a"], [0.5, "#c79a3e"], [1, "#8a6520"]]);
    [-44, -14, 16].forEach(function (dx) { c.fillRect(tx + dx, ty - 38, 4, 60); });
    /* smokebox front */
    c.fillStyle = lg(c, tx + 36, 0, tx + 52, 0, [[0, "#34383f"], [1, "#1a1c20"]]); rr(c, tx + 36, ty - 38, 16, 60, [0, 8, 8, 0]); c.fill();
    c.strokeStyle = "#b8913f"; c.lineWidth = 2; c.beginPath(); c.moveTo(tx + 44, ty - 36); c.lineTo(tx + 44, ty + 20); c.stroke();
    c.fillStyle = "#c9a24a"; circ(c, tx + 44, ty - 8, 3); c.fill();
    /* steam dome */
    c.fillStyle = lg(c, tx - 34, 0, tx - 14, 0, [[0, "#f0d27c"], [0.5, "#d4a94a"], [1, "#8f6a22"]]);
    c.beginPath(); c.moveTo(tx - 34, ty - 36); c.lineTo(tx - 34, ty - 46); c.arc(tx - 24, ty - 46, 10, Math.PI, 0); c.lineTo(tx - 14, ty - 36); c.closePath(); c.fill();
    c.fillStyle = "#f7e3a0"; ell(c, tx - 27, ty - 49, 3, 4, -0.4); c.fill();
    /* sand dome */
    c.fillStyle = "#b8913f"; c.beginPath(); c.moveTo(tx + 2, ty - 37); c.arc(tx + 9, ty - 37, 7, Math.PI, 0); c.closePath(); c.fill();
    /* stack with flared top */
    c.fillStyle = lg(c, tx - 60, 0, tx - 46, 0, [[0, "#3c4047"], [0.5, "#23262b"], [1, "#14161a"]]);
    c.fillRect(tx - 58, ty - 66, 12, 30);
    c.beginPath(); c.moveTo(tx - 60, ty - 62); c.lineTo(tx - 64, ty - 74); c.lineTo(tx - 42, ty - 74); c.lineTo(tx - 46, ty - 62); c.closePath(); c.fill();
    c.fillStyle = "#c79a3e"; c.fillRect(tx - 64, ty - 75, 22, 2.5);
    /* bell */
    c.fillStyle = "#e0b850"; c.beginPath(); c.moveTo(tx - 6, ty - 40); c.quadraticCurveTo(tx - 6, ty - 52, tx, ty - 52); c.quadraticCurveTo(tx + 6, ty - 52, tx + 6, ty - 40); c.closePath(); c.fill();
    c.fillStyle = "#8a6520"; c.fillRect(tx - 7, ty - 40, 14, 2);
    /* cab */
    c.fillStyle = lg(c, tx - 84, 0, tx - 44, 0, [[0, "#7e1f24"], [0.4, "#b8323a"], [1, "#7a1d22"]]);
    rr(c, tx - 84, ty - 62, 40, 84, 3); c.fill();
    c.fillStyle = "#f3e3bf"; c.fillRect(tx - 84, ty - 6, 40, 4);
    /* cab window with glow + engineer */
    rr(c, tx - 78, ty - 54, 28, 26, 3); c.fillStyle = lg(c, 0, ty - 54, 0, ty - 28, [[0, "#ffe9a8"], [1, "#f2b85a"]]); c.fill();
    c.fillStyle = "#2a211c";
    circ(c, tx - 64, ty - 43, 5.5); c.fill(); rr(c, tx - 71, ty - 38, 14, 12, 3); c.fill();
    c.fillStyle = "#3b3026"; ell(c, tx - 64, ty - 48, 8, 2.5); c.fill(); rr(c, tx - 69, ty - 54, 10, 7, 2); c.fill();
    c.strokeStyle = "#e9d7ae"; c.lineWidth = 2; rr(c, tx - 78, ty - 54, 28, 26, 3); c.stroke();
    /* cab roof */
    c.fillStyle = lg(c, 0, ty - 72, 0, ty - 60, [[0, "#4a4f58"], [1, "#23262b"]]);
    c.beginPath(); c.moveTo(tx - 92, ty - 60); c.quadraticCurveTo(tx - 64, ty - 76, tx - 36, ty - 60); c.closePath(); c.fill();
    c.fillRect(tx - 92, ty - 62, 56, 4);
    c.fillStyle = "#c79a3e"; c.fillRect(tx - 92, ty - 58, 56, 2);
    /* headlamp + light cone */
    c.save();
    var cone = lg(c, tx + 60, 0, tx + 250, 0, [[0, "rgba(255,236,170,.38)"], [0.6, "rgba(255,232,160,.14)"], [1, "rgba(255,232,160,0)"]]);
    c.fillStyle = cone; c.beginPath(); c.moveTo(tx + 60, ty - 30); c.quadraticCurveTo(tx + 170, ty - 22, tx + 250, ty - 2); c.lineTo(tx + 250, ty + 50); c.quadraticCurveTo(tx + 170, ty + 40, tx + 60, ty - 16); c.closePath(); c.fill();
    c.fillStyle = lg(c, tx + 60, 0, tx + 200, 0, [[0, "rgba(255,244,200,.22)"], [1, "rgba(255,244,200,0)"]]);
    c.beginPath(); c.moveTo(tx + 60, ty - 27); c.lineTo(tx + 200, ty + 12); c.lineTo(tx + 200, ty + 36); c.lineTo(tx + 60, ty - 19); c.closePath(); c.fill();
    c.restore();
    c.fillStyle = "#8a6520"; c.fillRect(tx + 50, ty - 42, 4, 8);
    c.fillStyle = lg(c, tx + 50, 0, tx + 62, 0, [[0, "#f3d98a"], [1, "#a87c2a"]]); rr(c, tx + 50, ty - 36, 12, 14, 2); c.fill();
    c.fillStyle = "#fff4c8"; ell(c, tx + 62, ty - 29, 2.5, 6); c.fill();
    var hg = c.createRadialGradient(tx + 63, ty - 29, 1, tx + 63, ty - 29, 16); hg.addColorStop(0, "rgba(255,245,200,.9)"); hg.addColorStop(1, "rgba(255,220,140,0)");
    c.fillStyle = hg; circ(c, tx + 63, ty - 29, 16); c.fill();
    /* number plate */
    c.fillStyle = "#f1dfb0"; circ(c, tx + 44, ty - 8, 0); 
    /* driving wheels + connecting rod */
    var wd = [[tx - 58, 15], [tx - 22, 15], [tx + 14, 15]];
    wd.forEach(function (w) { drawWheel(c, w[0], ty + 30, w[1], ang, true); });
    drawWheel(c, tx + 44, ty + 34, 9, ang, false);
    var px = Math.cos(ang) * 8, py = Math.sin(ang) * 8;
    c.strokeStyle = "#c8ccd2"; c.lineWidth = 3.5; c.lineCap = "round";
    c.beginPath(); c.moveTo(tx - 58 + px, ty + 30 + py); c.lineTo(tx + 14 + px, ty + 30 + py); c.stroke();
    c.strokeStyle = "#7d828a"; c.lineWidth = 2.5; c.beginPath(); c.moveTo(tx + 14 + px, ty + 30 + py); c.lineTo(tx + 40, ty + 18); c.stroke();
    wd.forEach(function (w) { c.fillStyle = "#e2c26a"; circ(c, w[0] + px, ty + 30 + py, 2.6); c.fill(); });
  }

  function drawSteam(c) {
    G.puffs.forEach(function (p, i) {
      var a = Math.max(0, Math.min(1, p.life * 0.9));
      c.save(); c.globalAlpha = a * 0.85;
      c.fillStyle = "rgba(190,170,150,.35)";
      [[0, 2, 1], [-0.5, 0.2, 0.6], [0.55, 0.1, 0.65], [0.1, -0.5, 0.6]].forEach(function (o) { circ(c, p.x + o[0] * p.r, p.y + o[1] * p.r, p.r * o[2]); c.fill(); });
      c.fillStyle = "#fbf6ea";
      [[0, 0, 0.95], [-0.5, 0.1, 0.6], [0.55, 0, 0.62], [0.05, -0.5, 0.58]].forEach(function (o) { circ(c, p.x + o[0] * p.r, p.y + o[1] * p.r - 1, p.r * o[2]); c.fill(); });
      c.fillStyle = "rgba(255,255,255,.9)"; circ(c, p.x - p.r * 0.2, p.y - p.r * 0.45, p.r * 0.32); c.fill();
      c.restore();
    });
  }

  function drawLog(c, x, y) {
    shadow(c, x + 3, y + 30, 46, 6, .3);
    for (var k = 0; k < 3; k++) {
      var ly = y + 20 - k * 11 + (k === 2 ? 0 : 0), lx = x + (k === 1 ? -4 : k === 2 ? 2 : 0), len = 70 - (k === 2 ? 8 : 0);
      if (k === 2) { lx = x + 1; }
      var top = ly - 6;
      c.fillStyle = lg(c, 0, top, 0, top + 12, [[0, "#a8754a"], [0.5, "#7d5230"], [1, "#4f3119"]]);
      rr(c, lx - len / 2, top, len, 12, 5); c.fill();
      c.strokeStyle = "rgba(40,22,10,.45)"; c.lineWidth = 1;
      c.beginPath(); c.moveTo(lx - len / 2 + 8, top + 4); c.quadraticCurveTo(lx, top + 3, lx + len / 2 - 8, top + 5);
      c.moveTo(lx - len / 2 + 10, top + 8); c.quadraticCurveTo(lx + 4, top + 9, lx + len / 2 - 6, top + 8); c.stroke();
      c.fillStyle = "rgba(40,22,10,.5)"; ell(c, lx + len * 0.15, top + 6, 3, 2); c.fill();
      /* moss */
      c.fillStyle = "#7f9a4a"; for (var m = 0; m < 4; m++) { ell(c, lx - len / 2 + 12 + m * 13 + k * 3, top + 1.5, 4, 2); c.fill(); }
      /* cut end */
      c.fillStyle = "#d8b27e"; ell(c, lx - len / 2 + 2, top + 6, 4, 6); c.fill();
      c.strokeStyle = "#9a7346"; c.lineWidth = 0.8; ell(c, lx - len / 2 + 2, top + 6, 2.2, 3.6); c.stroke();
    }
  }

  function drawCattle(c, x, y) {
    shadow(c, x, y + 32, 36, 5, .3);
    c.fillStyle = "#8a5530";
    /* legs */
    [[-20, 0], [-12, 0], [12, 0], [20, 0]].forEach(function (l, i) { c.fillStyle = i % 2 ? "#9c6440" : "#7a4a2a"; c.fillRect(x + l[0] - 2.5, y + 8, 5, 24); c.fillStyle = "#2c211a"; c.fillRect(x + l[0] - 3, y + 28, 6, 4); });
    /* tail */
    c.strokeStyle = "#8a5530"; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x - 28, y - 12); c.quadraticCurveTo(x - 36, y - 2, x - 33, y + 12); c.stroke();
    c.fillStyle = "#3a261a"; ell(c, x - 33, y + 13, 2.5, 4); c.fill();
    /* body */
    c.fillStyle = lg(c, 0, y - 20, 0, y + 12, [[0, "#b5794a"], [1, "#8a5530"]]);
    ell(c, x - 2, y - 4, 29, 17); c.fill();
    /* patches */
    c.fillStyle = "#f3ead8";
    ell(c, x - 12, y - 8, 9, 6, 0.3); c.fill(); ell(c, x + 8, y + 2, 7, 5, -0.2); c.fill(); ell(c, x - 2, y + 8, 6, 3.5); c.fill();
    /* head (facing left) */
    c.fillStyle = "#a86a3e"; ell(c, x - 30, y - 8, 11, 9, -0.3); c.fill();
    c.fillStyle = "#f3ead8"; ell(c, x - 33, y - 12, 5, 4); c.fill();
    c.fillStyle = "#d9a98a"; ell(c, x - 38, y - 3, 6, 4.5); c.fill();
    c.fillStyle = "#5a3a2a"; circ(c, x - 40, y - 3, 1); c.fill(); circ(c, x - 36, y - 2, 1); c.fill();
    c.fillStyle = "#1d140e"; circ(c, x - 31, y - 10, 1.6); c.fill();
    /* ears + horns */
    c.fillStyle = "#8a5530"; ell(c, x - 24, y - 15, 5, 2.5, -0.5); c.fill();
    c.strokeStyle = "#efe3c4"; c.lineWidth = 2.2; c.lineCap = "round";
    c.beginPath(); c.moveTo(x - 27, y - 16); c.quadraticCurveTo(x - 28, y - 23, x - 33, y - 24); c.stroke();
    c.beginPath(); c.moveTo(x - 34, y - 16); c.quadraticCurveTo(x - 38, y - 22, x - 42, y - 21); c.stroke();
  }

  function drawTrunk(c, x, y, t) {
    var bob = Math.sin(t * 3 + x * 0.01) * 2;
    y += bob;
    shadow(c, x, y + 26 - bob, 30, 5, .28);
    var gl = c.createRadialGradient(x, y, 6, x, y, 42); gl.addColorStop(0, "rgba(255,226,140,.45)"); gl.addColorStop(1, "rgba(255,226,140,0)");
    c.fillStyle = gl; circ(c, x, y, 42); c.fill();
    c.fillStyle = lg(c, 0, y - 20, 0, y + 22, [[0, "#c98a4a"], [1, "#8a5528"]]);
    rr(c, x - 27, y - 18, 54, 40, 4); c.fill();
    c.fillStyle = lg(c, 0, y - 22, 0, y - 8, [[0, "#dca060"], [1, "#a86a34"]]);
    rr(c, x - 27, y - 22, 54, 14, [5, 5, 1, 1]); c.fill();
    c.fillStyle = "#3b2616"; c.fillRect(x - 27, y - 10, 54, 2);
    /* brass straps + corners */
    c.fillStyle = lg(c, 0, y - 22, 0, y + 22, [[0, "#f6df90"], [1, "#b88a30"]]);
    c.fillRect(x - 19, y - 22, 6, 44); c.fillRect(x + 13, y - 22, 6, 44);
    [[-27, -22], [21, -22], [-27, 16], [21, 16]].forEach(function (p) { c.fillRect(x + p[0], y + p[1], 6, 6); });
    c.fillStyle = "#f3d98a"; rr(c, x - 5, y - 4, 10, 11, 2); c.fill();
    c.fillStyle = "#5a3a10"; circ(c, x, y + 1, 1.6); c.fill();
    c.strokeStyle = "#4a2c14"; c.lineWidth = 2; rr(c, x - 27, y - 22, 54, 44, 4); c.stroke();
    c.fillStyle = "rgba(255,255,255,.35)"; c.fillRect(x - 24, y - 20, 48, 2);
  }

  function drawTicket(c, x, y, t) {
    var bob = Math.sin(t * 3.2 + x * 0.012) * 3;
    y += bob;
    shadow(c, x, y + 24 - bob, 28, 4.5, .25);
    var gl = c.createRadialGradient(x, y, 4, x, y, 46); gl.addColorStop(0, "rgba(255,220,110,.6)"); gl.addColorStop(1, "rgba(255,220,110,0)");
    c.fillStyle = gl; circ(c, x, y, 46); c.fill();
    c.save(); c.translate(x, y); c.rotate(-0.06);
    c.fillStyle = lg(c, 0, -18, 0, 18, [[0, "#fff8e2"], [1, "#f1dfb0"]]);
    rr(c, -31, -18, 62, 36, 3); c.fill();
    c.strokeStyle = "#c9a24a"; c.lineWidth = 2; rr(c, -28, -15, 56, 30, 2); c.stroke();
    c.strokeStyle = "#e0c98a"; c.lineWidth = 1; rr(c, -25, -12, 50, 24, 1); c.stroke();
    /* perforations */
    c.fillStyle = "rgba(120,80,30,.55)";
    for (var i = -14; i <= 14; i += 4) { circ(c, -20, i, 0.9); c.fill(); }
    c.strokeStyle = "#b8913f"; c.setLineDash && c.setLineDash([2, 2]); c.beginPath(); c.moveTo(-20, -15); c.lineTo(-20, 15); c.stroke(); c.setLineDash && c.setLineDash([]);
    c.fillStyle = "#8a2a22"; c.font = "bold 11px Georgia, serif"; c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText("TICKET", 5, -4);
    c.fillStyle = "#6a4a1a"; c.font = "bold 6.5px Georgia, serif"; c.fillText("PLANT SYSTEM", 5, 6);
    c.fillStyle = "#b8913f"; c.fillRect(-14, 9.5, 38, 0.8);
    /* sparkle */
    var sp = (Math.sin(t * 5 + x) + 1) / 2;
    c.fillStyle = "rgba(255,255,255," + (0.4 + sp * 0.6) + ")";
    c.beginPath(); c.moveTo(24, -20); c.lineTo(26, -15); c.lineTo(31, -13); c.lineTo(26, -11); c.lineTo(24, -6); c.lineTo(22, -11); c.lineTo(17, -13); c.lineTo(22, -15); c.closePath(); c.fill();
    c.restore();
  }

  function draw() {
    var c = G.ctx, W = 900, H = 480;
    var t = performance.now() / 1000;
    c.save();
    if (G.shake > 0) c.translate((Math.random() - 0.5) * 10, (Math.random() - 0.5) * 10);
    drawBackground(c, W, H, G.scroll);
    drawGround(c, W, H, G.scroll);
    drawTracks(c, W, G.scroll);
    /* items */
    c.textAlign = "center"; c.textBaseline = "middle";
    G.items.forEach(function (it) {
      if (it.hit && !it.bad) return;
      var y = laneY(it.lane);
      c.save(); if (it.hit) c.globalAlpha = 0.45;
      if (it.kind === "timber") drawLog(c, it.x, y);
      else if (it.kind === "cattle") drawCattle(c, it.x, y);
      else if (it.kind === "trunk") drawTrunk(c, it.x, y, t);
      else drawTicket(c, it.x, y, t);
      c.restore();
    });
    drawTrain(c, G.tx, G.y, t, G.scroll);
    drawSteam(c);
    /* pops */
    c.font = "bold 26px Georgia, serif"; c.textAlign = "center"; c.textBaseline = "middle";
    G.pops.forEach(function (p) {
      c.globalAlpha = Math.min(1, p.life * 1.5);
      c.lineWidth = 5; c.strokeStyle = "rgba(255,248,230,.9)"; c.lineJoin = "round"; c.strokeText(p.text, p.x, p.y);
      c.fillStyle = p.bad ? "#8a1020" : "#1d6b2a"; c.fillText(p.text, p.x, p.y); c.globalAlpha = 1;
    });
    /* warm vignette */
    var vg = c.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, W * 0.62);
    vg.addColorStop(0, "rgba(60,30,10,0)"); vg.addColorStop(1, "rgba(60,30,10,.22)");
    c.fillStyle = vg; c.fillRect(-10, -10, W + 20, H + 20);
    c.restore();
  }

  function endRun() {
    if (!G || G.ended) return;
    G.ended = true; G.running = false;
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    var d = load(), p = slot(d, playerName());
    var newBest = G.score > (p.express.best || 0);
    if (newBest) { p.express.best = G.score; store(d); }
    var score = G.score;
    sfx(newBest ? "fanfare" : "win");
    var left = playsLeft();
    var panel = document.createElement("div");
    panel.className = "ex-result"; panel.id = "ex-result";
    panel.innerHTML = '<div class="ex-panel"><h2>🏁 Time\'s up!</h2>' +
      '<p class="ex-score">Your score: <b id="ex-final">' + score + "</b></p>" +
      '<p class="ex-best">' + (newBest ? "🎉 New personal best!" : "Personal best: <b>" + (p.express.best || 0) + "</b>") + "</p>" +
      playsLine() +
      (left > 0 ? "" : '<p class="ex-used" id="ex-used">' + esc(usedMessage()) + "</p>") +
      '<div class="btn-row">' +
      '<button type="button" class="btn primary" id="ex-again"' + (left > 0 ? "" : " disabled aria-disabled=\"true\"") + ">🔁 Play Again</button>" +
      (left <= 0 && !p.express.bonus ? '<button type="button" class="btn" id="ex-write">✍️ Write a Field Journal entry</button>' : "") +
      '<button type="button" class="btn" id="ex-continue">➜ Continue</button></div>' +
      '<p class="small">Bonus fun only — it does not change your standards, scores, or grades.</p></div>';
    root.appendChild(panel);
    var again = panel.querySelector("#ex-again");
    again.onclick = function () { if (playsLeft() > 0) startRun(); };
    var w = panel.querySelector("#ex-write"); if (w) w.onclick = function () { closeExpress(); openEntry("express"); };
    panel.querySelector("#ex-continue").onclick = backToLearning;
    (left > 0 ? again : panel.querySelector("#ex-continue")).focus({ preventScroll: true });
  }

  /* ---------- journal + teacher display ---------- */
  function journalSection(caseId) {
    if (caseId !== "case2") return "";
    var e = entryOf();
    var unlocked = isUnlocked();
    var html = '<section class="ch3-journal" id="ch3-journal"><h2>✍️ Detective Field Journal Entries</h2>';
    html += e && e.text.trim()
      ? '<article class="ch3-entry-view"><h3>' + esc(e.title || "Chapter 3") + '</h3><p class="ch3-entry-text">' + esc(e.text).replace(/\n/g, "<br>") + '</p><p class="small">Last saved ' + esc(new Date(e.updated).toLocaleString()) + '</p><button type="button" class="btn sm" id="ch3-edit">✏️ Edit my entry</button></article>'
      : '<p class="small">No written entry yet.' + (unlocked || entryAvailable() ? ' Use the button to write your Chapter 3 case note.' : " You'll write one in Case 2, Chapter 3.") + "</p>" + (entryAvailable() ? '<button type="button" class="btn sm" id="ch3-edit">✍️ Write my Chapter 3 entry</button>' : "");
    html += '<h2>🚂 Milestone Reward</h2>';
    html += unlocked
      ? '<p class="small">Plant Express: Silver Minaret Run · Personal best: <b>' + bestOf() + "</b> · Bonus plays left: <b>" + playsLeft() + "</b></p>" + '<button type="button" class="btn" id="ch3-express">🚂 Play Plant Express</button>'
      : '<p class="small">🔒 Plant Express: Silver Minaret Run unlocks when you finish Case 2, Chapter 3.</p>';
    return html + "</section>";
  }
  function entryAvailable() {
    try {
      var sv = window.CASE && CASE.readSave ? CASE.readSave("case2") : null;
      var order = ["phjournal", "ph5clue", "ph5map", "c2ch3_end", "yc1", "yc1casitas", "yc2", "yc3", "yc3word", "yc4", "yc4cart", "yc4order", "ycjournal", "yc5clue", "yc5map", "c2ch4_end"];
      var st = X() && X().S ? X().S() : null;
      if (st && window.CASE && CASE.id() === "case2" && order.indexOf(st.scene) >= 0) return true;
      if (sv && order.indexOf(sv.scene) >= 0) return true;
    } catch (e) {}
    return isUnlocked();
  }
  function wireJournal(rootEl, caseId) {
    if (caseId !== "case2" || !rootEl) return;
    var ed = rootEl.querySelector("#ch3-edit");
    if (ed) ed.onclick = function () { sfx("click"); openEntry("journal"); };
    var ex = rootEl.querySelector("#ch3-express");
    if (ex) ex.onclick = function () { sfx("click"); var js = document.getElementById("journal-screen"); if (js) js.remove(); openExpress("journal"); };
  }
  function allEntries() {
    var d = load(), out = [];
    Object.keys(d.players).forEach(function (k) {
      var p = d.players[k], e = p.entries && p.entries[ENTRY_ID];
      if (e && String(e.text || "").trim()) out.push({ name: p.name || k, text: e.text, updated: e.updated, best: (p.express && p.express.best) || 0, unlocked: !!(p.express && p.express.unlocked) });
    });
    out.sort(function (a, b) { return String(a.name).localeCompare(String(b.name)); });
    return out;
  }
  function teacherHtml() {
    var rows = allEntries();
    return '<section id="t-ch3-entries" class="ch3-teacher"><h2>✍️ Detective Field Journal Entries (Case 2, Chapter 3)</h2>' +
      '<p class="small">Written case notes students saved on this device. Writing practice is not graded.</p>' +
      (rows.length ? '<div class="tscroll"><table class="bench"><thead><tr><th>Student</th><th>Entry</th><th>Saved</th><th>Plant Express best</th></tr></thead><tbody>' +
        rows.map(function (r) { return "<tr><td>" + esc(r.name) + '</td><td class="ch3-entry-text">' + esc(r.text).replace(/\n/g, "<br>") + "</td><td>" + esc(new Date(r.updated).toLocaleString()) + "</td><td>" + r.best + "</td></tr>"; }).join("") +
        "</tbody></table></div>" : "<p class='small'>No Field Journal entries saved on this device yet.</p>") + "</section>";
  }

  /* ---------- hooks ---------- */
  function afterFrame() {
    var st = X() && X().S ? X().S() : null;
    if (!st || !window.CASE || CASE.id() !== "case2") return;
    if (st.scene === "c2ch3_end") {
      markUnlocked();
      setTimeout(function () {
        if (!X().S() || X().S().scene !== "c2ch3_end" || document.getElementById("modal") || document.getElementById("journal-screen") || root) return;
        var d = load(), p = slot(d, playerName());
        if (p.express.offered) return;
        p.express.offered = true; store(d);
        X().modal("🚂 Milestone Reward Unlocked!", "<p>You finished <b>Chapter 3: Henry Plant and the Tampa Bay Hotel</b>!</p><p>Bonus game: <b>Plant Express: Silver Minaret Run</b>. Switch tracks to dodge timber and cattle, and collect trunks and golden tickets. Each run is 35 seconds, with 2 bonus plays.</p><p class='small'>Bonus fun only — it does not change your standards, scores, or grades.</p>",
          [{ label: "Keep looking around", cls: "ghost" }, { label: "🚂 Play Plant Express", cls: "primary", fn: function () { openExpress("scene"); } }], { escClose: true });
      }, 350);
    }
    if (st.scene === "phjournal") {
      var panel = document.querySelector("main .panel");
      if (panel && !panel.querySelector("#ch3-entry")) {
        var holder = document.createElement("div");
        holder.innerHTML = entryFormHtml(true);
        var ch = panel.querySelector("#ch");
        panel.insertBefore(holder.firstChild, ch);
        wireEntry(panel, true);
        var dup = panel.querySelector('#ch .choice');
        /* keep the choice buttons; the inline form has its own Continue */
      }
    }
  }
  function hook() {
    migrate();
    if (window.JOURNAL && JOURNAL.open) {
      var _open = JOURNAL.open;
      JOURNAL.open = function (opts) {
        _open(opts);
        try { var md = document.getElementById("modal"); if (md && /Milestone Reward Unlocked/.test(md.textContent || "")) { var mb = md.querySelector(".modal-btns button"); if (mb) mb.click(); } } catch (e) {}
        var js = document.getElementById("journal-screen");
        if (!js) return;
        var wrap = js.querySelector(".j-wrap") || js;
        var cid = (js.querySelector(".j-tab.is-on") || {}).getAttribute ? js.querySelector(".j-tab.is-on").getAttribute("data-journal-case") : ((opts && opts.caseId) || CASE.id());
        var html = journalSection(cid);
        if (html) { wrap.insertAdjacentHTML("beforeend", html); wireJournal(js, cid); }
      };
    }
    if (window.V3) {
      if (V3.afterFrame) { var _af = V3.afterFrame; V3.afterFrame = function (sc) { _af(sc); afterFrame(); }; }
      if (V3.teacherHtml) { var _th = V3.teacherHtml; V3.teacherHtml = function () { return _th() + teacherHtml(); }; }
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", hook); else hook();

  return {
    KEY: KEY, RUN_SECONDS: RUN_SECONDS, openExpress: openExpress, closeExpress: closeExpress, openEntry: openEntry,
    isUnlocked: isUnlocked, playsLeft: playsLeft, best: bestOf, entry: entryOf, saveEntry: saveEntry, allEntries: allEntries,
    state: function () { return G ? { running: G.running, score: G.score, lane: G.lane, ended: G.ended } : null; },
    forceEnd: function () { if (G && G.running) endRun(); },
    setLane: function (n) { if (G) G.lane = Math.max(0, Math.min(2, n)); },
    migrate: migrate
  };
})();
