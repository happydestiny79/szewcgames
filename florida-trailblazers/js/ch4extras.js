/* Florida Trailblazers v14 — Case 2 Chapter 4: Ybor City extras.
   1) Seamless v13 -> v14 save migration: a v13 save parked on c2ch3_end opens right into Chapter 4
      without wiping any Case 1 or Case 2 progress, scores, reports, or Chapter 3 Field Journal entries.
   2) Chapter 4 Detective Field Journal Entry (Ybor City writing prompt with 4th-grade sentence stems,
      saved per detective in ftb_ch4_bonus_v14, shown in Field Journal and Teacher View).
   3) Hands-On Educational Mini-Game "Ybor Street Cart: Heritage Kitchen" — assemble authentic Ybor City
      dishes (Cuban Sandwich, Deviled Crab, Café con Leche, Spanish Bean Soup) by matching ingredients to
      Cuban, Spanish, Italian, and Florida Bay & Farm heritage, with illustrated 7th Avenue canvas art,
      60-second timed rounds, 3 plays (+1 bonus play for a real Field Journal entry), and high-contrast Leave button. */
window.CH4 = (function () {
  "use strict";
  var KEY = "ftb_ch4_bonus_v14";
  var RUN_SECONDS = 60;
  var BASE_PLAYS = 3;
  var MIN_ENTRY = 25;
  var ENTRY_ID = "case2_ch4";

  function X() { return window.FTBX; }
  function esc(s) { return X() ? X().esc(String(s == null ? "" : s)) : String(s == null ? "" : s); }
  function sfx(n) { try { if (window.SFX) SFX.play(n); } catch (e) {} }
  function load() {
    try {
      var v = JSON.parse(localStorage.getItem(KEY) || "null");
      if (v && typeof v === "object") { v.players = v.players || {}; return v; }
    } catch (e) {}
    return { players: {} };
  }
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
    if (!d.players[k]) {
      d.players[k] = {
        name: name || "Guest",
        entries: {},
        cart: { unlocked: false, playsUsed: 0, bonus: false, best: 0, dishesBest: 0, runs: 0, offered: false }
      };
    }
    var p = d.players[k];
    p.entries = p.entries || {};
    p.cart = p.cart || { unlocked: false, playsUsed: 0, bonus: false, best: 0, dishesBest: 0, runs: 0, offered: false };
    return p;
  }

  /* ---------- v13 -> v14 save migration (additive only, zero wipe) ---------- */
  function migrate() {
    try {
      var sv = window.CASE && CASE.readSave ? CASE.readSave("case2") : null;
      if (!sv || sv.scene !== "c2ch3_end" || sv.v14migrated) return false;
      sv.v14migrated = true; /* scene id kept: c2ch3_end is now the Chapter 4 bridge */
      localStorage.setItem(CASE.saveKey("case2"), JSON.stringify(sv));
      return true;
    } catch (e) { return false; }
  }

  /* ---------- Chapter 4 Field Journal Entry ---------- */
  var STEMS = [
    "In Ybor City, immigrants from Cuba, Spain, and Italy...",
    "El lector and the mutual-aid clubs helped workers by...",
    "The Ybor City dish that surprised me most was..."
  ];
  var GUIDES = [
    "How did immigrants from Cuba, Spain, and Italy shape Ybor City's neighborhood?",
    "What did el lector or mutual-aid clubs (like El Centro Español) do for families?",
    "Which local Ybor City food or tradition stood out to you, and why?"
  ];
  function isReal(t) { return String(t || "").trim().length >= MIN_ENTRY; }
  function entryOf(name) {
    var d = load(), p = slot(d, name || playerName());
    return p.entries[ENTRY_ID] || null;
  }
  function saveEntry(text) {
    var d = load(), nm = playerName(), p = slot(d, nm), t = String(text || "");
    p.name = nm;
    p.entries[ENTRY_ID] = { title: "Case 2, Chapter 4 — Ybor City", text: t, updated: Date.now() };
    var granted = false;
    if (isReal(t) && !p.cart.bonus) { p.cart.bonus = true; granted = true; }
    store(d);
    return granted;
  }
  function entryFormHtml(inScene) {
    var cur = entryOf();
    var txt = cur ? cur.text : "";
    return '<div class="ch4-entry-box" id="ch4-entry">' +
      '<h3>✍️ Ybor City Field Journal Note</h3>' +
      '<p class="small">Pick a question below or tap a sentence starter to write your Chapter 4 detective note.</p>' +
      '<ul class="ch4-guides">' + GUIDES.map(function (g) { return "<li>" + esc(g) + "</li>"; }).join("") + '</ul>' +
      '<div class="ch4-stems">' + STEMS.map(function (s, i) { return '<button type="button" class="ch4-stem" data-stem="' + i + '">+ ' + esc(s) + '</button>'; }).join("") + '</div>' +
      '<textarea id="ch4-text" class="ch4-ta" rows="5" placeholder="Write your Ybor City detective note here...">' + esc(txt) + '</textarea>' +
      '<div class="ch4-meta-row">' +
        '<span class="ch4-count" id="ch4-count"></span>' +
        '<div class="btn-row">' +
          '<button type="button" class="btn primary" id="ch4-save">💾 Save entry</button>' +
          (inScene ? '<button type="button" class="btn" id="ch4-continue">Continue to the exhibit crate →</button>' : '') +
        '</div>' +
      '</div>' +
      '<p class="ch4-msg" id="ch4-msg" aria-live="polite"></p>' +
      '<p class="small">Saved on this device only. Writing practice is not graded and does not change your case score.</p>' +
    '</div>';
  }
  function wireEntry(rootEl, inScene) {
    var ta = rootEl.querySelector("#ch4-text"); if (!ta) return;
    var count = rootEl.querySelector("#ch4-count"), msg = rootEl.querySelector("#ch4-msg");
    function upd() {
      var n = ta.value.trim().length;
      count.textContent = n + " characters" + (n >= MIN_ENTRY ? " ✓" : " (write at least " + MIN_ENTRY + " to earn 1 extra Street Cart play)");
    }
    ta.addEventListener("input", upd); upd();
    rootEl.querySelectorAll(".ch4-stem").forEach(function (b) {
      b.onclick = function () {
        sfx("click");
        var s = STEMS[+b.getAttribute("data-stem")];
        var v = ta.value;
        if (v.indexOf(s) >= 0) { ta.focus(); return; }
        ta.value = (v.trim() ? v.replace(/\s*$/, "") + "\n" : "") + s + " ";
        ta.focus();
        try { ta.setSelectionRange(ta.value.length, ta.value.length); } catch (e) {}
        upd();
      };
    });
    rootEl.querySelector("#ch4-save").onclick = function () {
      var granted = saveEntry(ta.value);
      sfx(granted ? "badge" : "pop");
      msg.textContent = "✓ Saved in your Field Journal." + (granted ? " 🛒 You earned 1 extra Ybor Street Cart play!" : (isReal(ta.value) ? "" : " Write a little more (at least " + MIN_ENTRY + " characters) to earn an extra Street Cart play."));
      upd();
    };
    var c = rootEl.querySelector("#ch4-continue");
    if (c) c.onclick = function () {
      if (ta.value.trim() && (!entryOf() || entryOf().text !== ta.value)) saveEntry(ta.value);
      sfx("click"); X().go("yc5clue");
    };
  }
  function openEntry(from) {
    var inScene = from === "scene" && X().S() && X().S().scene === "ycjournal";
    X().modal("✍️ Ybor City Field Journal Entry", entryFormHtml(inScene), [{ label: "Back to the case", cls: "ghost" }], { cls: "wide ch4-entry-modal", escClose: true });
    var md = document.getElementById("modal");
    if (md) wireEntry(md, inScene);
  }

  /* ---------- Ybor Street Cart Unlock & Plays ---------- */
  function markUnlocked() {
    var d = load(), p = slot(d, playerName());
    if (!p.cart.unlocked) { p.cart.unlocked = true; store(d); }
  }
  function isUnlocked() {
    var d = load(), p = slot(d, playerName());
    if (p && p.cart && p.cart.unlocked) return true;
    var okScenes = ["yc4cart", "yc4order", "ycjournal", "yc5clue", "yc5map", "c2ch4_end"];
    try {
      var st = X() && X().S ? X().S() : null;
      if (st && window.CASE && CASE.id() === "case2" && okScenes.indexOf(st.scene) >= 0) return true;
      var sv = window.CASE && CASE.readSave ? CASE.readSave("case2") : null;
      if (sv && (okScenes.indexOf(sv.scene) >= 0 || (sv.visitedScenes && okScenes.some(function (id) { return sv.visitedScenes[id]; })))) return true;
    } catch (e) {}
    return false;
  }
  function totalPlays() {
    var d = load(), p = slot(d, playerName());
    return BASE_PLAYS + (p.cart.bonus ? 1 : 0);
  }
  function playsLeft() {
    var d = load(), p = slot(d, playerName());
    return Math.max(0, totalPlays() - (p.cart.playsUsed || 0));
  }
  function bestOf() { var d = load(), p = slot(d, playerName()); return p.cart.best || 0; }
  function dishesBestOf() { var d = load(), p = slot(d, playerName()); return p.cart.dishesBest || 0; }

  /* ---------- Authentic Ybor City Dishes & Heritage Ingredients ---------- */
  var DISHES = [
    {
      id: "cuban_sandwich",
      name: "Tampa Cuban Sandwich",
      customer: "Cigar Roller Mateo",
      clue: "Press crusty palmetto-leaf Cuban bread with mojo roast pork, Spanish ham, and Ybor's Italian salami!",
      fact: "Tampa's Cuban sandwich blends Cuban bread & roast pork, Spanish ham, and Italian Genoa salami — three homelands in one loaf!",
      need: [
        { id: "cuban_bread", name: "Cuban Bread & Mojo Pork", ico: "🥖", origin: "Cuba", cls: "cuba" },
        { id: "spanish_ham", name: "Glazed Ham & Swiss", ico: "🍖", origin: "Spain", cls: "spain" },
        { id: "italian_salami", name: "Genoa Salami", ico: "🥩", origin: "Italy", cls: "italy" }
      ],
      distractors: [
        { id: "datil", name: "Datil Pepper Jam", ico: "🌶️", origin: "St. Augustine", cls: "other", why: "Datil peppers are a St. Augustine favorite from Case 1, not a Tampa Cuban sandwich!" },
        { id: "maple", name: "Maple Syrup", ico: "🍁", origin: "Northern Woods", cls: "other", why: "No maple syrup on a pressed Cuban sandwich — look for Cuba, Spain, and Italy!" },
        { id: "blue_crab", name: "Tampa Bay Blue Crab", ico: "🦀", origin: "Florida Bay", cls: "florida", why: "Save that fresh Tampa Bay blue crab for Deviled Crab!" }
      ]
    },
    {
      id: "deviled_crab",
      name: "Deviled Crab (Croqueta de Jaiba)",
      customer: "El Lector Rosa",
      clue: "Stuff seasoned Cuban-bread crumbs with fresh Tampa Bay blue crab and spicy Cuban tomato sofrito!",
      fact: "Ybor's street vendors invented deviled crab by pairing local Tampa Bay blue crab with Cuban sofrito and leftover Cuban bread!",
      need: [
        { id: "blue_crab", name: "Tampa Bay Blue Crab", ico: "🦀", origin: "Florida Bay", cls: "florida" },
        { id: "sofrito", name: "Tomato-Pepper Sofrito", ico: "🍅", origin: "Cuba", cls: "cuba" },
        { id: "bread_crumbs", name: "Cuban Bread Crumb Crust", ico: "🥖", origin: "Cuba", cls: "cuba" }
      ],
      distractors: [
        { id: "espresso", name: "Dark Cuban Espresso", ico: "☕", origin: "Cuba", cls: "cuba", why: "Save the dark espresso for Café con Leche!" },
        { id: "italian_salami", name: "Genoa Salami", ico: "🥩", origin: "Italy", cls: "italy", why: "Genoa salami goes on the Tampa Cuban sandwich, not inside deviled crab!" },
        { id: "pine_nuts", name: "Northern Pine Nuts", ico: "🌰", origin: "Other Region", cls: "other", why: "Deviled crab uses Tampa Bay blue crab, sofrito, and Cuban bread crumbs." }
      ]
    },
    {
      id: "cafe_con_leche",
      name: "Café con Leche",
      customer: "Bricklayer Marco",
      clue: "Pour strong Cuban dark-roast espresso together with hot Florida dairy milk and a touch of cane sugar!",
      fact: "In Ybor cafes, servers poured hot Cuban espresso and scalded Florida milk at the same time to start the workday!",
      need: [
        { id: "espresso", name: "Dark-Roast Espresso", ico: "☕", origin: "Cuba", cls: "cuba" },
        { id: "fl_milk", name: "Scalded Florida Milk", ico: "🥛", origin: "Florida Farm", cls: "florida" },
        { id: "cane_sugar", name: "Warm Cane Sugar", ico: "🍯", origin: "Spain", cls: "spain" }
      ],
      distractors: [
        { id: "garbanzo", name: "Garbanzo Beans", ico: "🫘", origin: "Spain", cls: "spain", why: "Garbanzo beans belong in Spanish Bean Soup, not in a coffee mug!" },
        { id: "dill_pickle", name: "Dill Pickles", ico: "🥒", origin: "Deli Pantry", cls: "other", why: "Pickles go with sandwiches, never in Café con Leche!" },
        { id: "chorizo", name: "Smoky Spanish Chorizo", ico: "🌶️", origin: "Spain", cls: "spain", why: "Save the smoky chorizo for Spanish Bean Soup!" }
      ]
    },
    {
      id: "bean_soup",
      name: "Spanish Bean Soup (Caldo Gallego)",
      customer: "Baker Elena",
      clue: "Simmer Spanish garbanzo beans and smoky chorizo with hearty Florida farm potatoes and greens!",
      fact: "Spanish immigrants brought hearty bean soup recipes from northern Spain and cooked them with fresh Florida farm vegetables!",
      need: [
        { id: "garbanzo", name: "Garbanzo Beans", ico: "🫘", origin: "Spain", cls: "spain" },
        { id: "chorizo", name: "Smoky Chorizo & Ham", ico: "🍖", origin: "Spain", cls: "spain" },
        { id: "fl_greens", name: "Florida Potatoes & Greens", ico: "🥬", origin: "Florida Farm", cls: "florida" }
      ],
      distractors: [
        { id: "fl_milk", name: "Scalded Florida Milk", ico: "🥛", origin: "Florida Farm", cls: "florida", why: "Warm Florida milk goes into Café con Leche, not Spanish Bean Soup!" },
        { id: "italian_salami", name: "Genoa Salami", ico: "🥩", origin: "Italy", cls: "italy", why: "Spanish Bean Soup uses Spanish chorizo and ham rather than Italian salami." },
        { id: "blue_crab", name: "Tampa Bay Blue Crab", ico: "🦀", origin: "Florida Bay", cls: "florida", why: "Save the blue crab for Deviled Crab!" }
      ]
    }
  ];

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }

  /* ---------- Ybor Street Cart Mini-Game Engine & Canvas Renderer ---------- */
  var root = null, canvas = null, ctx = null, rafId = 0, G = null;

  function openCart(from) {
    if (root) return;
    markUnlocked();
    root = document.createElement("div");
    root.id = "ybor-cart-root";
    root.className = "yc-root";
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-modal", "true");
    root.setAttribute("aria-label", "Ybor Street Cart: Heritage Kitchen");
    root.innerHTML =
      '<div class="yc-shell">' +
        '<div class="yc-topbar">' +
          '<h2 class="yc-title">🛒 Ybor Street Cart — Heritage Kitchen</h2>' +
          '<div class="yc-hud">' +
            '<span class="yc-pill" id="yc-timer">⏱ ' + RUN_SECONDS + 's</span>' +
            '<span class="yc-pill" id="yc-dishes">🍽 0 served</span>' +
            '<span class="yc-pill" id="yc-score">⭐ 0</span>' +
            '<button type="button" class="yc-leave" id="yc-leave">← Back to Trail</button>' +
          '</div>' +
        '</div>' +
        '<div class="yc-stage-wrap"><canvas id="yc-canvas" class="yc-canvas" width="880" height="340"></canvas></div>' +
        '<div id="yc-body"></div>' +
      '</div>';
    document.body.appendChild(root);
    canvas = root.querySelector("#yc-canvas");
    ctx = canvas.getContext("2d");
    root.querySelector("#yc-leave").onclick = function () { sfx("click"); closeCart(); };

    G = {
      running: false,
      ended: false,
      timeLeft: RUN_SECONDS,
      lastTs: 0,
      t: 0,
      score: 0,
      dishesServed: 0,
      dishIdx: 0,
      orderQueue: [0, 1, 2, 3],
      addedIds: [],
      pantry: [],
      heritageHits: { Cuba: 0, Spain: 0, Italy: 0, Florida: 0 },
      particles: [],
      pops: [],
      steam: [],
      roosterX: 110,
      roosterDir: 1,
      plateSlide: 1,
      celebrateTimer: 0
    };
    initSteam();
    renderIntro();
    startLoop();
  }

  function closeCart() {
    if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
    if (G) G.running = false;
    if (root) { root.remove(); root = null; canvas = null; ctx = null; }
  }

  function initSteam() {
    G.steam = [];
    for (var i = 0; i < 14; i++) {
      G.steam.push({
        x: 690 + (Math.random() - 0.5) * 32,
        y: 192 - Math.random() * 60,
        r: 6 + Math.random() * 8,
        vy: 14 + Math.random() * 14,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.15 + Math.random() * 0.25
      });
    }
  }

  function renderIntro() {
    var left = playsLeft();
    var p = slot(load(), playerName());
    var body = root.querySelector("#yc-body");
    body.innerHTML =
      '<div class="yc-overlay-panel" id="yc-intro">' +
        '<h3>Welcome to 7th Avenue&apos;s Ybor Street Cart!</h3>' +
        '<p>Customers from Ybor City&apos;s cigar factories and bakeries are lining up! Assemble <b>4 authentic local dishes</b> by matching each ingredient to its <b>Cuban, Spanish, Italian, or Florida Bay &amp; Farm</b> heritage.</p>' +
        '<div class="yc-dish-preview">' +
          '<span class="yc-dish-chip">🥖 Tampa Cuban Sandwich</span>' +
          '<span class="yc-dish-chip">🦀 Deviled Crab</span>' +
          '<span class="yc-dish-chip">☕ Café con Leche</span>' +
          '<span class="yc-dish-chip">🍲 Spanish Bean Soup</span>' +
        '</div>' +
        '<p class="small"><b>' + RUN_SECONDS + '-second timed round</b> · Plays left: <b>' + left + '</b> of ' + totalPlays() + ' · Personal best: <b>' + bestOf() + '</b></p>' +
        (left > 0
          ? '<div class="yc-btn-row"><button type="button" class="yc-btn primary" id="yc-start">🔥 Open the Cart &amp; Start (' + RUN_SECONDS + 's)</button><button type="button" class="yc-btn secondary" id="yc-intro-leave">Back to Trail</button></div>'
          : '<p><b>You&apos;ve used all your cart shifts for now!</b>' + (!p.cart.bonus ? ' Write your Chapter 4 Field Journal entry to earn <b>1 extra bonus play</b>.' : '') + '</p>' +
            '<div class="yc-btn-row">' +
              (!p.cart.bonus ? '<button type="button" class="yc-btn primary" id="yc-write">✍️ Write Field Journal Entry (+1 Play)</button>' : '') +
              '<button type="button" class="yc-btn secondary" id="yc-intro-leave">Back to Trail</button>' +
            '</div>') +
      '</div>';
    var st = body.querySelector("#yc-start");
    if (st) st.onclick = function () { sfx("click"); startRun(); };
    var lv = body.querySelector("#yc-intro-leave");
    if (lv) lv.onclick = function () { sfx("click"); closeCart(); };
    var wr = body.querySelector("#yc-write");
    if (wr) wr.onclick = function () { sfx("click"); closeCart(); openEntry("cart"); };
  }

  function startRun() {
    if (playsLeft() <= 0) { renderIntro(); return; }
    var d = load(), p = slot(d, playerName());
    p.cart.playsUsed = (p.cart.playsUsed || 0) + 1;
    p.cart.runs = (p.cart.runs || 0) + 1;
    store(d);

    G.running = true;
    G.ended = false;
    G.timeLeft = RUN_SECONDS;
    G.lastTs = performance.now();
    G.score = 0;
    G.dishesServed = 0;
    G.dishIdx = 0;
    G.orderQueue = [0, 1, 2, 3];
    G.heritageHits = { Cuba: 0, Spain: 0, Italy: 0, Florida: 0 };
    G.particles = [];
    G.pops = [];
    loadOrder(0);
    updateHud();
  }

  function currentDish() {
    return DISHES[G.orderQueue[G.dishIdx % G.orderQueue.length]];
  }

  function loadOrder(idx) {
    G.dishIdx = idx;
    G.addedIds = [];
    G.plateSlide = 0;
    G.celebrateTimer = 0;
    var dish = currentDish();
    G.pantry = shuffle(dish.need.concat(dish.distractors));
    renderPlayUI();
  }

  function renderPlayUI() {
    if (!root || !G) return;
    var dish = currentDish();
    var body = root.querySelector("#yc-body");
    var stepsHtml = [0, 1, 2].map(function (i) {
      return '<span class="yc-step-dot' + (i < G.addedIds.length ? ' done' : '') + '">' + (i < G.addedIds.length ? '✓ ' : '') + (i + 1) + '/3</span>';
    }).join("");
    body.innerHTML =
      '<div class="yc-order-bar">' +
        '<div class="yc-customer">' +
          '<span class="yc-cust-badge">' + esc(dish.customer) + '</span>' +
          '<div class="yc-order-text"><b>Order: ' + esc(dish.name) + '</b> — ' + esc(dish.clue) + '</div>' +
        '</div>' +
        '<div class="yc-steps" id="yc-steps">' + stepsHtml + '</div>' +
      '</div>' +
      '<div class="yc-feedback" id="yc-fb">Tap the 3 authentic ingredients below to build the ' + esc(dish.name) + '!</div>' +
      '<div class="yc-pantry" id="yc-pantry">' +
        G.pantry.map(function (item) {
          var isAdded = G.addedIds.indexOf(item.id) >= 0;
          return '<button type="button" class="yc-ing' + (isAdded ? ' added' : '') + '" data-ing="' + esc(item.id) + '"' + (isAdded ? ' disabled' : '') + '>' +
            '<span class="yc-ing-ico" aria-hidden="true">' + item.ico + '</span>' +
            '<span class="yc-ing-body">' +
              '<span class="yc-ing-name">' + (isAdded ? '✓ ' : '') + esc(item.name) + '</span>' +
              '<span class="yc-tag ' + esc(item.cls) + '">' + esc(item.origin) + '</span>' +
            '</span>' +
          '</button>';
        }).join("") +
      '</div>';

    body.querySelectorAll(".yc-ing").forEach(function (btn) {
      btn.onclick = function () {
        pickIngredient(btn.getAttribute("data-ing"), btn);
      };
    });
  }

  function spawnBurst(x, y, color, count) {
    for (var i = 0; i < (count || 14); i++) {
      var a = (Math.PI * 2 * i) / (count || 14) + Math.random() * 0.4;
      var sp = 45 + Math.random() * 95;
      G.particles.push({
        x: x, y: y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 30,
        life: 0.7 + Math.random() * 0.35,
        maxLife: 1.05,
        r: 2.5 + Math.random() * 3.5,
        color: color || "#ffd86b"
      });
    }
  }

  function addPop(x, y, text, color) {
    G.pops = [{ x: x, y: y, text: text, color: color || "#ffe58f", life: 1.15, maxLife: 1.15 }];
  }

  function pickIngredient(id, btnEl) {
    if (!G || !G.running || G.ended) return false;
    var dish = currentDish();
    var fb = root.querySelector("#yc-fb");
    if (G.addedIds.indexOf(id) >= 0) return false;

    var match = null;
    for (var i = 0; i < dish.need.length; i++) {
      if (dish.need[i].id === id) { match = dish.need[i]; break; }
    }
    if (match) {
      G.addedIds.push(id);
      G.score += 100;
      if (match.cls === "cuba") G.heritageHits.Cuba++;
      else if (match.cls === "spain") G.heritageHits.Spain++;
      else if (match.cls === "italy") G.heritageHits.Italy++;
      else if (match.cls === "florida") G.heritageHits.Florida++;

      sfx("pop");
      spawnBurst(440, 232, match.cls === "italy" ? "#7be39c" : (match.cls === "florida" ? "#7ad8f5" : "#ffd86b"), 16);
      addPop(440 + (Math.random() - 0.5) * 70, 200, "+100 · " + match.origin + "!", "#fff1a8");

      if (G.addedIds.length >= dish.need.length) {
        G.dishesServed++;
        G.score += 150;
        G.celebrateTimer = 1.2;
        sfx("badge");
        spawnBurst(440, 215, "#ffdf73", 28);
        addPop(440, 165, "🍽 " + dish.name + " Served! +150", "#c7ffd9");
        if (fb) {
          fb.className = "yc-feedback good";
          fb.textContent = "✓ " + dish.fact;
        }
        updateHud();
        var nextIdx = G.dishIdx + 1;
        setTimeout(function () {
          if (G && G.running && !G.ended) {
            if (nextIdx >= DISHES.length && nextIdx % DISHES.length === 0) {
              G.orderQueue = shuffle([0, 1, 2, 3]);
            }
            loadOrder(nextIdx);
          }
        }, 1250);
      } else {
        renderPlayUI();
        var fb2 = root.querySelector("#yc-fb");
        if (fb2) {
          fb2.className = "yc-feedback good";
          fb2.textContent = "✓ Added " + match.name + " (" + match.origin + ")! Pick " + (dish.need.length - G.addedIds.length) + " more.";
        }
        updateHud();
      }
      return true;
    } else {
      var bad = null;
      for (var j = 0; j < dish.distractors.length; j++) {
        if (dish.distractors[j].id === id) { bad = dish.distractors[j]; break; }
      }
      G.score = Math.max(0, G.score - 20);
      sfx("wrong");
      if (btnEl) {
        btnEl.classList.remove("wrong");
        void btnEl.offsetWidth;
        btnEl.classList.add("wrong");
      }
      if (fb) {
        fb.className = "yc-feedback warn";
        fb.textContent = "Not quite! " + (bad ? bad.why : "Check the heritage clue above.");
      }
      addPop(440, 205, "Try another heritage!", "#ffb4a2");
      updateHud();
      return false;
    }
  }

  function updateHud() {
    if (!root || !G) return;
    var tm = root.querySelector("#yc-timer");
    var ds = root.querySelector("#yc-dishes");
    var sc = root.querySelector("#yc-score");
    var secs = Math.max(0, Math.ceil(G.timeLeft));
    if (tm) {
      tm.textContent = "⏱ " + secs + "s";
      tm.className = "yc-pill" + (secs <= 10 && G.running ? " timer-low" : "");
    }
    if (ds) ds.textContent = "🍽 " + G.dishesServed + " served";
    if (sc) sc.textContent = "⭐ " + G.score;
  }

  function endRun() {
    if (!G || G.ended) return;
    G.running = false;
    G.ended = true;
    sfx("badge");
    var d = load(), p = slot(d, playerName());
    var newBest = G.score > (p.cart.best || 0);
    if (newBest) p.cart.best = G.score;
    if (G.dishesServed > (p.cart.dishesBest || 0)) p.cart.dishesBest = G.dishesServed;
    store(d);
    updateHud();

    var left = playsLeft();
    var body = root.querySelector("#yc-body");
    body.innerHTML =
      '<div class="yc-overlay-panel" id="yc-summary">' +
        '<h3>🎉 Shift Complete on 7th Avenue!</h3>' +
        '<p>' + (newBest ? '<b>New personal best!</b> ' : '') + 'You served hungry Ybor City neighbors and connected local dishes to Cuba, Spain, Italy, and Florida&apos;s bay &amp; farms.</p>' +
        '<div class="yc-stats-grid">' +
          '<div class="yc-stat-card"><b>' + G.score + '</b><span>Score</span></div>' +
          '<div class="yc-stat-card"><b>' + G.dishesServed + '</b><span>Dishes Served</span></div>' +
          '<div class="yc-stat-card"><b>' + (p.cart.best || 0) + '</b><span>Personal Best</span></div>' +
          '<div class="yc-stat-card"><b>' + (G.heritageHits.Cuba + G.heritageHits.Spain + G.heritageHits.Italy + G.heritageHits.Florida) + '</b><span>Heritage Matches</span></div>' +
        '</div>' +
        '<p class="small">Plays left: <b>' + left + '</b> of ' + totalPlays() + '</p>' +
        '<div class="yc-btn-row">' +
          (left > 0 ? '<button type="button" class="yc-btn primary" id="yc-again">🛒 Play Again (' + left + ' left)</button>' : '') +
          (left <= 0 && !p.cart.bonus ? '<button type="button" class="yc-btn primary" id="yc-sum-write">✍️ Write Field Journal Entry (+1 Play)</button>' : '') +
          '<button type="button" class="yc-btn secondary" id="yc-done">← Back to Trail</button>' +
        '</div>' +
      '</div>';
    var ag = body.querySelector("#yc-again");
    if (ag) ag.onclick = function () { sfx("click"); startRun(); };
    var wr = body.querySelector("#yc-sum-write");
    if (wr) wr.onclick = function () { sfx("click"); closeCart(); openEntry("cart"); };
    var dn = body.querySelector("#yc-done");
    if (dn) dn.onclick = function () { sfx("click"); closeCart(); };
  }

  /* ---------- Canvas Art Drawing: Illustrated Ybor 7th Avenue & Wooden Cart ---------- */
  function startLoop() {
    G.lastTs = performance.now();
    function tick(now) {
      if (!root || !G) return;
      var dt = Math.min(0.05, Math.max(0.001, (now - G.lastTs) / 1000));
      G.lastTs = now;
      G.t += dt;
      if (G.running && !G.ended) {
        G.timeLeft -= dt;
        updateHud();
        if (G.timeLeft <= 0) {
          G.timeLeft = 0;
          endRun();
        }
      }
      updateEffects(dt);
      drawScene();
      rafId = requestAnimationFrame(tick);
    }
    rafId = requestAnimationFrame(tick);
  }

  function updateEffects(dt) {
    if (G.plateSlide < 1) G.plateSlide = Math.min(1, G.plateSlide + dt * 3.8);
    if (G.celebrateTimer > 0) G.celebrateTimer = Math.max(0, G.celebrateTimer - dt);

    // Animated Ybor rooster along the brick curb
    G.roosterX += G.roosterDir * 14 * dt;
    if (G.roosterX > 158) G.roosterDir = -1;
    if (G.roosterX < 58) G.roosterDir = 1;

    // Rising steam wisps from kettle & hot dish
    for (var i = 0; i < G.steam.length; i++) {
      var s = G.steam[i];
      s.y -= s.vy * dt;
      s.x += Math.sin(G.t * 2 + s.phase) * 7 * dt;
      if (s.y < 118) {
        s.y = 198 + Math.random() * 8;
        s.x = 688 + (Math.random() - 0.5) * 26;
      }
    }
    // Particles
    for (var p = G.particles.length - 1; p >= 0; p--) {
      var pt = G.particles[p];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 150 * dt;
      pt.life -= dt;
      if (pt.life <= 0) G.particles.splice(p, 1);
    }
    // Floating text pops
    for (var k = G.pops.length - 1; k >= 0; k--) {
      var pop = G.pops[k];
      pop.y -= 28 * dt;
      pop.life -= dt;
      if (pop.life <= 0) G.pops.splice(k, 1);
    }
  }

  function drawScene() {
    if (!ctx) return;
    var W = 880, H = 340, c = ctx;
    c.clearRect(0, 0, W, H);

    // 1. Warm Tampa Bay Twilight Sky
    var sky = c.createLinearGradient(0, 0, 0, 210);
    sky.addColorStop(0, "#1c1638");
    sky.addColorStop(0.45, "#4c2642");
    sky.addColorStop(0.82, "#b54e34");
    sky.addColorStop(1, "#e8984c");
    c.fillStyle = sky;
    c.fillRect(0, 0, W, 210);

    // Soft twinkling stars
    c.fillStyle = "rgba(255, 246, 214, 0.72)";
    var stars = [[70,28],[160,18],[255,40],[380,22],[520,30],[640,16],[770,34],[835,20]];
    for (var si = 0; si < stars.length; si++) {
      var tw = 0.55 + 0.45 * Math.sin(G.t * 2.2 + si * 1.4);
      c.globalAlpha = tw;
      c.beginPath();
      c.arc(stars[si][0], stars[si][1], 1.7, 0, Math.PI * 2);
      c.fill();
    }
    c.globalAlpha = 1;

    // 2. Historic Ybor Brick Cigar Factory Facades (left & right background)
    drawBrickBuilding(c, 0, 62, 230, 152, "#6e2c21", "#541f17");
    drawBrickBuilding(c, 650, 56, 230, 158, "#6a2a20", "#4d1d16");
    drawBrickBuilding(c, 222, 86, 436, 128, "#58241d", "#401914");

    // Wrought-iron balcony silhouettes on side buildings
    c.strokeStyle = "#1d1012";
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(10, 146); c.lineTo(210, 146);
    c.moveTo(10, 162); c.lineTo(210, 162);
    for (var bx = 18; bx <= 206; bx += 12) { c.moveTo(bx, 146); c.lineTo(bx, 162); }
    c.moveTo(668, 142); c.lineTo(870, 142);
    c.moveTo(668, 158); c.lineTo(870, 158);
    for (var bx2 = 674; bx2 <= 866; bx2 += 12) { c.moveTo(bx2, 142); c.lineTo(bx2, 158); }
    c.stroke();

    // 3. Classic Ybor Globe Streetlamps with Golden Halos
    drawStreetLamp(c, 182, 214);
    drawStreetLamp(c, 698, 214);

    // 4. Brick Cobblestone 7th Avenue Street
    var stGrad = c.createLinearGradient(0, 212, 0, H);
    stGrad.addColorStop(0, "#5c3024");
    stGrad.addColorStop(0.3, "#46231c");
    stGrad.addColorStop(1, "#2a1412");
    c.fillStyle = stGrad;
    c.fillRect(0, 212, W, H - 212);

    // Sidewalk curb line
    c.fillStyle = "#8a6d56";
    c.fillRect(0, 210, W, 6);

    // Subtle cobblestone brick courses
    c.strokeStyle = "rgba(255, 200, 145, 0.12)";
    c.lineWidth = 1;
    for (var row = 0; row < 5; row++) {
      var ry = 228 + row * 22;
      c.beginPath(); c.moveTo(0, ry); c.lineTo(W, ry); c.stroke();
      for (var col = (row % 2) * 22; col < W; col += 44) {
        c.beginPath(); c.moveTo(col, ry); c.lineTo(col, ry + 22); c.stroke();
      }
    }

    // 5. Cute Animated Ybor Rooster on Left Curb
    drawRooster(c, G.roosterX, 210, G.roosterDir, G.t);

    // 6. Illustrated Wooden Ybor Street Cart (Center Foreground)
    drawStreetCart(c);

    // 7. Rising Kettle Steam
    for (var st = 0; st < G.steam.length; st++) {
      var sm = G.steam[st];
      c.fillStyle = "rgba(255, 248, 232, " + (sm.alpha * Math.max(0, (sm.y - 115) / 85)).toFixed(2) + ")";
      c.beginPath();
      c.arc(sm.x, sm.y, sm.r, 0, Math.PI * 2);
      c.fill();
    }

    // 8. Live Layered Dish on the Serving Board
    drawActiveDish(c);

    // 9. Sparkle Particles & Floating Score/Heritage Pops
    for (var pi = 0; pi < G.particles.length; pi++) {
      var pt = G.particles[pi];
      c.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      c.fillStyle = pt.color;
      c.beginPath();
      c.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      c.fill();
    }
    c.globalAlpha = 1;

    for (var ki = 0; ki < G.pops.length; ki++) {
      var pop = G.pops[ki];
      c.globalAlpha = Math.max(0, pop.life / pop.maxLife);
      c.font = "800 16px system-ui, -apple-system, sans-serif";
      c.textAlign = "center";
      c.strokeStyle = "rgba(24, 10, 6, 0.85)";
      c.lineWidth = 4;
      c.strokeText(pop.text, pop.x, pop.y);
      c.fillStyle = pop.color;
      c.fillText(pop.text, pop.x, pop.y);
    }
    c.globalAlpha = 1;
  }

  function drawBrickBuilding(c, x, y, w, h, mainCol, darkCol) {
    c.fillStyle = mainCol;
    c.fillRect(x, y, w, h);
    // Roof cornice
    c.fillStyle = darkCol;
    c.fillRect(x - 2, y - 6, w + 4, 10);
    // Warm arched factory windows
    var cols = Math.floor((w - 28) / 46);
    for (var r = 0; r < 2; r++) {
      for (var col = 0; col < cols; col++) {
        var wx = x + 18 + col * 46;
        var wy = y + 20 + r * 54;
        var wg = c.createLinearGradient(wx, wy, wx, wy + 34);
        wg.addColorStop(0, "#ffd98c");
        wg.addColorStop(1, "#e8923f");
        c.fillStyle = wg;
        c.beginPath();
        c.arc(wx + 12, wy + 10, 12, Math.PI, 0);
        c.lineTo(wx + 24, wy + 34);
        c.lineTo(wx, wy + 34);
        c.closePath();
        c.fill();
        // Window mullions
        c.strokeStyle = darkCol;
        c.lineWidth = 1.5;
        c.stroke();
        c.beginPath();
        c.moveTo(wx + 12, wy); c.lineTo(wx + 12, wy + 34);
        c.moveTo(wx, wy + 18); c.lineTo(wx + 24, wy + 18);
        c.stroke();
      }
    }
  }

  function drawStreetLamp(c, x, baseY) {
    // Cast-iron post
    c.fillStyle = "#1c181a";
    c.fillRect(x - 3, baseY - 126, 6, 126);
    c.fillRect(x - 10, baseY - 8, 20, 8);
    // Soft golden halo
    var halo = c.createRadialGradient(x, baseY - 134, 4, x, baseY - 134, 58);
    halo.addColorStop(0, "rgba(255, 240, 180, 0.92)");
    halo.addColorStop(0.35, "rgba(255, 198, 92, 0.42)");
    halo.addColorStop(1, "rgba(255, 170, 60, 0)");
    c.fillStyle = halo;
    c.beginPath();
    c.arc(x, baseY - 134, 58, 0, Math.PI * 2);
    c.fill();
    // Globe
    c.fillStyle = "#fff7d6";
    c.beginPath();
    c.arc(x, baseY - 134, 11, 0, Math.PI * 2);
    c.fill();
  }

  function drawRooster(c, x, y, dir, t) {
    c.save();
    c.translate(x, y - 2 + Math.abs(Math.sin(t * 7)) * -2.5);
    c.scale(dir, 1);
    // Legs
    c.strokeStyle = "#e09c38"; c.lineWidth = 2;
    c.beginPath(); c.moveTo(-3, 0); c.lineTo(-4, -9); c.moveTo(3, 0); c.lineTo(3, -9); c.stroke();
    // Tail feathers
    c.fillStyle = "#1e3d38";
    c.beginPath(); c.ellipse(-12, -16, 9, 5, -0.5, 0, Math.PI * 2); c.fill();
    // Body
    c.fillStyle = "#c95324";
    c.beginPath(); c.ellipse(0, -14, 11, 8, 0, 0, Math.PI * 2); c.fill();
    // Head & comb
    c.fillStyle = "#e07a32";
    c.beginPath(); c.arc(9, -22, 5.5, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#d92b2b";
    c.beginPath(); c.arc(9, -28, 3.2, 0, Math.PI * 2); c.fill();
    // Beak
    c.fillStyle = "#f4c44e";
    c.beginPath(); c.moveTo(14, -22); c.lineTo(19, -20.5); c.lineTo(14, -19); c.closePath(); c.fill();
    c.restore();
  }

  function drawStreetCart(c) {
    // Awning support poles
    c.fillStyle = "#3a1e12";
    c.fillRect(216, 84, 8, 134);
    c.fillRect(656, 84, 8, 134);

    // Striped Red & Cream Scalloped Awning
    var stripes = 11, awX = 194, awW = 492, sw = awW / stripes;
    for (var i = 0; i < stripes; i++) {
      c.fillStyle = i % 2 === 0 ? "#b8311f" : "#fff2d6";
      c.beginPath();
      c.moveTo(awX + i * sw, 52);
      c.lineTo(awX + (i + 1) * sw, 52);
      c.lineTo(awX + (i + 1) * sw + (i - 5) * 1.6, 98);
      c.lineTo(awX + i * sw + (i - 5) * 1.6, 98);
      c.closePath();
      c.fill();
      // Scallop bottom edge
      c.beginPath();
      c.arc(awX + (i + 0.5) * sw, 98, sw / 2, 0, Math.PI);
      c.fill();
    }
    // Awning warm string lights
    c.strokeStyle = "#2b160e"; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(205, 102); c.quadraticCurveTo(440, 120, 675, 102); c.stroke();
    for (var lb = 0; lb < 9; lb++) {
      var lx = 232 + lb * 52;
      var ly = 106 + Math.sin((lb / 8) * Math.PI) * 9;
      var lg = c.createRadialGradient(lx, ly, 1, lx, ly, 12);
      lg.addColorStop(0, "#fff8cf");
      lg.addColorStop(0.5, "rgba(255, 208, 96, 0.55)");
      lg.addColorStop(1, "rgba(255, 180, 50, 0)");
      c.fillStyle = lg;
      c.beginPath(); c.arc(lx, ly, 12, 0, Math.PI * 2); c.fill();
      c.fillStyle = "#fff9dc";
      c.beginPath(); c.arc(lx, ly, 3.2, 0, Math.PI * 2); c.fill();
    }

    // Cart counter surface (warm varnished wood)
    var cnt = c.createLinearGradient(0, 210, 0, 248);
    cnt.addColorStop(0, "#c27d3b");
    cnt.addColorStop(1, "#874d20");
    c.fillStyle = cnt;
    c.fillRect(198, 210, 484, 34);
    c.strokeStyle = "#4d270d"; c.lineWidth = 2;
    c.strokeRect(198, 210, 484, 34);

    // Lower wooden cart body with slats
    var bodyGrad = c.createLinearGradient(0, 244, 0, 326);
    bodyGrad.addColorStop(0, "#7a3f1a");
    bodyGrad.addColorStop(1, "#4e250e");
    c.fillStyle = bodyGrad;
    c.fillRect(216, 244, 448, 76);
    c.strokeStyle = "#361808"; c.lineWidth = 2;
    c.strokeRect(216, 244, 448, 76);
    // Plank lines
    c.strokeStyle = "rgba(38, 16, 6, 0.45)";
    for (var px = 256; px < 640; px += 40) {
      c.beginPath(); c.moveTo(px, 246); c.lineTo(px, 318); c.stroke();
    }

    // Chalkboard menu sign mounted on front of cart
    c.fillStyle = "#1f2b26";
    c.fillRect(322, 256, 236, 52);
    c.strokeStyle = "#d49844"; c.lineWidth = 3;
    c.strokeRect(322, 256, 236, 52);
    c.fillStyle = "#fff1cc";
    c.font = "800 13px system-ui, -apple-system, sans-serif";
    c.textAlign = "center";
    c.fillText("7TH AVE · YBOR HERITAGE CART", 440, 278);
    c.fillStyle = "#e8c488";
    c.font = "600 11px system-ui, -apple-system, sans-serif";
    c.fillText("CUBA  ·  SPAIN  ·  ITALY  ·  FLORIDA", 440, 297);

    // Spoked wooden wheels on left & right
    drawWheel(c, 224, 304, 30);
    drawWheel(c, 656, 304, 30);

    // Cast-iron Cuban sandwich press on left counter
    c.fillStyle = "#2d2a2e";
    c.fillRect(228, 194, 72, 18);
    c.fillStyle = "#48434a";
    c.fillRect(232, 184, 64, 12);
    c.fillStyle = "#b5692e";
    c.fillRect(256, 178, 18, 6);

    // Simmering copper soup kettle on right counter
    var pot = c.createLinearGradient(664, 176, 718, 212);
    pot.addColorStop(0, "#e38b47");
    pot.addColorStop(0.5, "#b85921");
    pot.addColorStop(1, "#7c3410");
    c.fillStyle = pot;
    c.beginPath();
    c.roundRect(664, 180, 52, 34, 10);
    c.fill();
    c.strokeStyle = "#542208"; c.lineWidth = 2; c.stroke();
    // Lid rim
    c.fillStyle = "#f2a963";
    c.fillRect(660, 176, 60, 6);

    // Center wooden serving board
    c.fillStyle = "#deb47a";
    c.beginPath();
    c.roundRect(334, 214, 212, 24, 10);
    c.fill();
    c.strokeStyle = "#8a5624"; c.lineWidth = 2; c.stroke();
  }

  function drawWheel(c, cx, cy, r) {
    c.save();
    c.strokeStyle = "#3a1b0c"; c.lineWidth = 6;
    c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = "#b37338"; c.lineWidth = 3;
    c.beginPath(); c.arc(cx, cy, r - 3, 0, Math.PI * 2); c.stroke();
    for (var i = 0; i < 8; i++) {
      var a = (Math.PI * 2 * i) / 8;
      c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * (r - 4), cy + Math.sin(a) * (r - 4)); c.stroke();
    }
    c.fillStyle = "#d9a24c";
    c.beginPath(); c.arc(cx, cy, 6, 0, Math.PI * 2); c.fill();
    c.restore();
  }

  function drawActiveDish(c) {
    var dish = currentDish();
    var added = G.addedIds || [];
    var slideX = (1 - G.plateSlide) * -140;
    c.save();
    c.translate(440 + slideX, 216);

    // Soft plate shadow
    c.fillStyle = "rgba(42, 18, 6, 0.28)";
    c.beginPath(); c.ellipse(0, 8, 76, 11, 0, 0, Math.PI * 2); c.fill();

    // Ceramic dish plate
    c.fillStyle = "#fff8eb";
    c.beginPath(); c.ellipse(0, 4, 72, 12, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "#d6a45c"; c.lineWidth = 2; c.stroke();

    if (dish.id === "cuban_sandwich") {
      // Base palmetto-leaf Cuban bread & mojo roast pork
      if (added.indexOf("cuban_bread") >= 0 || !G.running) {
        c.fillStyle = "#dfa154";
        c.beginPath(); c.roundRect(-62, -10, 124, 15, 7); c.fill();
        c.fillStyle = "#a66434"; // mojo pork layer
        c.beginPath(); c.roundRect(-56, -18, 112, 9, 4); c.fill();
      }
      // Spanish ham & Swiss cheese + pickles
      if (added.indexOf("spanish_ham") >= 0 || !G.running) {
        c.fillStyle = "#e87a7a"; // glazed ham
        c.beginPath(); c.roundRect(-54, -26, 108, 9, 4); c.fill();
        c.fillStyle = "#ffe58f"; // Swiss cheese
        c.beginPath(); c.roundRect(-52, -31, 104, 6, 3); c.fill();
        c.fillStyle = "#5ba84f"; // dill pickles
        c.fillRect(-38, -34, 22, 4); c.fillRect(10, -34, 24, 4);
      }
      // Italian Genoa salami + golden pressed top loaf
      if (added.indexOf("italian_salami") >= 0 || !G.running) {
        c.fillStyle = "#b8352d";
        for (var sx = -42; sx <= 42; sx += 28) {
          c.beginPath(); c.ellipse(sx, -35, 16, 5, 0, 0, Math.PI * 2); c.fill();
        }
        // Top crusty Cuban loaf with palmetto-leaf split
        c.fillStyle = "#e5a852";
        c.beginPath(); c.roundRect(-62, -52, 124, 18, [12, 12, 4, 4]); c.fill();
        c.strokeStyle = "#b36f24"; c.lineWidth = 2;
        c.beginPath(); c.moveTo(-44, -44); c.quadraticCurveTo(0, -49, 44, -44); c.stroke();
      }
    } else if (dish.id === "deviled_crab") {
      // Tampa Bay blue crab base
      if (added.indexOf("blue_crab") >= 0) {
        c.fillStyle = "#f7d4be";
        c.beginPath(); c.ellipse(0, -14, 46, 16, 0, 0, Math.PI * 2); c.fill();
      }
      // Spicy Cuban sofrito filling
      if (added.indexOf("sofrito") >= 0) {
        c.fillStyle = "#d94326";
        c.beginPath(); c.ellipse(0, -18, 38, 12, 0, 0, Math.PI * 2); c.fill();
      }
      // Golden Cuban-bread croquette crust
      if (added.indexOf("bread_crumbs") >= 0) {
        var cr = c.createLinearGradient(-52, -32, 52, 0);
        cr.addColorStop(0, "#d9852b"); cr.addColorStop(0.5, "#f0ac48"); cr.addColorStop(1, "#b8611a");
        c.fillStyle = cr;
        c.beginPath();
        c.moveTo(-58, -14); c.quadraticCurveTo(0, -42, 58, -14); c.quadraticCurveTo(0, 6, -58, -14);
        c.fill();
        c.strokeStyle = "#8a4210"; c.lineWidth = 2; c.stroke();
        // Lemon wedge garnish
        c.fillStyle = "#ffe45e";
        c.beginPath(); c.arc(46, -2, 11, Math.PI * 0.9, Math.PI * 1.9); c.fill();
      }
    } else if (dish.id === "cafe_con_leche") {
      // Ceramic mug
      c.fillStyle = "#f7ebd2";
      c.beginPath(); c.roundRect(-30, -54, 60, 56, [6, 6, 16, 16]); c.fill();
      c.strokeStyle = "#b87a3d"; c.lineWidth = 2.5; c.stroke();
      // Mug handle
      c.beginPath(); c.arc(30, -28, 12, -Math.PI / 2, Math.PI / 2); c.stroke();
      // Dark espresso
      if (added.indexOf("espresso") >= 0) {
        c.fillStyle = "#452110";
        c.beginPath(); c.ellipse(0, -48, 25, 7, 0, 0, Math.PI * 2); c.fill();
      }
      // Scalded Florida milk swirl
      if (added.indexOf("fl_milk") >= 0) {
        c.fillStyle = "#d9a773";
        c.beginPath(); c.ellipse(0, -49, 25, 7, 0, 0, Math.PI * 2); c.fill();
        c.fillStyle = "#fff6e5";
        c.beginPath(); c.ellipse(0, -50, 14, 4, 0, 0, Math.PI * 2); c.fill();
      }
      // Cane sugar sparkle rim
      if (added.indexOf("cane_sugar") >= 0) {
        c.fillStyle = "#fff1a8";
        for (var sg = -14; sg <= 14; sg += 7) {
          c.beginPath(); c.arc(sg, -50, 1.8, 0, Math.PI * 2); c.fill();
        }
      }
    } else if (dish.id === "bean_soup") {
      // Rustic earthenware bowl
      c.fillStyle = "#b54926";
      c.beginPath();
      c.arc(0, -26, 48, 0, Math.PI);
      c.fill();
      c.strokeStyle = "#6e2610"; c.lineWidth = 2.5; c.stroke();
      c.fillStyle = "#e8a846";
      c.beginPath(); c.ellipse(0, -26, 46, 12, 0, 0, Math.PI * 2); c.fill();
      // Garbanzo beans
      if (added.indexOf("garbanzo") >= 0) {
        c.fillStyle = "#f7df9c";
        var bpos = [[-22,-26],[-8,-22],[8,-28],[20,-24],[-14,-30],[4,-21]];
        for (var bi = 0; bi < bpos.length; bi++) {
          c.beginPath(); c.arc(bpos[bi][0], bpos[bi][1], 4.5, 0, Math.PI * 2); c.fill();
        }
      }
      // Smoky Spanish chorizo & ham
      if (added.indexOf("chorizo") >= 0) {
        c.fillStyle = "#c4351c";
        c.beginPath(); c.ellipse(-16, -24, 7, 4, 0.2, 0, Math.PI * 2); c.fill();
        c.beginPath(); c.ellipse(14, -27, 7, 4, -0.2, 0, Math.PI * 2); c.fill();
      }
      // Florida potatoes & leafy greens
      if (added.indexOf("fl_greens") >= 0) {
        c.fillStyle = "#3a8c44";
        c.beginPath(); c.ellipse(-2, -29, 10, 4.5, 0.3, 0, Math.PI * 2); c.fill();
        c.beginPath(); c.ellipse(24, -26, 8, 4, -0.3, 0, Math.PI * 2); c.fill();
        c.fillStyle = "#ffe89e";
        c.fillRect(-6, -24, 8, 6);
      }
    }

    // Dish label pill when empty & running
    if (G.running && added.length === 0) {
      c.fillStyle = "rgba(44, 22, 12, 0.72)";
      c.beginPath(); c.roundRect(-64, -36, 128, 22, 11); c.fill();
      c.fillStyle = "#ffe6b3";
      c.font = "700 12px system-ui, -apple-system, sans-serif";
      c.textAlign = "center";
      c.fillText("Tap ingredients below!", 0, -21);
    }

    c.restore();
  }

  /* ---------- Field Journal & Teacher View Integration ---------- */
  function journalSection(caseId) {
    if (caseId !== "case2") return "";
    var e = entryOf();
    var unlocked = isUnlocked();
    var html = '<section class="ch4-journal" id="ch4-journal"><h2>✍️ Chapter 4: Ybor City Field Journal</h2>';
    html += e && e.text.trim()
      ? '<article class="ch4-entry-view"><h3>' + esc(e.title || "Chapter 4 — Ybor City") + '</h3><p class="ch4-entry-text">' + esc(e.text).replace(/\n/g, "<br>") + '</p><p class="small">Last saved ' + esc(new Date(e.updated).toLocaleString()) + '</p><button type="button" class="btn sm" id="ch4-edit">✏️ Edit my Ybor entry</button></article>'
      : '<p class="small">No Ybor City entry yet.' + (unlocked || entryAvailable() ? ' Use the button to write your Chapter 4 detective note.' : " You'll write one in Case 2, Chapter 4.") + "</p>" + (entryAvailable() ? '<button type="button" class="btn sm" id="ch4-edit">✍️ Write my Chapter 4 entry</button>' : "");
    html += '<h2>🛒 Hands-On Challenge: Ybor Street Cart</h2>';
    html += unlocked
      ? '<p class="small">Ybor Street Cart: Heritage Kitchen · Personal best: <b>' + bestOf() + '</b> · Best dishes: <b>' + dishesBestOf() + '</b> · Plays left: <b>' + playsLeft() + '</b></p><button type="button" class="btn" id="ch4-cart">🛒 Play Ybor Street Cart</button>'
      : '<p class="small">🔒 Ybor Street Cart unlocks in Case 2, Chapter 4 (Ybor City).</p>';
    return html + '</section>';
  }
  function entryAvailable() {
    try {
      var order = ["yc4cart", "yc4order", "ycjournal", "yc5clue", "yc5map", "c2ch4_end"];
      var st = X() && X().S ? X().S() : null;
      if (st && window.CASE && CASE.id() === "case2" && order.indexOf(st.scene) >= 0) return true;
      var sv = window.CASE && CASE.readSave ? CASE.readSave("case2") : null;
      if (sv && order.indexOf(sv.scene) >= 0) return true;
    } catch (e) {}
    return isUnlocked();
  }
  function wireJournal(rootEl, caseId) {
    if (caseId !== "case2" || !rootEl) return;
    var ed = rootEl.querySelector("#ch4-edit");
    if (ed) ed.onclick = function () { sfx("click"); openEntry("journal"); };
    var ct = rootEl.querySelector("#ch4-cart");
    if (ct) ct.onclick = function () { sfx("click"); var js = document.getElementById("journal-screen"); if (js) js.remove(); openCart("journal"); };
  }
  function allEntries() {
    var d = load(), out = [];
    Object.keys(d.players).forEach(function (k) {
      var p = d.players[k], e = p.entries && p.entries[ENTRY_ID];
      if (e && String(e.text || "").trim()) {
        out.push({
          name: p.name || k,
          text: e.text,
          updated: e.updated,
          best: (p.cart && p.cart.best) || 0,
          dishesBest: (p.cart && p.cart.dishesBest) || 0
        });
      }
    });
    out.sort(function (a, b) { return String(a.name).localeCompare(String(b.name)); });
    return out;
  }
  function teacherHtml() {
    var rows = allEntries();
    return '<section id="t-ch4-entries" class="ch4-teacher"><h2>✍️ Detective Field Journal Entries (Case 2, Chapter 4: Ybor City)</h2>' +
      '<p class="small">Written Ybor City case notes saved on this device. Writing practice is not graded.</p>' +
      (rows.length
        ? '<div class="tscroll"><table class="bench"><thead><tr><th>Student</th><th>Ybor City Entry</th><th>Saved</th><th>Street Cart best</th></tr></thead><tbody>' +
          rows.map(function (r) {
            return '<tr><td>' + esc(r.name) + '</td><td class="ch4-entry-text">' + esc(r.text).replace(/\n/g, "<br>") + '</td><td>' + esc(new Date(r.updated).toLocaleString()) + '</td><td>' + r.best + ' (' + r.dishesBest + ' dishes)</td></tr>';
          }).join("") +
          '</tbody></table></div>'
        : '<p class="small">No Chapter 4 Ybor City entries saved on this device yet.</p>') +
      '</section>';
  }

  /* ---------- Lifecycle Hooks ---------- */
  function afterFrame() {
    var st = X() && X().S ? X().S() : null;
    if (!st || !window.CASE || CASE.id() !== "case2") return;
    if (st.scene === "yc4cart" || st.scene === "c2ch4_end") {
      markUnlocked();
    }
    if (st.scene === "ycjournal") {
      var panel = document.querySelector("main .panel");
      if (panel && !panel.querySelector("#ch4-entry")) {
        var holder = document.createElement("div");
        holder.innerHTML = entryFormHtml(true);
        var ch = panel.querySelector("#ch");
        panel.insertBefore(holder.firstChild, ch);
        wireEntry(panel, true);
      }
    }
  }

  function hook() {
    migrate();
    if (window.JOURNAL && JOURNAL.open) {
      var _open = JOURNAL.open;
      JOURNAL.open = function (opts) {
        _open(opts);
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
    KEY: KEY,
    RUN_SECONDS: RUN_SECONDS,
    DISHES: DISHES,
    openCart: openCart,
    closeCart: closeCart,
    openEntry: openEntry,
    isUnlocked: isUnlocked,
    playsLeft: playsLeft,
    best: bestOf,
    dishesBest: dishesBestOf,
    entry: entryOf,
    saveEntry: saveEntry,
    allEntries: allEntries,
    migrate: migrate,
    pickIngredient: function (id) { return pickIngredient(id, null); },
    forceEnd: function () { if (G && G.running) endRun(); },
    state: function () {
      return G ? {
        running: G.running,
        ended: G.ended,
        score: G.score,
        dishesServed: G.dishesServed,
        timeLeft: G.timeLeft,
        dishId: currentDish().id,
        addedIds: G.addedIds.slice()
      } : null;
    }
  };
})();
