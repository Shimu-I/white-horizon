# Update 016: a game-style start screen, a logo and a sharper picture on phones

- **Date:** 2026-12-04
- **Done by:** Claude, after Shimu's phone report
- **Stage and task IDs:** U1.21, U1.22 (U1.23 open)

## What Shimu reported (from her phone, with two screenshots)
1. The hand gestures (swipe controls) do not work on the phone.
2. The picture resolution is low on the phone.
3. The start screen is not readable and has no logo.

## What changed
- **Start screen:** a dark card with high contrast, a **logo** (snowy peaks and a low sun) over the name, big icon tiles for the three mountains (1 to 3 peaks and the length) and the three modes (rider, two flags, eye), a trophy chip with the best score, icon chips for the controls, and a big amber **Start** button with a play sign. The sentences were removed. Screen readers still get full names.
- **Logo:** also used as the browser tab icon (inside the file, so `play.html` still needs no other file).
- **Sharpness on phones:** the "medium" drawing level now draws 1.5 pixels per CSS pixel instead of 1.25 (44% more pixels). "Auto" still turns down by itself if the phone is slow, and **Settings > Graphics > Sharp** forces the sharpest picture.
- **Gestures:** not changed. See "Not done".

## Files changed
`game/index.html`, `game/style.css`, `game/js/main.js`, `game/js/quality.js`, `tests/browser_check.py`, `tests/build.test.js`, `play.html`, docs.

## Why
- The first screenshot shows the game running with the new display, so the page loads. The start screen was the one place still full of sentences and small grey text, which Shimu had already asked to reduce.
- The drawing level for phones was chosen for speed on a slow phone (Huawei Y6 Pro). The cost is blur, which is a real trade-off, so the setting can be changed.

## Testing
| Check | Result |
|---|---|
| Claude check: automatic tests (104) | Passed |
| Claude check: browser check (57, laptop and simulated phones, with the new logo check) | Passed |
| Claude check: swipe on a simulated upright phone (412 x 839) | The ring appeared and the rider steered; nothing covers the picture |
| Ubuntu test | Not tested |
| Phone test | Not tested |

## Not done or known problems
- **Gestures on Shimu's real phone: not reproduced and not fixed.** The simulated phone works, so the cause is unknown. A question for Shimu is in the work log.
- The picture is still not sharp on a slow phone if "Auto" turns the drawing level down.
- Landscape (phone held sideways) menu was checked only by the "Start fits on the screen" check, not by eye.

## Next step
Shimu tells what happens when she touches the screen while riding (test T-013).
