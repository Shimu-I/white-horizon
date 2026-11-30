# Update 012: swipe controls and a faster game on phones

- **Date:** 2026-12-01
- **Done by:** Claude, after Shimu's report
- **Stage and task IDs:** U1.7, U1.8

## What Shimu reported
- The game opens on the web link on the laptop and the phone.
- Smooth on the laptop (MSI B7), not smooth on the phone (Huawei Y6 Pro).
- Phone buttons work but are hard and unpleasant to press; asked for hand gestures.
- The new snowboard and snow look good.
- Also asked for a path that is not straight, a map in a bottom corner and a game unlike others
  (not part of this update).

## What changed
- **Swipe controls**, now the default on touch screens: slide to steer, tap to jump, a second finger
  jumps while steering, slide up to tuck and down to brake, slide in the air to spin.
  "Hand gestures" was read as gestures on the screen. Camera hand tracking was not built.
- **Buttons** are still there: choose them in **Settings**.
- **Speed:** the rider model was rebuilt slowly for every picture. It is now written into one reused
  block of numbers, and the board is built once. It looks the same.
- **Graphics settings:** Auto, Smooth and Sharp. Auto starts lower on phones and turns down by itself
  below about 36 pictures per second.
- Ground and forest pieces are built with less work, one part at a time.
- The pause and result screens show the drawing speed.
- The finish banner is higher, so it no longer fills the screen. Result lines are separated.

## Files changed
`game/js/gestures.js` and `game/js/quality.js` (new), `rider.js`, `renderer.js`, `scenery.js`,
`effects.js`, `main.js`, `game/index.html`, `game/style.css`, `play.html`, tests and documents.
The game rules did not change: the recorded rides still match, so the AI was not retrained.

## Why
A low-cost phone has far less processing power than a laptop, and small buttons are tiring.

## Testing
| Check | Result |
|---|---|
| Claude check: automatic tests (63) | Passed |
| Claude check: browser check with simulated phone (40) | Passed |
| Claude check: new rider model compared with the old one | Same corners (difference below 0.0000001) |
| Claude check: time per picture on a slowed processor | Much shorter (table below) |
| Shimu test on the phone (T-009) | Not tested |

Time spent in the game's own code for each picture, middle value of 240 pictures. Headless Chromium,
phone-sized screen, processor slowed 6 times, obstacles removed, software graphics:

| | Ride | Race the AI |
|---|---|---|
| Before | 80.5 ms | 164.3 ms |
| After | 12.4 ms | 20.3 ms |

The "after" runs had stepped down to the low graphics setting. This does not measure the phone's
graphics chip and is not the phone's real speed.

## Not done or known problems
- Real speed and comfort on the Huawei Y6 Pro are unknown.
- Low graphics look plainer: softer picture, simpler snow, less falling snow, shorter view.
- Auto only turns graphics down, never up, until the page is reloaded.
- Winding path and corner map: next.

## Next step
Shimu runs T-009 on the phone. Claude builds the winding, splitting path with a corner map.
