// scenes.js — eight hand-drawn vector scenes, painted on canvas.
// Every painter takes the set of active difference ids for the twin panel:
// the left panel is painted with an empty set, the right with the live
// differences applied, so a "repaint" or "vanish" is one conditional here.
// All art is original and code-drawn; there are no image assets at all.

import { PANEL_W as W, PANEL_H as H } from "./differences.js";

// ---- small drawing kit -----------------------------------------------------

function sky(ctx, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

function disc(ctx, x, y, r, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry, colour, rot = 0) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fill();
}

function box(ctx, x, y, w, h, colour) {
  ctx.fillStyle = colour;
  ctx.fillRect(x, y, w, h);
}

function rbox(ctx, x, y, w, h, r, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

function poly(ctx, points, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (const [x, y] of points.slice(1)) ctx.lineTo(x, y);
  ctx.closePath();
  ctx.fill();
}

function stroke(ctx, points, colour, width, cap = "round") {
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.lineCap = cap;
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (const [x, y] of points.slice(1)) ctx.lineTo(x, y);
  ctx.stroke();
}

function glow(ctx, x, y, r, colour) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, colour);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

// Deterministic scatter so both panels share the exact same stars.
function scatter(seed, count, x0, x1, y0, y1) {
  const out = [];
  let s = seed >>> 0;
  const next = () => {
    s = (s * 1103515245 + 12345) >>> 0;
    return s / 4294967296;
  };
  for (let i = 0; i < count; i++) {
    out.push([x0 + next() * (x1 - x0), y0 + next() * (y1 - y0), next()]);
  }
  return out;
}

function starField(ctx, seed, count, ymax, colour = "rgba(255,244,214,0.9)") {
  for (const [x, y, t] of scatter(seed, count, 6, W - 6, 8, ymax)) {
    const r = 0.8 + t * 1.7;
    disc(ctx, x, y, r, colour);
    if (t > 0.86) {
      stroke(ctx, [[x - r * 3, y], [x + r * 3, y]], colour, 1);
      stroke(ctx, [[x, y - r * 3], [x, y + r * 3]], colour, 1);
    }
  }
}

function crescent(ctx, x, y, r, colour = "#ffe9b0") {
  // Outer arc on the left, inner curve sweeping back: a crescent opening right.
  const top = [x + Math.cos(-1.15) * r, y + Math.sin(-1.15) * r];
  const bottom = [x + Math.cos(1.15) * r, y + Math.sin(1.15) * r];
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(top[0], top[1]);
  ctx.arc(x, y, r, -1.15, 1.15, true);
  ctx.quadraticCurveTo(x + r * 0.32, y, top[0], top[1]);
  ctx.closePath();
  ctx.fill();
  void bottom;
}

function cloud(ctx, x, y, s, colour) {
  ellipse(ctx, x, y, 34 * s, 13 * s, colour);
  ellipse(ctx, x - 24 * s, y + 4 * s, 24 * s, 10 * s, colour);
  ellipse(ctx, x + 26 * s, y + 4 * s, 26 * s, 11 * s, colour);
  ellipse(ctx, x + 2 * s, y - 9 * s, 22 * s, 12 * s, colour);
}

// A paper lantern with ribs, cap and tassel. lit=false draws it cold.
function paperLantern(ctx, x, y, r, body, lit = true) {
  if (lit) glow(ctx, x, y, r * 2.6, "rgba(255,190,90,0.35)");
  ellipse(ctx, x, y, r, r * 0.86, body);
  ctx.strokeStyle = "rgba(90,30,20,0.35)";
  ctx.lineWidth = 1.2;
  for (const f of [-0.62, -0.3, 0, 0.3, 0.62]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.abs(f) * r + 1.5, r * 0.86, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  box(ctx, x - r * 0.34, y - r * 0.98, r * 0.68, 5, "#7a3b2e");
  box(ctx, x - r * 0.34, y + r * 0.86, r * 0.68, 5, "#7a3b2e");
  stroke(ctx, [[x, y + r * 0.95], [x, y + r * 1.45]], "#c8553d", 2.4);
}

function pine(ctx, x, y, s, colour = "#1e4d3f", snow = false) {
  box(ctx, x - 3 * s, y - 14 * s, 6 * s, 16 * s, "#5a4030");
  for (let i = 0; i < 3; i++) {
    const w = (34 - i * 8) * s;
    const top = y - (78 - i * 22) * s;
    poly(ctx, [[x - w / 2, top + 34 * s], [x + w / 2, top + 34 * s], [x, top]], colour);
    if (snow) {
      poly(
        ctx,
        [[x - w / 4, top + 17 * s], [x + w / 4, top + 17 * s], [x, top]],
        "rgba(240,248,255,0.9)",
      );
    }
  }
}

function cat(ctx, x, y, s, colour = "#2e2a3a") {
  ellipse(ctx, x, y, 15 * s, 9 * s, colour); // body
  disc(ctx, x + 13 * s, y - 9 * s, 8 * s, colour); // head
  poly(ctx, [[x + 7 * s, y - 15 * s], [x + 10 * s, y - 22 * s], [x + 13 * s, y - 15 * s]], colour);
  poly(ctx, [[x + 14 * s, y - 15 * s], [x + 18 * s, y - 22 * s], [x + 20 * s, y - 14 * s]], colour);
  ctx.strokeStyle = colour;
  ctx.lineWidth = 4 * s;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x - 14 * s, y - 2 * s);
  ctx.quadraticCurveTo(x - 26 * s, y - 14 * s, x - 20 * s, y - 24 * s);
  ctx.stroke();
  disc(ctx, x + 16 * s, y - 10 * s, 1.6 * s, "#ffd76a"); // eye
}

