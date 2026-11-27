# Update 005: animated snowboarder

- **Date:** 2026-11-27
- **Done by:** Claude, requested by Shimu
- **Stage and task IDs:** 1.7

## What changed
- Replaced the block character with a rounded, jointed snowboarder.
- Added movements for riding, both turns, tuck, brake, fall, getting up and finish.
- Added snow spray, a track in the snow and a shadow.
- Moved the camera a little closer.
- Added `docs/CHARACTER.md`, including a prompt for reference pictures.
- Recorded the Ubuntu results shown in Shimu's screenshots.

## Files changed
- New: `game/js/rider.js`, `game/js/effects.js`, `tests/rider.test.js`, `docs/CHARACTER.md`,
  `docs/images/rider-poses.png`, `docs/images/rider.gif`, this file
- Updated: `game/index.html`, `game/js/renderer.js`, `game/js/math.js`, `game/js/main.js`,
  `play.html`, `README.md` and the other documents
- Removed: `docs/images/gameplay.png` (replaced by the animation)

## Why
Shimu asked for a better-looking character that moves like a real snowboarder.

## Testing
| Check | Result |
|---|---|
| C-008 rule, rider, build and document tests | Passed (21 tests) |
| C-009 headless browser check and review of every pose | Passed |
| Ubuntu test of the new rider (T-003) | Not tested |

## Not done or known problems
- Not tried on the Ubuntu laptop. Smoothness with the new model is unknown there.
- Rules are unchanged: the rider still passes through obstacles while blinking after a fall.
- See "Current limits" in [CHARACTER.md](../CHARACTER.md).

## Next step
Shimu runs T-003 and finishes the open lines of T-002.
