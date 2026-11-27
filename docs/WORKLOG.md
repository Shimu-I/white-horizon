# Work log

Read this first. It says what was done last and what is planned next.
It is updated with **every** change to the project.

## Right now
**Last updated:** 2026-11-28

**Last done:** better snow, trees and rocks, merged into `main`.

**Planned next:**
1. Shimu tries the new scenery (T-004) and rates the rider (T-003).
2. Claude fixes or improves what Shimu reports.
3. Start stage 2: the Q-learning rider.

**Waiting on Shimu:**
- Opinion on the snow and trees, and whether the game is still smooth.
- Open lines of T-002 and T-003, and T-001.
- Decision D1: keep plain WebGL, or change to Three.js ([REQUIREMENTS.md](REQUIREMENTS.md)).

## History (newest first)

### 006: snow and trees (2026-11-28)
- **Reported by Shimu:** screenshot of the new rider on Ubuntu; asked for better snow and trees.
- **Did:** new snow surface and banks, new pines and rocks, soft shadows, faster forest drawing.
- **Checked by Claude:** 26 tests, browser check and before/after pictures.
- **Not checked:** looks and smoothness on the Ubuntu laptop.
- **Details:** [update 006](updates/006-snow-and-trees.md)

### 005: animated snowboarder (2026-11-27)
- **Reported by Shimu:** the game opens in Brave on Ubuntu; the character looked like square blocks.
- **Did:** new jointed rider, movements, spray, track, shadow, closer camera.
- **Checked by Claude:** 21 tests, browser check and pictures of every pose.
- **Not checked:** the new rider on the Ubuntu laptop.
- **Details:** [update 005](updates/005-animated-rider.md)

### 004: single-file game and merge (2026-11-27)
- **Found:** Shimu's first test failed. The browser received only `index.html`.
- **Did:** added `play.html`; recorded permission to merge; merged into `main`.
- **Checked by Claude:** 15 tests and the browser check of `play.html` alone passed.
- **Not checked:** the fix on the Ubuntu laptop.
- **Details:** [update 004](updates/004-single-file-fix.md)

### 003: core game and work log (2026-11-27)
- **Did:** added this log and `CLAUDE.md`; built slope, rider, steering, speed, obstacles, collisions, score, finish and restart.
- **Checked by Claude:** 11 rule tests and a headless Chromium play check passed.
- **Not checked:** Ubuntu laptop, Firefox, real graphics hardware, how the controls feel to a player.
- **Details:** [update 003](updates/003-core-game.md)

### 002: first upload (2026-11-27)
- **Did:** upload access started working; first commit on `main`; tracker updated on `docs-upload-status`.
- **Checked by Claude:** branches visible on GitHub.
- **Details:** [update 002](updates/002-first-upload.md)

### 001: documentation setup (2026-11-27)
- **Did:** wrote the README and docs folder, cleaned the requirements.
- **Checked by Claude:** links, project name and statuses.
- **Details:** [update 001](updates/001-documentation-setup.md)

## How to add an entry
1. Rewrite **Right now**.
2. Add a new entry at the top of **History**: did, checked, not checked, link to the update file.
