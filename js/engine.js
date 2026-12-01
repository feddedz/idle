/* Knock It Off: game rules. Pure logic, no DOM. Runs in the browser and in Node (tests/sim.js). */
(function (G) {
  const Cat = (G.Cat = G.Cat || {});

  /* UI/visuals plug into these. */
  Cat.hooks = { log: function () {}, knocks: function () {}, finale: function () {}, bought: function () {} };

  const GLOBAL_TARGETS = ["knock", "charm", "effort", "clickKnock", "clickCharm"];
  const byId = (list) => list.reduce((m, x) => ((m[x.id] = x), m), {});
  const TIER = byId(Cat.TIERS);
  const PROJECT = byId(Cat.PROJECTS);
  Cat.tier = (id) => TIER[id];
  Cat.project = (id) => PROJECT[id];

  /* ---------- formatting ---------- */
  const SUFFIX = ["", "K", "M", "B", "T", "Qa", "Qi", "Sx", "Sp", "Oc", "No", "Dc"];
  Cat.fmt = function (n, dec) {
    if (!isFinite(n)) return "∞";
    if (n < 0) return "-" + Cat.fmt(-n, dec);
    if (n < 1000) {
      if (dec) return n.toFixed(dec);
      return n < 10 && n % 1 > 0.0001 ? n.toFixed(1) : Math.floor(n).toString();
    }
    const i = Math.min(SUFFIX.length - 1, Math.floor(Math.log10(n) / 3));
    return (n / Math.pow(1000, i)).toFixed(2) + SUFFIX[i];
  };

  /* ---------- state ---------- */
  Cat.newState = function (lives) {
    return {
      v: 1, knocked: 0, treats: 0, totalTreats: 0, mischief: 0.3,
      owned: {}, bought: {}, lives: lives || 0,
      ms: 0, time: 0, clicks: 0, flavorT: 0, nextFlavor: 14,
      finale: false, ended: false, lastSeen: Date.now()
    };
  };

  /* ---------- derived numbers ---------- */
  Cat.mults = function (S) {
    const a = { knock: 1, charm: 1, effort: 1, clickKnock: 1, clickCharm: 1, tier: {} };
    for (const p of Cat.PROJECTS) {
      if (!S.bought[p.id] || p.effect.type !== "mult") continue;
      const t = p.effect.target;
      if (GLOBAL_TARGETS.indexOf(t) >= 0) a[t] *= p.effect.value;
      else a.tier[t] = (a.tier[t] || 1) * p.effect.value;
    }
    a.effort *= Math.pow(1.5, S.lives); /* each Life used: +50% to everything */
    return a;
  };

  Cat.tierEffort = function (S, id, a) {
    a = a || Cat.mults(S);
    return TIER[id].eff * (a.tier[id] || 1) * a.effort;
  };

  Cat.rates = function (S) {
    const a = Cat.mults(S);
    let effort = 0;
    for (const t of Cat.TIERS) effort += (S.owned[t.id] || 0) * Cat.tierEffort(S, t.id, a);
    return {
      effort: effort,
      knockPerSec: effort * S.mischief * a.knock,
      treatPerSec: effort * (1 - S.mischief) * a.charm,
      clickKnock: a.clickKnock * Math.pow(1.5, S.lives),
      clickCharm: a.clickCharm * Math.pow(1.5, S.lives)
    };
  };

  Cat.tierUnlocked = function (S, id) {
    if (id === "kitten") return true;
    for (const p of Cat.PROJECTS) if (S.bought[p.id] && p.effect.type === "unlock" && p.effect.tier === id) return true;
    return false;
  };

  Cat.phase = function (S) {
    let ph = 0;
    for (const t of Cat.TIERS) if (Cat.tierUnlocked(S, t.id)) ph = Math.max(ph, t.phase);
    return ph;
  };

  Cat.tierCost = function (S, id, qty) {
    const t = TIER[id];
    let n = S.owned[id] || 0, sum = 0;
    for (let i = 0; i < qty; i++) sum += Math.ceil(t.base * Math.pow(t.growth, n + i));
    return sum;
  };

  /* How many can we afford (up to cap)? */
  Cat.maxAffordable = function (S, id, cap) {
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

  Cat.mood = function (S) {
    let m = Cat.MOODS[0][1];
    for (const row of Cat.MOODS) if (S.knocked >= row[0]) m = row[1];
    return m;
  };

  Cat.pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  Cat.knockLabel = (S) => Cat.pick(Cat.KNOCKS[Cat.phase(S)]);

  /* ---------- projects ---------- */
  Cat.reqMet = function (S, r) {
    if (!r) return true;
    if (r.k && S.knocked < r.k) return false;
    if (r.t && S.totalTreats < r.t) return false;
    if (r.own && (S.owned[r.own[0]] || 0) < r.own[1]) return false;
    if (r.has && !S.bought[r.has]) return false;
    return true;
  };

  Cat.availableProjects = function (S) {
    return Cat.PROJECTS.filter((p) => !S.bought[p.id] && Cat.reqMet(S, p.req));
  };

  Cat.describe = function (e) {
    if (e.type === "unlock") return "Unlocks " + TIER[e.tier].plural;
    if (e.type === "end") return "Ends everything. Probably.";
    const v = "×" + e.value;
    switch (e.target) {
      case "knock": return "Mischief knocks " + v + " as many things";
      case "charm": return "Charm earns " + v + " as many treats";
      case "effort": return "All paws " + v + " stronger";
      case "clickKnock": return "Knocking clicks " + v + " as effective";
      case "clickCharm": return "Adorable clicks " + v + " as effective";
      default: return TIER[e.target].plural + " " + v + " stronger";
    }
  };

  /* ---------- actions ---------- */
  Cat.clickKnock = function (S) {
    const n = Cat.rates(S).clickKnock;
    S.knocked += n; S.clicks++;
    Cat.hooks.knocks(n, true);
    Cat.checkMilestones(S);
    return n;
  };

  Cat.clickCharm = function (S) {
    const n = Cat.rates(S).clickCharm;
    S.treats += n; S.totalTreats += n; S.clicks++;
    return n;
  };

  Cat.setMischief = function (S, v) { S.mischief = Math.max(0, Math.min(1, v)); };

  Cat.buyTier = function (S, id, qty) {
    if (!Cat.tierUnlocked(S, id)) return 0;
    const q = qty === "max" ? Cat.maxAffordable(S, id) : qty;
    if (q < 1) return 0;
    const cost = Cat.tierCost(S, id, q);
    if (S.treats < cost) return 0;
    S.treats -= cost;
    const before = S.owned[id] || 0;
    S.owned[id] = before + q;
    const t = TIER[id];
    if (before === 0) Cat.hooks.log(t.blurb);
    else if (Math.floor((before + q) / 25) > Math.floor(before / 25)) Cat.hooks.log("You now have " + (before + q) + " " + t.plural + ". They have started whispering.");
    Cat.hooks.bought();
    return q;
  };

  Cat.buyProject = function (S, id) {
    const p = PROJECT[id];
    if (!p || S.bought[id] || !Cat.reqMet(S, p.req) || S.treats < p.cost) return false;
    S.treats -= p.cost;
    S.bought[id] = 1;
    Cat.hooks.log(p.name + ". " + p.text);
    if (p.effect.type === "end") { S.finale = true; Cat.hooks.finale(); }
    Cat.hooks.bought();
    return true;
  };

  Cat.completeEnding = function (S) { S.finale = false; S.ended = true; };

  /* Start over with one more Life: +50% to all paw power, forever. */
  Cat.rebirth = function (S) {
    const n = Cat.newState(S.lives + 1);
    n.mischief = S.mischief;
    return n;
  };

  /* ---------- time ---------- */
  Cat.checkMilestones = function (S) {
    while (S.ms < Cat.MILESTONES.length && S.knocked >= Cat.MILESTONES[S.ms][0]) {
      Cat.hooks.log(Cat.MILESTONES[S.ms][1]);
      S.ms++;
    }
  };

  Cat.tick = function (S, dt) {
    if (S.finale || S.ended) return Cat.rates(S);
    const r = Cat.rates(S);
    const k = r.knockPerSec * dt, t = r.treatPerSec * dt;
    S.knocked += k; S.treats += t; S.totalTreats += t; S.time += dt;
    if (k > 0) Cat.hooks.knocks(k, false);
    Cat.checkMilestones(S);
    S.flavorT += dt;
    if (S.flavorT >= S.nextFlavor) {
      S.flavorT = 0; S.nextFlavor = 14 + Math.random() * 16;
      Cat.hooks.log(Cat.pick(Cat.FLAVOR[Cat.phase(S)]));
    }
    return r;
  };

  /* Time spent away counts at half speed, up to 8 hours. */
  Cat.offline = function (S, secs) {
    secs = Math.min(secs, 8 * 3600);
    const r = Cat.rates(S);
    const k = r.knockPerSec * secs * 0.5, t = r.treatPerSec * secs * 0.5;
    S.knocked += k; S.treats += t; S.totalTreats += t;
    Cat.checkMilestones(S);
    return { knocked: k, treats: t, secs: secs };
  };

  Cat.progress = (S) => Math.max(0, Math.min(1, Math.log10(Math.max(1, S.knocked)) / 12));
})(typeof window !== "undefined" ? window : globalThis);
