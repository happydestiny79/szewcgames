/* Postcard Patrol — painted-looking SVG maps. Shapes come from js/maps.js (Natural Earth, public domain).
   All labels are live SVG text (crisp, translatable, readable aloud), never baked into pictures. */
var MAPSVG = (function () {
  "use strict";
  var uid = 0;
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var PAINT = { ocean1: "#7fb6cf", ocean2: "#3f7fa8", coast: "#4a3a28", land: "#d9c48f", other: "#d8ccb0" };
  var COLORS = {
    CAN: "#e39b8b", USA: "#a9c77e", MEX: "#e9b960", CUB: "#e07a5f", BHS: "#7fa7d8", JAM: "#8cc084", HTI: "#c99ad6", DOM: "#6cc3c1", PRI: "#f2a65a",
    NAM: "#e9a978", SAM: "#9dc77a", EUR: "#c99ad6", ASI: "#e9c46a", AFR: "#e07a5f", AUS: "#f2a65a", ANT: "#eef3f6",
    NE: "#e39b8b", SE: "#e9c46a", MW: "#a9c77e", SW: "#f2a65a", W: "#86b6dc"
  };
  var NAMES = {
    CAN: "Canada", USA: "United States", MEX: "Mexico", CUB: "Cuba", BHS: "The Bahamas", JAM: "Jamaica", HTI: "Haiti", DOM: "Dominican Republic", PRI: "Puerto Rico",
    NAM: "North America", SAM: "South America", EUR: "Europe", ASI: "Asia", AFR: "Africa", AUS: "Australia", ANT: "Antarctica",
    PAC: "Pacific Ocean", ATL: "Atlantic Ocean", IND: "Indian Ocean", ARC: "Arctic Ocean", SOU: "Southern Ocean",
    NE: "Northeast", SE: "Southeast", MW: "Midwest", SW: "Southwest", W: "West"
  };

  function defs(id, extra) {
    return '<defs>' +
      '<linearGradient id="oc' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + PAINT.ocean1 + '"/><stop offset="1" stop-color="' + PAINT.ocean2 + '"/></linearGradient>' +
      '<filter id="wc' + id + '" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="4" result="n"/>' +
      '<feDisplacementMap in="SourceGraphic" in2="n" scale="2.2" xChannelSelector="R" yChannelSelector="G" result="d"/>' +
      '<feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="1" seed="9" result="g"/><feColorMatrix in="g" type="saturate" values="0" result="gg"/>' +
      '<feComposite in="gg" in2="d" operator="in" result="gr"/><feBlend in="d" in2="gr" mode="multiply" result="b"/>' +
      '<feComponentTransfer in="b"><feFuncA type="linear" slope="1"/></feComponentTransfer></filter>' +
      '<filter id="edge' + id + '"><feGaussianBlur stdDeviation="3"/></filter>' +
      '<filter id="halo' + id + '"><feMorphology operator="dilate" radius="2" in="SourceAlpha" result="t"/><feFlood flood-color="#fff8e6"/><feComposite in2="t" operator="in" result="h"/><feMerge><feMergeNode in="h"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
      (extra || "") + '</defs>';
  }
  function frame(vb, id, inner, cls, aria) {
    return '<svg class="pmap ' + (cls || "") + '" viewBox="0 0 ' + vb[0] + ' ' + vb[1] + '" role="img" aria-label="' + esc(aria || "Map") + '" xmlns="http://www.w3.org/2000/svg">' + defs(id) +
      '<rect width="' + vb[0] + '" height="' + vb[1] + '" fill="url(#oc' + id + ')"/>' +
      '<image href="assets/img/art/parchment.webp" width="' + vb[0] + '" height="' + vb[1] + '" preserveAspectRatio="none" opacity=".33" style="mix-blend-mode:multiply"/>' +
      inner +
      '<rect x="1.5" y="1.5" width="' + (vb[0] - 3) + '" height="' + (vb[1] - 3) + '" fill="none" stroke="#5b4630" stroke-width="3" rx="6"/></svg>';
  }
  function land(d, fill, id, attrs) {
    if (typeof MAPSVG !== "undefined" && MAPSVG.lite) return '<g ' + (attrs || "") + '><path d="' + d + '" fill="' + fill + '" stroke="' + PAINT.coast + '" stroke-width="1.2" stroke-linejoin="round"/></g>';
    return '<g ' + (attrs || "") + '><path d="' + d + '" fill="' + fill + '" filter="url(#wc' + id + ')"/>' +
      '<path d="' + d + '" fill="none" stroke="rgba(74,58,40,.35)" stroke-width="6" filter="url(#edge' + id + ')"/>' +
      '<path d="' + d + '" fill="none" stroke="' + PAINT.coast + '" stroke-width="1.4" stroke-linejoin="round"/></g>';
  }
  function label(x, y, text, size, id, opts) {
    opts = opts || {};
    return '<text class="mlabel' + (opts.cls ? " " + opts.cls : "") + '" x="' + x + '" y="' + y + '" font-size="' + size + '" text-anchor="middle" dominant-baseline="middle" filter="url(#halo' + id + ')"' +
      (opts.italic ? ' font-style="italic"' : "") + ' fill="' + (opts.fill || "#2b2118") + '" font-weight="' + (opts.weight || 800) + '">' + esc(text) + '</text>';
  }
  function star(x, y, r, fill) {
    var p = [];
    for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; p.push((x + rr * Math.cos(a)).toFixed(1) + "," + (y + rr * Math.sin(a)).toFixed(1)); }
    return '<polygon points="' + p.join(" ") + '" fill="' + (fill || "#c0392b") + '" stroke="#fff" stroke-width="2"/>';
  }
  function graticule(vb, step) {
    var s = "";
    for (var x = step; x < vb[0]; x += step) s += "M" + x + " 0V" + vb[1];
    for (var y = step; y < vb[1]; y += step) s += "M0 " + y + "H" + vb[0];
    return '<path d="' + s + '" stroke="rgba(255,255,255,.18)" stroke-width="1" fill="none"/>';
  }

  /* ---------- World (equirectangular) ---------- */
  function world(o) {
    o = o || {}; var id = "w" + (++uid), M = MAPS.world, s = graticule(M.vb, 1000 / 12);
    Object.keys(M.cont).forEach(function (k) {
      s += land(M.cont[k], COLORS[k], id, 'data-target="' + k + '" class="tgt"');
    });
    if (o.labels) {
      var L = M.labels;
      ["NAM", "SAM", "EUR", "ASI", "AFR", "AUS", "ANT"].forEach(function (k) { s += label(L[k][0], L[k][1], NAMES[k], k === "EUR" ? 15 : 18, id); });
      [["PAC", L.PAC], ["PAC", L.PAC2], ["ATL", L.ATL], ["IND", L.IND], ["ARC", L.ARC], ["SOU", L.SOU]].forEach(function (p) {
        s += label(p[1][0], p[1][1], NAMES[p[0]], 15, id, { italic: true, fill: "#123a5c", weight: 700 });
      });
    }
    if (o.hits) Object.keys(M.hit).forEach(function (k) {
      if (o.hits.indexOf(k.replace("2", "")) < 0) return;
      var h = M.hit[k]; s += '<circle class="hit" data-target="' + k.replace("2", "") + '" cx="' + h[0] + '" cy="' + h[1] + '" r="' + h[2] + '"/>';
    });
    s += '<g class="placed"></g>';
    return frame(M.vb, id, s, "world " + (o.cls || ""), "World map with continents and oceans");
  }

  /* ---------- Mercator (distortion) ---------- */
  function merc() {
    var id = "m" + (++uid), M = MAPS.merc, s = graticule(M.vb, 1000 / 12);
    s += land(M.land, "#b9c98f", id) + land(M.GRL, "#f4f7fa", id) + land(M.AFR, "#e0904a", id);
    s += label(375, 95, "Greenland", 26, id) + label(530, 470, "Africa", 30, id);
    return frame(M.vb, id, s, "merc", "Flat world map. Greenland and Africa look close in size.");
  }

  /* ---------- North America ---------- */
  function na(o) {
    o = o || {}; var id = "n" + (++uid), M = MAPS.na, s = "";
    s += land(M.other, PAINT.other, id);
    Object.keys(M.countries).forEach(function (k) {
      s += land(M.countries[k], COLORS[k], id, 'data-target="' + k + '" class="tgt"');
    });
    s += '<path d="' + M.lakes + '" fill="' + PAINT.ocean1 + '" stroke="' + PAINT.coast + '" stroke-width="1"/>';
    if (o.states) s += '<path d="' + M.stateLines + '" fill="none" stroke="rgba(74,58,40,.35)" stroke-width="1"/>';
    var L = M.labels;
    s += label(L.PAC[0] + 70, L.PAC[1], "Pacific Ocean", 24, id, { italic: true, fill: "#123a5c", weight: 700 });
    s += label(L.ATL[0] + 20, L.ATL[1], "Atlantic Ocean", 24, id, { italic: true, fill: "#123a5c", weight: 700 });
    s += label(L.ARC[0] + 80, L.ARC[1] + 22, "Arctic Ocean", 22, id, { italic: true, fill: "#123a5c", weight: 700 });
    s += label(L.CAR[0], L.CAR[1] + 40, "Caribbean Sea", 20, id, { italic: true, fill: "#123a5c", weight: 700 });
    if (o.labels) {
      s += label(L.CAN[0], L.CAN[1], "Canada", 34, id) + label(L.USA[0], L.USA[1], "United States", 32, id) + label(L.MEX[0], L.MEX[1], "Mexico", 28, id);
    }
    if (o.box) s += '<path d="' + M.caribBox + '" fill="none" stroke="#c0392b" stroke-width="4" stroke-dasharray="10 6"/>';
    if (o.tampa) s += star(L.tampa[0], L.tampa[1], 13);
    if (o.hits) Object.keys(M.hit).forEach(function (k) { var h = M.hit[k]; s += '<circle class="hit" data-target="' + k + '" cx="' + h[0] + '" cy="' + h[1] + '" r="' + h[2] + '"/>'; });
    s += '<g class="placed"></g>';
    return frame(M.vb, id, s, "na " + (o.cls || ""), "Map of North America");
  }

  /* ---------- Caribbean zoom ---------- */
  function carib(o) {
    o = o || {}; var id = "c" + (++uid), M = MAPS.carib, s = "";
    s += land(M.other, PAINT.other, id);
    Object.keys(M.countries).forEach(function (k) {
      var isT = ["CUB", "BHS", "JAM", "HTI", "DOM", "PRI"].indexOf(k) >= 0;
      s += land(M.countries[k], isT ? COLORS[k] : PAINT.other, id, isT ? 'data-target="' + k + '" class="tgt"' : "");
    });
    var L = M.labels;
    s += label(L.FL[0] + 10, L.FL[1], "Florida (U.S.)", 22, id, { weight: 700 });
    s += label(L.ATL[0], L.ATL[1], "Atlantic Ocean", 24, id, { italic: true, fill: "#123a5c", weight: 700 });
    s += label(L.CAR[0], L.CAR[1], "Caribbean Sea", 24, id, { italic: true, fill: "#123a5c", weight: 700 });
    if (o.labels) {
      var H = M.hit, off = { CUB: [0, -8], BHS: [40, -30], JAM: [0, 48], HTI: [-30, 58], DOM: [40, 58], PRI: [10, 44] };
      Object.keys(H).forEach(function (k) { s += label(H[k][0] + off[k][0], H[k][1] + off[k][1], NAMES[k], 22, id); });
      s += label((H.HTI[0] + H.DOM[0]) / 2, H.HTI[1] - 62, "Hispaniola", 18, id, { italic: true, weight: 700, fill: "#5b4630" });
    }
    if (o.hits) Object.keys(M.hit).forEach(function (k) { var h = M.hit[k]; s += '<circle class="hit" data-target="' + k + '" cx="' + h[0] + '" cy="' + h[1] + '" r="' + h[2] + '"/>'; });
    s += '<g class="placed"></g>';
    return frame(M.vb, id, s, "carib " + (o.cls || ""), "Map of the Caribbean");
  }

  /* ---------- U.S. regions ---------- */
  function regions(o) {
    o = o || {}; var id = "r" + (++uid), M = MAPS.regions, s = "";
    M.insetBoxes.forEach(function (b) { s += '<rect x="' + b[0] + '" y="' + b[1] + '" width="' + b[2] + '" height="' + b[3] + '" fill="rgba(255,255,255,.18)" stroke="#5b4630" stroke-width="2" rx="4"/>'; });
    Object.keys(M.regions).forEach(function (k) {
      s += land(M.regions[k], o.blank ? "#e8dcc0" : COLORS[k], id, 'data-target="' + k + '" class="tgt"');
    });
    var st = "";
    Object.keys(M.states).forEach(function (n) { st += M.states[n]; });
    s += '<path d="' + st + '" fill="none" stroke="rgba(74,58,40,.45)" stroke-width=".9"/>';
    Object.keys(M.regions).forEach(function (k) { s += '<path d="' + M.regions[k] + '" fill="none" stroke="#3b2c1c" stroke-width="2.4" pointer-events="none"/>'; });
    var L = M.labels;
    s += label(L.AK[0] - 20, L.AK[1] - 55, "Alaska", 16, id, { weight: 700 }) + label(L.HI[0] - 10, L.HI[1] - 30, "Hawaii", 16, id, { weight: 700 });
    if (o.labels) ["NE", "SE", "MW", "SW", "W"].forEach(function (k) { s += label(L[k][0], L[k][1], NAMES[k], 30, id); });
    s += star(L.tampa[0], L.tampa[1], 12);
    s += label(L.tampa[0] - 50, L.tampa[1] + 4, "Tampa", 18, id, { weight: 800 });
    s += '<g class="placed"></g>';
    return frame(M.vb, id, s, "regions " + (o.cls || ""), "Map of the five regions of the United States");
  }

  /* ---------- Florida / Tampa Bay (scale) ---------- */
  function scalemap(which, o) {
    o = o || {}; var id = "s" + (++uid), M = which === "tampabay" ? MAPS.tampabay : MAPS.florida, s = "";
    if (which === "tampabay") s += land(M.land, "#c9d79a", id);
    else s += land(M.nbr, PAINT.other, id) + land(M.fl, "#c9d79a", id);
    if (which !== "tampabay") {
      s += label(470, 40, "Georgia", 24, id, { weight: 700, fill: "#5b4630" }) + label(150, 60, "Alabama", 22, id, { weight: 700, fill: "#5b4630" });
      s += label(948, 470, "Atlantic", 20, id, { italic: true, fill: "#123a5c", weight: 700 }) + label(948, 494, "Ocean", 20, id, { italic: true, fill: "#123a5c", weight: 700 });
    } else {
      s += label(560, 700, "Tampa Bay", 28, id, { italic: true, fill: "#123a5c", weight: 700 });
    }
    s += '<g class="ruler"></g>';
    var C = M.cities;
    Object.keys(C).forEach(function (n) {
      var c = C[n], hl = o.hl && o.hl.indexOf(n) >= 0;
      var dx = (c[0] > M.vb[0] - 160) ? -16 : 16, anchor = dx < 0 ? "end" : "start";
      s += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + (hl ? 11 : 8) + '" fill="' + (hl ? "#c0392b" : "#2b2118") + '" stroke="#fff" stroke-width="3"/>' +
        '<text class="mlabel city" x="' + (c[0] + dx) + '" y="' + (c[1] + 6) + '" font-size="' + (hl ? 30 : 24) + '" text-anchor="' + anchor + '" filter="url(#halo' + id + ')" font-weight="' + (hl ? 900 : 700) + '" fill="#2b2118">' + esc(n) + '</text>';
    });
    if (o.bar) {
      var px = o.bar * M.pxPerMile, x0 = 40, y0 = M.vb[1] - 50;
      s += '<g class="barscale" transform="translate(' + x0 + ',' + y0 + ')"><rect x="-12" y="-44" width="' + (px * 2 + 70) + '" height="76" rx="10" fill="rgba(255,248,230,.92)" stroke="#5b4630" stroke-width="2"/>' +
        '<rect x="0" y="0" width="' + px + '" height="14" fill="#2b2118"/><rect x="' + px + '" y="0" width="' + px + '" height="14" fill="#fff" stroke="#2b2118" stroke-width="2"/>' +
        '<text x="0" y="-12" font-size="22" font-weight="800" fill="#2b2118">0</text><text x="' + px + '" y="-12" font-size="22" font-weight="800" text-anchor="middle" fill="#2b2118">' + o.bar + '</text>' +
        '<text x="' + (px * 2) + '" y="-12" font-size="22" font-weight="800" text-anchor="middle" fill="#2b2118">' + (o.bar * 2) + ' miles</text></g>';
    }
    if (o.words) {
      s += '<g transform="translate(30,' + (M.vb[1] - 90) + ')"><rect width="420" height="64" rx="10" fill="rgba(255,248,230,.94)" stroke="#5b4630" stroke-width="2"/>' +
        '<text x="210" y="41" font-size="28" font-weight="800" text-anchor="middle" fill="#2b2118">' + esc(o.words) + '</text></g>';
    }
    // compass
    s += '<g transform="translate(' + (M.vb[0] - 70) + ',' + (which === "tampabay" ? 70 : M.vb[1] - 80) + ')"><circle r="44" fill="rgba(255,248,230,.9)" stroke="#5b4630" stroke-width="2"/><path d="M0 -36 L10 0 L0 36 L-10 0Z" fill="#2b2118"/><path d="M0 -36 L10 0 L-10 0Z" fill="#c0392b"/><text y="-12" x="0" dy="-30" font-size="22" text-anchor="middle" font-weight="900" fill="#2b2118">N</text></g>';
    return frame(M.vb, id, s, "scalemap " + which, which === "tampabay" ? "Zoomed-in map of Tampa Bay" : "Map of Florida");
  }

  /* ---------- Town map (made-up Pelican Bay) ---------- */
  var TOWN = {
    po: [512, 395], forest: [512, 70], market: [150, 655], lighthouse: [810, 700], school: [145, 415], farm: [215, 125], beach: [530, 760], pier: [715, 862], pond: [790, 275]
  };
  function keySym(kind, x, y, s) {
    s = s || 1;
    if (kind === "env") return '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')"><rect x="-22" y="-15" width="44" height="30" rx="4" fill="#fff8e6" stroke="#8a2b1f" stroke-width="3"/><path d="M-22 -15 L0 4 L22 -15" fill="none" stroke="#8a2b1f" stroke-width="3"/></g>';
    if (kind === "anchor") return '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')"><circle r="24" fill="#fff8e6" stroke="#1f4e79" stroke-width="3"/><path d="M0 -14 V14 M-10 -6 H10 M-13 4 Q-12 16 0 16 Q12 16 13 4" fill="none" stroke="#1f4e79" stroke-width="4" stroke-linecap="round"/><circle cy="-15" r="4" fill="none" stroke="#1f4e79" stroke-width="3"/></g>';
    if (kind === "star") return '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')">' + star(0, 0, 22, "#d4a017") + '</g>';
    return "";
  }
  function town(o) {
    o = o || {}; var id = "t" + (++uid), pad = o.grid ? 70 : 0, W = 1024, s = "";
    s += '<image href="assets/img/art/townmap.webp" x="0" y="0" width="1024" height="1024"/>';
    if (o.grid) {
      var g = "";
      for (var i = 1; i < 4; i++) g += "M" + (i * 256) + " 0V1024M0 " + (i * 256) + "H1024";
      s += '<path d="' + g + '" stroke="#fff8e6" stroke-width="7" opacity=".9"/><path d="' + g + '" stroke="#2b2118" stroke-width="3"/>';
      ["A", "B", "C", "D"].forEach(function (L, i) { s += '<text x="' + (i * 256 + 128) + '" y="-24" font-size="46" font-weight="900" text-anchor="middle" fill="#2b2118">' + L + '</text>'; });
      [1, 2, 3, 4].forEach(function (n, i) { s += '<text x="-36" y="' + (i * 256 + 144) + '" font-size="46" font-weight="900" text-anchor="middle" fill="#2b2118">' + n + '</text>'; });
    }
    if ((!o.grid || o.title) && !o.notitle) {
      s += '<g transform="translate(512,52)"><path d="M-230 -34 H230 L205 0 L230 34 H-230 L-205 0Z" fill="#8a2b1f" stroke="#5b1a12" stroke-width="3"/><text y="12" font-size="38" font-weight="900" text-anchor="middle" fill="#fff8e6">Map of Pelican Bay</text></g>';
    }
    if (o.compass !== false) {
      s += '<g transform="translate(' + (o.grid ? 905 : 920) + ',' + (o.grid ? 905 : 150) + ')"><circle r="78" fill="rgba(255,248,230,.85)" stroke="#5b4630" stroke-width="3"/><image href="assets/img/art/compass.webp" x="-70" y="-70" width="140" height="140"/>' +
        '<text y="-82" font-size="30" font-weight="900" text-anchor="middle" fill="#2b2118" filter="url(#halo' + id + ')">N</text><text y="104" font-size="30" font-weight="900" text-anchor="middle" fill="#2b2118" filter="url(#halo' + id + ')">S</text>' +
        '<text x="96" y="10" font-size="30" font-weight="900" text-anchor="middle" fill="#2b2118" filter="url(#halo' + id + ')">E</text><text x="-96" y="10" font-size="30" font-weight="900" text-anchor="middle" fill="#2b2118" filter="url(#halo' + id + ')">W</text></g>';
    }
    if (o.key !== false) {
      s += '<g transform="translate(18,' + (o.grid ? 780 : 822) + ')"><rect width="300" height="' + (o.grid ? 226 : 184) + '" rx="12" fill="rgba(255,248,230,.94)" stroke="#5b4630" stroke-width="3"/>' +
        '<text x="150" y="38" font-size="30" font-weight="900" text-anchor="middle" fill="#2b2118">Map Key</text>' +
        keySym("star", 40, 76, .9) + '<text x="76" y="86" font-size="26" fill="#2b2118" font-weight="700">Post office</text>' +
        keySym("anchor", 40, 130, .85) + '<text x="76" y="140" font-size="26" fill="#2b2118" font-weight="700">Boat dock</text>' +
        (o.grid ? keySym("env", 40, 184, .9) + '<text x="76" y="194" font-size="26" fill="#2b2118" font-weight="700">Lost postcard</text>' : "") + '</g>';
      s += keySym("star", TOWN.po[0], TOWN.po[1] - 92, 1);
      s += keySym("anchor", 680, 905, 1);
    }
    if (o.scale !== false && !o.grid) {
      s += '<g transform="translate(700,990)"><rect x="-14" y="-40" width="300" height="56" rx="10" fill="rgba(255,248,230,.92)" stroke="#5b4630" stroke-width="2"/><rect x="0" y="-8" width="120" height="12" fill="#2b2118"/><rect x="120" y="-8" width="120" height="12" fill="#fff" stroke="#2b2118" stroke-width="2"/>' +
        '<text x="0" y="-16" font-size="20" font-weight="800" fill="#2b2118">0</text><text x="240" y="-16" font-size="20" font-weight="800" text-anchor="middle" fill="#2b2118">1 mile</text></g>';
    }
    if (o.callouts) {
      var co = [["Title", 512, 125], ["Compass rose", 920, 262], ["Map key", 168, 800], ["Scale", 840, 930]];
      co.forEach(function (c) {
        s += '<g class="callout"><rect x="' + (c[1] - c[0].length * 11 - 16) + '" y="' + (c[2] - 26) + '" width="' + (c[0].length * 22 + 32) + '" height="50" rx="25" fill="#ffb703" stroke="#2b2118" stroke-width="3"/><text x="' + c[1] + '" y="' + (c[2] + 9) + '" font-size="28" font-weight="900" text-anchor="middle" fill="#2b2118">' + c[0] + '</text></g>';
      });
    }
    s += '<g class="marks"></g>';
    if (o.grid) {
      s += '<g class="cells">';
      for (var r = 0; r < 4; r++) for (var c = 0; c < 4; c++) {
        var nm = "ABCD"[c] + (r + 1);
        s += '<rect class="cell" data-cell="' + nm + '" x="' + (c * 256) + '" y="' + (r * 256) + '" width="256" height="256" tabindex="-1" aria-label="Box ' + nm + '"/>';
      }
      s += '</g>';
    }
    var vb = o.grid ? "-70 -70 1100 1100" : "0 0 1024 1024";
    return '<svg class="pmap town' + (o.grid ? " gridded" : "") + '" viewBox="' + vb + '" role="img" aria-label="Map of Pelican Bay, a made-up town" xmlns="http://www.w3.org/2000/svg">' + defs(id) +
      (o.grid ? '<rect x="-70" y="-70" width="1100" height="1100" fill="#efe1bf" rx="12"/>' : "") + s + '</svg>';
  }

  /* ---------- compass lesson art ---------- */
  function compass(o) {
    o = o || {}; var id = "k" + (++uid), s = "";
    s += '<image href="assets/img/art/compass.webp" x="70" y="70" width="460" height="460"/>';
    var L = [["N", 300, 46, 52], ["S", 300, 572, 52], ["E", 566, 312, 52], ["W", 34, 312, 52], ["NE", 482, 120, 32], ["SE", 482, 500, 32], ["SW", 118, 500, 32], ["NW", 118, 120, 32]];
    L.forEach(function (l) { s += '<text x="' + l[1] + '" y="' + l[2] + '" font-size="' + l[3] + '" font-weight="900" text-anchor="middle" dominant-baseline="middle" fill="' + (l[0].length === 1 ? "#8a2b1f" : "#1f4e79") + '" filter="url(#halo' + id + ')">' + l[0] + '</text>'; });
    return '<svg class="pmap compassart" viewBox="0 0 600 600" role="img" aria-label="Compass rose with north, east, south, west, and the in-between directions" xmlns="http://www.w3.org/2000/svg">' + defs(id) +
      '<rect width="600" height="600" rx="20" fill="#efe1bf"/><image href="assets/img/art/parchment.webp" width="600" height="600" opacity=".7"/>' + s + '</svg>';
  }

  /* ---------- Pelican Isle (map types) ---------- */
  var TYPES = {
    physical: { title: "Physical map", img: "assets/img/maps/island_physical.webp" },
    political: { title: "Political map", img: "assets/img/maps/island_political.webp" },
    elevation: { title: "Elevation map", img: "assets/img/maps/island_elevation.webp" },
    population: { title: "Population map", img: "assets/img/maps/island_population.webp" }
  };
  function island(kind, o) {
    o = o || {}; var id = "i" + (++uid), I = ISLAND, T = I.towns, s = "";
    s += '<image href="' + TYPES[kind].img + '" width="700" height="700"/>';
    function t(x, y, txt, size, fill, it) { return '<text x="' + x + '" y="' + y + '" font-size="' + size + '" font-weight="800" text-anchor="middle" fill="' + (fill || "#2b2118") + '"' + (it ? ' font-style="italic"' : "") + ' filter="url(#halo' + id + ')">' + esc(txt) + '</text>'; }
    if (kind === "physical") {
      s += '<path d="M' + I.peak[0] + ' ' + (I.peak[1] - 10) + ' l-22 34 h44z" fill="#6b4a2f" stroke="#fff" stroke-width="2"/>' + t(I.peak[0], I.peak[1] - 22, "Mount Pelican", 26);
      s += t(I.riverMid[0] + 70, I.riverMid[1] + 10, "Pelican River", 22, "#123a5c", true);
      s += t(120, 640, "Sea", 26, "#123a5c", true);
    } else if (kind === "political") {
      s += star(T.capital[0], T.capital[1], 16) + t(T.capital[0], T.capital[1] + 38, "Pelican City (capital)", 22);
      [["port", "Port Pip"], ["town1", "Sandy Shores"], ["town2", "Pine Hill"], ["town3", "Gator Grove"]].forEach(function (p) {
        var c = T[p[0]]; s += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="8" fill="#2b2118" stroke="#fff" stroke-width="3"/>' + t(c[0], c[1] - 16, p[1], 20);
      });
      s += t(232, 262, "Hill County", 22, "#7a2333") + t(440, 318, "Pine County", 22, "#7a2333") + t(330, 570, "Bay County", 22, "#7a2333");
    } else if (kind === "elevation") {
      var b = I.bands.slice().reverse(), lbl = ["Highest", "", "", "", "Lowest"];
      s += '<g transform="translate(520,470)"><rect width="168" height="218" rx="10" fill="rgba(255,248,230,.94)" stroke="#5b4630" stroke-width="2"/>' + '<text x="84" y="28" font-size="20" font-weight="900" text-anchor="middle" fill="#2b2118">Map Key</text>';
      b.forEach(function (x, i) { s += '<rect x="14" y="' + (40 + i * 34) + '" width="40" height="28" fill="' + x[1] + '" stroke="#2b2118"/>' + (lbl[i] ? '<text x="62" y="' + (60 + i * 34) + '" font-size="18" font-weight="800" fill="#2b2118">' + lbl[i] + '</text>' : ""); });
      s += '</g>';
    } else if (kind === "population") {
      s += '<g transform="translate(500,600)"><rect width="190" height="88" rx="10" fill="rgba(255,248,230,.94)" stroke="#5b4630" stroke-width="2"/><text x="95" y="28" font-size="20" font-weight="900" text-anchor="middle" fill="#2b2118">Map Key</text><circle cx="30" cy="58" r="6" fill="#b22234"/><text x="46" y="65" font-size="19" font-weight="800" fill="#2b2118">= 100 people</text></g>';
      s += star(T.capital[0], T.capital[1] - 44, 10, "#d4a017");
    }
    if (o.title) s += '<g><rect x="150" y="10" width="400" height="50" rx="12" fill="#8a2b1f"/><text x="350" y="45" font-size="28" font-weight="900" text-anchor="middle" fill="#fff8e6">' + esc(TYPES[kind].title) + '</text></g>';
    return '<svg class="pmap island ' + kind + '" viewBox="0 0 700 700" role="img" aria-label="' + esc((o.title ? TYPES[kind].title + " of " : "A map of ") + "Pelican Isle") + '" xmlns="http://www.w3.org/2000/svg">' + defs(id) + s + '</svg>';
  }

  return { world: world, merc: merc, na: na, carib: carib, regions: regions, scalemap: scalemap, town: town, compass: compass, island: island,
    TOWN: TOWN, TYPES: TYPES, NAMES: NAMES, COLORS: COLORS, keySym: keySym, star: star, esc: esc,
    _h: { defs: defs, frame: frame, land: land, label: label, star: star, graticule: graticule, PAINT: PAINT, nextId: function (p) { return p + (++uid); } } };
})();
