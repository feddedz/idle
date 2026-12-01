# Knock It Off

An idle game about gravity, and spite. You are a cat. There is a shelf. On the shelf, a mug.
Eventually, there is a table, and the table is the universe.

Black and white, plain text, and a few small drawings where they earn their place:
a shelf with things falling off it, and a little box for each kind of staff where your cats
wander around (own 5, see 3).

## Play

Open `index.html` in a browser. No build step, no dependencies.
If this repo has GitHub Pages turned on, the included workflow deploys it for you.

## How it works

- **Knock Something Off** and **Be Adorable** are your hands. Everything you hire after that works on its own.
- **The slider** splits all paw power between **charm** (earns treats) and **mischief** (knocks things off). Treats buy more staff; knocked things are the score.
- **Projects** are one-off upgrades and unlocks. Staff go from Kittens to Alley Toms to Cat Cafés to Pigeon Cabals to Orbital Cat Stations to Cosmic Tabbies.
- The last project ends the run. Starting over gives you another life: every paw is 50% stronger.
- Keys: `K` knocks, `A` is adorable.

## Layout

```
index.html        page shell
css/style.css     black and white styling (dark mode inverts)
js/data.js        tiers, projects, and all the jokes
js/engine.js      rules and math (no DOM, runs in Node too)
js/save.js        localStorage, export/import codes
js/visuals.js     canvas drawings: scene, staff boxes, finale
js/ui.js          DOM building and updating
js/main.js        boot, game loop, offline progress
tests/sim.js      balance bot:   node tests/sim.js [clicksPerSecond] [lives]
tests/smoke.py    headless browser check (Playwright)
```

## Tuning the pacing

`node tests/sim.js` plays the game with a simple bot and prints when each area is reached.
It currently finishes in about 55 minutes. Edit costs and `eff` in `js/data.js`, re-run, repeat.

## License

MIT
