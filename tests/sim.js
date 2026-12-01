/* Balance simulator: a simple bot plays Let There Be and reports pacing.
 * Run: node tests/sim.js [clicksPerSecondForFirstTwoMinutes] */
const path = require("path");
require(path.join(__dirname, "../js/data.js"));
require(path.join(__dirname, "../js/engine.js"));
const Game = globalThis.Game;
Game.hooks.log = () => {};

const cps = Number(process.argv[2] || 3);
const S = Game.newState(Number(process.argv[3] || 0));
const dt = 0.5;
const marks = [];
let t = 0, lastPhase = -1, lastBuy = 0;

function roi(id) {
  const q = 1;
  return Game.tierEffort(S, id) / Game.tierCost(S, id, q);
}

function setSlider() {
  const own = (id) => S.owned[id] || 0;
  let m = 0.15;
  if (Game.tierUnlocked(S, "planet")) m = 0.4;
  if (Game.tierUnlocked(S, "civ")) m = 0.55;
  if (Game.tierUnlocked(S, "multi")) m = 0.6;
  if (own("multi") >= 6) m = 0.8;
  const finalP = Game.project("final");
  if (S.knocked >= finalP.req.k && S.treats < finalP.cost) m = 0.25; /* bank treats for the finale */
  if (S.treats >= finalP.cost && S.knocked < finalP.req.k) m = 1;
  Game.setMischief(S, m);
}

while (t < 6 * 3600 && !S.finale) {
  setSlider();
  if (t < 120) for (let i = 0; i < cps * dt; i++) { if (S.treats < 60 || S.knocked > 3 * S.totalTreats) Game.clickCharm(S); else Game.clickKnock(S); }
  Game.tick(S, dt);

  let progress = true;
  while (progress) {
    progress = false;
    const avail = Game.availableProjects(S).sort((a, b) => a.cost - b.cost);
    for (const p of avail) if (Game.buyProject(S, p.id)) { progress = true; break; }
    if (progress) continue;
    const cheapest = avail[0];
    let best = null, bestRoi = 0;
    for (const tr of Game.TIERS) {
      if (!Game.tierUnlocked(S, tr.id)) continue;
      const r = roi(tr.id);
      if (r > bestRoi) { bestRoi = r; best = tr; }
    }
    if (best) {
      const c = Game.tierCost(S, best.id, 1);
      const saving = cheapest && cheapest.cost > c * 4 && cheapest.cost < S.treats * 8 && cheapest.cost < c * 40;
      if (!saving && S.treats >= c) { Game.buyTier(S, best.id, 1); progress = true; }
    }
  }
  const ph = Game.phase(S);
  if (ph !== lastPhase) { lastPhase = ph; marks.push([t, "enter " + Game.PHASES[ph]]); }
  t += dt;
}

const fmtT = (s) => (s >= 3600 ? (s / 3600).toFixed(2) + " h" : (s / 60).toFixed(1) + " min");
for (const m of marks) console.log(fmtT(m[0]).padStart(10), " ", m[1]);
console.log(S.finale ? "FINISHED in " + fmtT(t) : "DID NOT FINISH in " + fmtT(t));
console.log("knocked", Game.fmt(S.knocked), "treats", Game.fmt(S.treats), "owned", JSON.stringify(S.owned));
