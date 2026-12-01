"""Headless-browser smoke test: plays a bit, checks for errors, saves screenshots.
Run: python3 tests/smoke.py   (needs playwright + chrome)"""
import pathlib, sys
from playwright.sync_api import sync_playwright

root = pathlib.Path(__file__).resolve().parent.parent
out = root / "tests" / "shots"
out.mkdir(exist_ok=True)
errors = []

with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    pg = b.new_page(viewport={"width": 1280, "height": 900})
    pg.on("pageerror", lambda e: errors.append(str(e)))
    pg.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    pg.goto((root / "index.html").as_uri())
    pg.wait_for_timeout(400)

    for _ in range(12): pg.click("#charmBtn")
    for _ in range(6): pg.click("#knockBtn")
    pg.wait_for_timeout(300)
    pg.screenshot(path=str(out / "1-start.png"))

    # buy kittens, then fast-forward the state to look at later visuals
    pg.click("#tiers .buy >> nth=0")
    pg.evaluate("""() => { const S = Cat.game.S;
      S.treats = 5e6; S.totalTreats = 5e6; S.knocked = 2e6;
      for (const id of ['window','cafe','pigeon','station','tabby']) S.bought[id] = 1;
      S.owned = {kitten: 12, tom: 8, cafe: 5, pigeon: 4, station: 3, tabby: 2}; }""")
    pg.wait_for_timeout(2500)
    pg.screenshot(path=str(out / "2-mid.png"), full_page=True)

    pg.evaluate("() => { Cat.game.S.bought.table = 1; Cat.game.S.finale = true; Cat.hooks.finale(); }")
    pg.wait_for_timeout(7500)
    pg.screenshot(path=str(out / "3-finale.png"))
    pg.wait_for_timeout(6500)
    visible = pg.evaluate("() => !document.getElementById('end').hidden")
    pg.screenshot(path=str(out / "4-end.png"))
    print("end screen visible:", visible)
    b.close()

print("errors:", errors if errors else "none")
sys.exit(1 if errors or not visible else 0)
