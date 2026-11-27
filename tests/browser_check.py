"""Optional check: plays the game in a headless Chromium browser.

It copies play.html alone into an empty folder, like a sandboxed browser sees it.

Needs Python Playwright. Run from the project folder:
    python3 tests/browser_check.py [folder-for-screenshots]
"""
import shutil
import sys
import tempfile
from pathlib import Path

from playwright.sync_api import sync_playwright

project = Path(__file__).resolve().parent.parent
alone = Path(tempfile.mkdtemp())
shutil.copy(project / "play.html", alone)
page_url = (alone / "play.html").as_uri()
shots = Path(sys.argv[1]) if len(sys.argv) > 1 else None

STATE = "() => { const s = window.WH.app.simulation.state; return {x: s.x, d: s.d, speed: s.speed, lives: s.lives, status: s.status, time: s.time}; }"


def check(condition, name):
    print(("PASS " if condition else "FAIL ") + name)
    if not condition:
        sys.exit(1)


def shot(page, name):
    if shots:
        shots.mkdir(parents=True, exist_ok=True)
        page.screenshot(path=str(shots / f"{name}.png"))


with sync_playwright() as p:
    browser = p.chromium.launch(args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(viewport={"width": 1280, "height": 720})
    errors, requests = [], []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("request", lambda r: requests.append(r.url))
    page.goto(page_url)
    page.wait_for_timeout(800)
    shot(page, "1-start")
    check(page.locator("#panel-button").inner_text() == "Start", "start screen appears")

    page.click("#panel-button")
    page.wait_for_timeout(1500)
    check(page.evaluate(STATE)["d"] > 3, "rider moves after Start")

    before = page.evaluate(STATE)["x"]
    page.keyboard.down("ArrowRight")
    page.wait_for_timeout(500)
    page.keyboard.up("ArrowRight")
    check(page.evaluate(STATE)["x"] > before, "right arrow steers right")
    shot(page, "2-riding")

    page.keyboard.press("p")
    paused_at = page.evaluate(STATE)["d"]
    page.wait_for_timeout(500)
    check(page.evaluate(STATE)["d"] == paused_at, "P pauses the game")
    shot(page, "3-paused")
    page.keyboard.press("p")
    page.wait_for_timeout(300)
    check(page.evaluate(STATE)["d"] > paused_at, "P continues the game")

    page.keyboard.press("r")
    page.wait_for_timeout(150)
    s = page.evaluate(STATE)
    check(s["d"] < 5 and s["lives"] == 3, "R restarts")

    # Ride with no input until the run ends (obstacles or finish line).
    page.wait_for_function("() => window.WH.app.screen === 'over'", timeout=120000)
    page.wait_for_timeout(300)
    shot(page, "4-result")
    s = page.evaluate(STATE)
    check(s["status"] in ("finished", "crashed"), f"run ends with a result ({s['status']})")
    page.click("#panel-button")
    page.wait_for_timeout(200)
    check(page.evaluate(STATE)["status"] == "riding", "Ride again starts a new run")

    # Place the rider just before the finish line to see it drawn and reached.
    page.evaluate("() => { const a = window.WH.app.simulation; a.world.obstacles.length = 0; a.state.d = a.config.courseLength - 25; }")
    page.wait_for_timeout(150)
    shot(page, "5-near-finish")
    page.wait_for_function("() => window.WH.app.screen === 'over'", timeout=60000)
    check(page.evaluate(STATE)["status"] == "finished", "finish line ends the run")
    shot(page, "6-finished")

    page.set_viewport_size({"width": 390, "height": 760})
    page.wait_for_timeout(300)
    shot(page, "7-narrow")

    check(all(u == page_url for u in requests), "only play.html was loaded")
    check(not errors, f"no browser errors {errors}")
    check(all(u.startswith("file:") for u in requests), "no internet needed")
    browser.close()
