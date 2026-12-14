// tension-fight-ledger.js — Sonar Ledger simulation: cast, sink, bite, tension fight,
// counted log, shop ledger, quests. Rendering lives in render.js; this
// file owns state and rules so the test bot can drive it headlessly.
"use strict";

// ---- deterministic RNG (mulberry32) so tests and screenshots repeat ----
var rngState = 20261213;
function srand(seed) { rngState = seed >>> 0; }
function rnd() {
  rngState = (rngState + 0x6D2B79F5) >>> 0;
  var t = rngState;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
function rrnd(a, b) { return a + rnd() * (b - a); }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function lerp(a, b, u) { return a + (b - a) * u; }

// ---- save state ----
function freshSave() {
  return {
    coins: 120, xp: 0, day: 1, clock: 360, // 06:00
    weather: 1, tide: 1, water: 0,
    luresOwned: [true], lure: 0, rodsOwned: [true], rod: 0,
    creel: [], log: [], codex: {}, questsDone: {}, rep: 0,
    stats: { catch: 0, rare: 0, legendary: 0, release: 0, soldTotal: 0,
             daySold: 0, bestDay: 0, heaviest: 0, waters: {}, quotaPaidDay: 0 }
  };
}
var S = freshSave();
function level() { return Math.min(9, 1 + Math.floor(Math.sqrt(S.xp / 55))); }
function saveGame() {
  try { localStorage.setItem("sonar-ledger-save", JSON.stringify(S)); } catch (e) {}
}
function loadGame() {
  try {
    var raw = localStorage.getItem("sonar-ledger-save");
    if (!raw) return;
    var p = JSON.parse(raw);
    if (!p || !p.stats) return;
    // Merge over defaults so an old or partial save can never soft-lock
    // the shop, the lure cycler, or a water index.
    var d = freshSave();
    for (var k in d) if (p[k] !== undefined) d[k] = p[k];
    for (var k2 in d.stats) if (p.stats[k2] === undefined) p.stats[k2] = d.stats[k2];
    d.stats = p.stats;
    if (!Array.isArray(d.luresOwned) || d.luresOwned.length !== LURES.length)
      d.luresOwned = LURES.map(function (_, i) { return !!(p.luresOwned && p.luresOwned[i]) || i === 0; });
    if (!Array.isArray(d.rodsOwned) || d.rodsOwned.length !== RODS.length)
      d.rodsOwned = RODS.map(function (_, i) { return !!(p.rodsOwned && p.rodsOwned[i]) || i === 0; });
    if (!Array.isArray(d.creel)) d.creel = [];
    if (!Array.isArray(d.log)) d.log = [];
    if (!d.codex || typeof d.codex !== "object") d.codex = {};
    if (!d.questsDone || typeof d.questsDone !== "object") d.questsDone = {};
    d.water = clamp(d.water | 0, 0, WATERS.length - 1);
    d.lure = clamp(d.lure | 0, 0, LURES.length - 1);
    d.rod = clamp(d.rod | 0, 0, RODS.length - 1);
    if (!d.luresOwned[d.lure]) d.lure = 0;
    if (!d.rodsOwned[d.rod]) d.rod = 0;
    d.weather = clamp(d.weather | 0, 0, WEATHERS.length - 1);
    d.tide = clamp(d.tide | 0, 0, 3);
    d.clock = clamp(+d.clock || 360, 360, 1439);
    S = d;
  } catch (e) {}
}
function xpForLevel(lv) { return 55 * (lv - 1) * (lv - 1); }
// Reputation is spendable goodwill: 1% off tackle per 10 rep, capped 15%.
function repDiscount() { return Math.min(0.15, Math.floor(S.rep / 10) * 0.01); }
function priceFor(base) { return Math.max(0, Math.round(base * (1 - repDiscount()))); }
function feedingBand() { return [3, 1, 0, 2][S.tide]; } // low=deep, high=surface

// ---- transient play state ----
var G = {
  screen: "fish", phase: "aim", t: 0,
  aimX: 820, power: 0, powerDir: 1, charging: false,
  castT: 0, castFrom: null, castTo: null,
  lureX: 820, lureDepth: 0, targetBand: 1,
  waitT: 0, biteAt: 0, biteWindow: 0, nibbles: 0, pending: null,
  fish: null, tension: 0, distance: 0, stamina: 1, surge: null,
  snapMeter: 0, slackMeter: 0, maxTension: 0, fightT: 0,
  catchCard: null, catchT: 0, msg: "", msgT: 0, toast: "", toastT: 0,
  toastQueue: [], tensionShown: 0,
  particles: [], floats: [], ripples: [], shadows: [], shake: 0, hitstop: 0,
  keys: {}, mouse: { x: 640, y: 360, down: false },
  buttons: [], codexWater: 0, shopTab: "sell", logScroll: 0,
  muted: false, reduceShake: false, questFlash: []
};

function water() { return WATERS[S.water]; }
function lure() { return LURES[S.lure]; }
function rod() { return RODS[S.rod]; }
function creelValue() {
  return S.creel.reduce(function (a, f) { return a + f.value; }, 0);
}
// Day quota: a real daily goal. Sold + creel shows progress; the bonus
// banks once, the first sale that takes daySold past the quota.
function dayQuota() { return 300 + S.day * 75 + level() * 25; }
function quotaProgress() { return S.stats.daySold + creelValue(); }
function quotaBonus() { return Math.round(dayQuota() * 0.2); }
function quotaBanked() { return S.stats.quotaPaidDay === S.day; }
function checkQuota() {
  if (!quotaBanked() && S.stats.daySold >= dayQuota()) {
    S.stats.quotaPaidDay = S.day;
    S.coins += quotaBonus();
    toast("DAY GOAL MET  +" + quotaBonus() + " coins");
    sfx("quest");
  }
}
function clockStr() {
  var h = Math.floor(S.clock / 60), m = Math.floor(S.clock % 60);
  return (h < 10 ? "0" : "") + h + ":" + (m < 10 ? "0" : "") + m;
}
function say(msg, secs) { G.msg = msg; G.msgT = secs || 3.2; }
function toast(msg) {
  if (G.toastT > 0 && G.toast !== msg) { G.toastQueue.push(msg); return; }
  G.toast = msg; G.toastT = 3.6;
}

// Ambient sonar shadows: the water's species drifting in their own bands.
function seedShadows() {
  G.shadows = [];
  var pool = SPECIES.filter(function (s) { return s.w === S.water; });
  for (var i = 0; i < 9; i++) {
    var sp = pool[i % pool.length];
    G.shadows.push({
      sp: sp, x: rrnd(420, 1180), band: sp.d,
      dir: rnd() < 0.5 ? 1 : -1, spd: rrnd(14, 34),
      size: rrnd(46, 84), phase: rrnd(0, 6.28)
    });
  }
}

// ---- species selection: band, lure type, tide, weather, rarity ----
function pickSpecies() {
  var pool = SPECIES.filter(function (s) { return s.w === S.water; });
  var tideBand = feedingBand();
  var weights = pool.map(function (s) {
    var w = [100, 60, 30, 13, 5][s.r];
    // A long cast reaches unspooked water: rare fish rise, commons thin.
    // A tap cast is safe and ordinary. Power is a real choice now.
    if (s.r >= 2) w *= 0.78 + G.power * 0.55;
    else if (s.r === 0) w *= 1.10 - G.power * 0.22;
    var bandDist = Math.abs(s.d - G.targetBand);
    w *= [1, 0.55, 0.30, 0.16][bandDist];
    if (s.lt === lure().t) w *= 1.7;
    if (s.d === tideBand) w *= 1.35;
    if (S.weather === 4 && s.d >= 2) w *= 1.4;      // still heat: deep wakes
    if (S.weather === 2 && s.d === 0) w *= 1.5;     // drizzle: surface feeds
    return w;
  });
  var total = weights.reduce(function (a, b) { return a + b; }, 0);
  // Empty-water dilution: a sparse band (often the abyss, where
  // legendaries live) must not turn targeting into a legendary faucet.
  // The baseline roll lands on the commonest fish near the lure instead.
  total += 85;
  var roll = rnd() * total;
  for (var i = 0; i < pool.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return pool[i];
  }
  var near = pool.filter(function (s) { return s.r === 0; })
    .sort(function (a, b) {
      return Math.abs(a.d - G.targetBand) - Math.abs(b.d - G.targetBand);
    });
  return near[0] || pool[0];
}
function rollWeight(sp) {
  // Skew small: most fish are ordinary, trophies are earned.
  var u = Math.pow(rnd(), 1.6);
  return +(sp.k0 + u * (sp.k1 - sp.k0)).toFixed(2);
}
function fishValue(sp, kg, gradeMult) {
  var rarityMult = [1, 1.15, 1.4, 1.8, 2.2][sp.r];
  return Math.max(2, Math.round(kg * sp.val * rarityMult * (gradeMult || 1) * 0.34));
}

// ---- the cast-to-catch loop ----
function startCharge() {
  if (G.phase !== "aim" || G.screen !== "fish") return;
  if (S.clock >= 1200) { say("Day over at 20:00 — sleep at the Shop (B)."); return; }
  G.phase = "charge"; G.power = 0; G.powerDir = 1; G.charging = true;
}
function castTargetX(power, aimX) {
  // Aim picks the spot, power decides how much of the way there the lure
  // carries: a soft cast falls short of the ring, a full cast overshoots.
  return clamp(215 + (aimX - 215) * (0.42 + power * 0.78), 470, 1210);
}
function releaseCast() {
  if (G.phase !== "charge") return;
  G.charging = false;
  var wind = S.weather === 3 ? rrnd(-46, 46) : rrnd(-10, 10);
  G.castTo = { x: clamp(castTargetX(G.power, G.aimX) + wind, 470, 1210) };
  G.castT = 0; G.phase = "cast";
  S.clock += 12;
  sfx("cast");
}
function landCast() {
  G.lureX = G.castTo.x;
  G.lureDepth = 0;
  G.phase = "sink";
  splash(G.lureX, 205, 26);
  sfx("splash");
}
function beginWait() {
  G.phase = "wait";
  G.pending = pickSpecies();
  var bandMatch = 1 - Math.abs(G.pending.d - G.targetBand) * 0.22;
  // The lure's home band is mechanical, not flavour: fishing a lure in
  // its own band bites sooner; three bands away it barely swims right.
  var homeAffinity = [1.28, 1.0, 0.84, 0.68][Math.abs(lure().band - G.targetBand)];
  var feeding = G.targetBand === feedingBand() ? 1.18 : 1;
  var attract = lure().att * WEATHERS[S.weather].bite * bandMatch *
                homeAffinity * feeding;
  G.biteAt = clamp(rrnd(2.2, 6.5) / attract, 1.1, 9);
  G.biteWindow = Math.max(0.8, 0.95 * lure().att);
  G.waitT = 0; G.nibbles = 0;
}
function pressAction() {
  // One button (SPACE / click) means: charge, hook, or reel — by phase.
  if (G.screen !== "fish") return;
  if (G.phase === "aim") startCharge();
  else if (G.phase === "bite") hookFish();
  else if (G.phase === "wait" || G.phase === "sink") {
    G.phase = "aim"; G.pending = null;
    say("Reeled in empty. Patience is a lure too.");
    sfx("miss");
  }
}
function releaseAction() {
  if (G.phase === "charge") releaseCast();
}
function hookFish() {
  var sp = G.pending;
  var kg = rollWeight(sp);
  G.fish = { sp: sp, kg: kg, x: G.lureX, depth: BANDS[sp.d].mid + rrnd(-1.5, 1.5) };
  G.distance = 14 + G.power * 24 + kg * 1.0;
  G.stamina = 1;
  G.tension = 42; G.tensionShown = 42;
  G.snapMeter = 0; G.slackMeter = 0; G.maxTension = 42;
  G.fightT = 0; G.surge = null; G.surgeIn = rrnd(2.0, 3.4);
  G.phase = "fight";
  G.hitstop = 0.09; G.shake = Math.min(1, G.shake + 0.45);
  splash(G.lureX, 205, 18);
  say("HOOKED — " + sp.n + "! Hold to reel, ease off in the red.");
  sfx("hook");
}
function loseFish(why) {
  var name = G.fish ? G.fish.sp.n : "It";
  var lostX = G.fish ? G.fish.x : G.lureX;
  G.fish = null; G.phase = "aim";
  say(why === "snap"
    ? "SNAP! The line parted — " + name + " keeps the lure."
    : "Slack line — " + name + " shook free.");
  G.shake = Math.min(1, G.shake + 0.5);
  G.hitstop = Math.max(G.hitstop, 0.05);
  ripple(lostX, 205, 1.6);
  floatText(640, 300, why === "snap" ? "SNAPPED" : "SHOOK FREE", "#ff8a6b");
  sfx("snap");
  saveGame();
}
function landFish() {
  var sp = G.fish.sp, kg = G.fish.kg;
  var grade = G.maxTension < 82 ? "S" : G.maxTension < 93 ? "A" : "B";
  var gradeMult = grade === "S" ? 1.3 : grade === "A" ? 1.12 : 1;
  var value = fishValue(sp, kg, gradeMult);
  var isNew = !S.codex[sp.n];
  S.stats.catch++;
  if (sp.r >= 2) S.stats.rare++;
  if (sp.r === 4) S.stats.legendary++;
  S.stats.heaviest = Math.max(S.stats.heaviest, kg);
  S.stats.waters[S.water] = true;
  S.codex[sp.n] = (S.codex[sp.n] || 0) + 1;
  S.xp += Math.round(4 + sp.r * 7 + kg * 1.6);
  S.clock += 18;
  var entry = {
    no: S.stats.catch, name: sp.n, kg: kg, value: value, grade: grade,
    water: water().name, band: BANDS[sp.d].name, day: S.day,
    time: clockStr(), rarity: sp.r, kept: null
  };
  S.log.push(entry);
  G.catchCard = { sp: sp, kg: kg, value: value, grade: grade, isNew: isNew, entry: entry };
  G.fish = null; G.phase = "catch"; G.catchT = 0;
  G.shake = Math.min(1, G.shake + 0.25 + sp.r * 0.09);
  if (sp.r >= 2) G.hitstop = Math.max(G.hitstop, 0.07);
  splash(330, 205, 22 + sp.r * 8);
  ripple(330, 205, 1.8);
  burst(640, 280, sp.col[2], 26 + sp.r * 16);
  if (sp.r >= 3) burst(640, 280, "#ffd166", 34);
  sfx(sp.r >= 3 ? "legend" : "catch");
  checkQuests();
  saveGame();
}
function resolveCatch(keep) {
  if (G.phase !== "catch" || !G.catchCard) return;
  var card = G.catchCard;
  card.entry.kept = keep;
  if (keep) {
    S.creel.push({ name: card.sp.n, kg: card.kg, value: card.value, rarity: card.sp.r });
    say("Kept in the creel — worth " + card.value + " coins at the shop.");
  } else {
    S.stats.release++;
    var repGain = 1 + card.sp.r;
    S.rep += repGain;
    say("Released. +" + repGain + " reputation (now " + S.rep + ").");
    checkQuests();
  }
  G.catchCard = null; G.phase = "aim";
  saveGame();
}

// ---- quests ----
function questProgress(q) {
  var st = S.stats;
  switch (q.kind) {
    case "catch": return st.catch;
    case "codex": return Object.keys(S.codex).length;
    case "rare": return st.rare;
    case "legendary": return st.legendary;
    case "release": return st.release;
    case "sold": return st.soldTotal;
    case "dayworth": return Math.max(st.bestDay, st.daySold);
    case "weight": return st.heaviest;
    case "waters": return Object.keys(st.waters).length;
  }
  return 0;
}
function checkQuests() {
  QUESTS.forEach(function (q, i) {
    if (!S.questsDone[i] && questProgress(q) >= q.target) {
      S.questsDone[i] = true;
      S.coins += q.reward;
      G.questFlash.push(q.n + "  +" + q.reward + " coins");
      toast("QUEST DONE: " + q.n + "  +" + q.reward + " coins");
      sfx("quest");
    }
  });
}

// ---- shop actions ----
function sellAll() {
  if (!S.creel.length) { say("Creel is empty — catch something first."); return 0; }
  var total = creelValue(), n = S.creel.length;
  S.coins += total;
  S.stats.soldTotal += total;
  S.stats.daySold += total;
  S.stats.bestDay = Math.max(S.stats.bestDay, S.stats.daySold);
  S.creel = [];
  say("Sold " + n + " fish for " + total + " coins. Day worth: " + S.stats.daySold + ".");
  sfx("coins");
  checkQuota(); checkQuests(); saveGame();
  return total;
}
function buyLure(i) {
  if (S.luresOwned[i]) { S.lure = i; say("Equipped " + LURES[i].n + "."); }
  else if (S.coins >= priceFor(LURES[i].price)) {
    S.coins -= priceFor(LURES[i].price); S.luresOwned[i] = true; S.lure = i;
    say("Bought and equipped " + LURES[i].n + "."); sfx("coins");
  } else say("Need " + priceFor(LURES[i].price) + " coins for " + LURES[i].n + ".");
  saveGame();
}
function buyRod(i) {
  if (S.rodsOwned[i]) { S.rod = i; say("Equipped " + RODS[i].n + "."); }
  else if (S.coins >= priceFor(RODS[i].price)) {
    S.coins -= priceFor(RODS[i].price); S.rodsOwned[i] = true; S.rod = i;
    say("Bought and equipped " + RODS[i].n + "."); sfx("coins");
  } else say("Need " + priceFor(RODS[i].price) + " coins for " + RODS[i].n + ".");
  saveGame();
}
function sleep() {
  S.stats.bestDay = Math.max(S.stats.bestDay, S.stats.daySold);
  S.day++; S.clock = 360; S.stats.daySold = 0;
  S.weather = Math.floor(rnd() * WEATHERS.length);
  S.tide = Math.floor(rnd() * 4);
  G.phase = "aim"; G.fish = null; G.catchCard = null;
  seedShadows();
  say("Day " + S.day + " — " + WEATHERS[S.weather].n + ", tide " + TIDES[S.tide] +
      ". " + WEATHERS[S.weather].note + ".");
  sfx("dawn");
  checkQuests(); saveGame();
}
function gotoWater(i) {
  if (level() < WATERS[i].unlock) {
    say(WATERS[i].name + " needs angler level " + WATERS[i].unlock +
        " (you are " + level() + "). Catch fish to level up.");
    return;
  }
  S.water = i; G.phase = "aim"; G.fish = null;
  seedShadows();
  say(WATERS[i].name + " — " + WATERS[i].sub + ".");
  saveGame();
}

// ---- particles / floats ----
function ripple(x, y, scale) {
  G.ripples.push({ x: x, y: y, r: 6, max: 54 * (scale || 1), life: 0.9 });
  if (G.ripples.length > 24) G.ripples.shift();
}
function splash(x, y, n) {
  if (y <= 215) ripple(x, y, 0.8 + n / 40);
  for (var i = 0; i < n; i++) {
    G.particles.push({ x: x + rrnd(-8, 8), y: y, vx: rrnd(-70, 70),
      vy: rrnd(-190, -60), life: rrnd(0.35, 0.8), max: 0.8,
      col: "rgba(240,250,255,0.9)", r: rrnd(1.6, 3.6), grav: 620 });
  }
}
function burst(x, y, col, n) {
  for (var i = 0; i < n; i++) {
    var a = rrnd(0, 6.28), v = rrnd(40, 210);
    G.particles.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60,
      life: rrnd(0.4, 0.9), max: 0.9, col: col, r: rrnd(2, 4.5), grav: 300 });
  }
}
function floatText(x, y, text, col) {
  G.floats.push({ x: x, y: y, text: text, col: col || "#fff", life: 1.4 });
}

