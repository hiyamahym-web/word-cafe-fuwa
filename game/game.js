// Word Café — game logic.
// Serve each customer the dish they ordered by plating its letters in
// order. Three twists keep the shift interesting:
//   * PICTURE orders hide the word — spell the dish from memory.
//   * RUSH orders drain patience fast but pay double tips.
//   * Combos grow with every correct letter and break on a mistake.
// Screenshots can stage fixed scenes with ?shot=start|play|end&seed=N.

"use strict";

// ---------- tiny deterministic RNG (mulberry32) ----------
function makeRng(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const params = new URLSearchParams(location.search);
const seedParam = parseInt(params.get("seed") || "", 10);
const rng = makeRng(Number.isFinite(seedParam) ? seedParam : (Date.now() % 2147483647));
const shot = params.get("shot");

function pick(arr) { return arr[Math.floor(rng() * arr.length)]; }
function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ---------- DOM ----------
const $ = (id) => document.getElementById(id);
const screens = { title: $("screen-title"), play: $("screen-play"), end: $("screen-end") };
function show(name) {
  for (const key of Object.keys(screens)) screens[key].classList.toggle("hidden", key !== name);
}

// ---------- game state ----------
const MAX_MISSED = 3;
let state = null;

function freshState() {
  return {
    score: 0, combo: 0, bestCombo: 0, served: 0, missed: 0,
    order: null, timer: null, over: false,
  };
}

// Word length grows as the day heats up.
function menuFor(servedCount) {
  let maxLen;
  if (servedCount < 3) maxLen = 4;
  else if (servedCount < 7) maxLen = 5;
  else if (servedCount < 12) maxLen = 6;
  else maxLen = 7;
  return MENU.filter((item) => item.word.length <= maxLen && item.word.length >= 3);
}

function newOrder() {
  const item = pick(menuFor(state.served));
  const isRush = state.served > 0 && state.served % 5 === 4;
  const isPicture = !isRush && state.served >= 2 && rng() < 0.3;
  const kind = isRush ? "rush" : isPicture ? "picture" : "normal";
  const baseMs = 11000 + item.word.length * 1400 - state.served * 220;
  const patienceMs = Math.max(6000, isRush ? baseMs * 0.55 : baseMs);
  state.order = {
    item, kind,
    progress: 0,
    patience: 1,           // 1 = full, 0 = walks out
    patienceStep: 100 / (patienceMs / 100), // per 100 ms tick
    comboAtStart: state.combo,
  };
  renderOrder();
  startTimer();
}

function renderOrder() {
  const order = state.order;
  $("play-customer").textContent = pick(CUSTOMERS);
  $("order-food").textContent = order.item.food;
  const kindEl = $("order-kind");
  if (order.kind === "picture") { kindEl.textContent = "📸 PICTURE ORDER — spell it from memory!"; kindEl.className = "picture"; }
  else if (order.kind === "rush") { kindEl.textContent = "⏰ RUSH ORDER — double tips!"; kindEl.className = "rush"; }
  else { kindEl.textContent = "ORDER"; kindEl.className = ""; }
  kindEl.id = "order-kind";

  // Plates: filled letters show; for picture orders the rest stay "?".
  const plates = $("order-plates");
  plates.innerHTML = "";
  for (let i = 0; i < order.item.word.length; i++) {
    const span = document.createElement("span");
    span.className = "plate" + (i < order.progress ? " filled" : "");
    span.textContent = i < order.progress ? order.item.word[i]
      : order.kind === "picture" ? "?" : "·";
    plates.appendChild(span);
  }

  // Tiles: the word's letters plus a few decoys, shuffled.
  const decoyCount = order.item.word.length >= 6 ? 3 : order.item.word.length >= 5 ? 2 : 1;
  const letters = order.item.word.split("");
  for (let i = 0; i < decoyCount; i++) letters.push(DECOY_LETTERS[Math.floor(rng() * 26)]);
  const tiles = $("tiles");
  tiles.innerHTML = "";
  for (const letter of shuffle(letters)) {
    const btn = document.createElement("button");
    btn.className = "tile";
    btn.textContent = letter;
    btn.addEventListener("click", () => chooseTile(btn, letter));
    tiles.appendChild(btn);
  }
  updateHud();
  $("patience-fill").style.width = "100%";
}

function updateHud() {
  $("hud-score").textContent = state.score;
  $("hud-combo").textContent = "×" + state.combo;
  $("hud-served").textContent = state.served;
  $("hud-missed").textContent = state.missed;
}

function say(text) { $("message").textContent = text; }

// ---------- playing ----------
function chooseTile(btn, letter) {
  if (!state || state.over || !state.order) return;
  const order = state.order;
  const needed = order.item.word[order.progress];
  if (letter === needed) {
    btn.classList.add("used");
    order.progress++;
    state.combo++;
    state.bestCombo = Math.max(state.bestCombo, state.combo);
    if (order.progress >= order.item.word.length) { serveOrder(); return; }
    renderPlatesOnly();
    updateHud();
  } else {
    btn.classList.remove("wrong");
    void btn.offsetWidth; // restart the wiggle animation
    btn.classList.add("wrong");
    state.combo = 0;
    order.patience = Math.max(0, order.patience - 0.07);
    say("Oops! That letter isn't next…");
    updateHud();
  }
}

// Refresh just the plates after a correct letter (keeps tiles in place).
function renderPlatesOnly() {
  const order = state.order;
  const plates = $("order-plates").children;
  for (let i = 0; i < plates.length; i++) {
    if (i < order.progress) {
      plates[i].classList.add("filled");
      plates[i].textContent = order.item.word[i];
    }
  }
}

function serveOrder() {
  const order = state.order;
  stopTimer();
  const base = order.item.word.length * 10;
  const timeBonus = Math.round(order.patience * 50);
  const comboBonus = Math.round((base + timeBonus) * state.combo * 0.05);
  let tip = base + timeBonus + comboBonus;
  if (order.kind === "rush") tip *= 2;
  state.score += tip;
  state.served++;
  say(`Served! ${order.item.food} ${order.item.word} — tip +${tip} 💰`);
  updateHud();
  state.order = null;
  setTimeout(() => { if (!state.over) newOrder(); }, 900);
}

function walkOut() {
  stopTimer();
  const word = state.order.item.word;
  state.missed++;
  state.combo = 0;
  state.order = null;
  updateHud();
  if (state.missed >= MAX_MISSED) { endGame(); return; }
  say(`Too slow — the customer left! (it was ${word}) 🚪`);
  setTimeout(() => { if (!state.over) newOrder(); }, 1100);
}

function startTimer() {
  stopTimer();
  state.timer = setInterval(() => {
    const order = state.order;
    if (!order) return;
    order.patience -= order.patienceStep / 100;
    $("patience-fill").style.width = Math.max(0, order.patience * 100) + "%";
    if (order.patience <= 0) walkOut();
  }, 100);
}
function stopTimer() { if (state && state.timer) { clearInterval(state.timer); state.timer = null; } }

// ---------- end of the day ----------
function rankFor(served) {
  if (served >= 20) return "Café Legend 🏆";
  if (served >= 15) return "Café Star 🌟";
  if (served >= 10) return "Star Server ⭐";
  if (served >= 5) return "Server 🍽️";
  return "Trainee 🌱";
}

function endGame() {
  state.over = true;
  stopTimer();
  $("end-score").textContent = state.score;
  $("end-served").textContent = state.served;
  $("end-combo").textContent = "×" + state.bestCombo;
  $("end-rank").textContent = rankFor(state.served);
  $("end-note").textContent =
    state.served >= 15 ? "The regulars are already asking for you by name." :
    state.served >= 8 ? "A fine shift — the café hums a little happier tonight." :
    "Every great café starts with a single served word.";
  show("end");
}

function startGame() {
  state = freshState();
  show("play");
  say("First customer of the day! ☀️");
  newOrder();
}

$("btn-start").addEventListener("click", startGame);
$("btn-again").addEventListener("click", startGame);
document.addEventListener("keydown", (event) => {
  if (!state || state.over || !state.order) return;
  const letter = event.key.toUpperCase();
  if (!/^[A-Z]$/.test(letter)) return;
  for (const btn of $("tiles").children) {
    if (!btn.classList.contains("used") && btn.textContent === letter) { chooseTile(btn, letter); return; }
  }
});

// ---------- screenshot staging (?shot=...) ----------
// Fixed, friendly scenes so the café photographs well.
if (shot === "play") {
  state = freshState();
  state.score = 240; state.combo = 3; state.bestCombo = 5; state.served = 4;
  show("play");
  state.order = {
    item: MENU.find((m) => m.word === "CAKE"), kind: "normal",
    progress: 2, patience: 0.62, patienceStep: 0, comboAtStart: 1,
  };
  renderOrder();
  state.order.patience = 0.62;
  $("patience-fill").style.width = "62%";
  // The two letters already plated show as used on the counter, as in real play.
  for (const letter of ["C", "A"]) {
    for (const btn of $("tiles").children) {
      if (!btn.classList.contains("used") && btn.textContent === letter) { btn.classList.add("used"); break; }
    }
  }
  say("Two letters plated — keep going! ⭐");
} else if (shot === "picture") {
  state = freshState();
  state.score = 415; state.combo = 6; state.bestCombo = 6; state.served = 7;
  show("play");
  state.order = {
    item: MENU.find((m) => m.word === "MUFFIN"), kind: "picture",
    progress: 0, patience: 0.78, patienceStep: 0, comboAtStart: 6,
  };
  renderOrder();
  state.order.patience = 0.78;
  $("patience-fill").style.width = "78%";
  say("A picture order! What is that dish called…? 📸");
} else if (shot === "end") {
  state = freshState();
  state.score = 860; state.served = 12; state.bestCombo = 9; state.missed = 3;
  endGame();
} else {
  show("title");
}
