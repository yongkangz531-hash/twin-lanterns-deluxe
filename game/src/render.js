// render.js — painting the two panels and everything drawn on top of them:
// found markers, the hint ring, wrong-tap crosses, sparkle bursts, the
// magnifier lens and the keyboard cursor.

import { PANEL_W, PANEL_H } from "./differences.js";
import { paintScene } from "./scenes.js";

// One panel: the scene (plain on the left, differences applied on the
// right), then markers for everything found so far.
export function drawPanel(ctx, state, side, now) {
  const activeIds = side === "right" ? new Set(state.active.map((d) => d.id)) : new Set();
  ctx.clearRect(0, 0, PANEL_W, PANEL_H);
  ctx.save();
  if (state.shakeUntil > now && state.shakeSide === side) {
    const t = (state.shakeUntil - now) / 320;
    ctx.translate(Math.sin(now / 18) * 5 * t, 0);
  }
  paintScene(ctx, state.scene.id, activeIds);
  for (const d of state.active) {
    if (state.found.has(d.id)) drawFoundMarker(ctx, d, state.foundAt.get(d.id), now);
  }
  if (state.hint && state.hintUntil > now) drawHintRing(ctx, state.hint, now);
  if (state.wrong && state.wrong.side === side && state.wrongUntil > now) {
    drawWrongCross(ctx, state.wrong, now, state.wrongUntil);
  }
  drawSparkles(ctx, state, now);
  if (state.lensOn && state.mouse && state.mouse.side === side) {
    drawLens(ctx, state, side);
  }
  if (state.keyboardCursor && side === "left") {
    drawKeyboardCursor(ctx, state.keyboardCursor, now);
  }
  ctx.restore();
  drawPanelFrame(ctx, side, state);
}

function drawPanelFrame(ctx, side, state) {
  ctx.strokeStyle = "rgba(255,214,140,0.85)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(1.5, 1.5, PANEL_W - 3, PANEL_H - 3, 14);
  ctx.stroke();
  // corner label so the twin relationship reads at a glance
  const label = side === "left" ? "ORIGINAL" : "TWIN — spot the changes";
  ctx.font = "700 13px system-ui, sans-serif";
  const w = ctx.measureText(label).width + 22;
  ctx.fillStyle = "rgba(20,16,40,0.72)";
  ctx.beginPath();
  ctx.roundRect(10, 10, w, 26, 13);
  ctx.fill();
  ctx.fillStyle = "#ffe9b0";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, 10 + w / 2, 24);
  void state;
}

