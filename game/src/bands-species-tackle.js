// bands-species-tackle.js — Sonar Ledger content tables. Every headline count in the game
// (title, footer, README) is computed from these tables via COUNTS below,
// so the numbers can never drift from what is actually in the pools.
"use strict";

// Depth bands: the one glanceable system. Every species lives in one band,
// every lure sinks toward one band, the sonar chart paints all four.
var BANDS = [
  { name: "SURFACE", range: "0-4 m",  mid: 2 },
  { name: "SHOAL",   range: "5-11 m", mid: 8 },
  { name: "LEDGE",   range: "12-20 m", mid: 16 },
  { name: "ABYSS",   range: "21-34 m", mid: 27 }
];

// Six waters. Palette: skyTop, skyLow, band colors shallow->deep, accent.
// unlock = angler level required. tideBias shifts which band bites best.
var WATERS = [
  { name: "Mirror Inlet", sub: "still dawn water, honest fish", unlock: 1,
    sky: ["#ffd98a", "#fff3d6"], bands: ["#35d0ba", "#12a5a8", "#087f96", "#07506e"],
    accent: "#e4572e", hill: "#8aa899", decor: "inlet" },
  { name: "Reed Delta", sub: "channels, mud, ambush pike", unlock: 2,
    sky: ["#c8f29a", "#f4ffd8"], bands: ["#69d66f", "#25b06e", "#0b8566", "#06594f"],
    accent: "#d9a441", hill: "#6d8f5f", decor: "reeds" },
  { name: "Basalt Quarry", sub: "cold, clear, vertical walls", unlock: 3,
    sky: ["#9fd8ff", "#eaf7ff"], bands: ["#38b6e8", "#1283c4", "#0b5f96", "#073d66"],
    accent: "#e8b13c", hill: "#5b6b78", decor: "basalt" },
  { name: "Kelp Cathedral", sub: "green light, slow giants", unlock: 4,
    sky: ["#8ff0c8", "#eafff2"], bands: ["#2fd68f", "#0db583", "#07856e", "#04594f"],
    accent: "#f2c14e", hill: "#47755e", decor: "kelp" },
  { name: "Ember Caldera", sub: "warm springs, hot tempers", unlock: 5,
    sky: ["#ffb066", "#ffe9c4"], bands: ["#2fc4b2", "#0d9db0", "#08708e", "#074763"],
    accent: "#e4572e", hill: "#7a5548", decor: "ember" },
  { name: "The Sonar Deep", sub: "no light. only pings.", unlock: 6,
    sky: ["#274b73", "#7fb2d9"], bands: ["#1d86b8", "#0d6396", "#084a78", "#042f52"],
    accent: "#ffd166", hill: "#22334a", decor: "deep" }
];

// Species constructor keeps the table dense but explicit.
// sp(name, water, rarity, band, lureType, kgMin, kgMax, coinsPerKg,
//    power, speed, shape, colors, note)
// rarity: 0 common 1 uncommon 2 rare 3 epic 4 legendary
// lureType: 0 spoon 1 fly 2 jig 3 bait
// shape: [length, height, tail, fin, pattern] pattern 0 plain 1 stripes
//        2 spots 3 banded 4 glow dots
function sp(n, w, r, d, lt, k0, k1, val, pw, spd, sh, col, note) {
  return { n: n, w: w, r: r, d: d, lt: lt, k0: k0, k1: k1, val: val,
           pw: pw, spd: spd, sh: sh, col: col, note: note };
}
var RARITY = ["COMMON", "UNCOMMON", "RARE", "EPIC", "LEGENDARY"];
var LURE_TYPES = ["SPOON", "FLY", "JIG", "BAIT"];

