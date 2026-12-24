/* Postcard Patrol — Chapter 2 mini-games and Southeast art helpers.
   Same rules as Chapter 1: teach first, never end in failure (hint, then "Show me"), and record every round for the Teacher view. */
(function () {
  "use strict";
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  var NS = "http://www.w3.org/2000/svg";
  function svgEl(tag, attrs, parent) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }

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
  function advance(api, total, r, run, doneMsg) {
    return function () { if (r + 1 < total) { api.setRound(r + 1); run(r + 1); api.reread(); } else api.done(doneMsg); };
  }
  function mapHtml(map, opts, hits) {
    var o = {}; for (var k in (opts || {})) o[k] = opts[k];
    o.hits = hits; o.cls = "labelmap ch2map";
    if (map === "ne" && MAPSVG.ne) return MAPSVG.ne(o);
    return map === "fl2" ? MAPSVG.fl2(o) : MAPSVG.se(o);
  }
  function namesFor(R) { var n = {}; for (var k in MAPSVG.C2NAMES) n[k] = MAPSVG.C2NAMES[k]; if (MAPSVG.C3NAMES) for (var q in MAPSVG.C3NAMES) n[q] = MAPSVG.C3NAMES[q]; for (var j in (R.names || {})) n[j] = R.names[j]; return n; }
  function posFor(map, t, names) {
    if (map === "ne") {
      var E = MAPS.ne;
      if (E.labels[t]) return E.labels[t];
      if (t === "HUD") return [E.pts.HUD[0] + 62, E.pts.HUD[1] + 8];
      if (t === "APP") return [E.pts.APP[0] - 20, E.pts.APP[1] + 58];
      if (E.pts[t]) return [E.pts[t][0], E.pts[t][1] - 30];
    }
    if (map === "se") {
      var M = MAPS.se;
      if (M.labels[t]) return M.labels[t];
      if (t === "MISS") return [M.pts.MISSL[0] - 10, M.pts.MISSL[1] - 30];
      if (t === "APP") return [M.pts.APP[0] + 10, M.pts.APP[1] + 50];
      if (M.pts[t]) return [M.pts[t][0], M.pts[t][1] + (t === "EVER" ? 40 : -34)];
    } else {
      var F = MAPS.fl2;
      if (F.cities[t]) return [F.cities[t][0], F.cities[t][1] - 22];
      if (t === "GULF") return F.pts.GULF;
      if (t === "ATL") return [F.pts.ATL[0] + 10, F.pts.ATL[1] - 30];
      if (t === "STJ") return [F.pts.STJ[0] - 60, F.pts.STJ[1] + 10];
      if (t === "KEYS") return [F.pts.KEYS[0] - 60, F.pts.KEYS[1] - 40];
      if (F.pts[t]) return [F.pts[t][0], F.pts[t][1] - 34];
    }
    return [100, 100];
  }

  /* ======================= Label It (Southeast states, features, waters) ======================= */
  function label2(host, step, api, r0) {
    var rounds = step.rounds, total = rounds.length;
    function run(r) {
      var R = rounds[r], ui = shell(host, total, r, "Part"), N = namesFor(R), esc = api.esc;
      ui.body.innerHTML = '<p class="prompt">Label the <b>' + R.what + '</b>. Tap a name card, then tap the right place on the map.</p>' +
        '<div class="map-wrap">' + mapHtml(R.map, R.opts, R.targets) + '</div><div class="chips" role="group" aria-label="Name cards">' +
        api.shuffle(R.targets, step.id + r).map(function (t) { return '<button class="chip-btn lbl-chip" type="button" data-t="' + t + '">' + esc(N[t]) + '</button>'; }).join("") + '</div>';
      var S = { sel: null, miss: {}, hints: {}, left: R.targets.length }, svg = $("svg", ui.body), placed = $(".placed", svg);
      function select(t) {
        S.sel = t; $$(".lbl-chip", ui.body).forEach(function (c) { c.classList.toggle("sel", c.getAttribute("data-t") === t); });
        say(ui.fb, "", "Now tap where <b>" + esc(N[t]) + "</b> is on the map.");
      }
      $$(".lbl-chip", ui.body).forEach(function (c) { c.onclick = function () { api.sfx("tap"); select(c.getAttribute("data-t")); }; });
      function place(t, shown) {
        var p = posFor(R.map, t), fs = MAPS.se.labels[t] && (t === "DE" || t === "MD") ? 18 : 24;
        var tx = svgEl("text", { x: p[0], y: p[1], "font-size": fs, "text-anchor": "middle", "dominant-baseline": "middle", "class": "placed-lbl" + (shown ? " shown" : ""), "paint-order": "stroke", stroke: "#fff8e6", "stroke-width": fs / 3.2, fill: "#2b2118", "font-weight": 900 }, placed);
        tx.textContent = N[t];
        $$('[data-target="' + t + '"]', svg).forEach(function (el) { el.classList.add("done-t"); el.classList.remove("pulse-t"); });
        var chip = $('.lbl-chip[data-t="' + t + '"]', ui.body); if (chip) chip.remove();
        var miss = S.miss[t] || 0;
        api.record({ id: step.id + "." + t, prompt: "Label " + N[t] + " on the map", tries: miss + 1, hints: S.hints[t] || 0, firstTry: miss === 0 && !shown, correct: !shown, shown: !!shown });
        S.sel = null; S.left--; ui.tools.innerHTML = "";
        if (S.left === 0) {
          say(ui.fb, "good", "⭐ All the " + R.what + " are labeled. Great map work!");
          nextBtn(ui, r + 1 < total ? "Next map ▶" : "Finish ▶", advance(api, total, r, run, "Every label is in the right place!"));
        } else { var nx = $(".lbl-chip", ui.body); if (nx) select(nx.getAttribute("data-t")); }
      }
      function hintFor(t) { return (R.hint && R.hint[t]) || "Look carefully at the map."; }
      function check(t) {
        if (S.miss[t] === 2) { S.hints[t] = 1; $$('[data-target="' + t + '"]', svg).forEach(function (el) { el.classList.add("pulse-t"); }); say(ui.fb, "try", "💡 Look for the glowing place. " + hintFor(t)); }
        if (S.miss[t] >= 2 && !$(".show-btn", ui.tools)) {
          ui.tools.innerHTML = '<button class="btn ghost sm show-btn" type="button">👀 Show me</button>';
          $(".show-btn", ui.tools).onclick = function () { if (S.sel === t) { api.sfx("pop"); say(ui.fb, "good", "👀 Here is <b>" + esc(N[t]) + "</b>. " + hintFor(t)); place(t, true); } };
        }
      }
      svg.addEventListener("click", function (e) {
        var el = e.target.closest ? e.target.closest("[data-target]") : null;
        if (!S.sel) { say(ui.fb, "try", "First tap a name card below the map."); return; }
        var t = S.sel;
        if (!el) { api.sfx("wrong"); S.miss[t] = (S.miss[t] || 0) + 1; say(ui.fb, "try", "🤔 Not there. 💡 " + hintFor(t)); check(t); return; }
        var got = el.getAttribute("data-target");
        if (got === t) { api.sfx("correct"); say(ui.fb, "good", "⭐ Yes! That's <b>" + esc(N[t]) + "</b>."); place(t, false); return; }
        if (el.classList.contains("done-t")) { say(ui.fb, "try", "That place already has its label. 💡 " + hintFor(t)); return; }
        api.sfx("wrong"); S.miss[t] = (S.miss[t] || 0) + 1;
        say(ui.fb, "try", "🤔 That's <b>" + esc(N[got] || got) + "</b>. 💡 " + hintFor(t)); check(t);
      });
      var first = $(".lbl-chip", ui.body); if (first) select(first.getAttribute("data-t"));
    }
    run(r0 || 0);
  }

  /* ======================= Place the Landmarks (pins) ======================= */
  function pinMark(x, y, n) {
    return '<g class="pin-mark" transform="translate(' + x + ',' + (y - 4) + ')"><path d="M0 0 C-12 -14 -14 -21 -14 -27 A14 14 0 1 1 14 -27 C14 -21 12 -14 0 0Z" fill="#1b9e5a" stroke="#fff8e6" stroke-width="3"/>' +
      '<text y="-22" font-size="15" font-weight="900" text-anchor="middle" fill="#fff">' + n + '</text></g>';
  }
  function pins(host, step, api, r0) {
    var rounds = step.rounds, total = rounds.length;
    function run(r) {
      var R = rounds[r], ui = shell(host, total, r, "Map"), esc = api.esc;
      var ids = R.pins.map(function (p) { return p.id; });
      ui.body.innerHTML = '<p class="prompt">Place each <b>landmark</b>. Tap a landmark card, then tap where it is on the map.</p>' +
        '<div class="map-wrap">' + mapHtml(R.map, R.opts, ids) + '</div><div class="chips pin-chips" role="group" aria-label="Landmark cards">' +
        api.shuffle(R.pins, step.id + r).map(function (p) { return '<button class="chip-btn lbl-chip pin-chip" type="button" data-t="' + p.id + '"><span aria-hidden="true">' + (p.kind === "natural" ? "🌿" : "🏛️") + '</span> ' + esc(p.name) + ' <small>' + p.kind + '</small></button>'; }).join("") + '</div>' +
        '<ol class="pin-list" aria-label="Landmarks placed"></ol>';
      var S = { sel: null, miss: {}, hints: {}, left: R.pins.length, n: 0 }, svg = $("svg", ui.body), placed = $(".placed", svg);
      var byId = {}; R.pins.forEach(function (p) { byId[p.id] = p; });
      function select(t) {
        S.sel = t; $$(".lbl-chip", ui.body).forEach(function (c) { c.classList.toggle("sel", c.getAttribute("data-t") === t); });
        say(ui.fb, "", "Now tap where <b>" + esc(byId[t].name) + "</b> is.");
      }
      $$(".lbl-chip", ui.body).forEach(function (c) { c.onclick = function () { api.sfx("tap"); select(c.getAttribute("data-t")); }; });
      function ptOf(t) { var P = R.map === "fl2" ? MAPS.fl2.pts : R.map === "ne" ? MAPS.ne.pts : MAPS.se.pts; return P[t]; }
      function place(t, shown) {
        var p = ptOf(t); S.n++;
        placed.insertAdjacentHTML("beforeend", pinMark(p[0], p[1], S.n));
        $$('[data-target="' + t + '"]', svg).forEach(function (el) { el.classList.remove("pulse-t"); });
        var chip = $('.lbl-chip[data-t="' + t + '"]', ui.body); if (chip) chip.remove();
        $(".pin-list", ui.body).insertAdjacentHTML("beforeend", '<li><b>' + S.n + '</b> ' + esc(byId[t].name) + ' <small>(' + byId[t].kind + ')</small></li>');
        var miss = S.miss[t] || 0;
        api.record({ id: step.id + "." + t, prompt: "Place the landmark: " + byId[t].name, tries: miss + 1, hints: S.hints[t] || 0, firstTry: miss === 0 && !shown, correct: !shown, shown: !!shown });
        S.sel = null; S.left--; ui.tools.innerHTML = "";
        if (S.left === 0) {
          say(ui.fb, "good", "⭐ Every landmark is on the map!");
          nextBtn(ui, "Finish ▶", advance(api, total, r, run, "You placed every landmark!"));
        } else { var nx = $(".lbl-chip", ui.body); if (nx) select(nx.getAttribute("data-t")); }
      }
      function hintFor(t) { return (R.hint && R.hint[t]) || "Look carefully at the map."; }
      function check(t) {
        if (S.miss[t] === 2) { S.hints[t] = 1; $$('[data-target="' + t + '"]', svg).forEach(function (el) { el.classList.add("pulse-t"); }); say(ui.fb, "try", "💡 Look for the glowing spot. " + hintFor(t)); }
        if (S.miss[t] >= 2 && !$(".show-btn", ui.tools)) {
          ui.tools.innerHTML = '<button class="btn ghost sm show-btn" type="button">👀 Show me</button>';
          $(".show-btn", ui.tools).onclick = function () { if (S.sel === t) { api.sfx("pop"); say(ui.fb, "good", "👀 Here is <b>" + esc(byId[t].name) + "</b>. " + hintFor(t)); place(t, true); } };
        }
      }
      svg.addEventListener("click", function (e) {
        var el = e.target.closest ? e.target.closest("[data-target]") : null;
        if (!S.sel) { if (S.left) say(ui.fb, "try", "First tap a landmark card below the map."); return; }
        var t = S.sel;
        if (el && el.getAttribute("data-target") === t) { api.sfx("correct"); say(ui.fb, "good", "⭐ Yes! That's <b>" + esc(byId[t].name) + "</b>."); place(t, false); return; }
        api.sfx("wrong"); S.miss[t] = (S.miss[t] || 0) + 1;
        var got = el && byId[el.getAttribute("data-target")];
        say(ui.fb, "try", "🤔 " + (got ? "That's where <b>" + esc(got.name) + "</b> goes. " : "Not there. ") + "💡 " + hintFor(t)); check(t);
      });
      var first = $(".lbl-chip", ui.body); if (first) select(first.getAttribute("data-t"));
    }
    run(r0 || 0);
  }

  /* ======================= Grid Hunt: Florida ======================= */
  function grid2(host, step, api, r0) {
    var rounds = step.rounds, total = rounds.length;
    var CITIES = ["Tallahassee", "Jacksonville", "Pensacola", "St. Augustine", "Orlando", "Tampa", "Miami", "Key West"];
    function run(r) {
      var R = rounds[r], ui = shell(host, total, r);
      ui.body.innerHTML = '<div class="qtop"></div><div class="map-wrap">' + MAPSVG.fl2({ grid: 1, cities: CITIES, capStar: 1, cls: "flgrid" }) + '</div><div class="qbot"></div>';
      var svg = $("svg", ui.body);
      var finish = function () { nextBtn(ui, r + 1 < total ? "Next clue ▶" : "Finish ▶", advance(api, total, r, run, "Grid master! Letter first, then number.")); };
      if (R.kind === "pick") {
        $$(".cell", svg).forEach(function (c) { c.style.pointerEvents = "none"; });
        api.choice($(".qbot", ui.body), { id: step.id + ".r" + (r + 1), bench: step.bench, prompt: R.prompt, seed: "fg" + r, hint: "Find the letter at the top and the number on the side.",
          choices: R.choices.map(function (c) { return { label: c, correct: c === R.ans, fb: c === R.ans ? "That's it!" : "Not quite. Check the letter at the top and the number on the side." }; }) }, finish);
        return;
      }
      $(".qtop", ui.body).innerHTML = '<p class="prompt">' + R.prompt + '</p>';
      var tries = 0, hints = 0, miss = 0, done = false;
      function hl(cell, cls) { var el = $('.cell[data-cell="' + cell + '"]', svg); if (el) el.classList.add(cls); }
      svg.addEventListener("click", function (e) {
        if (done) return;
        var el = e.target.closest ? e.target.closest(".cell") : null; if (!el) return;
        var cell = el.getAttribute("data-cell"); tries++;
        if (cell === R.cell) {
          done = true; api.sfx("correct"); hl(cell, "right");
          say(ui.fb, "good", "⭐ Yes! Box <b>" + cell + "</b>.");
          api.record({ id: step.id + ".r" + (r + 1), prompt: String(R.prompt).replace(/<[^>]+>/g, ""), tries: tries, hints: hints, firstTry: tries === 1, correct: true, shown: false });
          finish(); return;
        }
        api.sfx("wrong"); miss++; hl(cell, "wrong"); setTimeout(function () { el.classList.remove("wrong"); }, 700);
        say(ui.fb, "try", "🤔 That's box <b>" + cell + "</b>. 💡 Look at the letter at the top and the number on the side. ");
        if (miss >= 2) {
          hints++; hl(R.cell[0] + "1", "guide");
          say(ui.fb, "try", "💡 Find the column under letter <b>" + R.cell[0] + "</b> and the row next to number <b>" + R.cell[1] + "</b>.");
        }
        if (miss >= 3 && !$(".show-btn", ui.tools)) {
          ui.tools.innerHTML = '<button class="btn ghost sm show-btn" type="button">👀 Show me</button>';
          $(".show-btn", ui.tools).onclick = function () {
            if (done) return; done = true; api.sfx("pop"); hl(R.cell, "right");
            say(ui.fb, "good", "👀 Here is box <b>" + R.cell + "</b>. You'll get it next time!");
            api.record({ id: step.id + ".r" + (r + 1), prompt: String(R.prompt).replace(/<[^>]+>/g, ""), tries: tries, hints: hints, firstTry: false, correct: false, shown: true });
            ui.tools.innerHTML = ""; finish();
          };
        }
      });
    }
    run(r0 || 0);
  }

  /* ======================= Scale Ruler: Florida ======================= */
  function scale2(host, step, api, r0) {
    var rounds = step.rounds, total = rounds.length, M = MAPS.fl2;
    function run(r) {
      var R = rounds[r], ui = shell(host, total, r);
      ui.body.innerHTML = '<p class="prompt">' + R.prompt + '</p><div class="map-wrap">' + MAPSVG.fl2({ bar: R.miles, cities: [R.a, R.b], hl: [R.a, R.b], capStar: 1 }) + '</div>' +
        '<div class="scale-ctl"><button class="btn primary lay" type="button">📏 Lay a block</button><button class="btn ghost undo" type="button" disabled>↶ Undo</button><span class="count" aria-live="polite">0 blocks</span></div><div class="qh"></div>';
      var svg = $("svg", ui.body), ruler = $(".ruler", svg);
      var A = M.cities[R.a], B = M.cities[R.b], dx = B[0] - A[0], dy = B[1] - A[1], L = Math.sqrt(dx * dx + dy * dy), ux = dx / L, uy = dy / L;
      var blk = R.miles * M.pxPerMile, need = Math.round(L / blk), n = 0, ang = Math.atan2(dy, dx) * 180 / Math.PI;
      svgEl("line", { x1: A[0], y1: A[1], x2: B[0], y2: B[1], stroke: "#c0392b", "stroke-width": 4, "stroke-dasharray": "10 8", opacity: .8 }, ruler);
      var cnt = $(".count", ui.body), lay = $(".lay", ui.body), undo = $(".undo", ui.body);
      function draw() {
        while (ruler.childNodes.length > 1) ruler.removeChild(ruler.lastChild);
        for (var i = 0; i < n; i++) {
          var x = A[0] + ux * blk * i, y = A[1] + uy * blk * i;
          var g = svgEl("g", { transform: "translate(" + x + "," + y + ") rotate(" + ang + ")" }, ruler);
          svgEl("rect", { x: 0, y: -9, width: blk, height: 18, fill: i % 2 ? "#fff8e6" : "#ffb703", stroke: "#2b2118", "stroke-width": 3, "class": "blk" }, g);
          var t = svgEl("text", { x: blk / 2, y: -16, "font-size": 22, "text-anchor": "middle", "font-weight": 900, fill: "#2b2118", "paint-order": "stroke", stroke: "#fff8e6", "stroke-width": 6 }, g);
          t.textContent = String(i + 1);
        }
        cnt.innerHTML = "<b>" + n + "</b> block" + (n === 1 ? "" : "s") + " × " + R.miles + " miles";
        undo.disabled = n === 0 || (n >= need && !!$(".qh .pp-opts", ui.body));
        lay.disabled = n >= need;
      }
      lay.onclick = function () {
        if (n >= need) return;
        n++; api.sfx("stamp"); draw();
        if (n >= need) {
          lay.textContent = "✔ You reached " + R.b + "!"; undo.disabled = true;
          api.choice($(".qh", ui.body), { id: step.id + ".r" + (r + 1), bench: step.bench, prompt: R.q + " <small>(" + n + " blocks × " + R.miles + " miles)</small>", seed: "fs" + r,
            choices: R.choices.map(function (c, i) { return { label: c, correct: i === R.ans, fb: i === R.ans ? "Yes! " + n + " blocks × " + R.miles + " miles = about " + (n * R.miles) + " miles." : "Count the blocks, then count by " + R.miles + "s." }; }),
            hint: "Count by " + R.miles + "s, one for each block." },
            function () { nextBtn(ui, r + 1 < total ? "Next line ▶" : "Finish ▶", advance(api, total, r, run, "You can measure distance with a map scale!")); });
          api.reread();
        }
      };
      undo.onclick = function () { if (n > 0 && n < need) { n--; draw(); } };
      draw();
    }
    run(r0 || 0);
  }

  /* ======================= sorter (data comes from the step) ======================= */
  function sort2(host, step, api) {
    var cards = step.cards, bins = step.bins, i = 0;
    host.innerHTML = '<p class="prompt">Sort each card. Is it a <b>natural resource</b> from nature, or was it <b>made by people</b>?</p><div class="sortbox"></div>';
    var box = $(".sortbox", host);
    function show() {
      if (i >= cards.length) {
        box.innerHTML = '<p class="sort-done">⭐ Every card is sorted!</p>';
        api.done("You can tell natural resources from things people make!"); return;
      }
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
            say(fb, "good", (ok ? "⭐ " : "👀 It goes with <b>" + bins.filter(function (x) { return x.id === c.ans; })[0].label + "</b>. ") + c.why);
            api.record({ id: step.id + "." + c.id, prompt: "Sort: " + c.text, tries: tries, hints: tries > 1 ? 1 : 0, firstTry: tries === 1, correct: ok, shown: !ok });
            $(".sort-next", box).innerHTML = '<button class="btn primary next-card" type="button">' + (i + 1 < cards.length ? "Next card ▶" : "Done ▶") + '</button>';
            $(".next-card", box).onclick = function () { i++; show(); api.reread(); };
          } else {
            api.sfx("wrong"); b.classList.add("wrong"); b.disabled = true;
            say(fb, "try", "🤔 Not quite. 💡 " + c.hint + " <b>Try again!</b>");
          }
        };
      });
      api.reread();
    }
    show();
  }

  /* ======================= Match (Florida symbols) ======================= */
  function match2(host, step, api, r0) {
    var rounds = step.rounds, total = rounds.length;
    function run(r) {
      var pairs = rounds[r], ui = shell(host, total, r, "Set"), esc = api.esc;
      ui.body.innerHTML = '<p class="prompt">Tap a word on the left, then tap its match on the right.</p><div class="match"><div class="m-col m-left">' +
        pairs.map(function (p, i) { return '<button class="m-word choice" type="button" data-i="' + i + '">' + esc(p[0]) + '</button>'; }).join("") + '</div><div class="m-col m-right">' +
        api.shuffle(pairs.map(function (p, i) { return i; }), step.id + r).map(function (i) { return '<button class="m-def choice" type="button" data-i="' + i + '">' + esc(pairs[i][1]) + '</button>'; }).join("") + '</div></div>';
      var sel = null, left = pairs.length, miss = {}, tries = 0;
      $$(".m-word", ui.body).forEach(function (b) {
        b.onclick = function () { if (b.disabled) return; api.sfx("tap"); sel = +b.getAttribute("data-i"); $$(".m-word", ui.body).forEach(function (x) { x.classList.toggle("sel", x === b); }); say(ui.fb, "", "Now tap the match for <b>" + esc(pairs[sel][0]) + "</b>."); };
      });
      function win(i, shown) {
        var w = $('.m-word[data-i="' + i + '"]', ui.body), d = $('.m-def[data-i="' + i + '"]', ui.body);
        w.disabled = true; d.disabled = true; w.classList.add("right"); d.classList.add("right"); w.classList.remove("sel");
        api.record({ id: step.id + "." + i, prompt: "Match: " + pairs[i][0], tries: (miss[i] || 0) + 1, hints: miss[i] ? 1 : 0, firstTry: !miss[i] && !shown, correct: !shown, shown: !!shown });
        sel = null; left--;
        if (left === 0) { say(ui.fb, "good", "⭐ All matched!"); nextBtn(ui, "Finish ▶", advance(api, total, r, run, "You know Florida's symbols!")); }
        else say(ui.fb, "good", "⭐ " + (shown ? "👀 " : "") + "<b>" + esc(pairs[i][0]) + "</b> matches <b>" + esc(pairs[i][1]) + "</b>.");
      }
      $$(".m-def", ui.body).forEach(function (b) {
        b.onclick = function () {
          if (b.disabled) return;
          if (sel === null) { say(ui.fb, "try", "First tap a word on the left."); return; }
          tries++;
          var i = +b.getAttribute("data-i");
          if (i === sel) { api.sfx("correct"); win(i, false); return; }
          api.sfx("wrong"); miss[sel] = (miss[sel] || 0) + 1; b.classList.add("wrong"); setTimeout(function () { b.classList.remove("wrong"); }, 600);
          say(ui.fb, "try", "🤔 Not a match. 💡 Think about what <b>" + esc(pairs[sel][0]) + "</b> is. <b>Try again!</b>");
          if (miss[sel] >= 2 && !$(".show-btn", ui.tools)) {
            var s0 = sel;
            ui.tools.innerHTML = '<button class="btn ghost sm show-btn" type="button">👀 Show me</button>';
            $(".show-btn", ui.tools).onclick = function () { api.sfx("pop"); ui.tools.innerHTML = ""; win(s0, true); };
          }
        };
      });
    }
    run(r0 || 0);
  }

  /* ======================= Postcard Editor (grammar, punctuation, spelling) ======================= */
  function edit2(host, step, api, r0) {
    var rounds = step.rounds, total = rounds.length;
    function run(r) {
      var R = rounds[r], ui = shell(host, total, r, "Postcard");
      ui.body.innerHTML = '<div class="edit-card"><small>A postcard says:</small><p class="edit-text ra-read">“' + api.esc(R.text) + '”</p></div><div class="qh"></div>';
      api.choice($(".qh", ui.body), { id: step.id + ".r" + (r + 1), bench: step.bench, prompt: R.prompt, seed: "ed" + r, hint: "Check the first letter, the place names, the spelling, and the end mark.",
        choices: R.choices.map(function (c) { return { label: api.esc(c), correct: c === R.ans, fb: c === R.ans ? "Yes! " + R.why : "Look again. " + R.why }; }) },
        function () { nextBtn(ui, r + 1 < total ? "Next postcard ▶" : "Finish ▶", advance(api, total, r, run, "You edited every postcard!")); });
    }
    run(r0 || 0);
  }

  /* ======================= Write Back Home: Postcard Entry ======================= */
  var HOME_STEMS = ["Dear Tampa, In the Southeast I learned that ", "One thing that makes Florida unique is ", "My favorite stop was ___ because ", "I think the Southeast is special because "];
  var HOME_GUIDE = ["What is one thing you learned about the Southeast?", "What makes Florida unique?", "Which stop was your favorite, and why?"];
  var HOME_WORDS = ["region", "peninsula", "wetland", "landmark", "climate", "resource", "culture", "settlement", "symbol", "panhandle", "population", "capital"];
  function homeCheck(text) {
    var t = String(text || "").trim();
    var sentences = (t.match(/[^.!?]+[.!?]+/g) || []).length + (t && !/[.!?]$/.test(t) ? 1 : 0);
    var words = HOME_WORDS.filter(function (w) { return t.toLowerCase().indexOf(w) >= 0; });
    return { chars: t.length, sentences: sentences, words: words, real: t.length >= 25 };
  }
  function writehome(host, step, api) {
    var esc = api.esc, saved = api.getEntry ? api.getEntry() : null, tries = 0;
    host.innerHTML = '<div class="speaker small-speaker"><img class="portrait" src="assets/img/chars/pip_happy.webp" alt="Pip"><p class="bubble ra-read">Let\'s write a postcard back home to Tampa! Tell them what you found in the Southeast.</p></div>' +
      '<div class="guide-qs ra-read"><b>Think about:</b><ol>' + HOME_GUIDE.map(function (q) { return "<li>" + q + "</li>"; }).join("") + '</ol></div>' +
      '<p class="prompt">Write <b>2 or 3 sentences</b>. Tap a sentence starter to help you begin. Try to use words like <i>region</i>, <i>peninsula</i>, <i>wetland</i>, <i>landmark</i>, or <i>climate</i>.</p>' +
      '<div class="chips starters home-stems" aria-label="Sentence starters">' + HOME_STEMS.map(function (x) { return '<button class="chip-btn sm" type="button" data-s="' + esc(x) + '">' + esc(x.trim()) + '…</button>'; }).join("") + '</div>' +
      '<div class="write-card home-card"><label for="wh-text">Dear Tampa,</label><textarea id="wh-text" rows="5" maxlength="500" placeholder="Type your postcard here" autocapitalize="sentences"></textarea>' +
      '<div class="wr-meta"><span id="wh-chars">Letters: 0</span><span id="wh-sent">Sentences: 0</span></div><p class="wr-sign">From, ' + esc(api.name) + ' · Southeast Trail</p></div>' +
      '<div class="fb" aria-live="polite"></div><div class="q-tools"><button class="btn primary" id="wh-send" type="button">✉ Save my postcard</button></div>';
    var ta = $("#wh-text", host), fb = $(".fb", host), send = $("#wh-send", host);
    if (saved && saved.text) ta.value = saved.text;
    function meter() { var c = homeCheck(ta.value); $("#wh-chars", host).textContent = "Letters: " + c.chars; $("#wh-sent", host).textContent = "Sentences: " + c.sentences; return c; }
    ta.oninput = meter; meter();
    $$(".home-stems .chip-btn", host).forEach(function (b) {
      b.onclick = function () {
        api.sfx("tap");
        var s = b.getAttribute("data-s");
        ta.value += (ta.value && !/\s$/.test(ta.value) ? " " : "") + s;
        ta.focus();
        var k = ta.value.lastIndexOf("___"); if (k >= 0) { try { ta.setSelectionRange(k, k + 3); } catch (e) {} }
        meter();
      };
    });
    send.onclick = function () {
      var c = meter(); tries++;
      if (!c.chars) { say(fb, "try", "🤔 Type a few words first. Try a sentence starter!"); return; }
      if ((!c.real || c.sentences < 2) && tries === 1) {
        api.sfx("hint");
        say(fb, "try", "🤔 Nice start! " + (!c.real ? "Try to write a little more (at least a full sentence or two). " : "") + (c.sentences < 2 ? "Can you write 2 or 3 sentences? " : "") + "Change your postcard, or tap Save again to keep it as it is.");
        return;
      }
      api.sfx("badge"); ta.disabled = true; send.disabled = true; $$(".home-stems .chip-btn", host).forEach(function (b) { b.disabled = true; });
      var res = api.saveEntry ? api.saveEntry(ta.value.trim()) : {};
      say(fb, "good", "⭐ Postcard saved! It is in your <b>Postcard Album</b>, and your teacher can read it." + (c.words.length ? " Words you used: <b>" + c.words.map(esc).join(", ") + "</b>." : "") +
        (res && res.bonusGranted ? " 🚤 You earned <b>1 more bonus play</b> of the Airboat Mail Run!" : ""));
      api.record({ id: step.id, bench: step.bench, prompt: "Write Back Home: opinion postcard about the Southeast", tries: tries, hints: tries > 1 ? 1 : 0, firstTry: c.real && c.sentences >= 2 && tries === 1, correct: c.real, shown: false, sample: ta.value.trim() });
      api.done("Your postcard is on its way home!");
    };
  }

  /* ======================= art helpers for Chapter 2 ======================= */
  function symbolsArt() {
    function card(x, y, icon, title, sub) {
      return '<g transform="translate(' + x + ',' + y + ')"><rect width="280" height="150" rx="16" fill="#fff8e6" stroke="#8a2b1f" stroke-width="4"/>' +
        '<text x="140" y="66" font-size="52" text-anchor="middle">' + icon + '</text><text x="140" y="104" font-size="22" font-weight="900" text-anchor="middle" fill="#2b2118">' + title + '</text>' +
        '<text x="140" y="132" font-size="19" font-weight="700" text-anchor="middle" fill="#5b4630">' + sub + '</text></g>';
    }
    return '<svg class="pmap symbols-art" viewBox="0 0 900 520" role="img" aria-label="Florida symbols: Sunshine State nickname, mockingbird, orange blossom, sabal palm, and statehood in 1845" xmlns="http://www.w3.org/2000/svg">' +
      '<rect width="900" height="520" rx="14" fill="#c9a46b"/><image href="assets/img/art/parchment.webp" width="900" height="520" preserveAspectRatio="none" opacity=".5" style="mix-blend-mode:multiply"/>' +
      '<text x="450" y="50" font-size="34" font-weight="900" text-anchor="middle" fill="#fff8e6" stroke="#5b4630" stroke-width="1">Florida State Symbols</text>' +
      card(20, 80, "☀️", "Nickname", "The Sunshine State") + card(310, 80, "🐦", "State bird", "Mockingbird") + card(600, 80, "🌼", "State flower", "Orange blossom") +
      card(165, 250, "🌴", "State tree", "Sabal palm") + card(455, 250, "📜", "Statehood", "March 3, 1845") +
      '<text x="450" y="470" font-size="24" font-weight="800" font-style="italic" text-anchor="middle" fill="#fff8e6" stroke="#5b4630" stroke-width="1">Motto: “In God We Trust”</text></svg>';
  }

  MINI.label3 = label2; MINI.pins3 = pins; MINI.label2 = label2; MINI.pins = pins; MINI.grid2 = grid2; MINI.scale2 = scale2; MINI.sort2 = sort2; MINI.match2 = match2; MINI.edit2 = edit2; MINI.writehome = writehome;
  MINI.homeCheck = homeCheck; MINI.symbolsArt = symbolsArt;
  MINI._data2 = { HOME_STEMS: HOME_STEMS, HOME_WORDS: HOME_WORDS };
  var oldKey = MINI.keyText;
  MINI.keyText = function (step) {
    switch (step.game) {
      case "label2": return step.rounds.map(function (R) { var N = namesFor(R); return R.targets.map(function (t) { return N[t]; }).join(", "); }).join(" | ");
      case "pins": return step.rounds[0].pins.map(function (p) { return p.name + " (" + p.kind + ")"; }).join(", ");
      case "grid2": return step.rounds.map(function (R) { return R.kind === "tap" ? R.cell : R.ans; }).join(", ");
      case "scale2": return "Tallahassee–Jacksonville about 150 miles (3 blocks × 50); Pensacola–Tallahassee about 200 miles (4 blocks × 50)";
      case "sort2": return step.cards.map(function (c) { return c.text + " = " + (c.ans === "nat" ? "natural resource" : "made by people"); }).join("; ");
      case "match2": return step.rounds[0].map(function (p) { return p[0] + " = " + p[1]; }).join("; ");
      case "edit2": return step.rounds.map(function (R) { return R.ans; }).join(" / ");
      case "writehome": return "Open writing: a postcard home with 2–3 sentences. 25+ letters counts as a real entry (earns 1 bonus play). Teacher reviews; not auto-scored.";
    }
    return oldKey(step);
  };
})();
