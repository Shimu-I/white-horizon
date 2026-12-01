# Update 013: winding trails, splits, corner map and a retrained AI

- **Date:** 2026-12-01
- **Done by:** Claude, after Shimu's request
- **Stage and task IDs:** U1.9, U1.10

## What Shimu asked
A path that is not straight, a map in a bottom corner, and a game unlike others.

## What changed
- Trails **bend** and change width. Harder mountains bend more and are narrower.
- Trails **split** around a patch of forest: Pine Valley once, Rock Ridge twice, Horizon Peak three times.
  One side has more stars, a ramp and more obstacles; the other is quieter. A popup and a signboard
  say which side.
- The edges follow the bends and turn the board along them. Scraping costs speed.
- A **map** in the bottom left shows the trail ahead, obstacles, stars, ramps, both riders and progress.
  It replaces the progress bar. With phone buttons it sits above the arrows.
- The camera follows the bends and stays out of the split forest.
- The AI now sees where the trail leads and where the edge is. It was **retrained** (100,000 episodes,
  3 seeds) and measured again ([ML.md](../ML.md)). A new comparison rider only follows the trail.
- Ground and forest pieces are built faster.
- The rules changed on purpose, so the recorded rides were made again. Best scores saved in a browser
  come from the old straight mountains.

## Files changed
`game/js/course.js` and `minimap.js` (new), `config.js`, `world.js`, `simulation.js`, `agent.js`,
`ai-model.js`, `scenery.js`, `renderer.js`, `main.js`, `game/index.html`, `game/style.css`,
`training/`, `tools/rides.js`, `play.html`, tests and documents.

## Why
A trail with bends and choices plays differently from a straight run, and gives the AI a harder,
more interesting task.

## Testing
| Check | Result |
|---|---|
| Claude check: 300 seeds per mountain, free route open, nothing off the snow, a simple rider finishes 100 of them | Passed |
| Claude check: automatic tests (69) | Passed |
| Claude check: browser check with split warning and map (43) | Passed |
| Claude check: pictures of bends, splits, watch and phone layouts | Reviewed |
| Claude check: training seed 1 repeated | Passed (same model) |
| Shimu test (T-010) | Not tested |

## Not done or known problems
- Fun, difficulty and smoothness with the new trails are unknown until Shimu tries them.
- The phone speed measurement in update 012 was made on the straight track and not repeated.
- The AI usually cannot finish Horizon Peak, and its middle stage is no better than the first.
- The AI does not know which side of a split has stars.

## Next step
Shimu runs T-009 and T-010. Then fix what is reported and start the TypeScript port.
