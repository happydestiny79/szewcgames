/* Postcard Patrol — Milestone Reward Game: Everglades Airboat Mail Run (unlocks when Chapter 2 is complete).
   A quick canvas arcade bonus: steer the airboat, dodge cypress logs and gators, scoop up postcards and oranges.
   Each run lasts 35 seconds. It is just for fun: it never affects standards, scores, or grades. Art is drawn in code. */
var AIRBOAT = (function () {
  "use strict";
  var RUN_SECONDS = 35;
  var cur = null;

  function sfx(n) { try { SFX.play(n); } catch (e) {} }

  /* ---------- painted sprites (drawn once to offscreen canvases) ---------- */
  function mk(w, h, draw) {
    var c = document.createElement("canvas"); c.width = w * 2; c.height = h * 2;
    var g = c.getContext("2d"); g.scale(2, 2); draw(g, w, h); c._w = w; c._h = h; return c;
  }
  function ell(g, x, y, rx, ry, rot) { g.beginPath(); g.ellipse(x, y, rx, ry, rot || 0, 0, 6.2832); }
  function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  var SPR = null;
  function sprites() {
    if (SPR) return SPR;
    SPR = {};
    /* Airboat seen from above, bow pointing up. The propeller is drawn live on top so it can spin. */
    SPR.boat = mk(72, 104, function (g) {
      var cx = 36;
      // hull outline: pointed bow, flat square stern
      function hullPath(inset) {
        var k = inset || 0;
        g.beginPath();
        g.moveTo(cx, 5 + k * 1.6);
        g.bezierCurveTo(cx + 20 - k, 16 + k, cx + 25 - k, 34, cx + 24 - k, 58);
        g.lineTo(cx + 22 - k, 88 - k);
        g.quadraticCurveTo(cx + 22 - k, 92 - k, cx + 18 - k, 92 - k);
        g.lineTo(cx - 18 + k, 92 - k);
        g.quadraticCurveTo(cx - 22 + k, 92 - k, cx - 22 + k, 88 - k);
        g.lineTo(cx - 24 + k, 58);
        g.bezierCurveTo(cx - 25 + k, 34, cx - 20 + k, 16 + k, cx, 5 + k * 1.6);
        g.closePath();
      }
      // aluminum hull with warm sunlight from the upper left
      var hull = g.createLinearGradient(8, 0, 64, 0);
      hull.addColorStop(0, "#f4efe2"); hull.addColorStop(.25, "#dcd6c6"); hull.addColorStop(.6, "#b3ada0"); hull.addColorStop(1, "#7f7c74");
      hullPath(0); g.fillStyle = hull; g.fill();
      g.lineWidth = 2; g.strokeStyle = "#3a3328"; hullPath(0); g.stroke();
      // gunwale rim
      g.lineWidth = 1.2; g.strokeStyle = "rgba(255,250,235,.85)"; hullPath(2.5); g.stroke();
      // coral racing stripe along the bow
      g.save(); hullPath(0); g.clip();
      g.fillStyle = "#e8674f"; g.beginPath(); g.moveTo(0, 22); g.quadraticCurveTo(cx, 34, 72, 22); g.lineTo(72, 28); g.quadraticCurveTo(cx, 40, 0, 28); g.closePath(); g.fill();
      g.fillStyle = "rgba(255,255,255,.35)"; g.fillRect(0, 23, 72, 1.2);
      g.restore();
      // wooden deck
      function deckPath() {
        g.beginPath(); g.moveTo(cx, 16);
        g.bezierCurveTo(cx + 14, 24, cx + 18, 36, cx + 17.5, 58); g.lineTo(cx + 16, 86); g.lineTo(cx - 16, 86); g.lineTo(cx - 17.5, 58);
        g.bezierCurveTo(cx - 18, 36, cx - 14, 24, cx, 16); g.closePath();
      }
      var deck = g.createLinearGradient(18, 0, 54, 0); deck.addColorStop(0, "#d9a866"); deck.addColorStop(.5, "#c28d4c"); deck.addColorStop(1, "#94652f");
      deckPath(); g.fillStyle = deck; g.fill();
      g.save(); deckPath(); g.clip();
      g.strokeStyle = "rgba(90,55,20,.35)"; g.lineWidth = .9;
      for (var px = 22; px < 54; px += 5) { g.beginPath(); g.moveTo(px, 14); g.lineTo(px, 88); g.stroke(); }
      g.strokeStyle = "rgba(255,225,170,.25)";
      for (var py = 20; py < 88; py += 9) { g.beginPath(); g.moveTo(18, py); g.quadraticCurveTo(cx, py + 1.5, 54, py); g.stroke(); }
      g.restore();
      g.lineWidth = 1.2; g.strokeStyle = "#5a3a1c"; deckPath(); g.stroke();
      // bow cleat and a little mail sack
      g.fillStyle = "#4a4f57"; rr(g, cx - 3, 19, 6, 2.4, 1); g.fill();
      g.fillStyle = "#e9d7a8"; g.strokeStyle = "#7a5a2a"; g.lineWidth = 1;
      g.beginPath(); g.moveTo(24, 30); g.quadraticCurveTo(28, 25, 33, 30); g.lineTo(33, 38); g.quadraticCurveTo(28, 40, 24, 38); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = "#b5462f"; g.fillRect(24.5, 32.5, 8, 1.6);
      // elevated captain seat: tall post, cushion, backrest seen from above
      g.fillStyle = "rgba(30,20,10,.28)"; ell(g, cx + 3, 60, 10, 7); g.fill();
      g.fillStyle = "#5b3a1e"; g.fillRect(cx - 2, 52, 4, 10);
      var cush = g.createLinearGradient(cx - 9, 0, cx + 9, 0); cush.addColorStop(0, "#3f7f86"); cush.addColorStop(.5, "#2f6a72"); cush.addColorStop(1, "#1f4b52");
      rr(g, cx - 8.5, 47, 17, 13, 3); g.fillStyle = cush; g.fill(); g.strokeStyle = "#173a40"; g.lineWidth = 1.2; g.stroke();
      rr(g, cx - 9, 56, 18, 5, 2); g.fillStyle = "#25575e"; g.fill(); g.stroke();
      // driver: shoulders, life vest, head with cap
      g.fillStyle = "#2b6f8f"; g.beginPath(); g.moveTo(cx - 9, 55); g.quadraticCurveTo(cx - 8, 46, cx, 45.5); g.quadraticCurveTo(cx + 8, 46, cx + 9, 55); g.closePath(); g.fill();
      g.fillStyle = "#f2a541"; rr(g, cx - 6.5, 47.5, 13, 8, 2.5); g.fill(); g.strokeStyle = "#9a5b12"; g.lineWidth = .9; g.stroke();
      g.strokeStyle = "#fff1cf"; g.lineWidth = 1; g.beginPath(); g.moveTo(cx - 6, 51.5); g.lineTo(cx + 6, 51.5); g.stroke();
      g.fillStyle = "#f1c27d"; g.beginPath(); g.arc(cx, 44, 5.6, 0, 6.2832); g.fill(); g.strokeStyle = "#8a5a30"; g.lineWidth = .8; g.stroke();
      var cap = g.createRadialGradient(cx - 2, 42, 1, cx, 44, 6.5); cap.addColorStop(0, "#f7d27a"); cap.addColorStop(1, "#c9952e");
      g.fillStyle = cap; g.beginPath(); g.arc(cx, 44.5, 6, Math.PI * .95, Math.PI * 2.05); g.closePath(); g.fill();
      g.fillStyle = "#b8862a"; g.beginPath(); g.ellipse(cx, 39.6, 3.4, 1.8, 0, 0, 6.2832); g.fill();
      // arms to the steering stick
      g.strokeStyle = "#2b6f8f"; g.lineWidth = 3; g.lineCap = "round";
      g.beginPath(); g.moveTo(cx - 8, 50); g.lineTo(cx - 12, 44); g.moveTo(cx + 8, 50); g.lineTo(cx + 12, 46); g.stroke();
      g.strokeStyle = "#3a3328"; g.lineWidth = 1.6; g.beginPath(); g.moveTo(cx + 12, 40); g.lineTo(cx + 12, 52); g.stroke();
      // engine block behind the seat
      var eng = g.createLinearGradient(cx - 8, 0, cx + 8, 0); eng.addColorStop(0, "#6d7480"); eng.addColorStop(.5, "#4b515b"); eng.addColorStop(1, "#2f343c");
      rr(g, cx - 8, 62, 16, 9, 2); g.fillStyle = eng; g.fill(); g.strokeStyle = "#1d2127"; g.lineWidth = 1; g.stroke();
      g.fillStyle = "#c9ced6"; g.fillRect(cx - 5, 64, 10, 1.4);
      // wire fan cage (propeller drawn live inside)
      var fy = 80;
      g.fillStyle = "rgba(20,30,30,.35)"; g.beginPath(); g.arc(cx, fy, 14.5, 0, 6.2832); g.fill();
      g.strokeStyle = "#d5d9de"; g.lineWidth = 2.2; g.beginPath(); g.arc(cx, fy, 14.5, 0, 6.2832); g.stroke();
      g.strokeStyle = "#4a4f57"; g.lineWidth = .9; g.beginPath(); g.arc(cx, fy, 14.5, 0, 6.2832); g.stroke();
      g.strokeStyle = "rgba(225,230,236,.75)"; g.lineWidth = .7;
      for (var a = 0; a < 12; a++) { var an = a * Math.PI / 6; g.beginPath(); g.moveTo(cx + Math.cos(an) * 3, fy + Math.sin(an) * 3); g.lineTo(cx + Math.cos(an) * 14, fy + Math.sin(an) * 14); g.stroke(); }
      for (var rg = 6; rg <= 12; rg += 3) { g.beginPath(); g.arc(cx, fy, rg, 0, 6.2832); g.stroke(); }
      // support struts
      g.strokeStyle = "#3a3328"; g.lineWidth = 2; g.beginPath(); g.moveTo(cx - 15, 92); g.lineTo(cx - 13, fy + 6); g.moveTo(cx + 15, 92); g.lineTo(cx + 13, fy + 6); g.stroke();
      // stern rudders
      g.fillStyle = "#8d99a6"; g.strokeStyle = "#3a3328"; g.lineWidth = 1;
      rr(g, cx - 12, 91, 4, 9, 1); g.fill(); g.stroke(); rr(g, cx + 8, 91, 4, 9, 1); g.fill(); g.stroke();
    });
    SPR.log = mk(92, 38, function (g) {
      // water ripple ring
      g.strokeStyle = "rgba(255,244,214,.45)"; g.lineWidth = 1.4; ell(g, 46, 20, 44, 15); g.stroke();
      g.strokeStyle = "rgba(255,244,214,.22)"; ell(g, 46, 21, 40, 12.5); g.stroke();
      // shadow in the water
      g.fillStyle = "rgba(20,40,40,.28)"; ell(g, 48, 24, 40, 9); g.fill();
      var lg = g.createLinearGradient(0, 6, 0, 30); lg.addColorStop(0, "#c08a55"); lg.addColorStop(.35, "#9a6638"); lg.addColorStop(.75, "#6e4526"); lg.addColorStop(1, "#452a17");
      g.fillStyle = lg; g.strokeStyle = "#3a2516"; g.lineWidth = 2;
      g.beginPath(); g.moveTo(14, 7); g.quadraticCurveTo(50, 4, 80, 7); g.quadraticCurveTo(90, 18, 81, 29); g.quadraticCurveTo(50, 32, 14, 29); g.closePath(); g.fill(); g.stroke();
      // bark lines and knots
      g.strokeStyle = "rgba(58,37,22,.5)"; g.lineWidth = 1.1;
      g.beginPath(); g.moveTo(22, 12); g.quadraticCurveTo(48, 10, 76, 12); g.moveTo(24, 23); g.quadraticCurveTo(50, 25, 78, 23); g.stroke();
      g.strokeStyle = "rgba(255,220,170,.35)"; g.beginPath(); g.moveTo(24, 9.5); g.quadraticCurveTo(50, 7.5, 76, 9.5); g.stroke();
      g.strokeStyle = "rgba(58,37,22,.55)"; ell(g, 56, 17, 3.2, 2.2); g.stroke(); ell(g, 56, 17, 1.2, .8); g.stroke();
      // broken branch stub
      g.fillStyle = "#7a5230"; g.beginPath(); g.moveTo(38, 7); g.lineTo(41, 2); g.lineTo(45, 6.5); g.closePath(); g.fill(); g.stroke();
      // cut end with growth rings
      var end = g.createRadialGradient(12, 16, 1, 14, 18, 11); end.addColorStop(0, "#f0d3a2"); end.addColorStop(1, "#c89c63");
      g.fillStyle = end; ell(g, 14, 18, 6.5, 11); g.fill(); g.strokeStyle = "#3a2516"; g.stroke();
      g.strokeStyle = "rgba(122,82,48,.7)"; g.lineWidth = 1;
      ell(g, 14, 18, 4.3, 7.6); g.stroke(); ell(g, 14, 18, 2.3, 4.2); g.stroke();
      g.fillStyle = "#7a5230"; ell(g, 14, 18, .9, 1.4); g.fill();
      // moss patch
      g.fillStyle = "rgba(120,160,80,.75)"; g.beginPath(); g.ellipse(68, 10, 7, 2.6, -.1, 0, 6.2832); g.fill();
    });
    SPR.gator = mk(104, 44, function (g) {
      // ripples and wake
      g.strokeStyle = "rgba(255,244,214,.42)"; g.lineWidth = 1.4; ell(g, 52, 23, 50, 17); g.stroke();
      g.strokeStyle = "rgba(255,244,214,.2)"; ell(g, 52, 24, 45, 14); g.stroke();
      g.fillStyle = "rgba(20,40,40,.25)"; ell(g, 54, 27, 44, 11); g.fill();
      var gg = g.createLinearGradient(0, 10, 0, 34); gg.addColorStop(0, "#7d9a4a"); gg.addColorStop(.45, "#56753a"); gg.addColorStop(1, "#2e4722");
      g.fillStyle = gg; g.strokeStyle = "#1d2f15"; g.lineWidth = 1.8;
      // tail with scutes
      g.beginPath(); g.moveTo(66, 15); g.quadraticCurveTo(86, 10, 101, 21); g.quadraticCurveTo(88, 33, 66, 30); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = "#2b421d";
      for (var t = 0; t < 4; t++) { g.beginPath(); g.moveTo(74 + t * 6, 14.5 + t * 1.2); g.lineTo(77 + t * 6, 9 + t * 2.2); g.lineTo(80 + t * 6, 15 + t * 1.4); g.fill(); }
      g.fillStyle = gg;
      // legs
      g.fillStyle = "#46622f";
      ell(g, 40, 11, 5, 3, -.5); g.fill(); g.stroke(); ell(g, 40, 33, 5, 3, .5); g.fill(); g.stroke();
      ell(g, 60, 12, 5, 3, .4); g.fill(); g.stroke(); ell(g, 60, 32, 5, 3, -.4); g.fill(); g.stroke();
      g.fillStyle = gg;
      // body
      ell(g, 50, 22, 22, 11.5); g.fill(); g.stroke();
      // back scales
      g.fillStyle = "rgba(35,55,25,.45)";
      for (var r = 0; r < 3; r++) for (var c = 0; c < 5; c++) { ell(g, 38 + c * 6.5, 18 + r * 4, 2.2, 1.4); g.fill(); }
      // head + snout pointing left
      g.fillStyle = gg;
      g.beginPath(); g.moveTo(32, 12); g.quadraticCurveTo(20, 12, 8, 16); g.quadraticCurveTo(2, 22, 8, 28); g.quadraticCurveTo(20, 32, 32, 32); g.closePath(); g.fill(); g.stroke();
      // snout ridges and nostrils
      g.strokeStyle = "rgba(29,47,21,.5)"; g.lineWidth = 1; g.beginPath(); g.moveTo(10, 20); g.quadraticCurveTo(20, 19, 30, 18); g.moveTo(10, 24); g.quadraticCurveTo(20, 25, 30, 26); g.stroke();
      g.fillStyle = "#1d2f15"; ell(g, 8, 20.5, 1, .8); g.fill(); ell(g, 8, 23.5, 1, .8); g.fill();
      // teeth
      g.fillStyle = "#fff8e0"; for (var th = 0; th < 4; th++) { g.beginPath(); g.moveTo(12 + th * 4.5, 15.2 + th * -.4); g.lineTo(13.4 + th * 4.5, 17.4); g.lineTo(14.8 + th * 4.5, 14.8 + th * -.4); g.fill(); }
      // eye bumps with golden eyes
      g.fillStyle = "#6b8a40"; g.strokeStyle = "#1d2f15"; g.lineWidth = 1.4;
      ell(g, 30, 13, 4.2, 3.4); g.fill(); g.stroke(); ell(g, 30, 31, 4.2, 3.4); g.fill(); g.stroke();
      g.fillStyle = "#f4d64d"; ell(g, 30, 13, 2.6, 2.1); g.fill(); ell(g, 30, 31, 2.6, 2.1); g.fill();
      g.fillStyle = "#111"; ell(g, 29.6, 13, .8, 1.8); g.fill(); ell(g, 29.6, 31, .8, 1.8); g.fill();
      // sunlit highlight on the back
      g.fillStyle = "rgba(230,240,170,.22)"; ell(g, 48, 18, 14, 3); g.fill();
    });
    SPR.postcard = mk(54, 42, function (g) {
      g.save(); g.translate(27, 21); g.rotate(-0.12);
      // reflection shimmer under the card
      g.fillStyle = "rgba(255,236,180,.28)"; ell(g, 2, 15, 22, 4); g.fill();
      // airmail border
      g.fillStyle = "#fffaf0"; g.strokeStyle = "#6b4a2a"; g.lineWidth = 1.4;
      rr(g, -23, -15, 46, 30, 2); g.fill(); g.stroke();
      g.save(); rr(g, -23, -15, 46, 30, 2); g.clip();
      for (var i = -26; i < 26; i += 8) {
        g.fillStyle = "#d9503f"; g.beginPath(); g.moveTo(i, -15); g.lineTo(i + 4, -15); g.lineTo(i + 1, -12); g.lineTo(i - 3, -12); g.fill();
        g.fillStyle = "#2f6f9f"; g.beginPath(); g.moveTo(i + 4, -15); g.lineTo(i + 8, -15); g.lineTo(i + 5, -12); g.lineTo(i + 1, -12); g.fill();
        g.fillStyle = "#2f6f9f"; g.beginPath(); g.moveTo(i, 15); g.lineTo(i + 4, 15); g.lineTo(i + 1, 12); g.lineTo(i - 3, 12); g.fill();
        g.fillStyle = "#d9503f"; g.beginPath(); g.moveTo(i + 4, 15); g.lineTo(i + 8, 15); g.lineTo(i + 5, 12); g.lineTo(i + 1, 12); g.fill();
      }
      g.restore();
      // picture of a sunny beach with palm
      var pic = g.createLinearGradient(0, -10, 0, 10); pic.addColorStop(0, "#ffd27a"); pic.addColorStop(.55, "#f6a65a"); pic.addColorStop(.56, "#4aa3c7"); pic.addColorStop(1, "#2f7fa8");
      g.fillStyle = pic; g.fillRect(-20, -10, 19, 20);
      g.fillStyle = "#fff1b8"; g.beginPath(); g.arc(-15, -5, 2.6, 0, 6.2832); g.fill();
      g.fillStyle = "#f3dda6"; g.fillRect(-20, 6, 19, 4);
      g.strokeStyle = "#5b3a1a"; g.lineWidth = 1; g.beginPath(); g.moveTo(-5, 7); g.quadraticCurveTo(-6, 1, -8, -3); g.stroke();
      g.strokeStyle = "#2f7a3a"; g.lineWidth = 1.2;
      g.beginPath(); g.moveTo(-8, -3); g.quadraticCurveTo(-12, -5, -14, -2); g.moveTo(-8, -3); g.quadraticCurveTo(-4, -6, -2, -3); g.moveTo(-8, -3); g.quadraticCurveTo(-9, -7, -12, -8); g.stroke();
      g.strokeStyle = "#b89a6a"; g.lineWidth = .8; g.strokeRect(-20, -10, 19, 20);
      // stamp
      g.fillStyle = "#e8674f"; g.fillRect(12, -10, 8, 9); g.fillStyle = "#ffe7a3"; g.fillRect(13.2, -8.8, 5.6, 6.6);
      g.fillStyle = "#2f6f9f"; g.fillRect(14, -7, 4, 2);
      // address lines and postmark
      g.strokeStyle = "#6b5a44"; g.lineWidth = .9; g.beginPath(); g.moveTo(3, 2); g.lineTo(20, 2); g.moveTo(3, 5.5); g.lineTo(20, 5.5); g.moveTo(3, 9); g.lineTo(16, 9); g.stroke();
      g.strokeStyle = "rgba(60,60,60,.55)"; g.beginPath(); g.arc(10, -6, 3.4, 0, 6.2832); g.stroke();
      // paper highlight
      g.fillStyle = "rgba(255,255,255,.35)"; g.beginPath(); g.moveTo(-23, -12); g.lineTo(-12, -12); g.lineTo(-23, 0); g.closePath(); g.fill();
      g.restore();
    });
    SPR.orange = mk(36, 36, function (g) {
      g.fillStyle = "rgba(255,236,180,.25)"; ell(g, 18, 30, 13, 3.5); g.fill();
      g.fillStyle = "rgba(20,40,40,.22)"; ell(g, 19, 28, 11, 3); g.fill();
      var og = g.createRadialGradient(13, 12, 2, 18, 19, 14); og.addColorStop(0, "#ffe09a"); og.addColorStop(.35, "#ffb13b"); og.addColorStop(.8, "#f2841a"); og.addColorStop(1, "#c85e08");
      g.fillStyle = og; g.beginPath(); g.arc(18, 19, 12.5, 0, 6.2832); g.fill();
      g.strokeStyle = "#9a4a07"; g.lineWidth = 1.4; g.stroke();
      // peel texture
      g.fillStyle = "rgba(200,94,8,.35)";
      [[12, 22], [17, 26], [23, 23], [25, 17], [14, 16], [20, 20], [22, 27]].forEach(function (p) { g.beginPath(); g.arc(p[0], p[1], .6, 0, 6.2832); g.fill(); });
      // gloss
      g.fillStyle = "rgba(255,255,255,.55)"; ell(g, 13.5, 13.5, 3.4, 2, -.7); g.fill();
      // leaf and stem
      g.strokeStyle = "#5b3a1a"; g.lineWidth = 1.4; g.beginPath(); g.moveTo(18, 7); g.lineTo(19, 3); g.stroke();
      var lf = g.createLinearGradient(19, 0, 30, 6); lf.addColorStop(0, "#6fb04a"); lf.addColorStop(1, "#2f6e2c");
      g.fillStyle = lf; g.beginPath(); g.moveTo(19, 5); g.quadraticCurveTo(25, -1, 31, 3); g.quadraticCurveTo(25, 8, 19, 5); g.fill();
      g.strokeStyle = "rgba(20,60,20,.5)"; g.lineWidth = .7; g.beginPath(); g.moveTo(19, 5); g.lineTo(30, 3); g.stroke();
    });
    return SPR;
  }

  /* ---------- background: golden-hour river of grass ---------- */
  function hash(n) { var x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  function wrap(v, span) { return ((v % span) + span) % span; }

  function lilyPad(g, x, y, r, rot, notch, tint, bloom) {
    g.save(); g.translate(x, y);
    // water shadow
    g.fillStyle = "rgba(20,45,40,.22)"; ell(g, 3, 4, r * 1.02, r * .78, rot); g.fill();
    g.rotate(rot);
    var path = function (k) {
      g.beginPath();
      var n = 40, a0 = notch, a1 = 6.2832 - notch;
      for (var i = 0; i <= n; i++) {
        var a = a0 + (a1 - a0) * i / n;
        var wob = 1 + .035 * Math.sin(a * 3 + r) + .025 * Math.sin(a * 5 - r * .7);
        var x = Math.cos(a) * r * k * wob, y = Math.sin(a) * r * .8 * k * wob;
        if (i === 0) { g.moveTo(x * .12, y * .12); g.lineTo(x, y); } else g.lineTo(x, y);
      }
      g.closePath();
    };
    notch = Math.min(notch, .2);
    var pg = g.createRadialGradient(-r * .25, -r * .25, r * .1, 0, 0, r);
    pg.addColorStop(0, tint[0]); pg.addColorStop(.7, tint[1]); pg.addColorStop(1, tint[2]);
    path(1); g.fillStyle = pg; g.fill();
    g.lineWidth = 1.2; g.strokeStyle = "rgba(30,60,25,.7)"; g.stroke();
    // rim light on the upper edge
    g.save(); path(1); g.clip();
    g.strokeStyle = "rgba(220,240,160,.45)"; g.lineWidth = 2; g.beginPath(); g.ellipse(-1, -1.5, r * .92, r * .7, 0, Math.PI * 1.05, Math.PI * 1.9); g.stroke();
    // veins radiating from the notch
    g.strokeStyle = "rgba(40,80,30,.38)"; g.lineWidth = .8;
    for (var v = 0; v < 9; v++) {
      var a = notch + .25 + (6.2832 - notch * 2 - .5) * v / 8;
      g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(Math.cos(a) * r * .5, Math.sin(a) * r * .38 + r * .04, Math.cos(a) * r * .95, Math.sin(a) * r * .74); g.stroke();
    }
    g.restore();
    g.restore();
    if (bloom) waterLily(g, x + Math.cos(rot + 2.2) * r * .55, y + Math.sin(rot + 2.2) * r * .45, r * .42, bloom);
  }
  function waterLily(g, x, y, s, color) {
    g.save(); g.translate(x, y);
    g.fillStyle = "rgba(20,45,40,.2)"; ell(g, 1.5, 2, s * 1.1, s * .8); g.fill();
    for (var ring = 0; ring < 2; ring++) {
      var n = ring ? 6 : 8, len = ring ? s * .7 : s;
      g.fillStyle = ring ? (color === "pink" ? "#f7b8cc" : "#fff6e0") : (color === "pink" ? "#ee93b0" : "#f4ead2");
      for (var i = 0; i < n; i++) {
        var a = i * 6.2832 / n + ring * .4;
        g.save(); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(len * .35, -len * .28, len, 0); g.quadraticCurveTo(len * .35, len * .28, 0, 0); g.fill(); g.restore();
      }
    }
    g.fillStyle = "#ffd45a"; g.beginPath(); g.arc(0, 0, s * .22, 0, 6.2832); g.fill();
    g.restore();
  }
  function sawgrass(g, x, y, s, sway, tone) {
    g.lineCap = "round";
    for (var i = 0; i < 7; i++) {
      var a = -Math.PI / 2 + (i - 3) * .26 + sway;
      var len = s * (0.7 + hash(x + i * 3.3 + y) * .5);
      g.strokeStyle = tone[i % tone.length]; g.lineWidth = 1.6 * (s / 18);
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * len * .5 + sway * 6, y + Math.sin(a) * len * .55, x + Math.cos(a) * len + sway * 14, y + Math.sin(a) * len * .9 + len * .12); g.stroke();
    }
  }

  function drawBg(g, W, H, scroll, t) {
    var hz = Math.min(H * .13, 120);   /* low horizon: items spawn above the screen and enter over the water */
    // sky: warm golden hour
    var sky = g.createLinearGradient(0, 0, 0, hz);
    sky.addColorStop(0, "#f7b267"); sky.addColorStop(.45, "#f9cf8a"); sky.addColorStop(1, "#fde7b8");
    g.fillStyle = sky; g.fillRect(0, 0, W, hz + 2);
    // low sun glow
    var sun = g.createRadialGradient(W * .7, hz * .72, 4, W * .7, hz * .72, hz * 1.1);
    sun.addColorStop(0, "rgba(255,250,220,.95)"); sun.addColorStop(.25, "rgba(255,226,150,.6)"); sun.addColorStop(1, "rgba(255,210,130,0)");
    g.fillStyle = sun; g.fillRect(0, 0, W, hz + 2);
    g.fillStyle = "rgba(255,244,205,.95)"; g.beginPath(); g.arc(W * .7, hz * .72, hz * .17, 0, 6.2832); g.fill();
    // soft clouds
    g.fillStyle = "rgba(255,236,210,.55)";
    for (var c = 0; c < 3; c++) {
      var cxp = wrap(c * 190 - scroll * .05, W + 160) - 80, cyp = hz * (.2 + c * .16);
      ell(g, cxp, cyp, 34, 7); g.fill(); ell(g, cxp + 18, cyp - 4, 22, 7); g.fill();
    }
    // distant cypress hammocks, two layers
    function hammock(par, base, col, hgt) {
      g.fillStyle = col;
      g.fillRect(0, base - 2, W, 6);
      for (var i = 0; i < 16; i++) {
        var x = wrap(i * 71 + hash(i) * 30 - scroll * par, W + 90) - 45;
        var h = hgt * (.6 + hash(i * 2.7) * .7), w = 16 + hash(i * 5.1) * 16;
        g.beginPath(); g.moveTo(x - w, base); g.quadraticCurveTo(x - w * .6, base - h, x, base - h * 1.05); g.quadraticCurveTo(x + w * .7, base - h * .9, x + w, base); g.closePath(); g.fill();
      }
    }
    hammock(.08, hz * .86, "rgba(120,110,90,.55)", hz * .34);
    hammock(.15, hz * .97, "#4f6a45", hz * .42);
    // water: golden near the horizon, teal-green in the foreground
    var water = g.createLinearGradient(0, hz, 0, H);
    water.addColorStop(0, "#d9b26a"); water.addColorStop(.12, "#a9a866"); water.addColorStop(.4, "#5f9a72"); water.addColorStop(1, "#2f7a6c");
    g.fillStyle = water; g.fillRect(0, hz, W, H - hz);
    // sun reflection path
    var refl = g.createLinearGradient(0, hz, 0, H * .75);
    refl.addColorStop(0, "rgba(255,236,170,.55)"); refl.addColorStop(1, "rgba(255,226,150,0)");
    g.fillStyle = refl; g.beginPath(); g.moveTo(W * .7 - 26, hz); g.lineTo(W * .7 + 26, hz); g.lineTo(W * .7 + 90, H * .75); g.lineTo(W * .7 - 90, H * .75); g.closePath(); g.fill();

    var bank = Math.max(34, W * .085);
    // depth shading near the banks
    var lb = g.createLinearGradient(0, 0, bank * 2.2, 0); lb.addColorStop(0, "rgba(20,50,40,.38)"); lb.addColorStop(1, "rgba(20,50,40,0)");
    g.fillStyle = lb; g.fillRect(0, hz, bank * 2.2, H - hz);
    var rb = g.createLinearGradient(W, 0, W - bank * 2.2, 0); rb.addColorStop(0, "rgba(20,50,40,.38)"); rb.addColorStop(1, "rgba(20,50,40,0)");
    g.fillStyle = rb; g.fillRect(W - bank * 2.2, hz, bank * 2.2, H - hz);

    // scrolling water current streaks
    g.lineCap = "round";
    for (var s = 0; s < 46; s++) {
      var sy = hz + wrap(hash(s) * 900 + scroll * (0.95 + hash(s + 9) * .25), H - hz + 60) - 30;
      var sx = bank + hash(s + 3) * (W - bank * 2);
      var depth = (sy - hz) / (H - hz);
      var len = 14 + depth * 26;
      g.strokeStyle = "rgba(255,240,200," + (0.10 + depth * 0.10).toFixed(3) + ")"; g.lineWidth = 1 + depth * 1.2;
      g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo(sx + 4, sy + len * .5, sx - 2, sy + len); g.stroke();
    }
    // sunlit shimmer ripples
    for (var q = 0; q < 34; q++) {
      var qy = hz + wrap(hash(q + 40) * 800 + scroll * 1.05, H - hz + 40) - 20;
      var qx = W * .7 + (hash(q + 70) - .5) * (60 + (qy - hz) * .35);
      var tw = .35 + .65 * Math.abs(Math.sin(t * 2.2 + q * 1.7 + scroll * .01));
      g.strokeStyle = "rgba(255,246,205," + (0.55 * tw).toFixed(3) + ")"; g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(qx - 6 - hash(q) * 6, qy); g.quadraticCurveTo(qx, qy + 1.5, qx + 6 + hash(q + 1) * 6, qy); g.stroke();
    }
    // floating grass flecks
    g.fillStyle = "rgba(190,205,110,.35)";
    for (var f = 0; f < 26; f++) {
      var fy = hz + wrap(hash(f + 90) * 700 + scroll * 1.0, H - hz + 30) - 15;
      var fx = bank + hash(f + 11) * (W - bank * 2);
      ell(g, fx, fy, 3.5, 1.2, hash(f) * 3); g.fill();
    }

    // lily pads drifting with the current (some with blossoms)
    var tints = [["#9ccf6a", "#5ea04e", "#2f6e3a"], ["#b3d877", "#6fae55", "#3a7a3c"], ["#8cc264", "#4f9450", "#2a6438"]];
    for (var p = 0; p < 11; p++) {
      var py = hz + wrap(hash(p + 5) * 1000 + scroll * .9, H - hz + 120) - 60;
      var side = p % 2 ? 1 : -1;
      var px = W / 2 + side * (W * .16 + hash(p + 21) * W * .24);
      var r = 11 + hash(p + 33) * 9;
      lilyPad(g, px, py, r, hash(p + 7) * 6.28, .28 + hash(p + 2) * .25, tints[p % 3], p % 3 === 0 ? (p % 2 ? "pink" : "cream") : null);
      if (p % 4 === 1) lilyPad(g, px + side * -r * 1.5, py + r * 1.3, r * .7, hash(p) * 6.28, .35, tints[(p + 1) % 3], null);
    }

    // riverbanks: marsh edge, sawgrass, cypress knees and trunks
    for (var bside = 0; bside < 2; bside++) {
      g.save();
      if (bside) { g.translate(W, 0); g.scale(-1, 1); }
      var edge = g.createLinearGradient(0, 0, bank * 1.3, 0);
      edge.addColorStop(0, "#6f8a3e"); edge.addColorStop(.7, "#8aa04a"); edge.addColorStop(1, "rgba(120,140,70,0)");
      g.fillStyle = edge;
      g.beginPath(); g.moveTo(0, hz);
      for (var ey = hz; ey <= H + 20; ey += 16) g.lineTo(bank * (.75 + Math.sin(ey * .02 + scroll * .004) * .18), ey);
      g.lineTo(0, H + 20); g.closePath(); g.fill();
      // mud and shallow water line
      g.strokeStyle = "rgba(255,236,180,.35)"; g.lineWidth = 1.5;
      g.beginPath();
      for (var ey2 = hz; ey2 <= H + 20; ey2 += 16) { var ex = bank * (.75 + Math.sin(ey2 * .02 + scroll * .004) * .18); if (ey2 === hz) g.moveTo(ex, ey2); else g.lineTo(ex, ey2); }
      g.stroke();
      var span = H - hz + 160;
      // cypress knees in the shallows
      for (var k = 0; k < 7; k++) {
        var ky = hz + wrap(k * 150 + hash(k + bside * 9) * 60 + scroll * 1.0, span) - 80;
        var kx = bank * (.55 + hash(k + 4) * .35);
        g.fillStyle = "rgba(20,45,40,.25)"; ell(g, kx + 3, ky + 12, 7, 3); g.fill();
        var kg = g.createLinearGradient(kx - 5, 0, kx + 5, 0); kg.addColorStop(0, "#a67a4a"); kg.addColorStop(.5, "#7d5732"); kg.addColorStop(1, "#4e3520");
        g.fillStyle = kg; g.beginPath(); g.moveTo(kx - 5, ky + 12); g.quadraticCurveTo(kx - 4, ky - 4, kx, ky - 10); g.quadraticCurveTo(kx + 4, ky - 3, kx + 5, ky + 12); g.closePath(); g.fill();
        g.strokeStyle = "rgba(255,240,200,.35)"; g.lineWidth = 1.2; ell(g, kx, ky + 12, 9, 3.2); g.stroke();
      }
      // layered sawgrass tufts
      var tonesA = ["#c9cf6a", "#a8b855", "#8a9c45"], tonesB = ["#e3d27a", "#b9b85a", "#93a24a"];
      for (var m = 0; m < 16; m++) {
        var my = hz + wrap(m * 66 + hash(m + bside * 3) * 30 + scroll * 1.0, span) - 80;
        var mx = 4 + hash(m + 15 + bside) * bank * .8;
        sawgrass(g, mx, my, 20 + hash(m) * 10, Math.sin(t * 1.3 + m) * .08 + .12, m % 2 ? tonesA : tonesB);
      }
      // cypress trunks with buttressed bases
      for (var tr = 0; tr < 3; tr++) {
        var ty = hz + wrap(tr * 330 + 120 + bside * 150 + scroll * 1.0, span + 200) - 120;
        var tx = bank * .28;
        g.fillStyle = "rgba(15,35,30,.28)"; ell(g, tx + 16, ty + 10, 30, 12, .2); g.fill();
        var tg = g.createLinearGradient(tx - 16, 0, tx + 16, 0); tg.addColorStop(0, "#9a7250"); tg.addColorStop(.45, "#755336"); tg.addColorStop(1, "#46301f");
        g.fillStyle = tg;
        g.beginPath(); g.moveTo(tx - 18, ty + 26); g.quadraticCurveTo(tx - 9, ty + 10, tx - 8, ty - 40); g.lineTo(tx + 8, ty - 40); g.quadraticCurveTo(tx + 9, ty + 8, tx + 20, ty + 26); g.quadraticCurveTo(tx, ty + 32, tx - 18, ty + 26); g.closePath(); g.fill();
        g.strokeStyle = "rgba(40,25,15,.45)"; g.lineWidth = 1;
        g.beginPath(); g.moveTo(tx - 3, ty - 38); g.lineTo(tx - 4, ty + 22); g.moveTo(tx + 3, ty - 38); g.lineTo(tx + 5, ty + 20); g.stroke();
        // ferns at the base
        sawgrass(g, tx + 10, ty + 28, 14, .1, ["#9fbf5a", "#7a9c45", "#5f8238"]);
      }
      g.restore();
    }

    // overhanging mossy branches from the top corners
    for (var os = 0; os < 2; os++) {
      g.save(); if (os) { g.translate(W, 0); g.scale(-1, 1); }
      g.fillStyle = "rgba(15,35,30,.18)";
      g.beginPath(); g.moveTo(0, hz * .1 + 10); g.quadraticCurveTo(W * .18, hz * .5 + 12, W * .3, hz * .35 + 12); g.lineTo(W * .3, hz * .35); g.quadraticCurveTo(W * .18, hz * .5, 0, hz * .1); g.fill();
      g.strokeStyle = "#4a3524"; g.lineWidth = 7; g.lineCap = "round";
      g.beginPath(); g.moveTo(-4, hz * .08); g.quadraticCurveTo(W * .14, hz * .2, W * .3, hz * .3); g.stroke();
      g.strokeStyle = "#6b4e33"; g.lineWidth = 2.5;
      g.beginPath(); g.moveTo(-4, hz * .06); g.quadraticCurveTo(W * .14, hz * .17, W * .29, hz * .27); g.stroke();
      g.lineWidth = 3; g.strokeStyle = "#4a3524";
      g.beginPath(); g.moveTo(W * .14, hz * .19); g.quadraticCurveTo(W * .17, hz * .36, W * .13, hz * .5); g.stroke();
      // leaf clusters
      var leaves = ["#3f6b3a", "#56843f", "#6f9a48", "#2f5530"];
      for (var lf = 0; lf < 22; lf++) {
        var u = hash(lf + os * 5);
        var bx = u * W * .32, by = hz * (.08 + u * .22) + (hash(lf + 8) - .5) * hz * .22;
        g.fillStyle = leaves[lf % 4];
        ell(g, bx, by, 7 + hash(lf) * 6, 4 + hash(lf + 1) * 3, hash(lf + 2) * 3); g.fill();
      }
      // spanish moss strands swaying
      g.strokeStyle = "rgba(196,204,170,.85)"; g.lineWidth = 1.6;
      for (var ms = 0; ms < 7; ms++) {
        var mx2 = W * (.04 + ms * .04), my2 = hz * (.12 + ms * .028);
        var sw = Math.sin(t * 1.1 + ms) * 3;
        var ml = hz * (.25 + hash(ms + os) * .3);
        g.beginPath(); g.moveTo(mx2, my2); g.quadraticCurveTo(mx2 + sw, my2 + ml * .5, mx2 + sw * 1.6 + 2, my2 + ml); g.stroke();
        g.strokeStyle = "rgba(170,184,150,.7)";
        g.beginPath(); g.moveTo(mx2 + 2, my2 + ml * .3); g.lineTo(mx2 + 5 + sw, my2 + ml * .7); g.stroke();
        g.strokeStyle = "rgba(196,204,170,.85)";
      }
      g.restore();
    }

    // warm golden-hour light wash and soft vignette
    var wash = g.createLinearGradient(0, 0, W, H); wash.addColorStop(0, "rgba(255,200,120,.08)"); wash.addColorStop(1, "rgba(255,150,90,.06)");
    g.fillStyle = wash; g.fillRect(0, 0, W, H);
    var vig = g.createRadialGradient(W / 2, H * .55, H * .35, W / 2, H * .55, H * .85);
    vig.addColorStop(0, "rgba(30,20,10,0)"); vig.addColorStop(1, "rgba(30,20,10,.22)");
    g.fillStyle = vig; g.fillRect(0, 0, W, H);
  }

  function drawSprite(g, s, x, y, scale, rot) {
    g.save(); g.translate(x, y); if (rot) g.rotate(rot); g.scale(scale || 1, scale || 1); g.drawImage(s, -s._w / 2, -s._h / 2, s._w, s._h); g.restore();
  }

  /* layered frothy V-wake behind the stern */
  function drawWake(g, b, scroll, moving) {
    var sx = b.x, sy = b.y + 44;
    g.save();
    g.translate(sx, sy); g.rotate(b.tilt * .4);
    var len = moving ? 150 : 70;
    for (var side = -1; side <= 1; side += 2) {
      for (var L = 0; L < 3; L++) {
        var spread = .42 + L * .12;
        g.strokeStyle = "rgba(255,250,235," + (0.55 - L * 0.15).toFixed(2) + ")";
        g.lineWidth = 5 - L * 1.3;
        g.beginPath();
        for (var d = 0; d <= len; d += 8) {
          var wob = Math.sin(d * .09 - scroll * .05 + L) * (1 + d * .02);
          var x = side * (8 + d * spread) + wob, y = d;
          if (d === 0) g.moveTo(x, y); else g.lineTo(x, y);
        }
        g.stroke();
      }
    }
    // foam churn right behind the fan
    for (var f = 0; f < 9; f++) {
      var fd = wrap(f * 13 + scroll * .9, 110);
      var fx = Math.sin(f * 2.3 + scroll * .02) * (6 + fd * .12), fy = fd;
      g.fillStyle = "rgba(255,252,240," + (0.6 * (1 - fd / 110)).toFixed(3) + ")";
      g.beginPath(); g.ellipse(fx, fy, 4 + fd * .05, 2.4 + fd * .03, 0, 0, 6.2832); g.fill();
    }
    // V ripples trailing out
    g.strokeStyle = "rgba(255,244,214,.28)"; g.lineWidth = 1.2;
    for (var v = 1; v <= 4; v++) {
      var vd = wrap(v * 34 + scroll * .8, 140);
      g.beginPath(); g.moveTo(-vd * .55, vd); g.quadraticCurveTo(0, vd + 8, vd * .55, vd); g.stroke();
    }
    g.restore();
  }
  /* spinning propeller blur inside the wire cage */
  function drawProp(g, b, scroll, moving) {
    var sc = 1.05, fy = 28;  // fan center is 28px below the sprite center (sprite y 80, center 52)
    g.save(); g.translate(b.x, b.y); g.rotate(b.tilt); g.scale(sc, sc);
    var ang = scroll * (moving ? .12 : .05);
    g.save(); g.translate(0, fy);
    var blur = g.createRadialGradient(0, 0, 2, 0, 0, 13); blur.addColorStop(0, "rgba(230,235,240,.15)"); blur.addColorStop(.6, "rgba(210,220,228,.38)"); blur.addColorStop(1, "rgba(210,220,228,.05)");
    g.fillStyle = blur; g.beginPath(); g.arc(0, 0, 12.5, 0, 6.2832); g.fill();
    g.rotate(ang);
    for (var i = 0; i < 3; i++) {
      g.rotate(2.0944);
      g.fillStyle = "rgba(60,66,76,.55)";
      g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(6, -5, 12, -2); g.quadraticCurveTo(7, 2, 0, 0); g.fill();
      g.fillStyle = "rgba(255,255,255,.25)";
      g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-4, 8, 2, 12); g.quadraticCurveTo(3, 6, 0, 0); g.fill();
    }
    g.fillStyle = "#c0392b"; g.beginPath(); g.arc(0, 0, 3, 0, 6.2832); g.fill();
    g.fillStyle = "rgba(255,220,200,.7)"; g.beginPath(); g.arc(-.8, -.8, 1.1, 0, 6.2832); g.fill();
    g.restore();
    g.restore();
  }

  /* ---------- the game ---------- */
  function start(opts) {
    stop();
    var canvas = opts.canvas, g = canvas.getContext("2d");
    var S = sprites();
    var W = 480, H = 760;
    var G = cur = {
      opts: opts, canvas: canvas, running: true, phase: "ready", t: 0, left: RUN_SECONDS, score: 0, scroll: 0,
      boat: { x: W / 2, y: H - 130, vx: 0, tilt: 0 }, keys: {}, target: null, items: [], parts: [], pops: [], spawn: 0.6, shake: 0, invuln: 0, combo: 0,
      raf: 0, last: 0, ended: false
    };
    function resize() {
      var r = canvas.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
      var w = Math.max(200, Math.round(r.width)), h = Math.max(300, Math.round(r.height));
      canvas.width = w * dpr; canvas.height = h * dpr;
      // world is W wide; scale to fit width, keep aspect
      G.scale = canvas.width / W; H = canvas.height / G.scale; G.H = H; G.boat.y = H - Math.min(150, H * .2);
    }
    G.resize = resize; resize();
    window.addEventListener("resize", resize);

    function spawnItem() {
      var roll = Math.random(), kind = roll < .34 ? "postcard" : roll < .62 ? "orange" : roll < .84 ? "log" : "gator";
      var x = 44 + Math.random() * (W - 88);
      var speed = 150 + Math.min(120, G.t * 4) + Math.random() * 40;
      G.items.push({ kind: kind, x: x, y: -50, vy: speed, vx: kind === "gator" ? (Math.random() < .5 ? -1 : 1) * (30 + Math.random() * 30) : 0, ph: Math.random() * 6 });
    }
    function burst(x, y, color, n, spd) {
      for (var i = 0; i < n; i++) { var a = Math.random() * 6.28, v = (spd || 120) * (.4 + Math.random() * .8); G.parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, life: .5 + Math.random() * .4, c: color, r: 2 + Math.random() * 3 }); }
    }
    function splash(x, y) { for (var i = 0; i < 8; i++) G.parts.push({ x: x + (Math.random() - .5) * 20, y: y, vx: (Math.random() - .5) * 80, vy: -60 - Math.random() * 80, life: .45, c: "rgba(220,245,255,.9)", r: 2 + Math.random() * 2 }); }

    G.begin = function () { if (G.phase !== "ready") return; G.phase = "play"; G.last = performance.now(); sfx("travel"); if (opts.onStart) opts.onStart(); };
    G.timeScale = opts.timeScale || 1;

    function update(dt) {
      G.scroll += dt * 220;
      if (G.phase !== "play") return;
      G.t += dt; G.left = Math.max(0, RUN_SECONDS - G.t);
      var b = G.boat, dir = 0;
      if (G.keys.left) dir -= 1; if (G.keys.right) dir += 1;
      if (G.target !== null) { var d = G.target - b.x; if (Math.abs(d) > 4) dir = d > 0 ? 1 : -1; else b.x = G.target; }
      b.vx += (dir * 520 - b.vx) * Math.min(1, dt * 9);
      b.x += b.vx * dt;
      if (b.x < 36) { b.x = 36; b.vx = 0; } if (b.x > W - 36) { b.x = W - 36; b.vx = 0; }
      b.tilt += ((b.vx / 520) * .35 - b.tilt) * Math.min(1, dt * 10);
      if (Math.random() < dt * 14) splash(b.x + (Math.random() - .5) * 30, b.y + 44);

      G.spawn -= dt;
      if (G.spawn <= 0) { spawnItem(); G.spawn = Math.max(.32, .75 - G.t * .012); }
      if (G.invuln > 0) G.invuln -= dt;
      if (G.shake > 0) G.shake -= dt;

      for (var i = G.items.length - 1; i >= 0; i--) {
        var it = G.items[i];
        it.y += it.vy * dt; it.x += it.vx * dt; it.ph += dt * 3;
        if (it.kind === "gator" && (it.x < 50 || it.x > W - 50)) it.vx *= -1;
        var rx = it.kind === "log" ? 40 : it.kind === "gator" ? 40 : 22, ry = it.kind === "postcard" ? 18 : it.kind === "orange" ? 16 : 14;
        var hit = Math.abs(it.x - b.x) < rx + 20 && Math.abs(it.y - (b.y - 6)) < ry + 36;
        if (hit) {
          if (it.kind === "postcard" || it.kind === "orange") {
            var pts = it.kind === "postcard" ? 15 : 10; G.combo++; if (G.combo >= 5) pts += 5;
            G.score += pts; G.items.splice(i, 1);
            burst(it.x, it.y, it.kind === "postcard" ? "#fff3c4" : "#ffb347", 14, 150);
            G.pops.push({ x: it.x, y: it.y, txt: "+" + pts + (G.combo >= 5 ? " combo!" : ""), life: .9 });
            sfx(it.kind === "postcard" ? "pickup" : "pop");
            if (opts.onScore) opts.onScore(G.score);
            continue;
          } else if (G.invuln <= 0) {
            G.score = Math.max(0, G.score - 10); G.combo = 0; G.invuln = 1.1; G.shake = .35; G.items.splice(i, 1);
            burst(it.x, it.y, "#bfe3ff", 16, 170); G.pops.push({ x: b.x, y: b.y - 50, txt: "-10", life: .9, bad: true });
            sfx("splash"); if (opts.onScore) opts.onScore(G.score); if (opts.onHit) opts.onHit();
            continue;
          }
        }
        if (it.y > H + 60) { if (it.kind === "postcard" || it.kind === "orange") G.combo = 0; G.items.splice(i, 1); }
      }
      if (G.left <= 0 && !G.ended) { G.ended = true; G.phase = "over"; sfx("fanfare"); if (opts.onEnd) opts.onEnd(G.score); }
    }

    function draw() {
      var H2 = G.H || H;
      g.setTransform(G.scale, 0, 0, G.scale, 0, 0);
      g.save();
      if (G.shake > 0) g.translate((Math.random() - .5) * 10, (Math.random() - .5) * 10);
      drawBg(g, W, H2, G.scroll, G.t);
      G.items.forEach(function (it) {
        // water ripples around obstacles and bobbing reflections under collectibles
        if (it.kind === "log" || it.kind === "gator") {
          var wob = Math.sin(it.ph * 1.5) * 1.5;
          g.strokeStyle = "rgba(255,244,214,.35)"; g.lineWidth = 1.4;
          ell(g, it.x, it.y + 3, (it.kind === "log" ? 50 : 54) + wob, 15 + wob * .4); g.stroke();
        } else {
          g.fillStyle = "rgba(20,45,40,.18)"; ell(g, it.x + 3, it.y + 9, 18, 6); g.fill();
          g.strokeStyle = it.kind === "postcard" ? "rgba(255,236,180,.45)" : "rgba(255,210,130,.45)"; g.lineWidth = 1.3;
          ell(g, it.x, it.y + 8, 20 + Math.sin(it.ph) * 2, 6 + Math.sin(it.ph) * .8); g.stroke();
        }
        if (it.kind === "log") drawSprite(g, S.log, it.x, it.y, 1, Math.sin(it.ph) * .08);
        else if (it.kind === "gator") drawSprite(g, S.gator, it.x, it.y, 1, it.vx < 0 ? Math.PI : 0);
        else if (it.kind === "postcard") {
          var gl = g.createRadialGradient(it.x, it.y, 4, it.x, it.y, 40); gl.addColorStop(0, "rgba(255,226,140,.55)"); gl.addColorStop(1, "rgba(255,226,140,0)");
          g.fillStyle = gl; g.beginPath(); g.arc(it.x, it.y, 40, 0, 6.2832); g.fill();
          g.save(); g.shadowColor = "rgba(255,220,120,.9)"; g.shadowBlur = 12; drawSprite(g, S.postcard, it.x, it.y + Math.sin(it.ph) * 3, 1.1, Math.sin(it.ph) * .2); g.restore();
        }
        else {
          var og = g.createRadialGradient(it.x, it.y, 3, it.x, it.y, 32); og.addColorStop(0, "rgba(255,180,70,.5)"); og.addColorStop(1, "rgba(255,180,70,0)");
          g.fillStyle = og; g.beginPath(); g.arc(it.x, it.y, 32, 0, 6.2832); g.fill();
          g.save(); g.shadowColor = "rgba(255,170,50,.8)"; g.shadowBlur = 10; drawSprite(g, S.orange, it.x, it.y + Math.sin(it.ph) * 1.5, 1.1, Math.sin(it.ph * .7) * .15); g.restore();
        }
      });
      var b = G.boat;
      drawWake(g, b, G.scroll, G.phase === "play");
      // soft drop shadow on the water
      g.save(); g.translate(b.x + 7, b.y + 9); g.rotate(b.tilt); g.scale(1.05, 1.05);
      g.fillStyle = "rgba(15,35,35,.28)"; g.beginPath();
      g.moveTo(0, -47); g.bezierCurveTo(22, -36, 27, -16, 26, 8); g.lineTo(23, 40); g.lineTo(-23, 40); g.lineTo(-26, 8); g.bezierCurveTo(-27, -16, -22, -36, 0, -47); g.closePath(); g.fill();
      g.restore();
      if (!(G.invuln > 0 && Math.floor(G.invuln * 12) % 2 === 0)) {
        drawSprite(g, S.boat, b.x, b.y, 1.05, b.tilt);
        drawProp(g, b, G.scroll, G.phase === "play");
      }
      G.parts.forEach(function (p) { g.globalAlpha = Math.max(0, p.life * 1.6); g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill(); });
      g.globalAlpha = 1;
      G.pops.forEach(function (p) { g.globalAlpha = Math.min(1, p.life * 1.5); g.font = "900 26px system-ui, sans-serif"; g.textAlign = "center"; g.lineWidth = 5; g.strokeStyle = "#2b2118"; g.strokeText(p.txt, p.x, p.y); g.fillStyle = p.bad ? "#ff8a80" : "#ffe066"; g.fillText(p.txt, p.x, p.y); });
      g.globalAlpha = 1;
      g.restore();
    }

    function frame(now) {
      if (!G.running) return;
      var dt = Math.min(.05, (now - (G.last || now)) / 1000) * (window.PP_AIRBOAT_TIMESCALE || G.timeScale); G.last = now;
      update(dt);
      for (var i = G.parts.length - 1; i >= 0; i--) { var p = G.parts[i]; p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 160 * dt; if (p.life <= 0) G.parts.splice(i, 1); }
      for (var j = G.pops.length - 1; j >= 0; j--) { var q = G.pops[j]; q.life -= dt; q.y -= 40 * dt; if (q.life <= 0) G.pops.splice(j, 1); }
      draw();
      if (opts.onTick) opts.onTick(G.left, G.score, G.phase);
      G.raf = requestAnimationFrame(frame);
    }
    G.raf = requestAnimationFrame(frame);
    return G;
  }

  function stop() {
    if (!cur) return;
    cur.running = false; cancelAnimationFrame(cur.raf);
    if (cur.resize) window.removeEventListener("resize", cur.resize);
    if (cur.unbind) cur.unbind();
    cur = null;
  }

  return { start: start, stop: stop, RUN_SECONDS: RUN_SECONDS, current: function () { return cur; } };
})();
