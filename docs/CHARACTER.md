# Character: the snowboarder

![The current board, spray, jumps and the AI rider](images/bigger-game.jpg)

Older picture of the movements (earlier board and snow):

![The rider's movements](images/rider-poses.png)

## Look
Red jacket, dark blue snow trousers, dark helmet, orange goggles, teal scarf, black gloves and boots,
backpack. The model is built in code, so no image or model files are needed.

**Board:** a longer upturned nose, metal edges, a painting of a sunrise over white mountains,
and bindings with a back support and orange straps.

**AI rider:** the same model in blue and gold.

## Movements
| When | What the rider does |
|---|---|
| Riding | Stands sideways, knees bent, arms out, small bounce, scarf moves |
| Right turn | Toe-edge carve: board tilts, body leans right |
| Left turn | Heel-edge carve: sits back, board tilts the other way |
| Up / W | Deep tuck, hands forward |
| Down / S | Turns the board across the slope and sprays snow |
| Collision | Falls, lies on the snow, gets up |
| Jump | Pulls up the legs and reaches for the board |
| Spin | Rider and board turn together in the air |
| Finish | Raises both arms |

The board presses a soft groove into the snow and throws grains and powder clouds when turning,
braking, landing or falling. The groove stops while the rider is in the air.
These effects are visual only.

## Files
- `game/js/rider.js`: shape and movement
- `game/js/effects.js`: snow spray and track
- `game/js/renderer.js`: places the rider on the slope

## Current limits
The style is simple and rounded, not realistic. There is no face detail or cloth movement. There is one grab pose for jumps.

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
