# Roadmap: from game to finished product

**Decided on:** 2026-11-30

## Goal
Ship White Horizon as an end-to-end **AI / ML engineering** portfolio project:
a public web game where visitors can play, race trained AI riders and inspect how well they learned.

## Shimu's decisions
| Question | Answer |
|---|---|
| Upgrade path | Full upgrade: TypeScript, Three.js, PyTorch PPO |
| Target job | AI / ML engineer |
| Deadline | None |
| Devices | Laptop and phone |

## Decision of 2026-12-05: modern web stack, a database, no Unity
Shimu asked why the game uses plain HTML, CSS and JavaScript, and asked for a current framework and a database, without Unity. Decided:
1. **First: TypeScript and Vite.** The rules move to TypeScript and are compared with the recorded rides. The game stays a static site on GitHub Pages.
2. **Second: a Supabase (Postgres) database** for leaderboards and anonymous ride logs, called straight from the browser with row-level security.
3. **Third: the ML dashboard** using those logs (play-style grouping, adaptive difficulty).
The game rules are now TypeScript (update 019); Vite and Three.js are not started.
The game sends scores and ride stats and shows a leaderboard (update 021, fake-network tests only).
The Supabase project exists (see [DATABASE.md](DATABASE.md)); the schema is written but not yet run.
Three.js can replace the hand-written drawing later as its own update, because rules and drawing are separate.

Why not Unity: the AI trains on the plain rules in code, and the recorded-rides tests protect them. An engine would hide them, and the web build is large and slow on a phone.
The rule "opens from `play.html` without a server or internet" stays: **the game must still play offline; the database only adds online features and must fail quietly.**

**Needed before it can start:** package downloads allowed in the network setting (then a new chat); a Supabase project made by Shimu (only the public URL and the public "anon" key are shared, never the service key); no personal data without consent, limits on how many scores one player can send, and checks that a score is possible.

## Planned technology
Versions marked "found" were looked up on 2026-11-30. Check them again when installing.
Only GitHub Actions and the Pages workflow have been added so far.

| Area | Choice |
|---|---|
| Game | TypeScript, Vite, Three.js (r187 found): WebGPU where supported, otherwise WebGL 2 |
| Training | Python, Gymnasium, PyTorch, Stable-Baselines3 (2.9.2 found) |
| Tuning | Optuna |
| Model in the browser | ONNX export, ONNX Runtime Web |
| Player ML | scikit-learn (K-Means) |
| Tests and delivery | GitHub Actions, GitHub Pages (free for this public repository) |

Sources: [Three.js 2026 releases](https://www.utsubo.com/blog/threejs-2026-what-changed),
[Stable-Baselines3 changelog](https://stable-baselines3.readthedocs.io/en/master/misc/changelog.html).
WebGPU support on Linux is only partial, so the WebGL 2 fallback is required.

## Stages
ML comes before graphics, because the portfolio targets an AI / ML job.
The current game keeps working on `main` until its replacement passes the same checks.

| ID | Stage | Finished when |
|---|---|---|
| U1 | Foundation | Packages install. TypeScript game rules behave exactly like today's rules (recorded rides compared). Automatic tests run on GitHub. A public web link works |
| U2 | Training environment | A Gymnasium environment passes its checker and matches the game rules. Speed is measured |
| U3 | PPO and experiments | PPO trains on randomized mountains with at least 3 seeds and is compared with Q-learning and simple riders on unseen mountains, including uncertainty and training time |
| U4 | AI in the browser | The exported model gives the same actions in the browser as in Python. Visitors can race it |
| U5 | Game upgrade | Three.js graphics, sound, touch controls, smooth on Shimu's laptop and phone |
| U6 | Player ML | Difficulty adapts and can be turned off. Play styles are grouped with consent |
| U7 | Dashboard and portfolio | Dashboard of results, model cards, architecture diagram, demo clip, README for recruiters |
| U8 | Optional | Computer vision experiment |
| U9 | Database and online features | Leaderboard and anonymous ride logs work with row-level security, the game still plays offline, scores are checked for plausibility, and the dashboard reads the logs |

## Plan for fair experiments
- Training and test mountains use separate seeds. Test mountains are fixed before training.
- Report every training seed, not only the best one.
- Same test mountains and measures for every rider: reward, finish rate, falls, distance, training time.
- PPO and Q-learning see the world differently. The report must say so.
- Save settings, seeds, library versions and results for every run.

## Honest limits
- There are no real players yet. Play-style grouping starts with simulated players, labelled as such.
- Claude's cloud workspace has 2 processor cores and no graphics card. Graphics speed and phone
  behaviour can only be confirmed by Shimu.

## Choices still open
| # | Question | Claude's suggestion |
|---|---|---|
| R1 | How does Python use the game rules? | Start by running the TypeScript rules from Python, so there is one source of rules. Rewrite in Python only if measured training speed is too slow |
| R2 | Keep the offline `play.html`? | Keep it if the new build still fits in one file; decide in U4 |
| R3 | Where is player data kept? | In the player's own browser. A server is needed only to collect data from many players |

## Added on 2026-12-01
Shimu asked for a game unlike others: a path that is not straight and a map in a bottom corner.
This was built before the TypeScript port (tasks U1.9 and U1.10). It changed the rules, so the AI was
retrained and the recorded rides were made again. The TypeScript port must now include `course.js`.

She also asked for flips and dramatic landings (tasks U1.11 to U1.13, also built before the port).
The port must include the new air and landing rules.

## U1 progress (2026-12-01)
| Part | State |
|---|---|
| Automatic tests on GitHub | Working (green run on 2026-12-01) |
| Public web link | Working on laptop and phone (Shimu) |
| Recorded rides to compare the TypeScript rules against | Done |
| Touch controls (moved up from U5) | Buttons tried on the phone; swipe controls added, not yet tried |
| Package installs | Blocked in Claude's chat |
| TypeScript rules | Not started |

Shimu's devices: Huawei Y6 Pro (Android) and an MSI laptop (reported as "MSI B7").

## First step in a new chat
Package downloads were still blocked on 2026-12-01. On web or desktop, open **Settings > Capabilities**,
turn on code execution and **Allow network egress**
([help article](https://support.claude.com/en/articles/12111783-create-and-edit-files-with-claude)).
Then start a new chat with:

> Read the docs folder of White Horizon, starting with docs/WORKLOG.md, then continue roadmap stage U1.
