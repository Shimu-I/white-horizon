# Requirements

Source: `project requirment.txt`, written by Shimu. This is a cleaned-up version.
The project name is **White Horizon**. Use this name everywhere.

## Goal
A small machine learning research project inside a real snowboarding game.
Each technique must solve a real problem in the game.

## Core game (needed first)
The extension plan assumes this already exists. The repository was empty on 2026-11-27, so we build it first.
This list is proposed by Claude.

- 3D mountain slope and snowboarder
- Steering and speed control
- Trees and rocks with collision detection
- Score, finish line and restart

## Machine learning features

### 1. Q-learning
The first working AI rider. Built: see [ML.md](ML.md).

### 2. PPO
- Optional agent trained in Python with Gymnasium and Stable-Baselines3.
- Keep the Q-learning agent.
- Compare both on: average reward, completion rate, collision rate, survival distance, training performance and training time, and performance on unseen layouts.
- Do not claim one model is better without experimental results.

### 3. Procedural generation and domain randomization
Randomize slope, track width, trees, rocks, ramps, obstacle density and snow conditions.
Train on randomized mountains and test on layouts the AI has not seen.

### 4. Adaptive difficulty
- Track falls, collisions, completion time, distance and success rate.
- Adjust obstacle density and challenge level.
- The player must know about changes and must be able to turn this off.
- Possible methods: a player performance model or a contextual bandit.

### 5. Player behavior clustering
- Collect gameplay statistics only with the player's consent.
- Use K-Means to discover playing styles.
- Do not infer personal traits unrelated to gameplay.
- Show the groups in the dashboard.

### 6. ML dashboard
Show Q-learning against PPO, reward curves, completion and collision rates, player clusters,
difficulty history and results on unseen layouts. Experiment results must be open to inspection.

### 7. Reproducibility
Save model parameters, training settings, random seeds, episode counts and evaluation results.

### Optional, later
- **Hyperparameter tuning** with Optuna: learning rate, discount factor, exploration rate, reward weights, network design.
- **Computer vision:** the AI detects trees, rocks, ramps and distance from camera frames. This is a separate experiment. The first agents receive positions from the game directly.

## Constraints
- Use free and open-source tools. No paid APIs.
- The game must be playable without Python or an external ML server.
- Never start expensive training automatically when a player opens the game.
- Advanced training is an optional research feature.
- Keep the game and the training environment separate.
- Document every ML algorithm and its limitations.
- Build in stages and test each stage before the next.

## Learning resources
| Topic | Resource |
|---|---|
| Reinforcement learning | Hugging Face Deep RL Course |
| PPO | Stable-Baselines3 documentation |
| RL environments | Gymnasium documentation |
| Computer vision | Ultralytics documentation |
| Clustering | Scikit-learn clustering guide |
| Hyperparameter tuning | Optuna documentation |

## Open decisions
| # | Question | Claude's suggestion | Decided? |
|---|---|---|---|
| D1 | Game technology | TypeScript and Three.js | Yes, 2026-11-30 (not built yet) |
| D2 | Order of mountain randomization and PPO | Build them together: PPO trains on randomized mountains | Proposed in the roadmap |
| D3 | Does PPO also play inside the game? | Yes, in the browser | Yes, 2026-11-30, as part of the full upgrade |
| D4 | Player style names | Aggressive, Careful, Trick-focused, Explorer | No |

The later choices are in [ROADMAP.md](ROADMAP.md).
