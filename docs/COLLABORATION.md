# Collaboration: Shimu and Claude

## Roles
| Work | Shimu | Claude |
|---|---|---|
| Ideas and final decisions | Decides | Suggests and explains |
| Code and documents | Reviews and edits | Writes and edits |
| Checks in the cloud workspace | | Does and records |
| Tests on the Ubuntu laptop | Does | Writes the steps |
| Recording Ubuntu results | Reports them | Records only what Shimu reports |
| Push, pull and merge on GitHub | Can do it | Does it (permission given 2026-11-27) |
| Showing results | | Sends a screenshot and run steps |

## Work cycle
1. Pick the next task in [PROGRESS.md](PROGRESS.md).
2. Claude builds it and checks what it can.
3. Claude updates [WORKLOG.md](WORKLOG.md) and the other documents, and adds a file in [updates/](updates/).
4. Claude uploads the changes and merges them into `main` after its checks pass.
5. Shimu pulls them, tests on Ubuntu and reports the result.
6. Problems are fixed. Then we move to the next task.

## How to report a test
Send: test ID, passed or failed, what you saw, and the full error text or a screenshot.

## Starting a new chat
Claude may not remember earlier chats. Start with:

> Read the docs folder of White Horizon, starting with docs/WORKLOG.md, then continue.

## Rules for Claude
- Use the name **White Horizon** everywhere.
- Document every update and always update the work log.
- Never mark an Ubuntu test as passed without Shimu's report.
- Say clearly what was not tested.
- Do not rebuild working parts without agreement.
- Build in small stages.

## Git
- The first upload goes to `main`.
- After that, use one branch per task, for example `stage-1-core-game`.
- Claude merges into `main` after its own checks pass. The Ubuntu test follows and is recorded separately.
- When Claude helps write a commit, the message includes a `Co-Authored-By: Claude` line.
