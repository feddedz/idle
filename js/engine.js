/* Let There Be: game rules. Pure logic, no DOM. Runs in the browser and in Node (tests/sim.js). */
(function (G) {
  const Game = (G.Game = G.Game || {});

  /* UI/visuals plug into these. */
  Game.hooks = { log: function () {}, knocks: function () {}, finale: function () {}, bought: function () {} };

  const GLOBAL_TARGETS = ["knock", "charm", "effort", "clickKnock", "clickCharm"];
  const byId = (list) => list.reduce((m, x) => ((m[x.id] = x), m), {});
  const TIER = byId(Game.TIERS);
  const PROJECT = byId(Game.PROJECTS);
  Game.tier = (id) => TIER[id];
  Game.project = (id) => PROJECT[id];

  /* ---------- formatting ---------- */
  const SUFFIX = ["", "K", "M", "B", "T", "Qa", "Qi", "Sx", "Sp", "Oc", "No", "Dc"];
  Game.fmt = function (n, dec) {
    if (!isFinite(n)) return "∞";
    if (n < 0) return "-" + Game.fmt(-n, dec);
    if (n < 1000) {
      if (dec) return n.toFixed(dec);
      return n < 10 && n % 1 > 0.0001 ? n.toFixed(1) : Math.floor(n).toString();
    }
    const i = Math.min(SUFFIX.length - 1, Math.floor(Math.log10(n) / 3));
    return (n / Math.pow(1000, i)).toFixed(2) + SUFFIX[i];
  };

  /* ---------- state ---------- */
  Game.newState = function (lives) {
    return {
      v: 1, knocked: 0, treats: 0, totalTreats: 0, mischief: 0.3,
      owned: {}, bought: {}, lives: lives || 0,
      ms: 0, time: 0, clicks: 0, flavorT: 0, nextFlavor: 14,
      finale: false, ended: false, oppLeft: 0, nextOpp: 90, lastSeen: Date.now()
    };
  };

  /* ---------- derived numbers ---------- */
  Game.mults = function (S) {
    const a = { knock: 1, charm: 1, effort: 1, clickKnock: 1, clickCharm: 1, tier: {} };
    for (const p of Game.PROJECTS) {
      if (!S.bought[p.id] || p.effect.type !== "mult") continue;
      const t = p.effect.target;
      if (GLOBAL_TARGETS.indexOf(t) >= 0) a[t] *= p.effect.value;
      else a.tier[t] = (a.tier[t] || 1) * p.effect.value;
    }
    a.effort *= Math.pow(1.5, S.lives); /* each Life used: +50% to everything */
    return a;
  };

  Game.tierEffort = function (S, id, a) {
    a = a || Game.mults(S);
    return TIER[id].eff * (a.tier[id] || 1) * a.effort;
  };

  Game.rates = function (S) {
    const a = Game.mults(S);
    let effort = 0;
    for (const t of Game.TIERS) effort += (S.owned[t.id] || 0) * Game.tierEffort(S, t.id, a);
    return {
      effort: effort,
      knockPerSec: effort * S.mischief * a.knock,
      treatPerSec: effort * (1 - S.mischief) * a.charm,
      clickKnock: a.clickKnock * Math.pow(1.5, S.lives),
      clickCharm: a.clickCharm * Math.pow(1.5, S.lives)
    };
  };

  Game.tierUnlocked = function (S, id) {
    if (id === Game.TIERS[0].id) return true;
    for (const p of Game.PROJECTS) if (S.bought[p.id] && p.effect.type === "unlock" && p.effect.tier === id) return true;
    return false;
  };

  Game.phase = function (S) {
    let ph = 0;
    for (const t of Game.TIERS) if (Game.tierUnlocked(S, t.id)) ph = Math.max(ph, t.phase);
    return ph;
  };

  Game.tierCost = function (S, id, qty) {
    const t = TIER[id];
    let n = S.owned[id] || 0, sum = 0;
    for (let i = 0; i < qty; i++) sum += Math.ceil(t.base * Math.pow(t.growth, n + i));
    return sum;
  };

  /* How many can we afford (up to cap)? */
  Game.maxAffordable = function (S, id, cap) {
    const t = TIER[id];
    let n = S.owned[id] || 0, left = S.treats, q = 0;
    cap = cap || 1000;
    while (q < cap) {
      const c = Math.ceil(t.base * Math.pow(t.growth, n + q));
      if (c > left) break;
      left -= c; q++;
    }
    return q;
  };

  Game.mood = function (S) {
    let m = Game.MOODS[0][1];
    for (const row of Game.MOODS) if (S.knocked >= row[0]) m = row[1];
    return m;
  };

  Game.pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  Game.madeLabel = (S) => Game.pick(Game.MADE[Game.phase(S)]);

  /* ---------- projects ---------- */
  Game.reqMet = function (S, r) {
    if (!r) return true;
    if (r.k && S.knocked < r.k) return false;
    if (r.t && S.totalTreats < r.t) return false;
    if (r.own && (S.owned[r.own[0]] || 0) < r.own[1]) return false;
    if (r.has && !S.bought[r.has]) return false;
    return true;
  };

  Game.availableProjects = function (S) {
    return Game.PROJECTS.filter((p) => !S.bought[p.id] && Game.reqMet(S, p.req));
  };

  Game.describe = function (e) {
    if (e.type === "unlock") return "Unlocks " + TIER[e.tier].plural;
    if (e.type === "end") return "Finishes the universe. Probably.";
    const v = "×" + e.value;
    switch (e.target) {
      case "knock": return "Creating makes " + v + " as many things";
      case "charm": return "Lobbying earns " + v + " as much approval";
      case "effort": return "All staff " + v + " stronger";
      case "clickKnock": return "Create clicks " + v + " as effective";
      case "clickCharm": return "Impress clicks " + v + " as effective";
      default: return TIER[e.target].plural + " " + v + " stronger";
    }
  };

  /* ---------- actions ---------- */
  Game.clickKnock = function (S) {
    const n = Game.rates(S).clickKnock;
    S.knocked += n; S.clicks++;
    Game.hooks.knocks(n, true);
    Game.checkMilestones(S);
    return n;
  };

  Game.clickCharm = function (S) {
    const n = Game.rates(S).clickCharm;
    S.treats += n; S.totalTreats += n; S.clicks++;
    return n;
  };

  Game.setMischief = function (S, v) { S.mischief = Math.max(0, Math.min(1, v)); };

  Game.buyTier = function (S, id, qty) {
    if (!Game.tierUnlocked(S, id)) return 0;
    const q = qty === "max" ? Game.maxAffordable(S, id) : qty;
    if (q < 1) return 0;
    const cost = Game.tierCost(S, id, q);
    if (S.treats < cost) return 0;
    S.treats -= cost;
    const before = S.owned[id] || 0;
    S.owned[id] = before + q;
    const t = TIER[id];
    if (before === 0) Game.hooks.log(t.blurb);
    else if (Math.floor((before + q) / 25) > Math.floor(before / 25)) Game.hooks.log("You now have " + (before + q) + " " + t.plural + ". They have started their own Slack channel.");
    Game.hooks.bought();
    return q;
  };

  Game.buyProject = function (S, id) {
    const p = PROJECT[id];
    if (!p || S.bought[id] || !Game.reqMet(S, p.req) || S.treats < p.cost) return false;
    S.treats -= p.cost;
    S.bought[id] = 1;
    Game.hooks.log(p.name + ". " + p.text);
    if (p.effect.type === "end") { S.finale = true; Game.hooks.finale(); }
    Game.hooks.bought();
    return true;
  };

  Game.completeEnding = function (S) { S.finale = false; S.ended = true; };

  /* Take the next assignment: one more Promotion, +50% to everything, forever. */
  Game.rebirth = function (S) {
    const n = Game.newState(S.lives + 1);
    n.mischief = S.mischief;
    return n;
  };

  /* ---------- time ---------- */
  Game.checkMilestones = function (S) {
    while (S.ms < Game.MILESTONES.length && S.knocked >= Game.MILESTONES[S.ms][0]) {
      Game.hooks.log(Game.MILESTONES[S.ms][1]);
      S.ms++;
    }
  };

  Game.tick = function (S, dt) {
    if (S.finale || S.ended) return Game.rates(S);
    const r = Game.rates(S);
    const k = r.knockPerSec * dt, t = r.treatPerSec * dt;
    S.knocked += k; S.treats += t; S.totalTreats += t; S.time += dt;
    if (k > 0) Game.hooks.knocks(k, false);
    Game.checkMilestones(S);
    if (S.oppLeft > 0) { S.oppLeft -= dt; if (S.oppLeft <= 0) { S.oppLeft = 0; Game.hooks.log("Management walked past. You were mid-sneeze. Oh well."); } }
    else { S.nextOpp -= dt; if (S.nextOpp <= 0) { S.oppLeft = 15; S.nextOpp = 110 + Math.random() * 120; Game.hooks.log("Management is walking by! Look busy!"); } }
    S.flavorT += dt;
    if (S.flavorT >= S.nextFlavor) {
      S.flavorT = 0; S.nextFlavor = 14 + Math.random() * 16;
      Game.hooks.log(Game.pick(Game.FLAVOR[Game.phase(S)]));
    }
    return r;
  };

  /* Time spent away counts at half speed, up to 8 hours. */
  Game.offline = function (S, secs) {
    secs = Math.min(secs, 8 * 3600);
    const r = Game.rates(S);
    const k = r.knockPerSec * secs * 0.5, t = r.treatPerSec * secs * 0.5;
    S.knocked += k; S.treats += t; S.totalTreats += t;
    Game.checkMilestones(S);
    return { knocked: k, treats: t, secs: secs };
  };

  /* "Look busy": a short window where a click pays out a minute of approval. */
  Game.takeOpp = function (S) {
    if (S.oppLeft <= 0) return 0;
    const r = Game.rates(S);
    const gain = r.treatPerSec * 60 + r.clickCharm * 25;
    S.treats += gain; S.totalTreats += gain; S.oppLeft = 0;
    Game.hooks.log("You looked extraordinarily busy. Management nodded. +" + Game.fmt(gain) + " approval.");
    return gain;
  };

  Game.GOAL = PROJECT.final.req.k;
  Game.progress = (S) => Math.max(0, Math.min(1, Math.log10(Math.max(1, S.knocked)) / Math.log10(Game.GOAL)));
})(typeof window !== "undefined" ? window : globalThis);
