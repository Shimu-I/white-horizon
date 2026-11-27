// Keeps the documents honest: every update is in the work log and every link works.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const docs = path.join(root, 'docs');
const updates = fs.readdirSync(path.join(docs, 'updates'));

test('every update record is listed in the work log', () => {
  const log = fs.readFileSync(path.join(docs, 'WORKLOG.md'), 'utf8');
  for (const name of updates.filter((n) => /^\d{3}-/.test(n))) {
    assert.ok(log.includes(`updates/${name}`), `${name} is missing from docs/WORKLOG.md`);
  }
});

test('links between documents work', () => {
  const files = [path.join(root, 'README.md'),
    ...fs.readdirSync(docs).filter((n) => n.endsWith('.md')).map((n) => path.join(docs, n)),
    ...updates.map((n) => path.join(docs, 'updates', n))];
  for (const file of files) {
    for (const [, link] of fs.readFileSync(file, 'utf8').matchAll(/\]\(([^)#]+)\)/g)) {
      if (link.startsWith('http')) continue;
      assert.ok(fs.existsSync(path.join(path.dirname(file), link)), `${file}: ${link}`);
    }
  }
});