// ---- audio: tiny synth, no files ----
var AC = null;
function sfx(kind) {
  if (G.muted) return;
  try {
    if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)();
    if (AC.state === "suspended") AC.resume();
    var t = AC.currentTime;
    function tone(f0, f1, dur, type, gain) {
      var o = AC.createOscillator(), g = AC.createGain();
      o.type = type || "sine";
      o.frequency.setValueAtTime(f0, t);
      o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
      g.gain.setValueAtTime(gain || 0.12, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.connect(g); g.connect(AC.destination);
      o.start(t); o.stop(t + dur + 0.02);
    }
    if (kind === "cast") tone(900, 300, 0.28, "sine", 0.05);
    else if (kind === "splash") tone(420, 120, 0.3, "triangle", 0.10);
    else if (kind === "nibble") tone(700, 900, 0.08, "sine", 0.05);
    else if (kind === "bite") { tone(1100, 1400, 0.12, "square", 0.06); }
    else if (kind === "hook") { tone(300, 700, 0.18, "triangle", 0.14); tone(600, 900, 0.22, "sine", 0.08); }
    else if (kind === "snap") tone(800, 90, 0.35, "sawtooth", 0.10);
    else if (kind === "miss") tone(400, 240, 0.2, "sine", 0.06);
    else if (kind === "catch") { tone(523, 523, 0.14, "triangle", 0.12); setTimeout(function(){tone(659,659,0.14,"triangle",0.12);},110); setTimeout(function(){tone(784,784,0.24,"triangle",0.12);},220); }
    else if (kind === "legend") { tone(392,392,0.2,"triangle",0.13); setTimeout(function(){tone(523,523,0.2,"triangle",0.13);},150); setTimeout(function(){tone(659,659,0.2,"triangle",0.13);},300); setTimeout(function(){tone(1046,1046,0.45,"triangle",0.14);},450); }
    else if (kind === "coins") { tone(1320, 1320, 0.09, "square", 0.05); setTimeout(function(){tone(1760,1760,0.16,"square",0.05);},80); }
    else if (kind === "quest") { tone(880, 880, 0.12, "triangle", 0.1); setTimeout(function(){tone(1174,1174,0.22,"triangle",0.1);},110); }
    else if (kind === "dawn") tone(440, 660, 0.5, "sine", 0.07);
    else if (kind === "counter") { tone(660, 990, 0.12, "triangle", 0.1); }
    else if (kind === "reel") tone(rrnd(1800, 2200), 1600, 0.03, "square", 0.015);
  } catch (e) {}
}