// Gold ring + green check badge, with a little pop when first found.
function drawFoundMarker(ctx, d, foundAt, now) {
  const age = foundAt ? now - foundAt : 9999;
  const pop = age < 380 ? 1 + Math.sin((age / 380) * Math.PI) * 0.35 : 1;
  const r = 26 * pop;
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.45)";
  ctx.shadowBlur = 6;
  ctx.strokeStyle = "#ffc93c";
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,0.9)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(d.x, d.y, r + 3.4, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  // check badge at the ring's shoulder
  const bx = d.x + r * 0.74;
  const by = d.y - r * 0.74;
  ctx.fillStyle = "#2fae5f";
  ctx.beginPath();
  ctx.arc(bx, by, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 3.2;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(bx - 5, by + 0.5);
  ctx.lineTo(bx - 1.4, by + 4.4);
  ctx.lineTo(bx + 5.4, by - 4.4);
  ctx.stroke();
}

// Dashed gold ring that breathes around (not exactly on) a hidden difference.
function drawHintRing(ctx, hint, now) {
  const pulse = 1 + Math.sin(now / 260) * 0.1;
  const r = 52 * pulse;
  ctx.save();
  ctx.strokeStyle = "#ffd76a";
  ctx.lineWidth = 4;
  ctx.setLineDash([12, 9]);
  ctx.lineDashOffset = -now / 40;
  ctx.shadowColor = "rgba(0,0,0,0.5)";
  ctx.shadowBlur = 7;
  ctx.beginPath();
  ctx.arc(hint.x, hint.y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = "#ffd76a";
  ctx.font = "700 15px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("💡", hint.x, hint.y - r - 10);
  ctx.restore();
}

function drawWrongCross(ctx, wrong, now, until) {
  const alpha = Math.max(0, Math.min(1, (until - now) / 500));
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = "#ff4a4a";
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.shadowColor = "rgba(0,0,0,0.5)";
  ctx.shadowBlur = 6;
  const s = 15;
  ctx.beginPath();
  ctx.moveTo(wrong.x - s, wrong.y - s);
  ctx.lineTo(wrong.x + s, wrong.y + s);
  ctx.moveTo(wrong.x + s, wrong.y - s);
  ctx.lineTo(wrong.x - s, wrong.y + s);
  ctx.stroke();
  ctx.restore();
}

// Sparkle burst particles spawned on each find (positions precomputed).
function drawSparkles(ctx, state, now) {
  for (const p of state.sparkles) {
    const age = now - p.born;
    if (age < 0 || age > 750) continue;
    const t = age / 750;
    const x = p.x + p.vx * t * 46;
    const y = p.y + p.vy * t * 46 - t * t * 18;
    ctx.save();
    ctx.globalAlpha = 1 - t;
    ctx.fillStyle = p.colour;
    ctx.translate(x, y);
    ctx.rotate(p.spin + t * 3);
    const s = p.size * (1 - t * 0.5);
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.quadraticCurveTo(0, 0, s, 0);
    ctx.quadraticCurveTo(0, 0, 0, s);
    ctx.quadraticCurveTo(0, 0, -s, 0);
    ctx.quadraticCurveTo(0, 0, 0, -s);
    ctx.fill();
    ctx.restore();
  }
}

export function spawnSparkles(state, x, y, now) {
  const colours = ["#ffd76a", "#fff3c4", "#ff9ec4", "#7fd1c0"];
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + Math.random() * 0.4;
    const speed = 0.5 + Math.random() * 0.9;
    state.sparkles.push({
      x,
      y,
      vx: Math.cos(a) * speed,
      vy: Math.sin(a) * speed,
      size: 5 + Math.random() * 6,
      spin: Math.random() * Math.PI,
      colour: colours[i % colours.length],
      born: now,
    });
  }
  if (state.sparkles.length > 140) state.sparkles.splice(0, state.sparkles.length - 140);
}

// Magnifier: repaint the scene zoomed inside a circular clip at the mouse.
function drawLens(ctx, state, side) {
  const { x, y } = state.mouse;
  const R = 74;
  const zoom = 1.9;
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, R, 0, Math.PI * 2);
  ctx.clip();
  ctx.translate(x, y);
  ctx.scale(zoom, zoom);
  ctx.translate(-x, -y);
  const activeIds = side === "right" ? new Set(state.active.map((d) => d.id)) : new Set();
  paintScene(ctx, state.scene.id, activeIds);
  for (const d of state.active) {
    if (state.found.has(d.id)) drawFoundMarker(ctx, d, 0, performance.now());
  }
  ctx.restore();
  ctx.strokeStyle = "#ffd76a";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(x, y, R, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = "#8a6248";
  ctx.lineWidth = 9;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x + R * 0.72, y + R * 0.72);
  ctx.lineTo(x + R * 0.72 + 30, y + R * 0.72 + 30);
  ctx.stroke();
}

function drawKeyboardCursor(ctx, cursor, now) {
  const r = 20 + Math.sin(now / 300) * 2.4;
  ctx.save();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 3;
  ctx.setLineDash([7, 6]);
  ctx.beginPath();
  ctx.arc(cursor.x, cursor.y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = "#ffd76a";
  ctx.beginPath();
  ctx.arc(cursor.x, cursor.y, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
