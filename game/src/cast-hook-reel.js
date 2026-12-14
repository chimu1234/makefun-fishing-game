// cast-hook-reel.js — boot, input, frame loop, screenshot staging (?shot=1..4) and
// the headless test bot (?test=1). Classic script: file:// just works.
"use strict";

var canvas = document.getElementById("game");
var ctx = canvas.getContext("2d");

function fitCanvas() {
  var scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  canvas.style.width = Math.floor(1280 * scale) + "px";
  canvas.style.height = Math.floor(720 * scale) + "px";
}
window.addEventListener("resize", fitCanvas);
fitCanvas();

function toGame(ev) {
  var r = canvas.getBoundingClientRect();
  return { x: (ev.clientX - r.left) * 1280 / r.width,
           y: (ev.clientY - r.top) * 720 / r.height };
}
canvas.addEventListener("mousemove", function (ev) {
  var p = toGame(ev);
  G.mouse.x = p.x; G.mouse.y = p.y;
  if (G.phase === "aim" && G.screen === "fish") G.aimX = clamp(p.x, 470, 1210);
});
canvas.addEventListener("mousedown", function (ev) {
  var p = toGame(ev);
  G.mouse.x = p.x; G.mouse.y = p.y; G.mouse.down = true;
  for (var i = G.buttons.length - 1; i >= 0; i--) {
    var b = G.buttons[i];
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
      b.fn(); return;
    }
  }
  pressAction();
});
window.addEventListener("mouseup", function () {
  G.mouse.down = false;
  releaseAction();
});
window.addEventListener("keydown", function (ev) {
  var k = ev.key.toLowerCase();
  if ([" ", "arrowup", "arrowdown", "arrowleft", "arrowright"].indexOf(k) >= 0) ev.preventDefault();
  if (ev.repeat) { G.keys[k] = true; return; }
  G.keys[k] = true;
  if (k === " ") pressAction();
  else if (k === "f") G.screen = "fish";
  else if (k === "m") G.screen = "waters";
  else if (k === "c") G.screen = "codex";
  else if (k === "l") G.screen = "log";
  else if (k === "b") G.screen = "shop";
  else if (k === "h") G.screen = G.screen === "help" ? "fish" : "help";
  else if (k === "n") { G.muted = !G.muted; say(G.muted ? "Sound off." : "Sound on."); }
  else if (k === "v") { G.reduceShake = !G.reduceShake; say("Reduce shake " + (G.reduceShake ? "on." : "off.")); }
  else if (k === "k") resolveCatch(true);
  else if (k === "r" && G.phase === "catch") resolveCatch(false);
  else if (k === "z") cycleLure(1);
  else if (k === "x") cycleLure(-1);
  else if (k === "w" || k === "arrowup") setBand(G.targetBand - 1);
  else if (k === "s" || k === "arrowdown") setBand(G.targetBand + 1);
  else if (k >= "1" && k <= "4") setBand(+k - 1);
});
window.addEventListener("keyup", function (ev) {
  var k = ev.key.toLowerCase();
  G.keys[k] = false;
  if (k === " ") releaseAction();
});
function setBand(b) {
  if (G.phase !== "aim" && G.phase !== "charge") {
    say("Band is set once the lure is wet — reel in to change it.");
    return;
  }
  G.targetBand = clamp(b, 0, 3);
  say("Sink band: " + BANDS[G.targetBand].name + " (" + BANDS[G.targetBand].range + ")");
}
function cycleLure(dir) {
  if (G.phase !== "aim" && G.phase !== "charge") {
    say("No lure swaps with a line in the water.");
    return;
  }
  var owned = [];
  LURES.forEach(function (l, i) { if (S.luresOwned[i]) owned.push(i); });
  var at = owned.indexOf(S.lure);
  S.lure = owned[(at + dir + owned.length) % owned.length];
  G.targetBand = lure().band;
  say("Lure: " + lure().n + " (" + LURE_TYPES[lure().t] + ", " + BANDS[lure().band].name + ")");
  saveGame();
}