var SPECIES = [
  // Mirror Inlet (water 0)
  sp("Glass Minnow",   0,0,0,1, 0.1,0.5,  18, 0.5,1.4, [0.7,0.32,0.5,0.4,0], ["#bfe3dd","#f4fbf7","#5aa79b"], "First fish for a hundred anglers."),
  sp("Dawn Perch",     0,0,1,0, 0.4,1.6,  26, 0.9,1.0, [1.0,0.55,0.6,0.8,1], ["#e8a34c","#f7e3b8","#8a5a2b"], "Stripes like sunrise through blinds."),
  sp("Mirror Carp",    0,1,1,3, 1.5,5.0,  22, 1.3,0.6, [1.15,0.6,0.7,0.5,2], ["#c9a86a","#f0e2c4","#7a5c33"], "Scales the size of coins. Spends none."),
  sp("Silver Darter",  0,1,0,0, 0.3,1.1,  44, 0.8,1.8, [0.95,0.34,0.9,0.5,0], ["#cfd8dc","#ffffff","#5b7d8a"], "Gone before the splash settles."),
  sp("Inlet Sturgeon", 0,2,3,3, 6,18,     38, 2.2,0.5, [1.5,0.45,0.8,0.4,3], ["#7d8b8f","#d8ded9","#42565c"], "Older than the jetty. Acts like it."),
  sp("Copper Roach",   0,0,2,3, 0.3,1.2,  30, 0.8,0.9, [0.9,0.48,0.6,0.5,2], ["#c47a4a","#f7e0c4","#6e3a26"], "A penny with fins, always heads-up."),
  sp("Pearl Koi",      0,2,0,1, 1.2,4.2, 105, 1.4,1.1, [1.25,0.56,1.0,0.8,3], ["#f2ead8","#ffffff","#e8a34c"], "Dawn breaks around it, politely."),
  sp("The First Mirror",0,4,2,1, 4,9,    160, 2.6,1.2, [1.35,0.62,1.0,0.9,4], ["#e8f4f1","#ffffff","#e4572e"], "LEGENDARY. Shows you your own cast, twice."),
  // Reed Delta (water 1)
  sp("Mud Gudgeon",    1,0,2,3, 0.2,0.8,  16, 0.6,0.7, [0.8,0.36,0.5,0.4,2], ["#9a8a68","#e3d9bc","#5f5138"], "Tastes like the delta. Sells anyway."),
  sp("Reed Pike",      1,1,1,0, 1.2,4.5,  40, 1.6,1.3, [1.45,0.38,0.7,0.5,2], ["#6d9e5f","#dfe8c0","#33512e"], "A green torpedo with paperwork teeth."),
  sp("Channel Catfish",1,1,3,3, 2,8,      30, 1.9,0.6, [1.3,0.5,0.6,0.6,0], ["#5f7183","#c9d4dc","#2e3d4a"], "Whiskers first, questions later."),
  sp("Golden Tench",   1,2,1,3, 0.8,2.6,  85, 1.1,0.8, [1.05,0.58,0.6,0.5,0], ["#e3b23c","#f9ecc0","#96690f"], "The delta mints one a season."),
  sp("Delta Gar",      1,3,0,0, 3,9,      95, 2.3,1.5, [1.7,0.32,0.6,0.5,3], ["#7a9e7e","#e6efdc","#2f5233"], "Beak full of needles, temper to match."),
  sp("Silt Bream",     1,0,1,3, 0.5,2.0,  28, 0.9,0.8, [1.0,0.62,0.6,0.6,1], ["#b8a878","#f0e8cc","#6a5c38"], "Reads mud like a morning paper."),
  sp("Lantern Pike",   1,3,2,0, 2.5,7.5, 118, 2.4,1.4, [1.55,0.4,0.8,0.6,4], ["#8fb573","#eef2c8","#ffd166"], "Its flank lights the reed tunnels."),
  sp("Old Man Current",1,4,3,2, 10,22,   150, 3.0,0.9, [1.6,0.66,0.9,0.7,4], ["#4a6b5a","#cfe0d2","#ffd166"], "LEGENDARY. The river, wearing a fish."),
  // Basalt Quarry (water 2)
  sp("Quarry Trout",   2,0,1,1, 0.5,2.0,  48, 1.2,1.4, [1.05,0.42,0.7,0.5,2], ["#8fb6c9","#f2f7f9","#e4572e"], "Cold water, hot spots."),
  sp("Basalt Bass",    2,0,2,2, 0.8,3.2,  42, 1.5,1.0, [1.1,0.58,0.7,0.8,1], ["#5f7d6b","#dde8dc","#2c4438"], "Hits jigs like they owe it money."),
  sp("Bluegill Knight",2,1,0,1, 0.2,0.9,  55, 0.7,1.1, [0.75,0.72,0.5,0.9,3], ["#4a7db5","#f2d492","#1d3a5f"], "Small shield, enormous courage."),
  sp("Cliff Walleye",  2,2,2,2, 1.5,5.5,  78, 1.8,1.1, [1.3,0.44,0.8,0.6,2], ["#a8a06a","#f0ecd4","#5c5426"], "Eyes built for quarry dusk."),
  sp("Stone Eel",      2,3,3,3, 2,7,     110, 2.4,1.0, [1.9,0.3,0.4,0.3,3], ["#6b6f7a","#d5d8de","#33363f"], "A crack in the wall that swims."),
  sp("Quartz Minnow",  2,1,0,1, 0.15,0.6, 72, 0.6,1.6, [0.72,0.36,0.8,0.7,4], ["#d8eef2","#ffffff","#7ab8c9"], "A crystal that learned to dart."),
  sp("Ironjaw Pike",   2,3,1,0, 3,10,    125, 2.6,1.4, [1.6,0.42,0.8,0.6,1], ["#71808c","#e2e8ec","#33363f"], "Bites through excuses first."),
  sp("The Quarry Bell",2,4,3,0, 5,12,    175, 2.9,1.1, [1.4,0.7,0.8,1.0,4], ["#b8c9d4","#ffffff","#e8b13c"], "LEGENDARY. Divers hear it toll at 30 m."),
  // Kelp Cathedral (water 3)
  sp("Kelp Sprite",    3,0,0,1, 0.1,0.4,  34, 0.5,1.7, [0.65,0.4,0.8,0.9,4], ["#7fd1a8","#eafff2","#1f7a5c"], "Half fish, half rumor."),
  sp("Cathedral Cod",  3,0,2,2, 1.5,6,    36, 1.7,0.7, [1.25,0.55,0.6,0.6,2], ["#8a9a7b","#eef2e2","#47543c"], "Prays at depth. Bites at jigs."),
  sp("Amber Jack",     3,1,1,0, 2,7,      62, 2.1,1.6, [1.35,0.5,0.9,0.7,1], ["#d9a441","#f9ecc8","#7a5410"], "Sprints first, negotiates never."),
  sp("Moon Wrasse",    3,2,1,1, 0.6,2.2, 120, 1.0,1.3, [0.95,0.52,0.8,0.8,3], ["#7a6fc0","#e6e0ff","#ffd166"], "Wears the tide chart as a coat."),
  sp("Giant Grouper",  3,3,3,3, 8,25,     70, 3.0,0.5, [1.45,0.78,0.6,0.7,2], ["#7d6a58","#e8ddcb","#42352a"], "The cathedral door, with fins."),
  sp("Velvet Seahorse",3,1,1,1, 0.1,0.5,  95, 0.5,0.8, [0.62,0.72,0.5,1.0,4], ["#b57ac9","#f2e2ff","#ffd166"], "Holds the kelp like a handrail."),
  sp("Crown Ray",      3,3,3,3, 6,20,    132, 2.9,1.0, [1.7,0.5,1.1,0.8,2], ["#5a7d9e","#dbeaf2","#e8b13c"], "A flying carpet with a royal seal."),
  sp("Sister Kelp",    3,4,2,1, 6,14,    190, 2.8,1.2, [1.55,0.6,1.1,1.0,4], ["#3f9e7a","#e2fff0","#ffd166"], "LEGENDARY. Her veil is the whole forest."),
  // Ember Caldera (water 4)
  sp("Ember Tetra",    4,0,0,1, 0.1,0.3,  40, 0.4,1.9, [0.6,0.38,0.7,0.6,4], ["#f2762e","#ffe8d6","#8a2f0f"], "A spark that learned to swim."),
  sp("Caldera Tilapia",4,0,1,3, 0.6,2.4,  32, 1.0,0.9, [1.0,0.62,0.6,0.8,1], ["#c97b5a","#f7e0cc","#6e3a26"], "Warm water, warm welcome."),
  sp("Obsidian Bass",  4,1,2,2, 1,4,      88, 1.9,1.2, [1.15,0.58,0.7,0.8,0], ["#33363f","#9aa3b0","#e4572e"], "Black glass with a grudge."),
  sp("Steam Salmon",   4,2,1,0, 2,6.5,    98, 2.2,1.7, [1.3,0.48,0.9,0.6,2], ["#d98a7a","#fdeee6","#7a2f26"], "Runs uphill through hot springs."),
  sp("Magma Koi",      4,3,2,3, 3,10,    150, 2.5,1.0, [1.4,0.6,1.0,0.7,3], ["#f2f2f2","#ffffff","#e4572e"], "White, red, and entirely too calm."),
  sp("Cinder Guppy",   4,1,0,1, 0.08,0.35,58, 0.4,1.8, [0.58,0.36,0.9,0.8,4], ["#f2a65a","#fff0d6","#b33a1e"], "Small enough to be brave."),
  sp("Phoenix Barb",   4,3,1,0, 1.5,5.5, 145, 2.3,1.7, [1.25,0.5,1.1,0.9,3], ["#e4572e","#ffe3c4","#ffd166"], "Every run looks like a rebirth."),
  sp("The Caldera Heart",4,4,3,2, 8,18,  210, 3.4,1.3, [1.5,0.72,1.0,0.9,4], ["#8a3324","#ffd9c4","#ffd166"], "LEGENDARY. Beats once a minute. So will you."),
  // The Sonar Deep (water 5)
  sp("Ping Sardine",   5,0,0,0, 0.1,0.4,  52, 0.5,1.6, [0.7,0.34,0.8,0.5,4], ["#9fc6d8","#eaf6fb","#ffd166"], "Answers every sonar ping personally."),
  sp("Lanternfish",    5,0,1,2, 0.2,0.7,  68, 0.6,1.2, [0.8,0.42,0.6,0.5,4], ["#4a5f7a","#d8e6f2","#ffd166"], "Carries its own reading light."),
  sp("Viperfish",      5,1,3,2, 0.5,1.8, 140, 1.4,1.5, [1.2,0.36,0.7,0.6,4], ["#2c3e5a","#b8cce0","#7fd1ff"], "Teeth first. Everything else second."),
  sp("Glass Squidfish",5,2,2,1, 0.8,3,   165, 1.6,1.4, [1.25,0.44,1.0,0.8,4], ["#cfe8f2","#ffffff","#7a6fc0"], "You see through it. It sees you fine."),
  sp("Abyss Angler",   5,3,3,3, 3,11,    190, 2.7,0.9, [1.3,0.74,0.6,0.9,4], ["#3a2c4a","#cfc4e8","#ffd166"], "Its lure is better than yours. Prove otherwise."),
  sp("Needle Eel",     5,2,2,2, 0.7,2.8, 175, 1.8,1.6, [1.85,0.28,0.5,0.4,4], ["#7ab8d8","#eaf6fb","#ffd166"], "A stitch through black water."),
  sp("Crown Jellyfish",5,3,1,1, 1,5,     205, 2.2,0.9, [1.05,0.85,1.0,1.0,4], ["#9a7ac9","#eee6ff","#7fd1ff"], "Royalty, drifting without a court."),
  sp("The Last Echo",  5,4,3,0, 12,30,   260, 3.8,1.4, [1.75,0.68,1.1,1.0,4], ["#16283f","#9fc6d8","#ffd166"], "LEGENDARY. Every ping since 1962 was this.")
];

