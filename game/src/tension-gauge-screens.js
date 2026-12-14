// tension-gauge-screens.js — Sonar Ledger screens. One glanceable system (four depth
// bands + one tension gauge), big silhouettes, cream ledger panels over
// the water. Every screen carries the real counts footer from COUNTS.
"use strict";

var INK = "#17303c", CREAM = "#f7f0dc", PAPER = "#fffaf0",
    CORAL = "#e4572e", GOLD = "#e8b13c", TEAL = "#14606e", MINT = "#7fc8bc";

function txt(c, s, x, y, size, col, align, weight) {
  c.fillStyle = col || INK;
  c.font = (weight || 600) + " " + size + "px system-ui, sans-serif";
  c.textAlign = align || "left";
  c.fillText(s, x, y);
}
function panel(c, x, y, w, h, fill) {
  c.save();
  c.shadowColor = "rgba(8,30,42,0.35)"; c.shadowBlur = 18; c.shadowOffsetY = 5;
  c.fillStyle = fill || PAPER;
  rr(c, x, y, w, h, 16); c.fill();
  c.restore();
  c.strokeStyle = "rgba(23,48,60,0.14)"; c.lineWidth = 1.5;
  rr(c, x, y, w, h, 16); c.stroke();
}
function button(c, x, y, w, h, label, fn, opts) {
  opts = opts || {};
  var hover = G.mouse.x >= x && G.mouse.x <= x + w && G.mouse.y >= y && G.mouse.y <= y + h;
  c.fillStyle = opts.disabled ? "#cbbfa5"
    : opts.primary ? (hover ? "#f0683c" : CORAL)
    : opts.active ? TEAL
    : hover ? "#f2e6c8" : CREAM;
  rr(c, x, y, w, h, 10); c.fill();
  c.strokeStyle = "rgba(23,48,60,0.25)"; c.lineWidth = 1.2;
  rr(c, x, y, w, h, 10); c.stroke();
  txt(c, label, x + w / 2, y + h / 2 + (opts.size || 16) * 0.36,
      opts.size || 16, (opts.primary || opts.active) ? "#ffffff" : INK, "center", 750);
  if (!opts.disabled) G.buttons.push({ x: x, y: y, w: w, h: h, fn: fn });
}
function chip(c, x, y, label, col) {
  c.font = "750 13px system-ui, sans-serif";
  var w = c.measureText(label).width + 20;
  c.fillStyle = col; rr(c, x, y, w, 24, 12); c.fill();
  txt(c, label, x + w / 2, y + 16.5, 13, "#ffffff", "center", 750);
  return w;
}
function rarityCol(r) {
  return ["#7a8b8f", "#3a9e6e", "#2e7db5", "#7a4fc0", "#e8a00c"][r];
}
// Word-wrap into at most maxLines lines that fit maxW — menu notes are
// never truncated with an ellipsis.
function wrapLines(c, text, maxW, size, weight, maxLines) {
  c.font = (weight || 600) + " " + size + "px system-ui, sans-serif";
  var words = String(text).split(" "), lines = [], cur = "";
  words.forEach(function (w) {
    var next = cur ? cur + " " + w : w;
    if (c.measureText(next).width > maxW && cur) { lines.push(cur); cur = w; }
    else cur = next;
  });
  if (cur) lines.push(cur);
  return lines.slice(0, maxLines || 2);
}
function drawWrapped(c, text, x, y, maxW, size, col, weight, maxLines) {
  wrapLines(c, text, maxW, size, weight, maxLines).forEach(function (ln, i) {
    txt(c, ln, x, y + i * (size + 3), size, col, "left", weight);
  });
}
// Day-goal pill: progress counts sold + creel; bonus banks on sale.
function drawQuotaPill(c, x, y, w) {
  var q = dayQuota(), prog = quotaProgress(), u = clamp(prog / q, 0, 1);
  var done = quotaBanked(), ready = !done && prog >= q;
  c.fillStyle = "rgba(13,42,54,0.88)"; rr(c, x, y, w, 40, 12); c.fill();
  txt(c, "DAY GOAL " + prog + "/" + q + "c", x + 14, y + 17, 14.5,
      ready || done ? "#ffd166" : "#ffffff", "left", 900);
  txt(c, done ? "bonus banked" : ready ? "sell to bank +" + quotaBonus() + "c"
      : "+" + quotaBonus() + "c bonus", x + w - 14, y + 17, 12.5,
      ready || done ? "#ffd166" : MINT, "right", 800);
  c.fillStyle = "rgba(255,255,255,0.22)"; rr(c, x + 14, y + 25, w - 28, 8, 4); c.fill();
  c.fillStyle = ready || done ? GOLD : "#2ee06f";
  if (u > 0.01) { rr(c, x + 14, y + 25, (w - 28) * u, 8, 4); c.fill(); }
}
// Lure / rod shop art by type — no plain ellipses.
function drawLureIcon(c, l, x, y) {
  c.save(); c.translate(x, y);
  if (l.t === 0) {           // spoon: dished oval, shine, treble hook
    c.rotate(0.5); c.fillStyle = l.col;
    c.beginPath(); c.ellipse(0, 0, 15, 8, 0, 0, 7); c.fill();
    c.strokeStyle = "rgba(23,48,60,0.45)"; c.lineWidth = 1.4;
    c.beginPath(); c.ellipse(0, 0, 15, 8, 0, 0, 7); c.stroke();
    c.fillStyle = "rgba(255,255,255,0.75)";
    c.beginPath(); c.ellipse(-5, -3, 6, 2.6, -0.4, 0, 7); c.fill();
    c.strokeStyle = "#5a6b72"; c.lineWidth = 1.8;
    c.beginPath(); c.arc(16, 7, 5, 0.2, 4.4); c.stroke();
    c.beginPath(); c.arc(11, 10, 5, 2.4, 6.4); c.stroke();
  } else if (l.t === 1) {    // fly: swept wings + hackle + tail fibres
    c.strokeStyle = "rgba(255,255,255,0.85)"; c.lineWidth = 2; c.lineCap = "round";
    [-0.9, -0.45, 0, 0.45].forEach(function (a) {
      c.beginPath(); c.moveTo(-8, 2); c.lineTo(-8 - Math.cos(a) * 13, 2 + Math.sin(a) * 11); c.stroke();
    });
    c.fillStyle = l.col;
    c.beginPath(); c.ellipse(2, 0, 13, 5, -0.25, 0, 7); c.fill();
    c.strokeStyle = l.col; c.lineWidth = 2.4;
    for (var i = 0; i < 5; i++) {
      c.beginPath(); c.moveTo(-4 + i * 3.4, -3); c.lineTo(-6 + i * 3.4, -11); c.stroke();
    }
    c.fillStyle = "#17303c"; c.beginPath(); c.arc(13, -2, 2.6, 0, 7); c.fill();
    c.strokeStyle = "#5a6b72"; c.lineWidth = 1.8;
    c.beginPath(); c.arc(8, 8, 5.5, 0.4, 4.8); c.stroke();
  } else if (l.t === 2) {    // jig: round head, eye, skirt strands
    c.strokeStyle = l.col; c.lineWidth = 2.6; c.lineCap = "round";
    for (var j = 0; j < 7; j++) {
      c.beginPath(); c.moveTo(-2, 3);
      c.quadraticCurveTo(-14 - j, 8 + j * 1.4, -20 - (j % 3) * 3, 4 + j * 2.2);
      c.stroke();
    }
    c.fillStyle = l.col; c.beginPath(); c.arc(6, -3, 9, 0, 7); c.fill();
    c.fillStyle = "rgba(255,255,255,0.8)";
    c.beginPath(); c.arc(3, -6, 3.4, 0, 7); c.fill();
    c.fillStyle = "#17303c"; c.beginPath(); c.arc(9, -4, 2.2, 0, 7); c.fill();
    c.strokeStyle = "#5a6b72"; c.lineWidth = 1.8;
    c.beginPath(); c.arc(12, 7, 5.5, 0.2, 4.6); c.stroke();
  } else {                   // bait: curled worm + roe beads
    c.strokeStyle = l.col; c.lineWidth = 6; c.lineCap = "round";
    c.beginPath(); c.moveTo(-16, 6);
    c.bezierCurveTo(-8, -10, 2, 10, 10, -4); c.stroke();
    c.strokeStyle = "rgba(255,255,255,0.55)"; c.lineWidth = 2;
    c.beginPath(); c.moveTo(-14, 3); c.bezierCurveTo(-7, -7, 2, 6, 9, -5); c.stroke();
    c.fillStyle = "#e4572e";
    [[14, 6], [19, 1], [15, -4]].forEach(function (b) {
      c.beginPath(); c.arc(b[0], b[1], 3.6, 0, 7); c.fill();
      c.fillStyle = "rgba(255,255,255,0.8)";
      c.beginPath(); c.arc(b[0] - 1.2, b[1] - 1.2, 1.2, 0, 7); c.fill();
      c.fillStyle = "#e4572e";
    });
  }
  c.restore();
}
function drawRodIcon(c, r, x, y, equipped) {
  c.save(); c.translate(x, y);
  c.strokeStyle = equipped ? "#b57808" : "#7a5a34"; c.lineCap = "round";
  c.lineWidth = 4;
  c.beginPath(); c.moveTo(-26, 12); c.quadraticCurveTo(2, -4, 30, -16); c.stroke();
  c.lineWidth = 1.8; c.strokeStyle = "#3a2c20";
  c.beginPath(); c.moveTo(6, -3); c.quadraticCurveTo(20, -10, 30, -16); c.stroke();
  c.fillStyle = "#243b4a"; rr(c, -32, 9, 16, 7, 3.5); c.fill();   // grip
  c.strokeStyle = "#d8c9a0"; c.lineWidth = 2;                     // reel
  c.beginPath(); c.arc(-14, 16, 6, 0, 7); c.stroke();
  c.beginPath(); c.moveTo(-20, 16); c.lineTo(-8, 16); c.stroke();
  c.strokeStyle = "rgba(23,48,60,0.55)"; c.lineWidth = 1.4;       // guides
  [[-2, 1], [10, -6], [21, -12]].forEach(function (g) {
    c.beginPath(); c.arc(g[0], g[1] + 4, 2.8, 0, 7); c.stroke();
  });
  c.restore();
}

