# How to run White Horizon (Ubuntu)

**Last updated:** 2026-11-27

## Current state
The first playable version is on `main`.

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
| Left / Right or A / D | Steer |
| Up or W | Tuck (faster) |
| Down or S | Brake |
| P or Esc | Pause |
| R | Restart |

## 4. Run the automatic tests (optional)
Needs Node.js 18 or newer.

```bash
node --test tests/*.test.js
```

`tests/browser_check.py` is an extra check that also needs Python Playwright. You can skip it.

## After changing the game code
Rebuild the single file (needs Node.js):

```bash
node tools/build.js
```

## 5. Train the AI
Not available yet. Python will be needed only for optional training, never for playing.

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