// Sixteen lures: type matches species preference, band is where it fishes
// best, attract widens the bite window, price in coins.
function lu(n, t, band, att, price, col, note) {
  return { n: n, t: t, band: band, att: att, price: price, col: col, note: note };
}
var LURES = [
  lu("Tin Spoon",      0,1, 1.00,   0, "#cfd8dc", "The starter. Honest flash."),
  lu("Copper Spoon",   0,2, 1.15, 120, "#d98a4c", "Sinks to the ledge, wobbles home."),
  lu("Mirror Spoon",   0,1, 1.30, 340, "#f4fbf7", "Two fish see themselves. One bites."),
  lu("Echo Spoon",     0,3, 1.45, 900, "#ffd166", "Pings back. The deep notices."),
  lu("Dawn Fly",       1,0, 1.10,  90, "#f2c14e", "Tied at sunrise, gone by noon."),
  lu("Kelp Fly",       1,1, 1.25, 300, "#5fb894", "Green on green. Unfair, legal."),
  lu("Moon Fly",       1,0, 1.45, 760, "#c9b8ff", "Glows just enough to start rumors."),
  lu("Mud Jig",        2,2, 1.10, 110, "#9a8a68", "Thumps the bottom. Answers follow."),
  lu("Basalt Jig",     2,3, 1.30, 420, "#5b6b78", "Heavy, patient, rude."),
  lu("Ember Jig",      2,2, 1.50, 980, "#e4572e", "Hot head, cold hook."),
  lu("Bread Crumb",    3,1, 1.05,  60, "#f0e2c4", "Carp diplomacy."),
  lu("Royal Bait",     3,3, 1.55,1150, "#e8b13c", "Smells like a promotion."),
  lu("Prism Spoon",    0,0, 1.58,1500, "#b8e6ff", "Splits dawn into bite-sized rainbows."),
  lu("Comet Fly",      1,2, 1.60,1450, "#ffd166", "Falls bright, lands exactly on curiosity."),
  lu("Abyss Jig",      2,3, 1.65,1600, "#7fd1ff", "Knocks twice on the deepest door."),
  lu("Golden Roe",     3,2, 1.62,1500, "#f2c14e", "A banquet disguised as a bead.")
];