function drawTopBar(c) {
  c.fillStyle = "rgba(13,42,54,0.94)";
  c.fillRect(0, 0, 1280, 58);
  var fighting = G.screen === "fish" && G.phase === "fight";
  txt(c, "SONAR LEDGER", 22, fighting ? 40 : 37, fighting ? 26 : 23, "#ffffff", "left", 850);
  if (!fighting)
    txt(c, "reel hard and snap · ease off and lose it", 22, 52, 11.5, MINT, "left", 600);
  var tabs = fighting
    ? [["fish", "FISH"], ["waters", "WATERS"], ["codex", "CODEX"],
       ["log", "LOG"], ["shop", "SHOP"], ["help", "HELP"]]
    : [["fish", "FISH  F"], ["waters", "WATERS  M"], ["codex", "CODEX  C"],
       ["log", "LOG  L"], ["shop", "SHOP  B"], ["help", "HELP  H"]];
  var x = 332;
  tabs.forEach(function (tb) {
    var w = tb[0] === "waters" ? 108 : 92;
    button(c, x, 11, w, 36, tb[1], function () { G.screen = tb[0]; },
      { active: G.screen === tb[0], size: 14.5 });
    x += w + 8;
  });
  txt(c, S.coins + " coins", 1260, 27, 18, GOLD, "right", 800);
  txt(c, fighting ? "Day " + S.day + "  ·  Lv " + level() +
        "  ·  goal " + quotaProgress() + "/" + dayQuota() + "c"
      : "Day " + S.day + "  " + clockStr() + "  " + WEATHERS[S.weather].n +
        "  tide " + TIDES[S.tide] + "  Lv " + level(),
      1260, 48, 13.5, "#dceef2", "right", 650);
  // XP sliver toward the next water unlock.
  var lv = level(), xpLo = xpForLevel(lv), xpHi = xpForLevel(lv + 1);
  var xpU = lv >= 9 ? 1 : clamp((S.xp - xpLo) / Math.max(1, xpHi - xpLo), 0, 1);
  c.fillStyle = "rgba(255,255,255,0.16)"; c.fillRect(332, 55, 588, 3);
  c.fillStyle = GOLD; if (xpU > 0.01) c.fillRect(332, 55, 588 * xpU, 3);
}
function drawFooter(c) {
  c.fillStyle = "rgba(13,42,54,0.94)";
  c.fillRect(0, 686, 1280, 34);
  if (G.screen === "fish" && G.phase === "fight") {
    txt(c, COUNTS.species + " species  ·  " + COUNTS.waters + " waters  ·  " +
        COUNTS.legendaries + " legendaries",
        22, 708, 15, "#ffffff", "left", 700);
    txt(c, "caught " + S.stats.catch + "  ·  codex " +
        Object.keys(S.codex).length + "/" + COUNTS.species,
        1260, 708, 15, GOLD, "right", 700);
    return;
  }
  txt(c, COUNTS.species + " species  ·  " + COUNTS.waters + " waters  ·  " +
      COUNTS.lures + " lures  ·  " + COUNTS.rods + " rods  ·  " +
      COUNTS.quests + " quests  ·  " + COUNTS.legendaries + " legendaries  ·  " +
      COUNTS.bands + " depth bands",
      22, 708, 15, "#ffffff", "left", 700);
  txt(c, "caught " + S.stats.catch + "  ·  codex " + Object.keys(S.codex).length +
      "/" + COUNTS.species + "  ·  creel " + S.creel.length + " fish (" +
      creelValue() + "c)  ·  day goal " + quotaProgress() + "/" + dayQuota() + "c",
      1260, 708, 15, GOLD, "right", 700);
}
function drawMsg(c) {
  if (G.msgT > 0 && G.msg) {
    c.font = "700 17px system-ui, sans-serif";
    var w = Math.min(900, c.measureText(G.msg).width + 44);
    var my = G.phase === "fight" ? 508 : 636;
    c.fillStyle = "rgba(13,42,54,0.88)";
    rr(c, 640 - w / 2, my, w, 38, 19); c.fill();
    txt(c, G.msg, 640, my + 24, 17, "#ffffff", "center", 700);
  }
  if (G.toastT > 0 && G.toast) {
    c.font = "800 18px system-ui, sans-serif";
    var tw = c.measureText(G.toast).width + 48;
    c.fillStyle = GOLD;
    rr(c, 640 - tw / 2, 70, tw, 40, 12); c.fill();
    txt(c, G.toast, 640, 96, 18, INK, "center", 800);
  }
}

