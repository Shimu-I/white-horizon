# How to run White Horizon (Ubuntu)

**Last updated:** 2026-11-27

## Current state
The first playable version is on the branch `stage-1-core-game` until it is merged into `main`.

## 1. Get the project
First time:

```bash
sudo apt update
sudo apt install git
cd ~
git clone https://github.com/Shimu-I/white-horizon.git
cd white-horizon
```

Get the newest game (also if you already cloned):

```bash
cd ~/white-horizon
git fetch
git switch stage-1-core-game
git pull
```

After the merge, use `git switch main` and `git pull` instead.

## 2. Check that the laptop is ready
Run test **T-001** in [TESTING.md](TESTING.md).

## 3. Play
```bash
xdg-open game/index.html
```

Or open the `game` folder in Files and double-click `index.html`.
It should open in your web browser. No server, Python, Node.js or internet is needed to play.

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