// Twelve rods: power = reel speed, grace = tension forgiveness (slower
// tension rise, wider green zone), price in coins.
function rd(n, pw, grace, price, note) {
  return { n: n, pw: pw, grace: grace, price: price, note: note };
}
var RODS = [
  rd("Bamboo Pole",   1.00, 1.00,    0, "Bends. Forgives. Mostly."),
  rd("Reed Rod",      1.12, 1.08,  150, "Delta-tuned, pike-approved."),
  rd("Quarry Rod",    1.25, 1.15,  380, "Short, stiff, cliff-safe."),
  rd("Kelp Rod",      1.38, 1.22,  720, "Long reach through green light."),
  rd("Ember Rod",     1.52, 1.30, 1250, "Heat-treated, heart-tested."),
  rd("Sonar Rod",     1.68, 1.40, 2100, "You feel the ping in the grip."),
  rd("Ledger Rod",    1.85, 1.52, 3400, "Every catch, entered in ink."),
  rd("The Last Rod",  2.05, 1.68, 5500, "For the fish at the end of sound."),
  rd("Feather Rod",   1.18, 1.35,  520, "Slow reel, enormous forgiveness."),
  rd("Surge Rod",     1.75, 1.18, 2600, "Built to win arguments with runners."),
  rd("Deepwinch Rod", 1.55, 1.58, 4200, "Cranks abyss fish up like anchors."),
  rd("Aurora Rod",    2.18, 1.78, 8000, "Northern light, braided into carbon.")
];

