# Work log

Read this first. It says what was done last and what is planned next.
It is updated with **every** change to the project.

## Right now
**Last updated:** 2026-11-27

**Last done:** fixed the game not loading on Ubuntu (new `play.html`) and merged the core game into `main`.

**Planned next:**
1. Shimu opens `play.html` and completes T-002 in [TESTING.md](TESTING.md).
2. Claude fixes what the test finds.
3. Start stage 2: the Q-learning rider.

**Waiting on Shimu:**
- Result of T-002 with `play.html`.
- Output of T-001.
- Decision D1: keep plain WebGL, or change to Three.js ([REQUIREMENTS.md](REQUIREMENTS.md)).

## History (newest first)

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
