# Game guide

## Rules
- The course is 600 m long and 40 m wide.
- You have 3 lives. Hitting a tree or rock costs one.
- After a hit you are down for 1 second, then safe from hits for 1.5 seconds (you blink).
- The track edge stops you and slows you slightly.
- The mountain is the same every run.

## Score
| Part | Points |
|---|---|
| Distance | 1 per metre |
| Finish | 500 |
| Time bonus (finish only) | 10 per second under 60 seconds |
| Collision | minus 50 |

The score never goes below 0.

## Code layout
| File | Job |
|---|---|
| `play.html` | The whole game in one file (generated, do not edit) |
| `tools/build.js` | Creates `play.html` from `game/` |
| `game/index.html`, `game/style.css` | Page and screen panels |
| `game/js/config.js` | All settings |
| `game/js/random.js` | Repeatable random numbers |
| `game/js/world.js` | Builds the mountain and keeps a free route |
| `game/js/simulation.js` | Rules, physics, collisions, score |
| `game/js/math.js` | 3D calculations |
| `game/js/rider.js` | Snowboarder shape and movement |
| `game/js/effects.js` | Snow spray and track |
| `game/js/scenery.js` | Snow ground, trees, rocks and finish gate shapes |
| `game/js/renderer.js` | Drawing with WebGL |
| `game/js/main.js` | Keyboard, screens and game loop |
| `tests/` | Automatic checks |

## Ready for AI training
`simulation.js` runs without a screen: create it with a seed, call `step(action)` and read `state`.
Actions are `steer` (-1, 0, 1), `tuck` and `brake`. Stage 2 can use this directly in JavaScript.
A later Python version for PPO must be checked to behave the same way.

## Current limits
- One fixed mountain in the game. No ramps, jumps or tricks yet.
- No sound.
- Keyboard only, no touch controls.
- No AI rider yet.
- Best scores are not saved.