// Eighteen quests, checked against cumulative stats (see questProgress).
// kind: catch | codex | rare | legendary | release | sold | dayworth |
//       weight | waters | level
function qu(n, kind, target, reward, note) {
  return { n: n, kind: kind, target: target, reward: reward, note: note };
}
var QUESTS = [
  qu("First Ink",        "catch",     1,   40, "Land your first fish."),
  qu("Ten in the Log",   "catch",    10,  120, "Land 10 fish, any water."),
  qu("Fifty Entries",    "catch",    50,  500, "Land 50 fish."),
  qu("Century Ledger",   "catch",   100, 1200, "Land 100 fish."),
  qu("Six Species",      "codex",     6,  150, "Record 6 species in the codex."),
  qu("Half the Chart",   "codex",    24,  900, "Record 24 of 48 species."),
  qu("Full Sonar Chart", "codex",    48, 4000, "Record every species. All 48."),
  qu("First Rare",       "rare",      1,  200, "Land a RARE or better fish."),
  qu("Rare Company",     "rare",     10,  900, "Land 10 RARE or better fish."),
  qu("Legend Touched",   "legendary", 1, 1500, "Land any legendary fish."),
  qu("Three Legends",    "legendary", 3, 4000, "Land 3 legendary fish."),
  qu("All Six Legends",  "legendary", 6, 9000, "Land all 6 legendaries."),
  qu("Mercy Rule",       "release",  10,  300, "Release 10 fish for reputation."),
  qu("Market Day",       "sold",   1000,  250, "Sell 1,000 coins of fish, total."),
  qu("Rich Ledger",      "sold",  10000, 1500, "Sell 10,000 coins of fish, total."),
  qu("A Day Worth 500",  "dayworth",500,  400, "Sell 500+ coins in a single day."),
  qu("Heavy Hand",       "weight",   20,  600, "Land a single fish of 20 kg or more."),
  qu("Every Water",      "waters",    6, 1000, "Land a fish in all 6 waters.")
];

var WEATHERS = [
  { n: "Clear",  bite: 1.00, note: "honest light" },
  { n: "Overcast", bite: 1.15, note: "fish look up" },
  { n: "Drizzle", bite: 1.25, note: "surface breaks, appetites rise" },
  { n: "Wind",   bite: 0.85, note: "cast drifts, line sings" },
  { n: "Still Heat", bite: 0.90, note: "deep bands wake up" }
];
var TIDES = ["LOW", "RISING", "HIGH", "FALLING"];

var COUNTS = {
  species: SPECIES.length,
  waters: WATERS.length,
  lures: LURES.length,
  rods: RODS.length,
  quests: QUESTS.length,
  legendaries: SPECIES.filter(function (s) { return s.r === 4; }).length,
  bands: BANDS.length
};
