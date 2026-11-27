# Character: the snowboarder

![The rider's movements](images/rider-poses.png)

## Look
Red jacket, dark blue snow trousers, dark helmet, orange goggles, teal scarf, black gloves and boots,
backpack, and a yellow board with teal stripes. The model is built in code, so no image or model files are needed.

## Movements
| When | What the rider does |
|---|---|
| Riding | Stands sideways, knees bent, arms out, small bounce, scarf moves |
| Right turn | Toe-edge carve: board tilts, body leans right |
| Left turn | Heel-edge carve: sits back, board tilts the other way |
| Up / W | Deep tuck, hands forward |
| Down / S | Turns the board across the slope and sprays snow |
| Collision | Falls, lies on the snow, gets up |
| Finish | Raises both arms |

The board leaves a track in the snow and throws spray when turning or braking.
These are visual only. Speed, steering and collision rules did not change.

## Files
- `game/js/rider.js`: shape and movement
- `game/js/effects.js`: snow spray and track
- `game/js/renderer.js`: places the rider on the slope

## Current limits
The style is simple and rounded, not realistic. There is no face detail, cloth movement, jumps or tricks.

## Optional: reference pictures
To change the look, make reference pictures with an image generator and send them to Claude.
They guide a rebuild in code; the pictures cannot be placed into the 3D game directly.

```text
Reference sheet for one original snowboarder character for a 3D browser game.
Stylized, rounded, simple shapes, flat colors, no logos or text, plain white background.
Red jacket, dark blue snow pants, dark helmet, orange goggles, teal scarf,
black gloves and boots, yellow snowboard with teal stripes.
Sheet 1: the same character from front, back, left side and right side, standing on the board
with knees bent.
Sheet 2: seen from behind and slightly above: riding, toe-side carve, heel-side carve,
tuck, braking, fallen, celebrating.
Keep proportions and colors identical in every view.
```

Change the colors or style words in the prompt to what you want.
