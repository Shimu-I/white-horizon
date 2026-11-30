# How to run White Horizon (Ubuntu)

**Last updated:** 2026-12-01

## Current state
The game has three mountains, jumps and an AI rider. The newest version is on `main`.

## Play on the web (laptop or Android phone)
Web link: **https://shimu-i.github.io/white-horizon/**

This link works only after GitHub Pages is switched on once:

1. On GitHub open the repository, then **Settings**, then **Pages**.
2. Under **Build and deployment**, set **Source** to **GitHub Actions**.
3. Open the **Actions** tab, choose **Tests and web link**, then **Run workflow** on `main`.
4. Wait until the run is green, then open the link.

After that, every change merged into `main` is published automatically.

**On the phone:** turn it sideways for a wider view. Hold the left and right arrows to steer
(slide your thumb between them). **Jump**, **Tuck** and **Brake** are on the right, pause is at the top right.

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
| Up or W | Tuck (faster) |
| Down or S | Brake |
| P or Esc | Pause |
| R | Restart |

In the menu choose a mountain and a mode: **Ride**, **Race the AI** or **Watch the AI**.
**Main menu** appears when you pause or finish a run. The rules are in [GAME.md](GAME.md).

## 4. Run the automatic tests (optional)
Needs Node.js 18 or newer.

```bash
node --test tests/*.test.js
```

`tests/browser_check.py` is an extra check that also needs Python Playwright. You can skip it.
GitHub runs both checks automatically for every upload (see the **Actions** tab).

## After changing the game code
Rebuild the single file (needs Node.js):

```bash
node tools/build.js
```

If you changed rules, mountains or scoring on purpose, also record the test rides again:

```bash
node tools/record-rides.js
```

## 5. Train the AI (optional)
The game already contains a trained rider. To repeat the training you need Node.js (no Python):

```bash
node training/train.js          # takes a few minutes and replaces the saved model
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