function signBoard(ctx, x, y, w, h, text, board, ink, fontPx = 19) {
  rbox(ctx, x - w / 2, y - h / 2, w, h, 7, board);
  ctx.strokeStyle = "rgba(0,0,0,0.25)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x - w / 2 + 3, y - h / 2 + 3, w - 6, h - 6, 5);
  ctx.stroke();
  ctx.fillStyle = ink;
  ctx.font = `700 ${fontPx}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, x, y + 1);
}

function gull(ctx, x, y, s, colour = "#fff7ea") {
  ctx.strokeStyle = colour;
  ctx.lineWidth = 2.6 * s;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x - 13 * s, y);
  ctx.quadraticCurveTo(x - 5 * s, y - 8 * s, x, y);
  ctx.quadraticCurveTo(x + 5 * s, y - 8 * s, x + 13 * s, y);
  ctx.stroke();
}

function waves(ctx, seed, y0, y1, colour) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = 2;
  ctx.lineCap = "round";
  for (const [x, y, t] of scatter(seed, 46, 8, W - 40, y0, y1)) {
    const len = 14 + t * 26;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + len / 2, y - 3.5, x + len, y);
    ctx.stroke();
  }
}

// ---- 1 · Harbor Dawn -------------------------------------------------------

function paintHarbor(ctx, on) {
  sky(ctx, [[0, "#2c3e70"], [0.42, "#7e6aa8"], [0.68, "#e88ca0"], [0.82, "#ffc98a"]]);
  starField(ctx, 11, 34, 150, "rgba(255,240,210,0.55)");
  if (!on.has("h-moon")) crescent(ctx, 58, 58, 17);
  cloud(ctx, 150, 96, 0.9, "rgba(255,214,196,0.75)");
  cloud(ctx, 330, 60, 0.7, "rgba(255,205,205,0.6)");
  if (!on.has("h-cloud")) cloud(ctx, 438, 66, 0.62, "rgba(255,220,200,0.8)");
  cloud(ctx, 520, 130, 0.8, "rgba(240,190,205,0.55)");

  // sun + halo, low over the water
  glow(ctx, 212, 262, 120, "rgba(255,190,110,0.55)");
  disc(ctx, 212, 262, 40, "#ffd98e");
  disc(ctx, 212, 262, 33, "#ffe9b8");

  // distant headland
  poly(ctx, [[0, 300], [90, 262], [180, 292], [250, 300], [0, 300]], "#4a4470");
  poly(ctx, [[430, 300], [520, 268], [616, 292], [616, 300]], "#443f68");

  // sea
  const sea = ctx.createLinearGradient(0, 298, 0, H);
  sea.addColorStop(0, "#e9a37e");
  sea.addColorStop(0.25, "#7d7bb0");
  sea.addColorStop(1, "#2e4a7d");
  ctx.fillStyle = sea;
  ctx.fillRect(0, 298, W, H - 298);
  // sun glitter path
  for (const [x, y, t] of scatter(23, 40, 168, 258, 306, 428)) {
    stroke(ctx, [[x, y], [x + 8 + t * 22, y]], "rgba(255,214,140,0.75)", 2.4);
  }
  waves(ctx, 31, 312, 430, "rgba(220,232,255,0.35)");

  // gulls
  gull(ctx, 96, 140, 1);
  gull(ctx, 286, 110, 0.8);
  gull(ctx, 470, 168, 0.9);
  if (on.has("h-gull")) gull(ctx, 168, 84, 1.15, "#ffffff");

  // sailboat, centre
  stroke(ctx, [[252, 196], [252, 322]], "#5a4030", 4);
  poly(ctx, [[258, 204], [258, 312], [322, 312]], "#fff4e0"); // main sail
  poly(ctx, [[246, 214], [246, 312], [196, 312]], "#f7e3c2"); // jib
  const stripe = on.has("h-sail") ? "#7b4fa6" : "#c93b4a";
  poly(ctx, [[258, 248], [290, 312], [258, 312]], stripe);
  poly(ctx, [[246, 258], [222, 312], [246, 312]], stripe);
  poly(ctx, [[192, 318], [336, 318], [314, 346], [214, 346]], "#8a4b3a"); // hull
  box(ctx, 192, 318, 144, 6, "#e8b04b");
  rbox(ctx, 282, 318, 44, 24, 3, "#a85f45"); // cabin
  rbox(ctx, 292, 322, 24, 16, 2, on.has("h-window") ? "#33415e" : "#ffd76a");
  ellipse(ctx, 264, 356, 78, 7, "rgba(30,40,80,0.35)");

  // small fishing boat, right of centre, with mast flag
  stroke(ctx, [[392, 252], [392, 338]], "#5a4030", 3.4);
  poly(
    ctx,
    [[392, 252], [420, 260], [392, 270]],
    on.has("h-flag") ? "#3f9e5f" : "#f08c2e",
  );
  poly(ctx, [[344, 336], [446, 336], [428, 360], [360, 360]], "#2e6f73");
  box(ctx, 344, 336, 102, 5, "#ffd76a");
  disc(ctx, 372, 348, 5, "#fff4e0");
  disc(ctx, 398, 348, 5, "#fff4e0");
  ellipse(ctx, 395, 368, 56, 6, "rgba(30,40,80,0.35)");

  // buoy, left foreground
  const buoy = on.has("h-buoy") ? "#1fa8a0" : "#e04a3a";
  poly(ctx, [[100, 368], [136, 368], [126, 338], [110, 338]], buoy);
  box(ctx, 104, 352, 28, 7, "#fff4e0");
  disc(ctx, 118, 332, 6, "#ffd76a");
  ellipse(ctx, 118, 374, 30, 5, "rgba(30,40,80,0.4)");

  // lighthouse on its rock, right
  poly(ctx, [[492, 440], [512, 356], [580, 356], [604, 440]], "#3c3a5e");
  poly(ctx, [[524, 356], [532, 150], [560, 150], [568, 356]], "#f4ead8");
  poly(ctx, [[529, 300], [563, 300], [565, 338], [527, 338]], "#c93b4a");
  poly(ctx, [[531, 218], [561, 218], [562, 254], [530, 254]], "#c93b4a");
  box(ctx, 524, 138, 44, 14, "#33415e"); // gallery
  const lamp = on.has("h-lamp") ? "#54e0e8" : "#ffcf5e";
  glow(ctx, 546, 116, 52, on.has("h-lamp") ? "rgba(84,224,232,0.4)" : "rgba(255,200,90,0.45)");
  rbox(ctx, 532, 100, 28, 34, 4, lamp);
  poly(ctx, [[528, 100], [564, 100], [546, 78]], "#33415e");
  rbox(ctx, 540, 318, 13, 22, 5, "#33415e"); // door

  // pier along the bottom with lantern post and crates
  box(ctx, 0, 398, W, 42, "#6b4a38");
  for (let x = 6; x < W; x += 46) box(ctx, x, 398, 3, 42, "rgba(40,24,16,0.5)");
  box(ctx, 0, 398, W, 5, "#8a6248");
  stroke(ctx, [[70, 398], [70, 302]], "#3c3a5e", 5);
  paperLantern(ctx, 70, 290, 15, on.has("h-lantern") ? "#8d8578" : "#ffb347", !on.has("h-lantern"));
  cat(ctx, 168, 392, 0.9, "#232038");
  // crates
  const crate = (x, y, s) => {
    rbox(ctx, x, y, 40 * s, 34 * s, 3, "#b07a4a");
    stroke(ctx, [[x, y], [x + 40 * s, y + 34 * s]], "rgba(90,55,30,0.6)", 3);
    stroke(ctx, [[x + 40 * s, y], [x, y + 34 * s]], "rgba(90,55,30,0.6)", 3);
  };
  crate(428, 364, 1);
  crate(472, 364, 1);
  if (on.has("h-crate")) crate(450, 330, 1);
  // coiled rope + barrels
  ctx.strokeStyle = "#d9b380";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(352, 392, 22, 8, 0, 0, Math.PI * 2);
  ctx.stroke();
  rbox(ctx, 24, 362, 30, 36, 6, "#7a5238");
  box(ctx, 24, 374, 30, 4, "#4c3423");
}

// ---- 2 · Night Market ------------------------------------------------------

function stall(ctx, x, w, awningA, awningB, body) {
  // counter + posts
  box(ctx, x, 306, w, 96, body);
  box(ctx, x - 4, 298, w + 8, 12, "#8a5a3c");
  box(ctx, x + 6, 196, 7, 110, "#5a4030");
  box(ctx, x + w - 13, 196, 7, 110, "#5a4030");
  // striped awning with scalloped edge
  for (let i = 0; i < 8; i++) {
    const sx = x - 8 + (i * (w + 16)) / 8;
    poly(
      ctx,
      [[sx, 196], [sx + (w + 16) / 8, 196], [sx + (w + 16) / 8 - 6, 158], [sx + 6, 158]],
      i % 2 ? awningA : awningB,
    );
    disc(ctx, sx + (w + 16) / 16, 198, (w + 16) / 16, i % 2 ? awningA : awningB);
  }
  box(ctx, x - 2, 150, w + 4, 9, "#5a4030");
  // counter-front pennants, a menu board and stools for the customers
  for (let i = 0; i < 6; i++) {
    const px = x + 12 + i * ((w - 24) / 6);
    poly(ctx, [[px, 352], [px + 16, 352], [px + 8, 368]], ["#ffd76a", "#ff7e9d", "#7fd1c0"][i % 3]);
  }
  rbox(ctx, x + w - 46, 356, 36, 42, 3, "#fff1d6");
  for (let i = 0; i < 3; i++) box(ctx, x + w - 41, 364 + i * 10, 26 - i * 5, 4, "#a52f3f");
  for (const dx of [34, 86]) {
    ellipse(ctx, x + dx, 392, 15, 5, "#c96f4a");
    box(ctx, x + dx - 3, 392, 6, 14, "#5a4030");
  }
}

function paintMarket(ctx, on) {
  sky(ctx, [[0, "#141a3d"], [0.55, "#2c2a5e"], [1, "#4a2f5e"]]);
  starField(ctx, 41, 70, 200);
  crescent(ctx, 566, 46, 15, "#ffe9b0");
  // rooftops silhouette
  poly(ctx, [[0, 150], [60, 116], [130, 150], [210, 108], [300, 150], [390, 114], [470, 150], [550, 112], [616, 148], [616, 210], [0, 210]], "#1d1c42");

  // lantern strings (two catenary-ish rows)
  const stringRow = (yBase, sag, colours, seedSkip) => {
    ctx.strokeStyle = "rgba(255,220,170,0.5)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-6, yBase);
    ctx.quadraticCurveTo(W / 2, yBase + sag * 2, W + 6, yBase);
    ctx.stroke();
    for (let i = 0; i < 9; i++) {
      const t = (i + 0.5) / 9;
      const x = -6 + t * (W + 12);
      const y = yBase + 2 * sag * 2 * t * (1 - t) + 16;
      let colour = colours[i % colours.length];
      if (seedSkip === "top" && i === 1) colour = on.has("m-lantern") ? "#ffc93c" : "#e04a3a";
      paperLantern(ctx, x, y, 15, colour);
    }
  };
  stringRow(18, 22, ["#e04a3a", "#ffb347", "#ff7e9d", "#ffd76a"], "top");
  stringRow(86, 16, ["#ffb347", "#ff7e9d", "#7fd1c0", "#e04a3a"], "low");
  if (on.has("m-star")) {
    // paper star lantern
    glow(ctx, 430, 84, 40, "rgba(255,220,120,0.5)");
    ctx.fillStyle = "#ffd76a";
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const r = i % 2 ? 9 : 20;
      const px = 430 + Math.cos(a) * r;
      const py = 84 + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }

  // pennant bunting between stalls
  for (let i = 0; i < 7; i++) {
    const x = 168 + i * 16;
    const y = 112 + Math.sin((i / 6) * Math.PI) * 12;
    let colour = ["#ff7e9d", "#ffd76a", "#7fd1c0"][i % 3];
    if (i === 2 && on.has("m-flag")) colour = "#54a0e8";
    poly(ctx, [[x, y], [x + 13, y], [x + 6.5, y + 17]], colour);
  }

  // three stalls
  stall(ctx, 26, 176, "#c93b4a", "#fff1d6", "#6e3b4e");
  stall(ctx, 222, 180, "#e8862e", "#fff1d6", "#5e4632");
  stall(ctx, 418, 176, on.has("m-awning") ? "#8e4fa3" : "#2e8f86", "#fff1d6", "#3c4a6e");

  // centre sign
  signBoard(ctx, 312, 128, 176, 40, on.has("m-sign") ? "DUMPLINGS" : "NOODLES", "#fff1d6", "#a52f3f", 21);

  // left stall goods: jars + skewers
  const jar = (x, colour) => {
    rbox(ctx, x, 306, 26, 34, 6, colour);
    box(ctx, x + 3, 298, 20, 8, "#8a5a3c");
    ellipse(ctx, x + 13, 318, 8, 5, "rgba(255,255,255,0.35)");
  };
  jar(44, on.has("m-jar") ? "#f08c2e" : "#5fae5a");
  jar(80, "#e04a3a");
  jar(116, "#ffc93c");
  for (let i = 0; i < 4; i++) {
    stroke(ctx, [[156 + i * 12, 344], [156 + i * 12, 306]], "#d9b380", 2.4);
    disc(ctx, 156 + i * 12, 314, 6, "#c96f4a");
    disc(ctx, 156 + i * 12, 328, 6, "#e8a04b");
  }
  if (!on.has("m-cat")) cat(ctx, 122, 292, 0.95, "#1f1c30");

  // centre stall: steaming pot + bowls stack
  ellipse(ctx, 312, 292, 44, 13, "#3c3a4e");
  rbox(ctx, 272, 262, 80, 34, 8, "#565064");
  ellipse(ctx, 312, 262, 40, 10, "#f7d9a0");
  ellipse(ctx, 296, 260, 12, 5, "#fff1d6");
  ellipse(ctx, 326, 263, 14, 5, "#e8b04b");
  if (!on.has("m-steam")) {
    ctx.strokeStyle = "rgba(255,244,220,0.85)";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    for (const dx of [-20, 0, 20]) {
      ctx.beginPath();
      ctx.moveTo(312 + dx, 248);
      ctx.bezierCurveTo(302 + dx, 234, 322 + dx, 226, 312 + dx, 210);
      ctx.stroke();
    }
  }
  for (let i = 0; i < 3; i++) {
    ellipse(ctx, 246, 332 - i * 11, 17, 7, ["#7fd1c0", "#ff7e9d", "#ffd76a"][i]);
  }
  rbox(ctx, 356, 318, 34, 26, 4, "#a52f3f");
  disc(ctx, 373, 312, 9, "#ffb347");

  // right stall: bowls + fruit pyramid + balloons
  const bowl = (x, y, colour) => {
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.arc(x, y, 17, 0, Math.PI);
    ctx.fill();
    ellipse(ctx, x, y, 17, 5, "#fff7ea");
  };
  bowl(452, 318, "#54a0e8");
  bowl(488, 318, on.has("m-bowl") ? "#ff7e9d" : "#54a0e8");
  bowl(470, 344, "#7fd1c0");
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 3 - row; i++) {
      disc(ctx, 528 + i * 22 + row * 11, 338 - row * 19, 11, "#f08c2e");
      disc(ctx, 524 + i * 22 + row * 11, 334 - row * 19, 3.4, "rgba(255,255,255,0.5)");
    }
  }
  stroke(ctx, [[566, 300], [560, 226]], "rgba(255,255,255,0.7)", 1.6);
  ellipse(ctx, 560, 208, 17, 21, "#ff7e9d");
  if (on.has("m-balloon")) {
    stroke(ctx, [[566, 300], [540, 222]], "rgba(255,255,255,0.7)", 1.6);
    ellipse(ctx, 538, 204, 16, 20, "#54a0e8");
  }

  // ground + string lights reflection
  box(ctx, 0, 402, W, 38, "#241f42");
  for (const [x, y, t] of scatter(53, 30, 10, W - 30, 408, 432)) {
    stroke(ctx, [[x, y], [x + 10 + t * 20, y]], "rgba(255,190,110,0.4)", 2.4);
  }
}

// ---- 3 · Mountain Cabin ----------------------------------------------------

function paintCabin(ctx, on) {
  sky(ctx, [[0, "#101c42"], [0.5, "#2c4470"], [0.78, "#6e7fae"], [1, "#a8b8d4"]]);
  starField(ctx, 61, 90, 190);
  if (!on.has("c-star")) {
    glow(ctx, 520, 70, 30, "rgba(255,240,190,0.7)");
    disc(ctx, 520, 70, 4.5, "#fff3c4");
    stroke(ctx, [[520, 52], [520, 88]], "#fff3c4", 2);
    stroke(ctx, [[502, 70], [538, 70]], "#fff3c4", 2);
  }
  crescent(ctx, 84, 64, 19, "#ffeec2");

  // snow peaks
  const peak = (x, w, top, colour) => {
    poly(ctx, [[x, 300], [x + w / 2, top], [x + w, 300]], colour);
    poly(
      ctx,
      [[x + w / 2 - w * 0.16, top + (300 - top) * 0.32], [x + w / 2, top], [x + w / 2 + w * 0.16, top + (300 - top) * 0.32], [x + w / 2 + w * 0.05, top + (300 - top) * 0.24], [x + w / 2 - w * 0.04, top + (300 - top) * 0.3]],
      "#eef4fc",
    );
  };
  peak(-40, 300, 96, "#3d5480");
  peak(150, 340, 66, "#47608e");
  peak(380, 300, 110, "#3d5480");

  // snowy ground
  poly(ctx, [[0, 318], [180, 296], [420, 306], [616, 292], [616, 440], [0, 440]], "#dfeaf6");
  ellipse(ctx, 120, 392, 150, 30, "#cdddf0");
  ellipse(ctx, 520, 398, 140, 28, "#cdddf0");

  // pine forest edges
  pine(ctx, 36, 352, 1.5, "#1c463a", true);
  pine(ctx, 84, 366, 1.15, "#235243", true);
  pine(ctx, 576, 356, 1.45, "#1c463a", true);
  pine(ctx, 532, 372, 1.05, "#235243", true);
  if (on.has("c-pine")) pine(ctx, 168, 330, 0.72, "#2a6b52", true);

  // cabin
  box(ctx, 224, 262, 176, 112, "#7a5238");
  for (let y = 276; y < 372; y += 16) box(ctx, 224, y, 176, 2.5, "rgba(60,38,22,0.55)");
  poly(ctx, [[206, 266], [312, 196], [418, 266]], "#5a3a2c"); // roof
  if (!on.has("c-roofsnow")) {
    poly(ctx, [[238, 240], [312, 196], [352, 222], [312, 234], [276, 226]], "#f2f8fd");
  }
  box(ctx, 356, 196, 24, 44, "#6e4a34"); // chimney
  box(ctx, 352, 190, 32, 9, "#eef4fc");
  // smoke puffs
  disc(ctx, 372, 172, 11, "rgba(240,246,252,0.9)");
  disc(ctx, 384, 150, 15, "rgba(240,246,252,0.75)");
  if (!on.has("c-smoke")) disc(ctx, 402, 124, 19, "rgba(240,246,252,0.55)");
  // icicles along the eave
  for (let i = 0; i < 7; i++) {
    const x = 226 + i * 28;
    if (i === 3 && on.has("c-icicle")) continue;
    const len = i === 3 ? 26 : 13 + (i % 3) * 4;
    poly(ctx, [[x, 264], [x + 8, 264], [x + 4, 264 + len]], "rgba(210,236,252,0.95)");
  }
  // window with warm light + cross frame
  const winLit = !on.has("c-window");
  if (winLit) glow(ctx, 266, 302, 46, "rgba(255,196,90,0.5)");
  rbox(ctx, 244, 282, 44, 42, 4, winLit ? "#ffd76a" : "#33415e");
  box(ctx, 264, 282, 4, 42, "#5a3a2c");
  box(ctx, 244, 300, 44, 4, "#5a3a2c");
  // door + wreath
  rbox(ctx, 322, 292, 38, 82, 5, "#4e6e5a");
  disc(ctx, 352, 336, 3.4, "#ffd76a");
  if (!on.has("c-wreath")) {
    ctx.strokeStyle = "#2a6b52";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(341, 316, 11, 0, Math.PI * 2);
    ctx.stroke();
    disc(ctx, 334, 308, 3, "#e04a3a");
    disc(ctx, 348, 310, 3, "#e04a3a");
    disc(ctx, 341, 327, 3, "#ffd76a");
  }
  // firewood stack
  for (let r = 0; r < 3; r++) {
    for (let i = 0; i < 4 - (r === 2 ? 1 : 0); i++) {
      disc(ctx, 428 + i * 17 + r * 6, 362 - r * 15, 8, "#a8764e");
      disc(ctx, 428 + i * 17 + r * 6, 362 - r * 15, 4, "#d9b380");
    }
  }

  // deer silhouette, left
  if (!on.has("c-deer")) {
    const c = "#3a2f4a";
    ellipse(ctx, 112, 344, 30, 16, c);
    poly(ctx, [[132, 338], [148, 308], [158, 312], [144, 344]], c); // neck
    ellipse(ctx, 156, 306, 13, 8, c, -0.4); // head
    stroke(ctx, [[150, 300], [142, 280]], c, 3.4);
    stroke(ctx, [[146, 288], [134, 282]], c, 2.6);
    stroke(ctx, [[152, 300], [158, 278]], c, 3.4);
    stroke(ctx, [[156, 288], [168, 282]], c, 2.6);
    for (const dx of [-20, -10, 14, 24]) stroke(ctx, [[112 + dx, 356], [112 + dx, 384]], c, 5);
    disc(ctx, 84, 336, 6, "#e8eef8"); // tail
  }

  // snowman, right
  disc(ctx, 492, 366, 27, "#f6fafd");
  disc(ctx, 492, 322, 19, "#f6fafd");
  disc(ctx, 492, 292, 13, "#f6fafd");
  disc(ctx, 487, 289, 2.2, "#232038");
  disc(ctx, 497, 289, 2.2, "#232038");
  poly(ctx, [[492, 293], [508, 297], [492, 299]], "#f08c2e"); // carrot
  const scarf = on.has("c-scarf") ? "#3a7bd5" : "#d63a4a";
  rbox(ctx, 476, 302, 32, 9, 4, scarf);
  rbox(ctx, 498, 308, 10, 26, 4, scarf);
  stroke(ctx, [[472, 330], [446, 312]], "#6e4a34", 4);
  stroke(ctx, [[512, 330], [538, 314]], "#6e4a34", 4);
  disc(ctx, 492, 336, 2.6, "#232038");
  disc(ctx, 492, 350, 2.6, "#232038");

  // frozen pond + duck
  ellipse(ctx, 452, 408, 96, 20, "#b9d4ec");
  ellipse(ctx, 452, 406, 78, 14, "#cfe4f6");
  stroke(ctx, [[400, 404], [438, 410], [470, 402]], "rgba(255,255,255,0.8)", 2);
  if (!on.has("c-duck")) {
    ellipse(ctx, 452, 402, 15, 9, "#f2f6fa");
    disc(ctx, 465, 394, 7, "#2a6b52");
    poly(ctx, [[471, 394], [481, 397], [471, 400]], "#f5b93c");
  }
  // fence + footprints
  for (let i = 0; i < 5; i++) {
    box(ctx, 24 + i * 34, 396, 6, 26, "#8a6248");
  }
  box(ctx, 20, 404, 150, 5, "#a8764e");
  for (const [x, y] of [[300, 402], [322, 412], [346, 404], [368, 414]]) {
    ellipse(ctx, x, y, 6, 3.4, "rgba(150,175,205,0.8)", 0.4);
  }
}

// ---- 4 · Garden Teahouse ---------------------------------------------------

function paintTeahouse(ctx, on) {
  sky(ctx, [[0, "#bfe3e0"], [0.5, "#e8f2d8"], [1, "#fdf3d8"]]);
  disc(ctx, 548, 58, 26, "#fff3c4");
  glow(ctx, 548, 58, 70, "rgba(255,240,180,0.6)");
  cloud(ctx, 300, 58, 0.8, "rgba(255,255,255,0.85)");
  cloud(ctx, 470, 104, 0.6, "rgba(255,255,255,0.7)");

  // far bamboo grove
  for (let i = 0; i < 16; i++) {
    const x = 8 + i * 40 + (i % 3) * 7;
    box(ctx, x, 120 + (i % 4) * 14, 7, 210, i % 2 ? "#7fae7a" : "#93bd84");
    for (let y = 150 + (i % 4) * 14; y < 320; y += 44) box(ctx, x, y, 7, 3, "#5e8a5c");
  }
  poly(ctx, [[0, 330], [616, 310], [616, 440], [0, 440]], "#9cc48e"); // lawn

  // pond
  ellipse(ctx, 300, 404, 272, 42, "#7fc4c9");
  ellipse(ctx, 300, 400, 248, 34, "#97d2d4");
  waves(ctx, 71, 382, 428, "rgba(255,255,255,0.55)");

  // cherry tree, left — trunk, branches, blossom clouds
  ctx.strokeStyle = "#5a4038";
  ctx.lineCap = "round";
  ctx.lineWidth = 15;
  ctx.beginPath();
  ctx.moveTo(96, 356);
  ctx.quadraticCurveTo(104, 268, 84, 196);
  ctx.stroke();
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(90, 238);
  ctx.quadraticCurveTo(52, 196, 30, 160);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(92, 224);
  ctx.quadraticCurveTo(140, 186, 186, 172);
  ctx.stroke();
  const blossom = (x, y, r, c) => {
    disc(ctx, x, y, r, c);
    disc(ctx, x - r * 0.7, y + r * 0.3, r * 0.7, c);
    disc(ctx, x + r * 0.7, y + r * 0.25, r * 0.75, c);
  };
  blossom(56, 138, 34, "#f6b8cc");
  blossom(196, 156, 30, "#f9c9d8");
  blossom(96, 96, 36, "#fbd3e0");
  if (!on.has("g-blossom")) blossom(118, 118, 30, "#f28bb4");
  // falling petals
  for (const [x, y, t] of scatter(73, 26, 20, 280, 150, 350)) {
    ellipse(ctx, x, y, 4.5, 2.8, "rgba(246,168,196,0.9)", t * 3);
  }

  // arched bridge over the pond
  ctx.strokeStyle = "#b5523c";
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.arc(308, 428, 118, Math.PI * 1.18, Math.PI * 1.82);
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(308, 428, 136, Math.PI * 1.2, Math.PI * 1.8);
  ctx.stroke();
  for (let i = 0; i <= 6; i++) {
    const a = Math.PI * (1.22 + i * 0.093);
    stroke(
      ctx,
      [[308 + Math.cos(a) * 118, 428 + Math.sin(a) * 118], [308 + Math.cos(a) * 136, 428 + Math.sin(a) * 136]],
      "#8a3d2c",
      4.4,
    );
  }
  // bridge lantern at the crown
  stroke(ctx, [[308, 316], [308, 302]], "#5a4038", 4);
  paperLantern(ctx, 308, 290, 13, on.has("g-bridge") ? "#ffc93c" : "#e04a3a");

  // teahouse, right
  box(ctx, 404, 238, 176, 118, "#f3e6cf");
  for (let x = 420; x < 580; x += 26) box(ctx, x, 238, 2.5, 118, "rgba(160,125,90,0.5)");
  poly(ctx, [[388, 242], [492, 184], [596, 242]], "#4e5e52"); // roof
  poly(ctx, [[404, 238], [492, 192], [580, 238]], "#5e7263");
  box(ctx, 404, 350, 176, 10, "#8a6248"); // deck
  // sliding door + curtain window
  rbox(ctx, 508, 262, 52, 88, 3, "#e8d9bc");
  box(ctx, 532, 262, 3, 88, "#b39a72");
  rbox(ctx, 424, 256, 56, 62, 3, "#fffaf0");
  box(ctx, 424, 256, 56, 16, on.has("g-curtain") ? "#e87e9d" : "#f6ead2");
  box(ctx, 450, 256, 3, 62, "#b39a72");
  signBoard(ctx, 490, 224, 92, 34, on.has("g-sign") ? "CAFÉ" : "TEA", "#4e5e52", "#fdf3d8", 19);
  // porch table + teapot
  box(ctx, 500, 312, 56, 6, "#8a6248");
  box(ctx, 506, 318, 6, 30, "#6e4a34");
  box(ctx, 544, 318, 6, 30, "#6e4a34");
  const pot = on.has("g-teapot") ? "#c93b4a" : "#2e8f86";
  ellipse(ctx, 528, 302, 17, 12, pot);
  poly(ctx, [[512, 300], [498, 292], [514, 292]], pot); // spout
  ctx.strokeStyle = pot;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(546, 300, 8, -1.2, 1.2);
  ctx.stroke();
  disc(ctx, 528, 290, 4, "#33415e");
  ellipse(ctx, 506, 310, 7, 4, "#fffaf0"); // cup

  // stone lantern, left of pond
  const lit = !on.has("g-lantern");
  box(ctx, 142, 344, 16, 34, "#8d949c");
  box(ctx, 132, 374, 36, 8, "#7a8189");
  if (lit) glow(ctx, 150, 326, 40, "rgba(255,200,90,0.55)");
  rbox(ctx, 136, 312, 28, 28, 3, lit ? "#ffd76a" : "#6e757d");
  poly(ctx, [[128, 314], [172, 314], [150, 294]], "#7a8189");
  disc(ctx, 150, 290, 5, "#8d949c");

  // koi under the surface
  const koi = (x, y, colour, flip = 1) => {
    ellipse(ctx, x, y, 24, 9, colour, 0.15 * flip);
    poly(ctx, [[x - 22 * flip, y], [x - 36 * flip, y - 10], [x - 36 * flip, y + 10]], colour);
    disc(ctx, x + 8 * flip, y - 2, 5, "rgba(255,255,255,0.65)");
    disc(ctx, x + 17 * flip, y + 1, 2.2, "#232038");
  };
  koi(248, 394, on.has("g-koi") ? "#f6f0e6" : "#f07f3c");
  koi(150, 416, "#e8e2d4", -1);
  koi(452, 384, "#f5b93c", -1);

  // lily pads, bloom and frog
  ellipse(ctx, 362, 414, 30, 10, "#4e9e62");
  ellipse(ctx, 424, 404, 26, 9, "#57aa6b");
  ellipse(ctx, 96, 404, 24, 8, "#4e9e62");
  const bloom = on.has("g-lily") ? "#ffd76a" : "#ff9ec4";
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    ellipse(ctx, 424 + Math.cos(a) * 7, 396 + Math.sin(a) * 4, 7, 4.4, bloom, a);
  }
  disc(ctx, 424, 396, 4, "#fff3c4");
  if (!on.has("g-frog")) {
    ellipse(ctx, 362, 404, 13, 9, "#3f9e5f");
    disc(ctx, 355, 395, 5, "#3f9e5f");
    disc(ctx, 369, 395, 5, "#3f9e5f");
    disc(ctx, 355, 394, 2.2, "#232038");
    disc(ctx, 369, 394, 2.2, "#232038");
    ellipse(ctx, 362, 407, 7, 4.4, "#cfe8c9");
  }
  if (on.has("g-dragonfly")) {
    ellipse(ctx, 302, 176, 16, 3.6, "#2e8f86", -0.35);
    ellipse(ctx, 296, 166, 15, 4.6, "rgba(190,230,240,0.8)", -0.7);
    ellipse(ctx, 308, 164, 15, 4.6, "rgba(190,230,240,0.8)", 0.25);
    disc(ctx, 316, 171, 4.4, "#1f6e66");
  }
  // stepping stones
  for (const [x, y] of [[210, 362], [252, 352], [356, 356], [398, 366]]) {
    ellipse(ctx, x, y, 20, 7, "#a9b2ac");
  }
}

// ---- 5 · The Observatory ---------------------------------------------------

function paintObservatory(ctx, on) {
  sky(ctx, [[0, "#0a1030"], [0.55, "#1c2a5e"], [1, "#3a4478"]]);
  starField(ctx, 83, 130, 300);
  // milky way band
  for (const [x, y, t] of scatter(89, 90, 0, W, 0, 240)) {
    const bandY = 40 + x * 0.32;
    if (Math.abs(y - bandY) < 34) disc(ctx, x, y, 1 + t * 1.6, "rgba(220,228,255,0.55)");
  }
  crescent(ctx, 96, 210, 14, "#ffeec2");

  // ringed planet, top right
  glow(ctx, 512, 84, 64, "rgba(255,190,140,0.35)");
  if (!on.has("o-ring")) {
    ctx.strokeStyle = "#e8c9a0";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.ellipse(512, 84, 52, 15, -0.28, 0, Math.PI * 2);
    ctx.stroke();
  }
  disc(ctx, 512, 84, 27, "#e8a06e");
  ctx.save();
  ctx.beginPath();
  ctx.arc(512, 84, 27, 0, Math.PI * 2);
  ctx.clip();
  box(ctx, 485, 72, 54, 8, "#d98a5a");
  box(ctx, 485, 90, 54, 7, "#f2bc8e");
  ctx.restore();
  if (!on.has("o-star")) {
    glow(ctx, 424, 148, 26, "rgba(255,240,190,0.7)");
    disc(ctx, 424, 148, 4, "#fff3c4");
    stroke(ctx, [[424, 132], [424, 164]], "#fff3c4", 2);
    stroke(ctx, [[408, 148], [440, 148]], "#fff3c4", 2);
  }
  if (on.has("o-comet")) {
    const g = ctx.createLinearGradient(96, 44, 168, 96);
    g.addColorStop(0, "rgba(160,220,255,0)");
    g.addColorStop(1, "rgba(190,240,255,0.95)");
    ctx.strokeStyle = g;
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(92, 40);
    ctx.lineTo(158, 88);
    ctx.stroke();
    glow(ctx, 162, 92, 30, "rgba(170,225,255,0.8)");
    disc(ctx, 162, 92, 7, "#eaf7ff");
  }

  // hills
  poly(ctx, [[0, 356], [140, 312], [320, 344], [470, 316], [616, 348], [616, 440], [0, 440]], "#232c52");
  poly(ctx, [[0, 392], [200, 362], [430, 380], [616, 366], [616, 440], [0, 440]], "#1a2145");
  pine(ctx, 44, 392, 1.25, "#141c3c");
  pine(ctx, 584, 396, 1.3, "#141c3c");
  pine(ctx, 540, 380, 0.9, "#1a2450");

  // owl on a branch, left
  stroke(ctx, [[30, 318], [128, 300]], "#3a2f4a", 7);
  if (!on.has("o-owl")) {
    ellipse(ctx, 84, 282, 17, 22, "#8a6248");
    ellipse(ctx, 84, 290, 11, 14, "#d9b380");
    disc(ctx, 77, 270, 8.5, "#f3e6cf");
    disc(ctx, 91, 270, 8.5, "#f3e6cf");
    disc(ctx, 77, 270, 3.6, "#232038");
    disc(ctx, 91, 270, 3.6, "#232038");
    poly(ctx, [[80, 277], [88, 277], [84, 283]], "#f5b93c");
    poly(ctx, [[70, 256], [76, 246], [80, 258]], "#8a6248");
    poly(ctx, [[88, 258], [94, 246], [98, 256]], "#8a6248");
  }

  // observatory building + dome
  box(ctx, 176, 300, 208, 96, "#4a5480");
  for (let x = 192; x < 384; x += 30) box(ctx, x, 300, 2.5, 96, "rgba(20,26,54,0.5)");
  box(ctx, 168, 292, 224, 12, "#39436e");
  const dome = ctx.createLinearGradient(180, 130, 380, 300);
  dome.addColorStop(0, "#aebadd");
  dome.addColorStop(0.55, "#7e8cba");
  dome.addColorStop(1, "#55639a");
  ctx.fillStyle = dome;
  ctx.beginPath();
  ctx.arc(280, 296, 104, Math.PI, 0);
  ctx.fill();
  ctx.strokeStyle = "rgba(30,38,74,0.55)";
  ctx.lineWidth = 2.4;
  for (const f of [-0.66, -0.33, 0.33, 0.66]) {
    ctx.beginPath();
    ctx.ellipse(280, 296, Math.abs(f) * 104, 104, 0, Math.PI, Math.PI * 2);
    ctx.stroke();
  }
  // open slit + telescope
  poly(ctx, [[292, 196], [330, 214], [306, 296], [272, 296]], "#141c3c");
  const tube = on.has("o-scope") ? "#cfd8e6" : "#c9963c";
  ctx.save();
  ctx.translate(306, 232);
  ctx.rotate(0.62);
  rbox(ctx, -13, -86, 26, 96, 8, tube);
  rbox(ctx, -16, -96, 32, 16, 5, "#39436e");
  rbox(ctx, -9, 8, 18, 20, 4, "#39436e");
  ctx.restore();
  disc(ctx, 306, 238, 9, "#39436e");
  // beacon on the dome crown
  stroke(ctx, [[280, 192], [280, 172]], "#39436e", 4);
  const beacon = on.has("o-antenna") ? "#54e08a" : "#ff5a5a";
  glow(ctx, 280, 166, 26, on.has("o-antenna") ? "rgba(84,224,138,0.55)" : "rgba(255,90,90,0.55)");
  disc(ctx, 280, 166, 6.5, beacon);
  // windows + door
  const win = (x, lit) => {
    if (lit) glow(ctx, x + 11, 332, 30, "rgba(255,200,90,0.45)");
    rbox(ctx, x, 318, 22, 28, 9, lit ? "#ffd76a" : "#232c52");
  };
  win(209, !on.has("o-window"));
  win(330, true);
  rbox(ctx, 264, 332, 36, 64, 14, on.has("o-door") ? "#7b4fa6" : "#2e8f86");
  disc(ctx, 292, 366, 3.2, "#ffd76a");
  signBoard(ctx, 280, 312, 118, 22, "OBSERVATORY", "#232c52", "#ffe9b0", 12.5);

  // little rocket on its pad, right
  poly(ctx, [[486, 356], [502, 268], [518, 356]], "#eef2f8");
  poly(ctx, [[494, 288], [502, 268], [510, 288]], "#c93b4a");
  disc(ctx, 502, 306, 9, "#7fd1e8");
  disc(ctx, 502, 306, 5.5, "#2c5e8a");
  box(ctx, 489, 322, 26, 9, on.has("o-rocket") ? "#3a7bd5" : "#c93b4a");
  poly(ctx, [[488, 330], [468, 364], [490, 358]], "#c93b4a");
  poly(ctx, [[516, 330], [536, 364], [514, 358]], "#c93b4a");
  ellipse(ctx, 502, 372, 44, 8, "#2c3560");
  for (const dx of [-30, 0, 30]) disc(ctx, 502 + dx, 368, 3.4, "#ffd76a");

  // path + lamp
  poly(ctx, [[272, 440], [292, 440], [288, 396], [276, 396]], "#2c3560");
  stroke(ctx, [[392, 424], [392, 384]], "#39436e", 4.4);
  const lampLit = !on.has("o-lamp");
  if (lampLit) glow(ctx, 392, 376, 36, "rgba(255,200,90,0.55)");
  disc(ctx, 392, 376, 9, lampLit ? "#ffd76a" : "#4a5480");
  poly(ctx, [[380, 372], [404, 372], [392, 358]], "#39436e");
}

// ---- 6 · Bakery Street -----------------------------------------------------

function paintBakery(ctx, on) {
  sky(ctx, [[0, "#8ec9e8"], [0.55, "#c4e4f2"], [1, "#fdf0d0"]]);
  disc(ctx, 70, 56, 27, "#fff3c4");
  glow(ctx, 70, 56, 76, "rgba(255,240,180,0.65)");
  cloud(ctx, 250, 52, 0.85, "rgba(255,255,255,0.92)");
  cloud(ctx, 500, 74, 0.7, "rgba(255,255,255,0.85)");
  gull(ctx, 392, 96, 0.85, "#5e7a96");
  gull(ctx, 448, 122, 0.7, "#5e7a96");

  // left café building + chimney
  box(ctx, 16, 150, 168, 252, "#e8b48e");
  poly(ctx, [[6, 152], [100, 104], [194, 152]], "#a5523c");
  box(ctx, 80, 78, 24, 40, "#b5765a");
  if (!on.has("b-smoke")) {
    disc(ctx, 92, 66, 10, "rgba(255,255,255,0.9)");
    disc(ctx, 104, 48, 14, "rgba(255,255,255,0.75)");
    disc(ctx, 122, 30, 17, "rgba(255,255,255,0.55)");
  }
  for (const [x, y] of [[40, 184], [104, 184]]) {
    rbox(ctx, x, y, 44, 52, 4, "#fdf6e3");
    box(ctx, x + 4, y + 4, 36, 44, "#a8d4e6");
    box(ctx, x + 20, y + 4, 3, 44, "#fdf6e3");
    box(ctx, x - 2, y + 52, 48, 8, "#7fae7a");
    for (let i = 0; i < 4; i++) disc(ctx, x + 6 + i * 12, y + 50, 5, ["#ff7e9d", "#ffd76a", "#e04a3a", "#ff9ec4"][i]);
  }
  signBoard(ctx, 100, 272, 104, 30, "CAFÉ LUNE", "#5e4632", "#fdf3d8", 15);
  rbox(ctx, 34, 306, 62, 72, 4, "#fdf6e3");
  box(ctx, 38, 310, 54, 64, "#bfe0ea");
  rbox(ctx, 118, 306, 44, 96, 4, "#7a5238");

  // centre bakery
  box(ctx, 200, 132, 224, 270, "#fdf0d8");
  poly(ctx, [[188, 136], [312, 82], [436, 136]], "#c96f4a");
  disc(ctx, 312, 116, 15, "#fdf6e3");
  disc(ctx, 312, 116, 10, "#a8d4e6");
  signBoard(ctx, 312, 158, 196, 40, "BAKERY", "#a52f3f", "#fff7ea", 26);
  signBoard(ctx, 312, 150 + 42, 108, 26, on.has("b-sign") ? "SWEET" : "FRESH", "#fff7ea", "#a52f3f", 15);
  // striped awning
  const awnA = on.has("b-awning") ? "#2e8f86" : "#c93b4a";
  for (let i = 0; i < 7; i++) {
    const x = 206 + i * 30;
    poly(ctx, [[x, 248], [x + 30, 248], [x + 25, 216], [x + 5, 216]], i % 2 ? "#f2d8b8" : awnA);
    ctx.fillStyle = i % 2 ? "#f2d8b8" : awnA;
    ctx.beginPath();
    ctx.ellipse(x + 15, 248, 15, 8, 0, 0, Math.PI);
    ctx.fill();
  }
  // display window with bread + cake
  rbox(ctx, 216, 268, 150, 96, 5, "#8a6248");
  box(ctx, 222, 274, 138, 84, "#ffe9c4");
  box(ctx, 222, 330, 138, 5, "#c99a68");
  const croissant = (x, y) => {
    ellipse(ctx, x, y, 17, 10, "#e8a04b");
    ellipse(ctx, x - 12, y + 3, 8, 6, "#d98a3c", 0.5);
    ellipse(ctx, x + 12, y + 3, 8, 6, "#d98a3c", -0.5);
    stroke(ctx, [[x - 6, y - 7], [x - 4, y + 6]], "#b5762e", 2.4);
    stroke(ctx, [[x + 5, y - 7], [x + 6, y + 6]], "#b5762e", 2.4);
  };
  croissant(250, 318);
  if (!on.has("b-croissant")) croissant(296, 318);
  // cake on a stand
  const cake = on.has("b-cake") ? "#9fe0c0" : "#ff9ec4";
  rbox(ctx, 318, 308, 44, 20, 4, cake);
  rbox(ctx, 326, 292, 28, 18, 4, cake);
  box(ctx, 318, 318, 44, 4, "#fff7ea");
  for (let i = 0; i < 4; i++) disc(ctx, 324 + i * 11, 309, 3.4, "#fff7ea");
  disc(ctx, 340, 287, 5.5, "#c93b4a");
  stroke(ctx, [[340, 282], [345, 276]], "#3f9e5f", 2.2);
  stroke(ctx, [[340, 328], [340, 340]], "#8a6248", 4);
  ellipse(ctx, 340, 342, 20, 4, "#c99a68");
  // loaves on lower shelf
  for (let i = 0; i < 3; i++) {
    ellipse(ctx, 248 + i * 44, 348, 18, 9, "#d98a3c");
    stroke(ctx, [[240 + i * 44, 344], [248 + i * 44, 340]], "#a86428", 2.2);
  }
  // bakery door + wreath
  rbox(ctx, 380, 272, 40, 130, 5, "#2e6f73");
  rbox(ctx, 388, 284, 24, 44, 3, "#bfe0ea");
  disc(ctx, 388, 346, 3.4, "#ffd76a");
  if (!on.has("b-wreath")) {
    ctx.strokeStyle = "#3f9e5f";
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.arc(400, 306, 11, 0, Math.PI * 2);
    ctx.stroke();
    disc(ctx, 392, 298, 3, "#e04a3a");
    disc(ctx, 408, 300, 3, "#ffd76a");
    disc(ctx, 400, 317, 3, "#e04a3a");
  }

  // right bookshop
  box(ctx, 440, 162, 162, 240, "#a8c4b8");
  poly(ctx, [[430, 164], [521, 118], [612, 164]], "#4e6e5a");
  signBoard(ctx, 521, 196, 128, 30, "BOOKS", "#33503f", "#fdf3d8", 17);
  rbox(ctx, 458, 240, 86, 88, 4, "#fdf6e3");
  box(ctx, 464, 246, 74, 76, "#cfe4da");
  for (let i = 0; i < 6; i++) {
    box(ctx, 470 + i * 11, 268 + (i % 3) * 4, 8, 44 - (i % 3) * 4, ["#c93b4a", "#3a7bd5", "#f5b93c", "#7b4fa6", "#2e8f86", "#e8862e"][i]);
  }
  rbox(ctx, 556, 240, 38, 162, 4, "#5e4632");

  // pavement
  box(ctx, 0, 402, W, 38, "#cbb49a");
  for (let x = 0; x < W; x += 64) box(ctx, x, 402, 3, 38, "rgba(120,95,70,0.45)");
  box(ctx, 0, 402, W, 5, "#a89074");

  // bicycle with flower basket, left foreground
  const wheel = (x) => {
    ctx.strokeStyle = "#33415e";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x, 392, 24, 0, Math.PI * 2);
    ctx.stroke();
    disc(ctx, x, 392, 4, "#33415e");
  };
  wheel(76);
  wheel(150);
  stroke(ctx, [[76, 392], [108, 356], [150, 392], [96, 392], [118, 352]], "#c93b4a", 5);
  stroke(ctx, [[108, 356], [104, 344]], "#33415e", 4.4);
  stroke(ctx, [[96, 344], [114, 344]], "#33415e", 4.4); // saddle
  stroke(ctx, [[118, 352], [132, 338]], "#33415e", 4.4);
  stroke(ctx, [[124, 334], [140, 340]], "#33415e", 4.4); // bars
  rbox(ctx, 128, 344, 30, 22, 4, "#b07a4a"); // basket
  if (!on.has("b-flowers")) {
    for (const [dx, c] of [[-8, "#ff7e9d"], [0, "#ffd76a"], [8, "#e04a3a"], [14, "#ff9ec4"]]) {
      disc(ctx, 143 + dx, 340 - Math.abs(dx) * 0.3, 6.5, c);
    }
    ellipse(ctx, 136, 348, 8, 4, "#57aa6b", -0.5);
    ellipse(ctx, 152, 348, 8, 4, "#57aa6b", 0.5);
  }

  // lamppost + optional balloon, right
  stroke(ctx, [[552, 402], [552, 262]], "#33415e", 5.4);
  const lampLit = on.has("b-lamp");
  if (lampLit) glow(ctx, 552, 248, 44, "rgba(255,210,100,0.65)");
  disc(ctx, 552, 248, 12, lampLit ? "#ffd76a" : "#e8eef4");
  poly(ctx, [[536, 242], [568, 242], [552, 224]], "#33415e");
  if (on.has("b-balloon")) {
    stroke(ctx, [[552, 330], [524, 232]], "rgba(60,60,80,0.6)", 1.6);
    ellipse(ctx, 522, 212, 17, 21, "#e04a3a");
    ellipse(ctx, 516, 204, 5, 8, "rgba(255,255,255,0.55)", -0.4);
  }

  // pigeons pecking
  const pigeon = (x, y, flip = 1) => {
    ellipse(ctx, x, y, 14, 9, "#8d99b0", -0.25 * flip);
    disc(ctx, x + 13 * flip, y - 8, 6, "#5e7a96");
    poly(ctx, [[x + 18 * flip, y - 8], [x + 25 * flip, y - 5], [x + 18 * flip, y - 4]], "#f5b93c");
    poly(ctx, [[x - 12 * flip, y - 2], [x - 26 * flip, y - 8], [x - 24 * flip, y + 3]], "#6e7f9c");
    stroke(ctx, [[x, y + 8], [x, y + 14]], "#e8862e", 2.4);
  };
  pigeon(452, 404);
  if (!on.has("b-pigeon")) pigeon(492, 410, -1);
  pigeon(268, 416, -1);
  for (const [x, y] of scatter(97, 14, 420, 540, 416, 432)) disc(ctx, x, y, 2, "#e8d9bc");
}

// ---- 7 · Aquarium Hall -----------------------------------------------------

function paintAquarium(ctx, on) {
  sky(ctx, [[0, "#0d3a63"], [0.55, "#14608f"], [1, "#1d86a8"]]);
  // god rays
  for (let i = 0; i < 5; i++) {
    poly(
      ctx,
      [[60 + i * 120, 0], [110 + i * 120, 0], [70 + i * 120, 440], [0 + i * 120, 440]],
      "rgba(190,235,255,0.07)",
    );
  }
  for (const [x, y, t] of scatter(101, 60, 10, W - 10, 16, 360)) {
    disc(ctx, x, y, 1 + t * 2.2, "rgba(220,245,255,0.5)");
  }

  // shark silhouette in the blue distance
  if (!on.has("a-shark")) {
    const c = "rgba(16,52,86,0.75)";
    ellipse(ctx, 138, 108, 58, 17, c, -0.06);
    poly(ctx, [[86, 104], [56, 82], [62, 112], [54, 132]], c); // tail
    poly(ctx, [[130, 94], [146, 70], [156, 96]], c); // dorsal
    poly(ctx, [[150, 120], [166, 140], [178, 118]], c); // pectoral
    disc(ctx, 182, 104, 3, "rgba(220,245,255,0.8)");
  }

  // sandy floor
  poly(ctx, [[0, 392], [160, 378], [360, 390], [616, 380], [616, 440], [0, 440]], "#e6d3a3");
  for (const [x, y, t] of scatter(103, 40, 8, W - 16, 396, 432)) {
    ellipse(ctx, x, y, 3 + t * 6, 2 + t * 2.4, "rgba(190,160,105,0.6)");
  }

  // seaweed forest, left (one tall frond is the resize trick)
  const frond = (x, h, colour) => {
    ctx.strokeStyle = colour;
    ctx.lineWidth = 9;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x, 402);
    ctx.bezierCurveTo(x - 14, 402 - h * 0.4, x + 14, 402 - h * 0.7, x - 4, 402 - h);
    ctx.stroke();
  };
  frond(34, 108, "#2a7a5c");
  frond(66, on.has("a-seaweed") ? 168 : 112, "#35956e");
  frond(98, 88, "#2a7a5c");
  frond(574, 118, "#2a7a5c");
  frond(602, 92, "#35956e");

  // coral gardens
  const coral = (x, y, colour, s = 1) => {
    ctx.strokeStyle = colour;
    ctx.lineWidth = 8 * s;
    ctx.lineCap = "round";
    const branch = (bx, by, len, ang, wdt) => {
      if (len < 9) return;
      const ex = bx + Math.cos(ang) * len;
      const ey = by + Math.sin(ang) * len;
      ctx.lineWidth = wdt;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(ex, ey);
      ctx.stroke();
      disc(ctx, ex, ey, wdt * 0.62, colour);
      branch(ex, ey, len * 0.72, ang - 0.5, wdt * 0.78);
      branch(ex, ey, len * 0.72, ang + 0.45, wdt * 0.78);
    };
    branch(x, y, 34 * s, -Math.PI / 2, 8 * s);
  };
  coral(140, 402, "#ff8a7a");
  coral(520, 404, "#ff7e9d", 1.15);
  if (on.has("a-coral")) coral(92, 404, "#ffb347", 0.9);
  ellipse(ctx, 196, 398, 26, 13, "#b48ce0"); // anemone mound
  for (let i = 0; i < 9; i++) {
    stroke(ctx, [[178 + i * 5, 392], [174 + i * 6, 376 - (i % 3) * 5]], "#c9a6ec", 3.4);
  }

  // turtle, centre top
  const shell = on.has("a-turtle") ? "#a8763c" : "#3f8a62";
  ellipse(ctx, 330, 150, 52, 34, shell, -0.08);
  ellipse(ctx, 330, 146, 40, 25, on.has("a-turtle") ? "#c9963c" : "#57aa7d", -0.08);
  for (const [dx, dy] of [[-22, -8], [0, -14], [22, -8], [-12, 8], [14, 8]]) {
    poly(
      ctx,
      [[330 + dx, 146 + dy - 9], [339 + dx, 146 + dy], [330 + dx, 146 + dy + 9], [321 + dx, 146 + dy]],
      "rgba(30,70,50,0.45)",
    );
  }
  disc(ctx, 392, 140, 14, "#7fbf96"); // head
  disc(ctx, 398, 136, 3, "#12303e");
  ellipse(ctx, 296, 182, 20, 9, "#7fbf96", 0.6); // flippers
  ellipse(ctx, 366, 180, 20, 9, "#7fbf96", -0.5);
  ellipse(ctx, 292, 122, 17, 8, "#6aab84", -0.6);

  // fish school with a lead fish
  const fish = (x, y, colour, s = 1, flip = 1) => {
    ellipse(ctx, x, y, 19 * s, 10 * s, colour);
    poly(ctx, [[x - 17 * s * flip, y], [x - 30 * s * flip, y - 10 * s], [x - 30 * s * flip, y + 10 * s]], colour);
    disc(ctx, x + 10 * s * flip, y - 2 * s, 2.6 * s, "#12303e");
    ctx.strokeStyle = "rgba(255,255,255,0.55)";
    ctx.lineWidth = 2.4 * s;
    ctx.beginPath();
    ctx.arc(x + 2 * s * flip, y, 8 * s, -1.1, 1.1);
    ctx.stroke();
  };
  fish(210, 210, on.has("a-fish") ? "#3a9bd5" : "#f58a3c", 1.15);
  fish(158, 238, "#f5b93c", 0.9);
  fish(262, 244, "#ff7e9d", 0.95);
  fish(196, 278, "#7fd1c0", 0.8);
  fish(300, 292, "#f58a3c", 0.75, -1);
  fish(120, 300, "#ffd76a", 0.7);
  fish(452, 316, "#7fd1c0", 0.85, -1);

  // jellyfish, right
  const jelly = on.has("a-jelly") ? "#a06ee0" : "#ff8ab8";
  glow(ctx, 512, 140, 54, on.has("a-jelly") ? "rgba(160,110,224,0.4)" : "rgba(255,138,184,0.4)");
  ctx.fillStyle = jelly;
  ctx.beginPath();
  ctx.arc(512, 148, 30, Math.PI, 0);
  ctx.quadraticCurveTo(512, 162, 482, 148);
  ctx.fill();
  ellipse(ctx, 512, 132, 17, 12, "rgba(255,255,255,0.4)");
  ctx.strokeStyle = jelly;
  ctx.lineWidth = 3.4;
  ctx.lineCap = "round";
  for (let i = 0; i < 6; i++) {
    const x = 490 + i * 9;
    ctx.beginPath();
    ctx.moveTo(x, 152);
    ctx.bezierCurveTo(x - 7, 178, x + 7, 196, x - 3, 224 + (i % 3) * 10);
    ctx.stroke();
  }
  // small jelly companion
  ctx.fillStyle = "rgba(160,220,240,0.85)";
  ctx.beginPath();
  ctx.arc(428, 108, 16, Math.PI, 0);
  ctx.fill();
  ctx.strokeStyle = "rgba(160,220,240,0.85)";
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 4; i++) {
    const x = 418 + i * 7;
    ctx.beginPath();
    ctx.moveTo(x, 110);
    ctx.quadraticCurveTo(x - 5, 128, x, 146);
    ctx.stroke();
  }

  // bubble column from a treasure chest
  rbox(ctx, 398, 368, 48, 30, 5, "#7a5238");
  ctx.fillStyle = "#8a6248";
  ctx.beginPath();
  ctx.arc(422, 368, 24, Math.PI, 0);
  ctx.fill();
  box(ctx, 416, 356, 12, 16, "#ffd76a");
  if (!on.has("a-bubbles")) {
    for (let i = 0; i < 7; i++) {
      const y = 338 - i * 26;
      const x = 422 + Math.sin(i * 1.7) * 9;
      ctx.strokeStyle = "rgba(230,250,255,0.9)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, 4.5 + (i % 3) * 2.4, 0, Math.PI * 2);
      ctx.stroke();
      disc(ctx, x - 2, y - 2, 1.6, "rgba(255,255,255,0.9)");
    }
  }

  // starfish + clam with pearl
  if (!on.has("a-starfish")) {
    ctx.fillStyle = "#f58a3c";
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const r = i % 2 ? 9 : 21;
      const px = 182 + Math.cos(a) * r;
      const py = 402 + Math.sin(a) * r * 0.72;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    disc(ctx, 182, 402, 3.4, "#ffd76a");
  }
  ellipse(ctx, 452, 410, 26, 12, "#c9a6d8");
  ctx.fillStyle = "#e2c9ee";
  ctx.beginPath();
  ctx.ellipse(452, 402, 26, 13, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  if (!on.has("a-pearl")) {
    glow(ctx, 452, 400, 24, "rgba(255,240,220,0.7)");
    disc(ctx, 452, 400, 8, "#fff6ea");
    disc(ctx, 449, 397, 2.6, "#ffffff");
  }
  // plaque on the glass
  signBoard(ctx, 308, 418, 168, 30, on.has("a-sign") ? "DEEP HALL" : "REEF HALL", "#0d3a63", "#bfe8f5", 16);
  // glass frame corners
  ctx.strokeStyle = "rgba(190,235,255,0.5)";
  ctx.lineWidth = 5;
  ctx.strokeRect(3, 3, W - 6, H - 6);
}

// ---- 8 · Night Train Station -----------------------------------------------

function paintTrain(ctx, on) {
  sky(ctx, [[0, "#101636"], [0.6, "#26305e"], [1, "#4a4478"]]);
  starField(ctx, 107, 80, 180);
  if (!on.has("t-moon")) crescent(ctx, 68, 58, 18, "#ffeec2");
  // distant rooftops + water tower
  poly(ctx, [[0, 210], [80, 176], [170, 210], [260, 182], [360, 210], [616, 196], [616, 240], [0, 240]], "#1a2145");
  box(ctx, 330, 128, 44, 34, "#232c52");
  poly(ctx, [[326, 130], [352, 108], [378, 130]], "#1a2145");
  stroke(ctx, [[338, 162], [332, 210]], "#1a2145", 5);
  stroke(ctx, [[366, 162], [372, 210]], "#1a2145", 5);

  // steam locomotive + carriage
  if (!on.has("t-steam")) {
    disc(ctx, 92, 168, 17, "rgba(240,246,252,0.9)");
    disc(ctx, 72, 140, 22, "rgba(240,246,252,0.7)");
    disc(ctx, 46, 112, 26, "rgba(240,246,252,0.5)");
  }
  disc(ctx, 118, 196, 13, "rgba(240,246,252,0.75)");
  // boiler + cab
  rbox(ctx, 44, 232, 150, 62, 26, "#2e4a5e");
  box(ctx, 84, 198, 20, 40, "#22384a"); // chimney
  poly(ctx, [[78, 200], [110, 200], [102, 186], [86, 186]], "#22384a");
  disc(ctx, 140, 224, 13, "#c9963c"); // dome
  rbox(ctx, 188, 206, 74, 96, 6, "#35566e"); // cab
  poly(ctx, [[180, 210], [225, 188], [270, 210]], "#22384a");
  rbox(ctx, 204, 222, 40, 38, 4, "#ffd76a");
  disc(ctx, 224, 244, 10, "#8a5a3c"); // driver silhouette head
  ellipse(ctx, 224, 262, 13, 9, "#5e4632");
  disc(ctx, 58, 262, 10, "#ffd76a"); // headlamp
  glow(ctx, 58, 262, 40, "rgba(255,214,120,0.55)");
  // carriage
  rbox(ctx, 272, 220, 150, 82, 8, "#6e3b4e");
  box(ctx, 272, 210, 150, 14, "#4e2a38");
  for (let i = 0; i < 3; i++) {
    const x = 286 + i * 46;
    rbox(ctx, x, 238, 34, 40, 5, "#ffd76a");
    if (i === 0 && on.has("t-passenger")) {
      disc(ctx, x + 17, 256, 8, "#5e4632");
      ellipse(ctx, x + 17, 274, 11, 8, "#33503f");
    }
    if (i === 2) {
      disc(ctx, x + 17, 256, 8, "#8a5a3c");
      ellipse(ctx, x + 17, 274, 11, 8, "#7b4fa6");
    }
  }
  // gold stripe along the whole train
  box(ctx, 44, 292, 378, 8, on.has("t-stripe") ? "#cfd8e6" : "#e8b04b");
  box(ctx, 36, 302, 394, 12, "#22384a");
  // wheels
  const wheel = (x, r) => {
    disc(ctx, x, 330, r, "#1a2145");
    disc(ctx, x, 330, r * 0.55, "#8d99b0");
    disc(ctx, x, 330, 4, "#ffd76a");
  };
  wheel(76, 17);
  wheel(140, 24);
  wheel(212, 24);
  wheel(306, 19);
  wheel(384, 19);
  stroke(ctx, [[140, 330], [212, 330]], "#c9d4e6", 4.4);

  // platform lamp in front of the train, left
  stroke(ctx, [[128, 362], [128, 182]], "#2c3560", 5.4);
  stroke(ctx, [[128, 182], [152, 182]], "#2c3560", 4.4);
  const lampLit = !on.has("t-lamp");
  if (lampLit) glow(ctx, 156, 196, 52, "rgba(255,200,90,0.55)");
  disc(ctx, 156, 196, 11, lampLit ? "#ffd76a" : "#4a5480");
  poly(ctx, [[142, 190], [170, 190], [156, 174]], "#2c3560");

  // tracks + platform
  box(ctx, 0, 352, W, 10, "#3a3358");
  for (let x = 4; x < W; x += 30) box(ctx, x, 350, 16, 5, "#5e4a38");
  box(ctx, 0, 362, W, 78, "#4a4470");
  box(ctx, 0, 362, W, 6, "#ffd76a");
  for (let x = 0; x < W; x += 72) box(ctx, x, 368, 3, 72, "rgba(26,22,52,0.5)");

  // signal post
  stroke(ctx, [[422, 362], [422, 262]], "#2c3560", 5);
  rbox(ctx, 408, 252, 28, 52, 7, "#1a2145");
  const go = on.has("t-signal");
  disc(ctx, 422, 266, 8, go ? "#5e2a2a" : "#ff5a5a");
  if (!go) glow(ctx, 422, 266, 24, "rgba(255,90,90,0.55)");
  disc(ctx, 422, 290, 8, go ? "#54e08a" : "#24503a");
  if (go) glow(ctx, 422, 290, 24, "rgba(84,224,138,0.55)");

  // station building, right
  box(ctx, 448, 196, 154, 166, "#5e4a5e");
  poly(ctx, [[438, 198], [525, 148], [612, 198]], "#3c2f42");
  signBoard(ctx, 525, 208, 142, 32, on.has("t-sign") ? "MOON LINE" : "NIGHT LINE", "#232c52", "#ffe9b0", 16.5);
  // clock under the gable
  disc(ctx, 525, 150, 25, "#fdf6e3");
  ctx.strokeStyle = "#33415e";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(525, 150, 25, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    disc(ctx, 525 + Math.cos(a) * 19, 150 + Math.sin(a) * 19, 1.8, "#33415e");
  }
  const hourA = on.has("t-clock") ? -0.5 : -2.2; // 11:55 vs ~1:55
  stroke(ctx, [[525, 150], [525 + Math.cos(hourA) * 13, 150 + Math.sin(hourA) * 13]], "#232038", 4.4);
  stroke(ctx, [[525, 150], [525 + Math.cos(-1.35) * 18, 150 + Math.sin(-1.35) * 18]], "#232038", 3.2);
  disc(ctx, 525, 150, 3.2, "#c93b4a");
  // arched windows + door
  for (const x of [466, 552]) {
    rbox(ctx, x, 244, 34, 58, 15, "#ffd76a");
    box(ctx, x + 15, 244, 3.4, 58, "#5e4a5e");
  }
  rbox(ctx, 508, 262, 36, 100, 15, "#33503f");
  disc(ctx, 536, 316, 3.2, "#ffd76a");
  // hanging lanterns on the eave
  paperLantern(ctx, 466, 226, 11, "#ffb347");
  paperLantern(ctx, 586, 226, 11, "#ff7e9d");

  // bench, cat, luggage
  box(ctx, 440, 382, 92, 8, "#8a6248");
  box(ctx, 446, 390, 7, 22, "#5e4632");
  box(ctx, 518, 390, 7, 22, "#5e4632");
  box(ctx, 440, 362, 92, 7, "#a8764e");
  if (!on.has("t-cat")) cat(ctx, 486, 374, 0.9, "#17142a");
  const suitcase = (x, y, w, h, colour) => {
    rbox(ctx, x, y, w, h, 5, colour);
    box(ctx, x + w / 2 - 3, y, 6, h, "rgba(40,26,16,0.45)");
    ctx.strokeStyle = "rgba(40,26,16,0.7)";
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.arc(x + w / 2, y, 9, Math.PI, 0);
    ctx.stroke();
  };
  suitcase(272, 392, 58, 40, on.has("t-case") ? "#e8b04b" : "#2e8f86");
  suitcase(336, 404, 44, 30, "#a5523c");
  suitcase(282, 362, 40, 30, "#7b4fa6");
  // parcel + hat box
  rbox(ctx, 150, 402, 42, 30, 3, "#c99a68");
  stroke(ctx, [[150, 417], [192, 417]], "#8a6248", 3);
  disc(ctx, 222, 414, 17, "#ff9ec4");
  box(ctx, 205, 414, 34, 5, "#e87e9d");
}

// ---- dispatcher --------------------------------------------------------------

const PAINTERS = {
  harbor: paintHarbor,
  market: paintMarket,
  cabin: paintCabin,
  teahouse: paintTeahouse,
  observatory: paintObservatory,
  bakery: paintBakery,
  aquarium: paintAquarium,
  train: paintTrain,
};

export function paintScene(ctx, sceneId, activeIds) {
  const painter = PAINTERS[sceneId] || paintHarbor;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, W, H);
  ctx.clip();
  painter(ctx, activeIds);
  ctx.restore();
}
