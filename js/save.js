/* Knock It Off: saving, loading, export/import. Everything is wrapped because storage can be unavailable. */
(function (G) {
  const Cat = (G.Cat = G.Cat || {});
  const KEY = "knock-it-off.save.v1";

  Cat.save = function (S) {
    S.lastSeen = Date.now();
    try { localStorage.setItem(KEY, JSON.stringify(S)); return true; } catch (e) { return false; }
  };

  function clean(o) {
    const base = Cat.newState(0);
    const S = Object.assign(base, o);
    S.owned = Object.assign({}, o.owned); S.bought = Object.assign({}, o.bought);
    for (const k of ["knocked", "treats", "totalTreats", "mischief", "lives", "ms"]) if (typeof S[k] !== "number" || !isFinite(S[k]) || S[k] < 0) S[k] = base[k];
    S.mischief = Math.min(1, S.mischief);
    return S;
  }

  Cat.load = function () {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return null;
      return clean(JSON.parse(raw));
    } catch (e) { return null; }
  };

  Cat.wipe = function () { try { localStorage.removeItem(KEY); } catch (e) {} };

  Cat.exportCode = function (S) { return btoa(unescape(encodeURIComponent(JSON.stringify(S)))); };
  Cat.importCode = function (code) {
    try { return clean(JSON.parse(decodeURIComponent(escape(atob(code.trim()))))); } catch (e) { return null; }
  };
})(typeof window !== "undefined" ? window : globalThis);
