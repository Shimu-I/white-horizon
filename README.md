# White Horizon

White Horizon is a 3D snowboarding game that is also a small machine learning project.
Ride down a snowy mountain, jump ramps, collect stars, and race an AI rider that learned by practising.

> **Status:** Playable on laptop and phone with the first AI rider (Q-learning).

![Carving, braking and a spin off a ramp](docs/images/gameplay.webp)

*Demonstration clip from an earlier version: obstacles were removed and the rider was placed before the ramp.*

## Play

Web link: **https://shimu-i.github.io/white-horizon/**

Or open `play.html` in a web browser. Nothing needs to be installed.
Steer with the arrow keys or A / D and jump with Space. In the air, Up and Down flip and Left and Right
spin. On a phone, slide to steer, tap to jump and swipe in the air for tricks.
Full steps are in [How to run](docs/HOW_TO_RUN.md).

## Working now

- Three mountains: easy, medium and hard (900 m to 2000 m)
- Winding trails that split around forest, with a risky side full of stars
- A corner map of the trail ahead, with the AI rider on it
- A gentle start, and you control your speed with tuck and brake
- Stars with sounds, and hearts that give extra lives (3 to start, up to 5)
- Top scores for each mountain and a Post button (optional online features; the game works offline)
- Snowmen and yetis as obstacles, as well as trees and rocks
- Steering, tuck, brake, jumps, ramps and stars
- Backflips, front flips and spins, with perfect, clean and sketchy landings
- Ride alone, race the AI or watch it
- Q-learning AI rider with three learning stages ([results](docs/ML.md))
- Snow groove, powder spray, falling snow, pine forest
- Score, 3 lives and best scores
- Swipe controls (or buttons) for phones
- Graphics that adjust to slower devices
- Automatic tests on GitHub

## Planned features

- AI riders trained with PPO, compared with Q-learning
- Randomized slopes, widths and snow conditions
- Optional adaptive difficulty
- Player style groups and an ML dashboard

## Documentation

| Document | What is inside |
|---|---|
| [Work log](docs/WORKLOG.md) | What was done last and what is planned next |
| [Progress tracker](docs/PROGRESS.md) | What is done, what is next, what is tested |
| [How to run](docs/HOW_TO_RUN.md) | Setup and run steps for Ubuntu |
| [Learning guide](docs/GUIDE.md) | How we build, train and ship this, and why |
| [Development posts](docs/POSTS.md) | A short post for each update |
| [Machine learning](docs/ML.md) | What the AI learns and how well it does |
| [Roadmap](docs/ROADMAP.md) | The plan to a finished product |
| [All documents](docs/README.md) | Requirements, testing, collaboration and updates |

## Team

Built by [Shimu-I](https://github.com/Shimu-I) together with Claude (AI assistant by Anthropic).
See [how we work together](docs/COLLABORATION.md).
