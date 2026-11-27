# Update 004: single-file game and merge permission

- **Date:** 2026-11-27
- **Done by:** Claude, after Shimu's Ubuntu test
- **Stage and task IDs:** 1.6

## Problem
On Shimu's laptop (Brave browser), the start screen appeared as plain text without design or 3D view.
The address bar showed `/run/user/1000/doc/.../index.html`. This is the Ubuntu document portal:
the sandboxed browser was given only `index.html`, so the style and script files could not load.
Opening a copy of `index.html` on its own in Claude's workspace produced the same screen.

## What changed
- Added `play.html`, the whole game in one file, built by `tools/build.js`.
- `index.html` now shows a clear message if its files cannot load.
- Added tests that `play.html` is up to date and needs no other file.
- The browser check now runs `play.html` alone in an empty folder.
- Added a gameplay screenshot to the README.
- Shimu gave Claude permission to push, pull and merge. Recorded in `CLAUDE.md` and
  `COLLABORATION.md`, with the request to show a picture and run steps when something works.
- Merged `stage-1-core-game` into `main`.

## Files changed
- New: `play.html`, `tools/build.js`, `tests/build.test.js`, `docs/images/gameplay.png`, this file
- Updated: `game/index.html`, `tests/browser_check.py`, `CLAUDE.md`, `README.md`, `docs/WORKLOG.md`,
  `docs/PROGRESS.md`, `docs/TESTING.md`, `docs/HOW_TO_RUN.md`, `docs/GAME.md`, `docs/COLLABORATION.md`

## Testing
| Check | Result |
|---|---|
| C-006 rule, build and document tests | Passed (15 tests) |
| C-007 browser check of `play.html` alone | Passed |
| T-002 on Ubuntu, first try with `index.html` | Failed |
| T-002 on Ubuntu with `play.html` | Not tested |

## Not done or known problems
- The fix has not been run on the Ubuntu laptop.
- 3D graphics in Brave on that laptop are still unconfirmed.

## Next step
Shimu opens `play.html` and completes T-002.
