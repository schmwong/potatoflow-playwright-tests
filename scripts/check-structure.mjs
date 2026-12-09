/**
 * Structure guard. `npm run check` fails when:
 *   1. a test id the contract has removed appears outside screenplay/ui/removed-ids.ts;
 *   2. a test does not carry exactly one tier tag (@smoke, @sanity, @integration, @e2e);
 *   3. the locator policy is broken: a selector (`.locator(`, `getBy*`) outside screenplay/ui/locators/, or raw
 *      Playwright (`page.`, `request.`, `@playwright/test`) in a spec;
 *   4. a spec file has more than one `test.describe`, or a test (or `test.step`) has more than one When or Then;
 *   5. a `features/` or `steps/` folder exists (the BDD structure is in the spec code, not in standalone files).
 * It prints counts and test titles only, never page text or response bodies.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const TIERS = ['@smoke', '@sanity', '@integration', '@e2e'];
const problems = [];
const slash = (path) => path.split(sep).join('/');

function* walk(dir) {
  if (!existsSync(dir)) return;
  for (const entry of readdirSync(dir)) {
    if (['node_modules', 'logs', '.git', 'playwright'].includes(entry)) continue;
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) yield* walk(full);
    else if (/\.(ts|mjs)$/.test(entry)) yield full;
  }
}

// ---- 1. removed ids -------------------------------------------------------------------------------------------
const registry = join('screenplay', 'ui', 'removed-ids.ts');
const registrySource = readFileSync(join(root, registry), 'utf8');
const quoted = (name) => {
  const block = new RegExp(`export const ${name}\\b[^=]*=\\s*\\[([\\s\\S]*?)\\]`).exec(registrySource);
  return block ? [...block[1].matchAll(/'([^']+)'/g)].map((m) => m[1]) : [];
};
const removed = [...quoted('REMOVED_IN_2026_12_10'), ...quoted('REMOVED_EARLIER')];
if (removed.length === 0) problems.push(`No removed ids could be read from ${registry}.`);

for (const dir of ['screenplay', 'tests']) {
  for (const file of walk(join(root, dir))) {
    const name = relative(root, file);
    if (name === registry) continue;
    const text = readFileSync(file, 'utf8');
    for (const id of removed) {
      if (text.includes(`'${id}'`) || text.includes(`"${id}"`) || text.includes(`\`${id}\``)) {
        problems.push(`${slash(name)}: uses the removed test id "${id}" (only ${slash(registry)} may name it).`);
      }
    }
  }
}

// ---- 3. locator policy ----------------------------------------------------------------------------------------
// Selectors live in screenplay/ui/locators/. The ability and the shared test setup may use the page directly.
const SELECTOR = /\.locator\(|\.getBy[A-Z]\w*\(|\.frameLocator\(/;
const SELECTOR_ALLOWED = [
  `screenplay${sep}ui${sep}locators${sep}`,
  join('screenplay', 'abilities', 'BrowseTheWeb.ts'),
];
for (const file of walk(join(root, 'screenplay'))) {
  const name = relative(root, file);
  if (SELECTOR_ALLOWED.some((allowed) => name.startsWith(allowed) || name === allowed)) continue;
  const lines = readFileSync(file, 'utf8').split('\n');
  lines.forEach((line, index) => {
    if (!/^\s*(\*|\/\/)/.test(line) && SELECTOR.test(line)) problems.push(`${slash(name)}:${index + 1}: a selector outside screenplay/ui/locators/.`);
  });
}

const specs = [...walk(join(root, 'tests'))].filter((file) => file.endsWith('.spec.ts') && !file.includes(`${sep}000_unit_test${sep}`) && !file.includes(`${sep}099_codegen_drafts${sep}`));
const RAW_IN_SPEC = [
  [/from '@playwright\/test'/, "imports from '@playwright/test' (import test and expect from screenplay/fixtures/test-fixtures)"],
  [/\bpage\./, 'uses `page.` (raw Playwright)'],
  [/\brequest\./, 'uses `request.` (raw Playwright)'],
  [/\bapi(Get|Post|PostRaw)\(/, 'calls an HTTP helper directly (use a task)'],
  [SELECTOR, 'uses a selector'],
];

// ---- 4. one describe per file; one When and one Then per test or step ------------------------------------------------
const count = (text, pattern) => (text.match(pattern) ?? []).length;
for (const file of specs) {
  const name = slash(relative(root, file));
  const source = readFileSync(file, 'utf8');
  const code = source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');

  for (const [pattern, why] of RAW_IN_SPEC) if (pattern.test(code)) problems.push(`${name}: ${why}.`);

  const describes = count(code, /\btest\.describe(\.\w+)?\(/g);
  if (describes > 1) problems.push(`${name}: ${describes} test.describe blocks (one per file, never nested).`);

  // Split the file at each test( / test.fixme( / test.beforeEach( ... start; then each test body at its test.step( markers.
  const starts = [...code.matchAll(/^\s*test(?:\.(?:fixme|skip|only|beforeEach|afterEach|beforeAll|afterAll))?\(/gm)].map((match) => match.index);
  starts.forEach((start, index) => {
    const body = code.slice(start, starts[index + 1] ?? code.length);
    const title = (/\(\s*(['"`])(.*?)\1/.exec(body) ?? [])[2] ?? '(unnamed)';
    const segments = body.split(/\btest\.step\(/);
    segments.forEach((segment, segmentIndex) => {
      const whens = count(segment, /\bwhen\(\w+\)\.performs\(/g);
      const thens = count(segment, /\bthen\(\w+\)\.shouldSee\(/g);
      const where = segmentIndex === 0 ? `test "${title}"` : `step ${segmentIndex} of test "${title}"`;
      if (whens > 1) problems.push(`${name}: ${whens} When in ${where} (one When per test or step).`);
      if (thens > 1) problems.push(`${name}: ${thens} Then in ${where} (one Then per test or step).`);
    });
  });
}

// ---- 5. no standalone Gherkin ---------------------------------------------------------------------------------------
for (const forbidden of ['features', 'steps']) {
  if (existsSync(join(root, forbidden))) problems.push(`A "${forbidden}/" folder exists: the BDD structure belongs in the spec code (given/when/then), not in standalone files.`);
}

// ---- 2. one tier per test -------------------------------------------------------------------------------------
const cli = join(root, 'node_modules', '@playwright', 'test', 'cli.js');
let listing;
try {
  listing = JSON.parse(
    execFileSync(process.execPath, [cli, 'test', '--list', '--reporter=json'], { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }),
  );
} catch {
  console.error('Could not list the tests (run `npm install` first, and check `npm run typecheck`).');
  process.exit(2);
}
let total = 0;
const tierCounts = Object.fromEntries(TIERS.map((tier) => [tier, 0]));
const visit = (suite, titles) => {
  const here = suite.title ? [...titles, suite.title] : titles;
  for (const spec of suite.specs ?? []) {
    total += 1;
    const tags = (spec.tags ?? []).map((tag) => (tag.startsWith('@') ? tag : `@${tag}`));
    const tiers = TIERS.filter((tier) => tags.includes(tier));
    for (const tier of tiers) tierCounts[tier] += 1;
    if (tiers.length !== 1) problems.push(`${tiers.length} tier tags (${tiers.join(', ') || 'none'}): ${[...here, spec.title].join(' › ')}`);
  }
  for (const child of suite.suites ?? []) visit(child, here);
};
for (const suite of listing.suites ?? []) visit(suite, []);

console.log(`Tests listed: ${total}. ${TIERS.map((tier) => `${tier} ${tierCounts[tier]}`).join(', ')}.`);
if (problems.length > 0) {
  console.error(`${problems.length} problem(s):`);
  for (const problem of problems.slice(0, 60)) console.error(` - ${problem}`);
  process.exit(1);
}
console.log('Structure check passed.');
