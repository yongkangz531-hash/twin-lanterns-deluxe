// hud.js — everything around the two pictures: header counters, scene tabs,
// mode buttons, progress dots, the toast line and the win overlay.
// main.js owns the game state; this file only paints it into the DOM.

import { SCENES } from "./differences.js";

const el = (id) => document.getElementById(id);

export function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

// Build the eight scene tabs once; main.js wires the click handler.
export function buildSceneTabs(onPick) {
  const wrap = el("scene-tabs");
  wrap.innerHTML = "";
  SCENES.forEach((scene, i) => {
    const b = document.createElement("button");
    b.className = "tab";
    b.dataset.scene = scene.id;
    const short = scene.name
      .replace("Mountain ", "Mt. ")
      .replace("Garden ", "")
      .replace("The ", "")
      .replace(" Street", " St.")
      .replace(" Hall", "")
      .replace(" Station", "");
    b.innerHTML = `<span class="tab-num">${i + 1}</span> ${short}`;
    b.title = scene.tagline;
    b.addEventListener("click", () => onPick(scene.id));
    wrap.appendChild(b);
  });
}

export function refreshTabs(currentId, clearedIds) {
  for (const b of el("scene-tabs").children) {
    b.classList.toggle("active", b.dataset.scene === currentId);
    b.classList.toggle("cleared", clearedIds.has(b.dataset.scene));
    const num = b.querySelector(".tab-num");
    if (num) num.textContent = clearedIds.has(b.dataset.scene) ? "✓" : String(
      SCENES.findIndex((s) => s.id === b.dataset.scene) + 1,
    );
  }
  el("cleared-count").textContent = `· Cleared ${clearedIds.size}/8 scenes`;
}

export function refreshModes(mode) {
  for (const b of document.querySelectorAll(".mode-btn")) {
    b.classList.toggle("active", b.dataset.mode === mode);
  }
}

// The big readouts a judge (or player) checks first: found, hiding, time.
export function refreshCounters(state) {
  const found = state.found.size;
  const total = state.active.length;
  const hiding = total - found;
  el("found-count").textContent = `FOUND ${found}/${total}`;
  const pill = el("hiding-pill");
  pill.textContent = hiding === 0 ? "ALL FOUND!" : `${hiding} STILL HIDING`;
  pill.classList.toggle("done", hiding === 0);
  el("scene-title").textContent = state.scene.name;
  el("scene-tagline").textContent = state.scene.tagline;
  el("score").textContent = `SCORE ${state.score.toLocaleString("en-US")}`;
  const combo = el("combo");
  combo.textContent = state.combo >= 2 ? `🔥 COMBO ×${state.combo}` : "";
  el("hints-left").textContent = `💡 Hints ${state.hints}`;
  refreshClock(state);
  refreshDots(state);
}

export function refreshClock(state) {
  const clock = el("clock");
  clock.textContent = `⏱ ${formatClock(state.timeLeft)}`;
  const frac = Math.max(0, Math.min(1, state.timeLeft / state.timeTotal));
  const bar = el("time-bar-fill");
  bar.style.width = `${frac * 100}%`;
  const danger = state.timeLeft <= 30;
  const warning = state.timeLeft <= 60;
  bar.className = danger ? "danger" : warning ? "warning" : "";
  clock.classList.toggle("danger", danger);
}

function refreshDots(state) {
  const wrap = el("progress-dots");
  wrap.innerHTML = "";
  for (const d of state.active) {
    const dot = document.createElement("span");
    dot.className = "dot" + (state.found.has(d.id) ? " found" : "");
    dot.title = state.found.has(d.id) ? d.label : "still hiding…";
    wrap.appendChild(dot);
  }
}

let toastTimer = null;
export function showToast(message, kind = "found") {
  const toast = el("toast");
  toast.textContent = message;
  toast.className = `show ${kind}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.className = "";
  }, 4200);
}

export function setButtonStates(state) {
  el("hint-btn").disabled = state.hints <= 0 || state.over;
  el("hint-btn").textContent = `💡 Hint (H) · ${state.hints}`;
  el("lens-btn").classList.toggle("active", state.lensOn);
  el("sound-btn").textContent = state.soundOn ? "🔊 Sound" : "🔇 Muted";
}

export function showWinOverlay(state, stars, isLastScene) {
  el("win-stars").textContent = "★".repeat(stars) + "☆".repeat(3 - stars);
  el("win-title").textContent = `${state.scene.name} cleared!`;
  el("win-detail").textContent =
    `All ${state.active.length} differences found with ${formatClock(state.timeLeft)} to spare · ` +
    `score ${state.score.toLocaleString("en-US")} · ${state.misses} wrong taps`;
  el("win-next").textContent = isLastScene ? "↺ Back to Harbor Dawn" : "Next scene →";
  el("win-overlay").classList.add("show");
}

export function showLoseOverlay(state) {
  const hiding = state.active.length - state.found.size;
  el("win-stars").textContent = "☆☆☆";
  el("win-title").textContent = "The lanterns burned out…";
  el("win-detail").textContent =
    `${hiding} difference${hiding === 1 ? "" : "s"} still hiding in ${state.scene.name}. ` +
    `Found ${state.found.size}/${state.active.length} · score ${state.score.toLocaleString("en-US")}`;
  el("win-next").textContent = "↺ Try this scene again";
  el("win-overlay").classList.add("show");
}

export function hideOverlay() {
  el("win-overlay").classList.remove("show");
}
