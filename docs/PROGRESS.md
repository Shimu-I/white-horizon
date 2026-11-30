# Progress tracker

**Last updated:** 2026-11-30
**Current stage:** planning the upgrade (U1 next). The Q-learning rider is built and waiting for a test
**Playable game:** yes, `play.html` on `main`
**Next step:** allow package downloads and start roadmap stage U1 in a new chat. T-005 and T-006 are still open. See [WORKLOG.md](WORKLOG.md).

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
| 1.9 | New snowboard and more real snow effects | Done | Passed | Not tested |
| 1.10 | Jumps, spins, ramps and stars | Done | Passed | Not tested |
| 1.11 | Three longer mountains, menu and best scores | Done | Passed | Not tested |

## Stage 2: Q-learning rider
| ID | Task | Built | Claude check | Ubuntu test |
|---|---|---|---|---|
| 2.1 | What the AI sees and can do | Done | Passed | Not needed |
| 2.2 | Training with saved settings and seeds | Done | Passed (repeats exactly) | Not needed |
| 2.3 | Measured against simple riders on unseen mountains | Done | Passed | Not needed |
| 2.4 | Watch and race the AI in the game | Done | Passed | Not tested |
| 2.5 | ML document with limitations | Done | Passed | Not needed |

## Upgrade stages
Details are in [ROADMAP.md](ROADMAP.md). Each stage gets its own task table when we reach it.

| ID | Stage | Status |
|---|---|---|
| U1 | Foundation: TypeScript, automatic delivery, public web link | Not started (needs package downloads) |
| U2 | Training environment | Not started |
| U3 | PPO, randomized mountains and experiments | Not started |
| U4 | AI model in the browser | Not started |
| U5 | Three.js graphics, sound, phone controls | Not started |
| U6 | Adaptive difficulty and play styles | Not started |
| U7 | ML dashboard and portfolio material | Not started (a reward chart and results file exist) |
| U8 | Optional: computer vision | Not started |

## Rule
A stage is finished only when its tasks are `Done`, the Claude check is `Passed` where possible, and the Ubuntu test is `Passed`.