// ---- per-frame update ----
function update(dt) {
  if (G.hitstop > 0) { G.hitstop -= dt; dt *= 0.12; }
  G.t += dt;
  if (G.msgT > 0) G.msgT -= dt;
  if (G.toastT > 0) {
    G.toastT -= dt;
    if (G.toastT <= 0 && G.toastQueue.length) {
      G.toast = G.toastQueue.shift(); G.toastT = 3.6;
    }
  }
  if (G.phase === "catch") G.catchT += dt;
  G.tensionShown = lerp(G.tensionShown, G.tension, Math.min(1, dt * 14));
  G.ripples = G.ripples.filter(function (r) {
    r.life -= dt; r.r += (r.max - r.r) * dt * 3.2; return r.life > 0;
  });
  G.shake = Math.max(0, G.shake - dt * 1.9);

  // Ambient shadows drift in their bands.
  G.shadows.forEach(function (sh) {
    sh.x += sh.dir * sh.spd * dt;
    if (sh.x > 1240) sh.dir = -1;
    if (sh.x < 380) sh.dir = 1;
  });
  // Particles and floats.
  G.particles = G.particles.filter(function (p) {
    p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.grav * dt;
    return p.life > 0;
  });
  G.floats = G.floats.filter(function (f) {
    f.life -= dt; f.y -= 34 * dt; return f.life > 0;
  });

  var holding = G.keys[" "] || G.mouse.down;
  if (G.screen !== "fish") return;

  if (G.phase === "aim") {
    if (G.keys["a"] || G.keys["arrowleft"]) G.aimX -= 320 * dt;
    if (G.keys["d"] || G.keys["arrowright"]) G.aimX += 320 * dt;
    G.aimX = clamp(G.aimX, 470, 1210);
  } else if (G.phase === "charge") {
    G.power += G.powerDir * dt * 1.15;
    if (G.power >= 1) { G.power = 1; G.powerDir = -1; }
    if (G.power <= 0) { G.power = 0; G.powerDir = 1; }
    if (!holding) releaseCast();
  } else if (G.phase === "cast") {
    G.castT += dt / 0.85;
    if (G.castT >= 1) landCast();
  } else if (G.phase === "sink") {
    var targetDepth = BANDS[G.targetBand].mid;
    G.lureDepth = Math.min(targetDepth, G.lureDepth + dt * 7);
    if (G.lureDepth >= targetDepth) beginWait();
  } else if (G.phase === "wait") {
    G.waitT += dt;
    // Nibble telegraphs before the real bite.
    var nibbleAt = G.biteAt * (0.45 + G.nibbles * 0.22);
    if (G.nibbles < 2 && G.waitT >= nibbleAt && G.waitT < G.biteAt) {
      G.nibbles++; sfx("nibble");
      ripple(G.lureX, 205, 0.55);
      floatText(G.lureX, 150, "…", "#ffffff");
    }
    if (G.waitT >= G.biteAt) {
      G.phase = "bite"; G.biteT = 0;
      sfx("bite"); splash(G.lureX, 205, 14);
    }
  } else if (G.phase === "bite") {
    G.biteT += dt;
    if (G.biteT > G.biteWindow) {
      G.phase = "aim"; G.pending = null;
      say("Too slow — it spat the lure. Watch for the splash and !");
      sfx("miss");
    }
  } else if (G.phase === "fight" && G.fish) {
    updateFight(dt, holding);
  }
}

