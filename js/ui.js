/* Knock It Off: DOM. Builds the panels once, then only updates text that changed. */
(function (G) {
  const Cat = (G.Cat = G.Cat || {});
  const UI = (Cat.UI = {});
  const $ = (id) => document.getElementById(id);
  const fmt = Cat.fmt;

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
    for (const t of Cat.TIERS) {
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
      buy.addEventListener("click", () => { Cat.buyTier(Cat.game.S, t.id, qty); UI.update(); });
      const per = el("div", "rate");
      card.append(head, blurb, canvas, buy, per);
      host.appendChild(card);
      tierEls[t.id] = { card: card, owned: owned, buy: buy, per: per };
      Cat.Visuals.createBox(canvas, t);
    }

    document.querySelectorAll(".chip").forEach((b) => {
      b.addEventListener("click", () => {
        qty = b.dataset.qty === "max" ? "max" : parseInt(b.dataset.qty, 10);
        document.querySelectorAll(".chip").forEach((c) => c.classList.toggle("on", c === b));
        UI.update();
      });
    });

    $("knockBtn").addEventListener("click", () => {
      Cat.clickKnock(Cat.game.S);
      setText($("last"), "Just knocked off: " + Cat.knockLabel(Cat.game.S) + ".");
      UI.update();
    });
    $("charmBtn").addEventListener("click", () => { Cat.clickCharm(Cat.game.S); UI.update(); });

    $("mischief").addEventListener("input", (e) => {
      Cat.setMischief(Cat.game.S, e.target.value / 100);
      UI.update();
    });

    document.addEventListener("keydown", (e) => {
      if (e.target && /^(TEXTAREA|INPUT)$/.test(e.target.tagName)) return;
      if (e.repeat || e.metaKey || e.ctrlKey) return;
      if (e.key === "k" || e.key === "K") $("knockBtn").click();
      else if (e.key === "a" || e.key === "A") $("charmBtn").click();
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
      top.append(el("span", "pname", p.name), el("span", "pcost", fmt(p.cost) + " treats"));
      b.append(top, el("span", "ptext", p.text), el("span", "peff", Cat.describe(p.effect)));
      if (p.effect.type === "end") b.classList.add("final");
      b.addEventListener("click", () => { Cat.buyProject(Cat.game.S, p.id); UI.update(); });
      host.appendChild(b);
    }
    $("noProjects").hidden = list.length > 0;
  }

  /* ---------- update ---------- */
  UI.update = function () {
    const S = Cat.game.S, V = Cat.Visuals;
    const r = Cat.rates(S);

    setText($("knocked"), fmt(S.knocked));
    setText($("treats"), fmt(S.treats));
    setText($("knockRate"), "+" + fmt(r.knockPerSec, r.knockPerSec < 10 ? 1 : 0) + " / sec");
    setText($("treatRate"), "+" + fmt(r.treatPerSec, r.treatPerSec < 10 ? 1 : 0) + " / sec");
    setText($("knockGain"), "+" + fmt(r.clickKnock));
    setText($("charmGain"), "+" + fmt(r.clickCharm) + " treat" + (r.clickCharm === 1 ? "" : "s"));

    const m = Math.round(S.mischief * 100);
    setText($("pMischief"), m + "%");
    setText($("pCharm"), 100 - m + "%");
    if (document.activeElement !== $("mischief")) $("mischief").value = m;

    const ph = Cat.phase(S);
    if (ph !== lastPhase) {
      if (lastPhase >= 0) UI.log("You have arrived at " + Cat.PHASES[ph] + ". It, too, has shelves.");
      lastPhase = ph; V.setPhase(ph);
    }
    setText($("phase"), Cat.PHASES[ph]);
    setText($("mood"), Cat.mood(S));
    $("bar").style.width = (Cat.progress(S) * 100).toFixed(1) + "%";

    for (const t of Cat.TIERS) {
      const e = tierEls[t.id];
      const unlocked = Cat.tierUnlocked(S, t.id);
      const own = S.owned[t.id] || 0;
      const show = unlocked;
      if (e.card.hidden === show) e.card.hidden = !show;
      if (!show) continue;
      let q = qty === "max" ? Math.max(1, Cat.maxAffordable(S, t.id)) : qty;
      const cost = Cat.tierCost(S, t.id, q);
      setText(e.owned, "×" + own);
      setText(e.buy, "Hire " + (q > 1 ? q + " " + t.plural : t.name) + " · " + fmt(cost) + " treats");
      e.buy.disabled = S.treats < cost;
      const each = Cat.tierEffort(S, t.id);
      setText(e.per, "Each: " + fmt(each, each < 10 ? 1 : 0) + " paw power/sec · Total: " + fmt(each * own));
      V.setCount(t.id, own);
    }

    const avail = Cat.availableProjects(S);
    const key = avail.map((p) => p.id).join(",");
    if (key !== projKey) { projKey = key; renderProjects(S, avail); }
    $("projects").querySelectorAll(".proj").forEach((b) => {
      const p = Cat.project(b.dataset.id);
      b.disabled = S.treats < p.cost;
    });
  };

  /* ---------- ending ---------- */
  UI.showEnd = function (S, onAgain) {
    const mins = Math.round(S.time / 60);
    $("endStats").textContent = "Things knocked: " + fmt(S.knocked) + " · Time: " + (mins < 90 ? mins + " min" : (mins / 60).toFixed(1) + " h") + " · Lives used: " + S.lives;
    $("end").hidden = false;
    $("againBtn").onclick = () => { $("end").hidden = true; onAgain(); };
  };
  UI.hideEnd = function () { $("end").hidden = true; };

  /* ---------- save panel ---------- */
  UI.bindSave = function (api) {
    let armed = false;
    $("exportBtn").addEventListener("click", () => { $("saveText").value = Cat.exportCode(Cat.game.S); $("saveText").select(); setText($("saveMsg"), "Copy this code and keep it somewhere safe."); });
    $("importBtn").addEventListener("click", () => {
      const S = Cat.importCode($("saveText").value);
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
    for (const t of Cat.TIERS) tierEls[t.id].card.hidden = true;
  };
})(typeof window !== "undefined" ? window : globalThis);
