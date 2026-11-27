# Testing log

Two kinds of testing are recorded separately:

- **Claude check:** done in Claude's cloud workspace.
- **Ubuntu test:** done by Shimu on the Ubuntu laptop.

A Claude check never counts as an Ubuntu test.

## My laptop
Fill this in during T-001.

| Item | Value |
|---|---|
| Ubuntu version | |
| Processor | |
| Memory (RAM) | |
| Graphics | |
| Browser and version | |
| Git version | |
| Python version | |
| Node.js version (if installed) | |

## Summary
| Test | What | Who | Date | Result |
|---|---|---|---|---|
| C-001 | Document links, project name and statuses | Claude | 2026-11-27 | Passed |
| C-002 | First upload visible on GitHub | Claude | 2026-11-27 | Passed |
| T-001 | Ubuntu laptop readiness | Shimu | | Not tested |

## T-001: laptop readiness
Run these commands in a terminal:

```bash
lsb_release -ds
lscpu | grep "Model name"
free -h
lspci | grep -iE "vga|3d"
git --version
python3 --version
node --version
```

`command not found` for `node` is fine for now. Do not install anything yet.

Then open <https://get.webgl.org> in your browser. A spinning cube means the browser can show 3D graphics.

**Pass if:** Git works and the spinning cube appears.

**Result:** Not tested
**Date:**
**Output and notes:**

## Template for new tests
```markdown
## T-000: name
Steps:
Expected result:
Result: Passed / Failed / Not tested
Date:
What happened (error text or screenshot):
```
