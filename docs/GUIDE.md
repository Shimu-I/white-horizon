# How we build White Horizon: a learning guide

**Last updated:** 2026-12-19 (update 022)

This guide is for Shimu. It explains **how** we make this game, **how** the AI is trained, and above all
**why** we do things this way. It is written from two points of view:

- **ML engineer:** how the learning works, how we know it works, and how we avoid fooling ourselves.
- **AI project manager:** how we plan, split work, check quality, and ship.

It is a living document. **Every significant update adds to it** (see [the rule at the end](#how-this-guide-is-kept-up-to-date)).
Short, friendly summaries of each update are in [POSTS.md](POSTS.md). Exact change lists are in [updates/](updates/).

---

## 1. The idea in one minute

White Horizon is a 3D snowboarding game that runs in a browser, plus a small machine-learning lab behind it.

| Part | What it is | Why it exists |
|---|---|---|
| The **game** | Ride down a mountain, dodge trees, rocks, snowmen and yetis, collect stars and hearts, do tricks | Something people enjoy and can open with one link |
| The **rules** (`simulation.js`) | The physics and scoring, with no drawing in it | The AI and the tests need the rules without a screen |
| The **AI rider** | Learns to ride by practising | Shows machine learning working inside a product |
| The **training** (`training/`) | Scripts that teach and measure the AI | Honest, repeatable results |
| The **shipping** (GitHub) | Tests, a web link, notes of every change | A project other people can trust and open |

**What makes it different from most snowboarding games**

1. **The trail is not a straight line.** It bends, changes width, and **splits around a forest**. One side
   hides more stars (and a heart), the other is calmer. A map in the corner shows what is coming.
2. **You race a real learning AI** and can watch what it "sees" while it rides.
3. **Tricks that feel fair**: flips, spins, and landings graded perfect / clean / sketchy.
4. **It opens from one file or one link**, with no install, on a laptop or a phone.
5. **Everything about it is documented**, including the measured results and the mistakes.

As an ML engineer: the game is the **environment**, the rules are the **dynamics**, and the score is
the source of the **reward**. As a project manager: the game is the **product**, the AI is the
**differentiator**, and the documents are the **evidence** that we did it properly.

---

## 2. How Shimu and Claude work together

| Step | Who | Why this way |
|---|---|---|
| Ask for something, in plain words | **Shimu** (product owner) | You decide what is valuable. Claude does not guess your taste |
| Read the notes, plan, build | **Claude** | Claude forgets between chats, so the notes (`WORKLOG.md`) are its memory |
| Check what can be checked in the cloud | **Claude** | Catches mistakes before you spend time |
| Publish and show a picture + run steps | **Claude** | You review something real, not a promise |
| Try it on your laptop and phone | **Shimu** | Only you have the real devices. Claude never marks a laptop or phone test as passed |
| Report what felt wrong | **Shimu** | Feel (is the start too fast?) cannot be measured by Claude |

This is how real teams work: a **product owner** who reviews and decides, an **engineer** who builds, and a
written **definition of done**. In this project, "done" means: built, checked by Claude, and (for feel and
devices) tested by Shimu.

**Why Claude never marks your tests as passed:** a test result is evidence. If the person who wrote the code
also invents the evidence, the evidence is worthless. The progress tracker has separate columns for
"Claude check" and "Shimu test" for exactly this reason.

---

## 3. How the game is built, and why

### 3.1 One file, no server
`play.html` contains the whole game. `tools/build.js` glues the files in `game/` into it.

*Why:* some browsers (and some Ubuntu sandboxes) only give a page the single file you opened, so separate
script files fail to load. One file also means: no server to pay for, nothing to break, and it works offline.
We found this the hard way (update 004) when the first version opened blank.

### 3.2 Rules are separate from pictures
`simulation.js` knows nothing about WebGL or keyboards. `renderer.js`, `main.js` and `gestures.js` draw and read input.

*Why:* the AI trains thousands of runs per second with no screen, the tests run in plain Node, and a future
TypeScript port only has to match the rules. Mixing drawing into the rules would make all three impossible.

**Update 019 did that port.** The six rules files are now TypeScript (`src/rules/`) and are compiled into the same
plain scripts the game, the training and the tests already used (`game/js/`). *Why compile to the old files and not
change everything at once?* A port is risky: the rules decide every score and everything the AI learned. So the safest
plan is to change one thing (the language) and prove nothing else moved: the recorded rides, all the tests, and a
direct comparison of old and new on 120 random mountains and 120 random rides (3,000 steps each) all agreed exactly.
Drawing, sound and input stay JavaScript for now; they can follow later, one file at a time.

### 3.3 Deterministic, fixed-step simulation
The rules always advance in steps of 1/60 s, and all randomness comes from a **seeded** generator.

*Why:* the same seed gives the same mountain and the same ride, on any computer. That is what makes
**reproducible** experiments, **golden tests**, and fair comparisons of AIs possible. A screen that refreshes at a
different speed (a phone at 30 fps) just takes more or fewer steps per picture. This is also why slow motion in tricks
is easy and safe: we change how fast time flows into the steps, not the rules.

### 3.4 Procedural mountains
Trail bends, width, splits, obstacles, ramps, stars and hearts are generated from a seed by rules
(`course.js`, `world.js`). Three mountains use fixed seeds so they are the same each run.

*Why:* hand-making content does not scale, and **procedural generation** gives the AI unlimited different mountains to
practise on. That is the same idea as **domain randomization** in robotics: train on many variations so
the AI learns the skill, not one memorised map.

Each mountain also guarantees a **free route** to the finish. Without that guarantee a "hard" mountain could be
impossible, and then a bad AI result would mean nothing.

### 3.5 Honest controls: gestures, not guesses
Touch controls (`gestures.js`) are pure logic: finger positions in, an action out. They are tested without a phone.

*Why:* you reported that buttons did not feel good on your Huawei Y6 Pro. We rebuilt the input as swipes. Keeping it
pure logic means a bug in "swipe down in the air" is caught by a test, not by you.

### 3.6 Sound without sound files
`audio.js` builds sounds from simple tones with the browser's audio.

*Why:* a sound file would have to be downloaded or packed into `play.html`, making it bigger and breaking the
"one file, offline" promise. A tone is a few numbers. Browsers also **refuse sound until the player clicks or presses a key**,
so the game wakes the audio on Start. If audio fails, the game still plays: sound is never allowed to break the rules.

### 3.7 Performance is a feature
Your phone could not draw smoothly. We **measured** first (the rider's body was rebuilt slowly every picture),
fixed the biggest cost (12 ms to under 1 ms), and added Smooth / Sharp / Auto graphics.

*Why:* "make it faster" is not a plan. Measure, find the biggest cost, fix that, measure again. We also measure on a processor
slowed down 6 times, because a cloud computer is faster than a cheap phone.

---

## 4. The AI and ML, from an ML engineer's view

### 4.1 Turning the game into a learning problem
Reinforcement learning needs four things:

| Ingredient | In White Horizon |
|---|---|
| **State** (what the AI sees) | Which of 5 lanes ahead hold an obstacle (near / far / free), where the trail leads, how close the edge is, and whether it is fast or slow. 7,290 possible situations |
| **Actions** (what it can do) | Turn left, go straight, turn right, brake. It decides 10 times a second |
| **Reward** (what is good) | +0.1 per metre, −30 for a fall, small penalties near edges and for turning, +10 for finishing |
| **Environment** | The game rules, started from many different seeds |

**Why the AI does not look at the picture:** reading pixels needs a neural network and far more training
(that is the optional computer-vision stage later). Giving it a few numbers it can compute from the rules keeps the
first experiment small, fast and understandable. The "What the AI sees" panel shows exactly those numbers.

**Why the state is small:** a table with 7,290 rows can be learned in minutes on a normal computer. A bigger
state makes learning much slower, because every row must be visited many times. Choosing what to show the AI
(**feature design**) is often more important than the learning algorithm.

### 4.2 Tabular Q-learning
The AI keeps a table `Q(situation, action)` = "how good is this action here, including the future". After every decision:

`Q(s,a) ← Q(s,a) + alpha × (reward + gamma × best Q(next) − Q(s,a))`

- **alpha (learning rate)** 0.25 falling to 0.02: learn fast at first, then settle.
- **gamma** 0.97: the future matters, but less than now.
- **epsilon** 1.0 falling to 0.02 over the first 60% of training: at first act randomly (to explore everything),
  later mostly use what it knows. This is the **exploration vs exploitation** trade-off.

**Why Q-learning first, not PPO or a neural network?** It is the simplest algorithm that really learns, it needs no extra
libraries (important: package downloads are blocked in Claude's workspace), and its table can be read by a human.
It also gives us a **baseline**. When we later build PPO (a neural-network method), we can say how much better it is, with
numbers. Without a baseline, "better" means nothing.

### 4.3 Mirrored experience (a small, smart trick)
Every experience is also learned **mirrored** (left and right swapped).

*Why:* a rock on the left needs the opposite move to a rock on the right. Learning both from one experience halves
the practice needed. In ML this is called **data augmentation using a symmetry**.

### 4.4 How we measure, so we do not fool ourselves
| Habit | Why |
|---|---|
| **Three training seeds** (1, 2, 3) | One lucky run proves nothing. Three runs show how much the result varies |
| **Separate test mountains** (seeds from 900000) never used in training | Otherwise the AI might just remember its practice mountains (**overfitting**) |
| **A validation set** (seeds from 500000) used to choose settings | Choosing settings by looking at the test set quietly leaks the answers. Validation is for choices, test is for the final score |
| **Baselines**: always straight, only follows the trail, random | Tells us whether the result is impressive or trivial. Following the bends alone gave only about 10% on easy mountains; the learned part that matters is dodging obstacles |
| **Report falls per km as well as finish %** | Finish % is all-or-nothing; falls per km shows smaller improvements |
| **Report the bad results too** | A portfolio is trusted for honesty. For example the "Improving" AI stage once finished fewer mountains than "Beginner", and `ML.md` says so |

**A mistake we disclosed:** we first measured a 30,000-episode model on the test mountains, and only
afterwards compared 30,000 with 100,000 episodes on validation mountains. So the test set was not fully "unseen" by
the people choosing. It is written in `ML.md`. Saying so is part of being a good engineer.

### 4.5 Reproducibility
Same code + same settings + same seed = the same model, byte for byte. `node training/train.js --check` repeats training
and compares. We run this after every retraining.

*Why:* if a result cannot be repeated, nobody (including you in six months) can trust it or debug it.

### 4.6 What a training session looks like, step by step
1. **Decide to train.** Training is needed whenever the *rules or obstacles* change, because the AI learned the old
   game. (Update 015 added snowmen, yetis and a gentler start, so the AI had to be retrained.) It is never started by the game itself.
2. **Run** `node training/train.js` in the background. Three seeds × 100,000 practice runs ≈ 25 minutes
   on Claude's cloud computer. It is run in the background so a long job does not freeze the chat.
3. **Check it is alive.** The script prints one line per finished seed. We poll the log. Twice, the cloud workspace
   restarted and killed the job; we saw the log stop and started it again. Lesson: **long jobs need monitoring and must be restartable**.
4. **Measure** on 200 unseen mountains per difficulty, for the three trained seeds and the three baselines.
5. **Repeat seed 1** separately and compare. Same model means reproducible.
6. **Save** the model into the game (`ai-model.js`), the numbers into `training/results/`, and the chart.
7. **Write the results into `ML.md`** with the seeds and baselines, and say what the AI cannot do.
8. **Rebuild `play.html`** so the new brain ships in the single file.

**Why the model for the game comes from seed 1:** it is the first seed, chosen *before* seeing results.
Picking the best-looking seed would flatter the AI.

### 4.6a Stages of the AI in the game
"Beginner", "Improving" and "Trained" are saved moments of the *same* training run. They let you see learning happen.
The middle moment used to be at 5,000 practice runs, which was no better than the first. We moved it to a rule decided
*in advance* (30,000 runs) rather than to wherever it looked best, because choosing the moment by looking at test results would be cherry-picking.

### 4.7 What the AI cannot do (limitations, on purpose)
- It reads obstacle positions from the rules. It does not see pictures.
- It does not jump, do tricks, collect stars or hearts on purpose.
- It does not know which side of a split has more stars.
- It usually cannot finish the longest, hardest mountain with 3 lives.
- When the game changes, it must be retrained.

Writing limitations down is part of the project requirements ("no claims without experimental results").

### 4.8 What comes next in ML (the roadmap)
| Stage | Idea | Why it matters for a portfolio |
|---|---|---|
| PPO | A neural-network method trained in a Python environment (Gymnasium + Stable-Baselines3) | Industry-standard method, and a comparison with Q-learning |
| Randomized worlds | Vary slope, width and snow during training | Shows the AI generalises |
| Adaptive difficulty | The game adjusts to the player (can be turned off) | Machine learning that touches the player |
| Player clustering | Group play styles (K-Means), with consent | Unsupervised learning on real behaviour |
| Dashboard | Charts of the results | Makes results easy to show |

These need package downloads (blocked in Claude's chat so far), which is why they are planned and not built.

---

## 5. Project management, from an AI project manager's view

### 5.1 Plan in stages, with a tracker
`docs/ROADMAP.md` is the plan, `docs/PROGRESS.md` is the tracker. Each task has three statuses: **Built**, **Claude check**, **Shimu test**.

*Why:* "it's done" hides a lot. A task can be built but unchecked, or checked in the cloud but never tried on a phone.
Three columns make the real state visible, and make it obvious what you still need to test.

### 5.2 One small change at a time, written down
Every update changes one theme, and in the **same commit** updates: the work log, an update record, the tracker, the testing log,
and the user-facing documents. Today's update (015) was split into six steps and checked after each.

*Why:* small steps are easy to review, easy to undo, and easy to explain. The work log is the project's **memory**, because
Claude does not remember earlier chats.

### 5.3 Decisions are recorded, with the reason
When you chose "full upgrade, AI / ML engineer portfolio, no deadline, laptop and phone", that was written down
(`ROADMAP.md`), because those answers decide every later trade-off (for example, why we care about phones and about honest ML results).

### 5.4 Risks we manage
| Risk | What we did |
|---|---|
| The phone is too slow | Measured, optimised, added graphics settings, asked you to report the "Drawing speed" line |
| Rule changes silently break things | Golden "recorded rides" tests, re-recorded only on purpose |
| Long AI training killed by a restart | Background run, poll the log, restart |
| Claims without proof | Results only from measurements, with seeds and baselines |
| Scope creep | Bigger ideas (PPO, dashboard) are staged in the roadmap instead of squeezed in |
| "It works on my machine" | CI runs the tests on a clean computer for every push |

---

## 6. GitHub, step by step, and why

### 6.1 Branches
Work happens on a **branch** (for example `gentle-start-hud`), never directly on `main`.

*Why:* `main` is what the public web link shows. A branch is a safe workshop: if a change is wrong, `main` is untouched.

### 6.2 Commits
A commit is a saved step with a message. Ours end with `Co-Authored-By: Claude` lines.

*Why:* history shows what changed and when, and credits the collaboration honestly.

### 6.3 Merging
After the checks pass we update `main`, then merge the branch with a **merge commit** (`--no-ff`) and push.

*Why:* a merge commit keeps the branch visible in history ("this group of commits was one update"), so we can find or undo a whole update.
You gave Claude permission to push, pull and merge (2026-11-27); it is recorded in `CLAUDE.md`.

### 6.4 `git pull` for you
`git switch main && git pull` brings the newest version to your laptop.

### 6.5 GitHub Actions (the robot that checks every push)
File: `.github/workflows/ci.yml`. It has three jobs:

| Job | What it does | Why |
|---|---|---|
| **Automatic tests** | `node --test tests/*.test.js` on a fresh Ubuntu computer | Proves it is not just "my computer". Catches mistakes |
| **Browser check** | Opens `play.html` in a real headless browser, plays, and checks | Tests what a player actually experiences |
| **Publish web link** | Only on `main`, and only if tests passed: copies `play.html` to GitHub Pages | The public link updates automatically, never with a failing build |

**CI/CD in plain words:** *Continuous Integration* = tests run automatically on every change. *Continuous Deployment* = a tested
change goes live automatically. Merging into `main` **is** the release. That is why we check carefully before merging.

---

## 7. Testing: what each kind of test is for

| Kind | Example | What it catches |
|---|---|---|
| **Unit tests** | A flip scores 400; a heart adds a life up to 5 | A rule that is wrong |
| **Property tests** | Every arrow hold time followed by letting go lands safely | Whole families of mistakes, not just one case |
| **Golden rides** | Recorded rides must replay exactly | Rules changing by accident |
| **Shape tests** | Every 3D shape is valid and the right size | Broken meshes, with no screen needed |
| **ML tests** | The saved model reproduces; the AI beats simple riders on unseen mountains | A broken or fake "improvement" |
| **Browser check** | Press keys, tap, swipe; check the screen | Things only visible in a real browser |
| **Your tests** (`TESTING.md`, T-numbers) | Does it *feel* right on your phone? | Everything a machine cannot judge |

**Lessons from flaky tests:** a few browser checks failed only on a slow computer because a key arrived late. We did not just
retry. We made the test **not depend on timing** (for example, giving the rider a longer jump), because a test that fails at random teaches people to ignore failures.

**What is not tested** is written down every time (for example "nothing on your laptop or phone"). Knowing the gaps is part of quality.

---

## 8. Shipping and deployment

1. Change the files in `game/`.
2. `node tools/build.js` makes `play.html`.
3. Tests pass → merge into `main`.
4. GitHub Actions publishes `play.html` to **https://shimu-i.github.io/white-horizon/**.

**Laptop and phone, no download:** open the link in the browser. The game is a web page, so there is nothing to install. On a
phone, turn it sideways for the wider view. It also works offline from the single `play.html` file.

*Why GitHub Pages:* it is free, it needs no server code, and it matches the "free tools, no paid services" requirement.

---

## 9. Problems we met, and how we solved them

| Problem | What we found | How we solved it | What to learn |
|---|---|---|---|
| Blank page on Ubuntu | A sandboxed browser only gave the one opened file | Single-file `play.html` (update 004) | Test in the environment of the user, not only your own |
| Character looked like blocks | Too few shapes | Jointed, rounded rider and animation (005) | Ask for references when art is hard |
| Snow looked unreal | Flat colours | Layered shading, spray, groove, falling snow (006, 007) | Many small effects, not one big one |
| "Are we even using ML?" | There was no AI yet | Built Q-learning with proper measurements (008) | Do the ML honestly, with baselines |
| Phone not smooth | The rider body rebuilt slowly each picture | Reused buffers, 12 ms → under 1 ms; graphics settings (012) | Measure before optimising |
| Buttons felt bad on a phone | Fingers hide the screen | Swipe controls (012) | Design for the real device |
| Straight track was boring | No choices | Bends, splits, map (013) | Game design makes the AI task harder and more interesting |
| Camera inside split forest | Huge tree on screen | Clamp the camera to the rider's side | Test with pictures, not only numbers |
| "Crooked landing" all the time | We measured it: **about half of all hold times** ended in a fall | Board straightens when you let go, forgiving "sketchy" tier (014) | Measure the complaint before fixing it |
| Flips missed on a quick tap | A tap shorter than one step was lost | Remember taps until the next step | Input must survive short presses |
| AI got worse after the world changed | The AI learned the old game | Retrained, re-measured, wrote it down (014, 015) | Change the environment, retrain the agent |
| Training killed by a workspace restart (twice) | Background jobs stop when the workspace restarts | Poll the log, restart, keep long jobs restartable | Long jobs need monitoring |
| Hearts missing in many mountains | Placement collided with star lines and ramp zones | Tried several spots; tests count them | Procedural content needs tests on many seeds |
| Slower start changed ramp jump height | Ramp lift depends on speed | Tests set the speed they need | Tests should state their assumptions |
| Plain JavaScript looked too simple for a portfolio | It was the fastest way to a playable, testable game, and the rules had to stay separate for the AI | Plan: TypeScript and Vite first, then a Supabase database; Unity rejected (017) | Start simple to learn fast, then upgrade the parts that earn it, and write why |
| Switching to a new database account after the project was already wired up (update 023) | The connector was linked to another account, and a lost workspace also lost unsaved work | Claude checked what the connector could see before changing anything, re-created the project, re-ran the same schema and the same attack checks, then changed one config file | Keep the schema in the repo as the source of truth, so a database is a replaceable part; commit work early so a restart cannot lose it |
| The connector could not see the right project | It was approved for one organization only, and a second account was empty | Created a new project where the connector could work, then verified it instead of trusting it (022) | Check what a tool can see before acting, and verify results on the real system, not only in tests |
| How do we know the database rules really work? | Policies on paper can be wrong | Tested as the public role inside a transaction that is rolled back: good rows in, bad rows refused, reads and edits refused, no leftovers (022) | Test security by trying to break it |
| How do we add a database without making the game depend on it? | A game that waits for a server is broken whenever the server or the player's connection is | Every call has a 6 second limit, fails quietly, and the game never waits; tests cover no-internet and no-answer (021) | Treat the network as optional until the product really needs it |
| How do we send data and still respect players? | Ride stats are valuable for ML, but people should know and be able to say no | Anonymous numbers only, no name or id, on by default with a clear switch in Settings; posting a score is always a button press (021) | Collect only what the model needs, and give a visible off switch |
| Can the game and the database drift apart? | Two places describe the same data | A test reads `schema.sql` and compares the columns the game sends (021) | Turn "remember to keep these in sync" into a failing test |
| Can we switch language without breaking the rules? | The rules decide the score and what the AI learned, so a rewrite could change them silently | Ported to TypeScript, compiled to the same files, then proved identical three ways (019) | Change one variable at a time, and measure that nothing else moved |
| The compiler removed an option we used | TypeScript 7 always writes `"use strict"` and rejects `alwaysStrict=false` | Removed the option; the tests and the browser check showed behaviour is unchanged (019) | Read the error, then re-run the checks instead of assuming |
| A public key is visible to everyone | Any web game sends its key to the browser | Safety comes from row level security: read only the leaderboard, add rows, never change or delete; ride logs are not readable (018) | Never rely on hiding a key; design the rules as if the key is known |
| A test passed but the real phone failed | Tests run on a fast simulated phone, upright and sideways, and cannot cover every real device | Wrote the report as an open task (T-013), asked Shimu what she sees, did not claim a fix (016) | A passing test means "works where tested"; the real device is the final test |
| The start screen was still full of words | Only the in-game display was redesigned in 015 | Logo, icon tiles, big Start (016) | Finish the whole screen flow, not only the part you were looking at |
| Too much text on screen | Six labelled boxes and long lists | Game-style display with icons (015) | Show, do not tell |

---

## 10. Things to try, to learn by doing
1. Open `docs/ML.md`. Which rider is best on the hard mountain? Which number tells you that: finish % or falls per km?
2. In the game, choose **Watch the AI**. When does it brake? What does the lane panel show right before?
3. Ride the same mountain twice. Why is it identical? (Seeds.)
4. Play on the **hard** mountain and the **easy** one. Where do snowmen and yetis appear and why? (`creatureShare`, `yetiShare` in `config.js`.)
5. Look at the **Actions** tab on GitHub after the next merge. Which job failed first, if any?
6. Read `tests/simulation.test.js` for the flip tests. Could you write a test for a new trick?

---

## 11. Words used in this guide
| Word | Meaning |
|---|---|
| **Agent** | The thing that decides (the AI rider) |
| **Environment** | The world it acts in (the game rules) |
| **Episode** | One ride from start to end |
| **Policy** | The rule "in this situation, do that" (our Q-table gives one) |
| **Seed** | A number that starts the random generator, so results repeat |
| **Overfitting** | Doing well on practice data but badly on new data |
| **Baseline** | A simple method to compare against |
| **Golden test** | A test against a saved correct answer |
| **CI/CD** | Automatic tests and automatic publishing |

---

## How this guide is kept up to date
With every significant update, Claude:
1. adds what changed and **why** to the right section above, and new problems to section 9;
2. adds a short post to [POSTS.md](POSTS.md);
3. adds the change record to [updates/](updates/) and updates the work log;
4. changes the date at the top of this guide.

If you spot something unclear, tell Claude: the guide exists to help **you** learn.
