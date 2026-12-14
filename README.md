# Sonar Ledger — reel hard and snap, ease off and lose it: 48 species, 6 waters, 16 lures, 12 rods, 6 legendaries

![make.fun bounty](https://make.fun/badge/best-fishing-game-20261213-1200.svg)
![rank](https://make.fun/badge/best-fishing-game-20261213-1200/chimu1234/makefun-fishing-game/rank.svg)
![reward](https://make.fun/badge/best-fishing-game-20261213-1200/chimu1234/makefun-fishing-game/reward.svg)

Bounty: [Make the best fishing game](https://make.fun/bounty/best-fishing-game-20261213-1200) on make.fun

**48 species (8 per water, 1 legendary each) · 6 waters · 4 depth bands ·
16 lures (4 types) · 12 rods · 18 quests · 5 weathers · 4 tide phases ·
counted catch log · codex · creel, shop and day-worth ledger · autosave.**
Every count is computed from the content tables in `game/src/bands-species-tackle.js`
(`COUNTS`) and quoted from there in the footer of every screen, so the
numbers can never drift from what is actually in the pools. A complete,
original fishing game that plays offline in desktop Chrome from its own
files — open `game/index.html`, no network, no build step.

## The one tradeoff: reel hard and snap, ease off and lose it

Holding reels the fish in and drives tension toward SNAP; easing cools
tension but hands line back and risks SLACK. Every other system feeds
that single decision, and the fight frame shows the chain: **band +
lure + tide** decide what bites, **tension** decides the grade, grade
sets value, keep-or-release sets coins versus reputation, and reputation
discounts the tackle that widens your green zone next fight.

## The one glanceable system: depth bands + tension

The water is a sonar chart of **four depth bands** — SURFACE 0–4 m, SHOAL
5–11 m, LEDGE 12–20 m, ABYSS 21–34 m — painted as strata with labels on
every frame. Every one of the 48 species lives in one band and prefers one
lure type (spoon / fly / jig / bait); ambient sonar shadows drift in their
own bands so you can *see* where to fish before you cast. Tide phase and
weather bend which band feeds: drizzle wakes the surface, still heat wakes
the deep, low tide pulls fish down.

The fight is one big readable gauge. **Tension 0–100**: the blue SLACK zone
lets a fish shake free, the GREEN zone (35–78) tires it, the red SNAP zone
parts your line if you hold there. Hold SPACE or the mouse to reel and
watch tension climb at a rate set by the fish's power and weight; release
to cool it while the fish takes line back. Surges are telegraphed with
arrows — hold A or D into the run to halve the spike. Land it clean (never
above 82 tension) for an **S grade** and +30% value.

## The loop

1. **Aim + power** — mouse or A/D aims the cast ring; hold SPACE to charge
   and the power bar carries the lure toward the ring (soft casts fall
   short, full casts overshoot). Long casts reach unspooked water where
   rare fish rise, but start the fight at longer distance.
2. **Pick a band** — W/S or 1–4 (or the tackle-bar chips) sets where the
   lure sinks; Z/X swaps among owned lures. A lure fished in its home
   band (gold dot on the chip) bites sooner, and the tide marks one
   feeding band per phase.
3. **Wait for the !** — sonar arcs sweep, nibbles telegraph, then the
   splash: press SPACE or click inside the bite window or it spits the lure.
4. **Ride the tension** — reel, ease, counter the surges, land it.
5. **Log it** — every catch is a numbered ledger entry (`LOG ENTRY #18 —
   COUNTED`) with species, weight, band, water, grade and value. Keep it
   for the shop or release it for reputation — every 10 reputation is
   1% off tackle prices, capped at 15%. New species fill the codex.
6. **Sell the day** — the shop ledger tracks creel value, sold-today and
   best-day worth. Coins buy 16 lures and 12 rods (reel speed + tension
   grace); XP unlocks the 6 waters; 18 quests pay out; sleep to roll a new
   day's weather and tide. The day ends at 20:00.

## The six waters

Mirror Inlet (dawn, honest fish) → Reed Delta (ambush pike) → Basalt Quarry
(cold and vertical) → Kelp Cathedral (green light, slow giants) → Ember
Caldera (hot springs, hot tempers) → The Sonar Deep (no light, only pings).
Each has its own palette, its own eight species across all four bands, and
one legendary: The First Mirror, Old Man Current, The Quarry Bell, Sister
Kelp, The Caldera Heart, The Last Echo.

## Controls

- Mouse aims; hold SPACE / mouse to charge and to reel; click buttons.
- A/D or arrows: aim and counter-steer. W/S or 1–4: sink band. Z/X: lure.
- K keep / R release a catch. F fish · M waters · C codex · L log ·
  B shop · H help · N mute · V reduce shake.
- Progress autosaves to `localStorage`. Sound is synthesized (WebAudio),
  every fish is drawn procedurally from its species' shape parameters —
  no images, no emoji, nothing fetched.

## Screenshots

1. `screenshots/1-fight.jpg` — the tradeoff at a glance: a frame-filling
   legendary, bent rod and line, surge banner, and one huge tension
   number sitting in the green between SLACK and SNAP.
2. `screenshots/2-waters.jpg` — the six waters with mini band charts,
   codex progress per water, legendary status.
3. `screenshots/3-catch.jpg` — counted catch card: log entry number,
   rarity, weight, band, grade, value, recent log lines.
4. `screenshots/4-shop.jpg` — sell-the-day ledger: creel list, day worth,
   best day, 16-lure tackle shop.

## Verify it yourself

- Open `game/index.html?test=1` — a headless bot validates all content
  tables (48/6/16/12/18/6, every water has all four bands and one
  legendary), plays 360 full cast→bite→fight→catch→sell loops across
  all six waters with a humanized green-zone policy (land rate, average
  fight seconds, grades, sales), and probes the failure modes: holding
  forever must snap, idling must shake free. It also asserts aim and
  power both move the landing spot and the reputation discount caps.
- `game/index.html?shot=1..4` stages the four screenshot states from real
  game data.
- `main.ts` (Node 22, standard library only) copies `game/` and
  `screenshots/` into `$MAKEFUN_OUTPUT_DIR` (or `/output`) and writes
  `dossier.json` via the kit's `vendor/makefun-game.ts`, unchanged. Two
  runs produce identical bytes; it writes nowhere else.

## Layout

- `game/index.html` — page shell (classic scripts, `file://` playable)
- `game/src/bands-species-tackle.js` — waters, species, lures, rods, quests, `COUNTS`
- `game/src/big-fish-bright-water.js` — procedural fish, boat/angler, layered band scene
- `game/src/tension-fight-ledger.js` — cast/sink/bite/fight rules, log, shop, quests
- `game/src/tension-gauge-screens.js` — the six screens and the tension gauge
- `game/src/cast-hook-reel.js` — input, frame loop, screenshot staging, test bot
- `vendor/makefun-game.ts` — make.fun kit file, copied unchanged
- `main.ts` — entry program for the grader

MIT licensed. All names, species and text are original.


Day goal: sold + creel counts toward a daily quota in the HUD; the first sale past it banks a 20% bonus, once per day.
