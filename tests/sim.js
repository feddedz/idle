/* Balance simulator: a simple bot plays Knock It Off and reports pacing.
 * Run: node tests/sim.js [clicksPerSecondForFirstTwoMinutes] */
const path = require("path");
require(path.join(__dirname, "../js/data.js"));
require(path.join(__dirname, "../js/engine.js"));
const Cat = globalThis.Cat;
Cat.hooks.log = () => {};

const cps = Number(process.argv[2] || 3);
const S = Cat.newState(Number(process.argv[3] || 0));
const dt = 0.5;
const marks = [];
let t = 0, lastPhase = -1, lastBuy = 0;

function roi(id) {
  const q = 1;
  return Cat.tierEffort(S, id) / Cat.tierCost(S, id, q);
}

function setSlider() {
  const own = (id) => S.owned[id] || 0;
  let m = 0.15;
  if (Cat.tierUnlocked(S, "pigeon")) m = 0.45;
  if (Cat.tierUnlocked(S, "tabby")) m = 0.6;
  if (own("tabby") >= 6) m = 0.8;
  const finalP = Cat.project("table");
  if (S.knocked >= finalP.req.k && S.treats < finalP.cost) m = 0.25; /* bank treats for the finale */
  if (S.treats >= finalP.cost && S.knocked < finalP.req.k) m = 1;
  Cat.setMischief(S, m);
}

while (t < 6 * 3600 && !S.finale) {
  setSlider();
  if (t < 120) for (let i = 0; i < cps * dt; i++) { if (S.treats < 60 || S.knocked > 3 * S.totalTreats) Cat.clickCharm(S); else Cat.clickKnock(S); }
  Cat.tick(S, dt);

  let progress = true;
  while (progress) {
    progress = false;
    const avail = Cat.availableProjects(S).sort((a, b) => a.cost - b.cost);
    for (const p of avail) if (Cat.buyProject(S, p.id)) { progress = true; break; }
    if (progress) continue;
    const cheapest = avail[0];
    let best = null, bestRoi = 0;
    for (const tr of Cat.TIERS) {
      if (!Cat.tierUnlocked(S, tr.id)) continue;
      const r = roi(tr.id);
      if (r > bestRoi) { bestRoi = r; best = tr; }
    }
    if (best) {
      const c = Cat.tierCost(S, best.id, 1);
      const saving = cheapest && cheapest.cost > c * 4 && cheapest.cost < S.treats * 8 && cheapest.cost < c * 40;
      if (!saving && S.treats >= c) { Cat.buyTier(S, best.id, 1); progress = true; }
    }
  }
  const ph = Cat.phase(S);
  if (ph !== lastPhase) { lastPhase = ph; marks.push([t, "enter " + Cat.PHASES[ph]]); }
  t += dt;
}

const fmtT = (s) => (s >= 3600 ? (s / 3600).toFixed(2) + " h" : (s / 60).toFixed(1) + " min");
for (const m of marks) console.log(fmtT(m[0]).padStart(10), " ", m[1]);
console.log(S.finale ? "FINISHED in " + fmtT(t) : "DID NOT FINISH in " + fmtT(t));
console.log("knocked", Cat.fmt(S.knocked), "treats", Cat.fmt(S.treats), "owned", JSON.stringify(S.owned));
