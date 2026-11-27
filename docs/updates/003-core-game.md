# Update 003: core game and work log

- **Date:** 2026-11-27
- **Done by:** Claude, requested by Shimu
- **Stage and task IDs:** 1.1 to 1.5

## What changed
- Added a work log (`docs/WORKLOG.md`) and instructions in `CLAUDE.md` to update it with every change.
- Built the first playable game: 3D slope, snowboarder, steering, tuck and brake, trees and rocks,
  collisions, lives, score, finish line, pause and restart.
- Every mountain keeps a free route to the finish.
- Added automatic tests.

## Files changed
- New: `game/`, `tests/`, `CLAUDE.md`, `docs/WORKLOG.md`, `docs/GAME.md`, this file
- Updated: `README.md`, `docs/README.md`, `docs/PROGRESS.md`, `docs/HOW_TO_RUN.md`,
  `docs/TESTING.md`, `docs/REQUIREMENTS.md`, `docs/COLLABORATION.md`

## Why
Stage 1 is needed before any machine learning. The work log keeps both of us aware of the last step and the next plan.

## Technology note
Three.js was proposed. It was not available in Claude's workspace and package installs were blocked,
so the game uses WebGL, which is built into browsers. Nothing needs to be installed to play.

## Testing
| Check | Result |
|---|---|
| C-003 rule tests | Passed (11 tests) |
| C-004 headless Chromium play check | Passed |
| C-005 document tests | Passed |
| Ubuntu tests T-001, T-002 | Not tested |

## Not done or known problems
- Not tested on the Ubuntu laptop, in Firefox or with real graphics hardware.
- Speed, steering and difficulty have not been tried by a player and may need tuning.
- See "Current limits" in [GAME.md](../GAME.md).
- `docs-upload-status` was not merged into `main` when this work started. This branch includes it.

## Next step
Shimu runs T-001 and T-002.
