# Let There Be

A creation idle game. You are the new intern at the Department of Creation. Your job is to build
the entire universe, and every step needs Management's approval.

Black and white, plain text, and a few small drawings where they earn their place: a creation machine
that drops things into a pile, and a little box for each kind of staff where they wander around
(own 5, see 3).

## Play

Open `index.html` in a browser. No build step, no dependencies.
To host it: repo Settings → Pages → "Deploy from a branch" → `main` / `(root)`.

## How it works

- **Create Something** and **Impress Management** are your hands. Everything you hire after that works on its own.
- **The slider** splits all staff effort between **lobbying** (earns Approval) and **creating** (makes things exist). Approval buys staff and projects. Things that exist are the score.
- Staff run from Quarks to Atoms to Starlets to Planets to Primordial Puddles to Tiny Civilizations to Junior Deities to Spare Universes, across five eras.
- **Projects** are one-off upgrades and unlocks, each with a joke attached.
- When Management walks by, a button appears for a few seconds: click it to Look Busy and get a minute of Approval.
- The last project ends the run. Starting over is a promotion: everything is 50% stronger.
- Keys: `C` creates, `I` impresses.

## Layout

```
index.html        page shell
css/style.css     black and white styling (dark mode inverts)
js/data.js        staff, projects, and all the jokes
js/engine.js      rules and math (no DOM, runs in Node too)
js/save.js        localStorage, export/import codes
js/visuals.js     canvas drawings: scene, staff boxes, finale
js/ui.js          DOM building and updating
js/main.js        boot, game loop, offline progress
tests/sim.js      balance bot:   node tests/sim.js [clicksPerSecond] [promotions]
tests/smoke.py    headless browser check (Playwright)
```

## Tuning the pacing

`node tests/sim.js` plays the game with a simple bot and prints when each era is reached.
It currently finishes in about an hour. Edit costs and `eff` in `js/data.js`, re-run, repeat.

## License

MIT
