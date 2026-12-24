/* Postcard Patrol — Chapter 3 mini-games (Northeast): multi-bin sort, match, and the Northeast Write Back Home entry.
   Same rules as Chapters 1–2: teach first, never end in failure (hint, then show the answer), and record every card for the Teacher view. */
(function () {
  "use strict";
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function say(fb, kind, html) { fb.className = "fb " + (kind || ""); fb.innerHTML = html; }

  /* ======================= Sort into 2–4 bins ======================= */
  function sort3(host, step, api) {
    var cards = step.cards, bins = step.bins, i = 0, esc = api.esc;
    host.innerHTML = '<p class="prompt">' + (step.prompt || "Sort each card.") + '</p><div class="sortbox"></div>';
    var box = $(".sortbox", host);
    function labelOf(id) { var b = bins.filter(function (x) { return x.id === id; })[0]; return b ? b.label : id; }
    function show() {
      if (i >= cards.length) {
        box.innerHTML = '<p class="sort-done">⭐ Every card is sorted!</p>';
        api.done("You sorted every card!"); return;
      }
      var c = cards[i], tries = 0, done = false;
      box.innerHTML = '<div class="sort-count">Card ' + (i + 1) + ' of ' + cards.length + '</div><div class="sort-card ra-read"><span class="sc-ic" aria-hidden="true">' + c.icon + '</span><span>' + c.text + '</span></div>' +
        '<div class="bins bins-' + bins.length + '">' + bins.map(function (b) { return '<button class="bin choice" type="button" data-b="' + b.id + '"><span aria-hidden="true">' + b.icon + '</span> ' + esc(b.label) + '</button>'; }).join("") + '</div><div class="fb" aria-live="polite"></div><div class="sort-next"></div>';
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
            say(fb, "good", (ok ? "⭐ " : "👀 It goes with <b>" + esc(labelOf(c.ans)) + "</b>. ") + c.why);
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

  /* ======================= Match ======================= */
  function match3(host, step, api) {
    var pairs = step.rounds[0], esc = api.esc, sel = null, left = pairs.length, miss = {}, tries = 0;
    host.innerHTML = '<p class="prompt">Tap a card on the left, then tap its match on the right.</p><div class="match-grid"><div class="m-col m-left">' +
      pairs.map(function (p, i) { return '<button class="m-word choice" type="button" data-i="' + i + '">' + esc(p[0]) + '</button>'; }).join("") + '</div><div class="m-col m-right">' +
      api.shuffle(pairs.map(function (p, i) { return i; }), step.id).map(function (i) { return '<button class="m-def choice" type="button" data-i="' + i + '">' + esc(pairs[i][1]) + '</button>'; }).join("") + '</div></div>' +
      '<div class="fb" aria-live="polite"></div><div class="q-tools"></div>';
    var fb = $(".fb", host), tools = $(".q-tools", host);
    $$(".m-word", host).forEach(function (b) {
      b.onclick = function () { if (b.disabled) return; api.sfx("tap"); sel = +b.getAttribute("data-i"); $$(".m-word", host).forEach(function (x) { x.classList.toggle("sel", x === b); }); say(fb, "", "Now tap the match for <b>" + esc(pairs[sel][0]) + "</b>."); };
    });
    function win(i, shown) {
      var w = $('.m-word[data-i="' + i + '"]', host), d = $('.m-def[data-i="' + i + '"]', host);
      w.disabled = true; d.disabled = true; w.classList.add("right"); d.classList.add("right"); w.classList.remove("sel");
      api.record({ id: step.id + "." + i, prompt: "Match: " + pairs[i][0], tries: (miss[i] || 0) + 1, hints: miss[i] ? 1 : 0, firstTry: !miss[i] && !shown, correct: !shown, shown: !!shown });
      sel = null; left--;
      if (left === 0) { say(fb, "good", "⭐ All matched!"); api.done("You matched them all!"); }
      else say(fb, "good", "⭐ " + (shown ? "👀 " : "") + "<b>" + esc(pairs[i][0]) + "</b> matches <b>" + esc(pairs[i][1]) + "</b>.");
    }
    $$(".m-def", host).forEach(function (b) {
      b.onclick = function () {
        if (b.disabled) return;
        if (sel === null) { say(fb, "try", "First tap a card on the left."); return; }
        tries++;
        var i = +b.getAttribute("data-i");
        if (i === sel) { api.sfx("correct"); win(i, false); return; }
        api.sfx("wrong"); miss[sel] = (miss[sel] || 0) + 1; b.classList.add("wrong"); setTimeout(function () { b.classList.remove("wrong"); }, 600);
        say(fb, "try", "🤔 Not a match. 💡 Think about what <b>" + esc(pairs[sel][0]) + "</b> is. <b>Try again!</b>");
        if (miss[sel] >= 2 && !$(".show-btn", tools)) {
          var s0 = sel;
          tools.innerHTML = '<button class="btn ghost sm show-btn" type="button">👀 Show me</button>';
          $(".show-btn", tools).onclick = function () { api.sfx("pop"); tools.innerHTML = ""; win(s0, true); };
        }
      };
    });
  }

  /* ======================= Write Back Home: Northeast Postcard ======================= */
  var STEMS = ["Dear Tampa, In the Northeast I learned that ", "One thing that makes the Northeast special is ", "My favorite Northeast stop was ___ because ", "The Constitution is important because "];
  var GUIDE = ["What is one thing you learned about the Northeast?", "Why do people need a government?", "What does \u201cWe the People\u201d mean?", "Which Northeast food would you like to try, and why?"];
  var WORDS = ["region", "constitution", "government", "rights", "branch", "branches", "representative", "landmark", "season", "climate", "resource", "culture", "mountain", "preamble", "people"];
  function check(text) {
    var t = String(text || "").trim();
    var sentences = (t.match(/[^.!?]+[.!?]+/g) || []).length + (t && !/[.!?]$/.test(t) ? 1 : 0);
    var words = WORDS.filter(function (w) { return t.toLowerCase().indexOf(w) >= 0; });
    return { chars: t.length, sentences: sentences, words: words, real: t.length >= 25 };
  }
  function writehome3(host, step, api) {
    var esc = api.esc, saved = api.getEntry ? api.getEntry() : null, tries = 0;
    host.innerHTML = '<div class="speaker small-speaker"><img class="portrait" src="assets/img/chars/pip_happy.webp" alt="Pip"><p class="bubble ra-read">Let\'s write a postcard back home to Tampa! Tell them what you found in the Northeast.</p></div>' +
      '<div class="guide-qs ra-read"><b>Think about:</b><ol>' + GUIDE.map(function (q) { return "<li>" + q + "</li>"; }).join("") + '</ol></div>' +
      '<p class="prompt">Write <b>2 or 3 sentences</b>. Tap a sentence starter to help you begin. Try to use words like <i>region</i>, <i>Constitution</i>, <i>government</i>, <i>branch</i>, or <i>landmark</i>.</p>' +
      '<div class="chips starters home-stems" aria-label="Sentence starters">' + STEMS.map(function (x) { return '<button class="chip-btn sm" type="button" data-s="' + esc(x) + '">' + esc(x.trim()) + '…</button>'; }).join("") + '</div>' +
      '<div class="write-card home-card"><label for="wh-text">Dear Tampa,</label><textarea id="wh-text" rows="5" maxlength="500" placeholder="Type your postcard here" autocapitalize="sentences"></textarea>' +
      '<div class="wr-meta"><span id="wh-chars">Letters: 0</span><span id="wh-sent">Sentences: 0</span></div><p class="wr-sign">From, ' + esc(api.name) + ' · Northeast Trail</p></div>' +
      '<div class="fb" aria-live="polite"></div><div class="q-tools"><button class="btn primary" id="wh-send" type="button">✉ Save my postcard</button></div>';
    var ta = $("#wh-text", host), fb = $(".fb", host), send = $("#wh-send", host);
    if (saved && saved.text) ta.value = saved.text;
    function meter() { var c = check(ta.value); $("#wh-chars", host).textContent = "Letters: " + c.chars; $("#wh-sent", host).textContent = "Sentences: " + c.sentences; return c; }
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
      var res = api.saveEntry ? api.saveEntry(ta.value.trim()) : null;
      say(fb, "good", "⭐ Postcard saved! It is in your <b>Postcard Album</b>, and your teacher can read it." + (res && res.bonusGranted ? " 🚤 You earned <b>1 more bonus play</b> of the Airboat Mail Run!" : "") + (c.words.length ? " Words you used: <b>" + c.words.map(esc).join(", ") + "</b>." : ""));
      api.record({ id: step.id, bench: step.bench, prompt: "Write Back Home: postcard about the Northeast", tries: tries, hints: tries > 1 ? 1 : 0, firstTry: c.real && c.sentences >= 2 && tries === 1, correct: c.real, shown: false, sample: ta.value.trim() });
      api.done("Your Northeast postcard is on its way home!");
    };
  }


  /* Three branches "government house" art for Chapter 3 */
  function branchesArt() {
    function room(x, col, icon, name, who, job) {
      return '<g transform="translate(' + x + ',120)"><rect width="270" height="300" rx="14" fill="#fff8e6" stroke="' + col + '" stroke-width="6"/>' +
        '<rect width="270" height="58" rx="12" fill="' + col + '"/><text x="135" y="39" font-size="26" font-weight="900" text-anchor="middle" fill="#fff">' + name + '</text>' +
        '<text x="135" y="150" font-size="70" text-anchor="middle">' + icon + '</text>' +
        '<text x="135" y="215" font-size="24" font-weight="900" text-anchor="middle" fill="#2b2118">' + who + '</text>' +
        '<text x="135" y="262" font-size="23" font-weight="800" text-anchor="middle" fill="#5b4630">' + job + '</text></g>';
    }
    return '<svg class="pmap branches-art" viewBox="0 0 900 520" role="img" aria-label="The three branches of government: legislative (Congress) makes the laws, executive (the President) carries out the laws, judicial (the courts) explains the laws" xmlns="http://www.w3.org/2000/svg">' +
      '<rect width="900" height="520" rx="14" fill="#2c4a6e"/>' +
      '<path d="M20 110 L450 10 L880 110 Z" fill="#8a2b1f" stroke="#5b1a12" stroke-width="4"/>' +
      '<text x="450" y="88" font-size="32" font-weight="900" text-anchor="middle" fill="#fff8e6">Three Branches of Government</text>' +
      room(25, "#2f6fb0", "🏛️", "Legislative", "Congress", "Makes the laws") +
      room(315, "#b07a2f", "🖊️", "Executive", "The President", "Carries out the laws") +
      room(605, "#5a3d8a", "⚖️", "Judicial", "The Courts", "Explains the laws") +
      '<rect x="20" y="440" width="860" height="62" rx="10" fill="#fff8e6" opacity=".95"/>' +
      '<text x="450" y="480" font-size="23" font-weight="800" text-anchor="middle" fill="#2b2118">The Constitution gives each branch its own job, which limits the power of government.</text></svg>';
  }
  MINI.branchesArt = branchesArt;
  MINI.sort3 = sort3; MINI.match3 = match3; MINI.writehome3 = writehome3;
  MINI._data3 = { STEMS: STEMS, GUIDE: GUIDE };
  var oldKey = MINI.keyText;
  MINI.keyText = function (step) {
    switch (step.game) {
      case "label3": return step.rounds.map(function (R) { return R.targets.map(function (t) { return MAPSVG.C3NAMES[t] || t; }).join(", "); }).join(" | ");
      case "pins3": return step.rounds[0].pins.map(function (p) { return p.name + " (" + p.kind + ")"; }).join(", ");
      case "sort3": return step.cards.map(function (c) { var b = step.bins.filter(function (x) { return x.id === c.ans; })[0]; return c.text + " = " + (b ? b.label : c.ans); }).join("; ");
      case "match3": return step.rounds[0].map(function (p) { return p[0] + " = " + p[1]; }).join("; ");
      case "writehome3": return "Open writing: a Northeast postcard home with 2–3 sentences. 25+ letters counts as a real entry. Teacher reviews; not auto-scored.";
      case "foodtruck": return "Hands-on: build 3 Northeast dishes from their ingredients, then match each dish to its crop/resource, climate, and cultural roots (see the dish cards).";
    }
    return oldKey(step);
  };
})();
