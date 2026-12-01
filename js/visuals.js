/* Knock It Off: monochrome canvas visuals.
 *  - Scene: a shelf, a cat, and things falling off it (and a pile on the floor).
 *  - Boxes: one little box per staff tier; owning 5 shows 3 sprites wandering around inside.
 *  - Finale: the universe, a table, and one paw.
 * Colors come from the CSS variables, so light and dark mode both work. */
(function (G) {
  const Cat = (G.Cat = G.Cat || {});
  const V = (Cat.Visuals = {});
  const TAU = Math.PI * 2;
  let FG = "#000", BG = "#fff", MUTED = "#777";

  V.refreshColors = function () {
    const cs = getComputedStyle(document.documentElement);
    FG = cs.getPropertyValue("--fg").trim() || "#000";
    BG = cs.getPropertyValue("--bg").trim() || "#fff";
    MUTED = cs.getPropertyValue("--muted").trim() || "#777";
  };

  function prep(canvas) {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return null;
    const pw = Math.round(w * dpr), ph = Math.round(h * dpr);
    if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph; }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineWidth = 1.6; ctx.lineJoin = "round"; ctx.lineCap = "round";
    ctx.strokeStyle = FG; ctx.fillStyle = BG;
    return { ctx: ctx, w: w, h: h };
  }

  /* ---------- tiny drawing helpers (origin = shape center) ---------- */
  function poly(ctx, pts, close) {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    if (close !== false) ctx.closePath();
    ctx.fill(); ctx.stroke();
  }
  function circle(ctx, x, y, r, noFill) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU);
    if (!noFill) ctx.fill();
    ctx.stroke();
  }
  function dot(ctx, x, y, r) {
    ctx.save(); ctx.fillStyle = FG; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.restore();
  }
  function line(ctx, x1, y1, x2, y2) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
  function rect(ctx, x, y, w, h) { ctx.beginPath(); ctx.rect(x, y, w, h); ctx.fill(); ctx.stroke(); }

  /* ---------- sprites for staff tiers ---------- */
  const SPRITE = {
    kitten(ctx, s) {
      poly(ctx, [[-s * 0.95, -s * 0.2], [-s * 0.8, -s * 1.35], [-s * 0.1, -s * 0.85]]);
      poly(ctx, [[s * 0.95, -s * 0.2], [s * 0.8, -s * 1.35], [s * 0.1, -s * 0.85]]);
      circle(ctx, 0, 0, s);
      dot(ctx, -s * 0.38, -s * 0.1, s * 0.12); dot(ctx, s * 0.38, -s * 0.1, s * 0.12);
      line(ctx, -s * 0.1, s * 0.25, 0, s * 0.35); line(ctx, 0, s * 0.35, s * 0.1, s * 0.25);
    },
    tom(ctx, s) {
      SPRITE.kitten(ctx, s);
      line(ctx, -s * 1.5, 0, -s * 0.85, s * 0.1); line(ctx, -s * 1.5, s * 0.4, -s * 0.85, s * 0.3);
      line(ctx, s * 1.5, 0, s * 0.85, s * 0.1); line(ctx, s * 1.5, s * 0.4, s * 0.85, s * 0.3);
      line(ctx, -s * 0.2, -s * 0.95, -s * 0.15, -s * 0.55); line(ctx, s * 0.2, -s * 0.95, s * 0.15, -s * 0.55);
    },
    cafe(ctx, s, t) {
      poly(ctx, [[-s, -s * 0.5], [s, -s * 0.5], [s * 0.7, s * 0.8], [-s * 0.7, s * 0.8]]);
      ctx.beginPath(); ctx.arc(s * 1.0, 0, s * 0.45, -1.3, 1.3); ctx.stroke();
      for (let i = -1; i <= 1; i += 2) {
        ctx.beginPath();
        for (let k = 0; k <= 6; k++) {
          const y = -s * 0.7 - k * s * 0.22, x = i * s * 0.35 + Math.sin(t * 3 + k * 0.9 + i) * s * 0.18;
          if (k === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    },
    pigeon(ctx, s, t) {
      poly(ctx, [[-s * 0.9, 0], [-s * 1.7, -s * 0.4], [-s * 1.6, s * 0.4]]);
      ctx.beginPath(); ctx.ellipse(0, 0, s * 1.1, s * 0.7, 0, 0, TAU); ctx.fill(); ctx.stroke();
      circle(ctx, s * 0.9, -s * 0.55, s * 0.42);
      poly(ctx, [[s * 1.25, -s * 0.6], [s * 1.75, -s * 0.45], [s * 1.25, -s * 0.35]]);
      dot(ctx, s * 1.0, -s * 0.65, s * 0.09);
      ctx.save(); ctx.rotate(Math.sin(t * 12) * 0.5 - 0.3);
      ctx.beginPath(); ctx.ellipse(-s * 0.2, -s * 0.1, s * 0.7, s * 0.28, -0.4, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.restore();
    },
    station(ctx, s) {
      rect(ctx, -s * 0.5, -s * 0.5, s, s);
      rect(ctx, -s * 1.9, -s * 0.3, s * 1.3, s * 0.6); rect(ctx, s * 0.6, -s * 0.3, s * 1.3, s * 0.6);
      line(ctx, -s * 1.25, -s * 0.3, -s * 1.25, s * 0.3); line(ctx, s * 1.25, -s * 0.3, s * 1.25, s * 0.3);
      line(ctx, 0, -s * 0.5, 0, -s * 1.1); circle(ctx, 0, -s * 1.25, s * 0.15);
      dot(ctx, -s * 0.18, -s * 0.05, s * 0.09); dot(ctx, s * 0.18, -s * 0.05, s * 0.09);
    },
    tabby(ctx, s, t) {
      ctx.save(); ctx.rotate(-0.35);
      ctx.beginPath(); ctx.ellipse(0, 0, s * 1.9, s * 0.45, 0, Math.PI, TAU); ctx.stroke();
      ctx.restore();
      poly(ctx, [[-s * 0.95, -s * 0.2], [-s * 0.85, -s * 1.4], [-s * 0.1, -s * 0.9]]);
      poly(ctx, [[s * 0.95, -s * 0.2], [s * 0.85, -s * 1.4], [s * 0.1, -s * 0.9]]);
      circle(ctx, 0, 0, s);
      ctx.beginPath(); ctx.arc(0, -s * 0.2, s * 0.7, 1.1, 2.0); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -s * 0.2, s * 0.7, 1.15 + 1.1, 2.0 + 1.1 - 0.3); ctx.stroke();
      line(ctx, -s * 0.5, -s * 0.15, -s * 0.2, -s * 0.15); line(ctx, s * 0.5, -s * 0.15, s * 0.2, -s * 0.15);
      ctx.save(); ctx.rotate(-0.35);
      ctx.beginPath(); ctx.ellipse(0, 0, s * 1.9, s * 0.45, 0, 0, Math.PI); ctx.stroke();
      ctx.restore();
    }
  };

  /* ---------- falling objects ---------- */
  const THING = {
    mug(ctx, s) { rect(ctx, -s * 0.7, -s * 0.8, s * 1.4, s * 1.6); ctx.beginPath(); ctx.arc(s * 0.7, 0, s * 0.5, -1.5, 1.5); ctx.stroke(); },
    plant(ctx, s) { poly(ctx, [[-s * 0.6, 0], [s * 0.6, 0], [s * 0.4, s * 0.9], [-s * 0.4, s * 0.9]]); line(ctx, 0, 0, -s * 0.6, -s); line(ctx, 0, 0, 0, -s * 1.2); line(ctx, 0, 0, s * 0.6, -s * 0.9); },
    book(ctx, s) { rect(ctx, -s * 0.9, -s * 0.6, s * 1.8, s * 1.2); line(ctx, -s * 0.6, -s * 0.6, -s * 0.6, s * 0.6); },
    vase(ctx, s) { ctx.beginPath(); ctx.moveTo(-s * 0.3, -s); ctx.bezierCurveTo(-s * 0.3, -s * 0.2, -s * 0.9, 0, -s * 0.6, s * 0.9); ctx.lineTo(s * 0.6, s * 0.9); ctx.bezierCurveTo(s * 0.9, 0, s * 0.3, -s * 0.2, s * 0.3, -s); ctx.closePath(); ctx.fill(); ctx.stroke(); },
    candle(ctx, s) { rect(ctx, -s * 0.35, -s * 0.5, s * 0.7, s * 1.4); poly(ctx, [[0, -s * 1.3], [s * 0.2, -s * 0.8], [-s * 0.2, -s * 0.8]]); },
    bin(ctx, s) { poly(ctx, [[-s * 0.8, -s * 0.7], [s * 0.8, -s * 0.7], [s * 0.6, s * 0.9], [-s * 0.6, s * 0.9]]); line(ctx, -s * 0.95, -s * 0.7, s * 0.95, -s * 0.7); line(ctx, -s * 0.2, -s * 0.2, -s * 0.2, s * 0.5); line(ctx, s * 0.2, -s * 0.2, s * 0.2, s * 0.5); },
    mailbox(ctx, s) { rect(ctx, -s * 0.9, -s * 0.5, s * 1.8, s); line(ctx, 0, s * 0.5, 0, s * 1.1); rect(ctx, s * 0.5, -s * 1.0, s * 0.5, s * 0.4); },
    pot(ctx, s) { poly(ctx, [[-s * 0.8, -s * 0.4], [s * 0.8, -s * 0.4], [s * 0.5, s * 0.9], [-s * 0.5, s * 0.9]]); line(ctx, -s * 0.9, -s * 0.4, s * 0.9, -s * 0.4); },
    cone(ctx, s) { poly(ctx, [[0, -s * 1.2], [s * 0.7, s * 0.8], [-s * 0.7, s * 0.8]]); line(ctx, -s * 0.3, -s * 0.2, s * 0.3, -s * 0.2); line(ctx, -s * 0.5, s * 0.3, s * 0.5, s * 0.3); rect(ctx, -s * 0.95, s * 0.8, s * 1.9, s * 0.25); },
    sign(ctx, s) { line(ctx, 0, 0, 0, s * 1.1); rect(ctx, -s * 0.8, -s * 0.9, s * 1.6, s * 1.1); line(ctx, -s * 0.5, -s * 0.5, s * 0.5, -s * 0.5); },
    building(ctx, s) { rect(ctx, -s * 0.6, -s * 1.3, s * 1.2, s * 2.3); for (let i = 0; i < 3; i++) { dot(ctx, -s * 0.25, -s * 0.9 + i * s * 0.6, s * 0.1); dot(ctx, s * 0.25, -s * 0.9 + i * s * 0.6, s * 0.1); } },
    balloon(ctx, s) { circle(ctx, 0, -s * 0.3, s * 0.8); ctx.beginPath(); ctx.moveTo(0, s * 0.5); ctx.bezierCurveTo(-s * 0.3, s * 0.8, s * 0.3, s * 1.0, 0, s * 1.4); ctx.stroke(); },
    sat(ctx, s) { SPRITE.station(ctx, s * 0.7); },
    cloud(ctx, s) { ctx.beginPath(); ctx.arc(-s * 0.5, 0.1 * s, s * 0.5, Math.PI * 0.6, Math.PI * 1.5); ctx.arc(0, -s * 0.4, s * 0.6, Math.PI, TAU); ctx.arc(s * 0.55, 0, s * 0.5, Math.PI * 1.5, Math.PI * 0.4); ctx.closePath(); ctx.fill(); ctx.stroke(); },
    moon(ctx, s) { circle(ctx, 0, 0, s); circle(ctx, -s * 0.3, -s * 0.2, s * 0.2); circle(ctx, s * 0.3, s * 0.25, s * 0.15); },
    planet(ctx, s) { circle(ctx, 0, 0, s * 0.7); ctx.beginPath(); ctx.ellipse(0, 0, s * 1.3, s * 0.35, -0.4, 0, TAU); ctx.stroke(); },
    star(ctx, s) { const p = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? s * 0.45 : s; const a = -Math.PI / 2 + i * Math.PI / 5; p.push([Math.cos(a) * r, Math.sin(a) * r]); } poly(ctx, p); }
  };

  /* ================= SCENE ================= */
  const scene = (V.scene = { canvas: null, falling: [], pile: [], budget: 0, queued: 0, pawT: 0, phase: 0, t: 0, shelfShapes: [], finale: null, stars: [] });

  V.initScene = function (canvas) {
    scene.canvas = canvas;
    for (let i = 0; i < 40; i++) scene.stars.push([Math.random(), Math.random() * 0.55, Math.random() < 0.2 ? 1.6 : 1]);
    V.setPhase(0);
  };

  V.setPhase = function (p) {
    scene.phase = p;
    const pool = Cat.KNOCK_SHAPES[p];
    scene.shelfShapes = [pool[0], pool[1 % pool.length], pool[2 % pool.length]];
  };

  V.queueKnocks = function (n) { scene.queued = Math.min(40, scene.queued + n); };
  V.swat = function () { scene.pawT = 1; spawn(true); };

  function dims(w, h) {
    return { floor: h - 14, shelfY: h * 0.46, shelfL: w * 0.1, shelfR: w * 0.58, catX: w * 0.2 };
  }

  function spawn(force) {
    const c = scene.canvas; if (!c) return;
    const w = c.clientWidth, h = c.clientHeight; if (!w) return;
    if (scene.falling.length > 28 && !force) return;
    const d = dims(w, h);
    const pool = Cat.KNOCK_SHAPES[scene.phase];
    scene.falling.push({
      shape: pool[Math.floor(Math.random() * pool.length)],
      x: d.shelfR - 4, y: d.shelfY - 12, vx: 50 + Math.random() * 120, vy: -40 - Math.random() * 40,
      rot: 0, vr: (Math.random() - 0.3) * 8, s: 7 + Math.random() * 4, bounces: 0
    });
  }

  function stepScene(dt, w, h) {
    const d = dims(w, h);
    scene.t += dt;
    scene.pawT = Math.max(0, scene.pawT - dt * 3.2);
    scene.budget = Math.min(3, scene.budget + dt * 14);
    while (scene.queued >= 1 && scene.budget >= 1) { scene.queued -= 1; scene.budget -= 1; spawn(false); }
    if (scene.queued > 40) scene.queued = 40;
    for (let i = scene.falling.length - 1; i >= 0; i--) {
      const o = scene.falling[i];
      o.vy += 820 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.rot += o.vr * dt;
      if (o.y + o.s * 0.9 >= d.floor) {
        o.y = d.floor - o.s * 0.9;
        if (o.bounces < 1 && o.vy > 140) { o.vy = -o.vy * 0.3; o.vx *= 0.6; o.vr *= 0.5; o.bounces++; }
        else {
          scene.falling.splice(i, 1);
          scene.pile.push({ shape: o.shape, x: Math.min(w - 12, o.x), y: d.floor - o.s * 0.9, rot: o.rot % TAU, s: o.s });
          if (scene.pile.length > 70) scene.pile.shift();
        }
      }
    }
  }

  function drawThing(ctx, shape, x, y, s, rot, t) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    (THING[shape] || THING.mug)(ctx, s, t);
    ctx.restore();
  }

  function drawCat(ctx, x, y, t, paw) {
    /* a calm loaf of a cat, sitting on the shelf at (x, y) */
    ctx.save(); ctx.translate(x, y);
    const tail = Math.sin(t * 2.2) * 6;
    ctx.beginPath(); ctx.moveTo(-18, -4); ctx.bezierCurveTo(-34, -4, -38, -24 + tail, -28, -30 + tail); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, -13, 20, 13, 0, 0, TAU); ctx.fill(); ctx.stroke();
    poly(ctx, [[10, -30], [12, -42], [19, -33]]);
    poly(ctx, [[26, -30], [30, -42], [34, -31]]);
    circle(ctx, 22, -24, 10);
    dot(ctx, 18, -26, 1.5); dot(ctx, 26, -26, 1.5);
    line(ctx, 15, -29, 21, -28); /* judgmental brow */
    const ext = paw * 30;
    ctx.beginPath(); ctx.moveTo(26, -12);
    ctx.quadraticCurveTo(34 + ext * 0.5, -14 - paw * 4, 32 + ext, -8 + paw * 2);
    ctx.stroke();
    circle(ctx, 32 + ext, -8 + paw * 2, 3);
    ctx.restore();
  }

  function drawSceneBase(ctx, w, h, t) {
    const d = dims(w, h);
    if (scene.phase >= 3) {
      ctx.save(); ctx.fillStyle = MUTED;
      for (const s of scene.stars) { ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 1.5 + s[0] * 20); ctx.fillRect(s[0] * w, s[1] * h, s[2], s[2]); }
      ctx.restore();
    }
    /* floor */
    line(ctx, 0, d.floor + 1, w, d.floor + 1);
    /* shelf */
    ctx.lineWidth = 3; line(ctx, d.shelfL, d.shelfY, d.shelfR, d.shelfY); ctx.lineWidth = 1.6;
    line(ctx, d.shelfL + 8, d.shelfY, d.shelfL + 8, d.shelfY + 12); line(ctx, d.shelfR - 14, d.shelfY, d.shelfR - 14, d.shelfY + 12);
    /* things waiting on the shelf */
    drawThing(ctx, scene.shelfShapes[0], d.shelfL + (d.shelfR - d.shelfL) * 0.62, d.shelfY - 11, 8, 0, t);
    drawThing(ctx, scene.shelfShapes[1], d.shelfL + (d.shelfR - d.shelfL) * 0.76, d.shelfY - 10, 7, 0, t);
    drawThing(ctx, scene.shelfShapes[2], d.shelfL + (d.shelfR - d.shelfL) * 0.90, d.shelfY - 9, 6, 0, t);
    drawCat(ctx, d.catX, d.shelfY, t, scene.pawT);
  }

  /* ---------- the finale ---------- */
  V.startFinale = function (onDone) { scene.finale = { t: 0, done: onDone, called: false }; };

  function drawFinale(ctx, w, h, dt) {
    const f = scene.finale; f.t += dt;
    const t = f.t, tableY = h * 0.66, tl = w * 0.12, tr = w * 0.78;
    ctx.clearRect(0, 0, w, h);
    /* stars */
    ctx.save(); ctx.fillStyle = MUTED;
    for (const s of scene.stars) ctx.fillRect(s[0] * w, s[1] * h * 1.4, s[2], s[2]);
    ctx.restore();
    /* table */
    ctx.lineWidth = 3; line(ctx, tl, tableY, tr, tableY); ctx.lineWidth = 1.6;
    line(ctx, tl + 14, tableY, tl + 10, h - 6); line(ctx, tr - 14, tableY, tr - 10, h - 6);
    /* the universe: sits near the edge, nudged off at t~6 */
    const R = Math.min(34, h * 0.14);
    let ox = tr - R - 10, oy = tableY - R - 1.5, rot = 0, sc = 1;
    if (t > 6) {
      const u = t - 6;
      ox += u * 70 * Math.min(1, u * 1.2); rot = u * 3;
      if (ox > tr) { const fall = Math.max(0, (ox - tr) / 70); oy += 0.5 * 700 * fall * fall; sc = Math.max(0.15, 1 - fall * 0.5); }
    } else if (t > 5) { ox += (t - 5) * 3; }
    ctx.save(); ctx.translate(ox, oy); ctx.rotate(rot); ctx.scale(sc, sc);
    circle(ctx, 0, 0, R);
    ctx.beginPath(); ctx.ellipse(0, 0, R * 1.5, R * 0.3, -0.35, 0, TAU); ctx.stroke();
    for (let i = 0; i < 9; i++) { const a = i * 2.4, r = R * (0.2 + (i % 4) * 0.18); dot(ctx, Math.cos(a) * r, Math.sin(a) * r, 1.2); }
    ctx.restore();
    /* the paw */
    const pawIn = Math.min(1, Math.max(0, (t - 1.2) / 3.2));
    const tap = t > 5.3 ? Math.min(1, (t - 5.3) / 0.35) : 0;
    const px = tl - 40 + pawIn * (tr - tl - R * 2 - 10) + tap * 10;
    const py = tableY - R * 0.9;
    if (t > 1) {
      ctx.beginPath(); ctx.moveTo(-10, py + 6); ctx.bezierCurveTo(px * 0.4, py + 18, px * 0.6, py - 6, px, py); ctx.lineWidth = 9; ctx.strokeStyle = FG; ctx.stroke();
      ctx.lineWidth = 1.6;
      circle(ctx, px + 4, py, 7);
      line(ctx, px + 2, py - 2, px + 2, py + 2); line(ctx, px + 6, py - 2, px + 6, py + 2);
    }
    if (t > 12 && !f.called) { f.called = true; const cb = f.done; scene.finale = null; if (cb) cb(); }
  }

  /* ================= BOXES ================= */
  const boxes = (V.boxes = {});
  const CAP = 18;

  V.createBox = function (canvas, tier) {
    boxes[tier.id] = { canvas: canvas, tier: tier, sprites: [], count: 0 };
  };

  V.visibleCount = (n) => (n <= 0 ? 0 : Math.min(CAP, Math.ceil(n * 0.6)));

  V.setCount = function (id, n) {
    const b = boxes[id]; if (!b || b.count === n) return;
    b.count = n;
    const want = V.visibleCount(n);
    while (b.sprites.length < want) {
      const sp = b.tier.size;
      b.sprites.push({
        x: 20 + Math.random() * 100, y: 20 + Math.random() * 40,
        vx: (Math.random() < 0.5 ? -1 : 1) * (22 + Math.random() * 30), vy: (Math.random() - 0.5) * 40,
        rot: 0, a: Math.random() * TAU, ph: Math.random() * TAU, s: sp * (0.9 + Math.random() * 0.2)
      });
    }
    b.sprites.length = want;
  };

  function stepBox(b, w, h, dt, t) {
    const m = b.tier.motion;
    for (const s of b.sprites) {
      const pad = s.s * 1.7;
      if (m === "bounce") {
        s.x += s.vx * dt; s.y += s.vy * dt; s.rot += (s.vx / s.s) * dt * 0.6;
        s.vy += 30 * dt;
        if (s.x < pad) { s.x = pad; s.vx = Math.abs(s.vx); } else if (s.x > w - pad) { s.x = w - pad; s.vx = -Math.abs(s.vx); }
        if (s.y < pad) { s.y = pad; s.vy = Math.abs(s.vy); } else if (s.y > h - pad) { s.y = h - pad; s.vy = -Math.abs(s.vy) * (0.8 + Math.random() * 0.6); if (Math.abs(s.vy) < 30) s.vy = -45; }
      } else if (m === "sway") {
        s.x += s.vx * dt * 0.5; s.rot = Math.sin(t * 2 + s.ph) * 0.12;
        if (s.x < pad) { s.x = pad; s.vx = Math.abs(s.vx); } else if (s.x > w - pad) { s.x = w - pad; s.vx = -Math.abs(s.vx); }
        s.y = h * 0.55 + Math.sin(t * 1.4 + s.ph) * 6 + (s.ph % 1) * 6;
      } else if (m === "sine") {
        s.x += s.vx * dt * 1.2;
        if (s.x < pad) { s.x = pad; s.vx = Math.abs(s.vx); } else if (s.x > w - pad) { s.x = w - pad; s.vx = -Math.abs(s.vx); }
        s.y = h * 0.5 + Math.sin(t * 3 + s.ph) * h * 0.25; s.dir = s.vx < 0 ? -1 : 1;
      } else if (m === "orbit") {
        s.a += dt * (0.6 + (s.ph % 1) * 0.5);
        s.x = w / 2 + Math.cos(s.a) * (w * 0.32 + (s.ph % 2) * 6); s.y = h / 2 + Math.sin(s.a) * (h * 0.28 + (s.ph % 3) * 2);
      } else { /* drift */
        s.x += s.vx * dt * 0.35; s.y += s.vy * dt * 0.35; s.rot = Math.sin(t * 0.7 + s.ph) * 0.2;
        if (s.x < pad) { s.x = pad; s.vx = Math.abs(s.vx); } else if (s.x > w - pad) { s.x = w - pad; s.vx = -Math.abs(s.vx); }
        if (s.y < pad) { s.y = pad; s.vy = Math.abs(s.vy) + 5; } else if (s.y > h - pad) { s.y = h - pad; s.vy = -Math.abs(s.vy) - 5; }
      }
    }
  }

  function drawBox(b, dt, t) {
    const p = prep(b.canvas); if (!p) return;
    const { ctx, w, h } = p;
    ctx.clearRect(0, 0, w, h);
    if (b.sprites.length === 0) {
      ctx.save(); ctx.fillStyle = MUTED; ctx.font = "12px system-ui, sans-serif"; ctx.textAlign = "center";
      ctx.fillText("empty", w / 2, h / 2 + 4); ctx.restore(); return;
    }
    stepBox(b, w, h, dt, t);
    const draw = SPRITE[b.tier.shape];
    for (const s of b.sprites) {
      ctx.save(); ctx.translate(s.x, s.y);
      if (s.dir) ctx.scale(s.dir, 1);
      ctx.rotate(s.rot || 0);
      draw(ctx, s.s, t + s.ph);
      ctx.restore();
    }
  }

  /* ---------- main frame ---------- */
  let last = 0;
  V.frame = function (now) {
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016); last = now;
    const t = now / 1000;
    if (scene.canvas) {
      const p = prep(scene.canvas);
      if (p) {
        if (scene.finale) drawFinale(p.ctx, p.w, p.h, dt);
        else { p.ctx.clearRect(0, 0, p.w, p.h); stepScene(dt, p.w, p.h); drawSceneBase(p.ctx, p.w, p.h, t); for (const o of scene.pile) drawThing(p.ctx, o.shape, o.x, o.y, o.s, o.rot, t); for (const o of scene.falling) drawThing(p.ctx, o.shape, o.x, o.y, o.s, o.rot, t); }
      }
    }
    for (const id in boxes) drawBox(boxes[id], dt, t);
  };
})(typeof window !== "undefined" ? window : globalThis);
