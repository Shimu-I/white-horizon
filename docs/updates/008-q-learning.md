# Update 008: first AI rider (Q-learning)

- **Date:** 2026-11-30
- **Done by:** Claude, requested by Shimu
- **Stage and task IDs:** 2.1 to 2.5

![Average reward during training](../images/qlearning-reward.svg)

## What changed
- A tabular Q-learning rider that learned by practising 30,000 runs.
- Game modes **Race the AI** and **Watch the AI**, with Beginner, Improving and Trained stages.
- A panel that shows what the AI sees.
- Training and measuring scripts with saved settings, seeds, results and reward curves.
- New document [ML.md](../ML.md) with results and limitations.

## Files changed
- New: `game/js/agent.js`, `game/js/ai-model.js`, `training/`, `tests/ai.test.js`, `docs/ML.md`,
  `docs/images/qlearning-reward.svg`, this file
- Updated: `game/index.html`, `game/js/main.js`, `play.html`

## Why
Shimu asked whether machine learning was used in the game. Before this update it was not.

## Testing
| Check | Result |
|---|---|
| C-014 repeat training of seed 1 | Passed: same model |
| C-015 measure on 200 unseen mountains per difficulty, 3 training seeds | Done: finish 86.5% to 100% (hard to easy range, all seeds). Straight rider 1.5% to 22% |
| Ubuntu test T-006 | Not tested |

## Not done or known problems
- The AI does not jump or collect stars and reads positions from game data (no computer vision).
- Early training snapshots differ strongly between seeds.
- No PPO yet, so learning methods are not compared.

## Next step
Shimu watches and races the AI (T-006). Then randomized mountains (stage 3) or PPO (stage 4).
