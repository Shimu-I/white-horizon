# Machine learning in White Horizon

| Technique | Status |
|---|---|
| Q-learning AI rider | **In the game** |
| Procedural generation and domain randomization | Mountains are built from seeds. Randomizing slope, width and snow is not done |
| PPO | Not started |
| Adaptive difficulty | Not started |
| Player clustering | Not started |
| ML dashboard | Not started (a reward chart and a results file exist) |

## Q-learning rider

### What it does
The AI learns by practising. It rides thousands of mountains, gets points for good moves, loses points
for falls, and remembers which action worked best in each situation. This memory is a table
(the "Q-table"): one row per situation, one value per action.

In the game, open **Watch the AI** or **Race the AI**. The **What the AI sees** panel shows its five lanes.

### What it sees (7,290 possible situations)
| Part | Values |
|---|---|
| 5 lanes ahead: far left, left, middle, right, far right | obstacle within 10 m, obstacle within 24 m, free |
| Board direction | 5 steps from far left to far right |
| Track edge | near left edge, middle, near right edge |
| Speed | below or above 13 m/s |

### What it can do
Turn left, go straight, turn right or brake. It decides 10 times per second.

### Rewards
| Event | Reward |
|---|---|
| Each metre | +0.1 |
| Fall | -30 |
| A decision that ends within 1 m of the track edge | -0.5 |
| Each turning decision | -0.03 |
| Finish | +10 |

### Learning rule
`Q(s,a) = Q(s,a) + alpha * (reward + gamma * best Q(next) - Q(s,a))`

After a fall nothing is added from the next situation. Every experience is also learned mirrored
(left and right swapped).

### Training settings
| Setting | Value |
|---|---|
| Episodes | 30,000 per training run |
| Training mountains | 600 m, random difficulty, seeds 1000 to 100999 |
| gamma | 0.97 |
| alpha (learning rate) | 0.25 falling to 0.02 |
| epsilon (random actions) | 1.0 falling to 0.02 during the first 60% |
| Training seeds | 1, 2, 3 |
| Situations practised | about 2,900 of 7,290 |
| Time | about 1 minute per run in Claude's cloud workspace (Node 22) |

## Results

![Average reward during training](images/qlearning-reward.svg)

Measured on 200 mountains per difficulty that were never used in training (seeds from 900000),
each 600 m long. **Finish** is the share of runs that reach the end with 3 lives. Higher is better.
**Falls/km**: lower is better.

| Rider | Pine (easy) finish | falls/km | Ridge (medium) finish | falls/km | Peak (hard) finish | falls/km |
|---|---|---|---|---|---|---|
| Always straight | 22% | 6.24 | 9.5% | 8.62 | 1.5% | 11.80 |
| Random actions | 8% | 8.59 | 1.5% | 13.33 | 0% | 17.47 |
| Q-learning, seed 1 (in the game) | 100% | 0.28 | 96% | 0.74 | 86.5% | 1.63 |
| Q-learning, seed 2 | 99.5% | 0.30 | 98% | 0.70 | 89% | 1.30 |
| Q-learning, seed 3 | 99.5% | 0.20 | 98.5% | 0.44 | 91.5% | 1.12 |

All three trained runs did much better than both simple riders in this test.

### How learning progressed (finish share: easy / medium / hard)
| Training seed | after 500 | after 5,000 | after 30,000 |
|---|---|---|---|
| 1 | 18 / 7 / 8% | 76.5 / 47.5 / 29% | 100 / 96 / 86.5% |
| 2 | 58 / 28.5 / 20% | 92.5 / 79.5 / 64% | 99.5 / 98 / 89% |
| 3 | 8.5 / 4 / 1.5% | 29.5 / 13.5 / 11% | 99.5 / 98.5 / 91.5% |

Early in training the results differ a lot between seeds. An early snapshot of one run can be good or
bad by luck, and a rider does not improve at every step. The three final results are close to each other.

The game uses seed 1 because it is the first seed, not because it scored best (it did not).

### On the three mountains in the game
One run each, never used in training. A single run is an example, not a statistic.

| Mountain | Beginner (500) | Improving (5,000) | Trained (30,000) |
|---|---|---|---|
| Pine Valley, 900 m | fell out at 253 m | fell out at 858 m | finished, 44.9 s, 0 falls |
| Rock Ridge, 1400 m | fell out at 319 m | fell out at 1344 m | finished, 69.6 s, 0 falls |
| Horizon Peak, 2000 m | fell out at 213 m | fell out at 339 m | finished, 121.8 s, 1 fall |

## Limitations
- The AI reads obstacle positions from the game's data. It does not see the picture (no computer vision).
- It does not jump, do tricks or try to collect stars, so a good player can beat its **score**.
  A race is decided by finishing first (or going further), not by score.
- It knows only the situations in the table. Different distances inside one group look the same to it.
- A situation it never practised gets the action "straight".
- It was trained on this game's rules. If the rules or obstacle shapes change, it must be trained again.
- It was tested on 600 m mountains of the same kind it trained on. Other kinds of mountain are untested.
- These results compare only with "straight" and "random". PPO has not been built, so there is no
  comparison between learning methods.

## Run it yourself
Needs Node.js. The game never starts training by itself.

```bash
node training/train.js          # train 3 runs, measure, save (a few minutes)
node training/train.js --check  # repeat seed 1 and compare with the saved model
node tools/build.js             # put a new model into play.html
```

| File | Content |
|---|---|
| `game/js/agent.js` | What the AI sees and does (used for training and playing) |
| `training/qlearning.js` | Learning and measuring |
| `training/train.js` | The full experiment |
| `training/results/qlearning.json` | Settings, seeds, results and reward curves |
| `training/results/q-table-seed1.json` | Learned values of the model in the game |
| `game/js/ai-model.js` | Model used by the game (generated) |
