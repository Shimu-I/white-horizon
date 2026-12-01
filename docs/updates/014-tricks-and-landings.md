# Update 014: flips, fairer landings and dramatic touchdowns

- **Date:** 2026-12-01
- **Done by:** Claude, after Shimu's request
- **Stage and task IDs:** U1.11, U1.12, U1.13

## What Shimu asked
How does the crooked landing work, why does it keep happening, why is there no flip in the air, and
could landings be as dramatic as a real snowboarder's.

## Why landings kept failing
Holding left or right in the air spun the board, and a landing was safe only within 40 degrees of straight
or backwards. An arrow already held at take-off spun it too. Claude measured every hold time:
about half of them ended in a fall (51% for a hop, 54% off a ramp). Many ramp jumps also flew further
than the area kept clear of obstacles.

## What changed
**Rules**
- Letting go in the air straightens the board.
- Keys held at take-off do nothing until pressed again.
- **Backflip** and **front flip**: one press, one whole flip. Two presses off a ramp make a double.
- Landings are now **perfect**, **clean**, **sketchy** (half points, slower, no life lost) or a fall
  (more than 72 degrees off). Table in [GAME.md](../GAME.md).
- Flips score 400 each; spinning and flipping together scores 1.5 times as much.
- The area kept free of obstacles after a ramp is longer.

**Controls**
- Keyboard: up / down flip, left / right spin. Phone swipe: swipe up, down or sideways in the air.
  Phone buttons: Tuck and Brake change to Front flip and Back flip in the air.
- A very quick tap on up or down is no longer missed.

**Picture**
- The rider turns head over heels, and swings round after landing backwards.
- Knees take the landing; a sketchy one wobbles. Bigger jumps throw more snow and shake the camera.
- The camera pulls back in the air. Slow motion during tricks.
- An air sign shows the trick keys, then **Flipping**, **Board sideways** or **Ready to land**.
- Gold popup for a perfect landing or a flip, red for a fall.
- Movement is drawn between the game's fixed steps, so slow motion and fast screens look even.

The rules changed on purpose, so the recorded rides were made again (now including flips), and the AI
was trained and measured again ([ML.md](../ML.md)).

## Files changed
`game/js/config.js`, `simulation.js`, `world.js`, `gestures.js`, `rider.js`, `effects.js`, `renderer.js`,
`main.js`, `ai-model.js`, `game/index.html`, `game/style.css`, `training/results/`, `tools/rides.js`,
`tools/record-rides.js`, `play.html`, tests and documents.

## Testing
| Check | Result |
|---|---|
| Claude check: old landing rule measured | Confirms the report |
| Claude check: automatic tests (91), including every arrow hold time followed by letting go | Passed |
| Claude check: browser check with flips, laptop and simulated phone (51) | Passed |
| Claude check: pictures of a flip, the landing and phone layouts | Reviewed |
| Claude check: training seed 1 repeated | Passed (same model) |
| Shimu test (T-011) | Not tested |

## Not done or known problems
- How the tricks feel, and how smooth they are on a real phone, are unknown until Shimu tries them.
- Camera shake and slow motion cannot be judged from still pictures, and there is no setting to turn
  them off.
- A flip pressed very late still ends in a fall.
- No grabs, rails, sound or riding backwards.
- The AI does not do tricks.
- The retrained AI in the game (seed 1) finished fewer hard test mountains than before (78%, was 86%).
  Its middle stage is still not better than the first on easy and medium test mountains.

## Next step
Shimu runs T-011 (and T-009, T-010). Then tune what feels wrong.
