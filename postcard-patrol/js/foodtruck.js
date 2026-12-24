/* Postcard Patrol — Chapter 3 Local Flavor stop: the Postcard Patrol Regional Food Truck.
   Students build three Northeast signature dishes from illustrated ingredients, then match each dish to its
   crop / natural resource, climate, and cultural roots. Timed shift (3:00) with a 3-order round cap; a big
   "Leave / Back to Trail" button is always on screen. Scores are recorded for the Teacher view like other mini-games.
   Art: background, dishes, and ingredients were made for this game (see CREDITS.md). */
var FOODTRUCK = (function () {
  "use strict";
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  var F = "assets/img/food/";
  var SHIFT_SECONDS = 180;

  var ING = {
    steak: "Chopped steak", cheese: "Melted cheese", onions: "Grilled onions", hoagie: "Hoagie roll",
    clams: "Clams", potatoes: "Potatoes", milk: "Milk", crackers: "Oyster crackers",
    lobster: "Lobster meat", butter: "Butter", bun: "Split-top bun", chives: "Chives"
  };
  var DISHES = [
    { id: "cheesesteak", name: "Philadelphia Cheesesteak", place: "Philadelphia, Pennsylvania", need: ["steak", "cheese", "onions", "hoagie"],
      tray: ["steak", "cheese", "onions", "hoagie", "clams", "lobster"],
      fact: "The cheesesteak became famous in Philadelphia in the 1900s. It is chopped steak and melted cheese in a long hoagie roll.",
      qs: [
        { k: "crop", icon: "🌾", prompt: "Which <b>farm crops</b> help make the bread and cheese in a cheesesteak?", ans: "Wheat for the bread and milk from dairy cows for the cheese",
          wrong: ["Oranges and sugar cane", "Cactus and desert sage"], why: "Bread is made from wheat, and cheese is made from milk. Pennsylvania has many dairy farms." },
        { k: "climate", icon: "🌦️", prompt: "Which <b>climate</b> helps Pennsylvania's dairy farms grow grass for cows?", ans: "Four seasons with enough rain for green pastures",
          wrong: ["A hot, dry desert with almost no rain", "Ice all year long"], why: "Pennsylvania's four-season climate brings rain that keeps pastures green for dairy cows." },
        { k: "culture", icon: "👨‍🍳", prompt: "What are the <b>cultural roots</b> of the long roll used for a cheesesteak?", ans: "Italian bakers in Philadelphia made long bread rolls",
          wrong: ["Bakers from the Arctic", "It grew on trees"], why: "Many Italian immigrant families lived in Philadelphia. Italian bakers made long rolls that became the hoagie roll." }
      ] },
    { id: "chowder", name: "New England Clam Chowder", place: "Boston, Massachusetts", need: ["clams", "potatoes", "milk", "onions"],
      tray: ["clams", "potatoes", "milk", "onions", "steak", "bun"],
      fact: "New England clam chowder is a creamy soup made with clams, potatoes, onions, and milk or cream. Oyster crackers are often served with it.",
      qs: [
        { k: "crop", icon: "🌊", prompt: "Where do the <b>clams</b> in clam chowder come from?", ans: "The cold Atlantic Ocean along the New England coast",
          wrong: ["The tops of mountains", "Wheat fields"], why: "Clams live in the sand and mud under shallow ocean water. New England fishers have gathered them for hundreds of years." },
        { k: "climate", icon: "🌦️", prompt: "Which <b>climate</b> is found along the New England coast where clams and lobsters live?", ans: "Cold ocean water and cold, snowy winters",
          wrong: ["A hot desert climate", "Warm tropical water all year"], why: "The North Atlantic is cold. Cold water is home to clams, lobsters, and cod." },
        { k: "culture", icon: "👨‍🍳", prompt: "What are the <b>cultural roots</b> of New England clam chowder?", ans: "English and French settlers made hearty seafood chowders",
          wrong: ["It was invented on a space station", "Desert traders brought it"], why: "Settlers from England and France cooked thick soups called chowders. Native peoples of the coast had eaten clams for thousands of years." }
      ] },
    { id: "lobster", name: "Maine Lobster Roll", place: "Maine", need: ["lobster", "butter", "bun", "chives"],
      tray: ["lobster", "butter", "bun", "chives", "cheese", "potatoes"],
      fact: "A Maine lobster roll is chunks of lobster meat, often with butter or mayonnaise, in a toasted split-top bun.",
      qs: [
        { k: "crop", icon: "🦞", prompt: "Which <b>natural resource</b> is the star of a Maine lobster roll?", ans: "Lobsters from the cold Atlantic Ocean",
          wrong: ["Corn from the desert", "Oranges from orange groves"], why: "Maine lobsters are caught in traps in the cold Atlantic Ocean. Fishing is an important job in Maine." },
        { k: "climate", icon: "🌦️", prompt: "Why are <b>lobsters</b> plentiful off the coast of Maine?", ans: "Maine's ocean water is cold, and lobsters like cold water",
          wrong: ["Maine is a hot desert", "Maine has no ocean"], why: "Lobsters like cold water, and the Gulf of Maine is cold." },
        { k: "culture", icon: "👨‍🍳", prompt: "What are the <b>cultural roots</b> of lobster in New England?", ans: "Native peoples and early fishing villages ate lobster from the sea",
          wrong: ["Lobsters were first grown in Florida orange groves", "It came from mountain farms"], why: "Native peoples along the coast ate lobster, and New England fishing villages made lobster a famous regional food." }
      ] }
  ];

  var G = null;
  function stop() { if (G) { G.dead = true; clearInterval(G.timer); G = null; } }

  function start(host, step, api) {
    stop();
    G = { host: host, api: api, step: step, order: 0, score: 0, left: SHIFT_SECONDS, phase: "intro", served: [], dead: false, timer: null, built: {}, tries: {} };
    renderIntro();
  }

  function hud() {
    var m = Math.floor(G.left / 60), s = G.left % 60;
    return '<div class="ft-hud">' +
      '<div class="ft-h ft-time' + (G.left <= 30 ? " low" : "") + '"><small>Shift time</small><b id="ft-time">' + m + ":" + (s < 10 ? "0" : "") + s + '</b></div>' +
      '<div class="ft-h"><small>Order</small><b id="ft-order">' + Math.min(G.order + 1, DISHES.length) + ' of ' + DISHES.length + '</b></div>' +
      '<div class="ft-h"><small>Stars</small><b id="ft-score">' + G.score + '</b></div>' +
      '<button class="btn ft-leave" id="ft-leave" type="button">✕ Leave / Back to Trail</button></div>';
  }
  function stage(inner, cls) {
    return '<div class="ft-stage ' + (cls || "") + '">' + hud() +
      '<div class="ft-scene"><img class="ft-bg" src="assets/img/art/ch3_foodtruck_bg.webp" alt="The Postcard Patrol food truck parked on a brick street in autumn, with Independence Hall behind it.">' +
      '<div class="ft-window" aria-hidden="true"></div>' + inner + '<div class="ft-fx" id="ft-fx" aria-hidden="true"></div></div></div>';
  }
  function tick() {
    if (!G || G.dead) return;
    if (G.phase === "intro" || G.phase === "done") return;
    G.left--;
    var t = $("#ft-time", G.host);
    if (t) { var m = Math.floor(G.left / 60), s = G.left % 60; t.textContent = m + ":" + (s < 10 ? "0" : "") + s; t.parentNode.classList.toggle("low", G.left <= 30); }
    if (G.left <= 0) timeUp();
  }
  function startTimer() { if (!G.timer) G.timer = setInterval(tick, 1000 / (window.PP_FOODTRUCK_TIMESCALE || 1)); }
  function wireLeave(leaveFn) {
    var b = $("#ft-leave", G.host);
    if (b) b.onclick = function () { G.api.sfx("tap"); leaveFn(); };
  }

  function renderIntro() {
    G.phase = "intro";
    G.host.innerHTML = stage('<div class="ft-card ft-intro"><div class="ft-sign">🚚 Postcard Patrol Food Truck</div>' +
      '<h3>Northeast Local Flavor</h3>' +
      '<p class="ra-read">Welcome to the food truck, chef! You have <b>3 orders</b> and <b>3 minutes</b>. Build each Northeast dish from its ingredients, then match it to its <b>crops</b>, <b>climate</b>, and <b>cultural roots</b>.</p>' +
      '<div class="ft-menu">' + DISHES.map(function (d) { return '<div class="ft-menu-item"><img src="' + F + 'dish_' + d.id + '.webp" alt="' + d.name + '"><b>' + d.name + '</b><small>' + d.place + '</small></div>'; }).join("") + '</div>' +
      '<button class="btn primary big" id="ft-start" type="button">▶ Open the truck</button></div>', "ft-intro-stage");
    $("#ft-start", G.host).onclick = function () { G.api.sfx("tap"); startTimer(); renderOrder(); };
    wireLeave(function () { G.api.leave(false); });
  }

  function renderOrder() {
    var d = DISHES[G.order]; G.phase = "build"; G.built = {};
    G.host.innerHTML = stage(
      '<div class="ft-ticket"><small>Order ticket #' + (G.order + 1) + '</small><b>' + d.name + '</b><span>' + d.place + '</span>' +
        '<img class="ft-ticket-img" src="' + F + 'dish_' + d.id + '.webp" alt=""><span class="ft-need">Needs <b id="ft-need">' + d.need.length + '</b> ingredients</span></div>' +
      '<div class="ft-counter" id="ft-counter" aria-label="Serving counter"><div class="ft-plate" id="ft-plate"><span class="ft-plate-hint">Tap ingredients to add them here</span></div>' +
        '<div class="ft-steam" aria-hidden="true"><i></i><i></i><i></i></div></div>' +
      '<div class="ft-tray" role="group" aria-label="Ingredients">' + G.api.shuffle(d.tray, "ft" + d.id).map(function (k) {
        return '<button class="ft-ing" type="button" data-k="' + k + '" aria-pressed="false"><img src="' + F + 'ing_' + k + '.webp" alt=""><span>' + ING[k] + '</span></button>'; }).join("") + '</div>' +
      '<div class="ft-actions"><button class="btn ft-clear" id="ft-clear" type="button">↺ Clear</button><button class="btn primary big ft-serve" id="ft-serve" type="button">🍽️ Serve it!</button></div>' +
      '<div class="ft-msg" id="ft-msg" aria-live="polite">Build the <b>' + d.name + '</b>. Tap the ingredients that belong in it.</div>');
    $$(".ft-ing", G.host).forEach(function (b) {
      b.onclick = function () {
        var k = b.getAttribute("data-k");
        G.built[k] = !G.built[k];
        b.classList.toggle("on", G.built[k]); b.setAttribute("aria-pressed", String(!!G.built[k]));
        G.api.sfx(G.built[k] ? "pop" : "tap");
        drawPlate();
      };
    });
    $("#ft-clear", G.host).onclick = function () { G.built = {}; $$(".ft-ing", G.host).forEach(function (b) { b.classList.remove("on"); b.setAttribute("aria-pressed", "false"); }); G.api.sfx("tap"); drawPlate(); };
    $("#ft-serve", G.host).onclick = serve;
    wireLeave(function () { G.api.leave(false); });
    G.api.reread();
  }
  function chosen() { return Object.keys(G.built).filter(function (k) { return G.built[k]; }); }
  function drawPlate() {
    var p = $("#ft-plate", G.host), c = chosen();
    p.innerHTML = c.length ? c.map(function (k, i) { return '<span class="ft-plated" style="--i:' + i + '"><img src="' + F + 'ing_' + k + '.webp" alt="' + ING[k] + '"><small>' + ING[k] + '</small></span>'; }).join("") : '<span class="ft-plate-hint">Tap ingredients to add them here</span>';
  }
  function serve() {
    var d = DISHES[G.order], c = chosen(), msg = $("#ft-msg", G.host);
    var missing = d.need.filter(function (k) { return c.indexOf(k) < 0; }), extra = c.filter(function (k) { return d.need.indexOf(k) < 0; });
    G.tries[d.id] = (G.tries[d.id] || 0) + 1;
    if (!missing.length && !extra.length) {
      G.api.sfx("correct"); G.score += G.tries[d.id] === 1 ? 2 : 1;
      G.api.record({ id: G.step.id + "." + d.id + ".build", bench: G.step.bench, prompt: "Build the " + d.name, tries: G.tries[d.id], hints: G.tries[d.id] > 1 ? 1 : 0, firstTry: G.tries[d.id] === 1, correct: true, shown: false });
      dishDone(false);
      return;
    }
    if (G.tries[d.id] >= 3) {
      G.api.sfx("pop");
      G.api.record({ id: G.step.id + "." + d.id + ".build", bench: G.step.bench, prompt: "Build the " + d.name, tries: G.tries[d.id], hints: 1, firstTry: false, correct: false, shown: true });
      msg.innerHTML = "👀 Let's fix it together! A <b>" + d.name + "</b> needs: <b>" + d.need.map(function (k) { return ING[k]; }).join(", ") + "</b>.";
      G.built = {}; d.need.forEach(function (k) { G.built[k] = true; });
      $$(".ft-ing", G.host).forEach(function (b) { var on = !!G.built[b.getAttribute("data-k")]; b.classList.toggle("on", on); });
      drawPlate();
      setTimeout(function () { if (G && !G.dead && G.phase === "build") dishDone(true); }, 1800);
      return;
    }
    G.api.sfx("wrong");
    var hint = extra.length ? "Take off: <b>" + extra.map(function (k) { return ING[k]; }).join(", ") + "</b>. " : "";
    if (missing.length) hint += "Still needed: <b>" + missing.length + "</b> ingredient" + (missing.length > 1 ? "s" : "") + ". ";
    msg.innerHTML = "🤔 Not quite right yet. 💡 " + hint + (G.tries[d.id] === 2 ? "Look at the picture on the order ticket!" : "");
  }
  function dishDone(helped) {
    var d = DISHES[G.order]; G.phase = "reveal";
    var plate = $("#ft-plate", G.host);
    plate.innerHTML = '<img class="ft-dish" src="' + F + 'dish_' + d.id + '.webp" alt="' + d.name + '">';
    plate.classList.add("served");
    $(".ft-counter", G.host).classList.add("steaming");
    burst(helped ? 8 : 22);
    $("#ft-msg", G.host).innerHTML = (helped ? "👍 " : "⭐ ") + "<b>" + d.name + "</b> is ready! " + d.fact;
    $(".ft-actions", G.host).innerHTML = '<button class="btn primary big" id="ft-toquiz" type="button">Where does it come from? ▶</button>';
    $(".ft-tray", G.host).classList.add("dim");
    $("#ft-toquiz", G.host).onclick = function () { G.api.sfx("tap"); G.qi = 0; renderQuiz(); };
    G.api.reread();
  }
  function renderQuiz() {
    var d = DISHES[G.order], q = d.qs[G.qi]; G.phase = "quiz";
    var opts = G.api.shuffle([{ t: q.ans, ok: true }].concat(q.wrong.map(function (w) { return { t: w, ok: false }; })), d.id + q.k);
    G.host.innerHTML = stage(
      '<div class="ft-quiz"><div class="ft-quiz-dish"><img src="' + F + 'dish_' + d.id + '.webp" alt="' + d.name + '"><b>' + d.name + '</b><small>' + d.place + '</small>' +
        '<div class="ft-qdots">' + d.qs.map(function (x, i) { return '<span class="' + (i < G.qi ? "past" : i === G.qi ? "on" : "") + '">' + x.icon + '</span>'; }).join("") + '</div></div>' +
      '<div class="ft-quiz-q"><p class="prompt">' + q.icon + ' ' + q.prompt + '</p><div class="pp-opts ft-opts">' +
        opts.map(function (o, k) { return '<button class="choice" type="button" data-k="' + k + '"><span class="letter" aria-hidden="true">' + "ABC"[k] + '</span><span class="ctext">' + o.t + '</span></button>'; }).join("") +
      '</div><div class="fb" id="ft-qfb" aria-live="polite"></div></div></div>', "ft-quiz-stage");
    wireLeave(function () { G.api.leave(false); });
    var tries = 0, done = false;
    $$(".ft-opts .choice", G.host).forEach(function (b) {
      b.onclick = function () {
        if (done || b.disabled) return;
        tries++;
        var o = opts[+b.getAttribute("data-k")], fb = $("#ft-qfb", G.host);
        if (o.ok || tries >= 2) {
          done = true;
          $$(".ft-opts .choice", G.host).forEach(function (x) { x.disabled = true; if (opts[+x.getAttribute("data-k")].ok) x.classList.add("right"); if (!o.ok) x.classList.add("shown"); });
          if (!o.ok) b.classList.add("wrong");
          G.api.sfx(o.ok ? "correct" : "pop");
          if (o.ok) { G.score += tries === 1 ? 2 : 1; burst(12); }
          fb.className = "fb good"; fb.innerHTML = (o.ok ? "⭐ " : "👀 The answer is <b>" + q.ans + "</b>. ") + q.why;
          G.api.record({ id: G.step.id + "." + d.id + "." + q.k, bench: G.step.bench, prompt: d.name + ": " + q.prompt.replace(/<[^>]+>/g, ""), tries: tries, hints: tries > 1 ? 1 : 0, firstTry: o.ok && tries === 1, correct: o.ok, shown: !o.ok });
          var nb = document.createElement("button"); nb.type = "button"; nb.className = "btn primary big ft-qnext"; nb.id = "ft-qnext";
          nb.textContent = G.qi < d.qs.length - 1 ? "Next question ▶" : (G.order < DISHES.length - 1 ? "Next order ▶" : "Finish the shift ▶");
          fb.parentNode.appendChild(nb);
          nb.onclick = function () {
            G.api.sfx("tap");
            if (G.qi < d.qs.length - 1) { G.qi++; renderQuiz(); }
            else { G.served.push(d.id); G.order++; if (G.order < DISHES.length) renderOrder(); else finish(false); }
          };
          try { nb.focus({ preventScroll: true }); } catch (e) {}
        } else {
          G.api.sfx("wrong"); b.classList.add("wrong"); b.disabled = true;
          fb.className = "fb try"; fb.innerHTML = "🤔 Not quite. 💡 Think about where this food's ingredients come from. <b>Try again!</b>";
        }
      };
    });
    G.api.reread();
  }
  function burst(n) {
    var fx = $("#ft-fx", G.host); if (!fx) return;
    var icons = ["⭐", "✨", "🎉", "⭐", "💛"];
    for (var i = 0; i < n; i++) {
      var s = document.createElement("span");
      s.className = "ft-confetti"; s.textContent = icons[i % icons.length];
      s.style.left = (10 + Math.random() * 80) + "%"; s.style.animationDelay = (Math.random() * 0.4) + "s"; s.style.setProperty("--dx", (Math.random() * 160 - 80) + "px");
      fx.appendChild(s);
      (function (el) { setTimeout(function () { if (el.parentNode) el.remove(); }, 2600); })(s);
    }
  }
  function timeUp() { finish(true); }
  function finish(timeout) {
    if (!G) return;
    clearInterval(G.timer); G.timer = null; G.phase = "done";
    var served = G.served.length;
    G.host.innerHTML = stage('<div class="ft-card ft-done"><div class="ft-sign">' + (timeout ? "⏰ Shift over!" : "🎉 All orders served!") + '</div>' +
      '<h3>' + (timeout ? "Time to head back to the route." : "Great cooking, chef!") + '</h3>' +
      '<div class="ft-menu">' + DISHES.map(function (d) { var ok = G.served.indexOf(d.id) >= 0; return '<div class="ft-menu-item' + (ok ? "" : " missed") + '"><img src="' + F + 'dish_' + d.id + '.webp" alt="' + d.name + '"><b>' + d.name + '</b><small>' + (ok ? "✔ Served" : "Not served this shift") + '</small></div>'; }).join("") + '</div>' +
      '<p class="ra-read">You served <b>' + served + '</b> of ' + DISHES.length + ' dishes and earned <b>' + G.score + '</b> stars. Local foods come from the region\'s <b>crops</b>, <b>climate</b>, and <b>cultural roots</b>.</p>' +
      '<div class="ft-done-btns"><button class="btn primary big" id="ft-back" type="button">✔ Back to Trail ▶</button>' +
      (timeout && served < DISHES.length ? '<button class="btn ft-replay" id="ft-replay" type="button">↻ Try the shift again</button>' : "") + '</div></div>', "ft-done-stage");
    if (!timeout) burst(30);
    G.api.sfx(timeout ? "clue" : "badge");
    $("#ft-back", G.host).onclick = function () { G.api.sfx("tap"); G.api.leave(true); };
    if ($("#ft-replay", G.host)) $("#ft-replay", G.host).onclick = function () { G.api.sfx("tap"); var h = G.host, st = G.step, api = G.api; start(h, st, api); startTimer(); renderOrder(); };
    wireLeave(function () { G.api.leave(true); });
    G.api.reread();
  }

  return { start: start, stop: stop, DISHES: DISHES, ING: ING, seconds: SHIFT_SECONDS,
    debug: function () { return G ? { order: G.order, score: G.score, left: G.left, phase: G.phase, served: G.served.slice() } : null; } };
})();

/* Mini-game hook: the food truck runs inside Stop 8. "Leave / Back to Trail" returns to the Northeast Trail.
   Finishing the shift (or the timer) completes the step so the stop's postcard can be found. */
MINI.foodtruck = function (host, step, api) {
  FOODTRUCK.start(host, step, {
    sfx: api.sfx, shuffle: api.shuffle, record: api.record, reread: api.reread,
    leave: function (finished) { FOODTRUCK.stop(); if (finished) { api.done("Food truck shift complete!"); api.exitToNext && api.exitToNext(); } else { api.exitToHub && api.exitToHub(); } }
  });
};
