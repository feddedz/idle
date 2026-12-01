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
    pg.evaluate("""() => { const S = Game.game.S;
      S.treats = 5e9; S.totalTreats = 5e6; S.knocked = 2e6;
      for (const id of ['atoms','stars','planets','lifereq','civreq','deityreq','multireq']) S.bought[id] = 1;
      S.owned = {quark: 12, atom: 8, star: 5, planet: 4, life: 3, civ: 2, deity: 2, multi: 1}; }""")
    pg.wait_for_timeout(2500)
    pg.screenshot(path=str(out / "2-mid.png"), full_page=True)

    pg.evaluate("() => { Game.game.S.bought.final = 1; Game.game.S.finale = true; Game.hooks.finale(); }")
    pg.wait_for_timeout(5000)
    pg.screenshot(path=str(out / "3-finale.png"))
    pg.wait_for_timeout(9500)
    visible = pg.evaluate("() => !document.getElementById('end').hidden")
    pg.screenshot(path=str(out / "4-end.png"))
    print("end screen visible:", visible)
    b.close()

print("errors:", errors if errors else "none")
sys.exit(1 if errors or not visible else 0)
