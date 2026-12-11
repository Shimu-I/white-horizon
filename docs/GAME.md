# Game guide

## Mountains
| Mountain | Difficulty | Length | Time to beat for a bonus |
|---|---|---|---|
| Pine Valley | Easy | 900 m | 60 s |
| Rock Ridge | Medium | 1400 m | 85 s |
| Horizon Peak | Hard | 2000 m | 115 s |

Each mountain is the same every run. The last third has busier rows.

## The screen
Mostly icons, few words:

| Part | Where | What it shows |
|---|---|---|
| Trophy box | top left | Your score. It counts up, bumps when you collect something, and a small "+25" or "+1 heart" floats beside it |
| Star and clock | under the score | Stars collected and the time |
| Hearts | under those | One red heart per life, grey ones for the room left (you can have 5). The last heart throbs |
| Lightning bar | top middle | Your speed. The bar glows **blue** while you tuck and **red** while you brake |
| Flag bar | under it | How far down the mountain you are, with the metres |
| Speaker | top right | Sound on or off (also the **M** key) |
| Sign at the bottom | in the air | Trick keys, then **Flipping**, **Board sideways** or **Ready to land** |

## Starting and speed
You push off slowly (about 9 km/h). The pull downhill builds up over 6 seconds, so you can steer first.
**Tuck** (up) makes you faster and **brake** (down) slows you. Without tucking, the top speed is about 70 km/h; tucking
raises it to about 95 km/h. After a fall you start slowly again. Finishing faster than the time to beat gives a bonus,
and tucking is how you get it.

## Hearts and stars
- **Stars** give 25 points each. Hit them one after another and the sound climbs in pitch.
- **Hearts** give an extra life. You start with 3 and can have up to 5. With all 5, a heart gives 100 points instead.
  Pine Valley has 2 hearts, Rock Ridge 4, Horizon Peak 6. There is one on the richer side of every split, and a few lie a little away from the free route.

## Snow creatures
| Creature | Where | Size | A hop clears it? |
|---|---|---|---|
| Snowman (hat, scarf, carrot nose) | every mountain | about 1.9 m | No |
| Yeti (furry, one arm waving) | Rock Ridge and Horizon Peak | about 2.8 m | No |

Hitting one costs a life and makes a squeak and a thud. They face you and sway. A ramp jump clears both. They show on the map in
blue (snowman) and purple (yeti). Only **rocks** can be hopped over.

## The trail
- The trail bends left and right and changes width. Harder mountains bend more sharply and are narrower.
- Now and then it **splits** around a patch of forest. One side has a line of stars and a ramp, and more
  obstacles; the other is quieter. A popup and a signboard show which side has the stars.
- Pine Valley has 1 split, Rock Ridge 2, Horizon Peak 3.

## The map
The bottom left corner shows the trail from 35 m behind you to 230 m ahead: bends, splits, trees, rocks,
ramps, stars and both riders (**red** is you, **blue** is the AI). If the AI is off the map, its distance
from you is shown. The line on the right of the map shows how far down the mountain you are; green marks
are splits. With phone buttons the map sits higher, above the arrows.

## Modes
| Mode | What happens |
|---|---|
| Ride | You ride alone |
| Race the AI | You and the blue AI rider start side by side. If only one finishes, that one wins. If both finish, the faster one wins. If neither finishes, the one who went further wins |
| Watch the AI | The AI rides. A panel shows what it sees and what it does |

The AI rider has three stages: Beginner, Improving and Trained. See [ML.md](ML.md).
The riders do not bump into each other. In Ride and Race, the browser remembers your best score
for each mountain, if it allows it.

## Controls on a phone
Swipe controls are the default:

| Gesture | Action |
|---|---|
| Slide left or right | Steer towards that side; the board holds the direction while you hold still |
| Tap, or a second finger | Jump |
| Slide up / down | Tuck (faster) / brake |
| In the air: swipe down / up | Backflip / front flip |
| In the air: swipe left or right | Spin while the thumb is held to the side |

**Settings** can change to buttons:

| Button | Action |
|---|---|
| Left and right arrows | Steer; spin in the air. The thumb can slide between them |
| Jump, Tuck, Brake | Right side of the screen. In the air, Tuck and Brake become **Front flip** and **Back flip** |
| II (top right) | Pause |

Touch controls appear on touch screens. Watching the AI shows only the pause button.

## Graphics
| Setting | What happens |
|---|---|
| Auto | Starts sharp on computers and medium on phones; turns down if drawing is slow |
| Smooth | Fewer pixels, plainer snow, shorter view, less flying and falling snow |
| Sharp | Most detail |

The settings change only the picture, never the rules.

## Rules
- The trail is 24 to 46 m wide. The edges, including the forest in a split, hold you in and turn the board
  along them. Touching one costs speed, and more the longer you scrape along it. It costs no life.
