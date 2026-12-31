# Progress tracker

**Last updated:** 2026-12-01
**Current stage:** U1, foundation (partly done)
**Playable game:** yes, `play.html` on `main`
**Next step:** Shimu tries the new start, hearts, creatures, sound and display (T-012), then the tricks (T-011),
swipe controls (T-009) and trails (T-010). See [WORKLOG.md](WORKLOG.md).

## How to read the columns
- **Built:** the work is written.
- **Claude check:** checked by Claude in its own cloud workspace. This is not your laptop.
- **Ubuntu test:** tested by Shimu on the Ubuntu laptop. Only Shimu's report can change this.

Values: `Not started`, `In progress`, `Done`, `Passed`, `Failed`, `Partly checked`, `Not tested`, `Not needed`.

## Stage 0: documentation and setup
| ID | Task | Built | Claude check | Ubuntu test |
|---|---|---|---|---|
| 0.1 | Root README | Done | Passed | Not tested |
| 0.2 | Docs folder | Done | Passed | Not tested |
| 0.3 | Files uploaded to GitHub | Done | Passed | Not needed |
| 0.4 | Laptop readiness check (T-001) | Done (steps written) | Not needed | Not tested |

## Stage 1: core game
| ID | Task | Built | Claude check | Ubuntu test |
|---|---|---|---|---|
| 1.1 | Project setup | Done | Passed | Passed (with `play.html`) |
| 1.2 | Mountain slope and snowboarder | Done | Passed | Passed (first version) |
| 1.3 | Steering and speed | Done | Passed | Not tested |
| 1.4 | Obstacles and collisions | Done | Passed | Passed (lives are removed) |
| 1.5 | Score, finish line, restart | Done | Passed | Not tested |
| 1.6 | Single-file `play.html` fix | Done | Passed | Passed |
| 1.7 | Animated snowboarder, spray and track | Done | Passed | Partly checked (rider appears) |
| 1.8 | Better snow, trees and rocks | Done | Passed | Partly checked (snow effects reported as not real) |
| 1.9 | New snowboard and more real snow effects | Done | Passed | Passed (laptop) |
| 1.10 | Jumps, spins, ramps and stars | Done | Passed | Partly checked (stars and trick points; landing reported as failing too often) |
| 1.11 | Three longer mountains, menu and best scores | Done | Passed | Partly checked (finish and best score) |

## Stage 2: Q-learning rider
| ID | Task | Built | Claude check | Ubuntu test |
|---|---|---|---|---|
| 2.1 | What the AI sees and can do | Done | Passed | Not needed |
| 2.2 | Training with saved settings and seeds | Done | Passed (repeats exactly) | Not needed |
| 2.3 | Measured against simple riders on unseen mountains | Done | Passed | Not needed |
| 2.4 | Watch and race the AI in the game | Done | Passed | Not tested |
| 2.5 | ML document with limitations | Done | Passed | Not needed |

The Stage 1 and 2 rows describe the straight track. Since 2026-12-01 the trails bend and split (U1.9, U1.10).

## Upgrade stages
Details are in [ROADMAP.md](ROADMAP.md). Each stage gets its own task table when we reach it.

| ID | Stage | Status |
|---|---|---|
| U1 | Foundation: TypeScript, automatic delivery, public web link | In progress |
| U2 | Training environment | Not started |
| U3 | PPO, randomized mountains and experiments | Not started |
| U4 | AI model in the browser | Not started |
| U5 | Three.js graphics, sound, phone controls | Phone controls built early; rest not started |
| U6 | Adaptive difficulty and play styles | Not started |
| U7 | ML dashboard and portfolio material | Not started (a reward chart and results file exist) |
| U8 | Optional: computer vision | Not started |

## Stage U1 tasks
| ID | Task | Built | Claude check | Shimu test |
|---|---|---|---|---|
| U1.1 | Touch controls and phone layout | Done | Passed (simulated Pixel 7) | Partly checked (work, but unpleasant) |
| U1.2 | Recorded rides to protect the rules | Done | Passed | Not needed |
| U1.3 | Automatic tests on GitHub | Done | Passed (Shimu's screenshot) | Passed |
| U1.4 | Public web link (GitHub Pages) | Done (published) | Cannot open it from here | Passed (laptop and phone) |
| U1.5 | Package installs | Blocked | Failed | Not needed |
| U1.6 | Game rules in TypeScript | Done (`src/rules/`, compiled with `tsc` 7.0.2; Vite not yet) | Passed (recorded rides, 106 tests, 240 old-vs-new comparisons) | Not tested |
| U1.7 | Swipe controls for phones | Done | Passed (simulated phone) | Not tested |
| U1.8 | Faster drawing and graphics settings | Done | Passed (slowed test computer) | Not tested |
| U1.9 | Path that bends and splits, with a corner map | Done | Passed (browser check and pictures) | Not tested |
| U1.10 | AI retrained and measured on the new trails | Done | Passed ([ML.md](ML.md)) | Not tested |
| U1.11 | Fairer landings: letting go straightens the board, sketchy landings | Done | Passed | Not tested |
| U1.12 | Backflips, front flips, combined tricks, air sign | Done | Passed (browser check) | Not tested |
| U1.13 | Dramatic landings: snow, knees, camera, slow motion | Done | Passed (tests and pictures) | Not tested |
| U1.14 | Gentle start, speed grows over 6 seconds, tuck and brake control it | Done | Passed (tests, measured speeds) | Not tested |
| U1.15 | Sound effects (made from tones) and a mute button | Done | Passed (tests with a stand-in audio, no real speakers) | Not tested |
| U1.16 | Hearts: extra lives, 3 at the start, up to 5 | Done | Passed | Not tested |
| U1.17 | Snow creatures (snowmen, yetis) as obstacles | Done | Passed (tests and pictures) | Not tested |
| U1.18 | Game-style display and icon result screen | Done | Passed (browser check, pictures) | Not tested |
| U1.19 | Learning guide and development posts | Done | Reviewed | Not needed |
| U1.20 | AI retrained for the new game, middle stage at 30,000 runs | Done | Passed ([ML.md](ML.md)) | Not tested |
| U1.21 | Game-style start screen with a logo and icon tiles | Done | Passed (browser check, pictures) | Not tested |
| U1.22 | Sharper picture on phones ("medium" draws 1.5 pixels per CSS pixel) | Done | Passed (tests); sharpness not measured on a real phone | Not tested |
| U1.23 | Swipe controls work on Shimu's Huawei Y6 Pro | Done (no code change; cause unknown) | Not reproduced on a simulated phone | Passed (Shimu's report, 2026-12-05; failed on 2026-12-04) |
| U9.1 | Decision: Supabase database, order TypeScript then database then dashboard | Done (documents only) | Reviewed | Decided by Shimu |
| U9.2 | Supabase project, tables and security rules | Done (applied 2026-12-19; moved to the new account's `white-horizon-game` on 2026-12-31) | Passed on the real database (rights, refusals, advisor) | Not tested |
| U9.3 | Game sends scores and ride logs, shows a leaderboard | Done in the game (needs the SQL run) | Passed with a fake database; real database not tested | Not tested |

## Rule
A stage is finished only when its tasks are `Done`, the Claude check is `Passed` where possible, and the Ubuntu test is `Passed`.