// ---------- FISH screen ----------
function drawFishScreen(c) {
  var fighting = G.phase === "fight" && G.fish;
  var scene = drawScene(c, water(), G.t, { sonar: G.phase === "wait" || G.phase === "sink",
    focusBand: fighting ? G.fish.sp.d : -1 });
  var surf = scene.surf, bandH = scene.bandH;
  // Ambient shadows in their bands.
  G.shadows.forEach(function (sh) {
    var y = bandY(surf, bandH, sh.band) + Math.sin(G.t * 0.9 + sh.phase) * 9;
    drawFish(c, sh.sp, sh.x, y, sh.size, sh.dir, G.t,
      { silhouette: true, phase: sh.phase, alpha: fighting ? 0.35 : 0.8 });
  });
  G.ripples.forEach(function (r) {
    c.strokeStyle = "rgba(255,255,255," + (0.55 * clamp(r.life, 0, 1)).toFixed(2) + ")";
    c.lineWidth = 2.2;
    c.beginPath(); c.ellipse(r.x, r.y, r.r, r.r * 0.22, 0, 0, 7); c.stroke();
    c.beginPath(); c.ellipse(r.x, r.y, r.r * 0.62, r.r * 0.14, 0, 0, 7); c.stroke();
  });
  var rodBend = fighting ? 0.25 + G.tension / 130
    : G.phase === "charge" ? G.power * 0.35 : 0.06;
  var castPose = G.phase === "charge" ? -G.power * 0.7
    : G.phase === "cast" ? Math.min(1, G.castT * 2.4) : 0;
  var holdingNow = G.keys[" "] || G.mouse.down;
  var reelSpin = fighting && holdingNow ? G.t * 14 : G.t * 1.2;
  var tip = drawBoat(c, 215, surf + 12, G.t, rodBend, castPose, water().accent, reelSpin);

  // Aim marker + power.
  if (G.phase === "aim" || G.phase === "charge") {
    var ax = G.phase === "charge" ? castTargetX(G.power, G.aimX) : G.aimX;
    c.strokeStyle = "rgba(255,255,255,0.85)"; c.lineWidth = 2;
    c.setLineDash([6, 7]);
    c.beginPath(); c.arc(ax, surf, 26 + Math.sin(G.t * 4) * 3, 0, 7); c.stroke();
    c.setLineDash([]);
    c.fillStyle = CORAL;
    c.beginPath(); c.arc(ax, surf, 5, 0, 7); c.fill();
    txt(c, G.phase === "charge" ? "landing here" : "cast here", ax, surf - 40, 14, "#ffffff", "center", 750);
    txt(c, Math.round((ax - 215) / 22) + " m out", ax, surf + 44, 13, "rgba(255,255,255,0.85)", "center", 700);
    if (G.phase === "charge") {
      panel(c, 470, 596, 340, 46);
      txt(c, "POWER", 492, 625, 15, INK, "left", 800);
      c.fillStyle = "#e4d8bc"; rr(c, 566, 610, 222, 18, 9); c.fill();
      c.fillStyle = "rgba(58,158,110,0.4)";   // long-cast rarity zone
      c.fillRect(566 + 222 * 0.72, 610, 222 * 0.28, 18);
      txt(c, "rare water", 566 + 222 * 0.86, 606, 11, "#2e8a5a", "center", 800);
      c.fillStyle = G.power > 0.82 ? CORAL : G.power > 0.5 ? GOLD : "#3a9e6e";
      if (G.power > 0.01) { rr(c, 566, 610, 222 * G.power, 18, 9); c.fill(); }
      txt(c, Math.round(G.power * 100) + "%", 566 + 111, 624, 14, INK, "center", 800);
    }
  }

  // Line + lure + hooked fish.
  var lurePt = null;
  if (G.phase === "cast") {
    var u = G.castT;
    lurePt = { x: lerp(tip.x, G.castTo.x, u),
               y: lerp(tip.y, surf, u) - Math.sin(u * Math.PI) * 150 };
  } else if (G.phase === "sink" || G.phase === "wait" || G.phase === "bite") {
    lurePt = { x: G.lureX, y: depthToY(surf, bandH, G.lureDepth) };
  } else if (fighting) {
    lurePt = { x: G.fish.x + G.fish.sp.sh[0] * 46, y: depthToY(surf, bandH, G.fish.depth) };
  }
  if (liftingFish(c, surf, bandH)) { /* catch splash handled in modal */ }
  if (lurePt) {
    // Line with sag; vibration grows with tension.
    var vib = fighting ? Math.sin(G.t * 42) * G.tension * 0.045 : 0;
    var sag = fighting ? 8 : 46;
    var ctrlX = (tip.x + lurePt.x) / 2;
    var ctrlY = Math.max(tip.y, lurePt.y) + sag + vib;
    // Dark under-stroke so the line reads against sky and bright water.
    c.strokeStyle = "rgba(13,42,54,0.55)"; c.lineWidth = fighting ? 4.2 : 3.4;
    c.lineCap = "round";
    c.beginPath(); c.moveTo(tip.x, tip.y);
    c.quadraticCurveTo(ctrlX, ctrlY, lurePt.x, lurePt.y + vib); c.stroke();
    c.strokeStyle = fighting && G.tension > 85 ? "#ff5a3c" : "rgba(255,255,255,0.95)";
    c.lineWidth = fighting ? 2.4 : 1.8;
    c.beginPath();
    c.moveTo(tip.x, tip.y);
    c.quadraticCurveTo(ctrlX, ctrlY, lurePt.x, lurePt.y + vib);
    c.stroke();
    // Splash crown where the line cuts the surface.
    if (G.phase !== "cast" && lurePt.y > surf) {
      var uEntry = clamp((surf - tip.y) / Math.max(1, lurePt.y - tip.y), 0, 1);
      var entryX = (1 - uEntry) * (1 - uEntry) * tip.x +
                   2 * (1 - uEntry) * uEntry * ctrlX + uEntry * uEntry * lurePt.x;
      drawLineSplash(c, entryX, surf, G.t,
        fighting ? 0.95 + G.tension / 110 : G.phase === "bite" ? 1.25 : 0.55);
    }
    if (!fighting) {
      // Lure body in its own color, wobbling like it swims, with a halo
      // so the eye never loses it against the bands.
      var wob = Math.sin(G.t * 7) * 0.45;
      var halo = c.createRadialGradient(lurePt.x, lurePt.y, 2, lurePt.x, lurePt.y, 30);
      halo.addColorStop(0, "rgba(255,240,200,0.5)");
      halo.addColorStop(1, "rgba(255,240,200,0)");
      c.fillStyle = halo;
      c.beginPath(); c.arc(lurePt.x, lurePt.y, 30, 0, 7); c.fill();
      c.save(); c.translate(lurePt.x, lurePt.y); c.rotate(wob);
      c.fillStyle = lure().col;
      c.beginPath(); c.ellipse(0, 0, 12, 6.5, 0, 0, 7); c.fill();
      c.strokeStyle = "rgba(23,48,60,0.6)"; c.lineWidth = 1.5;
      c.beginPath(); c.arc(10, 7, 5, 0.4, 4.6); c.stroke();
      c.fillStyle = "rgba(255,255,255,0.85)";
      c.beginPath(); c.arc(-4, -2, 2.4, 0, 7); c.fill();
      c.restore();
      if (G.phase !== "cast") {
        txt(c, Math.round(G.lureDepth) + " m", lurePt.x + 20, lurePt.y + 5, 15, "#ffffff", "left", 800);
      }
    }
  }
  if (fighting) drawFight(c, surf, bandH);
  if (G.phase === "bite") {
    var bx = G.lureX, by = surf - 54 - Math.abs(Math.sin(G.t * 10)) * 10;
    c.fillStyle = CORAL;
    c.beginPath(); c.arc(bx, by, 27, 0, 7); c.fill();
    txt(c, "!", bx, by + 13, 38, "#ffffff", "center", 900);
    txt(c, "HOOK IT — SPACE / CLICK", bx, by - 42, 18, "#ffffff", "center", 850);
  }
  if (G.phase === "wait") {
    txt(c, "sonar: something is circling the " + BANDS[G.targetBand].name + " band…",
        G.lureX, surf - 34, 15.5, "#ffffff", "center", 700);
  }
  if (G.phase !== "fight" && G.phase !== "catch")
    drawQuotaPill(c, 948, 70, 314);
  drawTackleBar(c);
  drawInstruction(c);
  if (G.phase === "catch" && G.catchCard) drawCatchCard(c);
}
function liftingFish() { return false; }

