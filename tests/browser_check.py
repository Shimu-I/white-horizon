"""Optional check: plays the game in a headless Chromium browser.

It copies play.html alone into an empty folder, like a sandboxed browser sees it.

Needs Python Playwright. Run from the project folder:
    python3 tests/browser_check.py [folder-for-screenshots]
"""
import json
import shutil
import sys
import tempfile
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

project = Path(__file__).resolve().parent.parent
alone = Path(tempfile.mkdtemp())
shutil.copy(project / "play.html", alone)
page_url = (alone / "play.html").as_uri()
shots = Path(sys.argv[1]) if len(sys.argv) > 1 else None

# The optional online features talk to Supabase. Here a fake one answers, so nothing leaves this computer.
SUPABASE = "https://ukzjjxrbvqnhfoxhgdrs.supabase.co/"
posted = []


def fake_supabase(route):
    request = route.request
    headers = {"access-control-allow-origin": "*", "access-control-expose-headers": "content-range",
               "access-control-allow-headers": "apikey, content-type, prefer, range"}
    if request.method == "OPTIONS":
        return route.fulfill(status=204, headers=headers)
    if request.method == "POST":
        posted.append((request.url.rsplit("/", 1)[-1], json.loads(request.post_data)))
        return route.fulfill(status=201, headers=headers, body="")
    if "select=id" in request.url:
        return route.fulfill(status=206, headers={**headers, "content-range": "0-0/2"},
                             content_type="application/json", body="[]")
    rows = [{"nickname": "Ayla", "score": 2100, "time_s": 70.2}, {"nickname": "<b>Bo</b>", "score": 1500, "time_s": 80}]
    return route.fulfill(status=200, headers=headers, content_type="application/json", body=json.dumps(rows))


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
    page.route(SUPABASE + "**", fake_supabase)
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
    drawn = page.evaluate("""() => { const c = document.getElementById('map');
        const data = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
        let snow = 0; for (let i = 0; i < data.length; i += 4) if (data[i] > 230 && data[i + 2] > 240 && data[i + 3] > 240) snow++;
        return snow / (data.length / 4); }""")
    box = page.locator("#map").bounding_box()
    check(box["x"] < 40 and box["y"] + box["height"] > 680 and drawn > 0.08, "the map shows the trail in the bottom left corner")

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

    # the display, sound button and hearts
    check(page.locator("#hud-lives .icon").count() == 5 and page.locator("#hud-lives .icon:not(.empty)").count() == 3,
          "the display shows 3 full hearts and room for 5")
    check(page.locator("#score-box").is_visible() and page.locator("#speedo").is_visible(), "score box and speed bar are shown")
    page.click("#sound-button")
    check(page.evaluate("() => document.getElementById('sound-button').dataset.muted") == "true", "the sound button mutes")
    page.keyboard.press("m")
    check(page.evaluate("() => document.getElementById('sound-button').dataset.muted") == "false", "M turns sound back on")
    page.evaluate("() => { const a = WH.app.simulation; a.world.obstacles.length = 0; a.world.hearts.length = 0; a.world.hearts.push({ x: a.state.x, d: a.state.d + 8, y: 0 }); }")
    page.wait_for_function("() => WH.app.simulation.state.lives === 4", timeout=15000)
    page.wait_for_function("() => document.querySelectorAll('#hud-lives .icon:not(.empty)').length === 4", timeout=5000)
    check(page.locator("#hud-gain").inner_text() == "+1 \u2665", "a heart gives an extra life and the display shows it")

    # Ride into the first split of the trail to see it.
    page.evaluate("() => { const a = window.WH.app.simulation; a.world.obstacles.length = 0; const f = a.world.course.islands[0]; a.state.d = f.from - 45; a.state.x = a.world.course.center(a.state.d); }")
    page.wait_for_function("() => /Split ahead/.test(document.getElementById('popup').textContent)", timeout=5000)
    check(True, "a split is announced before it comes")
    page.wait_for_timeout(900)
    shot(page, "4b-split")

    # Place the rider just before the finish line to see it drawn and reached.
    page.evaluate("() => { const a = window.WH.app.simulation; a.world.obstacles.length = 0; a.state.d = a.config.courseLength - 25; a.state.time = 70; }")
    page.wait_for_timeout(150)
    shot(page, "5-near-finish")
    page.wait_for_function("() => window.WH.app.screen === 'over'", timeout=60000)
    check(page.evaluate(STATE)["status"] == "finished", "finish line ends the run")
    shot(page, "6-finished")

    # ---------- online: post the score, ride log, leaderboard (a fake Supabase answers) ----------
    check(page.locator("#submit").is_visible(), "a finished ride offers to post the score")
    page.click("#submit-button")
    check(page.locator("#submit-note").inner_text() == "Type a name", "posting without a name asks for one")
    page.fill("#nick", "")
    page.click("#nick")
    page.keyboard.type("Rip")
    check(page.input_value("#nick") == "Rip" and page.evaluate("() => WH.app.screen") == "over",
          "typing a name does not trigger game keys (R restarts)")
    page.click("#submit-button")
    page.wait_for_function("() => document.getElementById('submit-note').textContent === '#3'", timeout=5000)
    check(any(t == "scores" and row["nickname"] == "Rip" and row["level"] == "pine" for t, row in posted),
          "the score is posted with the name and mountain, and the rank is shown")
    check(any(t == "ride_logs" and row["mode"] == "ride" and row["finished"] for t, row in posted),
          "anonymous ride stats are sent after a ride")
    check(not any("nickname" in row for t, row in posted if t == "ride_logs"), "ride stats carry no name")

    page.click("#menu-button")
    page.click("#menu-levels button:nth-child(2)")
    page.wait_for_timeout(400)
    check(page.evaluate("() => WH.app.simulation.config.courseLength") == 1400, "another mountain can be chosen")
    page.click("#panel-button")
    page.wait_for_timeout(300)
    page.keyboard.press("Space")
    page.wait_for_function("() => WH.app.simulation.state.airborne", timeout=5000)
    shot(page, "6b-jump")
    check(True, "Space makes the rider jump")

    page.wait_for_function("() => !WH.app.simulation.state.airborne", timeout=30000)

    # a backflip: jump, then tap the down arrow in the air
    page.evaluate("() => { const w = WH.app.simulation.world; w.obstacles.length = 0; w.ramps.length = 0; WH.app.simulation.state.lives = 3; }")
    page.keyboard.press("Space")
    # a much longer jump than normal, so that a slow test computer has time to react
    page.wait_for_function("() => WH.app.simulation.state.airborne", timeout=5000)
    page.evaluate("() => { WH.app.simulation.state.vy = 14; }")
    page.wait_for_function("() => WH.app.simulation.state.airTime > 0.3 && !document.getElementById('air').hidden", timeout=5000)
    check("Flip" in page.locator("#air").inner_text(), "in the air the trick keys are shown")
    page.keyboard.press("ArrowDown")
    page.wait_for_function("() => WH.app.simulation.state.flip < -2.2", timeout=15000)
    shot(page, "6c-backflip")
    page.wait_for_function("() => !WH.app.simulation.state.airborne", timeout=30000)
    s = page.evaluate("() => ({ ...WH.app.simulation.state.landing, bad: WH.app.simulation.state.badLandings })")
    # (on a slow test computer the key can arrive late, so "clean" is accepted too)
    if s["quality"] == "crash":
        print(page.evaluate("() => JSON.stringify([WH.app.simulation.state.event, WH.app.simulation.state.flip, WH.app.simulation.state.lastHit, WH.app.simulation.state.collisions])"))
    check(s["bad"] == 0 and s["quality"] in ("perfect", "clean"), f"a tapped backflip lands safely ({s['quality']})")
    page.wait_for_timeout(150)
    popup = page.locator("#popup")
    check("Backflip" in popup.inner_text() and "great" in popup.get_attribute("class"), "the trick is celebrated")
    shot(page, "6d-perfect")
    check(page.locator("#air").is_hidden(), "the air sign disappears on the snow")

    page.keyboard.press("p")
    page.click("#menu-button")
    page.click("#menu-modes button:nth-child(3)")
    check(page.locator("#menu-ai button").count() == 3, "three AI stages are offered")
    shot(page, "8-menu-ai")
    page.click("#panel-button")
    page.wait_for_timeout(2500)
    check(page.evaluate(STATE)["d"] > 3 and page.locator("#brain").is_visible(), "the AI rides in watch mode")
    shot(page, "9-watch")

    page.keyboard.press("p")
    page.click("#menu-button")
    page.click("#menu-modes button:nth-child(2)")
    page.click("#panel-button")
    page.wait_for_timeout(2000)
    check(page.evaluate("() => WH.app.simulation.state.d > 3 && WH.app.rival.state.d > 3"), "race mode moves both riders")
    shot(page, "10-race")
    page.evaluate("() => { const s = WH.app.simulation; s.world.obstacles.length = 0; s.state.d = s.config.courseLength - 5; }")
    page.wait_for_function("() => window.WH.app.screen === 'over'", timeout=60000)
    check("AI" in page.locator("#panel-title").inner_text(), "race ends with a winner")
    shot(page, "11-race-result")
    page.click("#menu-button")
    page.click("#menu-modes button:nth-child(1)")
    check(page.locator("#menu-note use[href='#i-trophy']").count() == 1, "best score is shown with a trophy")
    check(page.locator("#logo").is_visible(), "the main menu shows the logo")
    page.click("#board-button")
    page.wait_for_function("() => document.querySelectorAll('#board-list li').length === 2", timeout=5000)
    check("Ayla" in page.locator("#board-list li").first.inner_text() and "2,100" in page.locator("#board-list li").first.inner_text(),
          "the leaderboard shows names and scores")
    check(page.locator("#board-list .who b").count() == 0, "a name with markup is shown as plain text")
    shot(page, "7a-board")
    page.click("#board-button")
    check(page.locator("#menu").is_visible() and not page.locator("#board").is_visible(), "Back leaves the leaderboard")
    page.click("#settings-button")
    page.click("#settings-share button:nth-child(2)")
    check(page.evaluate("() => localStorage.getItem('white-horizon-share')") == "off", "sharing ride stats can be turned off")
    page.click("#settings-button")

    page.set_viewport_size({"width": 390, "height": 760})
    page.wait_for_timeout(300)
    shot(page, "7-narrow")

    check(page.locator("#touch").is_hidden(), "no phone buttons with a keyboard and mouse")
    page.click("#settings-button")
    check(page.locator("#settings-controls-box").is_hidden(), "laptop settings show graphics only")
    page.click("#settings-graphics button:nth-child(2)")
    check(page.evaluate("() => WH.app.graphics") == "low", "graphics can be set to Smooth")
    page.click("#settings-button")
    page.set_viewport_size({"width": 1280, "height": 720})
    page.click("#panel-button")
    page.wait_for_timeout(2500)
    shot(page, "2b-smooth-graphics")
    page.keyboard.press("p")
    page.click("#settings-button")
    page.click("#settings-graphics button:nth-child(1)")
    page.click("#settings-button")
    page.click("#menu-button")

    # ---------- an Android phone held sideways ----------
    phone = browser.new_context(**p.devices["Pixel 7 landscape"])
    mobile = phone.new_page()
    mobile.on("pageerror", lambda e: errors.append(str(e)))
    mobile.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    mobile.on("request", lambda r: requests.append(r.url))
    mobile.route(SUPABASE + "**", fake_supabase)
    mobile.goto(page_url)
    mobile.evaluate("() => localStorage.clear()")
    mobile.reload()
    mobile.wait_for_timeout(800)
    shot(mobile, "12-phone-menu")
    box = mobile.locator("#panel-button").bounding_box()
    check(box["y"] + box["height"] <= mobile.viewport_size["height"], "phone: Start fits on the screen")
    check(mobile.locator("#panel-controls").is_hidden(), "phone: keyboard help is hidden")
    mobile.tap("#panel-button")
    mobile.wait_for_timeout(600)
    check(mobile.locator("#touch .left").is_hidden() and mobile.locator("#pause-button").is_visible(),
          "phone: swipe controls are the default, no buttons in the way")

    fingers = phone.new_cdp_session(mobile)

    def middle(selector):
        b = mobile.locator(selector).bounding_box()
        return {"x": b["x"] + b["width"] / 2, "y": b["y"] + b["height"] / 2}

    def touch(kind, *points, at=None):
        event = {"type": kind, "touchPoints": [dict(pt, id=i) for i, pt in enumerate(points)]}
        if at:
            event["timestamp"] = at
        fingers.send("Input.dispatchTouchEvent", event)

    def clear():
        mobile.evaluate("() => { WH.app.simulation.world.obstacles.length = 0; WH.app.simulation.world.ramps.length = 0; }")

    # swiping, starting anywhere on the mountain
    clear()
    size = mobile.viewport_size
    thumb = {"x": size["width"] * 0.3, "y": size["height"] * 0.65}
    moved = lambda dx, dy=0: {"x": thumb["x"] + dx, "y": thumb["y"] + dy}
    touch("touchStart", thumb)
    touch("touchMove", moved(80))
    mobile.wait_for_function("() => WH.app.simulation.state.heading > 0.5", timeout=15000)
    check(mobile.locator("#stick i").is_visible(), "phone swipe: sliding right steers right")
    shot(mobile, "13a-phone-swipe")
    touch("touchMove", moved(-80))
    mobile.wait_for_function("() => WH.app.simulation.state.heading < -0.4", timeout=15000)
    check(True, "phone swipe: sliding left steers left")
    # a second finger jumps while the first one stays down
    fingers.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [
        dict(moved(-80), id=0), dict(x=size["width"] * 0.75, y=size["height"] * 0.65, id=1)]})
    mobile.wait_for_function("() => WH.app.simulation.state.airborne", timeout=5000)
    check(True, "phone swipe: a second finger jumps")
    touch("touchEnd")
    mobile.wait_for_timeout(100)
    check(mobile.locator("#stick i").is_hidden(), "phone swipe: lifting the finger removes the ring")
    mobile.wait_for_function("() => !WH.app.simulation.state.airborne", timeout=30000)
    clear()
    now = time.time()          # a slow test computer must not turn a tap into a long press
    touch("touchStart", thumb, at=now)
    touch("touchEnd", at=now + 0.1)
    mobile.wait_for_function("() => WH.app.simulation.state.airborne", timeout=5000)
    check(True, "phone swipe: a tap jumps")
    mobile.wait_for_function("() => !WH.app.simulation.state.airborne", timeout=30000)

    # a swipe down in the air is a backflip
    clear()
    now = time.time()
    touch("touchStart", thumb, at=now)
    touch("touchEnd", at=now + 0.1)
    mobile.wait_for_function("() => WH.app.simulation.state.airborne", timeout=5000)
    mobile.evaluate("() => { WH.app.simulation.state.vy = 14; }")
    mobile.wait_for_function("() => WH.app.simulation.state.airTime > 0.3", timeout=5000)
    touch("touchStart", moved(0, -60))
    touch("touchMove", moved(0, 20))
    touch("touchEnd")
    mobile.wait_for_function("() => WH.app.simulation.state.flip < -2.2", timeout=15000)
    check("Flipping" in mobile.locator("#air").inner_text(), "phone swipe: swiping down in the air flips")
    shot(mobile, "13d-phone-flip")
    mobile.wait_for_function("() => !WH.app.simulation.state.airborne", timeout=30000)
    check(mobile.evaluate("() => WH.app.simulation.state.badLandings") == 0, "phone swipe: the flip lands safely")

    # change to buttons from the pause screen
    mobile.tap("#pause-button")
    shot(mobile, "13b-phone-paused-swipe")
    mobile.tap("#settings-button")
    shot(mobile, "13c-phone-settings")
    check(mobile.locator("#settings-controls button").count() == 2
          and mobile.locator("#settings-graphics button").count() == 3, "phone: settings offer controls and graphics")
    box = mobile.locator("#settings-button").bounding_box()
    check(box["y"] + box["height"] <= size["height"], "phone: settings fit on the screen")
    mobile.tap("#settings-controls button:nth-child(2)")
    mobile.tap("#settings-button")
    mobile.tap("#panel-button")
    mobile.wait_for_timeout(300)
    check(mobile.locator("#touch .left").is_visible(), "phone: buttons appear when chosen")

    right, left = middle('[data-key="ArrowRight"]'), middle('[data-key="ArrowLeft"]')
    clear()
    touch("touchStart", right)
    mobile.wait_for_function("() => WH.app.simulation.state.heading > 0.2", timeout=15000)
    check(True, "phone: holding the right arrow steers right")
    touch("touchMove", left)
    mobile.wait_for_function("() => WH.app.simulation.state.heading < -0.1", timeout=15000)
    check(True, "phone: sliding the thumb steers left")
    shot(mobile, "13-phone-riding")
    touch("touchEnd")
    mobile.wait_for_timeout(100)
    check(mobile.locator("#touch button.held").count() == 0, "phone: lifting the thumb releases the button")

    # two thumbs at once: steer and jump
    jump = middle('[data-key="Space"]')
    touch("touchStart", right)
    fingers.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [dict(right, id=0), dict(jump, id=1)]})
    mobile.wait_for_function("() => WH.app.simulation.state.airborne", timeout=5000)
    check(mobile.locator("#touch button.held").count() == 2, "phone: steering and jumping work together")
    mobile.wait_for_function("() => document.getElementById('button-down').textContent === 'Back flip'", timeout=5000)
    check(True, "phone: in the air the buttons show the flips")
    shot(mobile, "14-phone-jump")
    touch("touchEnd")

    mobile.wait_for_function("() => !WH.app.simulation.state.airborne", timeout=30000)
    mobile.tap("#pause-button")
    at = mobile.evaluate(STATE)["d"]
    mobile.wait_for_timeout(400)
    check(mobile.evaluate(STATE)["d"] == at and mobile.locator("#touch .left").is_hidden(), "phone: pause button pauses")
    shot(mobile, "15-phone-paused")
    mobile.tap("#menu-button")
    mobile.tap("#menu-modes button:nth-child(3)")
    mobile.tap("#panel-button")
    mobile.wait_for_timeout(500)
    check(mobile.locator("#touch .left").is_hidden() and mobile.locator("#pause-button").is_visible(),
          "phone: watching shows only the pause button")
    shot(mobile, "16-phone-watch")
    mobile.set_viewport_size({"width": 412, "height": 839})
    mobile.tap("#pause-button")
    mobile.tap("#menu-button")
    mobile.tap("#menu-modes button:nth-child(1)")
    shot(mobile, "17-phone-upright-menu")
    mobile.tap("#panel-button")
    mobile.wait_for_timeout(600)
    shot(mobile, "18-phone-upright-riding")
    mobile.evaluate("() => { const w = WH.app.simulation.world; w.obstacles.length = 0; w.ramps.length = 0; }")
    mobile.tap('[data-key="Space"]')
    mobile.wait_for_function("() => WH.app.simulation.state.airborne", timeout=15000)
    mobile.evaluate("() => { WH.app.simulation.state.vy = 14; }")
    mobile.wait_for_function("() => !document.getElementById('air').hidden", timeout=15000)
    sign, numbers, chart = (mobile.locator(f"#{name}").bounding_box() for name in ("air", "hud", "map"))
    check(sign["y"] >= numbers["y"] + numbers["height"] and sign["y"] + sign["height"] < chart["y"],
          "phone upright: the air sign covers neither the numbers nor the map")
    shot(mobile, "19-phone-upright-air")
    boxes = [mobile.locator(f"#touch .{side}").bounding_box() for side in ("left", "right")]
    check(boxes[0]["x"] + boxes[0]["width"] < boxes[1]["x"], "phone upright: button groups do not overlap")
    chart = mobile.locator("#map").bounding_box()
    check(chart["y"] + chart["height"] <= boxes[0]["y"], "phone: the map stays clear of the buttons")
    phone.close()

    check(all(u == page_url or u.startswith(SUPABASE) for u in requests),
          "only play.html and the optional online calls were loaded")
    check(not errors, f"no browser errors {errors}")
    check(all(u.startswith("file:") or u.startswith(SUPABASE) for u in requests), "no other internet needed")

    # ---------- no internet at all: the game still works and says so ----------
    offline = browser.new_page(viewport={"width": 1280, "height": 720})
    offline_errors = []
    offline.on("pageerror", lambda e: offline_errors.append(str(e)))
    offline.route(SUPABASE + "**", lambda route: route.abort())
    offline.goto(page_url)
    offline.wait_for_timeout(500)
    offline.click("#board-button")
    offline.wait_for_function("() => /reach/.test(document.getElementById('board-note').textContent)", timeout=8000)
    offline.click("#board-button")
    offline.click("#panel-button")
    offline.wait_for_timeout(1200)
    check(offline.evaluate(STATE)["d"] > 1 and not offline_errors, "without internet the game still plays and the board says so")
    browser.close()