// ---- staged states for screenshots: real data through real functions ----
function stageBase() {
  S = freshSave();
  srand(424242);
  S.coins = 1840; S.xp = 640; S.day = 4; S.clock = 565; // 09:25
  S.weather = 1; S.tide = 1; S.rep = 14;
  S.luresOwned = LURES.map(function (_, i) { return i < 11 && i % 4 !== 3; });
  S.rodsOwned = RODS.map(function (_, i) { return i < 4; });
  S.lure = 2; S.rod = 3;
  // A believable ledger: 17 counted catches across three waters.
  var pickNames = ["Dawn Perch","Silver Darter","Mirror Carp","Glass Minnow","Inlet Sturgeon","Reed Pike","Mud Gudgeon","Golden Tench","The First Mirror","Quarry Trout","Basalt Bass","Bluegill Knight","Cliff Walleye","Amber Jack","Stone Eel","Delta Gar","Cathedral Cod"];
  var picks = pickNames.map(function (n) { return SPECIES.findIndex(function (x) { return x.n === n; }); });
  picks.forEach(function (idx, i) {
    var sp = SPECIES[idx];
    var kg = +(sp.k0 + (sp.k1 - sp.k0) * (0.3 + (i % 5) * 0.14)).toFixed(2);
    var value = fishValue(sp, kg, 1.12);
    S.stats.catch++;
    if (sp.r >= 2) S.stats.rare++;
    if (sp.r === 4) S.stats.legendary++;
    S.stats.heaviest = Math.max(S.stats.heaviest, kg);
    S.stats.waters[sp.w] = true;
    S.codex[sp.n] = (S.codex[sp.n] || 0) + 1;
    S.log.push({ no: S.stats.catch, name: sp.n, kg: kg, value: value,
      grade: "A", water: WATERS[sp.w].name, band: BANDS[sp.d].name,
      day: 1 + Math.floor(i / 6), time: "0" + (7 + (i % 3)) + ":1" + (i % 6),
      rarity: sp.r, kept: i % 4 !== 3 });
  });
  S.stats.soldTotal = 3260; S.stats.daySold = 486; S.stats.bestDay = 912;
  S.stats.release = 4;
  S.creel = [["Cathedral Cod", 4.62], ["Moon Wrasse", 1.74], ["Amber Jack", 3.90], ["Kelp Sprite", 0.31]].map(function (p) {
    var s2 = SPECIES.find(function (x) { return x.n === p[0]; });
    return { name: s2.n, kg: p[1], value: fishValue(s2, p[1], 1.12), rarity: s2.r };
  });
  S.questsDone = { 0: true, 1: true, 4: true, 7: true, 9: true, 10: true, 13: true, 15: true };
  G.msg = ""; G.toast = "";
}
function stageShot(n) {
  stageBase();
  G.muted = true;
  if (n === 1) {
    // Hero: legendary on the line, tension in the green, counts footer.
    S.water = 0; S.lure = 2; G.targetBand = 2; seedShadows();
    var sp = SPECIES.find(function (x) { return x.n === "The First Mirror"; });
    G.screen = "fish"; G.phase = "fight";
    G.fish = { sp: sp, kg: 7.84, x: 790, depth: 12.4 };
    G.distance = 14; G.tension = 63; G.tensionShown = 63; G.stamina = 0.58;
    G.maxTension = 71; G.fightT = 6; G.surgeIn = 99;
    G.surge = { dir: 1, phase: "tell", t: 0.3, countered: false };
    G.ripples = [{ x: 830, y: 205, r: 44, max: 90, life: 0.8 },
                 { x: 330, y: 205, r: 30, max: 70, life: 0.7 }];
    G.power = 0.78;
    G.msg = ""; // hero frame stays clean; the gauge tells the story
  } else if (n === 2) {
    S.water = 3; seedShadows();
    G.screen = "waters";
  } else if (n === 3) {
    // Counted catch card over the water, log context inside the card.
    S.water = 3; seedShadows();
    var sp3 = SPECIES.find(function (x) { return x.n === "Moon Wrasse"; });
    S.stats.catch++; S.stats.rare++;
    S.codex[sp3.n] = (S.codex[sp3.n] || 0) + 1;
    var entry = { no: S.stats.catch, name: sp3.n, kg: 1.92,
      value: fishValue(sp3, 1.92, 1.3), grade: "S", water: "Kelp Cathedral",
      band: "SHOAL", day: 4, time: "09:25", rarity: 2, kept: null };
    S.log.push(entry);
    G.screen = "fish"; G.phase = "catch"; G.catchT = 1.2;
    G.catchCard = { sp: sp3, kg: 1.92, value: entry.value, grade: "S",
      isNew: true, entry: entry };
  } else if (n === 4) {
    S.water = 3; seedShadows();
    G.screen = "shop"; G.shopTab = "lures";
  }
  render(ctx);
}

