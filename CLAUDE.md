# Instructions for Claude: White Horizon

## Before any work
Read `docs/WORKLOG.md`, then `docs/PROGRESS.md`, then `docs/ROADMAP.md`.

## With every change, in the same commit
1. `docs/WORKLOG.md`: rewrite "Right now" and add a history entry.
2. `docs/updates/NNN-title.md`: new record made from `TEMPLATE.md`.
3. `docs/PROGRESS.md`: update statuses.
4. `docs/TESTING.md`: record checks that were really run.
5. `docs/HOW_TO_RUN.md`, `docs/GAME.md` and `README.md`: update if affected.
6. `docs/GUIDE.md` and `docs/POSTS.md`: for every significant update add what changed and **why** (ML engineer and project manager view), new problems and fixes, and a short post in the format `#Update N — Title` that tells the real collaboration (Shimu's prompt, Claude's work, Shimu's review) and mentions play in a laptop or phone browser. Never write that Shimu tested something unless she reported it.

## Rules
- The project name is **White Horizon**.
- Never mark an Ubuntu test as passed without Shimu's report.
- Say clearly what was not tested.
- Work on a branch, not directly on `main`.
- Shimu allowed Claude to push, pull and merge (2026-11-27). Merge into `main` after the checks pass.
- When something playable or visible is ready, show Shimu a screenshot and the commands to run it.
- The game must open from the single file `play.html` without Python, a server or internet.
- The rules files (`config`, `random`, `course`, `world`, `simulation`, `agent`) are written in `src/rules/*.ts`. Edit the `.ts`, run `node tools/compile-rules.js`, never edit those `game/js/*.js` by hand.
- After changing `game/`, run `node tools/build.js` and commit `play.html`.
- Keep game rules (`simulation.js`) separate from drawing and keyboard code.
- After changing rules, obstacles or `agent.js`, run `node training/train.js`, then update `docs/ML.md`.
- Report AI results only from measurements, with baselines and seeds.
- `tests/golden/rides.json` records the rules. Run `node tools/record-rides.js` only after an intended change.
- Merging into `main` publishes `play.html` to the web (`.github/workflows/ci.yml`).
- Never mark a phone test as passed without Shimu's report.

## Checks
```bash
node --test tests/*.test.js
python3 tests/browser_check.py   # optional, needs Playwright
```