- You have 3 lives (up to 5 with hearts). Hitting a tree, rock, snowman or yeti costs one.
- After a fall you are down for 1 second, then safe from hits for 1.5 seconds (you blink).
- **Space** makes a hop. A well-timed hop clears a rock. Trees, snowmen and yetis are too tall for a hop.
- **Ramps** launch you when you ride over the top end. They stand beside the free route.
- In the air you can do tricks (below). The flight path does not change.
- **Stars** are collected by riding through them. Some hang high behind ramps.

## Tricks
| Trick | Keyboard | How it turns |
|---|---|---|
| Spin | Left / Right | Turns as long as you hold. Let go and the board straightens itself |
| Backflip | Down or S | One press makes one whole flip |
| Front flip | Up or W | One press makes one whole flip |

- Press **after** leaving the snow. A key already held at take-off does nothing until pressed again.
- A flip takes about 0.7 s. A hop lasts about 1 s and a ramp jump about 1.4 s, so start early.
- Press twice off a ramp for a **double flip**.
- Within one jump all flips go the same way.
- Spinning and flipping in the same jump scores more.
- The sign at the bottom (near the top on an upright phone) says **Flipping**, **Board sideways** or
  **Ready to land**.
- The game slows down a little while you are in the middle of a trick.

## Landing
The game looks at how far the board is from straight (forwards or backwards) and how far the rider is
from upright, and takes the worse of the two.

| At touchdown | Landing | What happens |
|---|---|---|
| Within 9 degrees, after a trick | Perfect | 100 bonus points |
| Within 43 degrees | Clean | Full points |
| 43 to 72 degrees | Sketchy | Half points, 30% of the speed lost, the rider wobbles. No life lost |
| More than 72 degrees | Fall | A life and the trick points are lost |

Longer jumps land with more snow, deeper knees and a bigger camera shake.

## Score
| Part | Points |
|---|---|
| Distance | 1 per metre |
| Star | 25 |
| Heart with all lives full | 100 |
| Landing from a ramp | 50 |
| Spin | 150 for each half turn (180 degrees) |
| Flip | 400 for each flip |
| Spin and flip in one jump | Spin and flip points times 1.5 |
| Perfect landing | 100 |
| Sketchy landing | Half of the jump's points |
| Finish | 500 |
| Time bonus (finish only) | 10 per second faster than the time to beat |
| Collision or failed landing | minus 50 |

The score never goes below 0.

## Code layout
| File | Job |
|---|---|
| `play.html` | The whole game in one file (generated, do not edit) |
| `tools/build.js` | Creates `play.html` from `game/` |
| `game/index.html`, `game/style.css` | Page, menu and screen panels |
| `game/js/config.js` | All settings and the three mountains |
| `game/js/random.js` | Repeatable random numbers |
| `game/js/course.js` | The shape of the trail: bends, width and splits |
| `game/js/world.js` | Builds obstacles (trees, rocks, snow creatures), ramps, stars, hearts and a free route |
| `game/js/online.js`, `online-config.js` | Optional leaderboard, score posting and anonymous ride stats (Supabase) |
| `src/rules/*.ts` (compiled to `game/js/simulation.js`, `world.js`, `course.js`, `config.js`, `random.js`, `agent.js`) | Rules, physics, jumps, collisions, score, mountains and the AI's eyes, in TypeScript |
| `game/js/agent.js` | The AI rider: what it sees and does |
| `game/js/ai-model.js` | The trained model (generated) |
| `game/js/math.js` | 3D calculations |
| `game/js/rider.js` | Snowboard and rider shapes and movement |
| `game/js/effects.js` | Powder spray, groove and falling snow |
| `game/js/scenery.js` | Snow ground, trees, rocks, ramps, stars and gate shapes |
| `game/js/renderer.js` | Drawing with WebGL |
| `game/js/minimap.js` | The corner map |
| `game/js/gestures.js` | Swipe controls |
| `game/js/quality.js` | Graphics settings and automatic adjustment |
| `game/js/audio.js` | Sound effects made from simple tones |
| `game/js/main.js` | Keyboard, touch, menu, modes and game loop |
| `training/` | AI training and its results |
| `tools/rides.js`, `tools/record-rides.js` | Record fixed rides that rule changes must not alter by accident |
| `.github/workflows/ci.yml` | Tests on GitHub and publishing the web link |
| `tests/` | Automatic checks |

## Current limits
- Three fixed mountains.
- Sound is simple tones, not recorded music. There is no music.
- Swipe controls, phone speed, the winding trails, the tricks and the new start, hearts, creatures, sound and display are not yet tested by Shimu.
- There are no grabs, rails or riding backwards: after landing backwards the rider turns round.
- The AI does not jump, do tricks, or collect stars or hearts on purpose.
- The sky is one flat colour.