function drawFight(c, surf, bandH) {
  var sp = G.fish.sp;
  var fy = depthToY(surf, bandH, G.fish.depth);
  var size = clamp(205 + G.fish.kg * 16, 215, 350);
  // Glow ring so the hooked fish owns the frame.
  var g = c.createRadialGradient(G.fish.x, fy, 10, G.fish.x, fy, size * 1.25);
  g.addColorStop(0, "rgba(255,240,200,0.34)");
  g.addColorStop(1, "rgba(255,240,200,0)");
  c.fillStyle = g;
  c.beginPath(); c.arc(G.fish.x, fy, size * 1.25, 0, 7); c.fill();
  var dir = G.surge && G.surge.phase === "run" ? G.surge.dir : -1;
  drawFish(c, sp, G.fish.x, fy, size, dir === 1 ? 1 : -1, G.t,
    { bend: 1, phase: 1.3 });
  // Name plate over the fish.
  c.font = "900 30px system-ui, sans-serif";
  var label = sp.n + "  ·  " + G.fish.kg.toFixed(1) + " kg";
  var w = c.measureText(label).width + 36;
  c.fillStyle = "rgba(13,42,54,0.88)";
  rr(c, G.fish.x - w / 2, fy - size * 0.62 - 56, w, 50, 12); c.fill();
  txt(c, label, G.fish.x, fy - size * 0.62 - 22, 30, "#ffffff", "center", 900);
  chip(c, G.fish.x - w / 2, fy - size * 0.62 - 86, RARITY[sp.r], rarityCol(sp.r));

  // Surge telegraph: big arrow, the counter-steer cue.
  if (G.surge) {
    var tell = G.surge.phase === "tell";
    var arrow = G.surge.dir < 0 ? "◀◀" : "▶▶";
    var key = G.surge.dir < 0 ? "hold A / ◀" : "hold D / ▶";
    c.fillStyle = tell ? "#ffb703" : "#f0441e";
    rr(c, 440, 66, 400, 70, 14); c.fill();
    c.strokeStyle = "#ffffff"; c.lineWidth = 3; rr(c, 440, 66, 400, 70, 14); c.stroke();
    txt(c, (tell ? "IT RUNS " : "RUNNING ") + arrow + "  " + Math.round(G.tension),
        640, 104, 34, "#ffffff", "center", 900);
    txt(c, key + " to counter — or tension spikes", 640, 128, 16, "#ffffff", "center", 800);
  }

  // Surge pressure: the frame edges heat up while it runs.
  if (G.surge && G.surge.phase === "run") {
    var sv = c.createRadialGradient(640, 380, 380, 640, 380, 840);
    sv.addColorStop(0, "rgba(228,87,46,0)");
    sv.addColorStop(1, "rgba(228,87,46," + (0.16 + 0.08 * Math.sin(G.t * 10)).toFixed(2) + ")");
    c.fillStyle = sv; c.fillRect(0, 58, 1280, 628);
  }
  // Tension gauge: the one big readable bar.
  panel(c, 250, 560, 780, 116);
  if (G.tension > 85) {  // danger frame pulses with the snap meter
    c.strokeStyle = "rgba(228,87,46," + (0.45 + 0.4 * Math.sin(G.t * 12)).toFixed(2) + ")";
    c.lineWidth = 3.5; rr(c, 250, 560, 780, 116, 16); c.stroke();
  }
  txt(c, "HOLD reels  ·  EASE cools  ·  stay in the green", 282, 592, 20, INK, "left", 900);
  txt(c, Math.round(G.tension) + "", 1000, 600, 54,
      G.tension > 85 ? CORAL : G.tension < 25 ? "#0877c9" : "#07984f", "right", 900);
  var gx = 282, gw = 718, gy = 608;
  c.fillStyle = "#d8e4d2"; rr(c, gx, gy, gw, 22, 6); c.fill();
  c.fillStyle = "#54b9ff"; rr(c, gx, gy, gw * 0.25, 22, 6); c.fill();       // slack
  c.fillStyle = "#2ee06f"; c.fillRect(gx + gw * 0.35, gy, gw * 0.43, 22);  // green
  c.fillStyle = "#ffb703"; c.fillRect(gx + gw * 0.78, gy, gw * 0.12, 22);  // warn
  c.fillStyle = "#ff4d2e"; rr(c, gx + gw * 0.90, gy, gw * 0.10, 22, 6); c.fill(); // snap
  txt(c, "SLACK", gx + gw * 0.12, gy + 40, 12, "#2e7db5", "center", 800);
  txt(c, "GREEN", gx + gw * 0.565, gy + 40, 13, "#2e8a5a", "center", 800);
  txt(c, "SNAP", gx + gw * 0.95, gy + 40, 12, CORAL, "center", 800);
  var mx = gx + gw * G.tensionShown / 100;
  c.fillStyle = INK;
  c.beginPath();
  c.moveTo(mx, gy - 8); c.lineTo(mx - 9, gy - 22); c.lineTo(mx + 9, gy - 22);
  c.closePath(); c.fill();
  c.fillRect(mx - 2.5, gy - 4, 5, 30);
  txt(c, BANDS[sp.d].name + "  ·  " + G.distance.toFixed(0) + " m out",
      282, 666, 16, INK, "left", 800);
  // Stamina as a bar, not a number: watch it drain in the green.
  txt(c, "FISH TIRES " + Math.round((1 - G.stamina) * 100) + "%", 660, 666, 15, "#33505e", "left", 900);
  c.fillStyle = "#e4d8bc"; rr(c, 800, 654, 200, 13, 6); c.fill();
  c.fillStyle = G.stamina > 0.45 ? "#3a9e6e" : G.stamina > 0.18 ? GOLD : CORAL;
  if (G.stamina > 0.01) { rr(c, 800, 654, 200 * G.stamina, 13, 6); c.fill(); }
  if (G.stamina <= 0) txt(c, "EXHAUSTED", 848, 644, 12, CORAL, "center", 900);
}

