# How to run White Horizon (Ubuntu)

**Last updated:** 2026-12-01

## Current state
The game has three mountains, a gentle start, hearts and stars to collect, snow creatures, sound, flips and spins, and an AI rider. The newest version is on `main`.

## Play on the web (laptop or Android phone)
Web link: **https://shimu-i.github.io/white-horizon/**

GitHub Pages was switched on and the game was published on 2026-12-01. Every change merged into
`main` is published automatically. A green run in the **Actions** tab means it succeeded.
To publish again by hand: **Actions**, **Tests and web link**, **Run workflow** on `main`.

**On the phone:** turn it sideways for a wider view. Reload the page to get the newest version.

| Gesture | Action |
|---|---|
| Slide left or right, anywhere | Steer; further slides turn more sharply |
| Tap | Jump |
| Touch with a second finger | Jump while steering |
| Slide up / down | Tuck / brake |
| In the air: swipe down / up | Backflip / front flip |
| In the air: swipe left or right | Spin |
| II (top right) | Pause |

Prefer buttons? Choose **Settings**, then **Buttons**.

**Slow or jerky?** In **Settings** choose **Smooth** graphics. The pause screen shows the drawing speed.

## 1. Get the project
First time:

```bash
sudo apt update
sudo apt install git
cd ~
git clone https://github.com/Shimu-I/white-horizon.git
cd white-horizon
```

Get the newest version (run inside your `white-horizon` folder):

```bash
git switch main
git pull
```

## 2. Check that the laptop is ready
Run test **T-001** in [TESTING.md](TESTING.md).

## 3. Play
Run inside the project folder:

```bash
xdg-open play.html
```

Or double-click `play.html` in Files. No server, Python, Node.js or internet is needed.

Use `play.html`, not `game/index.html`. Some Ubuntu browsers receive only the one file you open,
so the separate files in `game/` do not load.

| Key | Action |
|---|---|
| Left / Right or A / D | Steer. In the air: spin |
| Space | Jump |
| Up or W | Tuck (faster). In the air: front flip |
| Down or S | Brake. In the air: backflip |
| P or Esc | Pause |
| R | Restart |
| M | Sound on or off |

In the menu choose a mountain and a mode: **Ride**, **Race the AI** or **Watch the AI**.
Follow the bends; the map in the bottom left corner shows what is coming.
**Main menu** appears when you pause or finish a run. The rules are in [GAME.md](GAME.md).

**Sound:** the game starts with sound on after you press Start. Use **M** or the speaker button to turn it off. Your choice is remembered.

**First trick:** ride at an orange ramp, and once you are in the air press Down once. Wait for the sign
to say **Ready to land**.

## 4. Run the automatic tests (optional)
Needs Node.js 18 or newer.

```bash
node --test tests/*.test.js
```

`tests/browser_check.py` is an extra check that also needs Python Playwright. You can skip it.
GitHub runs both checks automatically for every upload (see the **Actions** tab).

## After changing the game code
The game rules (`config`, `random`, `course`, `world`, `simulation`, `agent`) are written in TypeScript in `src/rules/`.
Edit those `.ts` files, never the matching `game/js/*.js` (they are generated and start with a banner).
This needs the TypeScript compiler (`tsc`); GitHub installs it by itself.

```bash
node tools/compile-rules.js   # only after changing src/rules/*.ts
node tools/build.js           # always: packs everything into play.html
```

If you changed rules, mountains or scoring on purpose, also record the test rides again:

```bash
node tools/record-rides.js
```

## 5. Train the AI (optional)
The game already contains a trained rider. To repeat the training you need Node.js (no Python):

```bash
node training/train.js          # takes about 25 minutes and replaces the saved model
node tools/build.js             # puts it into play.html
node training/train.js --check  # checks that training gives the same model again
```

Details and results are in [ML.md](ML.md).

## Upload your own changes
```bash
git status
git add <files>
git commit -m "Describe the change"
git push
```

GitHub does not accept your account password here. Use an SSH key, a personal access token, or `gh auth login` (GitHub CLI).

## Problems
- Blank screen or a message about WebGL: check <https://get.webgl.org>, then try another browser.
If a command fails, copy the command and the full error text and send both to Claude.
Never send passwords or tokens.
