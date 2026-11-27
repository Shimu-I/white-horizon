# Update 006: better snow and trees

- **Date:** 2026-11-28
- **Done by:** Claude, requested by Shimu
- **Stage and task IDs:** 1.8

![Before and after](../images/scenery-before-after.jpg)

## What changed
- Snow: brighter surface with blue shading, soft grain, faint groomed lines and sparkles. No more flat bands.
- Banks and drifts beside the track. The track itself stays flat.
- Trees: four kinds of pine with jagged branches, uneven snow, a snow mound and a soft shadow.
- Rocks: three shapes with snow on top and around the foot.
- Edge poles have yellow tips. Flying snow has two tones so it shows on white snow.
- Forest trees are joined into larger shapes to draw faster.
- Refreshed the animation in the README.

## Files changed
- New: `game/js/scenery.js`, `tests/scenery.test.js`, `docs/images/scenery-before-after.jpg`,
  `docs/images/rider.webp`, this file
- Updated: `game/index.html`, `game/js/renderer.js`, `game/js/effects.js`, `play.html`, `README.md`,
  `docs/GAME.md`, `docs/WORKLOG.md`, `docs/PROGRESS.md`, `docs/TESTING.md`
- Removed: `docs/images/rider.gif`

## Why
Shimu asked for improvements to the snow and the trees.

## Testing
| Check | Result |
|---|---|
| C-010 automatic tests | Passed (26 tests) |
| C-011 headless browser check and picture review | Passed |
| Ubuntu test T-004 | Not tested |

## Performance
In Claude's software graphics test, one frame took about 3 times as long as before (about 80,000
triangles per frame instead of 25,000). A graphics card should handle this easily, but this is **not confirmed**
on the Ubuntu laptop. If the game stutters there, we reduce the detail.

## Not done or known problems
- Rules and collision sizes did not change.
- The sky is still one flat colour. There are no distant mountains or falling snow.
- `docs/images/rider-poses.png` still shows the earlier snow.

## Next step
Shimu runs T-004.
