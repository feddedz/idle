/* Knock It Off: DOM. Builds the panels once, then only updates text that changed. */
(function (G) {
  const Game = (G.Game = G.Game || {});
  const UI = (Game.UI = {});
  const $ = (id) => document.getElementById(id);
  const fmt = Game.fmt;

  const cache = new Map();
  function setText(el, str) {
    if (cache.get(el) === str) return;
    cache.set(el, str);
    el.textContent = str;
  }

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  let qty = 1;
  const tierEls = {};
  let projKey = "";
  let lastPhase = -1;

  /* ---------- console ---------- */
  UI.log = function (msg) {
    const box = $("console");
    const line = el("div", "", msg);
    box.insertBefore(line, box.firstChild);
    while (box.children.length > 7) box.removeChild(box.lastChild);
  };

  /* ---------- build ---------- */
  UI.build = function () {
    const host = $("tiers");
    host.innerHTML = "";
    for (const t of Game.TIERS) {
      const card = el("div", "tier");
      card.hidden = true;
      const head = el("div", "tier-head");
      const name = el("b", "", t.name);
      const owned = el("span", "owned", "×0");
      head.append(name, owned);
      const blurb = el("div", "blurb", t.blurb);
      const canvas = el("canvas", "box");
      canvas.setAttribute("aria-hidden", "true");
      const buy = el("button", "btn buy");
      buy.type = "button";
      buy.addEventListener("click", () => { Game.buyTier(Game.game.S, t.id, qty); UI.update(); });
      const per = el("div", "rate");
      card.append(head, blurb, canvas, buy, per);
      host.appendChild(card);
      tierEls[t.id] = { card: card, owned: owned, buy: buy, per: per };
      Game.Visuals.createBox(canvas, t);
    }

    document.querySelectorAll(".chip").forEach((b) => {
      b.addEventListener("click", () => {
        qty = b.dataset.qty === "max" ? "max" : parseInt(b.dataset.qty, 10);
        document.querySelectorAll(".chip").forEach((c) => c.classList.toggle("on", c === b));
        UI.update();
      });
    });

    $("knockBtn").addEventListener("click", () => {
      Game.clickKnock(Game.game.S);
      setText($("last"), "Just created: " + Game.madeLabel(Game.game.S) + ".");
      UI.update();
    });
    $("charmBtn").addEventListener("click", () => { Game.clickCharm(Game.game.S); UI.update(); });
    $("oppBtn").addEventListener("click", () => { Game.takeOpp(Game.game.S); UI.update(); });

    $("mischief").addEventListener("input", (e) => {
      Game.setMischief(Game.game.S, e.target.value / 100);
      UI.update();
    });

    document.addEventListener("keydown", (e) => {
      if (e.target && /^(TEXTAREA|INPUT)$/.test(e.target.tagName)) return;
      if (e.repeat || e.metaKey || e.ctrlKey) return;
      if (e.key === "c" || e.key === "C") $("knockBtn").click();
      else if (e.key === "i" || e.key === "I") $("charmBtn").click();
    });
  };

  /* ---------- projects ---------- */
  function renderProjects(S, list) {
    const host = $("projects");
    host.innerHTML = "";
    for (const p of list) {
      const b = el("button", "proj");
      b.type = "button";
      b.dataset.id = p.id;
      const top = el("span", "ptop");
      top.append(el("span", "pname", p.name), el("span", "pcost", fmt(p.cost) + " approval"));
      b.append(top, el("span", "ptext", p.text), el("span", "peff", Game.describe(p.effect)));
      if (p.effect.type === "end") b.classList.add("final");
      b.addEventListener("click", () => { Game.buyProject(Game.game.S, p.id); UI.update(); });
      host.appendChild(b);
    }
    $("noProjects").hidden = list.length > 0;
  }

  /* ---------- update ---------- */
  UI.update = function () {
    const S = Game.game.S, V = Game.Visuals;
    const r = Game.rates(S);

    setText($("knocked"), fmt(S.knocked));
    setText($("treats"), fmt(S.treats));
    setText($("knockRate"), "+" + fmt(r.knockPerSec, r.knockPerSec < 10 ? 1 : 0) + " / sec");
    setText($("treatRate"), "+" + fmt(r.treatPerSec, r.treatPerSec < 10 ? 1 : 0) + " / sec");
    setText($("knockGain"), "+" + fmt(r.clickKnock));
    setText($("charmGain"), "+" + fmt(r.clickCharm) + " approval");

    const m = Math.round(S.mischief * 100);
    setText($("pMischief"), m + "%");
    setText($("pCharm"), 100 - m + "%");
    if (document.activeElement !== $("mischief")) $("mischief").value = m;

    const opp = S.oppLeft > 0;
    $("oppBtn").hidden = !opp;
    if (opp) setText($("oppBtn"), "Management is walking by. Look busy! (" + Math.ceil(S.oppLeft) + "s)");

    const ph = Game.phase(S);
    if (ph !== lastPhase) {
      if (lastPhase >= 0) UI.log("New era: " + Game.PHASES[ph] + ". New department. Same paperwork.");
      lastPhase = ph; V.setPhase(ph);
    }
    setText($("phase"), Game.PHASES[ph]);
    setText($("mood"), Game.mood(S));
    $("bar").style.width = (Game.progress(S) * 100).toFixed(1) + "%";

    for (const t of Game.TIERS) {
      const e = tierEls[t.id];
      const unlocked = Game.tierUnlocked(S, t.id);
      const own = S.owned[t.id] || 0;
      const show = unlocked;
      if (e.card.hidden === show) e.card.hidden = !show;
      if (!show) continue;
      let q = qty === "max" ? Math.max(1, Game.maxAffordable(S, t.id)) : qty;
      const cost = Game.tierCost(S, t.id, q);
      setText(e.owned, "×" + own);
      setText(e.buy, "Hire " + (q > 1 ? q + " " + t.plural : t.name) + " · " + fmt(cost) + " approval");
      e.buy.disabled = S.treats < cost;
      const each = Game.tierEffort(S, t.id);
      setText(e.per, "Each: " + fmt(each, each < 10 ? 1 : 0) + " effort/sec · Total: " + fmt(each * own));
      V.setCount(t.id, own);
    }

    const avail = Game.availableProjects(S);
    const key = avail.map((p) => p.id).join(",");
    if (key !== projKey) { projKey = key; renderProjects(S, avail); }
    $("projects").querySelectorAll(".proj").forEach((b) => {
      const p = Game.project(b.dataset.id);
      b.disabled = S.treats < p.cost;
    });
  };

  /* ---------- ending ---------- */
  UI.showEnd = function (S, onAgain) {
    const mins = Math.round(S.time / 60);
    $("endStats").textContent = "Things that exist: " + fmt(S.knocked) + " · Time: " + (mins < 90 ? mins + " min" : (mins / 60).toFixed(1) + " h") + " · Promotions: " + S.lives;
    $("end").hidden = false;
    $("againBtn").onclick = () => { $("end").hidden = true; onAgain(); };
  };
  UI.hideEnd = function () { $("end").hidden = true; };

  /* ---------- save panel ---------- */
  UI.bindSave = function (api) {
    let armed = false;
    $("exportBtn").addEventListener("click", () => { $("saveText").value = Game.exportCode(Game.game.S); $("saveText").select(); setText($("saveMsg"), "Copy this code and keep it somewhere safe."); });
    $("importBtn").addEventListener("click", () => {
      const S = Game.importCode($("saveText").value);
      if (!S) { setText($("saveMsg"), "That code didn't work."); return; }
      api.replace(S); setText($("saveMsg"), "Loaded.");
    });
    $("resetBtn").addEventListener("click", () => {
      const b = $("resetBtn");
      if (!armed) { armed = true; b.textContent = "Really? Click again."; setTimeout(() => { armed = false; b.textContent = "Erase everything"; }, 3500); return; }
      armed = false; b.textContent = "Erase everything"; api.reset();
    });
  };

  UI.resetView = function () {
    $("console").innerHTML = "";
    projKey = ""; lastPhase = -1; cache.clear();
    for (const t of Game.TIERS) tierEls[t.id].card.hidden = true;
  };
})(typeof window !== "undefined" ? window : globalThis);