function updateFight(dt, holding) {
  var sp = G.fish.sp, kg = G.fish.kg;
  G.fightT += dt;
  var grace = rod().grace;
  // Surge cycle: telegraph, then a directional run.
  if (!G.surge) {
    G.surgeIn -= dt;
    if (G.surgeIn <= 0) {
      G.surge = { dir: rnd() < 0.5 ? -1 : 1, phase: "tell", t: 0, countered: false };
    }
  } else {
    G.surge.t += dt;
    if (G.surge.phase === "tell" && G.surge.t > 0.75) {
      G.surge.phase = "run"; G.surge.t = 0;
      splash(G.fish.x, 205, 12);
      sfx("nibble");
    } else if (G.surge.phase === "run" && G.surge.t > 1.15) {
      G.surge = null; G.surgeIn = rrnd(2.2, 4.2) / (0.7 + sp.spd * 0.3);
    }
  }
  var surging = G.surge && G.surge.phase === "run";
  var steerKey = G.surge && G.surge.dir < 0
    ? (G.keys["a"] || G.keys["arrowleft"])
    : (G.keys["d"] || G.keys["arrowright"]);
  var countered = surging && steerKey;
  if (countered && !G.surge.countered) {
    G.surge.countered = true;
    floatText(G.fish.x, 150, "COUNTERED", "#ffd166");
    burst(G.fish.x, (205 + G.fish.depth * 14.5), "#ffd166", 10);
    sfx("counter");
  }

  // Pull scales with power and how big this individual is for its kind,
  // and fades as stamina drains — the fight visibly turns your way.
  var fishPull = sp.pw * (0.5 + 0.5 * kg / Math.max(1, sp.k1)) *
                 (0.4 + G.stamina * 0.6);
  // Hook-set grace: the first beat after the strike cannot spike you.
  var hookGrace = G.fightT < 0.4 ? 0.45 : 1;
  if (holding) {
    var reelRate = 4.2 * rod().pw;
    var gain = reelRate - fishPull * (surging ? 1.7 : 0.55);
    if (!surging) gain = Math.max(gain, 1.05 * rod().pw);
    if (countered) gain = Math.max(gain, 0.8 * rod().pw);
    G.distance -= Math.max(-2.6, gain) * dt * (countered ? 1.2 : 1);
    var tensionRate = (18 + fishPull * 15 + (surging ? 34 : 0)) / grace;
    if (countered) tensionRate *= 0.45;
    G.tension += tensionRate * hookGrace * dt;
    if (Math.random() < dt * 9) sfx("reel");
    // Struggle bubbles stream off a fish being worked in the green.
    if (G.tension >= 35 && G.tension <= 82 && Math.random() < dt * 7) {
      G.particles.push({ x: G.fish.x + rrnd(-30, 30),
        y: (205 + G.fish.depth * 14.5) + rrnd(-14, 14),
        vx: rrnd(-12, 12), vy: rrnd(-95, -55), life: rrnd(0.5, 1.1),
        max: 1.1, col: "rgba(220,245,255,0.75)", r: rrnd(1.4, 3.2), grav: -160 });
    }
  } else {
    G.tension -= 30 * dt * grace;
    G.distance += fishPull * (surging ? 1.6 : 0.34) * dt;
    G.stamina = Math.min(1, G.stamina + dt * 0.012);
  }
  // Green zone work drains the fish; red zone work endangers the line.
  if (G.tension >= 35 && G.tension <= 78) {
    G.stamina -= dt * (holding ? 0.11 : 0.03) * (2.2 / (1 + sp.pw));
  }
  // An exhausted fish only comes to hand under pressure — letting go
  // still shakes it free, it never lands itself.
  if (G.stamina <= 0) {
    G.stamina = 0;
    if (holding || G.tension >= 30) G.distance -= 4.5 * dt;
  }
  G.tension = clamp(G.tension, 0, 100);
  G.maxTension = Math.max(G.maxTension, G.tension);
  G.distance = clamp(G.distance, 0, 64);

  if (G.tension >= 94) G.snapMeter += dt; else G.snapMeter = Math.max(0, G.snapMeter - dt * 2);
  if (G.tension <= 6 && G.fightT > 1.2) G.slackMeter += dt;
  else G.slackMeter = Math.max(0, G.slackMeter - dt * 2);

  // Fish position follows distance and surge direction.
  var targetX = 300 + G.distance * 15.5 + (surging ? G.surge.dir * 46 : 0);
  G.fish.x = lerp(G.fish.x, clamp(targetX, 330, 1180), Math.min(1, dt * 3.2));
  G.fish.depth = clamp(G.fish.depth + Math.sin(G.t * 1.7) * dt * 1.6, 1, 33);

  if (G.snapMeter > 0.35) return loseFish("snap");
  if (G.slackMeter > 1.8) return loseFish("slack");
  if (G.distance <= 1.6) return landFish();
}