function drawTackleBar(c) {
  if (G.phase === "fight") {
    // One chip only: the fight owns the frame.
    c.font = "800 16px system-ui, sans-serif";
    var fl = BANDS[G.targetBand].name + " + " + lure().n + " + tide " + TIDES[S.tide] + " -> this fish";
    var fw = c.measureText(fl).width + 36;
    c.fillStyle = "rgba(13,42,54,0.88)";
    rr(c, 18, 508, fw, 40, 12); c.fill();
    txt(c, fl, 18 + fw / 2, 534, 16, "#ffffff", "center", 800);
    return;
  }
  // Bottom-left: water, lure, depth band chips — always one click away.
  panel(c, 18, 560, 296, 112);
  txt(c, water().name, 36, 586, 19, INK, "left", 850);
  drawLureIcon(c, lure(), 282, 584);
  txt(c, lure().n + " · " + LURE_TYPES[lure().t], 36, 604, 13.5, "#4a6572", "left", 700);
  txt(c, rod().n, 254, 604, 12.5, "#4a6572", "right", 650);
  var canTackle = G.phase === "aim" || G.phase === "charge";
  for (var i = 0; i < 4; i++) {
    (function (band) {
      button(c, 36 + band * 66, 626, 60, 32, BANDS[band].name.slice(0, 4),
        function () { G.targetBand = band; say("Lure will sink to " + BANDS[band].name + " (" + BANDS[band].range + ")."); },
        { active: G.targetBand === band, size: 12.5, disabled: !canTackle });
      if (lure().band === band) {  // home-band dot under the chip
        c.fillStyle = GOLD;
        c.beginPath(); c.arc(36 + band * 66 + 30, 664, 3.4, 0, 7); c.fill();
      }
      if (feedingBand() === band) {  // tide-feeding marker over the chip
        txt(c, "feeding", 36 + band * 66 + 30, 621, 10.5, "#2e8a5a", "center", 850);
      }
    })(i);
  }
}
function drawInstruction(c) {
  var s = "";
  if (G.phase === "aim") s = "Aim with mouse / A D · hold SPACE: power carries to the ring · long casts find rare water";
  else if (G.phase === "charge") s = "Release to cast — farther reaches deeper shadows";
  else if (G.phase === "sink") s = "Sinking to the " + BANDS[G.targetBand].name + " band…";
  else if (G.phase === "wait") s = "Wait for the splash and ! — pressing early reels in empty";
  else if (G.phase === "bite") s = "NOW! SPACE or click to hook";
  else if (G.phase === "fight") s = "Hold SPACE / mouse to reel · release to cool tension · counter surges with A / D";
  else if (G.phase === "catch") s = "K keeps it for the shop · R releases it for reputation";
  if (s && G.phase !== "fight" && G.phase !== "charge" && G.phase !== "catch") {
    c.font = "700 15.5px system-ui, sans-serif";
    var w = c.measureText(s).width + 40;
    c.fillStyle = "rgba(13,42,54,0.82)";
    var ix = Math.max(336, 640 - w / 2);
    rr(c, ix, 596, w, 34, 17); c.fill();
    txt(c, s, ix + w / 2, 618, 15.5, "#ffffff", "center", 700);
  }
}

