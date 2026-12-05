# Update 019: the game rules in TypeScript

- **Date:** 2026-12-05
- **Done by:** Claude, after Shimu said "go" to the plan in update 017
- **Stage and task IDs:** U1.6

## What changed
The six rules files (`config`, `random`, `course`, `world`, `simulation`, `agent`) are now typed TypeScript in `src/rules/`, plus `src/rules/types.d.ts` that describes the shapes (settings, mountain, rider state, actions). `tools/compile-rules.js` compiles them with `tsc` into the same `game/js/*.js` files as before, with a banner saying they are generated. The game, training and tests load those files exactly as before.

## Files changed
`src/rules/*.ts` (new), `tsconfig.rules.json`, `tools/compile-rules.js`, `tests/rules-ts.test.js`, `.github/workflows/ci.yml` (installs the compiler and checks the files are up to date), `game/js/{config,random,course,world,simulation,agent}.js` (now generated), `play.html`, `CLAUDE.md`, docs.

## Why
- Types let the compiler find mistakes in the rules before the game runs, and are what a modern web project (and a portfolio reviewer) expects.
- Compiling to the old files means the drawing, the sound, the input, the AI training and the tests did not need to change in the same update. One change at a time.
- Vite was not used: it needs package downloads, which are off in this workspace. It can come later through GitHub Actions.

## Testing
| Check | Result |
|---|---|
| Type check, strict mode | Passed with no errors |
| Recorded rides and mountains (`golden.test.js`) | Passed, unchanged |
| Automatic tests (106, including the new up-to-date check) | Passed |
| Old JavaScript against new, run directly: 120 random mountains and 120 random rides of 3,000 steps with random actions | Identical every time (a one-off script, not kept in the repo) |
| Browser check | Passed (57 checks) |
| Ubuntu test | Not tested |
| Phone test | Not tested |

## Not done or known problems
- Only the rules are TypeScript. Drawing, sound, input and the AI training scripts are still JavaScript.
- No Vite and no Three.js yet.
- The compiled files now start with `"use strict"` (TypeScript 7 always writes it). Nothing changed in any test, but it is a difference.
- The CI pin `typescript@7.0.2` is the version used here; I could not check from this workspace that the registry has exactly that version. If the GitHub step fails on install, that is the first thing to look at.
- The AI model was not retrained: the rules did not change.

## Next step
Scores and the leaderboard through Supabase, after Shimu has run the SQL (T-014).
