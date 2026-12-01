/* Let There Be: monochrome canvas visuals.
 *  - Scene: an intern, a Creation Machine, and things dropping out of it into a pile.
 *  - Boxes: one little box per staff tier; owning 5 shows 3 sprites wandering around inside.
 *  - Finale: the finished universe, a desk, and a rubber stamp.
 * Colors come from CSS variables, so light and dark mode both work. */
(function (G) {
  const Game = (G.Game = G.Game || {});
  const V = (Game.Visuals = {});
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
  function ellipse(ctx, x, y, rx, ry, rot, noFill) {
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot || 0, 0, TAU);
    if (!noFill) ctx.fill();
    ctx.stroke();
  }

  /* ---------- sprites for the staff boxes ---------- */
  const SPRITE = {
    quark(ctx, s) { /* a little ball with a highlight, so you can see it roll */
      circle(ctx, 0, 0, s);
      ctx.beginPath(); ctx.arc(0, 0, s * 0.62, 3.6, 4.7); ctx.stroke();
      dot(ctx, s * 0.35, s * 0.25, s * 0.14);
    },
    atom(ctx, s, t) {
      ellipse(ctx, 0, 0, s * 1.3, s * 0.5, 0, true);
      ellipse(ctx, 0, 0, s * 1.3, s * 0.5, 1.05, true);
      ellipse(ctx, 0, 0, s * 1.3, s * 0.5, -1.05, true);
      dot(ctx, 0, 0, s * 0.32);
      for (let i = 0; i < 3; i++) {
        const a = t * (2 + i * 0.3) + i * 2.1, rot = [0, 1.05, -1.05][i];
        const x = Math.cos(a) * s * 1.3, y = Math.sin(a) * s * 0.5;
        dot(ctx, x * Math.cos(rot) - y * Math.sin(rot), x * Math.sin(rot) + y * Math.cos(rot), s * 0.17);
      }
    },
    star(ctx, s, t) {
      const k = 1 + Math.sin(t * 4) * 0.08, p = [];
      for (let i = 0; i < 10; i++) { const r = (i % 2 ? s * 0.5 : s * 1.25) * k; const a = -Math.PI / 2 + i * Math.PI / 5; p.push([Math.cos(a) * r, Math.sin(a) * r]); }
      poly(ctx, p);
      dot(ctx, -s * 0.2, 0, s * 0.09); dot(ctx, s * 0.2, 0, s * 0.09);
      ctx.beginPath(); ctx.arc(0, s * 0.08, s * 0.2, 0.3, Math.PI - 0.3); ctx.stroke();
    },
    planet(ctx, s, t) {
      circle(ctx, 0, 0, s);
      ctx.beginPath(); ctx.arc(0, 0, s, 0.3, 1.2); ctx.stroke();
      line(ctx, -s * 0.9, -s * 0.2, s * 0.9, -s * 0.35);
      line(ctx, -s * 0.7, s * 0.3, s * 0.7, s * 0.2);
      const a = t * 2.2;
      circle(ctx, Math.cos(a) * s * 1.7, Math.sin(a) * s * 0.55, s * 0.28);
    },
    life(ctx, s, t) {
      ctx.beginPath();
      for (let i = 0; i <= 28; i++) {
        const a = (i / 28) * TAU, r = s * (1 + Math.sin(a * 3 + t * 3) * 0.09);
        const x = Math.cos(a) * r, y = Math.sin(a) * r * 0.85;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke();
      circle(ctx, -s * 0.15, -s * 0.05, s * 0.32);
      dot(ctx, s * 0.4, s * 0.25, s * 0.08); dot(ctx, s * 0.3, -s * 0.4, s * 0.07);
      ctx.beginPath(); ctx.moveTo(-s, 0);
      for (let k = 1; k <= 5; k++) ctx.lineTo(-s - k * s * 0.25, Math.sin(t * 8 + k) * s * 0.25);
      ctx.stroke();
    },
    civ(ctx, s, t) {
      line(ctx, -s * 1.8, s * 0.9, s * 1.8, s * 0.9);
      THING.house(ctx, s * 0.8, 0, -s * 0.9, s * 0.2);
      THING.house(ctx, s * 0.55, s * 1.2, -s * 0.05, s * 0.35);
      THING.building(ctx, s * 0.5, -s * 1.15, -s * 0.2, s * 0.35);
      line(ctx, s * 0.1, -s * 0.9, s * 0.1, -s * 1.9);
      poly(ctx, [[s * 0.1, -s * 1.9], [s * 0.1 + s * 0.8 + Math.sin(t * 6) * 2, -s * 1.7], [s * 0.1, -s * 1.5]]);
    },
    deity(ctx, s, t) {
      ellipse(ctx, 0, -s * 1.5 + Math.sin(t * 3) * 1, s * 0.6, s * 0.18, 0, true);
      circle(ctx, 0, -s * 0.8, s * 0.5);
      poly(ctx, [[-s * 0.45, -s * 0.3], [s * 0.45, -s * 0.3], [s * 0.9, s * 1.1], [-s * 0.9, s * 1.1]]);
      dot(ctx, -s * 0.18, -s * 0.85, s * 0.07); dot(ctx, s * 0.18, -s * 0.85, s * 0.07);
      line(ctx, -s * 0.45, 0, -s * 1.1, s * 0.5); line(ctx, s * 0.45, 0, s * 1.1, s * 0.5 - Math.sin(t * 4) * 2);
    },
    multi(ctx, s, t) {
      const k = 1 + Math.sin(t * 2) * 0.05;
      circle(ctx, 0, 0, s * 1.3 * k);
      circle(ctx, -s * 0.35, s * 0.1, s * 0.6 * k, false);
      circle(ctx, s * 0.55, -s * 0.35, s * 0.35 * k);
      dot(ctx, -s * 0.35, s * 0.1, s * 0.12); dot(ctx, s * 0.55, -s * 0.35, s * 0.08);
      ctx.beginPath(); ctx.arc(0, 0, s * 1.3 * k, 3.4, 4.4); ctx.lineWidth = 3; ctx.stroke(); ctx.lineWidth = 1.6;
    }
  };

  /* ---------- things that drop out of the machine ---------- */
  const THING = {
    dot(ctx, s) { dot(ctx, 0, 0, s * 0.4); },
    quark(ctx, s) { circle(ctx, 0, 0, s * 0.6); line(ctx, -s * 0.25, 0, s * 0.25, 0); line(ctx, 0, -s * 0.25, 0, s * 0.25); },
    atom(ctx, s) { ellipse(ctx, 0, 0, s, s * 0.35, 0.6, true); ellipse(ctx, 0, 0, s, s * 0.35, -0.6, true); dot(ctx, 0, 0, s * 0.22); },
    sun(ctx, s) { for (let i = 0; i < 8; i++) { const a = i * TAU / 8; line(ctx, Math.cos(a) * s * 0.8, Math.sin(a) * s * 0.8, Math.cos(a) * s * 1.2, Math.sin(a) * s * 1.2); } circle(ctx, 0, 0, s * 0.65); },
    comet(ctx, s) { circle(ctx, 0, 0, s * 0.4); line(ctx, -s * 0.4, -s * 0.2, -s * 1.5, -s * 0.9); line(ctx, -s * 0.4, 0, -s * 1.6, -s * 0.3); line(ctx, -s * 0.3, s * 0.2, -s * 1.4, s * 0.3); },
    star(ctx, s) { const p = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? s * 0.45 : s; const a = -Math.PI / 2 + i * Math.PI / 5; p.push([Math.cos(a) * r, Math.sin(a) * r]); } poly(ctx, p); },
    planet(ctx, s) { circle(ctx, 0, 0, s * 0.7); ellipse(ctx, 0, 0, s * 1.3, s * 0.35, -0.4, true); },
    moon(ctx, s) { circle(ctx, 0, 0, s); circle(ctx, -s * 0.3, -s * 0.2, s * 0.2); circle(ctx, s * 0.3, s * 0.25, s * 0.15); },
    cell(ctx, s) { circle(ctx, 0, 0, s * 0.9); circle(ctx, -s * 0.15, -s * 0.1, s * 0.3); dot(ctx, s * 0.4, s * 0.3, s * 0.08); },
    house(ctx, s, x, y, u) { /* optional x,y,u = offset; used inside other sprites */
      if (x === undefined) { x = 0; y = 0; u = 0; }
      ctx.save(); ctx.translate(x, y);
      rect(ctx, -s * 0.7, 0, s * 1.4, s * 0.9);
      poly(ctx, [[-s * 0.9, 0], [0, -s * 0.7], [s * 0.9, 0]]);
      rect(ctx, -s * 0.15, s * 0.35, s * 0.3, s * 0.55);
      ctx.restore();
    },
    tree(ctx, s) { line(ctx, 0, s * 0.2, 0, s * 1.0); circle(ctx, 0, -s * 0.3, s * 0.8); },
    building(ctx, s, x, y) {
      if (x === undefined) { x = 0; y = 0; }
      ctx.save(); ctx.translate(x, y);
      rect(ctx, -s * 0.6, -s * 1.3, s * 1.2, s * 2.3);
      for (let i = 0; i < 3; i++) { dot(ctx, -s * 0.25, -s * 0.9 + i * s * 0.6, s * 0.1); dot(ctx, s * 0.25, -s * 0.9 + i * s * 0.6, s * 0.1); }
      ctx.restore();
    },
    halo(ctx, s) { ellipse(ctx, 0, -s * 0.8, s * 0.6, s * 0.18, 0, true); circle(ctx, 0, 0, s * 0.5); },
    galaxy(ctx, s) {
      for (let arm = 0; arm < 2; arm++) { ctx.beginPath(); for (let i = 0; i <= 24; i++) { const a = i * 0.28 + arm * Math.PI, r = s * 0.05 * i * 0.8; const x = Math.cos(a) * r, y = Math.sin(a) * r * 0.55; if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); } ctx.stroke(); }
      dot(ctx, 0, 0, s * 0.15);
    },
    bubble(ctx, s) { circle(ctx, 0, 0, s); ctx.beginPath(); ctx.arc(0, 0, s * 0.7, 3.6, 4.6); ctx.stroke(); dot(ctx, s * 0.2, s * 0.2, s * 0.1); dot(ctx, -s * 0.2, s * 0.35, s * 0.07); }
  };

  /* ================= SCENE ================= */
  const scene = (V.scene = { canvas: null, falling: [], pile: [], budget: 0, queued: 0, pawT: 0, phase: 0, t: 0, finale: null, stars: [] });

  V.initScene = function (canvas) {
    scene.canvas = canvas;
    for (let i = 0; i < 40; i++) scene.stars.push([Math.random(), Math.random() * 0.55, Math.random() < 0.2 ? 1.6 : 1]);
    V.setPhase(0);
  };
  V.setPhase = function (p) { scene.phase = p; };
  V.queueKnocks = function (n) { scene.queued = Math.min(40, scene.queued + n); };
  V.swat = function () { scene.pawT = 1; spawn(true); };

  function dims(w, h) {
    return { floor: h - 14, benchY: h * 0.46, benchL: w * 0.06, benchR: w * 0.58, internX: w * 0.14, mL: w * 0.3, mR: w * 0.5 };
  }

  function spawn(force) {
    const c = scene.canvas; if (!c) return;
    const w = c.clientWidth, h = c.clientHeight; if (!w) return;
    if (scene.falling.length > 28 && !force) return;
    const d = dims(w, h);
    const pool = Game.THING_SHAPES[scene.phase];
    scene.falling.push({
      shape: pool[Math.floor(Math.random() * pool.length)],
      x: d.benchR - 4, y: d.benchY - 12, vx: 50 + Math.random() * 120, vy: -40 - Math.random() * 40,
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
    (THING[shape] || THING.dot)(ctx, s, t);
    ctx.restore();
  }

  /* the intern: hard hat, clipboard, one arm on the lever */
  function drawIntern(ctx, x, y, t, pull) {
    ctx.save(); ctx.translate(x, y);
    const bob = Math.sin(t * 2) * 0.8;
    line(ctx, -4, -14, -7, 0); line(ctx, 4, -14, 7, 0);                       /* legs */
    poly(ctx, [[-8, -34 + bob], [8, -34 + bob], [10, -13], [-10, -13]]);      /* body */
    circle(ctx, 0, -43 + bob, 8);                                             /* head */
    ctx.beginPath(); ctx.arc(0, -45 + bob, 9, Math.PI, TAU); ctx.closePath(); ctx.fill(); ctx.stroke(); /* hard hat */
    line(ctx, -11, -45 + bob, 11, -45 + bob);
    dot(ctx, -3, -42 + bob, 1.2); dot(ctx, 3, -42 + bob, 1.2);
    rect(ctx, -17, -30, 9, 13);                                               /* clipboard */
    line(ctx, -15, -27, -10, -27); line(ctx, -15, -24, -10, -24);
    const ax = 8 + pull * 6, ay = -28 + pull * 14;                            /* lever arm */
    ctx.beginPath(); ctx.moveTo(8, -30); ctx.lineTo(ax + 12, ay - 2 + 0); ctx.stroke();
    ctx.restore();
  }

  /* the Creation Machine: funnel, chute, lever, gauge */
  function drawMachine(ctx, d, t, pull) {
    const L = d.mL, R = d.mR, top = d.benchY - 50, bot = d.benchY;
    rect(ctx, L, top, R - L, bot - top);
    poly(ctx, [[L + 8, top], [R - 8, top], [R - 22, top - 14], [L + 22, top - 14]]);          /* funnel */
    rect(ctx, R, bot - 22, d.benchR - R, 10);                                                 /* chute */
    circle(ctx, (L + R) / 2 + 6, top + 20, 11);                                                /* gauge */
    const a = -2.4 + Math.min(1, scene.falling.length / 12 + pull) * 2.4;
    line(ctx, (L + R) / 2 + 6, top + 20, (L + R) / 2 + 6 + Math.cos(a) * 8, top + 20 + Math.sin(a) * 8);
    line(ctx, L + 10, top + 14, L + 10, bot - 10);                                             /* lever slot */
    rect(ctx, L + 6, top + 14 + pull * 18, 8, 6);                                              /* lever knob */
    ctx.save(); ctx.fillStyle = FG; ctx.font = "600 8px system-ui, sans-serif"; ctx.textAlign = "center";
    ctx.fillText("CREATION", (L + R) / 2 + 6, bot - 8); ctx.restore();
    /* puffs from the funnel while it works */
    if (pull > 0) for (let i = 0; i < 3; i++) { ctx.save(); ctx.globalAlpha = pull; circle(ctx, (L + R) / 2 - 6 + i * 10, top - 20 - (1 - pull) * 16 - i * 4, 3 + i, true); ctx.restore(); }
  }

  function drawSceneBase(ctx, w, h, t) {
    const d = dims(w, h);
    if (scene.phase >= 1) {
      ctx.save(); ctx.fillStyle = MUTED;
      for (const s of scene.stars) { ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 1.5 + s[0] * 20); ctx.fillRect(s[0] * w, s[1] * h, s[2], s[2]); }
      ctx.restore();
    }
    line(ctx, 0, d.floor + 1, w, d.floor + 1);                                                 /* floor */
    ctx.lineWidth = 3; line(ctx, d.benchL, d.benchY, d.benchR, d.benchY); ctx.lineWidth = 1.6; /* bench */
    line(ctx, d.benchL + 8, d.benchY, d.benchL + 8, d.floor); line(ctx, d.benchR - 14, d.benchY, d.benchR - 14, d.floor);
    drawMachine(ctx, d, t, scene.pawT);
    drawIntern(ctx, d.internX, d.benchY, t, scene.pawT);
  }

  /* ---------- the finale: a desk, a universe, and a stamp ---------- */
  V.startFinale = function (onDone) { scene.finale = { t: 0, done: onDone, called: false }; };

  function drawUniverse(ctx, x, y, R, t) {
    ctx.save(); ctx.translate(x, y);
    circle(ctx, 0, 0, R);
    ellipse(ctx, 0, 0, R * 1.5, R * 0.3, -0.35, true);
    for (let i = 0; i < 12; i++) { const a = i * 2.4 + t * 0.1, r = R * (0.15 + (i % 5) * 0.16); dot(ctx, Math.cos(a) * r, Math.sin(a) * r, 1.2); }
    ctx.restore();
  }

  function drawDesk(ctx, x, y, wd, h) {
    ctx.lineWidth = 3; line(ctx, x, y, x + wd, y); ctx.lineWidth = 1.6;
    line(ctx, x + 14, y, x + 12, h - 6); line(ctx, x + wd - 14, y, x + wd - 12, h - 6);
  }

  function drawFinale(ctx, w, h, dt) {
    const f = scene.finale; f.t += dt;
    const t = f.t, deskY = h * 0.7, R = Math.min(34, h * 0.15);
    ctx.clearRect(0, 0, w, h);
    ctx.save(); ctx.fillStyle = MUTED;
    for (const s of scene.stars) ctx.fillRect(s[0] * w, s[1] * h * 1.3, s[2], s[2]);
    ctx.restore();

    /* camera pan to the next, bigger assignment */
    const pan = t > 8 ? Math.min(1, (t - 8) / 3) : 0;
    const ease = pan * pan * (3 - 2 * pan);
    ctx.save(); ctx.translate(-ease * w * 0.9, 0);

    drawDesk(ctx, w * 0.1, deskY, w * 0.6, h);
    drawIntern(ctx, w * 0.17, deskY, t, 0);
    const ux = w * 0.48, uy = deskY - R - 2;
    drawUniverse(ctx, ux, uy, R, t);

    /* the stamp */
    const sx = ux, down = uy - R - 2, rest = down - 70;
    let sy = rest;
    if (t > 2.4 && t <= 4.1) sy = rest + ((t - 2.4) / 1.7) * 70;
    else if (t > 4.1 && t <= 4.4) sy = down;
    else if (t > 4.4) sy = down - Math.min(1, (t - 4.4) / 1.4) * 70;
    rect(ctx, sx - 5, sy - 34, 10, 26);
    rect(ctx, sx - 16, sy - 40, 32, 6);
    rect(ctx, sx - 22, sy - 8, 44, 10);
    if (t > 4.15) {
      ctx.save(); ctx.translate(ux, uy); ctx.rotate(-0.25);
      ctx.fillStyle = FG; ctx.font = "800 13px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.lineWidth = 2;
      const tw = ctx.measureText("APPROVED").width + 10;
      ctx.strokeRect(-tw / 2, -12, tw, 20); ctx.fillText("APPROVED", 0, 3);
      ctx.restore();
    }

    /* the next assignment, already waiting */
    const nx = w * 0.9 + w * 0.48 - w * 0.1;
    drawDesk(ctx, w * 0.9, deskY, w * 0.6, h);
    drawUniverse(ctx, nx, deskY - R * 1.6 - 2, R * 1.6, t);
    ctx.save(); ctx.fillStyle = MUTED; ctx.font = "700 11px system-ui, sans-serif"; ctx.textAlign = "center";
    ctx.fillText("PENDING (x11)", nx, deskY - R * 3.4); ctx.restore();
    ctx.restore();

    if (t > 12.5 && !f.called) { f.called = true; const cb = f.done; scene.finale = null; if (cb) cb(); }
  }

  /* ================= BOXES ================= */
  const boxes = (V.boxes = {});
  const CAP = 18;

  V.createBox = function (canvas, tier) { boxes[tier.id] = { canvas: canvas, tier: tier, sprites: [], count: 0 }; };
  V.visibleCount = (n) => (n <= 0 ? 0 : Math.min(CAP, Math.ceil(n * 0.6)));

  V.setCount = function (id, n) {
    const b = boxes[id]; if (!b || b.count === n) return;
    b.count = n;
    const want = V.visibleCount(n);
    while (b.sprites.length < want) {
      b.sprites.push({
        x: 20 + Math.random() * 100, y: 20 + Math.random() * 40,
        vx: (Math.random() < 0.5 ? -1 : 1) * (22 + Math.random() * 30), vy: (Math.random() - 0.5) * 40,
        rot: 0, a: Math.random() * TAU, ph: Math.random() * TAU, s: b.tier.size * (0.9 + Math.random() * 0.2)
      });
    }
    b.sprites.length = want;
  };

  function stepBox(b, w, h, dt, t) {
    const m = b.tier.motion;
    for (const s of b.sprites) {
      const pad = s.s * 2;
      if (m === "bounce") {
        s.x += s.vx * dt; s.y += s.vy * dt; s.rot += (s.vx / s.s) * dt * 0.8;
        s.vy += 120 * dt;
        if (s.x < pad) { s.x = pad; s.vx = Math.abs(s.vx); } else if (s.x > w - pad) { s.x = w - pad; s.vx = -Math.abs(s.vx); }
        if (s.y < pad) { s.y = pad; s.vy = Math.abs(s.vy); } else if (s.y > h - pad) { s.y = h - pad; s.vy = -Math.abs(s.vy) * 0.9; if (Math.abs(s.vy) < 45) s.vy = -70 - Math.random() * 40; }
      } else if (m === "sway") {
        s.x += s.vx * dt * 0.4; s.rot = 0;
        if (s.x < pad * 1.3) { s.x = pad * 1.3; s.vx = Math.abs(s.vx); } else if (s.x > w - pad * 1.3) { s.x = w - pad * 1.3; s.vx = -Math.abs(s.vx); }
        s.y = h - pad * 0.95 - (s.ph % 1) * 6;
      } else if (m === "sine") {
        s.x += s.vx * dt * 0.8;
        if (s.x < pad) { s.x = pad; s.vx = Math.abs(s.vx); } else if (s.x > w - pad) { s.x = w - pad; s.vx = -Math.abs(s.vx); }
        s.y = h * 0.5 + Math.sin(t * 2 + s.ph) * h * 0.22; s.rot = Math.sin(t * 1.5 + s.ph) * 0.15;
      } else if (m === "orbit") {
        s.a += dt * (0.5 + (s.ph % 1) * 0.5);
        s.x = w / 2 + Math.cos(s.a) * (w * 0.3 + (s.ph % 2) * 6); s.y = h / 2 + Math.sin(s.a) * (h * 0.22 + (s.ph % 3) * 2);
      } else { /* drift */
        s.x += s.vx * dt * 0.4; s.y += s.vy * dt * 0.4; s.rot = Math.sin(t * 0.7 + s.ph) * 0.2;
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
      ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.rot || 0);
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
        else {
          p.ctx.clearRect(0, 0, p.w, p.h); stepScene(dt, p.w, p.h); drawSceneBase(p.ctx, p.w, p.h, t);
          for (const o of scene.pile) drawThing(p.ctx, o.shape, o.x, o.y, o.s, o.rot, t);
          for (const o of scene.falling) drawThing(p.ctx, o.shape, o.x, o.y, o.s, o.rot, t);
        }
      }
    }
    for (const id in boxes) drawBox(boxes[id], dt, t);
  };
})(typeof window !== "undefined" ? window : globalThis);
