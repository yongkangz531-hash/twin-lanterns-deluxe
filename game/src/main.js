// main.js — game state and rules for Twin Lanterns Deluxe.
// Eight scenes, ten differences each, three modes. Click either picture to
// mark a difference; wrong taps cost five seconds; hints, a magnifier lens,
// a daily-seed shuffle and full keyboard play are built in.

import { SCENES, TOTAL_DIFFERENCES, sceneById, pickDifferences, dailySeed } from "./differences.js";
import { drawPanel, spawnSparkles } from "./render.js";
import {
  buildSceneTabs, refreshTabs, refreshModes, refreshCounters, refreshClock,
  showToast, setButtonStates, showWinOverlay, showLoseOverlay, hideOverlay,
} from "./hud.js";
import {
  playFound, playWrong, playHint, playWin, playLose, playClick,
  setSoundEnabled, soundEnabled,
} from "./audio.js";

export const MODES = {
  story: { label: "Story", count: 5, seconds: 300, radiusScale: 1.18, hints: 4 },
  classic: { label: "Classic", count: 7, seconds: 180, radiusScale: 1.0, hints: 3 },
  expert: { label: "Expert", count: 10, seconds: 150, radiusScale: 0.78, hints: 2 },
};

const state = {
  scene: SCENES[0],
  mode: "classic",
  active: [],
  found: new Set(),
  foundAt: new Map(),
  score: 0,
  combo: 0,
  lastFindAt: 0,
  misses: 0,
  hints: 3,
  timeLeft: 180,
  timeTotal: 180,
  over: false,
  won: false,
  cleared: new Set(),
  shuffleCount: 0,
  hint: null,
  hintUntil: 0,
  wrong: null,
  wrongUntil: 0,
  shakeSide: null,
  shakeUntil: 0,
  sparkles: [],
  lensOn: false,
  mouse: null,
  keyboardCursor: null,
  soundOn: true,
  demo: false,
};

const leftCtx = document.getElementById("panel-left").getContext("2d");
const rightCtx = document.getElementById("panel-right").getContext("2d");
const now = () => performance.now();

function startScene(sceneId, overrides = {}) {
  state.scene = sceneById(sceneId);
  const mode = MODES[state.mode];
  const seed = dailySeed() + SCENES.indexOf(state.scene) * 97 + state.shuffleCount * 131;
  state.active = overrides.activeIds
    ? overrides.activeIds.map((id) => state.scene.differences.find((d) => d.id === id))
    : pickDifferences(state.scene, mode.count, seed);
  state.found = new Set(overrides.foundIds || []);
  state.foundAt = new Map([...state.found].map((id) => [id, now() - 6000]));
  state.score = overrides.score ?? 0;
  state.combo = overrides.combo ?? 0;
  state.misses = overrides.misses ?? 0;
  state.hints = overrides.hints ?? mode.hints;
  state.timeTotal = mode.seconds;
  state.timeLeft = overrides.timeLeft ?? mode.seconds;
  state.over = false;
  state.won = false;
  state.hint = overrides.hintId
    ? offsetHint(state.scene.differences.find((d) => d.id === overrides.hintId))
    : null;
  state.hintUntil = state.hint ? now() + 60000 : 0;
  state.wrong = overrides.wrong || null;
  state.wrongUntil = state.wrong ? now() + 60000 : 0;
  state.sparkles = [];
  hideOverlay();
  refreshTabs(state.scene.id, state.cleared);
  refreshModes(state.mode);
  refreshCounters(state);
  setButtonStates(state);
  if (overrides.toast) showToast(overrides.toast, overrides.toastKind || "found");
}

function offsetHint(d) {
  if (!d) return null;
  return { x: Math.min(580, d.x + 20), y: Math.max(40, d.y - 14) };
}

function hidingCount() {
  return state.active.length - state.found.size;
}

function handleTap(side, x, y) {
  if (state.over) return;
  const scale = MODES[state.mode].radiusScale;
  const hit = state.active.find(
    (d) => !state.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= Math.max(22, d.r * scale),
  );
  if (hit) {
    const t = now();
    state.combo = t - state.lastFindAt < 12000 ? state.combo + 1 : 1;
    state.lastFindAt = t;
    const points = 100 * state.combo;
    state.score += points;
    state.found.add(hit.id);
    state.foundAt.set(hit.id, t);
    spawnSparkles(state, hit.x, hit.y, t);
    playFound(state.combo);
    const left = hidingCount();
    showToast(
      left === 0
        ? `Found: ${hit.label} (+${points}) · all found!`
        : `Found: ${hit.label} (+${points}) · ${left} hiding`,
    );
    if (state.hint && Math.hypot(state.hint.x - hit.x, state.hint.y - hit.y) < 80) {
      state.hint = null;
      state.hintUntil = 0;
    }
    refreshCounters(state);
    if (left === 0) winScene();
  } else {
    state.combo = 0;
    state.misses += 1;
    state.timeLeft = Math.max(0, state.timeLeft - 5);
    state.wrong = { side, x, y };
    state.wrongUntil = now() + 900;
    state.shakeSide = side;
    state.shakeUntil = now() + 320;
    playWrong();
    showToast(`Wrong tap −5s · ${hidingCount()} still hiding`, "wrong");
    refreshCounters(state);
    if (state.timeLeft <= 0) loseScene();
  }
  setButtonStates(state);
}

