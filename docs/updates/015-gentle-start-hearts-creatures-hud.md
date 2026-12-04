# Update 015: gentle start, hearts, snow creatures, sound and a game display

- **Date:** 2026-12-04
- **Done by:** Claude, after Shimu's request
- **Stage and task IDs:** U1.14 to U1.20

## What Shimu asked
1. Points with sound effects when collecting.
2. Start with 3 lives, and collectibles that give extra lives.
3. Snow creatures as obstacles, not only rocks and trees.
4. Why the start is so fast; control speed and movement, with a gradual start.
5. Less text on screen, a game-like display: a score box above the star counter, icons and visual signs.
6. A document that explains how we develop, train and ship (ML engineer and project manager view, with the reasons),
   and a short post for every significant update.

## What changed
Done step by step, checked after each step.

**1. Gentle start.** Start speed 9 km/h (was 21). The downhill pull builds up over 6 seconds (30% at the start).
Air drag is higher, so the top speed is about 70 km/h, or 95 when tucking. Brake and tuck still change speed.
After a fall the start is gentle again. Time bonus times are unchanged: a quick rider who tucks finishes about 44 / 65 / 91 s
(Pine / Ridge / Peak), a rider who only cruises about 60 / 91 / 129 s.

**2. Sound.** `audio.js`: star ding that climbs in pitch for a streak, heart jingle, landing thump (harder for longer jumps),
perfect chime, sketchy, flip whoosh, crash, creature squeak, finish tune. Made from tones: no files. Speaker button and **M** key;
the choice is remembered in the browser. Browsers allow sound only after a click or key, so Start wakes the audio.

**3. Hearts.** Start with 3 lives, at most 5. One heart on the richer side of each split, plus 1 / 2 / 3 in the open parts of the
three mountains (2 / 4 / 6 in all). With 5 lives a heart gives 100 points. Drawn as a pulsing red heart, red on the map.

**4. Snow creatures.** Snowman (hat, scarf, carrot nose, stick arms) on every mountain; yeti (shaggy fur, dark face, horns, one arm
waving) on Rock Ridge and Horizon Peak. They face the rider and sway. Same collision rules as trees: a hop does not clear them.
Blue and purple on the map.

**5. Display.** Trophy score box that counts up and bumps, stars and clock, hearts for lives (grey for room left, last heart throbs),
a speed bar (blue glow when tucking, red when braking), a progress bar with a flag, a speaker button. The result screen is one big
score and icons. Keyboard help uses key caps with a few words.

**6. Guide and posts.** [GUIDE.md](../GUIDE.md) and [POSTS.md](../POSTS.md), and a new rule in `CLAUDE.md`.

**AI.** The game changed (start, obstacles), so the AI was retrained and measured again ([ML.md](../ML.md)). The "Improving"
stage moved from 5,000 to 30,000 practice runs, a point chosen before looking at results.

The rules changed on purpose, so the recorded rides were made again.

## Files changed
`game/js/audio.js` (new), `config.js`, `simulation.js`, `world.js`, `scenery.js`, `renderer.js`, `minimap.js`, `main.js`,
`ai-model.js`, `game/index.html`, `game/style.css`, `training/`, `tests/`, `play.html`, `CLAUDE.md` and the documents.

## Why
A gentle start gives control and a learning curve. Hearts and creatures add reward and risk. A display built from icons is read
faster than words, especially on a small phone. The guide turns the project into something Shimu can learn from and show.

## Testing
| Check | Result |
|---|---|
| Claude check: automatic tests (104) | Passed |
| Claude check: browser check, laptop and simulated phone (56) | Passed |
| Claude check: pictures of the display, creatures and heart | Reviewed |
| Claude check: training seed 1 repeated | Passed (same model) |
| Shimu test (T-012) | Not tested |

## Not done or known problems
- Nothing was tried on Shimu's laptop or phone. Feel, sound quality and the look of the display are unknown until she tests.
- Sound was tested with a stand-in for the browser's audio, not with real speakers.
- Snow creatures stand still (they sway but do not move).
- The AI does not collect hearts or stars on purpose, and treats creatures like any other obstacle.
- There is no music.

## Next step
Shimu runs T-012 (and T-009 to T-011). Then fix what feels wrong.
