/* Postcard Patrol — touch-friendly mini-games for Chapter 1.
   Every mini-game teaches first, never ends in failure, and records each round for the Teacher view. */
var MINI = (function () {
  "use strict";
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(t) { return PP._esc(t); }
  var NS = "http://www.w3.org/2000/svg";
  function svgEl(tag, attrs, parent) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }

  /* round shell: title line + body + feedback + "next round" button */
  function shell(host, total, r, label) {
    host.innerHTML = '<div class="round-bar"><span class="round-n">' + (label || "Round") + ' ' + (r + 1) + ' of ' + total + '</span><span class="round-dots">' +
      Array.apply(null, Array(total)).map(function (_, k) { return '<i class="' + (k < r ? "past" : k === r ? "on" : "") + '"></i>'; }).join("") + '</span></div>' +
      '<div class="round-body"></div><div class="fb" aria-live="polite"></div><div class="q-tools"></div><div class="round-next"></div>';
    return { body: $(".round-body", host), fb: $(".fb", host), tools: $(".q-tools", host), next: $(".round-next", host) };
  }
  function say(fb, kind, html) { fb.className = "fb " + (kind || ""); fb.innerHTML = html; }
  function nextBtn(ui, label, fn) {
    ui.next.innerHTML = '<button class="btn primary next-round" type="button">' + label + '</button>';
    var b = $(".next-round", ui.next); b.onclick = fn;
    try { b.focus({ preventScroll: true }); } catch (e) {}
    b.scrollIntoView && b.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }
  /* advance helper: after round r, go to r+1 or finish */
  function advance(api, total, r, run, doneMsg) {
    return function () {
      if (r + 1 < total) { api.setRound(r + 1); run(r + 1); api.reread(); }
      else api.done(doneMsg);
    };
  }

  /* ======================= Compass Command ======================= */
  var T = MAPSVG.TOWN, PLACE = { po: "the post office", forest: "the forest", market: "the market", lighthouse: "the lighthouse", school: "the school", farm: "the farm" };
  var COMPASS_ROUNDS = [["po", "forest", "N"], ["market", "lighthouse", "E"], ["po", "school", "W"], ["po", "farm", "NW"], ["po", "lighthouse", "SE"], ["market", "po", "NE"]];
  var DIRNAME = { N: "north", NE: "northeast", E: "east", SE: "southeast", S: "south", SW: "southwest", W: "west", NW: "northwest" };
  var DIRHINT = { N: "The arrow points straight up. Up is north.", S: "The arrow points straight down. Down is south.", E: "The arrow points right. Right is east.", W: "The arrow points left. Left is west.",
    NE: "The arrow points up and to the right: north + east.", NW: "The arrow points up and to the left: north + west.", SE: "The arrow points down and to the right: south + east.", SW: "The arrow points down and to the left: south + west." };
  function compass(host, step, api, r0) {
    var total = COMPASS_ROUNDS.length;
    function run(r) {
      var R = COMPASS_ROUNDS[r], a = T[R[0]], b = T[R[1]], ans = R[2];
      var ui = shell(host, total, r);
      ui.body.innerHTML = '<p class="prompt">Pip is at <b>' + PLACE[R[0]] + '</b>. Which way should Pip go to reach <b>' + PLACE[R[1]] + '</b>?</p>' +
        '<div class="map-wrap">' + MAPSVG.town({ notitle: true, key: false, scale: false }) + '</div>' +
        '<div class="dirpad" role="group" aria-label="Directions">' + ["NW", "N", "NE", "W", "", "E", "SW", "S", "SE"].map(function (d) {
          return d ? '<button class="dir choice' + (d.length === 1 ? " card" : "") + '" type="button" data-d="' + d + '">' + DIRNAME[d] + '</button>' : '<span class="dir-c" aria-hidden="true"><img src="assets/img/art/compass.webp" alt=""></span>';
        }).join("") + '</div>';
      var g = $(".marks", ui.body);
      var dx = b[0] - a[0], dy = b[1] - a[1], L = Math.sqrt(dx * dx + dy * dy), ux = dx / L, uy = dy / L;
      var x1 = a[0] + ux * 44, y1 = a[1] + uy * 44, x2 = b[0] - ux * 50, y2 = b[1] - uy * 50;
      g.innerHTML = '<defs><marker id="arrh" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10z" fill="#c0392b"/></marker></defs>' +
        '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="#fff8e6" stroke-width="22" stroke-linecap="round" opacity=".85"/>' +
        '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="#c0392b" stroke-width="10" stroke-dasharray="26 14" marker-end="url(#arrh)" class="march"/>' +
        '<circle cx="' + a[0] + '" cy="' + a[1] + '" r="40" fill="none" stroke="#1b9e5a" stroke-width="9"/><circle cx="' + b[0] + '" cy="' + b[1] + '" r="46" fill="none" stroke="#c0392b" stroke-width="9" class="pulse"/>' +
        '<g transform="translate(' + a[0] + ',' + (a[1] + 72) + ')"><rect x="-58" y="-24" width="116" height="40" rx="20" fill="#1b9e5a"/><text y="6" font-size="26" font-weight="900" text-anchor="middle" fill="#fff">Start</text></g>';
      var tries = 0, hints = 0, done = false;
      $$(".dir", ui.body).forEach(function (btn) {
        btn.onclick = function () {
          if (done || btn.disabled) return;
          var d = btn.getAttribute("data-d"); tries++;
          if (d === ans) {
            done = true; api.sfx("correct"); btn.classList.add("right");
            say(ui.fb, "good", "⭐ Yes! " + PLACE[R[1]].replace(/^the/, "The") + " is <b>" + DIRNAME[ans] + "</b> of " + PLACE[R[0]] + ".");
            $$(".dir", ui.body).forEach(function (x) { x.disabled = true; });
            api.record({ id: step.id + ".r" + (r + 1), prompt: "Direction from " + PLACE[R[0]] + " to " + PLACE[R[1]] + " (" + DIRNAME[ans] + ")", tries: tries, hints: hints, firstTry: tries === 1, correct: true, shown: false });
            nextBtn(ui, r + 1 < total ? "Next direction ▶" : "Finish ▶", advance(api, total, r, run, "You can follow a compass rose like a real mail carrier!"));
          } else {
            api.sfx("wrong"); btn.classList.add("wrong"); btn.disabled = true;
            say(ui.fb, "try", "🤔 That way is <b>" + DIRNAME[d] + "</b>. Follow the red arrow, then check the compass rose. " + (tries >= 1 ? "💡 " + DIRHINT[ans] : ""));
            hints++;
            if (tries >= 2 && !$(".show-btn", ui.tools)) {
              ui.tools.innerHTML = '<button class="btn ghost sm show-btn" type="button">👀 Show me</button>';
              $(".show-btn", ui.tools).onclick = function () {
                done = true; var rb = $('.dir[data-d="' + ans + '"]', ui.body); rb.classList.add("right", "shown");
                $$(".dir", ui.body).forEach(function (x) { x.disabled = true; });
                say(ui.fb, "good", "👀 The answer is <b>" + DIRNAME[ans] + "</b>. " + DIRHINT[ans]); ui.tools.innerHTML = "";
                api.record({ id: step.id + ".r" + (r + 1), prompt: "Direction from " + PLACE[R[0]] + " to " + PLACE[R[1]] + " (" + DIRNAME[ans] + ")", tries: tries, hints: hints, firstTry: false, correct: false, shown: true });
                nextBtn(ui, r + 1 < total ? "Next direction ▶" : "Finish ▶", advance(api, total, r, run, "You can follow a compass rose like a real mail carrier!"));
              };
            }
          }
        };
      });
    }
    run(r0 || 0);
  }

  /* ======================= Grid Treasure Hunt ======================= */
  var GRID_ROUNDS = [
    { kind: "tap", cell: "A3", prompt: "Tap box <b>A3</b>. Find column A at the top, then row 3 on the side.", win: "You found the <b>market</b> in box A3!" },
    { kind: "pick", prompt: "Which box has the <b>lighthouse</b>?", choices: ["D3", "C4", "A2"], ans: "D3", hint: "Find the lighthouse. Look up to its letter, then left to its number." },
    { kind: "tap", cell: "C4", prompt: "The map key says <b>⚓ means boat dock</b>. Tap the box with the boat dock.", win: "Yes! The ⚓ boat dock is in box C4, by the pier.", hint: "Find the ⚓ symbol near the wooden pier." },
    { kind: "tap", cell: "D1", prompt: "Pip's lost postcard is hiding in box <b>D1</b>. Tap D1 to find it!", win: "✉ You found a lost postcard in box D1!", reveal: true },
    { kind: "pick", prompt: "Which box has the <b>school</b> with the bell tower?", choices: ["A2", "B2", "A3"], ans: "A2", hint: "The school is on the left side, by the river. Check its letter and number." }
  ];
  function grid(host, step, api, r0) {
    var total = GRID_ROUNDS.length;
    function run(r) {
      var R = GRID_ROUNDS[r], ui = shell(host, total, r);
      ui.body.innerHTML = '<div class="qtop"></div><div class="map-wrap">' + MAPSVG.town({ grid: true, scale: false }) + '</div><div class="qbot"></div>';
      var svg = $("svg", ui.body), marks = $(".marks", ui.body);
      if (r > 3) marks.innerHTML = MAPSVG.keySym("env", 896, 128, 1.6);
      var finish = function (res) { nextBtn(ui, r + 1 < total ? "Next clue ▶" : "Finish ▶", advance(api, total, r, run, "Grid master! Letter first, then number.")); };
      if (R.kind === "pick") {
        $(".qtop", ui.body).innerHTML = "";
        api.choice($(".qbot", ui.body), { id: step.id + ".r" + (r + 1), bench: step.bench, prompt: R.prompt, choices: R.choices.map(function (c) { return { label: c, correct: c === R.ans, fb: c === R.ans ? "That's it: box " + c + "!" : "Box " + c + " is not quite it. Check the letter at the top and the number on the side." }; }), hint: R.hint, seed: "g" + r }, finish);
        $$(".cell", svg).forEach(function (c) { c.style.pointerEvents = "none"; });
        return;
      }
      $(".qtop", ui.body).innerHTML = '<p class="prompt">' + R.prompt + '</p>';
      var tries = 0, hints = 0, done = false;
      function hl(cell, cls) { var el = $('.cell[data-cell="' + cell + '"]', svg); if (el) el.classList.add(cls); }
      function rec(shown) { api.record({ id: step.id + ".r" + (r + 1), prompt: String(R.prompt).replace(/<[^>]+>/g, ""), tries: tries, hints: hints, firstTry: tries === 1 && !shown, correct: !shown, shown: shown }); }
      function win(shown) {
        done = true; hl(R.cell, "right");
        if (R.reveal) { marks.innerHTML = MAPSVG.keySym("env", 896, 128, 1.6); api.sfx("pickup"); }
        say(ui.fb, "good", (shown ? "👀 " : "⭐ ") + R.win); rec(shown); ui.tools.innerHTML = ""; finish();
      }
      $$(".cell", svg).forEach(function (c) {
        c.addEventListener("click", function () {
          if (done) return;
          var nm = c.getAttribute("data-cell"); tries++;
          if (nm === R.cell) { api.sfx("correct"); win(false); return; }
          api.sfx("wrong"); c.classList.add("wrong"); setTimeout(function () { c.classList.remove("wrong"); }, 700);
          say(ui.fb, "try", "🤔 That's box <b>" + nm + "</b>. " + (R.hint ? "💡 " + R.hint : "Slide down from letter <b>" + R.cell[0] + "</b> and across from number <b>" + R.cell[1] + "</b>."));
          if (tries === 2) { hints++; $$(".cell", svg).forEach(function (x) { var n = x.getAttribute("data-cell"); if (n[0] === R.cell[0] || n[1] === R.cell[1]) x.classList.add("guide"); }); }
          if (tries >= 2 && !$(".show-btn", ui.tools)) {
            ui.tools.innerHTML = '<button class="btn ghost sm show-btn" type="button">👀 Show me</button>';
            $(".show-btn", ui.tools).onclick = function () { if (!done) win(true); };
          }
        });
      });
    }
    run(r0 || 0);
  }

  /* ======================= Label It ======================= */
  var N = MAPSVG.NAMES;
  var LABEL_SETS = {
    world: [
      { map: "world", what: "continents", targets: ["NAM", "SAM", "EUR", "ASI", "AFR", "AUS", "ANT"], hits: ["NAM", "SAM", "EUR", "ASI", "AFR", "AUS", "ANT"],
        hint: { NAM: "We live here! It is in the top left, above South America.", SAM: "It is below North America, shaped like an ice cream cone.", EUR: "It is a small continent above Africa, joined to Asia.", ASI: "It is the biggest continent, at the top right.", AFR: "It is the big continent in the middle, below Europe.", AUS: "It is the smallest continent, at the bottom right.", ANT: "It is the icy continent all along the bottom." } },
      { map: "world", what: "oceans", targets: ["PAC", "ATL", "IND", "ARC", "SOU"], hits: ["PAC", "ATL", "IND", "ARC", "SOU"],
        hint: { PAC: "The biggest ocean. It is on both sides of the map, left of the Americas and right of Asia.", ATL: "It is between the Americas and Europe and Africa.", IND: "It is below Asia, between Africa and Australia.", ARC: "It is at the very top, around the North Pole.", SOU: "It circles Antarctica at the bottom." } }
    ],
    na: [
      { map: "na", what: "countries of North America", targets: ["CAN", "USA", "MEX"], hits: true,
        hint: { CAN: "It is the biggest country, north of the United States.", USA: "Our country! It is between Canada and Mexico.", MEX: "It is south of the United States." } },
      { map: "carib", what: "Caribbean countries and commonwealth", targets: ["CUB", "BHS", "JAM", "HTI", "DOM", "PRI"], hits: true,
        hint: { CUB: "The biggest island, just south of Florida.", BHS: "Many small islands east of Florida, north of Cuba.", JAM: "An island south of Cuba.", HTI: "The west part of the island east of Cuba (Hispaniola).", DOM: "The east part of Hispaniola.", PRI: "The island east of Hispaniola. It is a U.S. commonwealth." } }
    ],
    regions: [
      { map: "regions", what: "regions of the United States", targets: ["NE", "SE", "MW", "SW", "W"], hits: false,
        hint: { NE: "The top right corner, up by Maine and New York.", SE: "The bottom right corner. Florida (the star) is here!", MW: "The middle top, by the Great Lakes.", SW: "The bottom middle, with Texas and Arizona.", W: "The whole left side, plus Alaska and Hawaii." } }
    ]
  };
  function labelPos(map, t) {
    if (map === "world") return MAPS.world.labels[t];
    if (map === "na") return MAPS.na.labels[t];
    if (map === "carib") { var h = MAPS.carib.hit[t], off = { CUB: [0, -8], BHS: [40, -30], JAM: [0, 48], HTI: [-30, 58], DOM: [40, 58], PRI: [10, 44] }[t]; return [h[0] + off[0], h[1] + off[1]]; }
    if (map === "regions") return MAPS.regions.labels[t];
  }
  function label(host, step, api, r0) {
    var sets = LABEL_SETS[step.map], total = sets.length;
    function run(r) {
      var R = sets[r], ui = shell(host, total, r, "Part");
      var svg = R.map === "world" ? MAPSVG.world({ hits: R.hits, cls: "labelmap" }) : R.map === "na" ? MAPSVG.na({ hits: true, cls: "labelmap", box: false }) : R.map === "carib" ? MAPSVG.carib({ hits: true, cls: "labelmap" }) : MAPSVG.regions({ blank: true, cls: "labelmap" });
      ui.body.innerHTML = '<p class="prompt">Label the <b>' + R.what + '</b>. Tap a name card, then tap the right place on the map.</p>' +
        '<div class="map-wrap">' + svg + '</div><div class="chips" role="group" aria-label="Name cards">' +
        api.shuffle(R.targets, step.id + r).map(function (t) { return '<button class="chip-btn lbl-chip" type="button" data-t="' + t + '">' + esc(N[t]) + '</button>'; }).join("") + '</div>';
      var S = { sel: null, miss: {}, hints: {}, left: R.targets.length }, svgEl0 = $("svg", ui.body), placed = $(".placed", svgEl0);
      if (R.map === "world" && R.what === "oceans") $$(".tgt", svgEl0).forEach(function (p) { p.classList.add("land-only"); });
      function select(t) {
        S.sel = t; $$(".lbl-chip", ui.body).forEach(function (c) { c.classList.toggle("sel", c.getAttribute("data-t") === t); });
        say(ui.fb, "", "Now tap where <b>" + esc(N[t]) + "</b> is on the map.");
      }
      $$(".lbl-chip", ui.body).forEach(function (c) { c.onclick = function () { api.sfx("tap"); select(c.getAttribute("data-t")); }; });
      function place(t, shown) {
        var pos = labelPos(R.map, t), fs = R.map === "carib" ? 24 : R.map === "regions" ? 30 : R.map === "na" ? 32 : 17;
        var pts = t === "PAC" && R.map === "world" ? [MAPS.world.labels.PAC, MAPS.world.labels.PAC2] : [pos];
        pts.forEach(function (p) {
          var tx = svgEl("text", { x: p[0], y: p[1], "font-size": fs, "text-anchor": "middle", "dominant-baseline": "middle", "class": "placed-lbl" + (shown ? " shown" : ""), "paint-order": "stroke", stroke: "#fff8e6", "stroke-width": fs / 3.2, fill: "#2b2118", "font-weight": 900 }, placed);
          tx.textContent = N[t];
        });
        $$('[data-target="' + t + '"]', svgEl0).forEach(function (el) { el.classList.add("done-t"); el.classList.remove("pulse-t"); });
        var chip = $('.lbl-chip[data-t="' + t + '"]', ui.body); if (chip) chip.remove();
        var miss = S.miss[t] || 0;
        api.record({ id: step.id + "." + t, prompt: "Label " + N[t] + " on the map", tries: miss + 1, hints: S.hints[t] || 0, firstTry: miss === 0 && !shown, correct: !shown, shown: !!shown });
        S.sel = null; S.left--; ui.tools.innerHTML = "";
        if (S.left === 0) {
          say(ui.fb, "good", "⭐ All the " + R.what + " are labeled. Great map work!");
          nextBtn(ui, r + 1 < total ? "Next map ▶" : "Finish ▶", advance(api, total, r, run, "Every label is in the right place!"));
        } else { var nx = $(".lbl-chip", ui.body); if (nx) select(nx.getAttribute("data-t")); }
      }
      svgEl0.addEventListener("click", function (e) {
        var el = e.target.closest ? e.target.closest("[data-target]") : null;
        if (!S.sel) { say(ui.fb, "try", "First tap a name card below the map."); return; }
        var t = S.sel;
        if (!el) { api.sfx("wrong"); S.miss[t] = (S.miss[t] || 0) + 1; say(ui.fb, "try", "🤔 Not there. 💡 " + R.hint[t]); check(t); return; }
        var got = el.getAttribute("data-target");
        if (el.classList.contains("done-t") && got !== t) { say(ui.fb, "try", "That place already has its label. 💡 " + R.hint[t]); return; }
        if (got === t) { api.sfx("correct"); say(ui.fb, "good", "⭐ Yes! That's <b>" + esc(N[t]) + "</b>."); place(t, false); return; }
        api.sfx("wrong"); S.miss[t] = (S.miss[t] || 0) + 1;
        var what = R.what === "oceans" && el.classList.contains("land-only") ? "That's land (" + esc(N[got] || got) + "). Oceans are the blue water." : "That's <b>" + esc(N[got] || got) + "</b>.";
        say(ui.fb, "try", "🤔 " + what + " 💡 " + R.hint[t]); check(t);
      });
      function check(t) {
        if (S.miss[t] === 2) { S.hints[t] = 1; $$('[data-target="' + t + '"]', svgEl0).forEach(function (el) { el.classList.add("pulse-t"); }); say(ui.fb, "try", "💡 Look for the glowing place. " + R.hint[t]); }
        if (S.miss[t] >= 2 && !$(".show-btn", ui.tools)) {
          ui.tools.innerHTML = '<button class="btn ghost sm show-btn" type="button">👀 Show me</button>';
          $(".show-btn", ui.tools).onclick = function () { if (S.sel === t) { api.sfx("pop"); say(ui.fb, "good", "👀 Here is <b>" + esc(N[t]) + "</b>. " + R.hint[t]); place(t, true); } };
        }
      }
      var first = $(".lbl-chip", ui.body); if (first) select(first.getAttribute("data-t"));
    }
    run(r0 || 0);
  }

  /* ======================= one-card-at-a-time sorter (globe, sources) ======================= */
  function sorter(box, cards, bins, api, idPrefix, onDone) {
    var i = 0;
    function show() {
      if (i >= cards.length) { box.innerHTML = '<p class="sort-done">⭐ Every card is sorted!</p>'; return onDone(); }
      var c = cards[i], tries = 0, done = false;
      box.innerHTML = '<div class="sort-count">Card ' + (i + 1) + ' of ' + cards.length + '</div><div class="sort-card ra-read"><span class="sc-ic" aria-hidden="true">' + c.icon + '</span><span>' + c.text + '</span></div>' +
        '<div class="bins">' + bins.map(function (b) { return '<button class="bin choice" type="button" data-b="' + b.id + '"><span aria-hidden="true">' + b.icon + '</span> ' + b.label + '</button>'; }).join("") + '</div><div class="fb" aria-live="polite"></div><div class="sort-next"></div>';
      var fb = $(".fb", box);
      $$(".bin", box).forEach(function (b) {
        b.onclick = function () {
          if (done) return;
          tries++;
          var ok = b.getAttribute("data-b") === c.ans;
          if (ok || tries >= 3) {
            done = true; api.sfx(ok ? "correct" : "pop");
            b.classList.add(ok ? "right" : "wrong");
            if (!ok) $('.bin[data-b="' + c.ans + '"]', box).classList.add("right", "shown");
            say(fb, "good", (ok ? "⭐ " : "👀 It goes in <b>" + bins.filter(function (x) { return x.id === c.ans; })[0].label + "</b>. ") + c.why);
            api.record({ id: idPrefix + "." + c.id, prompt: "Sort: " + c.text.replace(/<[^>]+>/g, ""), tries: tries, hints: tries > 1 ? 1 : 0, firstTry: tries === 1, correct: ok, shown: !ok });
            $(".sort-next", box).innerHTML = '<button class="btn primary next-card" type="button">' + (i + 1 < cards.length ? "Next card ▶" : "Done ▶") + '</button>';
            $(".next-card", box).onclick = function () { i++; show(); api.reread(); };
          } else {
            api.sfx("wrong"); b.classList.add("wrong"); b.disabled = true;
            say(fb, "try", "🤔 Not quite. 💡 " + c.hint + " <b>Try again!</b>");
          }
        };
      });
    }
    show();
  }

  /* ======================= Map or Globe? ======================= */
  function globe(host, step, api, r0) {
    var total = 3;
    function run(r) {
      var ui = shell(host, total, r, "Part");
      var fin = function () { nextBtn(ui, r + 1 < total ? "Next ▶" : "Finish ▶", advance(api, total, r, run, "You know when to use a globe and when to use a flat map!")); };
      if (r === 0) {
        ui.body.innerHTML = '<div class="map-wrap">' + MAPSVG.merc() + '</div><div class="qh"></div>';
        api.choice($(".qh", ui.body), { id: step.id + ".flat", bench: step.bench, prompt: "Look at this <b>flat map</b>. How do <b>Greenland</b> (white) and <b>Africa</b> (orange) look?", seed: "gl1",
          choices: [{ label: "They look almost the same size", correct: true, fb: "Yes! On this flat map they look close in size." }, { label: "Greenland looks tiny", fb: "Look again. Greenland looks big on this map!" }, { label: "Greenland is not on the map", fb: "Greenland is the big white land at the top." }],
          hint: "Compare the white shape at the top with the orange shape in the middle." }, fin);
      } else if (r === 1) {
        ui.body.innerHTML = '<div class="duo"><div><b>Flat map</b>' + MAPSVG.merc() + '</div><div><b>Globe</b><img src="assets/img/maps/globe_grl_afr.webp" alt="A globe. Africa, in orange, is much bigger than Greenland, in white."></div></div><div class="qh"></div>';
        api.choice($(".qh", ui.body), { id: step.id + ".globe", bench: step.bench, prompt: "Now look at the <b>globe</b>. Which one is really bigger?", seed: "gl2",
          choices: [{ label: "Africa", correct: true, fb: "Right! Africa is about 14 times bigger than Greenland. The flat map stretched Greenland. That is distortion." }, { label: "Greenland", fb: "On the globe, look how small the white shape is." }, { label: "They are the same size", fb: "The globe shows true sizes. Look again at the orange and the white." }],
          hint: "A globe shows sizes that are close to true." }, fin);
      } else {
        ui.body.innerHTML = '<p class="prompt">Sort each card. Is it true about a <b>globe</b> or a <b>flat map</b>?</p><div class="sorter"></div>';
        sorter($(".sorter", ui.body), [
          { id: "round", icon: "⚽", text: "It is round, like Earth.", ans: "globe", why: "A globe is a round model of Earth.", hint: "Which one is shaped like a ball?" },
          { id: "true", icon: "📐", text: "It shows land shapes and sizes close to true.", ans: "globe", why: "A globe has the least distortion.", hint: "Which one does not get stretched?" },
          { id: "fold", icon: "🎒", text: "It is easy to fold and carry.", ans: "flat", why: "You can fold a flat map into a backpack.", hint: "Can you fold a ball?" },
          { id: "whole", icon: "👀", text: "You can see the whole world at one time.", ans: "flat", why: "A flat map shows every continent at once. On a globe you only see one side.", hint: "On a globe, half the world is on the back." },
          { id: "stretch", icon: "🫠", text: "Places near the poles can look stretched.", ans: "flat", why: "That stretching is called distortion.", hint: "Remember Greenland on the flat map." }
        ], [{ id: "globe", label: "Globe", icon: "🌐" }, { id: "flat", label: "Flat map", icon: "🗺️" }], api, step.id, function () { say(ui.fb, "good", "⭐ All sorted!"); fin(); });
      }
    }
    run(r0 || 0);
  }

  /* ======================= Which Map? ======================= */
  var TYPE_TASKS = [
    { ans: "physical", prompt: "Pip wants to see <b>the mountain and the river</b>. Tap the map that shows land and water.", why: "A physical map shows land and water, like mountains and rivers." },
    { ans: "political", prompt: "Sam wants to find <b>the borders and the capital city</b>. Tap that map.", why: "A political map shows borders, cities, and capitals." },
    { ans: "elevation", prompt: "Which map shows <b>how high the land is</b>? Tap it.", why: "An elevation map uses colors to show how high the land is." },
    { ans: "population", prompt: "Which map shows <b>where people live</b>? Tap it.", why: "A population map uses dots to show where people live." }
  ];
  var TYPE_ORDER = ["political", "elevation", "physical", "population"];
  function types(host, step, api, r0) {
    var total = TYPE_TASKS.length + 2;
    function run(r) {
      var ui = shell(host, total, r);
      var fin = function () { nextBtn(ui, r + 1 < total ? "Next ▶" : "Finish ▶", advance(api, total, r, run, "You know which map to use for each job!")); };
      if (r < TYPE_TASKS.length) {
        var R = TYPE_TASKS[r], solved = TYPE_TASKS.slice(0, r).map(function (x) { return x.ans; });
        ui.body.innerHTML = '<p class="prompt">' + R.prompt + '</p><div class="quad pick">' + TYPE_ORDER.map(function (k) {
          return '<button class="map-card choice" type="button" data-k="' + k + '" aria-label="' + (solved.indexOf(k) >= 0 ? MAPSVG.TYPES[k].title : "Mystery map") + '">' + MAPSVG.island(k, { title: solved.indexOf(k) >= 0 }) + '</button>';
        }).join("") + '</div>';
        var tries = 0, done = false;
        $$(".map-card", ui.body).forEach(function (b) {
          b.onclick = function () {
            if (done || b.disabled) return;
            tries++; var k = b.getAttribute("data-k");
            if (k === R.ans) {
              done = true; api.sfx("correct"); b.classList.add("right");
              b.innerHTML = MAPSVG.island(k, { title: true });
              say(ui.fb, "good", "⭐ Yes! That's the <b>" + MAPSVG.TYPES[k].title.toLowerCase() + "</b>. " + R.why);
              api.record({ id: step.id + "." + R.ans, prompt: String(R.prompt).replace(/<[^>]+>/g, ""), tries: tries, hints: tries > 1 ? 1 : 0, firstTry: tries === 1, correct: tries < 3, shown: false });
              fin();
            } else {
              api.sfx("wrong"); b.classList.add("wrong"); b.disabled = true;
              say(ui.fb, "try", "🤔 That's the <b>" + MAPSVG.TYPES[k].title.toLowerCase() + "</b>. 💡 " + R.why + " <b>Try again!</b>");
            }
          };
        });
      } else if (r === TYPE_TASKS.length) {
        ui.body.innerHTML = '<div class="map-wrap one">' + MAPSVG.island("elevation", { title: true }) + '</div><div class="qh"></div>';
        api.choice($(".qh", ui.body), { id: step.id + ".key_elev", bench: ["SS.3.G.1.4", "SS.3.G.1.2"], prompt: "Use the <b>map key</b>. Which color shows the <b>highest</b> land?", seed: "ty1",
          choices: [{ label: "Dark brown", correct: true, fb: "Yes! The key shows dark brown at the top, for the highest land, like Mount Pelican." }, { label: "Green", fb: "Green is at the bottom of the key. It shows the lowest land." }, { label: "Blue", fb: "Blue is the sea, not land." }],
          hint: "Read the map key. Which color is next to the word Highest?" }, fin);
      } else {
        ui.body.innerHTML = '<div class="map-wrap one">' + MAPSVG.island("population", { title: true }) + '</div><div class="qh"></div>';
        api.choice($(".qh", ui.body), { id: step.id + ".key_pop", bench: ["SS.3.G.1.4", "SS.3.G.1.2"], prompt: "Each dot stands for <b>100 people</b>. Where do the <b>most</b> people live?", seed: "ty2",
          choices: [{ label: "Around Pelican City, near the middle", correct: true, fb: "Right! The dots are crowded together around the capital, where the star is." }, { label: "On the beach at the far edge", fb: "Look for where the dots are packed closest together." }, { label: "In the sea", fb: "Dots stand for people. The sea has no dots!" }],
          hint: "More dots mean more people. Where are the dots crowded together?" }, fin);
      }
    }
    run(r0 || 0);
  }

  /* ======================= Scale Ruler ======================= */
  var SCALE_ROUNDS = [
    { map: "florida", a: "Tampa", b: "Miami", miles: 50, opts: { bar: 50 }, prompt: "The bar scale shows <b>50 miles</b>. Lay scale blocks from <b>Tampa</b> to <b>Miami</b>.", q: "About how far is it from Tampa to Miami?", choices: ["About 200 miles", "About 50 miles", "About 500 miles"], ans: 0 },
    { map: "florida", a: "Jacksonville", b: "Miami", miles: 100, opts: { words: "1 block = 100 miles", wordBlock: true }, prompt: "This map uses a <b>word scale</b>: 1 block = 100 miles. Lay blocks from <b>Jacksonville</b> to <b>Miami</b>.", q: "About how far is it from Jacksonville to Miami?", choices: ["About 300 miles", "About 30 miles", "About 3,000 miles"], ans: 0 },
    { map: "tampabay", a: "Tampa", b: "Clearwater", miles: 5, opts: { bar: 5 }, prompt: "This map is zoomed in. Now one bar is only <b>5 miles</b>! Lay blocks from <b>Tampa</b> to <b>Clearwater</b>.", q: "About how far is it from Tampa to Clearwater?", choices: ["About 20 miles", "About 2 miles", "About 200 miles"], ans: 0 }
  ];
  function scale(host, step, api, r0) {
    var total = SCALE_ROUNDS.length;
    function run(r) {
      var R = SCALE_ROUNDS[r], M = MAPS[R.map], ui = shell(host, total, r);
      var opts = { hl: [R.a, R.b] }; for (var k in R.opts) opts[k] = R.opts[k];
      ui.body.innerHTML = '<p class="prompt">' + R.prompt + '</p><div class="map-wrap">' + MAPSVG.scalemap(R.map, opts) + '</div>' +
        '<div class="scale-ctl"><button class="btn primary lay" type="button">📏 Lay a block</button><button class="btn ghost undo" type="button" disabled>↶ Undo</button><span class="count" aria-live="polite">0 blocks</span></div><div class="qh"></div>';
      var svg = $("svg", ui.body), ruler = $(".ruler", svg);
      var A = M.cities[R.a], B = M.cities[R.b], dx = B[0] - A[0], dy = B[1] - A[1], L = Math.sqrt(dx * dx + dy * dy), ux = dx / L, uy = dy / L;
      var blk = R.miles * M.pxPerMile, need = Math.round(L / blk), n = 0, ang = Math.atan2(dy, dx) * 180 / Math.PI;
      if (R.opts.wordBlock) {
        var g0 = svgEl("g", { transform: "translate(" + 470 + "," + (M.vb[1] - 58) + ")" }, svg);
        svgEl("rect", { x: 0, y: -14, width: blk, height: 22, fill: "#ffb703", stroke: "#2b2118", "stroke-width": 3 }, g0);
        var tx = svgEl("text", { x: blk + 12, y: 6, "font-size": 24, "font-weight": 800, fill: "#2b2118", "paint-order": "stroke", stroke: "#fff8e6", "stroke-width": 6 }, g0); tx.textContent = "= 1 block";
      }
      svgEl("line", { x1: A[0], y1: A[1], x2: B[0], y2: B[1], stroke: "#c0392b", "stroke-width": 4, "stroke-dasharray": "10 8", opacity: .8 }, ruler);
      var cnt = $(".count", ui.body), lay = $(".lay", ui.body), undo = $(".undo", ui.body);
      function draw() {
        while (ruler.childNodes.length > 1) ruler.removeChild(ruler.lastChild);
        for (var i = 0; i < n; i++) {
          var x = A[0] + ux * blk * i, y = A[1] + uy * blk * i;
          var g = svgEl("g", { transform: "translate(" + x + "," + y + ") rotate(" + ang + ")" }, ruler);
          svgEl("rect", { x: 0, y: -9, width: blk, height: 18, fill: i % 2 ? "#fff8e6" : "#ffb703", stroke: "#2b2118", "stroke-width": 3, "class": "blk" }, g);
          var t = svgEl("text", { x: blk / 2, y: -16, "font-size": R.map === "tampabay" ? 26 : 22, "text-anchor": "middle", "font-weight": 900, fill: "#2b2118", "paint-order": "stroke", stroke: "#fff8e6", "stroke-width": 6 }, g);
          t.textContent = String(i + 1);
        }
        cnt.innerHTML = "<b>" + n + "</b> block" + (n === 1 ? "" : "s") + " × " + R.miles + " miles";
        undo.disabled = n === 0 || n >= need && !!$(".qh .pp-opts", ui.body);
        lay.disabled = n >= need;
      }
      lay.onclick = function () {
        if (n >= need) return;
        n++; api.sfx("stamp"); draw();
        if (n >= need) {
          lay.textContent = "✔ You reached " + R.b + "!"; undo.disabled = true;
          api.choice($(".qh", ui.body), { id: step.id + ".r" + (r + 1), bench: step.bench, prompt: R.q + " <small>(" + n + " blocks × " + R.miles + " miles)</small>", seed: "sc" + r,
            choices: R.choices.map(function (c, i) { return { label: c, correct: i === R.ans, fb: i === R.ans ? "Yes! " + n + " blocks × " + R.miles + " miles = about " + (n * R.miles) + " miles." : "Count the blocks, then add " + R.miles + " miles for each one." }; }),
            hint: "Add " + R.miles + " for each block: " + Array(n + 1).join(R.miles + " + ").replace(/ \+ $/, "") + "." },
            function () { nextBtn(ui, r + 1 < total ? "Next map ▶" : "Finish ▶", advance(api, total, r, run, "You can measure distance with a map scale!")); });
          api.reread();
        }
      };
      undo.onclick = function () { if (n > 0 && n < need) { n--; draw(); } };
      draw();
    }
    run(r0 || 0);
  }

  /* ======================= Source Sort ======================= */
  function sources(host, step, api, r0) {
    host.innerHTML = '<figure class="art"><img src="' + ART.sourcedesk.src + '" alt="' + esc(ART.sourcedesk.alt) + '"></figure>' +
      '<p class="prompt">Help Sam sort the source desk. Was each source made by someone <b>who was there</b> (primary) or made <b>later</b> (secondary)?</p><div class="sorter"></div><div class="fb"></div>';
    var cards = [
      { id: "letter", icon: "✉️", text: "A letter a girl wrote to her grandma in 1910 about her new town", ans: "primary", why: "The girl was there and wrote it at the time.", hint: "Who wrote it, and when?" },
      { id: "photo", icon: "📷", text: "A photo taken on the day a new bridge opened", ans: "primary", why: "The photographer was there that day.", hint: "Was the camera there when it happened?" },
      { id: "ency", icon: "📕", text: "An encyclopedia article about Florida's history", ans: "secondary", why: "The writers were not there. They used other sources.", hint: "Encyclopedias are written later." },
      { id: "diary", icon: "📔", text: "A sailor's diary from his trip to Tampa Bay", ans: "primary", why: "The sailor wrote about his own trip.", hint: "Who wrote the diary?" },
      { id: "textbook", icon: "📘", text: "A textbook written this year about Florida long ago", ans: "secondary", why: "It was written long after, by people who were not there.", hint: "Was the writer there long ago?" },
      { id: "postcard", icon: "🏞️", text: "A postcard mailed from Tampa in 1902", ans: "primary", why: "It was made and mailed at the time.", hint: "When was it made?" },
      { id: "web", icon: "💻", text: "A website article written today about old maps", ans: "secondary", why: "It was written today about things from long ago.", hint: "When was it written?" }
    ];
    sorter($(".sorter", host), cards, [{ id: "primary", label: "Primary source", icon: "🖐️" }, { id: "secondary", label: "Secondary source", icon: "📚" }], api, step.id, function () {
      $(".sorter", host).innerHTML = '<p class="sort-done">⭐ Every source is sorted!</p>'; api.done("Primary = made by someone who was there. Secondary = made later.");
    });
  }

  /* ======================= Digital Archive ======================= */
  var ARC_TASKS = [
    { prompt: "Search for the <b>postcard</b>. Open it. What year is it from?", choices: ["1902", "1837", "2007"], ans: 0, why: "The record says the postcard is from 1902.", hint: "Tap the postcard result and read the Date line.", search: "postcard" },
    { prompt: "Find the picture from <b>1898</b>. Who made it?", choices: ["A newspaper, The Times", "A photographer in 2007", "The Postcard Patrol team"], ans: 0, why: "The Made by line says The Times newspaper.", hint: "Search 1898, open it, and read the Made by line.", search: "1898" },
    { prompt: "The 1898 newspaper picture was made at the time. What kind of source is it?", choices: ["A primary source", "A secondary source"], ans: 0, why: "It was made in 1898, when it happened, so it is a primary source.", hint: "Was it made by someone who was there at the time?" },
    { prompt: "Find the <b>article</b> written this year about Tampa. What kind of source is it?", choices: ["A secondary source", "A primary source"], ans: 0, why: "It was written long after, by people who were not there.", hint: "Search article and read who made it and when.", search: "article" },
    { prompt: "Which library keeps the <b>1837</b> print of Tampa Bay?", choices: ["The Library of Congress", "The Newberry Library", "This game"], ans: 0, why: "The Kept by line says the Library of Congress.", hint: "Search 1837, open it, and read the Kept by line.", search: "1837" },
    { research: true, open: ["arc_print", "arc_photo"], openQ: ["1837", "2007"], bench: ["ELA.3.C.4.1", "SS.3.A.1.2"], search: "1837",
      tip: "Good researchers use <b>more than one source</b> and write down which source each fact came from.",
      prompt: "<b>Research question:</b> How did Tampa look in 1837 and in 2007? Open <b>both</b> the 1837 print and the 2007 photo. Your notes will fill in. Then pick the best way to <b>organize</b> them.",
      choices: ["In 1837, a picture showed soldiers, tents, and log buildings at Tampa Bay. A 2007 photo shows tall buildings downtown.", "A 2007 photo shows tall buildings downtown.", "In 1837, a picture showed soldiers, tents, and log buildings at Tampa Bay."], ans: 0,
      why: "This sentence uses facts from both sources and tells which source each fact came from.", hint: "Which choice has a fact from the 1837 print AND a fact from the 2007 photo?" }
  ];
  function archive(host, step, api, r0) {
    var total = ARC_TASKS.length;
    function run(r) {
      var R = ARC_TASKS[r], ui = shell(host, total, r, "Task");
      ui.body.innerHTML = '<div class="task-card"><b>🔎 ' + (R.research ? "Research step" : "Task") + ':</b> ' + (R.tip ? '<span class="ra-read">💡 ' + R.tip + '</span> ' : "") + '<span class="ra-read">' + R.prompt + '</span></div>' +
        '<div class="browser"><div class="br-bar"><span class="br-dots"><i></i><i></i><i></i></span><span class="br-url">archive.example · Practice Library</span></div>' +
        '<form class="br-search" autocomplete="off"><label class="sr-only" for="arc-q">Search the archive</label><input id="arc-q" type="search" placeholder="Search: try postcard, 1898, Tampa" autocomplete="off"><button class="btn sm primary" type="submit">Search</button></form>' +
        '<div class="br-chips">' + ["postcard", "1898", "1837", "2007", "article", "Tampa"].map(function (c) { return '<button class="chip-btn sm" type="button" data-q="' + c + '">' + c + '</button>'; }).join("") + '</div>' +
        '<div class="br-results"></div><div class="br-detail" hidden></div></div>' + (R.research ? '<div class="br-notes" aria-live="polite"><b>📝 My research notes</b><ul></ul><p class="small br-notes-empty">Open a record to add a note.</p></div>' : "") + '<div class="qh"></div>';
      var res = $(".br-results", ui.body), det = $(".br-detail", ui.body), inp = $("#arc-q", ui.body), opened = false, seen = {};
      function thumb(a) { return a.img ? '<img src="' + a.img + '" alt="">' : '<span class="br-doc" aria-hidden="true">📰</span>'; }
      function search(q) {
        q = String(q || "").toLowerCase().trim(); inp.value = q;
        var toks = q.split(/\s+/).filter(Boolean);
        var hits = ARCHIVE.filter(function (a) { var hay = (a.keys + " " + a.title + " " + a.date + " " + a.kind).toLowerCase(); return toks.every(function (t) { return hay.indexOf(t) >= 0; }); });
        det.hidden = true;
        res.innerHTML = '<p class="small br-count">' + hits.length + ' result' + (hits.length === 1 ? "" : "s") + (q ? ' for “' + esc(q) + '”' : "") + '</p>' + (hits.length ? hits.map(function (a) {
          return '<button class="br-item" type="button" data-id="' + a.id + '">' + thumb(a) + '<span><b>' + esc(a.title) + '</b><small>' + esc(a.kind) + ' · ' + esc(a.date) + '</small></span></button>';
        }).join("") : '<p class="small">No results. Try a shorter word, like <b>Tampa</b>.</p>');
        $$(".br-item", res).forEach(function (b) { b.onclick = function () { api.sfx("tap"); open(b.getAttribute("data-id")); }; });
      }
      function open(id) {
        var a = ARCHIVE.filter(function (x) { return x.id === id; })[0];
        det.hidden = false;
        det.innerHTML = '<button class="btn link br-back" type="button">← Results</button><div class="br-rec">' + (a.img ? '<img src="' + a.img + '" alt="' + esc(a.desc) + '">' : '<div class="br-doc big" aria-hidden="true">📰</div>') +
          '<dl><dt>Title</dt><dd>' + esc(a.title) + '</dd><dt>Kind</dt><dd>' + esc(a.kind) + '</dd><dt>Date</dt><dd>' + esc(a.date) + '</dd><dt>Made by</dt><dd>' + esc(a.madeBy) + '</dd><dt>Kept by</dt><dd>' + esc(a.keeps) + '</dd></dl><p class="br-desc">' + esc(a.desc) + '</p></div>';
        $(".br-back", det).onclick = function () { det.hidden = true; };
        det.scrollIntoView && det.scrollIntoView({ block: "nearest", behavior: "smooth" });
        if (R.research) {
          if (!seen[id]) {
            seen[id] = true;
            var li = document.createElement("li"); li.innerHTML = "<b>" + esc(a.date) + "</b>: " + esc(a.desc) + " <small>(Source: " + esc(a.title) + ", " + esc(a.keeps) + ")</small>";
            $(".br-notes ul", ui.body).appendChild(li); var em = $(".br-notes-empty", ui.body); if (em) em.remove(); api.sfx("pickup");
          }
          if (!opened && R.open.every(function (x) { return seen[x]; })) { opened = true; ask(); }
          return;
        }
        if (!opened) { opened = true; ask(); }
      }
      function ask() {
        api.choice($(".qh", ui.body), { id: step.id + ".t" + (r + 1), bench: R.bench || step.bench, prompt: R.prompt.replace(/^Search for the |^Find the /, function (m) { return m; }), seed: "ar" + r,
          choices: R.choices.map(function (c, i) { return { label: c, correct: i === R.ans, fb: i === R.ans ? "Yes! " + R.why : "Check the record again. " + R.hint }; }), hint: R.hint },
          function () { nextBtn(ui, r + 1 < total ? "Next task ▶" : "Finish ▶", advance(api, total, r, run, "You used technology to gather facts from sources, just like a historian!")); });
        api.reread();
      }
      $(".br-search", ui.body).onsubmit = function (e) { e.preventDefault(); search(inp.value); };
      $$(".br-chips .chip-btn", ui.body).forEach(function (c) { c.onclick = function () { api.sfx("tap"); search(c.getAttribute("data-q")); }; });
      search("");
      if (!R.search && !R.research) ask();
    }
    run(r0 || 0);
  }

  /* ======================= Word Match ======================= */
  var WORD_ROUNDS = [
    [["map key", "tells what the symbols on a map mean"], ["compass rose", "shows directions on a map"], ["scale", "helps you measure distance on a map"], ["distortion", "stretching that happens when round Earth is shown flat"]],
    [["continent", "a very large area of land"], ["region", "an area where places share something in common"], ["primary source", "made by someone who was there at the time"], ["secondary source", "made later by someone who was not there"]]
  ];
  function words(host, step, api, r0) {
    var total = WORD_ROUNDS.length;
    function run(r) {
      var pairs = WORD_ROUNDS[r], ui = shell(host, total, r);
      var defs = api.shuffle(pairs.map(function (p, i) { return i; }), "wd" + r);
      ui.body.innerHTML = '<p class="prompt">Tap a <b>word</b>, then tap what it means.</p><div class="match"><div class="m-col">' +
        pairs.map(function (p, i) { return '<button class="m-word" type="button" data-i="' + i + '">' + esc(p[0]) + '</button>'; }).join("") + '</div><div class="m-col">' +
        defs.map(function (i) { return '<button class="m-def" type="button" data-i="' + i + '">' + esc(pairs[i][1]) + '</button>'; }).join("") + '</div></div>';
      var sel = null, miss = {}, left = pairs.length;
      $$(".m-word", ui.body).forEach(function (w) {
        w.onclick = function () { if (w.classList.contains("ok")) return; api.sfx("tap"); sel = +w.getAttribute("data-i"); $$(".m-word", ui.body).forEach(function (x) { x.classList.toggle("sel", x === w); }); say(ui.fb, "", "What does <b>" + esc(pairs[sel][0]) + "</b> mean? Tap it."); };
      });
      $$(".m-def", ui.body).forEach(function (d) {
        d.onclick = function () {
          if (d.classList.contains("ok")) return;
          if (sel === null) { say(ui.fb, "try", "First tap a word on the left."); return; }
          var i = +d.getAttribute("data-i");
          if (i === sel) {
            api.sfx("correct"); d.classList.add("ok"); var w = $('.m-word[data-i="' + sel + '"]', ui.body); w.classList.add("ok"); w.classList.remove("sel");
            say(ui.fb, "good", "⭐ <b>" + esc(pairs[sel][0]) + "</b>: " + esc(pairs[sel][1]) + ".");
            api.record({ id: step.id + "." + pairs[sel][0].replace(/\s+/g, "_"), prompt: "Match the word: " + pairs[sel][0], tries: (miss[sel] || 0) + 1, hints: 0, firstTry: !miss[sel], correct: true, shown: false });
            sel = null; left--;
            if (!left) nextBtn(ui, r + 1 < total ? "More words ▶" : "Finish ▶", advance(api, total, r, run, "You know your detective words!"));
          } else {
            api.sfx("wrong"); miss[sel] = (miss[sel] || 0) + 1; d.classList.add("shake"); setTimeout(function () { d.classList.remove("shake"); }, 500);
            say(ui.fb, "try", "🤔 That meaning goes with a different word. Try another one for <b>" + esc(pairs[sel][0]) + "</b>!");
          }
        };
      });
    }
    run(r0 || 0);
  }

  /* ======================= Time Order (chronology) ======================= */
  var TIMELINE_ORDER = ["arc_print", "arc_news", "arc_photo"];
  var TL_TEXT = { arc_print: "A hand-colored picture of soldiers and tents at Tampa Bay", arc_news: "A newspaper picture of the steamer Florida leaving Port Tampa", arc_photo: "A color photo of tall buildings in downtown Tampa" };
  var TL_YEAR = { arc_print: "1837", arc_news: "1898", arc_photo: "2007" };
  function timeline(host, step, api) {
    var cards = api.shuffle(TIMELINE_ORDER, "tl"), next = 0, misses = 0, posMiss = 0, hints = 0, shownUsed = false, tries = 0;
    host.innerHTML = '<p class="tip-box ra-read">💡 <b>Reading tip:</b> <b>Chronology</b> tells events in the order they happened. The root <b>chron</b> means “time.”</p>' +
      '<p class="prompt">Tap the three sources in <b>time order</b>, from the <b>oldest</b> to the <b>newest</b>.</p>' +
      '<div class="tl-slots" aria-live="polite">' + [1, 2, 3].map(function (n) { return '<div class="tl-slot" data-n="' + n + '"><span>' + (n === 1 ? "Oldest" : n === 3 ? "Newest" : "Next") + '</span></div>'; }).join("") + '</div>' +
      '<div class="tl-cards">' + cards.map(function (id) {
        var a = ARCHIVE.filter(function (x) { return x.id === id; })[0];
        return '<button class="tl-card choice" type="button" data-id="' + id + '"><img src="' + a.img + '" alt=""><span class="tl-year">' + TL_YEAR[id] + '</span><span class="tl-txt">' + esc(TL_TEXT[id]) + '</span></button>';
      }).join("") + '</div><div class="fb" aria-live="polite"></div><div class="q-tools"></div>';
    var fb = $(".fb", host), tools = $(".q-tools", host);
    function place(id, shown) {
      var b = $('.tl-card[data-id="' + id + '"]', host), slot = $('.tl-slot[data-n="' + (next + 1) + '"]', host);
      b.disabled = true; b.classList.add("placed"); slot.classList.add("filled"); slot.innerHTML = '<b>' + (next + 1) + '</b> ' + TL_YEAR[id] + '<small>' + esc(TL_TEXT[id]) + '</small>';
      next++; posMiss = 0; tools.innerHTML = "";
      if (next === 3) {
        say(fb, "good", "⭐ " + (shown ? "👀 " : "") + "1837, then 1898, then 2007. That is chronological order: oldest to newest.");
        api.record({ id: step.id, bench: ["ELA.3.R.2.1"], prompt: "Put three sources in chronological order", tries: tries, hints: hints, firstTry: misses === 0 && !shownUsed, correct: !shownUsed, shown: shownUsed });
        api.done("You can put sources in time order!");
      } else say(fb, "good", "⭐ Yes! Now pick the next oldest one.");
    }
    $$(".tl-card", host).forEach(function (b) {
      b.onclick = function () {
        var id = b.getAttribute("data-id"); tries++;
        if (id === TIMELINE_ORDER[next]) { api.sfx("correct"); place(id, false); return; }
        api.sfx("wrong"); misses++; posMiss++; b.classList.add("wrong"); setTimeout(function () { b.classList.remove("wrong"); }, 600);
        say(fb, "try", "🤔 Not that one yet. 💡 Look at the year on each card. Which year is the smallest (oldest) that is left?"); hints++;
        if (posMiss >= 2 && !$(".show-btn", tools)) {
          tools.innerHTML = '<button class="btn ghost sm show-btn" type="button">👀 Show me</button>';
          $(".show-btn", tools).onclick = function () { shownUsed = true; api.sfx("pop"); place(TIMELINE_ORDER[next], true); };
        }
      };
    });
  }

  /* ======================= Write Back to Pip ======================= */
  var WRITE_WORDS = ["primary source", "secondary source", "historian", "technology", "archive", "library", "scale", "region", "continent", "compass", "globe", "distortion", "symbol", "legend", "map key", "distance", "grid", "caption", "central idea", "summary"];
  var WRITE_STARTERS = ["A primary source is ", "A historian can learn about the past by ", "A secondary source is ", "I can use technology to "];
  function writeCheck(text) {
    var t = String(text || "").toLowerCase(), found = WRITE_WORDS.filter(function (w) { return t.indexOf(w) >= 0; });
    var sentences = (String(text || "").match(/[^.!?]+[.!?]+/g) || []).filter(function (x) { return x.trim().split(/\s+/).length >= 3; }).length;
    return { words: found, sentences: sentences, ok: found.length >= 2 && sentences >= 2 };
  }
  function write(host, step, api) {
    var tries = 0;
    host.innerHTML = '<div class="speaker small-speaker"><img class="portrait" src="assets/img/chars/pip_happy.webp" alt="Pip"><p class="bubble ra-read">Thanks for finding my postcards! Write me a postcard: how does a detective learn about the past?</p></div>' +
      '<p class="prompt">Write <b>2 or 3 sentences</b>. Use at least <b>two</b> words you learned, like <i>primary source</i>, <i>secondary source</i>, <i>historian</i>, <i>technology</i>, or <i>distance</i>.</p>' +
      '<div class="chips starters" aria-label="Sentence starters">' + WRITE_STARTERS.map(function (x) { return '<button class="chip-btn sm" type="button" data-s="' + esc(x) + '">' + esc(x.trim()) + '…</button>'; }).join("") + '</div>' +
      '<div class="write-card"><label for="wr-text">Dear Pip,</label><textarea id="wr-text" rows="5" maxlength="400" placeholder="Type your postcard here" autocapitalize="sentences"></textarea><div class="wr-meta"><span id="wr-words">Words used: 0 of 2</span><span id="wr-sent">Sentences: 0</span></div><p class="wr-sign">From, ' + esc(api.name) + '</p></div>' +
      '<div class="fb" aria-live="polite"></div><div class="q-tools"><button class="btn primary" id="wr-send" type="button">✉ Send postcard</button></div>';
    var ta = $("#wr-text", host), fb = $(".fb", host), send = $("#wr-send", host);
    function meter() { var c = writeCheck(ta.value); $("#wr-words", host).textContent = "Words used: " + Math.min(c.words.length, 2) + " of 2"; $("#wr-sent", host).textContent = "Sentences: " + c.sentences; return c; }
    ta.oninput = meter;
    $$(".starters .chip-btn", host).forEach(function (b) { b.onclick = function () { api.sfx("tap"); ta.value += (ta.value && !/\s$/.test(ta.value) ? " " : "") + b.getAttribute("data-s"); ta.focus(); meter(); }; });
    send.onclick = function () {
      var c = meter(); tries++;
      if (!ta.value.trim()) { say(fb, "try", "🤔 Type a few words first. Try a sentence starter!"); return; }
      if (!c.ok && tries === 1) {
        api.sfx("hint");
        say(fb, "try", "🤔 Nice start! " + (c.sentences < 2 ? "Try to write 2 or 3 full sentences. " : "") + (c.words.length < 2 ? "💡 Use at least two words from the Word Bank, like <i>primary source</i> or <i>historian</i>. " : "") + "Change your postcard, or tap Send again to send it as it is.");
        return;
      }
      api.sfx("badge"); ta.disabled = true; send.disabled = true; $$(".starters .chip-btn", host).forEach(function (b) { b.disabled = true; });
      say(fb, "good", "⭐ Postcard sent! " + (c.words.length ? "Words you used: <b>" + c.words.map(esc).join(", ") + "</b>." : "Next time, try using words from the Word Bank.") + " Your teacher can read it in the Teacher view.");
      api.record({ id: step.id, bench: step.bench, prompt: "Write a postcard to Pip using at least two vocabulary words", tries: tries, hints: tries > 1 ? 1 : 0, firstTry: c.ok && tries === 1, correct: c.ok, shown: false, sample: ta.value.trim() });
      api.done("Your postcard is in Pip's mailbag!");
    };
  }

  function keyText(step) {
    switch (step.game) {
      case "compass": return COMPASS_ROUNDS.map(function (r) { return PLACE[r[0]].replace("the ", "") + " → " + PLACE[r[1]].replace("the ", "") + ": " + DIRNAME[r[2]]; }).join("; ");
      case "grid": return "A3 market; lighthouse D3; boat dock C4; postcard D1; school A2";
      case "label": return LABEL_SETS[step.map].map(function (s) { return s.targets.map(function (t) { return N[t]; }).join(", "); }).join(" | ");
      case "globe": return "Flat map: Greenland and Africa look the same size; globe: Africa is bigger. Globe: round, true shapes and sizes. Flat map: easy to fold, whole world at once, stretched near the poles";
      case "types": return "Mountain and river: physical; borders and capital: political; how high: elevation; where people live: population; highest color: dark brown; most people: around Pelican City";
      case "scale": return "Tampa–Miami about 200 miles (4 × 50); Jacksonville–Miami about 300 miles (3 × 100); Tampa–Clearwater about 20 miles (4 × 5)";
      case "sources": return "Primary: letter 1910, bridge photo, sailor's diary, 1902 postcard. Secondary: encyclopedia, this year's textbook, today's website article";
      case "archive": return "1902; The Times newspaper; primary; secondary; Library of Congress";
      case "timeline": return "1837 print, then 1898 newspaper picture, then 2007 photo (oldest to newest)";
      case "write": return "Open writing: a postcard to Pip with 2+ sentences and 2+ vocabulary words (" + WRITE_WORDS.slice(0, 6).join(", ") + ", …). Teacher reviews; not auto-scored.";
      case "words": return WORD_ROUNDS.map(function (r) { return r.map(function (p) { return p[0] + " = " + p[1]; }).join("; "); }).join("; ");
    }
    return "";
  }

  return { compass: compass, grid: grid, label: label, globe: globe, types: types, scale: scale, sources: sources, archive: archive, words: words, timeline: timeline, write: write, writeCheck: writeCheck, keyText: keyText,
    _data: { COMPASS_ROUNDS: COMPASS_ROUNDS, GRID_ROUNDS: GRID_ROUNDS, LABEL_SETS: LABEL_SETS, TYPE_TASKS: TYPE_TASKS, SCALE_ROUNDS: SCALE_ROUNDS, ARC_TASKS: ARC_TASKS, WORD_ROUNDS: WORD_ROUNDS, TIMELINE_ORDER: TIMELINE_ORDER, WRITE_WORDS: WRITE_WORDS } };
})();