function winScene() {
  state.over = true;
  state.won = true;
  state.cleared.add(state.scene.id);
  const bonus = Math.round(state.timeLeft) * 5;
  state.score += bonus;
  playWin();
  const frac = state.timeLeft / state.timeTotal;
  const stars = frac > 0.35 && state.misses <= 2 ? 3 : frac > 0.15 && state.misses <= 5 ? 2 : 1;
  refreshTabs(state.scene.id, state.cleared);
  refreshCounters(state);
  setButtonStates(state);
  setTimeout(() => {
    const idx = SCENES.indexOf(state.scene);
    showWinOverlay(state, stars, idx === SCENES.length - 1);
  }, state.demo ? 0 : 650);
}

function loseScene() {
  state.over = true;
  state.won = false;
  playLose();
  refreshCounters(state);
  setButtonStates(state);
  showLoseOverlay(state);
}

function useHint() {
  if (state.over || state.hints <= 0) return;
  const unfound = state.active.filter((d) => !state.found.has(d.id));
  if (!unfound.length) return;
  const pick = unfound[Math.floor(Math.random() * unfound.length)];
  state.hints -= 1;
  state.score = Math.max(0, state.score - 50);
  state.hint = offsetHint(pick);
  state.hintUntil = now() + 3200;
  playHint();
  showToast(`Hint: look inside the dashed ring · ${hidingCount()} hiding`, "hint");
  refreshCounters(state);
  setButtonStates(state);
}

function nextScene() {
  const idx = SCENES.indexOf(state.scene);
  startScene(SCENES[(idx + 1) % SCENES.length].id);
  showToast(`${state.scene.name} — find ${state.active.length} differences`, "hint");
}

// ---- input wiring ------------------------------------------------------------

function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * canvas.width,
    y: ((event.clientY - rect.top) / rect.height) * canvas.height,
  };
}

for (const [id, side] of [["panel-left", "left"], ["panel-right", "right"]]) {
  const canvas = document.getElementById(id);
  canvas.addEventListener("click", (event) => {
    const p = canvasPoint(canvas, event);
    handleTap(side, p.x, p.y);
  });
  canvas.addEventListener("mousemove", (event) => {
    const p = canvasPoint(canvas, event);
    state.mouse = { side, x: p.x, y: p.y };
  });
  canvas.addEventListener("mouseleave", () => {
    if (state.mouse && state.mouse.side === side) state.mouse = null;
  });
}

document.getElementById("hint-btn").addEventListener("click", useHint);
document.getElementById("lens-btn").addEventListener("click", () => {
  state.lensOn = !state.lensOn;
  playClick();
  setButtonStates(state);
});
document.getElementById("shuffle-btn").addEventListener("click", () => {
  state.shuffleCount += 1;
  playClick();
  startScene(state.scene.id);
  showToast("Daily shuffle dealt a new set of differences", "hint");
});
document.getElementById("restart-btn").addEventListener("click", () => {
  playClick();
  startScene(state.scene.id);
});
document.getElementById("next-btn").addEventListener("click", () => {
  playClick();
  nextScene();
});
document.getElementById("sound-btn").addEventListener("click", () => {
  state.soundOn = setSoundEnabled(!soundEnabled());
  setButtonStates(state);
});
document.getElementById("win-next").addEventListener("click", () => {
  playClick();
  if (state.won) nextScene();
  else startScene(state.scene.id);
});
for (const b of document.querySelectorAll(".mode-btn")) {
  b.addEventListener("click", () => {
    state.mode = b.dataset.mode;
    playClick();
    startScene(state.scene.id);
    const m = MODES[state.mode];
    showToast(`${m.label} mode — ${m.count} differences, ${Math.round(m.seconds / 60 * 10) / 10} minutes`, "hint");
  });
}

document.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (key === "h") useHint();
  else if (key === "l") {
    state.lensOn = !state.lensOn;
    setButtonStates(state);
  } else if (key === "r") startScene(state.scene.id);
  else if (key === "n") nextScene();
  else if (key.startsWith("arrow")) {
    event.preventDefault();
    if (!state.keyboardCursor) state.keyboardCursor = { x: 308, y: 220 };
    const step = event.shiftKey ? 42 : 16;
    if (key === "arrowleft") state.keyboardCursor.x -= step;
    if (key === "arrowright") state.keyboardCursor.x += step;
    if (key === "arrowup") state.keyboardCursor.y -= step;
    if (key === "arrowdown") state.keyboardCursor.y += step;
    state.keyboardCursor.x = Math.max(8, Math.min(608, state.keyboardCursor.x));
    state.keyboardCursor.y = Math.max(8, Math.min(432, state.keyboardCursor.y));
  } else if ((key === "enter" || key === " ") && state.keyboardCursor) {
    event.preventDefault();
    handleTap("left", state.keyboardCursor.x, state.keyboardCursor.y);
  }
});

