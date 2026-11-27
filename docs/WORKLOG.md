# Work log

Read this first. It says what was done last and what is planned next.
It is updated with **every** change to the project.

## Right now
**Last updated:** 2026-11-27

**Last done:** built the first playable version of the core game (stage 1) on the branch `stage-1-core-game`.

**Planned next:**
1. Shimu tests the game on Ubuntu (T-001 and T-002 in [TESTING.md](TESTING.md)).
2. Claude fixes what the test finds.
3. Merge `stage-1-core-game` into `main`.
4. Start stage 2: the Q-learning rider.

**Waiting on Shimu:**
- Results of T-001 and T-002.
- Decision D1: keep plain WebGL, or change to Three.js ([REQUIREMENTS.md](REQUIREMENTS.md)).

## History (newest first)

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