function drawCatchCard(c) {
  var card = G.catchCard, sp = card.sp;
  c.fillStyle = "rgba(8,26,36,0.55)"; c.fillRect(0, 58, 1280, 628);
  // Card pops in with a back-out ease; contents scale together.
  var pop = Math.min(1, G.catchT / 0.32);
  var ease = 1 + 2.2 * Math.pow(pop - 1, 3) + 1.2 * Math.pow(pop - 1, 2);
  c.save();
  c.translate(640, 374); c.scale(0.86 + 0.14 * ease, 0.86 + 0.14 * ease);
  c.translate(-640, -374);
  panel(c, 290, 104, 700, 540);
  // Rarity frame + banner: the portrait announces its tier at a glance.
  c.strokeStyle = rarityCol(sp.r); c.lineWidth = 4 + sp.r * 2;
  rr(c, 296, 110, 688, 528, 14); c.stroke();
  c.fillStyle = rarityCol(sp.r);
  rr(c, 296, 110, 688, 46, 14); c.fill();
  c.fillRect(296, 132, 688, 24);
  var diamonds = "";
  for (var di = 0; di <= sp.r; di++) diamonds += "◆ ";
  txt(c, diamonds + RARITY[sp.r] + "  " + diamonds, 640, 142, 24, "#ffffff", "center", 900);
  chip(c, 330, 166, "LOG ENTRY #" + card.entry.no + " — COUNTED", TEAL);
  if (card.isNew) chip(c, 760, 166, "NEW SPECIES " + Object.keys(S.codex).length + "/" + COUNTS.species, CORAL);
  // Sunburst rays behind the specimen, clipped to the card.
  c.save(); rr(c, 300, 162, 680, 300, 12); c.clip();
  c.fillStyle = rarityCol(sp.r);
  for (var ray = 0; ray < 12; ray++) {
    c.globalAlpha = ray % 2 ? 0.05 : 0.11;
    c.beginPath(); c.moveTo(640, 300);
    var a0 = ray * Math.PI / 6 + G.t * 0.05, a1 = a0 + Math.PI / 12;
    c.lineTo(640 + Math.cos(a0) * 460, 300 + Math.sin(a0) * 460);
    c.lineTo(640 + Math.cos(a1) * 460, 300 + Math.sin(a1) * 460);
    c.closePath(); c.fill();
  }
  c.restore(); c.globalAlpha = 1;
  var glow = c.createRadialGradient(640, 282, 20, 640, 282, 300);
  glow.addColorStop(0, sp.r >= 3 ? "rgba(255,209,102,0.5)" : "rgba(127,200,188,0.35)");
  glow.addColorStop(1, "rgba(255,209,102,0)");
  c.fillStyle = glow;
  c.beginPath(); c.arc(640, 282, 300, 0, 7); c.fill();
  // Ledger ruled lines behind the specimen, like a page entry.
  c.strokeStyle = "rgba(23,48,60,0.08)"; c.lineWidth = 1.5;
  for (var ly = 196; ly <= 372; ly += 28) {
    c.beginPath(); c.moveTo(340, ly); c.lineTo(940, ly); c.stroke();
  }
  drawFish(c, sp, 640, 282, clamp(228 + card.kg * 8, 238, 338), 1, G.t, { phase: 0.6 });
  txt(c, sp.n, 640, 428, 40, INK, "center", 900);
  txt(c, card.kg.toFixed(2) + " kg  ·  " + BANDS[sp.d].name + " band  ·  " +
      water().name,
      640, 460, 18, "#4a6572", "center", 700);
  var shownValue = Math.round(card.value * Math.min(1, G.catchT / 0.55));
  txt(c, shownValue + " coins", 640, 498, 38, "#b57808", "center", 900);
  // Grade stamp slams in once the value lands.
  if (G.catchT > 0.5) {
    var st = Math.min(1, (G.catchT - 0.5) / 0.16);
    c.save();
    c.translate(884, 448); c.rotate(-0.22);
    c.scale(1.7 - 0.7 * st, 1.7 - 0.7 * st);
    c.globalAlpha = st;
    c.strokeStyle = card.grade === "S" ? "#b57808" : TEAL; c.lineWidth = 4;
    c.beginPath(); c.arc(0, 0, 42, 0, 7); c.stroke();
    c.beginPath(); c.arc(0, 0, 35, 0, 7); c.stroke();
    txt(c, card.grade, 0, 16, 44, card.grade === "S" ? "#b57808" : TEAL, "center", 900);
    c.restore();
  }
  txt(c, "“" + sp.note + "”", 640, 520, 15.5, "#6a7f88", "center", 600);
  button(c, 400, 578, 220, 48, "KEEP  (K)", function () { resolveCatch(true); },
    { primary: true, size: 18 });
  button(c, 660, 578, 220, 48, "RELEASE  (R)  +" + (1 + sp.r) + " rep",
    function () { resolveCatch(false); }, { size: 17 });
  c.restore();
  // Recent log lines inside the card: the counted catch in context.
  var recent = S.log.slice(-3);
  txt(c, "recent: " + recent.map(function (e) {
    return "#" + e.no + " " + e.name + " " + e.kg.toFixed(1) + "kg";
  }).join("   ·   "), 640, 552, 14, TEAL, "center", 700);
}

// ---------- WATERS ----------
function drawWaters(c) {
  drawScene(c, water(), G.t, {});
  c.fillStyle = "rgba(8,26,36,0.45)"; c.fillRect(0, 58, 1280, 628);
  txt(c, "Six waters, four depth bands each — pick where the sonar sings",
      640, 96, 24, "#ffffff", "center", 850);
  WATERS.forEach(function (w, i) {
    var x = 36 + (i % 3) * 416, y = 116 + Math.floor(i / 3) * 252;
    var locked = level() < w.unlock;
    panel(c, x, y, 392, 232, S.water === i ? "#fff3d6" : PAPER);
    c.fillStyle = w.accent; rr(c, x, y, 392, 8, 4); c.fill();
    // Mini band chart.
    for (var b = 0; b < 4; b++) {
      c.fillStyle = w.bands[b];
      c.fillRect(x + 18, y + 64 + b * 26, 150, 25);
    }
    var pool = SPECIES.filter(function (s) { return s.w === i; });
    pool.forEach(function (s, j) {
      var known = !!S.codex[s.n];
      drawFish(c, s, x + 34 + (j % 4) * 38, y + 78 + s.d * 26, 28, 1, G.t + j,
        { silhouette: !known, phase: j });
    });
    txt(c, w.name, x + 18, y + 38, 23, INK, "left", 900);
    txt(c, w.sub, x + 18, y + 58, 13.5, "#6a7f88", "left", 600);
    var knownCount = pool.filter(function (s) { return S.codex[s.n]; }).length;
    txt(c, "codex " + knownCount + "/" + pool.length + " here", x + 188, y + 92, 16, TEAL, "left", 800);
    c.fillStyle = "#e4d8bc"; rr(c, x + 188, y + 98, 150, 7, 3.5); c.fill();
    c.fillStyle = TEAL;
    if (knownCount) { rr(c, x + 188, y + 98, 150 * knownCount / 6, 7, 3.5); c.fill(); }
    txt(c, "legendary: " + (S.codex[pool.filter(function (s) { return s.r === 4; })[0].n] ? pool.filter(function (s) { return s.r === 4; })[0].n : "???"),
        x + 188, y + 120, 13.5, "#b57808", "left", 750);
    txt(c, [0,1,2,3].map(function (b) {
          return BANDS[b].name.slice(0, 4) +
            pool.filter(function (s) { return s.d === b; }).length;
        }).join(" · "), x + 188, y + 146, 12.5, "#6a7f88", "left", 650);
    if (locked) {
      button(c, x + 188, y + 168, 186, 44, "LEVEL " + w.unlock + " TO UNLOCK",
        function () { gotoWater(i); }, { disabled: true, size: 14 });
    } else if (S.water === i) {
      button(c, x + 188, y + 168, 186, 44, "FISHING HERE",
        function () { G.screen = "fish"; }, { active: true, size: 15 });
    } else {
      button(c, x + 188, y + 168, 186, 44, "SAIL HERE",
        function () { gotoWater(i); G.screen = "fish"; }, { primary: true, size: 15 });
    }
  });
  txt(c, "Codex " + Object.keys(S.codex).length + "/" + COUNTS.species +
      " species recorded  ·  level " + level() + "  ·  XP " + S.xp,
      640, 648, 18, "#ffffff", "center", 800);
}

