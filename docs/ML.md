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
| Time | 7 to 13 minutes per run in Claude's cloud workspace (Node 22; it varies with what else the computer is doing) |

### How the training length was chosen
30,000 and 100,000 episodes were compared on **validation** mountains (seeds from 500000), kept apart
from the test mountains, with training seeds 1 and 2:

| Episodes | Hard finish (seed 1 / 2) | Hard falls/km (seed 1 / 2) |
|---|---|---|
| 30,000 | 77% / 78% | 2.52 / 2.57 |
| 100,000 | 88% / 82.5% | 1.89 / 2.00 |

Easy and medium were nearly the same. 100,000 was chosen. This comparison was made before updates 014 and 015 and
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
| Always straight | 16% | 7.60 | 2% | 11.35 | 0.5% | 16.20 |
| Follows the trail, ignores obstacles | 11% | 8.26 | 2% | 12.31 | 0% | 16.47 |
| Random actions | 15.5% | 8.23 | 3% | 12.66 | 0% | 18.70 |
| Q-learning, seed 1 (in the game) | 100% | 0.28 | 96.5% | 0.78 | 85% | 2.02 |
| Q-learning, seed 2 | 99.5% | 0.28 | 96.5% | 0.91 | 80% | 2.31 |
| Q-learning, seed 3 | 100% | 0.28 | 98% | 0.95 | 82.5% | 2.26 |

All three trained runs did much better than the three simple riders. The trail follower shows that
following the bends is not enough: the learned part that matters is avoiding obstacles.

These are measured after [update 015](updates/015-gentle-start-hearts-creatures-hud.md), which changed the
start (slower, gradual), the top speed and added snowmen and yetis, so the simple riders and the AI all
changed. Update 014 changed ramp areas. Do not compare numbers with earlier updates as if the game were the same:
in update 014 seed 1 finished 100 / 95.5 / 78%. The AI was retrained after every rules change.

### How learning progressed (finish share: easy / medium / hard)
The middle moment is **30,000** practice runs (it was 5,000 before update 015). It was chosen before the
results were seen, as the 30% mark of training, not as the best-looking moment.

| Training seed | after 500 | after 30,000 | after 100,000 |
|---|---|---|---|
| 1 | 19 / 2 / 0% | 83 / 55 / 22.5% | 100 / 96.5 / 85% |
| 2 | 73.5 / 35.5 / 9.5% | 96 / 78.5 / 35.5% | 99.5 / 96.5 / 80% |
| 3 | 38.5 / 12.5 / 0% | 68.5 / 37 / 15.5% | 100 / 98 / 82.5% |

Learning is clear now: for every seed the middle moment is better than the first and the last is best.
The first moment differs a lot between seeds (19% to 73.5% on easy): early learning is luck-dependent,
which is why three seeds are used.

The game uses seed 1 because it is the first seed, not because it scored best.

### On the three mountains in the game
One run each with the game's own pilot, never used in training. **A single run is an example, not a statistic**,
and these long mountains (900 to 2000 m with 3 lives) are harder than the 600 m test mountains.

| Mountain | Beginner (500) | Improving (30,000) | Trained (100,000) |
|---|---|---|---|
| Pine Valley, 900 m | finished, 149 s, 2 falls | finished, 209 s, 1 fall | finished, 55.5 s, 0 falls |
| Rock Ridge, 1400 m | fell out at 177 m | fell out at 1128 m | fell out at 1109 m |
| Horizon Peak, 2000 m | fell out at 53 m | fell out at 713 m | fell out at 628 m |

The trained AI no longer finished Rock Ridge in this single run (it did before update 015). The measured
result on 200 unseen medium mountains is still 96.5%, so this is one unlucky or harder stretch, but it was
not investigated. The yetis, which are wider than other obstacles, are a likely cause of the harder long mountains.

## Limitations
- The AI reads obstacle positions and the trail shape from the game's data. It does not see the picture
  (no computer vision).
- It does not know which side of a split has stars. It does not jump, do tricks or aim for stars,
  so a good player can beat its **score**. A race is decided by finishing first (or going further).
- It usually cannot finish Rock Ridge or Horizon Peak at full length (1400 m and 2000 m with 3 lives), although it finishes most 600 m trails of the same difficulty.
- It treats snowmen and yetis like any other obstacle (it only sees where obstacles are and how big), and it does not collect hearts or stars on purpose.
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
