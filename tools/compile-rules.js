// Compiles the game rules from TypeScript (src/rules/*.ts) into the plain scripts the game
// loads (game/js/*.js). Run after changing anything in src/rules/:
//   node tools/compile-rules.js            writes game/js/*.js
//   node tools/compile-rules.js --check    changes nothing; fails if game/js/*.js is out of date
// Why: the rules are written with types so the compiler finds mistakes, but the browser, the
// training scripts and the tests keep using ordinary JavaScript, so nothing else had to change.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const root = path.join(__dirname, '..');

function findTsc() {
  const local = path.join(root, 'node_modules', '.bin', 'tsc');
  const candidates = [local, 'tsc'];
  for (const command of candidates) {
    const run = spawnSync(command, ['--version'], { encoding: 'utf8' });
    if (!run.error && run.status === 0) return { command, version: run.stdout.trim() };
  }
  return null;
}

// Returns { files: { 'name.js': text }, version }, or null when TypeScript is not installed.
function compile() {
  const tsc = findTsc();
  if (!tsc) return null;
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'wh-rules-'));
  const run = spawnSync(tsc.command, ['-p', path.join(root, 'tsconfig.rules.json'), '--outDir', out],
    { cwd: root, encoding: 'utf8' });
  if (run.status !== 0) throw new Error(`TypeScript found problems:\n${run.stdout}${run.stderr}`);
  const files = {};
  for (const name of fs.readdirSync(out)) {
    const source = name.replace(/\.js$/, '.ts');
    files[name] = `// GENERATED from src/rules/${source} by tools/compile-rules.js. Edit the .ts file, not this one.\n` +
      fs.readFileSync(path.join(out, name), 'utf8');
  }
  fs.rmSync(out, { recursive: true, force: true });
  return { files, version: tsc.version };
}

if (require.main === module) {
  const result = compile();
  if (!result) {
    console.error('TypeScript (tsc) is not installed.');
    process.exit(2);
  }
  const check = process.argv.includes('--check');
  let stale = 0;
  for (const [name, text] of Object.entries(result.files)) {
    const target = path.join(root, 'game', 'js', name);
    const now = fs.existsSync(target) ? fs.readFileSync(target, 'utf8') : '';
    if (now === text) continue;
    stale++;
    if (check) console.error(`game/js/${name} is out of date`);
    else fs.writeFileSync(target, text);
  }
  if (check && stale) {
    console.error('Run: node tools/compile-rules.js');
    process.exit(1);
  }
  console.log(check ? `Up to date (${result.version})` : `Compiled ${Object.keys(result.files).length} files (${result.version}); ${stale} changed`);
}

module.exports = { compile };