// ---- headless test bot: drives the real update() with a sane policy ----
function runTests() {
  var out = { errors: [], counts: COUNTS };
  function assert(cond, label) { if (!cond) out.errors.push(label); }
  // Data validation.
  assert(COUNTS.species === 48, "species!=48");
  assert(COUNTS.waters === 6, "waters!=6");
  assert(COUNTS.lures === 16, "lures!=16");
  assert(COUNTS.rods === 12, "rods!=12");
  assert(COUNTS.quests === 18, "quests!=18");
  assert(COUNTS.legendaries === 6, "legendaries!=6");
  WATERS.forEach(function (w, i) {
    var pool = SPECIES.filter(function (s) { return s.w === i; });
    assert(pool.length === 8, "water " + i + " pool " + pool.length);
    assert(pool.filter(function (s) { return s.r === 4; }).length === 1,
      "water " + i + " legendaries");
    [0, 1, 2, 3].forEach(function (b) {
      assert(pool.some(function (s) { return s.d === b; }),
        "water " + i + " missing band " + b);
    });
  });
  SPECIES.forEach(function (s) {
    assert(s.k1 > s.k0 && s.val > 0 && s.pw > 0, "bad species " + s.n);
  });
  var names = {};
  SPECIES.forEach(function (s) { assert(!names[s.n], "dup " + s.n); names[s.n] = 1; });

  // Balance bot: full loop in every water, best owned tackle.
  var totals = { casts: 0, hooked: 0, landed: 0, snapped: 0, escaped: 0,
                 missed: 0, coins: 0, legendaries: 0, fightSecs: 0,
                 grades: {}, byWater: [] };
  for (var wi = 0; wi < 6; wi++) {
    S = freshSave();
    srand(1000 + wi * 777);
    S.xp = 99999; S.coins = 99999;
    S.luresOwned = LURES.map(function () { return true; });
    S.rodsOwned = RODS.map(function () { return true; });
    S.rod = Math.min(RODS.length - 1, wi + 1); // era-appropriate rod per water
    gotoWater(wi);
    var wstat = { water: WATERS[wi].name, casts: 0, landed: 0, snapped: 0, escaped: 0 };
    for (var cast = 0; cast < 60; cast++) {
      S.clock = 600;
      // Pick a lure matching a random band to spread coverage.
      G.targetBand = cast % 4;
      var matching = LURES.map(function (l, i) { return i; })
        .filter(function (i) { return LURES[i].band === G.targetBand; });
      S.lure = matching[cast % matching.length];
      G.screen = "fish"; G.phase = "aim"; G.fish = null; G.catchCard = null;
      G.keys = {}; G.mouse.down = false;
      totals.casts++; wstat.casts++;
      pressAction();                       // start charge
      var guard = 0;
      while (G.phase === "charge" && guard++ < 200) {
        G.keys[" "] = true; update(1 / 30);
        if (G.power >= 0.72) { G.keys[" "] = false; releaseAction(); }
      }
      guard = 0;
      while ((G.phase === "cast" || G.phase === "sink" || G.phase === "wait") && guard++ < 900) {
        update(1 / 30);
      }
      if (G.phase === "bite") { pressAction(); totals.hooked++; }
      else { totals.missed++; continue; }
      guard = 0;
      var before = S.stats.catch;
      var botHold = true, botThink = 0;
      while (G.phase === "fight" && guard++ < 3600) {
        // Humanized policy: decisions every ~0.18s, work the green (76/40)
        // so S grades are earned the way a careful player earns them.
        botThink -= 1 / 30;
        if (botThink <= 0) {
          botThink = 0.18;
          if (G.tension > 76) botHold = false;
          else if (G.tension < 40) botHold = true;
          G.keys["a"] = !!(G.surge && G.surge.dir < 0);
          G.keys["d"] = !!(G.surge && G.surge.dir > 0);
        }
        G.keys[" "] = botHold; G.mouse.down = false;
        var prevPhase = G.phase;
        update(1 / 30);
        if (prevPhase === "fight" && G.phase === "aim") {
          if (G.msg.indexOf("SNAP") === 0) { totals.snapped++; wstat.snapped++; }
          else { totals.escaped++; wstat.escaped++; }
        }
      }
      totals.fightSecs += G.fightT;
      if (G.phase === "fight") { totals.escaped++; wstat.escaped++; G.phase = "aim"; }
      if (G.phase === "catch") {
        totals.landed++; wstat.landed++;
        totals.grades[G.catchCard.grade] = (totals.grades[G.catchCard.grade] || 0) + 1;
        if (G.catchCard.sp.r === 4) totals.legendaries++;
        resolveCatch(true);
      }
      assert(S.stats.catch === before || G.phase === "aim", "state leak");
    }
    var sold = sellAll();
    totals.coins += sold;
    wstat.sold = sold;
    wstat.codex = Object.keys(S.codex).length;
    totals.byWater.push(wstat);
    assert(wstat.landed > 18, "water " + wi + " landed only " + wstat.landed + "/60");
  }
  out.totals = totals;
  out.landRate = +(totals.landed / Math.max(1, totals.hooked)).toFixed(3);
  out.avgFightSecs = +(totals.fightSecs / Math.max(1, totals.hooked)).toFixed(1);
  assert(out.landRate > 0.8, "land rate too low " + out.landRate);
  assert(out.avgFightSecs > 4 && out.avgFightSecs < 20,
    "avg fight " + out.avgFightSecs + "s outside 4-20");
  // Aim and power both move the landing spot; a soft cast falls short.
  assert(castTargetX(0.9, 1100) > castTargetX(0.3, 1100) + 200, "power ignored");
  assert(castTargetX(0.72, 1100) > castTargetX(0.72, 700) + 150, "aim ignored");
  assert(castTargetX(0.2, 1100) < 1000, "soft cast should fall short of the ring");
  // Reputation discount is real and capped.
  S = freshSave(); S.rep = 0;
  assert(priceFor(1000) === 1000, "rep 0 should pay full price");
  S.rep = 80; assert(priceFor(1000) === 920, "rep 80 should be 8% off");
  S.rep = 900; assert(priceFor(1000) === 850, "rep discount should cap at 15%");
  assert(feedingBand() >= 0 && feedingBand() <= 3, "feeding band range");
  // Punishment probes: holding forever snaps, idling shakes free.
  function probe(mode) {
    S = freshSave(); srand(31337); S.xp = 99999;
    S.luresOwned = LURES.map(function () { return true; });
    S.rodsOwned = RODS.map(function () { return true; });
    S.rod = 3; gotoWater(4);
    var lost = 0, tried = 0;
    for (var ci = 0; ci < 24; ci++) {
      S.clock = 600; G.targetBand = ci % 4; S.lure = ci % LURES.length;
      G.screen = "fish"; G.phase = "aim"; G.fish = null; G.catchCard = null;
      G.keys = {}; G.mouse.down = false;
      pressAction();
      var gg = 0;
      while (G.phase === "charge" && gg++ < 200) {
        G.keys[" "] = true; update(1 / 30);
        if (G.power >= 0.72) { G.keys[" "] = false; releaseAction(); }
      }
      gg = 0;
      while ((G.phase === "cast" || G.phase === "sink" || G.phase === "wait") && gg++ < 900) update(1 / 30);
      if (G.phase !== "bite") continue;
      pressAction(); tried++;
      gg = 0;
      while (G.phase === "fight" && gg++ < 3600) {
        G.keys[" "] = mode === "hold";
        G.keys["a"] = false; G.keys["d"] = false;
        update(1 / 30);
      }
      if (G.phase === "aim") lost++;
      else if (G.phase === "catch") resolveCatch(true);
    }
    return { tried: tried, lost: lost };
  }
  out.holdProbe = probe("hold");
  out.idleProbe = probe("idle");
  assert(out.holdProbe.lost >= out.holdProbe.tried * 0.6,
    "holding forever should mostly snap: " + JSON.stringify(out.holdProbe));
  assert(out.idleProbe.lost === out.idleProbe.tried,
    "idling should always shake free: " + JSON.stringify(out.idleProbe));
  // Shop / sleep / quest sanity.
  S = freshSave(); srand(7);
  S.creel = [{ name: "Dawn Perch", kg: 1, value: 33, rarity: 0 }];
  assert(sellAll() === 33 && S.coins === 153, "sell math");
  S.coins = 5000; buyLure(3); assert(S.lure === 3 && S.coins === 4100, "buy lure");
  buyRod(2); assert(S.rod === 2, "buy rod");
  // Day quota: progress counts creel, bonus banks once on crossing sale.
  S = freshSave();
  assert(dayQuota() === 400, "day1 quota " + dayQuota());
  S.creel = [{ name: "Dawn Perch", kg: 9, value: 450, rarity: 0 }];
  assert(quotaProgress() === 450 && !quotaBanked(), "quota progress");
  var coinsBefore = S.coins;
  sellAll();
  assert(quotaBanked() && S.coins === coinsBefore + 450 + quotaBonus(),
    "quota bonus banked once: " + S.coins);
  S.creel = [{ name: "Dawn Perch", kg: 1, value: 10, rarity: 0 }];
  coinsBefore = S.coins; sellAll();
  assert(S.coins === coinsBefore + 10, "quota bonus must not repeat");
  var dayBefore = S.day; sleep(); assert(S.day === dayBefore + 1 && S.clock === 360, "sleep");
  assert(!quotaBanked() && quotaProgress() === 0, "quota resets next day");
  document.title = "TEST " + (out.errors.length ? "FAIL" : "PASS");
  var el = document.getElementById("testout");
  if (el) el.textContent = JSON.stringify(out);
  return out;
}

// ---- boot ----
var params = new URLSearchParams(window.location.search);
if (params.get("test")) {
  G.muted = true;
  runTests();
} else if (params.get("shot")) {
  stageShot(+params.get("shot"));
} else if (params.get("screen")) {
  stageBase(); G.muted = true; S.water = 3; seedShadows();
  G.screen = params.get("screen");
  if (G.screen === "shop") G.shopTab = params.get("tab") || "lures";
  render(ctx);
} else {
  loadGame();
  srand((Date.now() % 100000000) + S.day * 131);
  seedShadows();
  say("Welcome to " + water().name + ". Hold SPACE to charge your cast — H for help.", 6);
}
var lastTs = 0;
function frame(ts) {
  var dt = Math.min(0.05, lastTs ? (ts - lastTs) / 1000 : 0.016);
  lastTs = ts;
  if (!params.get("shot") && !params.get("test") && !params.get("screen")) {
    update(dt);
    render(ctx);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.__SL = { G: G, COUNTS: COUNTS, runTests: runTests, stageShot: stageShot,
                get S() { return S; } };
