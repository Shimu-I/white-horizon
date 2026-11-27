# Instructions for Claude: White Horizon

## Before any work
Read `docs/WORKLOG.md`, then `docs/PROGRESS.md`.

## With every change, in the same commit
1. `docs/WORKLOG.md`: rewrite "Right now" and add a history entry.
2. `docs/updates/NNN-title.md`: new record made from `TEMPLATE.md`.
3. `docs/PROGRESS.md`: update statuses.
4. `docs/TESTING.md`: record checks that were really run.
5. `docs/HOW_TO_RUN.md`, `docs/GAME.md` and `README.md`: update if affected.

## Rules
- The project name is **White Horizon**.
- Never mark an Ubuntu test as passed without Shimu's report.
- Say clearly what was not tested.
- Work on a branch, not directly on `main`.
- The game must open from `game/index.html` without Python, a server or internet.
- Keep game rules (`simulation.js`) separate from drawing and keyboard code.

## Checks
```bash
node --test tests/*.test.js
python3 tests/browser_check.py   # optional, needs Playwright
```
