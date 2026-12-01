# Machine learning in White Horizon

| Technique | Status |
|---|---|
| Q-learning AI rider | **In the game** |
| Procedural generation and domain randomization | Bends, width, splits and obstacles are built from seeds. Randomizing slope and snow is not done |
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
| Where the open trail leads (next 14 m), compared with the board | 5 steps from far left to far right |
| Trail edge or split forest, 8 m ahead | close on the left, not close, close on the right |
| Speed | below or above 13 m/s |

Changed on 2026-12-01 for the winding trail. Before, it saw the board direction and the edges of a
straight track.

### What it can do
Turn left, go straight, turn right or brake. It decides 10 times per second.

### Rewards
| Event | Reward |
|---|---|
| Each metre | +0.1 |
| Fall | -30 |
| A decision that ends within 1 m of a trail edge | -0.5 |
| Each turning decision | -0.03 |
| Finish | +10 |

### Learning rule
`Q(s,a) = Q(s,a) + alpha * (reward + gamma * best Q(next) - Q(s,a))`

After a fall nothing is added from the next situation. Every experience is also learned mirrored
(left and right swapped).

### Training settings
| Setting | Value |
|---|---|
| Episodes | 100,000 per training run |
| Training mountains | 600 m with one split, random difficulty, seeds 1000 to 100999 |
| gamma | 0.97 |
| alpha (learning rate) | 0.25 falling to 0.02 |
| epsilon (random actions) | 1.0 falling to 0.02 during the first 60% |
| Training seeds | 1, 2, 3 |
| Situations practised | about 3,620 of 7,290 |
| Time | about 8 minutes per run in Claude's cloud workspace (Node 22; it has varied by about 2x) |

### How the training length was chosen
30,000 and 100,000 episodes were compared on **validation** mountains (seeds from 500000), kept apart
from the test mountains, with training seeds 1 and 2:

| Episodes | Hard finish (seed 1 / 2) | Hard falls/km (seed 1 / 2) |
|---|---|---|
| 30,000 | 77% / 78% | 2.52 / 2.57 |
| 100,000 | 88% / 82.5% | 1.89 / 2.00 |

Easy and medium were nearly the same. 100,000 was chosen. This comparison was made before update 014 and
was not repeated. A first 30,000-episode training run had
already been measured on the test mountains before this comparison, so the test mountains were not
completely unseen by the people making decisions.

## Results (winding, splitting trails)

![Average reward during training](images/qlearning-reward.svg)

Measured on 200 mountains per difficulty that were never used in training (seeds from 900000),
each 600 m long. **Finish** is the share of runs that reach the end with 3 lives. Higher is better.
**Falls/km**: lower is better.

| Rider | Pine (easy) finish | falls/km | Ridge (medium) finish | falls/km | Peak (hard) finish | falls/km |
|---|---|---|---|---|---|---|
| Always straight | 22.5% | 6.78 | 4.5% | 10.41 | 2% | 13.07 |
| Follows the trail, ignores obstacles | 10% | 7.77 | 1% | 11.04 | 0.5% | 13.29 |
| Random actions | 10% | 8.40 | 1.5% | 13.18 | 0.5% | 17.43 |
| Q-learning, seed 1 (in the game) | 100% | 0.45 | 95.5% | 1.05 | 78% | 2.41 |
| Q-learning, seed 2 | 100% | 0.29 | 97.5% | 0.85 | 85.5% | 2.21 |
| Q-learning, seed 3 | 100% | 0.34 | 94% | 1.06 | 84% | 2.18 |

All three trained runs did much better than the three simple riders. The trail follower shows that
following the bends is not enough: the learned part that matters is avoiding obstacles.

These numbers are from after [update 014](updates/014-tricks-and-landings.md), which keeps a longer
area clear after each ramp, so some mountains differ. Before it
([update 013](updates/013-winding-trails-and-map.md)) seed 1 finished 100 / 96 / 86%. The hard result of
seed 1 is lower now; why has not been investigated. Do not compare with the straight-track results
([update 008](updates/008-q-learning.md)).

### How learning progressed (finish share: easy / medium / hard)
| Training seed | after 500 | after 5,000 | after 100,000 |
|---|---|---|---|
| 1 | 57.5 / 20 / 4.5% | 38 / 17.5 / 5% | 100 / 95.5 / 78% |
| 2 | 58 / 27.5 / 7.5% | 79.5 / 51.5 / 27% | 100 / 97.5 / 85.5% |
| 3 | 34.5 / 11.5 / 2.5% | 57.5 / 42 / 9% | 100 / 94 / 84% |

Learning is not steady. After 5,000 of 100,000 episodes the rider still takes mostly random actions in
training, so that snapshot can be no better than the one after 500, or worse (seed 1).

The game uses seed 1 because it is the first seed, not because it scored best.

### On the three mountains in the game
One run each with the game's own pilot, never used in training. A single run is an example, not a statistic.

| Mountain | Beginner (500) | Improving (5,000) | Trained (100,000) |
|---|---|---|---|
| Pine Valley, 900 m | fell out at 320 m | fell out at 596 m | finished, 47.3 s, 0 falls |
| Rock Ridge, 1400 m | fell out at 384 m | fell out at 415 m | finished, 91.0 s, 2 falls |
| Horizon Peak, 2000 m | fell out at 161 m | fell out at 512 m | fell out at 1181 m |

## Limitations
- The AI reads obstacle positions and the trail shape from the game's data. It does not see the picture
  (no computer vision).
- It does not know which side of a split has stars. It does not jump, do tricks or aim for stars,
  so a good player can beat its **score**. A race is decided by finishing first (or going further).
- It usually cannot finish Horizon Peak (2000 m with 3 lives), although it finishes most 600 m hard trails.
- The **Improving** stage in the game finishes fewer easy and medium test mountains than **Beginner**
  (seed 1). The saved moment should be moved later.
- It knows only the situations in the table. Different distances inside one group look the same to it.
- A situation it never practised gets the action "straight".
- It was trained on this game's rules. If the rules or obstacle shapes change, it must be trained again.
- It was tested on 600 m mountains of the same kind it trained on. Other kinds of mountain are untested.
- These results compare only with simple riders. PPO has not been built, so there is no comparison
  between learning methods.

## Run it yourself
Needs Node.js. The game never starts training by itself.

```bash
node training/train.js          # train 3 runs, measure, save (about 25 minutes)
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
