// audio.js — tiny WebAudio synth for feedback sounds.
// No audio files: every blip, chime and buzz is an oscillator envelope,
// so the game stays a handful of text files and works fully offline.

let ctx = null;
let enabled = true;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, start, length, type = "sine", volume = 0.16) {
  const ac = ensureContext();
  if (!ac || !enabled) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  const t0 = ac.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(volume, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + length);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + length + 0.05);
}

export function setSoundEnabled(on) {
  enabled = on;
  return enabled;
}

export function soundEnabled() {
  return enabled;
}

// A bright two-note chime; the second note climbs with the combo streak.
export function playFound(combo = 1) {
  const lift = Math.min(combo - 1, 7) * 40;
  tone(880 + lift, 0, 0.22, "sine", 0.18);
  tone(1318 + lift, 0.07, 0.3, "sine", 0.16);
  tone(1760 + lift, 0.14, 0.24, "triangle", 0.08);
}

// Low buzz for a wrong tap.
export function playWrong() {
  tone(196, 0, 0.2, "square", 0.07);
  tone(147, 0.05, 0.24, "square", 0.06);
}

// Soft sonar ping when a hint ring is cast.
export function playHint() {
  tone(1046, 0, 0.4, "sine", 0.12);
  tone(1568, 0.12, 0.45, "sine", 0.08);
}

// Short fanfare arpeggio for clearing a scene.
export function playWin() {
  [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.11, 0.42, "triangle", 0.15));
}

// Descending sigh when the lanterns burn out (time up).
export function playLose() {
  [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.16, 0.4, "sine", 0.13));
}

export function playClick() {
  tone(660, 0, 0.08, "triangle", 0.08);
}