// ---- demo presets (used for the entry screenshots) ---------------------------

const DEMOS = {
  harbor: {
    scene: "harbor", mode: "classic",
    activeIds: ["h-buoy", "h-lamp", "h-sail", "h-gull", "h-flag", "h-crate", "h-cloud"],
    foundIds: ["h-buoy", "h-sail", "h-flag", "h-lamp"],
    score: 1250, combo: 3, hints: 2, timeLeft: 107,
    toast: "Found: the mast flag turned green (+300) · 3 hiding",
  },
  market: {
    scene: "market", mode: "classic",
    activeIds: ["m-sign", "m-lantern", "m-awning", "m-cat", "m-steam", "m-bowl", "m-balloon"],
    foundIds: ["m-sign", "m-lantern", "m-bowl"],
    score: 800, combo: 2, hints: 2, timeLeft: 125, hintId: "m-cat",
    toast: "Hint: look inside the dashed ring · 4 hiding",
    toastKind: "hint",
  },
  bakery: {
    scene: "bakery", mode: "expert",
    activeIds: null, // all ten
    foundIds: ["b-sign", "b-awning", "b-cake", "b-flowers", "b-wreath", "b-smoke"],
    score: 2400, combo: 4, hints: 1, timeLeft: 24, misses: 2,
    wrong: { side: "right", x: 196, y: 300 },
    toast: "Wrong tap −5s · 4 still hiding",
    toastKind: "wrong",
  },
  cabin: {
    scene: "cabin", mode: "classic",
    activeIds: ["c-smoke", "c-window", "c-scarf", "c-deer", "c-star", "c-wreath", "c-duck"],
    foundIds: ["c-scarf", "c-star", "c-wreath"],
    score: 700, combo: 2, hints: 3, timeLeft: 132,
    toast: "Found: the snowman's scarf turned blue (+200) · 4 hiding",
  },
  teahouse: {
    scene: "teahouse", mode: "classic",
    activeIds: ["g-koi", "g-blossom", "g-sign", "g-lantern", "g-frog", "g-curtain", "g-lily"],
    foundIds: ["g-koi", "g-sign", "g-lily"],
    score: 750, combo: 2, hints: 2, timeLeft: 118,
    toast: "Found: the tea sign became a café (+200) · 4 hiding",
  },
  observatory: {
    scene: "observatory", mode: "classic",
    activeIds: ["o-ring", "o-comet", "o-owl", "o-antenna", "o-door", "o-rocket", "o-scope"],
    foundIds: ["o-ring", "o-antenna", "o-rocket"],
    score: 800, combo: 2, hints: 3, timeLeft: 121,
    toast: "Found: the planet lost its ring (+200) · 4 hiding",
  },
  train: {
    scene: "train", mode: "classic",
    activeIds: ["t-clock", "t-signal", "t-sign", "t-case", "t-cat", "t-passenger", "t-stripe"],
    foundIds: ["t-clock", "t-signal", "t-sign", "t-case"],
    score: 1100, combo: 3, hints: 2, timeLeft: 96,
    toast: "Found: the signal turned green (+300) · 3 hiding",
  },
  aquarium: {
    scene: "aquarium", mode: "classic",
    activeIds: ["a-turtle", "a-jelly", "a-fish", "a-starfish", "a-pearl", "a-bubbles", "a-shark"],
    foundIds: ["a-turtle", "a-jelly", "a-fish", "a-starfish", "a-shark"],
    score: 1650, combo: 3, hints: 3, timeLeft: 72,
    toast: "Found: the jellyfish turned violet (+300) · 2 hiding",
  },
};

// ---- boot + main loop --------------------------------------------------------

buildSceneTabs((sceneId) => {
  playClick();
  startScene(sceneId);
});

const params = new URLSearchParams(location.search);
const demo = DEMOS[params.get("demo")];
if (demo) {
  state.demo = true;
  state.mode = demo.mode;
  state.cleared = new Set(["harbor", "cabin"]);
  const overrides = { ...demo };
  if (!overrides.activeIds) {
    overrides.activeIds = sceneById(demo.scene).differences.map((d) => d.id);
  }
  startScene(demo.scene, overrides);
  if (demo.scene === "harbor") state.cleared = new Set(["cabin", "teahouse"]);
  refreshTabs(state.scene.id, state.cleared);
} else {
  startScene("harbor");
  showToast(`8 scenes · ${TOTAL_DIFFERENCES} differences · click either picture to mark one`, "hint");
}

let lastFrame = now();
function frame() {
  const t = now();
  const dt = Math.min(0.1, (t - lastFrame) / 1000);
  lastFrame = t;
  if (!state.over && !state.demo) {
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      loseScene();
    }
    refreshClock(state);
  }
  drawPanel(leftCtx, state, "left", t);
  drawPanel(rightCtx, state, "right", t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
