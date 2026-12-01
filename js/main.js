/* Knock It Off: boot, game loop, wiring. */
(function (G) {
  const Game = G.Game, V = Game.Visuals, UI = Game.UI;
  Game.game = { S: null };

  /* hooks: engine -> UI / visuals */
  Game.hooks.log = (m) => UI.log(m);
  Game.hooks.knocks = (n, click) => { if (click) V.swat(); else V.queueKnocks(n); };
  Game.hooks.bought = () => UI.update();
  Game.hooks.finale = () => startFinale();

  function startFinale() {
    const S = Game.game.S;
    V.startFinale(function () {
      Game.completeEnding(S);
      Game.save(S);
      UI.showEnd(S, again);
    });
    Game.FINALE.forEach(function (row) {
      setTimeout(function () { if (Game.game.S === S && S.finale) UI.log(row[1]); }, row[0] * 1000);
    });
  }

  function again() {
    Game.game.S = Game.rebirth(Game.game.S);
    UI.resetView(); V.scene.pile.length = 0; V.scene.falling.length = 0;
    UI.log("Promoted. New clipboard. New universe. Same Management.");
    Game.save(Game.game.S); UI.update();
  }

  function replace(S) {
    Game.game.S = S; UI.resetView(); UI.hideEnd(); UI.update(); Game.save(S);
  }

  function boot() {
    V.refreshColors();
    if (window.matchMedia) {
      const mq = window.matchMedia("(prefers-color-scheme: dark)");
      (mq.addEventListener ? mq.addEventListener.bind(mq, "change") : mq.addListener.bind(mq))(V.refreshColors);
    }
    UI.build();
    V.initScene(document.getElementById("scene"));

    const saved = Game.load();
    Game.game.S = saved || Game.newState(0);
    const S = Game.game.S;

    if (saved) {
      const away = (Date.now() - (saved.lastSeen || Date.now())) / 1000;
      if (away > 60 && !S.ended && !S.finale) {
        const got = Game.offline(S, away);
        UI.log("You were away. The staff kept working and about " + Game.fmt(got.knocked) + " more things now exist.");
      } else UI.log("Welcome back. Your desk has gathered a fine layer of cosmic dust.");
    } else {
      UI.log("First day at the Department of Creation. Management is out. Nothing exists. Please make something.");
    }

    UI.bindSave({ reset: function () { Game.wipe(); replace(Game.newState(0)); UI.log("Everything is gone. You are the new intern again. Management does not recognize you."); }, replace: replace });
    UI.update();

    if (S.ended) UI.showEnd(S, again);
    else if (S.finale) startFinale();

    /* game logic runs on a timer so it keeps going in background tabs */
    let last = performance.now();
    setInterval(function () {
      const now = performance.now();
      let dt = (now - last) / 1000; last = now;
      if (dt > 3) { Game.offline(Game.game.S, dt); dt = 0; } /* tab was asleep */
      Game.tick(Game.game.S, dt);
    }, 100);

    setInterval(UI.update, 100);
    setInterval(function () { Game.save(Game.game.S); }, 10000);
    document.addEventListener("visibilitychange", function () { if (document.hidden) Game.save(Game.game.S); });
    window.addEventListener("beforeunload", function () { Game.save(Game.game.S); });

    requestAnimationFrame(function loop(now) { V.frame(now); requestAnimationFrame(loop); });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})(window);
