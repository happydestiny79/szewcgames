/* Postcard Patrol — Chapter 2 maps and charts (Southeast region, Florida detail, climate graph).
   Shapes come from js/maps-ch2.js (Natural Earth + U.S. Census Bureau). Labels are live SVG text, never baked into pictures. */
(function () {
  "use strict";
  var H = MAPSVG._h, esc = MAPSVG.esc, defs = H.defs, frame = H.frame, land = H.land, label = H.label, star = H.star;
  var WATER = { italic: true, fill: "#123a5c", weight: 700 };
  var SE_COLORS = { AL: "#e9b960", AR: "#a9c77e", DE: "#e39b8b", FL: "#f2a65a", GA: "#8cc084", KY: "#e9c46a", LA: "#c99ad6", MD: "#7fa7d8",
    MS: "#6cc3c1", NC: "#e07a5f", SC: "#e9c46a", TN: "#86b6dc", VA: "#a9c77e", WV: "#e9a978" };
  var SE_NAMES = { AL: "Alabama", AR: "Arkansas", DE: "Delaware", FL: "Florida", GA: "Georgia", KY: "Kentucky", LA: "Louisiana", MD: "Maryland",
    MS: "Mississippi", NC: "North Carolina", SC: "South Carolina", TN: "Tennessee", VA: "Virginia", WV: "West Virginia" };
  var SHORT = { NC: "N. Carolina", SC: "S. Carolina", WV: "W. Va.", DE: "Del.", MD: "Md." };
  var C2NAMES = { ATL: "Atlantic Ocean", GULF: "Gulf of America", OKEE: "Lake Okeechobee", STJ: "St. Johns River", KEYS: "Florida Keys",
    APP: "Appalachian Mountains", MISS: "Mississippi River", EVER: "Everglades", OKEF: "Okefenokee Swamp", PEN: "Peninsula", PAN: "Panhandle" };
  Object.keys(SE_NAMES).forEach(function (k) { C2NAMES[k] = SE_NAMES[k]; });

  /* little painted map symbols (also used in the map key) */
  function mountain(x, y, s) {
    s = s || 1;
    return '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')"><path d="M-16 10 L-4 -12 L3 -2 L8 -9 L18 10Z" fill="#9b7653" stroke="#4a3a28" stroke-width="1.6" stroke-linejoin="round"/>' +
      '<path d="M-4 -12 L-8 -4 L-4 -6 L-1 -3 L1 -7Z" fill="#fff8e6" opacity=".9"/></g>';
  }
  function tuft(x, y, s) {
    s = s || 1;
    return '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')" stroke="#2f6b3a" stroke-width="2" stroke-linecap="round" fill="none"><path d="M-8 6 Q-9 -2 -12 -6M-3 6 Q-3 -4 -4 -10M2 6 Q3 -3 6 -8M7 6 Q9 0 12 -4"/><path d="M-14 7 H14" stroke="#3f7fa8" stroke-width="2.4"/></g>';
  }
  function pin(x, y, n, state) {
    var fill = state === "done" ? "#1b9e5a" : state === "next" ? "#c0392b" : "#8a7a66";
    return '<g class="trail-pin ' + (state || "") + '" transform="translate(' + x + ',' + y + ')"><path d="M0 0 C-14 -16 -16 -24 -16 -30 A16 16 0 1 1 16 -30 C16 -24 14 -16 0 0Z" fill="' + fill + '" stroke="#fff8e6" stroke-width="3"/>' +
      '<text y="-24" font-size="17" font-weight="900" text-anchor="middle" fill="#fff">' + (state === "done" ? "✓" : n) + '</text></g>';
  }
  function keyBox(x, y, rows, id, w) {
    w = w || 250;
    var h = 40 + rows.length * 34, s = '<g class="mapkey" transform="translate(' + x + ',' + y + ')"><rect width="' + w + '" height="' + h + '" rx="10" fill="rgba(255,248,230,.94)" stroke="#5b4630" stroke-width="2"/>' +
      '<text x="' + (w / 2) + '" y="27" font-size="21" font-weight="900" text-anchor="middle" fill="#2b2118">Map Key</text>';
    rows.forEach(function (r, i) { s += '<g transform="translate(30,' + (56 + i * 34) + ')">' + r[0] + '</g><text x="56" y="' + (63 + i * 34) + '" font-size="19" font-weight="800" fill="#2b2118">' + esc(r[1]) + '</text>'; });
    return s + '</g>';
  }

  /* ---------- Southeast region ---------- */
  function se(o) {
    o = o || {}; var id = H.nextId("se"), M = MAPS.se, s = "", hits = o.hits || [];
    s += land(M.other, H.PAINT.other, id);
    Object.keys(M.states).forEach(function (k) {
      var t = hits.indexOf(k) >= 0, fill = o.blank ? (k === "DE" || k === "MD" ? "#e3d6b8" : "#efe3c4") : o.phys ? "#cfdc9f" : SE_COLORS[k];
      if (o.hl && o.hl.indexOf(k) >= 0) fill = "#f2a65a";
      s += land(M.states[k], fill, id, (t ? 'data-target="' + k + '" class="tgt"' : 'data-state="' + k + '"'));
    });
    s += '<path d="' + M.lakes + '" fill="#7fb6cf" stroke="#4a3a28" stroke-width="1"/>';
    if (o.phys || o.rivers) {
      s += '<path d="' + M.rivers.MISS + '" fill="none" stroke="#3f7fa8" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>';
      s += '<path d="' + M.rivers.STJ + '" fill="none" stroke="#3f7fa8" stroke-width="3" stroke-linecap="round"/>';
    }
    var P = M.pts;
    if (o.phys) {
      var R = M.ridge;
      var n = 0;
      for (var i = 0; i < R.length - 1; i++) {
        var dx = R[i + 1][0] - R[i][0], dy = R[i + 1][1] - R[i][1], L = Math.sqrt(dx * dx + dy * dy) || 1, nx = -dy / L, ny = dx / L;
        for (var t2 = 0; t2 < 1; t2 += 0.5) { var off = (n++ % 2 ? 1 : -1) * 16; s += mountain(R[i][0] + dx * t2 + nx * off, R[i][1] + dy * t2 + ny * off, 1.25 + (n % 3) * 0.15); }
      }
      [[0, 0], [-18, 12], [16, 10], [-6, 24], [22, -8]].forEach(function (d) { s += tuft(P.EVER[0] + d[0], P.EVER[1] + d[1], 1.1); s += tuft(P.OKEF[0] + d[0] * 0.7, P.OKEF[1] + d[1] * 0.7, 0.9); });
      s += '<g transform="translate(' + P.MITCH[0] + ',' + P.MITCH[1] + ')"><polygon points="0,-11 3,-3 11,-3 5,2 7,10 0,5 -7,10 -5,2 -11,-3 -3,-3" fill="#c0392b" stroke="#fff" stroke-width="2"/></g>';
      if (o.labels) {
        s += label(P.APP2[0] + 70, P.APP2[1] - 26, "Appalachian Mts.", 21, id, { weight: 800, fill: "#4a3a28" });
        s += label(P.MITCH[0] + 40, P.MITCH[1] + 30, "Mount Mitchell", 17, id, { weight: 700 });
        s += label(P.EVER[0] - 30, P.EVER[1] + 46, "Everglades", 19, id, { weight: 800, fill: "#2f6b3a" });
        s += label(P.OKEF[0] + 10, P.OKEF[1] - 30, "Okefenokee Swamp", 17, id, { weight: 800, fill: "#2f6b3a" });
        s += label(P.MISSL[0] - 20, P.MISSL[1], "Mississippi River", 19, id, WATER);
      }
      if (o.key !== false) s += keyBox(18, M.vb[1] - 196, [[mountain(0, 0, 0.8), "mountains"], [tuft(0, 0, 0.9), "wetland / swamp"], ['<path d="M-14 0 Q-4 -8 6 0 T16 0" stroke="#3f7fa8" stroke-width="5" fill="none"/>', "river"], ['<polygon points="0,-11 3,-3 11,-3 5,2 7,10 0,5 -7,10 -5,2 -11,-3 -3,-3" fill="#c0392b" stroke="#fff" stroke-width="2"/>', "highest peak"]], id);
    }
    s += label(430, 900, "Gulf of America", 28, id, WATER);
    s += label(915, 600, "Atlantic", 28, id, WATER) + label(915, 632, "Ocean", 28, id, WATER);
    if (o.labels && !o.phys) Object.keys(M.labels).forEach(function (k) {
      var L = M.labels[k], small = k === "DE" || k === "MD";
      s += label(L[0], L[1], small ? SHORT[k] : (SHORT[k] && o.short ? SHORT[k] : SE_NAMES[k]), small ? 17 : k === "FL" ? 30 : 25, id, { weight: 800 });
    });
    if (o.smallLabels) ["DE", "MD"].forEach(function (k) { var L = M.labels[k]; s += label(L[0], L[1], SHORT[k], 17, id, { weight: 800 }); });
    if (o.caps) Object.keys(M.caps).forEach(function (k) {
      var c = M.caps[k], fl = k === "FL";
      s += star(c.xy[0], c.xy[1], fl ? 13 : 9, fl ? "#c0392b" : "#8a2b1f");
      if (o.capNames !== false && (fl || o.capNames === "all")) s += label(c.xy[0], c.xy[1] + (fl ? 28 : 21), c.name, fl ? 24 : 17, id, { weight: 800 });
    });
    if (o.caps && o.capKey !== false) s += keyBox(18, M.vb[1] - 128, [[star(0, 0, 11, "#8a2b1f"), "state capital"], ['<circle r="7" fill="#2b2118" stroke="#fff" stroke-width="2"/>', "city"]], id);
    if (o.route) {
      var pts = o.route.map(function (r) { return P[r.pt]; });
      s += '<path d="M' + pts.map(function (p) { return p[0] + " " + p[1]; }).join(" L") + '" fill="none" stroke="#fff8e6" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" opacity=".8"/>';
      s += '<path d="M' + pts.map(function (p) { return p[0] + " " + p[1]; }).join(" L") + '" fill="none" stroke="#8a2b1f" stroke-width="4" stroke-dasharray="12 9" stroke-linecap="round" class="march"/>';
      o.route.forEach(function (r, i) { s += pin(pts[i][0], pts[i][1] - 4, i + 1, r.state); });
    }
    hits.forEach(function (k) {
      if (k === "MISS") s += '<path class="hit-line" data-target="MISS" d="' + M.rivers.MISS + '" fill="none" stroke="rgba(0,0,0,0)" stroke-width="38" stroke-linecap="round"/>';
      else if (k === "APP") M.ridge.slice(1, -1).forEach(function (p) { s += '<circle class="hit" data-target="APP" cx="' + p[0] + '" cy="' + p[1] + '" r="44"/>'; });
      else if (P[k]) s += '<circle class="hit" data-target="' + k + '" cx="' + P[k][0] + '" cy="' + P[k][1] + '" r="' + (o.hitR || 46) + '"/>';
    });
    s += '<g class="placed"></g>';
    return frame(M.vb, id, s, "semap " + (o.cls || ""), o.aria || "Map of the Southeast region of the United States");
  }

  /* ---------- Florida detail ---------- */
  var LETTERS = ["A", "B", "C", "D", "E"], ROWS = 4;
  function cellOf(xy) { var M = MAPS.fl2, cw = M.vb[0] / LETTERS.length, ch = M.vb[1] / ROWS; return LETTERS[Math.min(LETTERS.length - 1, Math.floor(xy[0] / cw))] + (Math.min(ROWS - 1, Math.floor(xy[1] / ch)) + 1); }
  function fl2(o) {
    o = o || {}; var id = H.nextId("fl"), M = MAPS.fl2, s = "", P = M.pts, hits = o.hits || [];
    s += land(M.nbr, H.PAINT.other, id) + land(M.fl, o.hlPen ? "#f2c77a" : "#c9d79a", id, hits.indexOf("PEN") >= 0 ? "" : "");
    s += '<path d="' + M.lakes + '" fill="#7fb6cf" stroke="#4a3a28" stroke-width="1.2"' + (hits.indexOf("OKEE") >= 0 ? ' data-target="OKEE" class="tgt"' : "") + '/>';
    s += '<path d="' + M.rivers.STJ + '" fill="none" stroke="#3f7fa8" stroke-width="' + (o.water ? 6 : 3.5) + '" stroke-linecap="round" stroke-linejoin="round"/>';
    s += '<path d="' + M.rivers.SUW + '" fill="none" stroke="#3f7fa8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity=".8"/>';
    s += label(470, 40, "Georgia", 24, id, { weight: 700, fill: "#5b4630" }) + label(150, 60, "Alabama", 22, id, { weight: 700, fill: "#5b4630" });
    if (!o.noWaterNames) {
      s += label(P.ATL[0] + 30, P.ATL[1], "Atlantic", 24, id, WATER) + label(P.ATL[0] + 30, P.ATL[1] + 28, "Ocean", 24, id, WATER);
      s += label(P.GULF[0], P.GULF[1], "Gulf of America", 26, id, WATER);
    }
    if (o.water) {
      s += label(P.OKEE[0] - 100, P.OKEE[1] + 6, "Lake Okeechobee", 20, id, WATER);
      s += label(P.STJ[0] - 24, P.STJ[1] + 46, "St. Johns River", 19, id, WATER);
      s += label(P.KEYS[0] - 80, P.KEYS[1] - 26, "Florida Keys", 20, id, { weight: 800 });
    }
    if (o.landforms) {
      s += label(P.PEN[0] - 40, P.PEN[1] + 40, "PENINSULA", 30, id, { weight: 900, fill: "#8a2b1f" });
      s += label(P.PAN[0], P.PAN[1] + 34, "PANHANDLE", 26, id, { weight: 900, fill: "#8a2b1f" });
    }
    if (o.arrows) {
      /* water on three sides of the peninsula */
      [["M600 520 L700 520", "W"], ["M960 470 L860 470", "E"], ["M790 930 L790 840", "S"]].forEach(function (a) { s += '<path d="' + a[0] + '" stroke="#123a5c" stroke-width="7" marker-end="url(#ah' + id + ')" fill="none"/>'; });
      s = '<defs><marker id="ah' + id + '" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0 L10 5 L0 10z" fill="#123a5c"/></marker></defs>' + s;
    }
    if (o.pop) {
      var keys = Object.keys(M.pop);
      keys.forEach(function (n) { var c = M.pop[n], r = 7 + Math.sqrt(c.pop / 1000) * 0.9; s += '<circle cx="' + c.xy[0] + '" cy="' + c.xy[1] + '" r="' + r.toFixed(1) + '" fill="rgba(178,34,52,.72)" stroke="#fff" stroke-width="2.5"/>'; });
      [["Jacksonville", 30, 0], ["Miami", -34, 18], ["Tampa", -30, -10], ["Orlando", 26, -12], ["Tallahassee", 0, -26]].forEach(function (a) {
        var c = M.pop[a[0]]; s += label(c.xy[0] + a[1], c.xy[1] + a[2], a[0], 20, id, { weight: 800 }); });
      s += keyBox(24, M.vb[1] - 180, [['<circle r="9" fill="rgba(178,34,52,.72)" stroke="#fff" stroke-width="2"/>', "city"], ['<circle r="14" fill="rgba(178,34,52,.72)" stroke="#fff" stroke-width="2"/>', "bigger circle ="], ['<g></g>', "more people"]], id, 230);
    }
    if (o.cities) o.cities.forEach(function (n) {
      var c = M.cities[n], hl = o.hl && o.hl.indexOf(n) >= 0, right = c[0] > M.vb[0] - 200, dx = right ? -16 : 16;
      s += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + (hl ? 11 : 8) + '" fill="' + (hl ? "#c0392b" : "#2b2118") + '" stroke="#fff" stroke-width="3"/>' +
        '<text class="mlabel city" x="' + (c[0] + dx) + '" y="' + (c[1] + 7) + '" font-size="' + (hl ? 28 : 23) + '" text-anchor="' + (right ? "end" : "start") + '" filter="url(#halo' + id + ')" font-weight="' + (hl ? 900 : 700) + '" fill="#2b2118">' + esc(n) + '</text>';
      if (n === "Tallahassee" && o.capStar) s += star(c[0], c[1] - 24, 11, "#8a2b1f");
    });
    if (o.grid) {
      var cw = M.vb[0] / LETTERS.length, chh = M.vb[1] / ROWS, g = '<g class="fgrid">';
      for (var r = 0; r < ROWS; r++) for (var c2 = 0; c2 < LETTERS.length; c2++) g += '<rect class="cell" data-cell="' + LETTERS[c2] + (r + 1) + '" x="' + (c2 * cw) + '" y="' + (r * chh) + '" width="' + cw + '" height="' + chh + '" fill="rgba(255,255,255,0)"/>';
      for (var x = 1; x < LETTERS.length; x++) g += '<path d="M' + (x * cw) + ' 0V' + M.vb[1] + '" stroke="rgba(43,33,24,.55)" stroke-width="2.5" stroke-dasharray="10 6" pointer-events="none"/>';
      for (var y = 1; y < ROWS; y++) g += '<path d="M0 ' + (y * chh) + 'H' + M.vb[0] + '" stroke="rgba(43,33,24,.55)" stroke-width="2.5" stroke-dasharray="10 6" pointer-events="none"/>';
      LETTERS.forEach(function (L, i) { g += '<g pointer-events="none"><circle cx="' + (i * cw + cw / 2) + '" cy="26" r="20" fill="#8a2b1f"/><text x="' + (i * cw + cw / 2) + '" y="34" font-size="24" font-weight="900" text-anchor="middle" fill="#fff8e6">' + L + '</text></g>'; });
      for (var k = 0; k < ROWS; k++) g += '<g pointer-events="none"><circle cx="26" cy="' + (k * chh + chh / 2) + '" r="20" fill="#8a2b1f"/><text x="26" y="' + (k * chh + chh / 2 + 8) + '" font-size="24" font-weight="900" text-anchor="middle" fill="#fff8e6">' + (k + 1) + '</text></g>';
      s += g + '</g>';
    }
    s += '<g class="ruler"></g>';
    if (o.bar) {
      var px = o.bar * M.pxPerMile, x0 = 40, y0 = M.vb[1] - 50;
      s += '<g class="barscale" transform="translate(' + x0 + ',' + y0 + ')"><rect x="-12" y="-44" width="' + (px * 2 + 70) + '" height="76" rx="10" fill="rgba(255,248,230,.92)" stroke="#5b4630" stroke-width="2"/>' +
        '<rect x="0" y="0" width="' + px + '" height="14" fill="#2b2118"/><rect x="' + px + '" y="0" width="' + px + '" height="14" fill="#fff" stroke="#2b2118" stroke-width="2"/>' +
        '<text x="0" y="-12" font-size="22" font-weight="800" fill="#2b2118">0</text><text x="' + px + '" y="-12" font-size="22" font-weight="800" text-anchor="middle" fill="#2b2118">' + o.bar + '</text>' +
        '<text x="' + (px * 2) + '" y="-12" font-size="22" font-weight="800" text-anchor="middle" fill="#2b2118">' + (o.bar * 2) + ' miles</text></g>';
    }
    if (o.compass !== false) s += '<g transform="translate(' + (M.vb[0] - 70) + ',' + (o.grid ? 120 : 80) + ')"><circle r="44" fill="rgba(255,248,230,.9)" stroke="#5b4630" stroke-width="2"/><path d="M0 -36 L10 0 L0 36 L-10 0Z" fill="#2b2118"/><path d="M0 -36 L10 0 L-10 0Z" fill="#c0392b"/><path d="M-36 0 L0 7 L36 0 L0 -7Z" fill="#5b4630" opacity=".7"/><text y="-12" x="0" dy="-30" font-size="22" text-anchor="middle" font-weight="900" fill="#2b2118">N</text></g>';
    if (o.title) s += '<g><rect x="' + (M.vb[0] / 2 - 230) + '" y="12" width="460" height="54" rx="12" fill="#8a2b1f"/><text x="' + (M.vb[0] / 2) + '" y="49" font-size="28" font-weight="900" text-anchor="middle" fill="#fff8e6">' + esc(o.title) + '</text></g>';
    hits.forEach(function (k) {
      if (k === "STJ") s += '<path class="hit-line" data-target="STJ" d="' + M.rivers.STJ + '" fill="none" stroke="rgba(0,0,0,0)" stroke-width="44" stroke-linecap="round"/>';
      else if (k === "KEYS") s += '<ellipse class="hit" data-target="KEYS" cx="' + (P.KEYS[0] - 20) + '" cy="' + (P.KEYS[1] - 6) + '" rx="120" ry="44"/>';
      else if (k === "GULF") s += '<circle class="hit" data-target="GULF" cx="' + P.GULF[0] + '" cy="' + P.GULF[1] + '" r="120"/>';
      else if (k === "ATL") s += '<circle class="hit" data-target="ATL" cx="' + (P.ATL[0] + 30) + '" cy="' + P.ATL[1] + '" r="80"/>';
      else if (P[k]) s += '<circle class="hit" data-target="' + k + '" cx="' + P[k][0] + '" cy="' + P[k][1] + '" r="' + (k === "OKEE" ? 46 : 60) + '"/>';
    });
    s += '<g class="placed"></g><g class="marks"></g>';
    return frame(M.vb, id, s, "flmap " + (o.cls || ""), o.aria || "Map of Florida");
  }

  /* ---------- Climate bar graph: Miami monthly rain (NOAA NCEI 1991–2020 normals, Miami Intl. Airport) ---------- */
  var MIAMI_RAIN = [1.83, 2.15, 2.46, 3.36, 6.32, 10.51, 7.36, 9.58, 10.22, 7.65, 3.53, 2.44];
  var MON = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"], MONTH = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  function rainChart(o) {
    o = o || {}; var W = 1000, Ht = 640, x0 = 110, y0 = 540, cw = 70, sc = 42, s = "";
    s += '<rect width="' + W + '" height="' + Ht + '" rx="14" fill="#fff8e6"/><image href="assets/img/art/parchment.webp" width="' + W + '" height="' + Ht + '" preserveAspectRatio="none" opacity=".45" style="mix-blend-mode:multiply"/>';
    s += '<text x="' + (W / 2) + '" y="56" font-size="34" font-weight="900" text-anchor="middle" fill="#2b2118" class="ch-title">Average Rain in Miami Each Month</text>';
    for (var v = 0; v <= 12; v += 2) {
      var y = y0 - v * sc;
      s += '<path d="M' + x0 + ' ' + y + 'H' + (x0 + cw * 12 + 20) + '" stroke="rgba(91,70,48,' + (v ? ".22" : ".9") + ')" stroke-width="' + (v ? 1.5 : 3) + '"/>';
      s += '<text x="' + (x0 - 14) + '" y="' + (y + 8) + '" font-size="22" font-weight="800" text-anchor="end" fill="#2b2118">' + v + '</text>';
    }
    MIAMI_RAIN.forEach(function (r, i) {
      var x = x0 + 18 + i * cw, h = r * sc, summer = i >= 5 && i <= 8, hl = o.hl === i;
      s += '<rect class="bar" data-m="' + i + '" x="' + x + '" y="' + (y0 - h) + '" width="' + (cw - 22) + '" height="' + h + '" rx="6" fill="' + (hl ? "#c0392b" : summer && o.seasons ? "#2f7fb0" : "#5aa0c8") + '" stroke="#24506e" stroke-width="2"/>';
      s += '<text x="' + (x + (cw - 22) / 2) + '" y="' + (y0 + 32) + '" font-size="24" font-weight="900" text-anchor="middle" fill="#2b2118">' + MON[i] + '</text>';
      if (o.values) s += '<text x="' + (x + (cw - 22) / 2) + '" y="' + (y0 - h - 10) + '" font-size="17" font-weight="800" text-anchor="middle" fill="#24506e">' + r + '</text>';
    });
    s += '<text transform="translate(36,' + (y0 - 250) + ') rotate(-90)" font-size="24" font-weight="900" text-anchor="middle" fill="#2b2118">Inches of rain</text>';
    s += '<text x="' + (x0 + cw * 6 + 10) + '" y="' + (y0 + 72) + '" font-size="24" font-weight="900" text-anchor="middle" fill="#2b2118">Month</text>';
    s += '<text x="' + (W - 20) + '" y="' + (Ht - 14) + '" font-size="15" font-weight="700" text-anchor="end" fill="#5b4630">Source: NOAA, 1991–2020 averages</text>';
    return '<svg class="pmap chart rainchart" viewBox="0 0 ' + W + ' ' + Ht + '" role="img" aria-label="Bar graph of average rain in Miami each month. The tallest bars are in June through September." xmlns="http://www.w3.org/2000/svg">' + s + '</svg>';
  }
  /* January average high temperatures (NOAA NCEI 1991–2020 normals, airport stations) */
  var JAN_HIGHS = [["Atlanta, Georgia", 54], ["Tallahassee, Florida", 64], ["Miami, Florida", 76]];
  function tempTable() {
    return '<table class="ch2-table"><caption>Average high temperature in January</caption><thead><tr><th>City</th><th>°F</th></tr></thead><tbody>' +
      JAN_HIGHS.map(function (r) { return '<tr><td>' + r[0] + '</td><td><b>' + r[1] + '°</b><span class="tbar" style="width:' + (r[1] - 40) * 3 + 'px"></span></td></tr>'; }).join("") +
      '</tbody></table><p class="small tsrc">Source: NOAA, 1991–2020 averages. Cities are listed from north to south.</p>';
  }

  MAPSVG.se = se; MAPSVG.fl2 = fl2; MAPSVG.rainChart = rainChart; MAPSVG.tempTable = tempTable; MAPSVG.cellOf = cellOf;
  MAPSVG.SE_NAMES = SE_NAMES; MAPSVG.C2NAMES = C2NAMES; MAPSVG.MIAMI_RAIN = MIAMI_RAIN; MAPSVG.MONTH = MONTH; MAPSVG.JAN_HIGHS = JAN_HIGHS;
  MAPSVG.mountain = mountain; MAPSVG.tuft = tuft;
})();
