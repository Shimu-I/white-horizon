# Update 010: phone controls and web link

- **Date:** 2026-12-01
- **Done by:** Claude, requested by Shimu
- **Stage and task IDs:** U1.1 to U1.5

![The game on a simulated Android phone](../images/phone.jpg)

## What changed
- Touch buttons for phones: steer (thumb can slide), jump, tuck, brake and pause.
- Menu and panels fit a phone held sideways or upright. Dense phone screens draw fewer pixels.
- Recorded rides on all three mountains. The future TypeScript rules must reproduce them.
- GitHub workflow: runs the tests and browser check, and publishes the game to GitHub Pages.

The game rules and the AI did not change.

## Files changed
- New: `.github/workflows/ci.yml`, `tools/rides.js`, `tools/record-rides.js`, `tests/golden.test.js`,
  `tests/golden/rides.json`, `docs/images/phone.jpg`, this file
- Updated: `game/` (page, style, main, renderer), `play.html`, `tests/browser_check.py`, `CLAUDE.md`,
  `README.md`, documents in `docs/`

## Why
Shimu wants an end-to-end product that people can open, and uses an Android phone.
These parts of stage U1 need no package downloads, which are still blocked.
Touch controls were moved up from U5 so that the web link is playable on a phone.

## Testing
| Check | Result |
|---|---|
| C-020 automatic tests | Passed (48) |
| C-021 browser check with simulated Pixel 7 | Passed (30) |
| C-022 recorded rides notice a rule change | Passed |
| C-023 package download | Failed: blocked |
| T-007 phone, T-008 web link | Not tested |

## Not done or known problems
- Not tried on a real phone. Speed on the phone is unknown.
- Claude has not seen the GitHub workflow run. The web link needs GitHub Pages switched on.
- The TypeScript port has not started.

## Next step
Shimu switches on GitHub Pages and tests on the phone.
