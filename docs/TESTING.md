# Testing log

Two kinds of testing are recorded separately:

- **Claude check:** done in Claude's cloud workspace.
- **Ubuntu test:** done by Shimu on the Ubuntu laptop.

A Claude check never counts as an Ubuntu test.

## My laptop
Fill this in during T-001.

| Item | Value |
|---|---|
| Ubuntu version | |
| Processor | |
| Memory (RAM) | |
| Graphics | |
| Browser and version | Brave (version not reported) |
| Git version | |
| Python version | |
| Node.js version (if installed) | |

## Summary
| Test | What | Who | Date | Result |
|---|---|---|---|---|
| C-001 | Document links, project name and statuses | Claude | 2026-11-27 | Passed |
| C-002 | First upload visible on GitHub | Claude | 2026-11-27 | Passed |
| C-003 | Game rule tests (11) | Claude | 2026-11-27 | Passed |
| C-004 | Headless Chromium play check | Claude | 2026-11-27 | Passed |
| C-005 | Work log and document links | Claude | 2026-11-27 | Passed |
| C-006 | Rule, build and document tests (15) | Claude | 2026-11-27 | Passed |
| C-007 | Browser check of `play.html` alone | Claude | 2026-11-27 | Passed |
| C-008 | Rule, rider, build and document tests (21) | Claude | 2026-11-27 | Passed |
| C-009 | Browser check and review of every pose | Claude | 2026-11-27 | Passed |
| C-010 | Automatic tests with scenery (26) | Claude | 2026-11-28 | Passed |
| C-011 | Browser check and scenery pictures | Claude | 2026-11-28 | Passed |
| C-012 | Automatic tests with jumps, levels and AI (45) | Claude | 2026-11-30 | Passed |
| C-013 | Browser check with levels, jump and AI modes (19) | Claude | 2026-11-30 | Passed |
| C-014 | Repeat AI training of seed 1 | Claude | 2026-11-30 | Passed (same model) |
| C-015 | AI measured on unseen mountains ([ML.md](ML.md)) | Claude | 2026-11-30 | Done |
| C-016 | Picture review of the new game, phone-size menu | Claude | 2026-11-30 | Passed after fixes |
| C-017 | Frame time and long AI run in software graphics | Claude | 2026-11-30 | Partly checked |
| C-018 | Package download from npm and PyPI | Claude | 2026-11-30 | Failed: blocked |
| C-019 | Automatic tests with roadmap documents (45) | Claude | 2026-11-30 | Passed |
| C-020 | Automatic tests with recorded rides (48) | Claude | 2026-12-01 | Passed |
| C-021 | Browser check with simulated Android phone (30) | Claude | 2026-12-01 | Passed |
| C-022 | Recorded rides notice a changed score rule | Claude | 2026-12-01 | Passed (test failed as intended) |
| C-023 | Package download from npm and PyPI | Claude | 2026-12-01 | Failed: blocked |
| C-024 | Automatic tests with swipe controls and graphics settings (63) | Claude | 2026-12-01 | Passed |
| C-025 | Browser check with swipe controls and settings (40) | Claude | 2026-12-01 | Passed |
| C-026 | New rider model has the same corners as the old one | Claude | 2026-12-01 | Passed |
| C-027 | Time per picture on a slowed processor ([update 012](updates/012-swipe-and-speed.md)) | Claude | 2026-12-01 | Done: much shorter |
| C-028 | Many new trails: free route open, nothing off the snow (300 seeds per mountain) | Claude | 2026-12-01 | Passed |
| C-029 | Automatic tests with winding trails and map (69) | Claude | 2026-12-01 | Passed |
| C-030 | Browser check with split warning and map (43) | Claude | 2026-12-01 | Passed |
| C-031 | Rides recorded again after the intended rule change | Claude | 2026-12-01 | Done |
| C-032 | AI retrained, measured on unseen trails ([ML.md](ML.md)) | Claude | 2026-12-01 | Done |
| C-033 | Repeat AI training of seed 1 on the winding trails | Claude | 2026-12-01 | Passed (same model) |
| C-034 | Measured the old landing rule: about half of all arrow hold times in a jump ended in a fall | Claude | 2026-12-01 | Confirms Shimu's report |
| C-035 | Automatic tests with tricks and landings (91) | Claude | 2026-12-01 | Passed |
| C-036 | Browser check with flips on a laptop and a simulated phone (51) | Claude | 2026-12-01 | Passed |
| C-037 | Pictures of a backflip with a 360 spin, the landing and the phone layouts | Claude | 2026-12-01 | Reviewed |
| C-038 | Rides recorded again after the intended rule change, now with flips | Claude | 2026-12-01 | Done |
| C-039 | AI retrained and measured after the change ([ML.md](ML.md)) | Claude | 2026-12-01 | Done |
| C-040 | Repeat AI training of seed 1 after the change | Claude | 2026-12-01 | Passed (same model) |
| C-041 | Measured speed after the gentle start: 27 km/h at 5 s, 52 at 10 s, top about 70 (95 when tucking); braking holds 9 km/h | Claude | 2026-12-04 | Done |
| C-042 | Automatic tests (104): start, hearts, creatures, sound, shapes, display | Claude | 2026-12-04 | Passed |
| C-043 | Browser check with hearts, sound button and the new display (56) | Claude | 2026-12-04 | Passed |
| C-044 | Pictures of the display on a laptop, an upright phone and a phone held sideways, and of the creatures and a heart | Claude | 2026-12-04 | Reviewed |
| C-045 | Rides recorded again after the intended rule change | Claude | 2026-12-04 | Done |
| C-046 | AI retrained and measured ([ML.md](ML.md)) | Claude | 2026-12-04 | Done |
| C-048 | Automatic tests after the start screen change (104) | Claude | 2026-12-04 | Passed |
| C-049 | Browser check with the logo check (57) | Claude | 2026-12-04 | Passed |
| C-050 | Swipe on a simulated upright phone, nothing covers the picture | Claude | 2026-12-04 | Passed (does not match Shimu's report) |
| C-051 | Strict TypeScript check of the rules (no errors) | Claude | 2026-12-05 | Passed |
| C-052 | Automatic tests with the compiled rules (106) | Claude | 2026-12-05 | Passed |
| C-053 | Old JavaScript rules against new compiled rules, 120 mountains and 120 rides (3,000 random steps each) | Claude | 2026-12-05 | Identical |
| C-054 | Browser check with the compiled rules | Claude | 2026-12-05 | Passed (57 checks) |
| C-055 | Automatic tests with the online code (117) | Claude | 2026-12-11 | Passed |
| C-056 | Browser check with a fake Supabase (68 checks) | Claude | 2026-12-11 | Passed |
| C-057 | Schema applied on the real database; rights, bad rows refused, ride logs unreadable, update/delete refused (as `anon`, rolled back) | Claude | 2026-12-19 | Passed |
| C-058 | Supabase security advisor | Claude | 2026-12-19 | No warnings |
| C-047 | Repeat AI training of seed 1 | Claude | 2026-12-04 | Passed (same model) |
| T-001 | Ubuntu laptop readiness | Shimu | | Not tested |
| T-002 | Play the core game | Shimu | 2026-11-27 | Partly checked: opens and displays; other lines open |
| T-003 | New animated rider | Shimu | 2026-11-28 | Partly checked: rider appears |
| T-004 | New snow and trees | Shimu | 2026-11-29 | Partly checked: asked for more real snow |
| T-005 | New board, snow, jumps and mountains | Shimu | 2026-12-01 | Partly checked: lines 1, 2, 6, 8 and 9 passed; line 5 failed |
| T-006 | AI rider | Shimu | | Not tested |
| T-007 | Android phone controls | Shimu | 2026-12-01 | Partly checked: buttons work but are unpleasant; not smooth |
| T-008 | Web link and GitHub tests | Shimu | 2026-12-01 | Passed |
| T-009 | Swipe controls and phone speed | Shimu | | Not tested |
| T-010 | Winding trails, splits and map | Shimu | | Not tested |
| T-011 | Tricks and landings | Shimu | | Not tested |
| T-012 | Start, hearts, creatures, sound and display | Shimu | | Not tested |

## T-001: laptop readiness
Run these commands in a terminal:

```bash
lsb_release -ds
lscpu | grep "Model name"
free -h
lspci | grep -iE "vga|3d"
git --version
python3 --version
node --version
```

`command not found` for `node` is fine for now. Do not install anything yet.

Then open <https://get.webgl.org> in your browser. A spinning cube means the browser can show 3D graphics.

**Pass if:** Git works and the spinning cube appears.

**Result:** Not tested
**Date:**
**Output and notes:**

## C-004: what the browser check covered
Start screen, movement, right steering, pause and continue, restart, end of run, ride again,
finish line, no browser errors, no internet requests. Screenshots were reviewed.
Software graphics were used, so speed on real hardware is unknown.

## C-017: speed and long run
Software graphics, 1280x720: 131 ms per frame (median of 3), 138 ms for the previous version.
A watched run on Horizon Peak reached 1240 of 2000 m in the browser without errors before the time limit.
Speed on real graphics hardware is unknown.

## T-002: play the core game
Get the game as described in [HOW_TO_RUN.md](HOW_TO_RUN.md), then check each line.

| # | Check | Passed? |
|---|---|---|
| 1 | The start screen appears | |
| 2 | The mountain, rider, trees and rocks are visible | |
| 3 | Left and right steering work | |
| 4 | Up is faster and Down is slower | |
| 5 | Hitting an obstacle removes one life | |
| 6 | Losing 3 lives ends the run | |
| 7 | Reaching 600 m shows the finish result | |
| 8 | P pauses and continues, R restarts | |
| 9 | Movement is smooth | |
| 10 | Speed and steering feel comfortable | |

### Try 1
**Result:** Failed
**Date:** 2026-11-27
**Browser:** Brave
**Notes:** Opened `game/index.html` with `xdg-open`. Only unstyled text and a Start button appeared.
The terminal printed `Opening in existing browser session.` and a `zygote ... Broken pipe` error.
Cause and fix: [update 004](updates/004-single-file-fix.md).

### Try 2 (open `play.html`)
**Result:** Partly checked, from Shimu's two screenshots
**Date:** 2026-11-27
**Browser:** Brave
**Notes:**
- Line 1 passed: the start screen appears.
- Line 2 passed: mountain, rider, trees and rocks are visible.
- Line 5 passed: the second picture shows 1 life left, and the score includes two collision penalties.
- Lines 3, 4 and 6 to 10: not reported.
- Feedback: the character looked like a few square blocks (addressed in update 005).

## T-003: new animated rider
| # | Check | Passed? |
|---|---|---|
| 1 | The new character looks good | |
| 2 | Left and right turns lean the board and body | |
| 3 | Up makes a tuck, Down turns the board and sprays snow | |
| 4 | A collision shows a fall and getting up | |
| 5 | The finish shows raised arms | |
| 6 | Movement is smooth | |

**Result:** Partly checked, from Shimu's screenshot
**Date:** 2026-11-28
**Notes:** The new rider, shadow and track appear in Brave. The numbered lines were not rated.

## T-004: new snow and trees
| # | Check | Passed? |
|---|---|---|
| 1 | The snow looks good | |
| 2 | The trees and rocks look good | |
| 3 | Obstacles are still easy to see | |
| 4 | Movement is still smooth | |

**Result:** Partly checked, from Shimu's message and two screenshots
**Date:** 2026-11-29
**Notes:**
- The snow effect does not look real (addressed in update 007).
- Also asked: better snowboard, game too short and simple, and where is the machine learning
  (updates 007 and 008).
- Lines 2 to 4 were not rated.

## T-005: new board, snow, jumps and mountains
T-005 replaces the open lines of T-002 and T-003 (the course is now longer than 600 m).

| # | Check | Passed? |
|---|---|---|
| 1 | The snowboard looks better | Yes |
| 2 | The snow spray and groove look real enough | Yes ("snow looks good") |
| 3 | Steering and speed feel comfortable | |
| 4 | Space jumps, and a hop can clear a rock | |
| 5 | Ramps and spins work, landing feels fair | No: keeps getting "Crooked landing" |
| 6 | Stars are collected | Yes (screenshot) |
| 7 | All three mountains can be chosen, difficulty feels right | |
| 8 | Finishing shows the result and saves a best score | Yes (screenshot) |
| 9 | Movement is smooth | Yes (laptop) |

**Result:** Partly checked, from Shimu's messages and screenshot
**Date:** 2026-12-01
**Notes:**
- Line 5: Shimu later asked why she keeps getting crooked landings and asked for flips and more
  dramatic landings. The device was not reported. Changed in update 014; to be tested again in T-011.
- Laptop "MSI B7", Brave. The screenshot shows Pine Valley finished in 57.8 s with 12 stars,
  100 trick points, score 1722 and "New best score!".
- Lines 3, 4, 5 and 7 were not rated.
- The screenshot showed the finish banner filling the screen (raised in update 012).

## T-006: AI rider
| # | Check | Passed? |
|---|---|---|
| 1 | Watch the AI: Trained rides much better than Beginner | |
| 2 | The "What the AI sees" panel is understandable | |
| 3 | Race the AI works and names a winner | |

**Result:** Not tested
**Date:**
**Notes:**

## T-007: Android phone
Open the web link on the phone.

| # | Check | Passed? |
|---|---|---|
| 1 | Menu fits the screen and Start can be tapped | |
| 2 | Arrows steer, also when sliding the thumb | |
| 3 | Jump works while steering | |
| 4 | Tuck, Brake and pause work | |
| 5 | Buttons do not cover the way ahead | |
| 6 | Movement is smooth | No |

**Result:** Partly checked, from Shimu's message
**Date:** 2026-12-01
**Phone model and browser:** Huawei Y6 Pro; browser not reported
**Notes:**
- The game works on the phone and the buttons work.
- Pressing the buttons is difficult and does not feel good; Shimu asked for gestures.
- Lines 1 to 5 were not rated one by one.

## T-008: web link and GitHub tests
Switch on GitHub Pages as in [HOW_TO_RUN.md](HOW_TO_RUN.md).

| # | Check | Passed? |
|---|---|---|
| 1 | The **Automatic tests** job is green | Yes |
| 2 | The **Browser check** job is green | Yes |
| 3 | The web link opens the game | Yes (laptop and phone) |

**Result:** Passed (lines 1 and 2 from Shimu's screenshot, line 3 from her message)
**Date:** 2026-12-01
**Notes:**
- Run #3 (started by hand on `main`) is green, so the tests, browser check and publishing all succeeded.
- Run #1 (branch `web-link`) is green.
- Run #2 (the merge into `main`) failed, probably because Pages was not switched on yet.
  Claude has not seen its log.
- Shimu reported on 2026-12-01 that the web link works on the laptop and the phone.

## T-009: swipe controls and phone speed
Open the web link on the phone and reload the page. Turn the phone sideways.

| # | Check | Passed? |
|---|---|---|
| 1 | Sliding left and right steers comfortably | |
| 2 | A tap jumps, and a second finger jumps while steering | |
| 3 | Sliding up tucks and down brakes, without happening by accident | |
| 4 | Movement is smoother than before | |
| 5 | The finish banner no longer fills the screen | |

Pause during a ride and write down the line "Drawing speed".

**Result:** Not tested
**Date:**
**Drawing speed shown:**
**Notes:**

## T-010: winding trails, splits and map
Laptop and phone. Reload the web link first, or `git pull` and open `play.html`.

| # | Check | Laptop | Phone |
|---|---|---|---|
| 1 | The bends are clear and fun to follow | | |
| 2 | The split is easy to understand and both sides can be ridden | | |
| 3 | The map is readable and does not cover anything important | | |
| 4 | The difficulty of the three mountains feels right | | |
| 5 | Movement is as smooth as before | | |
| 6 | Racing and watching the AI work | | |

**Result:** Not tested
**Date:**
**Notes:**

## T-011: tricks and landings
Laptop and phone. Reload the web link, or `git pull` and open `play.html`.

| # | Check | Laptop | Phone |
|---|---|---|---|
| 1 | Letting go of left / right before touching the snow lands safely | | |
| 2 | A backflip and a front flip are easy to start | | |
| 3 | The sign (Flipping / Ready to land) helps and is readable | | |
| 4 | Falls feel deserved, not random | | |
| 5 | The landing looks and feels dramatic enough | | |
| 6 | Slow motion feels good, not annoying | | |
| 7 | No tricks happen by accident | | |
| 8 | Movement stays smooth, also in big landings | | |

**Result:** Not tested
**Date:**
**Notes:**

## T-012: start, hearts, creatures, sound and display
Laptop and phone. Reload the web link, or `git pull` and open `play.html`. Turn the phone sideways, then upright.

| # | Check | Laptop | Phone |
|---|---|---|---|
| 1 | The start is gentle and I can steer before the speed builds | | |
| 2 | Tuck makes me faster and brake slows me, and the speed bar shows it | | |
| 3 | Stars make a nice sound and the score box reacts | | |
| 4 | Hearts are findable, give a life, and the hearts show it | | |
| 5 | Snowmen and yetis look good and are fair to dodge | | |
| 6 | The display is clear without reading words, and does not cover the trail | | |
| 7 | The speaker button and the M key turn sound off and on | | |
| 8 | The result screen is easy to understand | | |
| 9 | Movement is still smooth (note the "Drawing speed" line on the pause screen) | | |

**Result:** Not tested
**Date:**
**Notes:**

## T-015: post a score and see the leaderboard
The database is ready (T-014 was done by Claude through the connector; repeated on the new project on 2026-12-31). Do a hard reload first (Ctrl+Shift+R) so you do not get the old page. Use the web link after the workflow publishes, or `play.html` after `git pull`.
Steps: finish a ride on Pine Valley in Ride mode, type a name, press Post. Then go to the main menu and press Top scores.
Expected result: after Post you see a rank like #1; Top scores lists your name and score. With airplane mode on, Post says "No connection. Try again" and the game still works.
Result: Not tested
Date:
What happened:

## T-014: run the database SQL (done by Claude through the connector on 2026-12-19, and again on the new project on 2026-12-31; Shimu's own run is no longer needed)
Steps: Supabase project > SQL Editor > New query > paste `database/schema.sql` > Run. Then Table Editor.
Expected result: "Success"; tables `scores` and `ride_logs` exist with RLS enabled.
Result: Not tested
Date:
What happened (error text or screenshot):

## T-013: swipe on the phone (reported broken)
Shimu reported on 2026-12-04 that the hand gestures do not work on her phone, with two screenshots (game running, start screen).
Steps: start a ride, put one finger on the mountain and slide right, then left, then tap.
Expected result: a ring and a dot appear under the finger and the rider turns.
Questions for Shimu: Does the ring appear? Does nothing happen, or does the page scroll or reload? Does it also fail with **Settings > Phone controls > Buttons**? Which browser?
Result: Failed on 2026-12-04 (Shimu's report). **Passed on 2026-12-05: Shimu reported that the touch gestures work on her phone now.**
Cause: not identified. Claude could not reproduce it before, and has not changed the gesture code since. It may have been an older copy of the page kept by the phone's browser, or an effect of a later update; this is a guess, not a finding.
Date: 2026-12-04, 2026-12-05

## Template for new tests
```markdown
## T-000: name
Steps:
Expected result:
Result: Passed / Failed / Not tested
Date:
What happened (error text or screenshot):
```
