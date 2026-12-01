/* Knock It Off: boot, game loop, wiring. */
(function (G) {
  const Cat = G.Cat, V = Cat.Visuals, UI = Cat.UI;
  Cat.game = { S: null };

  /* hooks: engine -> UI / visuals */
  Cat.hooks.log = (m) => UI.log(m);
  Cat.hooks.knocks = (n, click) => { if (click) V.swat(); else V.queueKnocks(n); };
  Cat.hooks.bought = () => UI.update();
  Cat.hooks.finale = () => startFinale();

  function startFinale() {
    const S = Cat.game.S;
    V.startFinale(function () {
      Cat.completeEnding(S);
      Cat.save(S);
      UI.showEnd(S, again);
    });
    Cat.FINALE.forEach(function (row) {
      setTimeout(function () { if (Cat.game.S === S && S.finale) UI.log(row[1]); }, row[0] * 1000);
    });
  }

  function again() {
    Cat.game.S = Cat.rebirth(Cat.game.S);
    UI.resetView(); V.scene.pile.length = 0; V.scene.falling.length = 0;
    UI.log("Another life. The shelf is back. Of course the shelf is back.");
    Cat.save(Cat.game.S); UI.update();
  }

  function replace(S) {
    Cat.game.S = S; UI.resetView(); UI.hideEnd(); UI.update(); Cat.save(S);
  }

  function boot() {
    V.refreshColors();
    if (window.matchMedia) {
      const mq = window.matchMedia("(prefers-color-scheme: dark)");
      (mq.addEventListener ? mq.addEventListener.bind(mq, "change") : mq.addListener.bind(mq))(V.refreshColors);
    }
    UI.build();
    V.initScene(document.getElementById("scene"));

    const saved = Cat.load();
    Cat.game.S = saved || Cat.newState(0);
    const S = Cat.game.S;

    if (saved) {
      const away = (Date.now() - (saved.lastSeen || Date.now())) / 1000;
      if (away > 60 && !S.ended && !S.finale) {
        const got = Cat.offline(S, away);
        UI.log("You were away. The cats kept at it and knocked off about " + Cat.fmt(got.knocked) + " things without you.");
      } else UI.log("Welcome back. The shelf missed you.");
    } else {
      UI.log("There is a shelf. On the shelf, a mug. You have a paw. The rest is destiny.");
    }

    UI.bindSave({ reset: function () { Cat.wipe(); replace(Cat.newState(0)); UI.log("Everything is gone. You are a kitten again. Look at that: a mug."); }, replace: replace });
    UI.update();

    if (S.ended) UI.showEnd(S, again);
    else if (S.finale) startFinale();

    /* game logic runs on a timer so it keeps going in background tabs */
    let last = performance.now();
    setInterval(function () {
      const now = performance.now();
      let dt = (now - last) / 1000; last = now;
      if (dt > 3) { Cat.offline(Cat.game.S, dt); dt = 0; } /* tab was asleep */
      Cat.tick(Cat.game.S, dt);
    }, 100);

    setInterval(UI.update, 100);
    setInterval(function () { Cat.save(Cat.game.S); }, 10000);
    document.addEventListener("visibilitychange", function () { if (document.hidden) Cat.save(Cat.game.S); });
    window.addEventListener("beforeunload", function () { Cat.save(Cat.game.S); });

    requestAnimationFrame(function loop(now) { V.frame(now); requestAnimationFrame(loop); });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})(window);