// ---------- CODEX ----------
function drawCodex(c) {
  drawScene(c, water(), G.t, {});
  c.fillStyle = "rgba(8,26,36,0.5)"; c.fillRect(0, 58, 1280, 628);
  txt(c, "Species codex — " + Object.keys(S.codex).length + " of " + COUNTS.species + " recorded",
      40, 100, 26, "#ffffff", "left", 900);
  ["MIRROR","REED","BASALT","KELP","EMBER","DEEP"].forEach(function (nm, i) {
    button(c, 700 + i * 92, 72, 86, 36, nm,
      function () { G.codexWater = i; },
      { active: G.codexWater === i, size: 12.5 });
  });
  // All 48 at once: 6 columns (waters) x 8 rows.
  SPECIES.forEach(function (s, i) {
    var col = s.w, row = SPECIES.slice(0, i).filter(function (x) { return x.w === s.w; }).length;
    var x = 36 + col * 204, y = 116 + row * 66;
    var known = !!S.codex[s.n];
    panel(c, x, y, 192, 58, known ? PAPER : "rgba(240,238,230,0.92)");
    if (s.w === G.codexWater) {
      c.strokeStyle = GOLD; c.lineWidth = 3; rr(c, x, y, 192, 58, 16); c.stroke();
    }
    drawFish(c, s, x + 42, y + 29, Math.min(46, 66 / s.sh[0]), 1, G.t + i * 0.4,
      { silhouette: !known, phase: i });
    txt(c, known ? s.n : "???", x + 80, y + 20, 12, INK, "left", 800);
    txt(c, BANDS[s.d].name + " · " + LURE_TYPES[s.lt], x + 80, y + 37, 10.5, "#6a7f88", "left", 650);
    txt(c, known ? "caught ×" + S.codex[s.n] : RARITY[s.r], x + 80, y + 52, 11,
        rarityCol(s.r), "left", 750);
  });
  txt(c, "Match the band and the lure type to meet the silhouettes.",
      640, 668, 16, "#ffffff", "center", 700);
}

// ---------- LOG + QUESTS ----------
function drawLog(c) {
  drawScene(c, water(), G.t, {});
  c.fillStyle = "rgba(8,26,36,0.5)"; c.fillRect(0, 58, 1280, 628);
  panel(c, 36, 84, 700, 580);
  txt(c, "The Ledger — every catch counted", 66, 128, 26, INK, "left", 900);
  txt(c, S.stats.catch + " caught  ·  day " + S.day + " worth " + S.stats.daySold +
      "c  ·  best day " + S.stats.bestDay + "c  ·  heaviest " +
      S.stats.heaviest.toFixed(1) + " kg",
      66, 156, 15.5, TEAL, "left", 750);
  var rows = S.log.slice(-13).reverse();
  if (!rows.length) {
    txt(c, "No entries yet. The first fish writes the first line.", 66, 210, 17, "#6a7f88", "left", 600);
  }
  rows.forEach(function (e, i) {
    var y = 192 + i * 36;
    if (i % 2 === 0) { c.fillStyle = "#f4ecd8"; rr(c, 56, y - 24, 660, 33, 8); c.fill(); }
    txt(c, "#" + e.no, 70, y, 16, "#8a97a0", "left", 800);
    txt(c, e.name, 124, y, 17, INK, "left", 800);
    txt(c, e.kg.toFixed(2) + " kg", 350, y, 15.5, "#4a6572", "left", 650);
    txt(c, e.band, 452, y, 13.5, TEAL, "left", 750);
    txt(c, e.value + "c", 560, y, 16, "#b57808", "right", 800);
    txt(c, e.kept === null ? "—" : e.kept ? "kept" : "released", 700, y, 14,
        e.kept ? "#2e8a5a" : "#2e7db5", "right", 700);
  });
  panel(c, 760, 84, 484, 580);
  txt(c, "Quests (" + Object.keys(S.questsDone).length + "/" + COUNTS.quests + " done)",
      790, 128, 24, INK, "left", 900);
  QUESTS.forEach(function (q, i) {
    var y = 152 + i * 27.5;
    var done = !!S.questsDone[i];
    var prog = Math.min(questProgress(q), q.target);
    txt(c, done ? "✓" : "·", 792, y, 16, done ? "#2e8a5a" : "#8a97a0", "left", 900);
    txt(c, q.n, 814, y, 14.5, done ? "#8a97a0" : INK, "left", 750);
    txt(c, prog + "/" + q.target, 1080, y, 13.5, "#4a6572", "right", 700);
    txt(c, "+" + q.reward + "c", 1216, y, 13.5, "#b57808", "right", 800);
    c.fillStyle = "#e4d8bc"; rr(c, 814, y + 8, 266, 5, 2.5); c.fill();
    c.fillStyle = done ? "#2e8a5a" : GOLD;
    if (prog > 0) { rr(c, 814, y + 8, 266 * prog / q.target, 5, 2.5); c.fill(); }
  });
}

