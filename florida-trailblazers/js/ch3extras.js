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
    try { var sv = window.CASE && CASE.readSave ? CASE.readSave("case2") : null; if (sv && (sv.scene === "c2ch3_end" || (sv.visitedScenes && sv.visitedScenes.c2ch3_end))) return true; } catch (e) {}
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
    root.innerHTML = '<div class="ex-hud"><span>⏱ <b id="ex-time">' + RUN_SECONDS + '</b>s</span><span>Score <b id="ex-score">0</b></span><span>Best <b id="ex-best">' + bestOf() + '</b></span>' +
      '<button type="button" class="btn sm ghost" id="ex-quit">Leave</button></div>' +
      '<div class="ex-stage"><canvas id="ex-canvas" width="900" height="480" aria-label="Plant Express game area"></canvas></div>' +
      '<div class="ex-controls"><button type="button" class="btn ex-up" id="ex-up" aria-label="Move up one track">▲ Up</button>' +
      '<button type="button" class="btn ex-down" id="ex-down" aria-label="Move down one track">▼ Down</button></div>';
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
  function laneY(i) { return 110 + i * 135; }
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
  function draw() {
    var c = G.ctx, W = 900, H = 480;
    c.save();
    if (G.shake > 0) c.translate((Math.random() - 0.5) * 10, (Math.random() - 0.5) * 10);
    /* sky + Tampa skyline with silver minarets in the distance */
    var sky = c.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, "#7ec8e3"); sky.addColorStop(1, "#f6e2b3");
    c.fillStyle = sky; c.fillRect(-10, -10, W + 20, H + 20);
    c.fillStyle = "#9b3b2e"; c.fillRect(560, 30, 300, 40);
    c.fillStyle = "#c9d1d6";
    [575, 650, 725, 835].forEach(function (x, i) { c.beginPath(); c.moveTo(x, 32); c.lineTo(x + 10, 4 + (i % 2) * 6); c.lineTo(x + 20, 32); c.fill(); c.fillRect(x + 4, 12, 12, 20); });
    /* ground */
    c.fillStyle = "#6f9a4c"; c.fillRect(-10, 70, W + 20, H);
    /* tracks */
    for (var i = 0; i < 3; i++) {
      var y = laneY(i);
      c.fillStyle = "rgba(120,90,60,.35)"; c.fillRect(-10, y + 26, W + 20, 18);
      c.fillStyle = "#8a6a45";
      for (var sx = -((G.scroll) % 60) - 60; sx < W + 60; sx += 60) c.fillRect(sx, y + 22, 34, 26);
      c.strokeStyle = "#4b4f55"; c.lineWidth = 4;
      c.beginPath(); c.moveTo(0, y + 28); c.lineTo(W, y + 28); c.moveTo(0, y + 42); c.lineTo(W, y + 42); c.stroke();
      if (i === G.lane) { c.fillStyle = "rgba(255,230,120,.18)"; c.fillRect(-10, y - 70, W + 20, 120); }
    }
    /* items */
    c.textAlign = "center"; c.textBaseline = "middle";
    G.items.forEach(function (it) {
      if (it.hit && !it.bad) return;
      var y = laneY(it.lane);
      c.save(); if (it.hit) c.globalAlpha = 0.45;
      if (it.kind === "timber") { c.fillStyle = "#7a4b25"; for (var k = 0; k < 3; k++) { c.beginPath(); c.roundRect ? c.roundRect(it.x - 34, y + 4 + k * 9 - 12, 68, 10, 5) : c.rect(it.x - 34, y + 4 + k * 9 - 12, 68, 10); c.fill(); } c.fillStyle = "#c89b63"; c.beginPath(); c.arc(it.x - 34, y + 8, 5, 0, 7); c.fill(); }
      else if (it.kind === "cattle") { c.font = "54px serif"; c.fillText("🐄", it.x, y + 6); }
      else if (it.kind === "trunk") { c.fillStyle = "#b0793a"; c.fillRect(it.x - 26, y - 16, 52, 38); c.fillStyle = "#d8a85a"; c.fillRect(it.x - 26, y - 16, 52, 8); c.fillStyle = "#e8c36a"; c.fillRect(it.x - 4, y - 4, 8, 12); c.strokeStyle = "#5a3a1a"; c.lineWidth = 3; c.strokeRect(it.x - 26, y - 16, 52, 38); }
      else { c.fillStyle = "#f2c230"; c.fillRect(it.x - 28, y - 14, 56, 30); c.strokeStyle = "#a3780a"; c.lineWidth = 3; c.strokeRect(it.x - 28, y - 14, 56, 30); c.fillStyle = "#5a3a00"; c.font = "bold 13px sans-serif"; c.fillText("TICKET", it.x, y + 2); }
      c.restore();
    });
    /* train */
    var tx = G.tx, ty = G.y;
    c.fillStyle = "#2b2f36"; c.fillRect(tx - 70, ty - 10, 130, 36);
    c.fillStyle = "#b3202a"; c.fillRect(tx - 60, ty - 44, 80, 40);
    c.fillStyle = "#1d2127"; c.fillRect(tx + 20, ty - 50, 44, 60);
    c.fillStyle = "#9fd3e8"; c.fillRect(tx + 27, ty - 42, 30, 20);
    c.fillStyle = "#333"; c.fillRect(tx - 48, ty - 70, 16, 28);
    c.fillStyle = "#d9a441"; c.beginPath(); c.moveTo(tx + 64, ty - 10); c.lineTo(tx + 92, ty + 26); c.lineTo(tx + 64, ty + 26); c.fill();
    c.fillStyle = "#111"; [tx - 50, tx - 10, tx + 40].forEach(function (x) { c.beginPath(); c.arc(x, ty + 30, 13, 0, 7); c.fill(); c.fillStyle = "#bbb"; c.beginPath(); c.arc(x, ty + 30, 5, 0, 7); c.fill(); c.fillStyle = "#111"; });
    c.fillStyle = "#ffe28a"; c.beginPath(); c.arc(tx + 62, ty - 26, 6, 0, 7); c.fill();
    /* puffs */
    G.puffs.forEach(function (p) { c.fillStyle = "rgba(255,255,255," + Math.max(0, p.life * 0.8) + ")"; c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.fill(); });
    /* pops */
    c.font = "bold 26px sans-serif";
    G.pops.forEach(function (p) { c.fillStyle = p.bad ? "#8a1020" : "#1d6b2a"; c.globalAlpha = Math.min(1, p.life * 1.5); c.fillText(p.text, p.x, p.y); c.globalAlpha = 1; });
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
      var order = ["phjournal", "ph5clue", "ph5map", "c2ch3_end"];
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
