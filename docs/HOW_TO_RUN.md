# How to run White Horizon (Ubuntu)

**Last updated:** 2026-11-27

## Current state
There is **no game to run yet**. This page will get the exact run commands in stage 1.

## 1. Get the project
First time:

```bash
sudo apt update
sudo apt install git
git clone https://github.com/Shimu-I/white-horizon.git
cd white-horizon
```

Later, to get new changes:

```bash
cd white-horizon
git pull
```

## 2. Check that the laptop is ready
Run test **T-001** in [TESTING.md](TESTING.md).

## 3. Run the game
Not available yet.

## 4. Train the AI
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
If a command fails, copy the command and the full error text and send both to Claude.
Never send passwords or tokens.