// ---------- SHOP ----------
function drawShop(c) {
  drawScene(c, water(), G.t, {});
  c.fillStyle = "rgba(8,26,36,0.5)"; c.fillRect(0, 58, 1280, 628);
  panel(c, 36, 84, 470, 580);
  txt(c, "Sell the day", 66, 130, 28, INK, "left", 900);
  txt(c, "Creel: " + S.creel.length + " fish · " + creelValue() + " coins",
      66, 162, 17, TEAL, "left", 800);
  S.creel.slice(0, 9).forEach(function (f, i) {
    var y = 196 + i * 32;
    txt(c, f.name, 66, y, 16, INK, "left", 750);
    txt(c, f.kg.toFixed(2) + " kg", 300, y, 15, "#4a6572", "left", 650);
    txt(c, f.value + "c", 472, y, 16, "#b57808", "right", 800);
  });
  if (S.creel.length > 9) txt(c, "+ " + (S.creel.length - 9) + " more…", 66, 196 + 9 * 32, 15, "#6a7f88", "left", 600);
  if (!S.creel.length) txt(c, "Empty creel. The water is waiting (F).", 66, 210, 16, "#6a7f88", "left", 600);
  // Day ledger box.
  c.fillStyle = "#f4ecd8"; rr(c, 60, 488, 422, 82, 12); c.fill();
  txt(c, "DAY " + S.day + " LEDGER", 82, 514, 15, "#8a97a0", "left", 850);
  txt(c, "sold today " + S.stats.daySold + "c", 82, 538, 19, INK, "left", 850);
  txt(c, "best day " + S.stats.bestDay + "c", 460, 538, 16, TEAL, "right", 750);
  txt(c, "DAY GOAL " + quotaProgress() + "/" + dayQuota() + "c" +
      (quotaBanked() ? " · banked"
        : quotaProgress() >= dayQuota() ? " · sell: +" + quotaBonus() + "c"
        : " · +" + quotaBonus() + "c bonus"),
      82, 562, 13.5, quotaProgress() >= dayQuota() ? "#b57808" : TEAL, "left", 850);
  c.fillStyle = "#e4d8bc"; rr(c, 300, 552, 160, 9, 4.5); c.fill();
  c.fillStyle = quotaProgress() >= dayQuota() ? GOLD : "#2ee06f";
  if (quotaProgress() > 0)
    { rr(c, 300, 552, 160 * clamp(quotaProgress() / dayQuota(), 0, 1), 9, 4.5); c.fill(); }
  button(c, 60, 584, 200, 54, "SELL ALL +" + creelValue() + "c",
    function () { sellAll(); }, { primary: true, size: 17, disabled: !S.creel.length });
  button(c, 276, 584, 206, 54, "SLEEP → DAY " + (S.day + 1),
    function () { sleep(); G.screen = "fish"; }, { size: 16 });

  panel(c, 530, 84, 714, 580);
  txt(c, "Tackle shop", 560, 130, 28, INK, "left", 900);
  txt(c, S.coins + " coins · reputation " + S.rep +
      (repDiscount() ? " (−" + Math.round(repDiscount() * 100) + "% tackle)" : ""),
      1214, 130, 16, "#b57808", "right", 850);
  button(c, 560, 146, 150, 40, "LURES " + COUNTS.lures,
    function () { G.shopTab = "lures"; }, { active: G.shopTab === "lures", size: 15 });
  button(c, 722, 146, 150, 40, "RODS " + COUNTS.rods,
    function () { G.shopTab = "rods"; }, { active: G.shopTab === "rods", size: 15 });
  if (G.shopTab === "lures") {
    LURES.forEach(function (l, i) {
      var x = 548 + (i % 4) * 176, y = 198 + Math.floor(i / 4) * 112;
      var owned = !!S.luresOwned[i], equipped = S.lure === i;
      c.fillStyle = equipped ? "#fff3d6" : "#f9f4e6";
      rr(c, x, y, 166, 100, 12); c.fill();
      c.strokeStyle = equipped ? GOLD : "rgba(23,48,60,0.15)"; c.lineWidth = equipped ? 3 : 1.2;
      rr(c, x, y, 166, 100, 12); c.stroke();
      drawLureIcon(c, l, x + 24, y + 22);
      txt(c, l.n, x + 50, y + 30, 13, INK, "left", 850);
      txt(c, LURE_TYPES[l.t] + " · " + BANDS[l.band].name + " ×" + l.att.toFixed(2),
          x + 10, y + 50, 10.5, "#4a6572", "left", 650);
      drawWrapped(c, l.note, x + 10, y + 63, 148, 9.5, "#8a97a0", 600, 2);
      button(c, x + 10, y + 78, 146, 19,
        equipped ? "EQUIPPED" : owned ? "EQUIP" : "BUY " + priceFor(l.price) + "c",
        function () { buyLure(i); },
        { size: 13.5, active: equipped, disabled: !owned && S.coins < priceFor(l.price) });
    });
  } else {
    RODS.forEach(function (r, i) {
      var x = 548 + (i % 3) * 234, y = 198 + Math.floor(i / 3) * 112;
      var owned = !!S.rodsOwned[i], equipped = S.rod === i;
      c.fillStyle = equipped ? "#fff3d6" : "#f9f4e6";
      rr(c, x, y, 224, 100, 12); c.fill();
      c.strokeStyle = equipped ? GOLD : "rgba(23,48,60,0.15)"; c.lineWidth = equipped ? 3 : 1.2;
      rr(c, x, y, 224, 100, 12); c.stroke();
      drawRodIcon(c, r, x + 182, y + 24, equipped);
      txt(c, r.n, x + 12, y + 30, 15, INK, "left", 850);
      txt(c, "reel ×" + r.pw.toFixed(2) + " · grace ×" + r.grace.toFixed(2),
          x + 10, y + 50, 10.5, "#4a6572", "left", 700);
      drawWrapped(c, r.note, x + 10, y + 63, 206, 9.5, "#8a97a0", 600, 2);
      button(c, x + 16, y + 68, 200, 26,
        equipped ? "EQUIPPED" : owned ? "EQUIP" : "BUY " + priceFor(r.price) + "c",
        function () { buyRod(i); },
        { size: 13.5, active: equipped, disabled: !owned && S.coins < priceFor(r.price) });
    });
  }
}

// ---------- HELP ----------
function drawHelp(c) {
  drawScene(c, water(), G.t, {});
  c.fillStyle = "rgba(8,26,36,0.55)"; c.fillRect(0, 58, 1280, 628);
  panel(c, 240, 92, 800, 560);
  txt(c, "How Sonar Ledger fishes", 640, 148, 32, INK, "center", 900);
  var lines = [
    ["1  READ THE BANDS", "Four depth bands. Every species lives in one; sonar shadows show where."],
    ["2  AIM + POWER", "Mouse / A D aims the ring; power carries the lure to it. Long casts reach rare water."],
    ["3  MATCH THE LURE", "Lure type + its home band (gold dot) + the tide-feeding band decide who circles, and how soon."],
    ["4  HOOK THE !", "Nibbles telegraph. On the splash and !, press SPACE or click — fast."],
    ["5  RIDE THE TENSION", "Hold to reel, release to cool. Green tires the fish; red snaps; slack shakes free."],
    ["6  COUNTER THE RUN", "Arrows telegraph a surge. Hold A or D into it to halve the tension spike."],
    ["7  LOG + LEDGER", "Every catch is counted. Keep to sell; release for reputation. Hit the DAY GOAL for a bonus."],
    ["8  GROW", "XP unlocks 6 waters. Coins buy " + COUNTS.lures + " lures and " + COUNTS.rods + " rods. 18 quests pay. 6 legendaries wait."]
  ];
  lines.forEach(function (ln, i) {
    var y = 196 + i * 52;
    txt(c, ln[0], 300, y, 17, CORAL, "left", 850);
    txt(c, ln[1], 300, y + 24, 15.5, "#33505e", "left", 600);
  });
  txt(c, "Keys: F fish · M waters · C codex · L log · B shop · H help · N mute · V reduce shake",
      640, 626, 15, TEAL, "center", 750);
}

function render(c) {
  G.buttons = [];
  c.save();
  if (G.shake > 0 && !G.reduceShake) {
    var s = G.shake * G.shake * 14;
    c.translate((Math.random() - 0.5) * s, (Math.random() - 0.5) * s);
  }
  if (G.screen === "fish") drawFishScreen(c);
  else if (G.screen === "waters") drawWaters(c);
  else if (G.screen === "codex") drawCodex(c);
  else if (G.screen === "log") drawLog(c);
  else if (G.screen === "shop") drawShop(c);
  else if (G.screen === "help") drawHelp(c);
  // Particles + floats above the scene.
  G.particles.forEach(function (p) {
    c.globalAlpha = clamp(p.life / p.max, 0, 1);
    c.fillStyle = p.col;
    c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.fill();
  });
  c.globalAlpha = 1;
  G.floats.forEach(function (f) {
    txt(c, f.text, f.x, f.y, 22, f.col, "center", 850);
  });
  c.restore();
  drawTopBar(c);
  drawFooter(c);
  drawMsg(c);
}
