# Progress tracker

**Last updated:** 2026-11-28
**Current stage:** 1, core game (improving looks; new scenery waiting for a test)
**Playable game:** yes, `play.html` on `main`
**Next step:** Shimu runs T-004 and finishes T-003 and T-002. See [WORKLOG.md](WORKLOG.md).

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
| 1.8 | Better snow, trees and rocks | Done | Passed | Not tested |

## Later stages
The order of stages 3 and 4 is a suggestion (decision D2 in [REQUIREMENTS.md](REQUIREMENTS.md)).
Each stage gets its own task table when we reach it.

| Stage | Feature | Status |
|---|---|---|
| 2 | Q-learning agent, with saved settings and seeds | Not started |
| 3 | Procedural generation and domain randomization | Not started |
| 4 | PPO agent and comparison | Not started |
| 5 | Adaptive difficulty | Not started |
| 6 | Player behavior clustering | Not started |
| 7 | ML dashboard (grows from stage 2 onward) | Not started |
| 8 | Optional: Optuna and computer vision | Not started |

## Rule
A stage is finished only when its tasks are `Done`, the Claude check is `Passed` where possible, and the Ubuntu test is `Passed`.
