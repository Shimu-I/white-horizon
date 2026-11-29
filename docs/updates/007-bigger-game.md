# Update 007: bigger game, new board and snow

- **Date:** 2026-11-30
- **Done by:** Claude, requested by Shimu
- **Stage and task IDs:** 1.9 to 1.12

![The new game](../images/bigger-game.jpg)

## What changed
**Longer game with more to do**
- Three mountains: Pine Valley (900 m), Rock Ridge (1400 m), Horizon Peak (2000 m). Before: one of 600 m.
- Jump with Space, spin in the air, ramps, stars and trick points. A crooked landing costs a life.
- Main menu, progress bar, messages for tricks, and a best score for each mountain.

**Snowboard**
- New shape and artwork, metal edges, longer upturned nose, better bindings. Grab pose in the air.

**Snow**
- The flat blue stripe is now a soft groove with a shaded side and a bright ridge.
- Diamond-shaped spray is now grains and ragged powder clouds, with bursts on landing and falling.
- The large oval sparkles are smaller and rarer. Snow falls around the rider.

**Fixes found during checking**
- The first powder looked like round bubbles: gave it ragged noisy edges.
- Ramps looked like flat striped panels: added side walls, arrows and flags.
- Stars looked dark: they now glow.
- Ground pieces stayed in graphics memory for the whole mountain (53 MB of shapes on Horizon Peak
  if all were kept): pieces left behind are now freed.
- One Pine Valley layout could be finished without pressing anything: changed its seed and added a test.

## Files changed
- New: `docs/images/bigger-game.jpg`, `docs/images/gameplay.webp`, this file
- Updated: `game/` (page, style, settings, world, rules, rider, effects, scenery, renderer, main),
  `play.html`, `tests/`, `README.md`, documents in `docs/`

## Why
Shimu tested the game and asked for a better snowboard and real-looking snow, and said the game
was too short and simple.

## Testing
| Check | Result |
|---|---|
| C-012 automatic tests | Passed (45 tests, includes update 008) |
| C-013 headless browser check | Passed (19 checks) |
| C-016 picture review | Passed after the fixes above |
| C-017 speed and long run | See below |
| Ubuntu test T-005 | Not tested |

## Performance
Software graphics, 1280x720, median of 3 measurements: 138 ms per frame before this update,
131 ms after. No slowdown was measured, but software graphics say little about real hardware.
**Smoothness on the Ubuntu laptop is not confirmed.**

A watched AI run on Horizon Peak was followed in the browser for 1240 of 2000 m without errors
(the check stopped at its time limit). The number of graphics buffers stayed at 50 or below.

During picture taking, the graphics stopped once when the test script forced hundreds of frames in
one block. It did not happen again with frames drawn in small groups.

## Not done or known problems
- No sound, no touch controls, one flat sky colour.
- Feel of jumps, spins and difficulty has not been judged by a player.
- Scores from the older 600 m course cannot be compared with new scores.

## Next step
Shimu runs T-005.
