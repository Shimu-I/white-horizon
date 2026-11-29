# Work log

Read this first. It says what was done last and what is planned next.
It is updated with **every** change to the project.

## Right now
**Last updated:** 2026-11-30

**Last done:** longer game (jumps, ramps, stars, three mountains), new snowboard and snow effects,
and the first AI rider (Q-learning). Merged into `main`.

**Planned next:**
1. Shimu tries the new game (T-005) and the AI rider (T-006).
2. Claude fixes or improves what Shimu reports.
3. Next ML step: randomized mountains (stage 3), then PPO (stage 4).

**Waiting on Shimu:**
- T-005 and T-006, including whether the game is smooth.
- Decision D1: keep plain WebGL, or change to Three.js ([REQUIREMENTS.md](REQUIREMENTS.md)).
- Decision D2: mountain randomization before PPO?
- T-001 (laptop details).

## History (newest first)

### 008: first AI rider, Q-learning (2026-11-30)
- **Asked by Shimu:** are we using machine learning?
- **Did:** Q-learning rider, race and watch modes, training scripts, saved results, ML document.
- **Checked by Claude:** training repeats exactly; measured on unseen mountains with 3 seeds.
- **Not checked:** the AI modes on the Ubuntu laptop.
- **Details:** [update 008](updates/008-q-learning.md)

### 007: bigger game, new board and snow (2026-11-30)
- **Reported by Shimu:** snow effect not real; wants a better board; game too short and simple.
- **Did:** three longer mountains, jumps, spins, ramps, stars, new board, groove, powder, falling snow.
- **Checked by Claude:** 45 tests, 19 browser checks, pictures, software speed comparison.
- **Not checked:** looks, feel and smoothness on the Ubuntu laptop.
- **Details:** [update 007](updates/007-bigger-game.md)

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
