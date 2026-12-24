/* Postcard Patrol — Chapter 3 maps and charts (Northeast region, seasons chart).
   Shapes come from js/maps-ch3.js (Natural Earth, public domain). Labels are live SVG text, never baked into pictures. */
(function () {
  "use strict";
  var H = MAPSVG._h, esc = MAPSVG.esc, land = H.land, label = H.label, star = H.star;
  var WATER = { italic: true, fill: "#123a5c", weight: 700 };
  var NE_COLORS = { CT: "#e9b960", ME: "#8cc084", MA: "#e07a5f", NH: "#86b6dc", NJ: "#c99ad6", NY: "#a9c77e", PA: "#f2a65a", RI: "#6cc3c1", VT: "#e9c46a" };
  var NE_NAMES = { CT: "Connecticut", ME: "Maine", MA: "Massachusetts", NH: "New Hampshire", NJ: "New Jersey", NY: "New York", PA: "Pennsylvania", RI: "Rhode Island", VT: "Vermont" };
  var SMALL = { RI: "R.I.", CT: "Conn.", NH: "N.H.", VT: "Vt.", NJ: "N.J." };
  var C3NAMES = { PHL: "Philadelphia", NYC: "New York City", BOS: "Boston", DC: "Washington, D.C.", NIAG: "Niagara Falls", ERIE: "Lake Erie", ONT: "Lake Ontario",
    CHAMP: "Lake Champlain", HUD: "Hudson River", APP: "Appalachian Mountains", ATL: "Atlantic Ocean", MTW: "Mount Washington" };
  Object.keys(NE_NAMES).forEach(function (k) { C3NAMES[k] = NE_NAMES[k]; });
  var mountain = MAPSVG.mountain;

  function keyBox(x, y, rows, w) {
    w = w || 270;
    var h = 40 + rows.length * 34, s = '<g class="mapkey" transform="translate(' + x + ',' + y + ')"><rect width="' + w + '" height="' + h + '" rx="10" fill="rgba(255,248,230,.94)" stroke="#5b4630" stroke-width="2"/>' +
      '<text x="' + (w / 2) + '" y="27" font-size="21" font-weight="900" text-anchor="middle" fill="#2b2118">Map Key</text>';
    rows.forEach(function (r, i) { s += '<g transform="translate(30,' + (56 + i * 34) + ')">' + r[0] + '</g><text x="56" y="' + (63 + i * 34) + '" font-size="19" font-weight="800" fill="#2b2118">' + esc(r[1]) + '</text>'; });
    return s + '</g>';
  }
  function pin(x, y, n, state) {
    var fill = state === "done" ? "#1b9e5a" : state === "next" ? "#c0392b" : "#8a7a66";
    return '<g class="trail-pin ' + (state || "") + '" transform="translate(' + x + ',' + y + ')"><path d="M0 0 C-14 -16 -16 -24 -16 -30 A16 16 0 1 1 16 -30 C16 -24 14 -16 0 0Z" fill="' + fill + '" stroke="#fff8e6" stroke-width="3"/>' +
      '<text y="-24" font-size="17" font-weight="900" text-anchor="middle" fill="#fff">' + (state === "done" ? "✓" : n) + '</text></g>';
  }
  function ridgeMarks(R, s) {
    var out = "", n = 0;
    for (var i = 0; i < R.length - 1; i++) {
      var dx = R[i + 1][0] - R[i][0], dy = R[i + 1][1] - R[i][1], L = Math.sqrt(dx * dx + dy * dy) || 1, nx = -dy / L, ny = dx / L;
      for (var t = 0; t < 1; t += 0.5) { var off = (n++ % 2 ? 1 : -1) * 14; out += mountain(R[i][0] + dx * t + nx * off, R[i][1] + dy * t + ny * off, s + (n % 3) * 0.12); }
    }
    return out;
  }

  /* ---------- Northeast region ---------- */
  function ne(o) {
    o = o || {}; var id = H.nextId("ne"), M = MAPS.ne, s = "", hits = o.hits || [], P = M.pts;
    s += land(M.other, H.PAINT.other, id);
    Object.keys(M.states).forEach(function (k) {
      var t = hits.indexOf(k) >= 0, fill = o.blank ? "#efe3c4" : o.phys ? "#cfdc9f" : NE_COLORS[k];
      if (o.hl && o.hl.indexOf(k) >= 0) fill = "#f2a65a";
      s += land(M.states[k], fill, id, (t ? 'data-target="' + k + '" class="tgt"' : 'data-state="' + k + '"'));
    });
    s += '<path d="' + M.lakes + '" fill="#7fb6cf" stroke="#4a3a28" stroke-width="1"/>';
    if (o.phys || o.rivers) s += '<path d="' + M.rivers.HUD + '" fill="none" stroke="#3f7fa8" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>';
    if (o.phys) {
      s += ridgeMarks(M.ridge, 1.15) + ridgeMarks(M.green, 1.0);
      s += '<g transform="translate(' + P.MTW[0] + ',' + P.MTW[1] + ')"><polygon points="0,-11 3,-3 11,-3 5,2 7,10 0,5 -7,10 -5,2 -11,-3 -3,-3" fill="#c0392b" stroke="#fff" stroke-width="2"/></g>';
      if (o.labels) {
        s += label(P.APP[0] - 20, P.APP[1] + 58, "Appalachian Mts.", 21, id, { weight: 800, fill: "#4a3a28" });
        s += label(M.green[2][0] + 28, M.green[2][1] + 6, "Green Mts.", 18, id, { weight: 800, fill: "#4a3a28" });
        s += label(P.MTW[0] + 16, P.MTW[1] + 32, "Mt. Washington", 16, id, { weight: 700 });
        s += label(P.NIAG[0] - 4, P.NIAG[1] - 26, "Niagara Falls", 18, id, { weight: 800, fill: "#123a5c" });
        s += label(P.ERIE[0] + 4, P.ERIE[1] + 6, "Lake Erie", 18, id, WATER);
        s += label(P.ONT[0] + 4, P.ONT[1] + 4, "Lake Ontario", 18, id, WATER);
        s += label(P.CHAMP[0] + 6, P.CHAMP[1] - 40, "Lake Champlain", 16, id, WATER);
        s += label(P.HUD[0] + 62, P.HUD[1] + 8, "Hudson River", 18, id, WATER);
      }
      s += '<g transform="translate(' + P.NIAG[0] + ',' + P.NIAG[1] + ')"><circle r="9" fill="#eaf6fb" stroke="#123a5c" stroke-width="3"/><path d="M-5 -2 Q0 4 5 -2" stroke="#3f7fa8" stroke-width="2.5" fill="none"/></g>';
      if (o.key !== false) s += keyBox(W_ - 290, 18, [[mountain(0, 0, 0.8), "mountains"], ['<path d="M-14 0 Q-4 -8 6 0 T16 0" stroke="#3f7fa8" stroke-width="5" fill="none"/>', "river"], ['<circle r="8" fill="#eaf6fb" stroke="#123a5c" stroke-width="3"/>', "waterfall"], ['<polygon points="0,-11 3,-3 11,-3 5,2 7,10 0,5 -7,10 -5,2 -11,-3 -3,-3" fill="#c0392b" stroke="#fff" stroke-width="2"/>', "highest peak"]], 272);
    }
    s += label(P.ATL[0] + 80, P.ATL[1] + 40, "Atlantic", 28, id, WATER) + label(P.ATL[0] + 80, P.ATL[1] + 72, "Ocean", 28, id, WATER);
    s += label(90, 780, "Maryland", 20, id, { weight: 700, fill: "#5b4630" });
    if (!o.phys) s += label(P.ONT[0], P.ONT[1] - 40, "Canada", 22, id, { weight: 700, fill: "#5b4630" });
    if (o.labels && !o.phys) Object.keys(M.labels).forEach(function (k) {
      var L = M.labels[k];
      if (k === "RI") { s += label(L[0] + 62, L[1] + 40, "R.I.", 17, id, { weight: 800 }) + '<path d="M' + (L[0] + 44) + ' ' + (L[1] + 34) + ' L' + (L[0] + 6) + ' ' + (L[1] + 8) + '" stroke="#2b2118" stroke-width="2"/>'; return; }
      /* Vermont and New Hampshire are narrow: stack their names so the labels do not overlap. */
      if (k === "VT") { s += label(L[0] - 4, L[1] - 140, "Vermont", 17, id, { weight: 800 }) + '<path d="M' + (L[0] - 4) + ' ' + (L[1] - 128) + ' L' + (L[0]) + ' ' + (L[1] - 60) + '" stroke="#2b2118" stroke-width="2"/>'; return; }
      if (k === "NH") { s += label(L[0] + 150, L[1] + 62, "New", 17, id, { weight: 800 }) + label(L[0] + 150, L[1] + 82, "Hampshire", 17, id, { weight: 800 }) + '<path d="M' + (L[0] + 112) + ' ' + (L[1] + 62) + ' L' + (L[0] + 30) + ' ' + (L[1] + 22) + '" stroke="#2b2118" stroke-width="2"/>'; return; }
      if (k === "NJ" && o.route) { s += label(L[0] + 4, L[1] + 62, NE_NAMES[k], 24, id, { weight: 800 }); return; }
      s += label(L[0], L[1], NE_NAMES[k], k === "NH" || k === "VT" || k === "CT" ? 18 : 24, id, { weight: 800 });
    });
    /* city dots */
    if (o.cities) {
      [["PHL", "Philadelphia", -10, 28], ["NYC", "New York City", 14, -16], ["BOS", "Boston", 12, -16]].forEach(function (c) {
        var p = P[c[0]], t = hits.indexOf(c[0]) >= 0;
        s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="8" fill="#2b2118" stroke="#fff8e6" stroke-width="2.5"' + (t ? ' data-target="' + c[0] + '" class="tgt"' : '') + '/>';
        if (o.cityNames !== false) s += label(p[0] + c[2], p[1] + c[3], c[1], 19, id, { weight: 800 });
      });
      var d = P.DC, td = hits.indexOf("DC") >= 0;
      s += star(d[0], d[1], 13, "#c0392b");
      if (td) s += '<circle class="hit" data-target="DC" cx="' + d[0] + '" cy="' + d[1] + '" r="30" fill="rgba(0,0,0,0)"/>';
      if (o.cityNames !== false) s += label(d[0] + 10, d[1] + 30, "Washington, D.C.", 19, id, { weight: 800 });
    }
    if (o.route) {
      var pts = o.route.map(function (r) { return r.xy; });
      s += '<path d="M' + pts.map(function (p) { return p[0] + " " + p[1]; }).join(" L") + '" fill="none" stroke="#fff8e6" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" opacity=".8"/>';
      s += '<path d="M' + pts.map(function (p) { return p[0] + " " + p[1]; }).join(" L") + '" fill="none" stroke="#8a2b1f" stroke-width="4" stroke-dasharray="12 9" stroke-linecap="round" class="march"/>';
      o.route.forEach(function (r, i) { s += pin(r.xy[0], r.xy[1] - 4, i + 1, r.state); });
    }
    hits.forEach(function (k) {
      if (k === "HUD") s += '<path class="hit-line" data-target="HUD" d="' + M.rivers.HUD + '" fill="none" stroke="rgba(0,0,0,0)" stroke-width="36" stroke-linecap="round"/>';
      else if (k === "APP") M.ridge.slice(1, -1).forEach(function (p) { s += '<circle class="hit" data-target="APP" cx="' + p[0] + '" cy="' + p[1] + '" r="42"/>'; });
      else if (["ERIE", "ONT", "CHAMP"].indexOf(k) >= 0) s += '<circle class="hit" data-target="' + k + '" cx="' + P[k][0] + '" cy="' + P[k][1] + '" r="34"/>';
      else if (P[k] && ["NIAG", "ATL"].indexOf(k) >= 0) s += '<circle class="hit" data-target="' + k + '" cx="' + P[k][0] + '" cy="' + P[k][1] + '" r="40"/>';
    });
    s += '<g class="placed"></g>';
    return H.frame(M.vb, id, s, "nemap " + (o.cls || ""), o.aria || "Map of the Northeast region of the United States");
  }
  var W_ = 1000;

  /* ---------- Seasons chart: average monthly high temperatures ---------- */
  /* Source: NOAA National Centers for Environmental Information, 1991–2020 Climate Normals. */
  var SEASONS = {
    boston: { name: "Boston, Massachusetts", v: [37, 39, 46, 56, 67, 76, 82, 80, 73, 62, 52, 42] },
    miami: { name: "Miami, Florida", v: [76, 78, 80, 83, 87, 89, 91, 91, 89, 86, 81, 78] }
  };
  var MON = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];
  function seasonsChart(o) {
    o = o || {};
    var W = 900, Hh = 520, L = 80, R = 30, T = 70, B = 90, pw = W - L - R, ph = Hh - T - B;
    var y = function (v) { return T + ph - (v - 20) / 80 * ph; };
    var s = '<rect width="' + W + '" height="' + Hh + '" rx="14" fill="#fff8e6" stroke="#5b4630" stroke-width="3"/>';
    s += '<text x="' + (W / 2) + '" y="40" font-size="28" font-weight="900" text-anchor="middle" fill="#2b2118">Average High Temperature Each Month (°F)</text>';
    for (var v = 20; v <= 100; v += 10) {
      s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="#c9b48a" stroke-width="1.5"/>';
      s += '<text x="' + (L - 12) + '" y="' + (y(v) + 7) + '" font-size="19" font-weight="700" text-anchor="end" fill="#2b2118">' + v + '</text>';
    }
    var bw = pw / 12;
    var keys = o.only ? [o.only] : ["boston", "miami"];
    for (var m = 0; m < 12; m++) {
      keys.forEach(function (k, j) {
        var n = keys.length, w = bw * 0.7 / n, x = L + m * bw + bw * 0.15 + j * w;
        s += '<rect x="' + x + '" y="' + y(SEASONS[k].v[m]) + '" width="' + (w - 3) + '" height="' + (T + ph - y(SEASONS[k].v[m])) + '" fill="' + (k === "boston" ? "#3f6fb5" : "#e8863a") + '" stroke="#2b2118" stroke-width="1.2" rx="3"/>';
      });
      s += '<text x="' + (L + m * bw + bw / 2) + '" y="' + (T + ph + 28) + '" font-size="20" font-weight="800" text-anchor="middle" fill="#2b2118">' + MON[m] + '</text>';
    }
    s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + (T + ph) + '" y2="' + (T + ph) + '" stroke="#2b2118" stroke-width="3"/>';
    s += '<text x="' + (W / 2) + '" y="' + (Hh - 36) + '" font-size="18" font-weight="700" text-anchor="middle" fill="#5b4630">Months: January to December</text>';
    keys.forEach(function (k, j) {
      var x = L + 20 + j * 300;
      s += '<rect x="' + x + '" y="' + (Hh - 26) + '" width="22" height="16" fill="' + (k === "boston" ? "#3f6fb5" : "#e8863a") + '" stroke="#2b2118"/>';
      s += '<text x="' + (x + 30) + '" y="' + (Hh - 12) + '" font-size="18" font-weight="800" fill="#2b2118">' + SEASONS[k].name + '</text>';
    });
    return '<svg class="pmap seasons-chart" viewBox="0 0 ' + W + ' ' + Hh + '" role="img" aria-label="Bar graph of average high temperatures each month in ' + keys.map(function (k) { return SEASONS[k].name; }).join(" and ") + '" xmlns="http://www.w3.org/2000/svg">' + s + '</svg>' +
      '<p class="small tsrc">Source: NOAA, 1991–2020 averages, rounded to whole degrees.</p>';
  }

  MAPSVG.ne = ne; MAPSVG.seasonsChart = seasonsChart; MAPSVG.NE_NAMES = NE_NAMES; MAPSVG.C3NAMES = C3NAMES; MAPSVG.SEASONS = SEASONS;
})();
