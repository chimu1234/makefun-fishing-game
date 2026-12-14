// big-fish-bright-water.js — every silhouette is drawn: procedural fish from species shape
// parameters, a boat and angler from paths, layered water bands with a
// different foreground dressing per water. No emoji, no images, nothing
// fetched. Clean big shapes first, detail second, motion everywhere.
"use strict";

function rr(c, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

// Draw one fish centred at (x,y), facing dir (+1 right, -1 left).
// size = body length scale in px. t = animation clock seconds. opts:
// {silhouette:bool, bend:0..1 fight thrash, alpha, phase}
// Anatomy: tapered body with a narrow tail peduncle, forked tail that
// sweeps against the body shear, swept dorsal + anal fins, a rowing
// pectoral fin, scale arcs, lateral line, gill, eye with highlight.
function drawFish(c, sp, x, y, size, dir, t, opts) {
  opts = opts || {};
  var L = size * sp.sh[0], H = size * sp.sh[1];
  var tail = sp.sh[2], fin = sp.sh[3], pat = sp.sh[4];
  var ph = opts.phase || 0;
  var freq = 5.2 + (opts.bend ? 3.4 : 0) + sp.spd * 0.7;
  var swim = Math.sin(t * freq + ph);
  var sway = swim * H * (opts.bend ? 0.85 : 0.5);
  c.save();
  c.translate(x, y);
  // Body shear: head leads, tail lags — reads as swimming, not sliding.
  c.transform(dir, swim * (opts.bend ? 0.10 : 0.05), 0, 1, 0, 0);
  c.globalAlpha = opts.alpha == null ? 1 : opts.alpha;
  var body = opts.silhouette ? "rgba(10,34,48,0.55)" : sp.col[0];
  var belly = opts.silhouette ? "rgba(10,34,48,0.55)" : sp.col[1];
  var accent = opts.silhouette ? "rgba(10,34,48,0.55)" : sp.col[2];

  // Forked tail on a narrow peduncle, lobes sweeping with the phase.
  var tx = -L * 0.44, tw = L * 0.27 * tail, th = H * 0.80 * tail;
  c.fillStyle = accent;
  c.globalAlpha *= opts.silhouette ? 1 : 0.92;
  c.beginPath();
  c.moveTo(tx + L * 0.03, -H * 0.10);
  c.quadraticCurveTo(tx - tw * 0.55, -th * 0.62 + sway, tx - tw, -th + sway);
  c.quadraticCurveTo(tx - tw * 0.52, -th * 0.18 + sway * 0.8, tx - tw * 0.62, sway * 0.75);
  c.quadraticCurveTo(tx - tw * 0.52, th * 0.18 + sway * 0.8, tx - tw, th + sway);
  c.quadraticCurveTo(tx - tw * 0.55, th * 0.62 + sway, tx + L * 0.03, H * 0.10);
  c.closePath(); c.fill();
  c.globalAlpha = opts.alpha == null ? 1 : opts.alpha;

  // Dorsal fin: swept back, ray lines for structure.
  c.fillStyle = accent;
  c.beginPath();
  c.moveTo(-L * 0.24, -H * 0.36);
  c.quadraticCurveTo(-L * 0.02, -H * (0.40 + 0.44 * fin), L * 0.20, -H * 0.42);
  c.quadraticCurveTo(L * 0.02, -H * 0.28, -L * 0.24, -H * 0.36);
  c.closePath(); c.fill();
  // Anal fin mirrors it below.
  c.beginPath();
  c.moveTo(-L * 0.26, H * 0.34);
  c.quadraticCurveTo(-L * 0.08, H * (0.36 + 0.30 * fin), L * 0.08, H * 0.40);
  c.quadraticCurveTo(-L * 0.08, H * 0.26, -L * 0.26, H * 0.34);
  c.closePath(); c.fill();

  // Body: pointed nose, deep shoulder, tapering to the peduncle.
  function bodyPath() {
    c.beginPath();
    c.moveTo(L * 0.54, H * 0.02);                                  // nose
    c.quadraticCurveTo(L * 0.42, -H * 0.40, L * 0.16, -H * 0.52);  // brow to back
    c.quadraticCurveTo(-L * 0.16, -H * 0.50, -L * 0.38, -H * 0.20);
    c.quadraticCurveTo(-L * 0.46, -H * 0.08, -L * 0.46, 0);        // peduncle
    c.quadraticCurveTo(-L * 0.46, H * 0.08, -L * 0.38, H * 0.20);
    c.quadraticCurveTo(-L * 0.16, H * 0.52, L * 0.16, H * 0.52);   // belly
    c.quadraticCurveTo(L * 0.42, H * 0.38, L * 0.54, H * 0.02);
    c.closePath();
  }
  var grad = c.createLinearGradient(0, -H / 2, 0, H / 2);
  grad.addColorStop(0, body);
  grad.addColorStop(0.55, body);
  grad.addColorStop(1, belly);
  bodyPath();
  c.fillStyle = grad; c.fill();
  if (!opts.silhouette) {
    c.strokeStyle = sp.r === 4 ? "rgba(232,160,12,0.85)" : "rgba(20,40,50,0.28)";
    c.lineWidth = Math.max(2.2, H * (sp.r === 4 ? 0.06 : 0.04));
    c.stroke();
    c.save();
    bodyPath(); c.clip();
    // Back sheen: one soft highlight so the body reads round.
    var sheen = c.createRadialGradient(L * 0.05, -H * 0.42, 2, L * 0.05, -H * 0.42, L * 0.55);
    sheen.addColorStop(0, "rgba(255,255,255,0.38)");
    sheen.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = sheen;
    c.fillRect(-L * 0.5, -H * 0.6, L * 1.1, H * 0.75);
    // Scale arcs in staggered rows.
    c.strokeStyle = "rgba(20,40,50,0.13)";
    c.lineWidth = Math.max(1, H * 0.022);
    var row, colI;
    for (row = 0; row < 4; row++) {
      for (colI = 0; colI < 7; colI++) {
        var sx = L * (0.30 - colI * 0.11) + (row % 2) * L * 0.05;
        var sy = -H * 0.30 + row * H * 0.20;
        c.beginPath(); c.arc(sx, sy, H * 0.13, 0.3, 2.8); c.stroke();
      }
    }
    // Pattern over the scales.
    c.fillStyle = accent;
    c.globalAlpha *= 0.5;
    var i, px, py;
    if (pat === 1) {            // curved stripes leaning with the body
      for (i = 0; i < 5; i++) {
        px = L * (0.26 - i * 0.15);
        c.beginPath();
        c.ellipse(px, 0, L * 0.032, H * 0.56, 0.38, 0, 7);
        c.fill();
      }
    } else if (pat === 2) {     // spots, seeded by name length
      var seed = sp.n.length * 37;
      for (i = 0; i < 18; i++) {
        seed = (seed * 1103515245 + 12345) % 2147483648;
        px = -L * 0.4 + (seed % 1000) / 1000 * L * 0.82;
        seed = (seed * 1103515245 + 12345) % 2147483648;
        py = -H * 0.38 + (seed % 1000) / 1000 * H * 0.76;
        c.beginPath(); c.arc(px, py, H * (0.045 + (seed % 5) * 0.012), 0, 7); c.fill();
      }
    } else if (pat === 3) {     // bold slanted bands
      for (i = 0; i < 3; i++) {
        px = L * (0.20 - i * 0.24);
        c.save(); c.translate(px, 0); c.rotate(0.22);
        c.fillRect(-L * 0.042, -H * 0.62, L * 0.084, H * 1.24);
        c.restore();
      }
    } else if (pat === 4) {     // glow dots along the lateral line
      c.globalAlpha = 0.95;
      for (i = 0; i < 7; i++) {
        px = L * (0.36 - i * 0.12);
        py = Math.sin(i * 1.4 + t * 3) * H * 0.06;
        var g = c.createRadialGradient(px, py, 0, px, py, H * 0.17);
        g.addColorStop(0, accent);
        g.addColorStop(1, "rgba(255,209,102,0)");
        c.fillStyle = g;
        c.beginPath(); c.arc(px, py, H * 0.17, 0, 7); c.fill();
        c.fillStyle = accent;
        c.beginPath(); c.arc(px, py, H * 0.035, 0, 7); c.fill();
      }
    }
    c.restore();
    c.globalAlpha = opts.alpha == null ? 1 : opts.alpha;

    // Lateral line.
    c.strokeStyle = "rgba(20,40,50,0.30)";
    c.lineWidth = Math.max(1.2, H * 0.025);
    c.beginPath();
    c.moveTo(L * 0.34, -H * 0.02);
    c.quadraticCurveTo(0, H * 0.05, -L * 0.44, 0);
    c.stroke();

    // Pectoral fin: teardrop rowing against the swim phase.
    c.fillStyle = accent;
    c.save();
    c.translate(L * 0.18, H * 0.16);
    c.rotate(0.65 + Math.sin(t * freq + ph + 1.2) * 0.4);
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(L * 0.16 * fin, -H * 0.10, L * 0.20 * fin, H * 0.06);
    c.quadraticCurveTo(L * 0.08 * fin, H * 0.14, 0, 0);
    c.closePath(); c.fill();
    c.restore();

    // Gill curve, eye with iris + highlight, mouth, nostril.
    c.strokeStyle = "rgba(20,40,50,0.38)";
    c.lineWidth = Math.max(1.5, H * 0.035);
    c.beginPath(); c.arc(L * 0.28, 0, H * 0.44, -1.05, 1.05); c.stroke();
    c.fillStyle = "#ffffff";
    c.beginPath(); c.arc(L * 0.37, -H * 0.15, H * 0.10, 0, 7); c.fill();
    c.fillStyle = "#2e5a6b";
    c.beginPath(); c.arc(L * 0.385, -H * 0.15, H * 0.068, 0, 7); c.fill();
    c.fillStyle = "#14232e";
    c.beginPath(); c.arc(L * 0.395, -H * 0.15, H * 0.042, 0, 7); c.fill();
    c.fillStyle = "#ffffff";
    c.beginPath(); c.arc(L * 0.375, -H * 0.185, H * 0.02, 0, 7); c.fill();
    c.strokeStyle = "rgba(20,40,50,0.6)";
    c.lineWidth = Math.max(1.5, H * 0.04);
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(L * 0.535, H * 0.05);
    c.quadraticCurveTo(L * 0.46, H * 0.13, L * 0.40, H * 0.09);
    c.stroke();
    c.fillStyle = "rgba(20,40,50,0.5)";
    c.beginPath(); c.arc(L * 0.47, -H * 0.08, H * 0.018, 0, 7); c.fill();
  }
  c.restore();
}

// Boat + angler at waterline y, hull centred x. rodBend 0..1, castPose
// -1..1 swings the rod, reelSpin radians turns the reel spool.
// Returns rod tip {x,y} for the line.
function drawBoat(c, x, y, t, rodBend, castPose, accent, reelSpin) {
  var bob = Math.sin(t * 1.6) * 3;
  // Hull reflection + wake rings under the boat (drawn unflipped).
  c.save();
  c.globalAlpha = 0.16; c.fillStyle = "#5a3420";
  c.beginPath(); c.ellipse(x, y + 30 + bob * 0.4, 104, 13, 0, 0, 7); c.fill();
  c.globalAlpha = 0.35; c.strokeStyle = "#ffffff"; c.lineWidth = 2;
  for (var wi = 0; wi < 2; wi++) {
    var wr = 96 + ((t * 26 + wi * 44) % 88);
    c.globalAlpha = 0.34 * (1 - (wr - 96) / 88);
    c.beginPath(); c.ellipse(x, y + 16, wr, wr * 0.14, 0, 0, 7); c.stroke();
  }
  c.restore();

  c.save();
  c.translate(x, y + bob);
  var BS = 1.08; c.scale(BS, BS);
  c.rotate(Math.sin(t * 1.3) * 0.012 - rodBend * 0.03);
  // Hull with plank lines and a lit gunwale.
  c.fillStyle = "#8a4b2f";
  c.beginPath();
  c.moveTo(-118, -6); c.lineTo(122, -6); c.lineTo(88, 34);
  c.quadraticCurveTo(0, 48, -84, 34); c.closePath(); c.fill();
  c.strokeStyle = "rgba(60,32,16,0.45)"; c.lineWidth = 2;
  [-1, 11, 23].forEach(function (py) {
    c.beginPath(); c.moveTo(-112 + py, py); c.lineTo(116 - py * 1.2, py); c.stroke();
  });
  c.fillStyle = "#a85f3a"; c.fillRect(-118, -14, 240, 10);
  c.fillStyle = accent; c.fillRect(-118, -4, 240, 5);
  // Bow cap, stern lantern and a creel with a tail sticking out.
  c.fillStyle = "#6e3b22";
  c.beginPath(); c.moveTo(104, -14); c.lineTo(126, -14); c.lineTo(108, 8); c.closePath(); c.fill();
  c.strokeStyle = "#3a2c20"; c.lineWidth = 3;
  c.beginPath(); c.moveTo(-112, -14); c.lineTo(-112, -44); c.stroke();
  var lampGlow = c.createRadialGradient(-112, -50, 2, -112, -50, 26);
  lampGlow.addColorStop(0, "rgba(255,209,102,0.75)");
  lampGlow.addColorStop(1, "rgba(255,209,102,0)");
  c.fillStyle = lampGlow; c.beginPath(); c.arc(-112, -50, 26, 0, 7); c.fill();
  c.fillStyle = "#ffd166"; rr(c, -119, -58, 14, 16, 4); c.fill();
  c.strokeStyle = "#3a2c20"; c.lineWidth = 2; rr(c, -119, -58, 14, 16, 4); c.stroke();
  c.fillStyle = "#b98d4f"; rr(c, -34, -34, 30, 20, 5); c.fill();
  c.strokeStyle = "rgba(90,60,30,0.7)";
  [-28, -19, -10].forEach(function (lx) {
    c.beginPath(); c.moveTo(lx, -34); c.lineTo(lx, -14); c.stroke();
  });
  c.fillStyle = "#7fc8bc";
  c.beginPath(); c.moveTo(-22, -34); c.lineTo(-30, -48); c.lineTo(-14, -46);
  c.lineTo(-17, -34); c.closePath(); c.fill();
  // Crate + ledger book on deck.
  c.fillStyle = "#c9a86a"; c.fillRect(-96, -38, 34, 24);
  c.strokeStyle = "rgba(90,60,30,0.6)"; c.lineWidth = 2;
  c.strokeRect(-96, -38, 34, 24);
  c.beginPath(); c.moveTo(-96, -26); c.lineTo(-62, -26); c.stroke();
  c.fillStyle = "#f7f0dc"; c.fillRect(-58, -30, 26, 16);
  c.fillStyle = accent; c.fillRect(-58, -30, 5, 16);
  // Angler: legs with boots, coat, fluttering scarf, hat with band.
  var lean = rodBend * 10 + castPose * 6;
  c.strokeStyle = "#243b4a"; c.lineWidth = 11; c.lineCap = "round";
  c.beginPath(); c.moveTo(18, -16); c.lineTo(8, -52); c.stroke();
  c.beginPath(); c.moveTo(34, -16); c.lineTo(30, -52); c.stroke();
  c.fillStyle = "#1a2c38";
  c.fillRect(2, -18, 20, 7); c.fillRect(26, -18, 20, 7);      // boots
  c.fillStyle = "#2e5a6b";                                       // coat
  c.beginPath();
  c.moveTo(2, -50); c.quadraticCurveTo(10 + lean, -104, 34 + lean, -108);
  c.quadraticCurveTo(52 + lean, -96, 48, -50); c.closePath(); c.fill();
  c.fillStyle = "rgba(255,255,255,0.16)";                        // coat light
  c.beginPath();
  c.moveTo(30 + lean, -106); c.quadraticCurveTo(48 + lean, -94, 46, -52);
  c.lineTo(34, -52); c.quadraticCurveTo(36 + lean, -84, 30 + lean, -106);
  c.closePath(); c.fill();
  c.fillStyle = accent;                                          // scarf, two tails
  var flut = Math.sin(t * 3.2) * 6;
  c.beginPath();
  c.moveTo(26 + lean, -104); c.lineTo(2 + lean + flut, -82);
  c.lineTo(16 + lean, -76); c.lineTo(38 + lean, -98); c.closePath(); c.fill();
  c.beginPath();
  c.moveTo(22 + lean, -100); c.lineTo(6 + lean - flut, -70);
  c.lineTo(18 + lean, -68); c.lineTo(34 + lean, -94); c.closePath(); c.fill();
  c.fillStyle = "#e8b98a";                                       // head
  c.beginPath(); c.arc(36 + lean, -118, 13, 0, 7); c.fill();
  c.fillStyle = "#5a4632";                                       // beard
  c.beginPath(); c.arc(41 + lean, -110, 8, 0.2, 2.4); c.fill();
  c.fillStyle = "#17303c";                                       // eye + brow
  c.beginPath(); c.arc(43 + lean, -119, 1.9, 0, 7); c.fill();
  c.strokeStyle = "#5a4632"; c.lineWidth = 2;
  c.beginPath(); c.moveTo(39 + lean, -124); c.lineTo(46 + lean, -123); c.stroke();
  c.fillStyle = "rgba(232,120,90,0.45)";                         // cheek
  c.beginPath(); c.arc(40 + lean, -114, 3.4, 0, 7); c.fill();
  c.fillStyle = "#e8b13c";                                       // hat
  c.beginPath(); c.ellipse(36 + lean, -127, 22, 6, -0.08, 0, 7); c.fill();
  c.beginPath(); c.arc(36 + lean, -128, 12, Math.PI, 0); c.fill();
  c.fillStyle = accent;
  c.fillRect(24 + lean, -131, 24, 5);                            // hat band
  // Both arms to the rod grip, reel spool between them.
  var gx = 62 + lean, gy = -92;
  c.strokeStyle = "#264a5a"; c.lineWidth = 9;
  c.beginPath(); c.moveTo(38 + lean, -88); c.lineTo(gx - 8, gy + 8); c.stroke();
  c.strokeStyle = "#2e5a6b"; c.lineWidth = 10;
  c.beginPath(); c.moveTo(42 + lean, -96); c.lineTo(gx, gy); c.stroke();
  c.fillStyle = "#e8b98a";
  c.beginPath(); c.arc(gx, gy, 6, 0, 7); c.fill();
  c.beginPath(); c.arc(gx - 8, gy + 8, 5.5, 0, 7); c.fill();
  c.save();
  c.translate(gx - 2, gy + 12); c.rotate(reelSpin || 0);
  c.strokeStyle = "#d8c9a0"; c.lineWidth = 2.4;
  c.beginPath(); c.arc(0, 0, 7.5, 0, 7); c.stroke();
  c.beginPath(); c.moveTo(-7.5, 0); c.lineTo(7.5, 0);
  c.moveTo(0, -7.5); c.lineTo(0, 7.5); c.stroke();
  c.restore();
  // Rod: quadratic bend, guide rings, tip reported back.
  var ang = -0.52 + castPose * 0.8 + rodBend * 0.16;
  var len = 228;
  var tipX = gx + Math.cos(ang) * len, tipY = gy + Math.sin(ang) * len;
  var bendAmt = rodBend * 95;
  var midX = gx + Math.cos(ang) * len * 0.55;
  var midY = gy + Math.sin(ang) * len * 0.55 + bendAmt * 0.55;
  tipY += bendAmt;
  c.strokeStyle = "#3a2c20"; c.lineWidth = 5.5; c.lineCap = "round";
  c.beginPath(); c.moveTo(gx - 18, gy + 11);
  c.quadraticCurveTo(midX, midY, tipX, tipY); c.stroke();
  c.strokeStyle = "#7a5a34"; c.lineWidth = 2.2;
  c.beginPath(); c.moveTo(gx - 6, gy + 6);
  c.quadraticCurveTo(midX, midY - 1.5, tipX, tipY); c.stroke();
  c.fillStyle = "#243b4a"; rr(c, gx - 22, gy + 6, 18, 8, 4); c.fill(); // cork grip
  c.strokeStyle = "rgba(255,255,255,0.55)"; c.lineWidth = 1.4;
  for (var i = 1; i <= 4; i++) {
    var u = i / 5, ix = (1 - u) * (1 - u) * gx + 2 * (1 - u) * u * midX + u * u * tipX;
    var iy = (1 - u) * (1 - u) * gy + 2 * (1 - u) * u * midY + u * u * tipY;
    c.beginPath(); c.arc(ix, iy + 4, 3, 0, 7); c.stroke();
  }
  c.restore();
  return { x: x + tipX * BS, y: y + bob + tipY * BS, gx: x + gx * BS, gy: y + bob + gy * BS };
}

// Foreground dressing per water: silhouettes at the frame edges and the
// substrate, so each water is recognisable before a single fish moves.
function drawDecor(c, water, t, surf, bandH, H) {
  var d = water.decor || "inlet";
  var dark = "rgba(8,30,42,0.5)", darker = "rgba(8,30,42,0.68)";
  var i, x, sway;
  // Substrate: dark floor with rocks along the bottom edge.
  c.fillStyle = darker;
  c.beginPath(); c.moveTo(0, H);
  for (x = 0; x <= 1280; x += 80) c.lineTo(x, H - 14 - ((x * 37) % 23));
  c.lineTo(1280, H); c.closePath(); c.fill();

  if (d === "inlet" || d === "reeds") {
    // Reed clumps left and right, heads nodding.
    c.strokeStyle = d === "reeds" ? "rgba(36,74,52,0.75)" : "rgba(46,90,80,0.6)";
    c.lineCap = "round";
    [26, 52, 78, 1196, 1224, 1252].forEach(function (rx, j) {
      for (i = 0; i < 5; i++) {
        sway = Math.sin(t * 1.4 + j + i * 1.7) * 7;
        var rh = 120 + ((j * 53 + i * 37) % 90);
        c.lineWidth = 4;
        c.beginPath(); c.moveTo(rx + i * 7 - 14, H - 8);
        c.quadraticCurveTo(rx + i * 7 - 14 + sway * 0.4, H - rh * 0.6,
                           rx + i * 7 - 14 + sway, H - rh);
        c.stroke();
        c.fillStyle = "rgba(90,64,36,0.8)";
        c.beginPath();
        c.ellipse(rx + i * 7 - 14 + sway, H - rh - 9, 4, 11, sway * 0.02, 0, 7);
        c.fill();
      }
    });
  } else if (d === "basalt") {
    // Hexagonal basalt columns rising from the floor.
    [40, 108, 1152, 1220].forEach(function (bx, j) {
      var bh = 190 + (j % 2) * 110;
      c.fillStyle = j % 2 ? dark : darker;
      c.beginPath();
      c.moveTo(bx - 30, H); c.lineTo(bx - 30, H - bh);
      c.lineTo(bx, H - bh - 26); c.lineTo(bx + 30, H - bh);
      c.lineTo(bx + 30, H); c.closePath(); c.fill();
      c.strokeStyle = "rgba(255,255,255,0.14)"; c.lineWidth = 2;
      c.beginPath(); c.moveTo(bx, H - bh - 26); c.lineTo(bx, H); c.stroke();
    });
  } else if (d === "kelp") {
    // Kelp strands with leaf blades, swaying in green light.
    [44, 96, 1184, 1236].forEach(function (kx, j) {
      c.strokeStyle = "rgba(18,74,58,0.72)"; c.lineWidth = 6; c.lineCap = "round";
      c.beginPath(); c.moveTo(kx, H);
      for (i = 1; i <= 5; i++) {
        sway = Math.sin(t * 0.9 + j * 2 + i * 1.1) * 16 * (i / 5);
        c.lineTo(kx + sway, H - i * 82);
      }
      c.stroke();
      c.fillStyle = "rgba(32,110,82,0.65)";
      for (i = 1; i <= 6; i++) {
        sway = Math.sin(t * 0.9 + j * 2 + i * 0.9) * 15 * (i / 6);
        c.save(); c.translate(kx + sway, H - i * 68);
        c.rotate((i % 2 ? 0.8 : -0.8) + Math.sin(t + i) * 0.15);
        c.beginPath(); c.ellipse(20, 0, 24, 8, 0, 0, 7); c.fill();
        c.restore();
      }
    });
  } else if (d === "ember") {
    // Warm vents: bubble columns and a dull orange glow on the floor.
    [120, 640, 1140].forEach(function (vx, j) {
      var glow = c.createRadialGradient(vx, H - 6, 4, vx, H - 6, 130);
      glow.addColorStop(0, "rgba(242,118,46,0.4)");
      glow.addColorStop(1, "rgba(242,118,46,0)");
      c.fillStyle = glow;
      c.beginPath(); c.arc(vx, H - 6, 130, Math.PI, 0); c.fill();
      c.fillStyle = "rgba(255,240,220,0.55)";
      for (i = 0; i < 9; i++) {
        var by = H - 16 - ((t * (36 + i * 7) + i * 71 + j * 130) % 330);
        var bx2 = vx + Math.sin(t * 2.4 + i * 2.1) * 13;
        c.beginPath(); c.arc(bx2, by, 2 + (i % 3), 0, 7); c.fill();
      }
    });
  } else if (d === "deep") {
    // No light, only pings: concentric sonar rings and glow specks.
    c.strokeStyle = "rgba(255,209,102,0.5)"; c.lineWidth = 2;
    for (i = 0; i < 3; i++) {
      var rad = ((t * 60 + i * 150) % 450) + 24;
      c.globalAlpha = Math.max(0, 0.5 - rad / 900);
      c.beginPath(); c.arc(215, surf + 18, rad, 0.15, 1.45); c.stroke();
    }
    c.globalAlpha = 1;
    for (i = 0; i < 26; i++) {
      var gx2 = (i * 211 + 60) % 1280;
      var gy2 = surf + 60 + ((i * 137) % (H - surf - 110));
      var pulse = 0.35 + 0.3 * Math.sin(t * 2 + i * 1.9);
      c.fillStyle = "rgba(127,209,255," + pulse.toFixed(2) + ")";
      c.beginPath(); c.arc(gx2, gy2, 2.2, 0, 7); c.fill();
    }
  }
}

// Layered scene: sky with clouds and birds, hills, four depth bands with
// labels, light rays, caustics, drifting motes, sonar arcs, per-water
// foreground decor, and a soft vignette. W,H = 1280x720 design size.
function drawScene(c, water, t, opts) {
  opts = opts || {};
  var W = 1280, H = 720, surf = 205;
  var sky = c.createLinearGradient(0, 0, 0, surf);
  sky.addColorStop(0, water.sky[0]); sky.addColorStop(1, water.sky[1]);
  c.fillStyle = sky; c.fillRect(0, 0, W, surf);
  // Sun / moon disc with halo.
  c.fillStyle = "rgba(255,244,214,0.25)";
  c.beginPath(); c.arc(1090, 74, 56, 0, 7); c.fill();
  c.fillStyle = "rgba(255,244,214,0.92)";
  c.beginPath(); c.arc(1090, 74, 34, 0, 7); c.fill();
  // Clouds drifting slowly (not in the Deep — no sky down there).
  if (water.decor !== "deep") {
    c.fillStyle = "rgba(255,255,255,0.55)";
    [[240, 62, 1], [640, 44, 0.75], [920, 96, 0.6]].forEach(function (cl, j) {
      var cx = ((cl[0] + t * (5 + j * 2)) % (W + 260)) - 130;
      [[0, 0, 46], [38, 6, 34], [-40, 8, 30], [8, -12, 30]].forEach(function (p) {
        c.beginPath();
        c.ellipse(cx + p[0] * cl[2], cl[1] + p[1] * cl[2],
                  p[2] * cl[2], p[2] * 0.42 * cl[2], 0, 0, 7);
        c.fill();
      });
    });
    // Two distant birds, wings beating.
    c.strokeStyle = "rgba(23,48,60,0.55)"; c.lineWidth = 2.4; c.lineCap = "round";
    [[430, 84], [492, 106]].forEach(function (b, j) {
      var flap = Math.sin(t * 5 + j * 2) * 6;
      var bx = b[0] + Math.sin(t * 0.24 + j) * 26;
      c.beginPath();
      c.moveTo(bx - 15, b[1] + flap);
      c.quadraticCurveTo(bx - 5, b[1] - 5, bx, b[1]);
      c.quadraticCurveTo(bx + 5, b[1] - 5, bx + 15, b[1] + flap);
      c.stroke();
    });
  }
  // Hills, two layers, with a treeline silhouette on the far ridge.
  c.fillStyle = water.hill; c.globalAlpha = 0.45;
  c.beginPath(); c.moveTo(0, surf);
  c.quadraticCurveTo(240, surf - 74, 520, surf - 18);
  c.quadraticCurveTo(820, surf - 88, 1280, surf - 30);
  c.lineTo(1280, surf); c.closePath(); c.fill();
  if (water.decor !== "deep" && water.decor !== "basalt") {
    c.globalAlpha = 0.32;
    for (var ti = 0; ti < 16; ti++) {
      var tx2 = 60 + ti * 78 + ((ti * 41) % 30);
      var ty2 = surf - 34 - Math.sin(ti * 1.3) * 22;
      c.beginPath();
      c.moveTo(tx2, ty2 - 17); c.lineTo(tx2 - 7, ty2); c.lineTo(tx2 + 7, ty2);
      c.closePath(); c.fill();
    }
  }
  c.globalAlpha = 0.75;
  c.beginPath(); c.moveTo(0, surf);
  c.quadraticCurveTo(360, surf - 40, 720, surf - 8);
  c.quadraticCurveTo(1020, surf - 52, 1280, surf - 6);
  c.lineTo(1280, surf); c.closePath(); c.fill();
  c.globalAlpha = 1;
  // Depth bands.
  var bandH = (H - surf) / 4;
  for (var i = 0; i < 4; i++) {
    var g = c.createLinearGradient(0, surf + i * bandH, 0, surf + (i + 1) * bandH);
    g.addColorStop(0, water.bands[i]);
    g.addColorStop(1, water.bands[Math.min(3, i + 1)]);
    c.fillStyle = g;
    c.fillRect(0, surf + i * bandH, W, bandH + 1);
    c.fillStyle = "rgba(255,255,255,0.16)";
    c.fillRect(0, surf + i * bandH, W, 1.5);
    // Sonar tick marks down the left edge of each band.
    c.fillStyle = "rgba(255,255,255,0.35)";
    for (var tk = 0; tk < 3; tk++) c.fillRect(14, surf + i * bandH + 22 + tk * 34, tk === 1 ? 20 : 12, 2.5);
    var focused = opts.focusBand == null || opts.focusBand < 0 || opts.focusBand === i;
    c.fillStyle = focused ? "rgba(4,38,52,0.78)" : "rgba(4,38,52,0.28)";
    rr(c, W - 196, surf + i * bandH + 10, 182, 30, 8); c.fill();
    c.fillStyle = focused ? "rgba(255,255,255,0.95)" : "rgba(255,255,255,0.38)";
    c.font = (focused && opts.focusBand >= 0 ? "850 16px" : "700 15px") + " system-ui, sans-serif";
    c.textAlign = "right";
    c.fillText(BANDS[i].name + "  " + BANDS[i].range, W - 26, surf + i * bandH + 30);
  }
  // Light rays slanting through the top bands.
  c.save();
  c.globalAlpha = water.decor === "deep" ? 0.05 : 0.16; c.fillStyle = "#fff6da";
  for (var r = 0; r < 5; r++) {
    var rx = 300 + r * 210 + Math.sin(t * 0.4 + r) * 14;
    c.beginPath();
    c.moveTo(rx, surf); c.lineTo(rx + 54, surf);
    c.lineTo(rx + 150, surf + bandH * 2.4); c.lineTo(rx + 60, surf + bandH * 2.4);
    c.closePath(); c.fill();
  }
  c.restore();
  // Caustic shimmer arcs in the surface band.
  if (water.decor !== "deep") {
    c.strokeStyle = "rgba(255,255,255,0.20)"; c.lineWidth = 2;
    for (var ci = 0; ci < 12; ci++) {
      var cx2 = ((ci * 167 + t * 22) % (W + 120)) - 60;
      var cy2 = surf + 26 + (ci % 3) * 30;
      c.beginPath(); c.arc(cx2, cy2, 26 + (ci % 4) * 7, 0.25, 2.4); c.stroke();
    }
  }
  // Surface wave line with sparkle dashes.
  c.strokeStyle = "rgba(255,255,255,0.75)"; c.lineWidth = 2.5;
  c.beginPath();
  for (var wx = 0; wx <= W; wx += 16) {
    var wy = surf + Math.sin(wx * 0.02 + t * 2.2) * 2.6;
    if (wx === 0) c.moveTo(wx, wy); else c.lineTo(wx, wy);
  }
  c.stroke();
  c.strokeStyle = "rgba(255,255,255,0.5)"; c.lineWidth = 2;
  for (var si = 0; si < 9; si++) {
    var sx2 = ((si * 149 + t * 34) % W);
    c.beginPath(); c.moveTo(sx2, surf + 7 + (si % 3) * 5);
    c.lineTo(sx2 + 22, surf + 7 + (si % 3) * 5); c.stroke();
  }
  // Motes drifting down.
  c.fillStyle = "rgba(255,255,255,0.35)";
  for (var m = 0; m < 42; m++) {
    var mx = (m * 173 + t * 9) % W;
    var my = surf + ((m * 97 + t * 14) % (H - surf));
    c.beginPath(); c.arc(mx, my, 1.6, 0, 7); c.fill();
  }
  // Sonar arcs sweeping from under the boat.
  if (opts.sonar) {
    c.save();
    c.strokeStyle = "rgba(255,209,102,0.5)";
    for (var s = 0; s < 3; s++) {
      var rad = ((t * 90 + s * 130) % 390) + 30;
      c.globalAlpha = Math.max(0, 0.55 - rad / 720);
      c.lineWidth = 2.5;
      c.beginPath(); c.arc(215, surf + 16, rad, 0.25, 1.35); c.stroke();
    }
    c.restore();
  }
  drawDecor(c, water, t, surf, bandH, H);
  // Vignette: corners fall off so the centre owns the frame.
  var vg = c.createRadialGradient(640, 380, 420, 640, 380, 860);
  vg.addColorStop(0, "rgba(6,24,34,0)");
  vg.addColorStop(1, "rgba(6,24,34,0.10)");
  c.fillStyle = vg; c.fillRect(0, 0, W, H);
  return { surf: surf, bandH: bandH };
}

function bandY(surf, bandH, band) { return surf + bandH * (band + 0.5); }
function depthToY(surf, bandH, depthM) {
  // Map metres to pixels through band mids, clamped to the chart.
  var mids = [2, 8, 16, 27];
  if (depthM <= mids[0]) return surf + bandH * 0.5 * Math.max(0.12, depthM / mids[0]);
  for (var i = 1; i < 4; i++) {
    if (depthM <= mids[i]) {
      var u = (depthM - mids[i - 1]) / (mids[i] - mids[i - 1]);
      return surf + bandH * (i - 0.5 + u);
    }
  }
  return surf + bandH * 3.92;
}

// Surface splash where the line cuts the water: expanding rings plus a
// crown of droplets, deterministic in t so screenshots repeat.
function drawLineSplash(c, x, surf, t, intensity) {
  var k = intensity == null ? 1 : intensity;
  c.save();
  for (var i = 0; i < 3; i++) {
    var u = ((t * 1.5 + i / 3) % 1);
    c.strokeStyle = "rgba(255,255,255," + (0.75 * (1 - u) * k).toFixed(2) + ")";
    c.lineWidth = 2.6 - u * 1.2;
    c.beginPath();
    c.ellipse(x, surf + 3, 14 + u * 62 * k, (14 + u * 62 * k) * 0.20, 0, 0, 7);
    c.stroke();
  }
  c.fillStyle = "rgba(245,252,255,0.95)";
  for (var d = 0; d < 14; d++) {
    var ph = (t * 2.2 + d * 0.37) % 1;
    var dx = Math.sin(d * 2.4) * (10 + ph * 34) * k;
    var dy = -Math.sin(ph * Math.PI) * (26 + (d % 4) * 9) * k;
    c.globalAlpha = (1 - ph) * 0.95;
    c.beginPath(); c.arc(x + dx, surf + dy, 2.6 - ph * 1.2, 0, 7); c.fill();
  }
  c.globalAlpha = 0.9;
  c.strokeStyle = "rgba(255,255,255,0.85)"; c.lineWidth = 2.4; c.lineCap = "round";
  for (var a = -2; a <= 2; a++) {
    var lift = (0.7 + 0.3 * Math.sin(t * 9 + a * 1.7)) * k;
    c.beginPath();
    c.moveTo(x + a * 7, surf);
    c.quadraticCurveTo(x + a * 13, surf - 20 * lift, x + a * 19, surf - 6 * lift);
    c.stroke();
  }
  c.restore();
}
